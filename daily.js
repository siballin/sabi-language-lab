import {lang,main,$,title,panel,row,between,btn,muted,esc,tag,edit,add,toast,go,person,save,findExamples} from './ui.js'
import {validIndex,validPack} from './daily-schema.js'
import {startDaily} from './tutor.js'
import {speak} from './speech.js'
import {quiz} from './study.js'
const seed='2026-12-20'
const cache=new Map()
let picked='',request
const localDate=()=>new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
export function leaveDaily(){request?.abort();request=null}
async function json(path,signal){
 const r=await fetch('./daily/'+path,{signal,cache:'no-cache'})
 if(!r.ok)throw Error('Pack unavailable')
 return r.json()
}
export async function daily(){
 leaveDaily()
 const ctrl=request=new AbortController(),l=lang
 main.innerHTML=title('Daily practice','Fresh conversations, vocabulary, slang, grammar and culture.')+panel('<p role="status">Loading daily packs…</p>')
 try{
  let dates=[seed]
  try{const i=await json('index.json',ctrl.signal);if(validIndex(i))dates=[...new Set([...i.dates,seed])].sort().reverse()}catch{}
  if(ctrl.signal.aborted)return
  const today=localDate(),date=dates.includes(picked)?picked:dates.find(d=>d<=today)||dates[0]
  let pack=cache.get(date)
  if(!pack){pack=await json(date+'.json',ctrl.signal);if(!validPack(pack,date))throw Error('Invalid daily pack');cache.set(date,pack)}
  if(ctrl.signal.aborted||l!==lang)return
  const p=pack.languages[l]
  const expression=(v,slang=false)=>panel(between('<h3>'+esc(v.x)+'</h3>'+btn('Hear',()=>speak(v.x),'ghost'))+muted(esc(v.r))+'<p>'+esc(v.m)+'</p>'+muted(esc(v.w))+(slang?tag(v.g):'')+row(btn('Save word',()=>edit({...v,src:'Daily '+date},()=>{}))+btn('Find in videos',()=>findExamples(v.x))))
  const all=[...p.vocabulary,...p.slang]
  main.innerHTML=title('Daily practice','Fresh conversations, vocabulary, slang, grammar and culture.')+
   panel(between('<div><h2>'+esc(date)+'</h2>'+muted(date===today?'Today’s pack':'Published pack · available even if today’s pack is not ready yet.')+'</div>'+ '<label>Choose a pack<select id="pack-date">'+dates.map(d=>'<option '+(d===date?'selected':'')+'>'+esc(d)+'</option>').join('')+'</select></label>')+row(btn('Save & practice all words',()=>quiz(all.map(v=>({c:add({...v,src:'Daily '+date}),skill:'Recall'}))),'primary')+btn('Latest pack',()=>{picked='';daily()})))+
   '<h2>Conversations</h2><div class="grid">'+p.conversations.map(c=>panel(tag(c.level)+'<h3>'+esc(c.title)+'</h3>'+muted(c.steps.length+' turns · guided roleplay')+btn('Start conversation',()=>startDaily(c.steps,c.title),'primary'))).join('')+'</div>'+
   '<h2>Vocabulary</h2><div class="grid">'+p.vocabulary.map(v=>expression(v)).join('')+'</div>'+
   '<h2>Everyday slang & informal speech</h2><div class="grid">'+p.slang.map(v=>expression(v,true)).join('')+'</div>'+
   '<h2>Grammar exercises</h2><div class="grid">'+p.grammar.map(g=>panel('<h3>'+esc(g.title)+'</h3><p>'+esc(g.prompt)+'</p><details><summary>Reveal model answer</summary><p>'+esc(g.answer)+'</p>'+muted(esc(g.meaning))+'<p>'+esc(g.explanation)+'</p></details>'+btn('Practice grammar',()=>quiz([{c:add({x:g.answer,m:g.meaning,note:g.explanation,src:'Daily grammar '+date}),skill:'Recall'}])))).join('')+'</div>'+
   '<h2>Culture notes</h2><div class="grid">'+p.culture.map(c=>panel('<h3>'+esc(c.title)+'</h3><p>'+esc(c.text)+'</p>')).join('')+'</div>'
  $('pack-date').onchange=e=>{picked=e.target.value;daily()}
 }catch{
  if(ctrl.signal.aborted)return
  main.innerHTML=title('Daily practice')+panel('<h2>Pack not available</h2>'+muted('Try again when connected, or open the bundled starter pack.')+row(btn('Retry',daily)+btn('Starter pack',()=>{picked=seed;daily()},'primary')))
 }
}
