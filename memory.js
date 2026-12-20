import {LANG} from './content.js'
export const day=86400000
export const skills=['Read','Recall','Listen','Write','Speak','Use']
export const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'')
export const dateKey=t=>new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,10)
export const uid=()=>crypto.randomUUID()
export function empty(){
 return {version:2,items:{},people:{},events:[],videos:{},generated:[],notes:{},usage:[],community:[]}
}
export function profile(db,l){
 return db.people[l]??={level:'Beginner',minutes:15,goal:'Everyday conversation',interests:'',units:[],chat:[],history:[],fixes:[],scene:'',mode:'Chat',tone:'Friendly',help:true,speed:1}
}
export function fresh(){return {ivl:0,due:0,ease:2.5,reps:0,tries:0,wins:0}}
export function schedule(c,g,time=Date.now()){
 const reps=g===0?0:c.reps+1
 const ease=Math.max(1.3,Math.min(3,c.ease+[-.2,-.15,0,.15][g]))
 const ivl=!g?0:reps===1?[0,.25,1,3][g]:Math.max(c.ivl+1,Math.round(c.ivl*ease*[0,.55,1,1.35][g]))
 return {ivl,ease,reps,due:time+(ivl*day||60000),tries:c.tries+1,wins:c.wins+Number(g>=2)}
}
export function cardFor(db,l,x){
 return Object.values(db.items).find(c=>c.lang===l&&c.kind==='card'&&c.x.trim()===x.trim())
}
export function upsert(db,l,o){
 if(!o.x?.trim())throw Error('Enter a phrase first.')
 let c=cardFor(db,l,o.x)
 if(!c){
   const id=uid()
   c=db.items[id]={id,kind:'card',lang:l,x:o.x.trim(),m:'',r:'',at:Date.now(),tracks:{}}
 }
 for(const k of ['m','r','src','ex','g','w','video','s','e','unit','note','words','grammar','use','literal','slang'])
   if((c[k]==null||c[k]==='')&&o[k]!=null)c[k]=o[k]
 return c
}
export function record(db,c,skill,grade,seconds,hint=false,at=Date.now()){
 const prior=c.tracks[skill]||fresh()
 grade=hint?Math.min(grade,1):grade
 c.tracks[skill]=schedule(prior,grade,at)
 db.events.push({id:uid(),lang:c.lang,card:c.id,skill,grade,seconds,at,hint,late:prior.ivl>=1&&prior.due<=at})
}
export function due(cards,skill,time=Date.now()){
 return cards.filter(c=>c.m&&(c.tracks[skill]?.due||0)<=time)
 .sort((a,b)=>(a.tracks[skill]?.due??Infinity)-(b.tracks[skill]?.due??Infinity))
}
export function plan(cards,events,limit){
 const focus=skills.map(skill=>{
   const recent=events.filter(e=>e.skill===skill).slice(-15)
   return {skill,score:(recent.filter(e=>e.grade>=2).length+1)/(recent.length+2)}
 }).sort((a,b)=>a.score-b.score)
 const all=focus.flatMap(({skill})=>due(cards,skill).map(c=>({c,skill})))
 all.sort((a,b)=>Number(!!b.c.tracks[b.skill])-Number(!!a.c.tracks[a.skill]))
 const seen=new Set()
 return all.filter(({c})=>!seen.has(c.id)&&seen.add(c.id)).slice(0,limit)
}
export function readBackup(raw){
 if(!raw||typeof raw.items!=='object'||!raw.items||Array.isArray(raw.items)||![undefined,1,2].includes(raw.version))throw Error('Unsupported backup.')
 const out=empty()
 if(raw.version===2){
   for(const k of ['people','videos','notes','generated','events','usage','community']){
    if(raw[k]==null)continue
    if(typeof raw[k]!=='object'||Array.isArray(raw[k])!==Array.isArray(out[k]))throw Error('Invalid '+k)
    out[k]=raw[k]
   }
   for(const [l,p] of Object.entries(out.people)){
    if(!Object.hasOwn(LANG,l)||!p||!['chat','history','units','fixes'].every(k=>Array.isArray(p[k])))throw Error('Invalid learner profile.')
   }
 }
 for(const it of Object.values(raw.items)){
   if(!it||!Object.hasOwn(LANG,it.lang)||typeof it.id!=='string'||!/^[\w-]+$/.test(it.id)||Object.hasOwn(Object.prototype,it.id))throw Error('Invalid item.')
   if(it.kind==='clip'&&typeof it.yid==='string'){out.items[it.id]=it;continue}
   if(it.kind!=='card'||typeof it.x!=='string'||!it.x.trim())throw Error('Invalid card.')
   const tracks={}
   for(const s of skills){
    const t=it.tracks?.[s]||(s==='Read'&&it.due!=null?it:null)
    if(t){
     tracks[s]=fresh()
     for(const k in tracks[s])if(Number.isFinite(t[k]))tracks[s][k]=t[k]
    }
   }
   out.items[it.id]={...it,m:String(it.m||''),tracks}
 }
 return out
}
export function merge(db,other){
 // Local progress wins on an ID conflict. Enrich matching cards without replacing schedules.
 const ids=new Map()
 for(const c of Object.values(other.items)){
   const match=c.kind==='card'&&cardFor(db,c.lang,c.x)
   if(match){
    ids.set(c.id,match.id)
    upsert(db,c.lang,c)
    match.tracks={...c.tracks,...match.tracks}
   }else if(!Object.hasOwn(db.items,c.id))db.items[c.id]=c
   else if(c.kind==='card'){const id=uid();ids.set(c.id,id);db.items[id]={...c,id}}
 }
 for(const [l,incoming] of Object.entries(other.people)){
   const local=db.people[l]
   if(!local){db.people[l]=incoming;continue}
   const result=db.people[l]=local.customized?{...incoming,...local}:{...local,...incoming}
   const union=(a,b,id)=>[...new Map([...a,...b].map(v=>[id(v),v])).values()]
   result.units=[...new Set([...local.units,...incoming.units])]
   result.missions=[...new Set([...(local.missions||[]),...(incoming.missions||[])])]
   result.fixes=union(incoming.fixes,local.fixes,a=>a.id)
   result.history=union(incoming.history,local.history,a=>a.at)
   const newest=local.chat.at(-1)?.at||0
   const remote=incoming.chat.at(-1)?.at||0
   const active=newest>=remote?local:incoming,previous=newest>=remote?incoming:local
   result.chat=active.chat
   if(newest&&remote&&previous.chat[0].at!==active.chat[0].at){
    const at=previous.chat.at(-1).at
    if(!result.history.some(h=>h.at===at))result.history.unshift({at,chat:previous.chat,mode:previous.mode,scene:previous.scene})
   }
 }
 for(const k of ['notes','videos'])db[k]={...other[k],...db[k]}
 for(const k of ['events','generated','usage','community']){
   const known=new Set(db[k].map(a=>a.id))
   for(const a of other[k])if(!known.has(a.id))db[k].push(k==='events'?{...a,card:ids.get(a.card)||a.card}:a)
 }
 db.events.sort((a,b)=>a.at-b.at)
 return db
}
