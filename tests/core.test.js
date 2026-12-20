import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Readable} from 'node:stream'
import {empty,upsert,record,day,merge,readBackup,due,plan} from '../memory.js'
import {parseSubs,youtube} from '../media.js'
import {server} from '../server.js'
import {selectVoice} from '../voice.js'

test('legacy cards retain schedule, clips and IDs, with fresh recall',()=>{
 const c={id:'legacy',kind:'card',x:'a',lang:'ko',due:1000,reps:3,ease:2.3,ivl:4}
 const clip={id:'clip',lang:'ceb',kind:'clip',yid:'abcd'}
 const db=readBackup({version:1,items:{legacy:c,clip}})
 assert.equal(db.items.legacy.tracks.Read.due,1000)
 assert.equal(db.items.legacy.tracks.Recall,undefined)
 assert.deepEqual(db.items.clip,clip)
 assert.throws(()=>readBackup({items:{x:null}}))
 assert.throws(()=>readBackup({version:3,items:{}}))
})
test('long sentences stay distinct and empty cards are enriched',()=>{
 const d=empty(),x='a'.repeat(120)
 const a=upsert(d,'ja',{x})
 const b=upsert(d,'ja',{x:x+'b'})
 assert.notEqual(a.id,b.id)
 assert.equal(due([a],'Recall').length,0)
 assert.equal(upsert(d,'ja',{x,m:'meaning'}).id,a.id)
 assert.equal(a.m,'meaning')
})
test('independent skills, delayed retrieval, hints and timed retries',()=>{
 const d=empty(),c=upsert(d,'ja',{x:'a',m:'b'})
 record(d,c,'Read',2,5,false,0)
 assert.equal(due([c],'Read',100).length,0)
 assert.equal(due([c],'Use',100).length,1)
 record(d,c,'Read',3,1,true,day)
 assert.equal(d.events.at(-1).late,true)
 assert.equal(d.events.at(-1).grade,1)
 record(d,c,'Read',0,1,false,day*2)
 assert.equal(due([c],'Read',2*day+59999).length,0)
 assert.equal(due([c],'Read',2*day+60000).length,1)
 assert.equal(plan([c],d.events,2)[0].skill,'Read')
})
test('backup merge preserves existing progress and deduplicates events',()=>{
 const a=empty(),b=empty(),x={x:'a',m:'b'}
 const c=upsert(a,'ceb',x),e=upsert(b,'ceb',x)
 record(a,c,'Read',2,5);record(b,e,'Listen',0,4)
 merge(a,readBackup(b));merge(a,readBackup(b))
 assert.equal(a.events.length,2);assert.equal(a.events[1].card,c.id)
 assert.equal(Object.keys(c.tracks).length,2)
})
test('timestamp formats and validated YouTube identifiers',()=>{
 for(const s of ['0:01 Hello\n0:05 Bye','0:01\nHello\n0:05\nBye','[0:01] Hello\n[0:05] Bye','WEBVTT\n\n00:01.000 --> 00:05.000\n<b>Hello</b>','1\r\n00:00:01,000 --> 00:00:05,000\r\nHello']){
  assert.deepEqual(parseSubs(s)[0],{s:1,e:5,x:'Hello'})
 }
 assert.equal(youtube('https://youtu.be/12345678901?t=42'),'12345678901')
 assert.equal(youtube('https://notyoutube.com/watch?v=12345678901'),null)
})
test('Cebuano speech never substitutes Finnish or Filipino',()=>{
 const list=[{lang:'fi-FI'},{lang:'fil-PH'}]
 assert.equal(selectVoice(list,'ceb-PH'),undefined)
 assert.equal(selectVoice([...list,{lang:'ceb_PH'}],'ceb-PH').lang,'ceb_PH')
})
test('personal server enforces authentication, sync revisions, private data and no paid route',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'sabi-test-'))
 const s=server({dir,token:'session'})
 const request=(url,method='GET',data,token='session')=>new Promise(resolve=>{
 const req=Readable.from(data?[Buffer.from(JSON.stringify(data))]:[])
 Object.assign(req,{url,method,headers:{authorization:'Bearer '+token}})
 let status
 s.emit('request',req,{writeHead(code){status=code},end(body){resolve({status,body})}})
 })
 try{
  assert.equal((await request('/.sabi/progress.json')).status,404)
  assert.equal((await request('/api/sync','GET',null,'wrong')).status,401)
  const change={revision:0,data:empty()}
  assert.equal((await request('/api/sync','PUT',change)).status,200)
  assert.equal((await request('/api/sync','PUT',change)).status,409)
  assert.equal(JSON.parse((await request('/api/sync')).body).revision,1)
  assert.equal((await request('/api/lesson','POST',{})).status,404)
  assert.equal((await request('/ai.js')).status,404)
  assert.equal((await request('/models.js')).status,404)
 }finally{await rm(dir,{recursive:true,force:true})}
})

import {LANG,courses,PH,FIND,SAMPLE,PRE,SCENES,lesson,spanishVoices} from '../content.js'
import {profile} from '../memory.js'
test('all courses have complete lessons and practice resources',()=>{
 assert.deepEqual(Object.keys(LANG).sort(),['ceb','es','ja','ko'])
 for(const l of Object.keys(LANG)){
  assert.ok(courses[l].length>=8)
  for(const a of [PH[l],FIND[l].q,SAMPLE[l],SCENES[l],PRE[l]])assert.ok(a.length>0)
  for(let i=0;i<courses[l].length;i++){
   for(const c of lesson(l,i))assert.ok(c.x&&c.r&&c.m)
  }
 }
 const voices=[{lang:'es-ES'},{lang:'es-DO'}]
 assert.equal(selectVoice(voices,spanishVoices['Dominican Republic']).lang,'es-DO')
})
test('merge keeps lessons, corrections and chat when a profile already exists',()=>{
 const a=empty(),b=empty(),p=profile(a,'es'),q=profile(b,'es')
 p.units=[0];q.units=[1];q.region='Mexico'
 q.chat=[{text:'Hola',at:1}]
 p.fixes=[{id:'f1'}];q.fixes=[{id:'f2'}]
 merge(a,readBackup(b));merge(a,readBackup(b))
 assert.deepEqual(a.people.es.units,[0,1])
 assert.equal(a.people.es.region,'Mexico')
 assert.equal(a.people.es.fixes.length,2)
 assert.equal(a.people.es.chat[0].text,'Hola')
})

import {compareTranscript} from '../voice.js'
test('word feedback handles punctuation, repetitions and omissions',()=>{
 assert.deepEqual(compareTranscript('¿Cómo llego al estadio?','Cómo llego estadio','es'),{missing:['al'],extra:[],total:4,matched:3})
 assert.deepEqual(compareTranscript('hola','Hola hola','es').extra,['Hola'])
})

import {localLibrary,collection,clipExpressions,lookUp,contains,repeatSteps,exactAnswer} from '../coach.js'
test('offline coach covers every scenario and all four languages',()=>{
 for(const l of Object.keys(LANG)){
  assert.ok(localLibrary(l).length>=60)
  for(const scene of SCENES[l]){
   const steps=repeatSteps(l,scene)
   assert.ok(steps.length>=2)
   assert.ok(steps.every(x=>x.text&&x.en&&x.task&&x.answer&&x.meaning))
  }
  assert.ok(collection(l,'Travel').length>0)
 }
 assert.equal(lookUp('es','Tren.').entry.m,'Train')
 assert.equal(lookUp('es','xyzunknown').entry,undefined)
 assert.equal(contains('entrenamiento','tren','es'),false)
 assert.ok(exactAnswer('¿hola?','Hola'))
 assert.equal(clipExpressions('es',[{x:'Tren directo'}]).find(c=>c.x==='tren').m,'Train')
 assert.deepEqual(parseSubs('0:01 Hola || Hello')[0],{s:1,e:5,x:'Hola',en:'Hello'})
 assert.equal(clipExpressions('ko',[{x:'unknown',en:'My translation'}])[0].m,'My translation')
})
