import {library,SCENES,courses} from './content.js'
import {dialogue,vocabulary} from './offline-content.js'
import {norm} from './memory.js'
export const topics=['Everyday','Travel','Food','Sports','Entertainment','Music','Slang','Grammar']
const wordKey=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
export function localLibrary(l){
 const vocab=vocabulary[l].map(([w,x,r,m])=>({x,r,m,w,g:'vocabulary'}))
 const dialogs=dialogue[l].flatMap((scene,i)=>scene.flatMap(([x,m,goal,a,b])=>[
  {x,m,w:SCENES[l][i],g:'dialogue'},{x:a,m:b,w:SCENES[l][i],ex:goal,g:'dialogue'}
 ]))
 return [...library(l),...dialogs,...vocab]
}
export function contains(text,phrase,l){
 const x=wordKey(phrase),t=wordKey(text)
 if(!x)return false
 if(l==='ja')return x.length>=2?t.replaceAll(' ','').includes(x.replaceAll(' ','')):t===x
 return (' '+t+' ').includes(' '+x+' ')
}
export function glossary(l,extra=[]){
 const by=new Map()
 // Prefer saved learner edits to the built-in entry.
 for(const o of [...localLibrary(l),...extra])if(typeof o.x==='string'&&typeof o.m==='string'&&o.m.trim()){
  const k=norm(o.x)
  by.set(k,{...by.get(k),...o})
 }
 return [...by.values()]
}
export function collection(l,topic,extra=[],limit=8){
 const list=glossary(l,extra),q=wordKey(topic),parts=q.split(' ').filter(w=>w.length>2)
 if(!q)return list.slice(0,limit)
 const synonyms={everyday:'greetings introductions family conversation friend routine work',travel:'station train directions taxi jeepney market hotel ticket trip',food:'restaurant order ordering drink coffee rice food ramen bbq meal water',sports:'soccer game bowling match sport penalty jersey',entertainment:'anime show variety drama funny game',music:'song dance concert music idol',slang:'casual slang texting rude reaction',grammar:'lesson particles verb tense speech pronoun',family:'family relatives friend introduction',flirting:'beautiful handsome like compliment'}
 const words=[...parts,...Object.entries(synonyms).filter(([k])=>parts.includes(k)).flatMap(([,v])=>v.split(' '))]
 return list.map(o=>{
  const text=wordKey([o.x,o.m,o.r,o.w,o.g,o.ex].join(' '))
  return {o,score:(text.includes(q)?20:0)+words.filter(w=>text.includes(w)).length+(wordKey(o.w)===q?10:0)}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.o)
}
export function lookUp(l,text,extra=[]){
 const list=glossary(l,extra)
 const direct=list.find(o=>norm(o.x)===norm(text))
 const matches=list.filter(o=>o.x!==direct?.x&&contains(text,o.x,l)).sort((a,b)=>b.x.length-a.x.length).slice(0,12)
 const note=Number.isInteger(direct?.unit)?courses[l][direct.unit]?.[1]:direct?.grammar
 return {entry:direct,words:matches,grammar:note||'',register:direct?.g||'',use:direct?.w||direct?.use||''}
}
export function clipExpressions(l,lines,extra=[],limit=8){
 const list=glossary(l,extra)
 const found=new Map()
 for(const line of lines){
  if(line.en)found.set(norm(line.x),{x:line.x,m:line.en,r:''})
  else{
   const exact=list.find(o=>norm(o.x)===norm(line.x))
   if(exact)found.set(norm(line.x),{...exact,x:line.x})
  }
  for(const o of list){
   if(contains(line.x,o.x,l)&&!found.has(norm(o.x)))found.set(norm(o.x),o)
  }
 }
 return [...found.values()].sort((a,b)=>Number(!!a.tracks?.Recall?.wins)-Number(!!b.tracks?.Recall?.wins)).slice(0,limit)
}
export function repeatSteps(l,scene){
 const index=SCENES[l].indexOf(scene)
 return (index<0?dialogue[l][0]:dialogue[l][index]).map(([text,en,task,answer,meaning])=>({text,en,task,answer,meaning}))
}
export function phraseSteps(l,focus){
 const list=focus.filter(c=>c.m)
 return (list.length?list:localLibrary(l).filter(c=>c.g==='dialogue').slice(0,4)).slice(0,8).map(c=>({
  text:'',en:'',task:'Say: '+c.m,answer:c.x,meaning:c.m,reading:c.r
 }))
}
export const exactAnswer=(attempt,answer)=>!!norm(attempt)&&norm(attempt)===norm(answer)
