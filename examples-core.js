// Search only user-imported text and explicitly sourced public timestamps.
import {youtube,parseSubs} from './media.js'
export const EXAMPLE_LANGS=['ja','ko','ceb','es']
const id=v=>typeof v==='string'&&/^[\w-]{11}$/.test(v)
const str=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n
const time=s=>typeof s==='number'&&Number.isFinite(s)&&s>=0&&s<86400
export const validRange=(s,e)=>time(s)&&(e==null||time(e)&&e>s&&e-s<=300)
export function safeSource(raw){
 try{const url=new URL(raw);return url.protocol==='https:'&&!url.username&&!url.password&&raw.length<=800?url.href:null}catch{return null}
}
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
export const exampleKey=h=>[h.lang,h.yid,h.s,normalized(h.x,h.lang)].join('|')
export function validExample(h){
 return h&&EXAMPLE_LANGS.includes(h.lang)&&id(h.yid)&&str(h.title,200)&&str(h.creator,140)&&str(h.x,180)&&str(h.m,300)&&Object.hasOwn(h,'e')&&validRange(h.s,h.e)&&['transcript','chapter'].includes(h.kind)&&safeSource(h.source)&&dateOK(h.verified)
}
export function validExampleIndex(data){
 return data?.version===1&&Array.isArray(data.examples)&&data.examples.length<=10000&&data.examples.every(validExample)&&new Set(data.examples.map(exampleKey)).size===data.examples.length
}
export function normalized(s,l){
 let n=String(s??'').normalize('NFKC').toLowerCase()
 if(l==='es'||l==='ceb')n=n.normalize('NFD').replace(/\p{M}/gu,'').normalize('NFC')
 n=n.replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
 return l==='ja'||l==='ko'?n.replace(/ /g,''):n
}
export function phraseMatch(text,query,l){
 const n=normalized(text,l),q=normalized(query,l)
 if(!q)return false
 return l==='ja'||l==='ko'?n.includes(q):(' '+n+' ').includes(' '+q+' ')
}
export function transcriptCues(raw){
 if(typeof raw!=='string'||raw.length>5000000)throw Error('Use a subtitle file under 5 MB.')
 const a=parseSubs(raw).filter(c=>validRange(c.s,c.e)&&c.e!=null&&str(c.x,2000)).slice(0,20000)
 const seen=new Set()
 return a.sort((a,b)=>a.s-b.s).filter(c=>{const k=c.s+'|'+c.x;if(seen.has(k))return false;seen.add(k);return true})
}
export function mergeCues(old=[],incoming=[]){
 const a=Array.isArray(old)?old:[]
 const map=new Map(a.filter(c=>c&&typeof c.x==='string').map(c=>[c.s+'|'+c.x,c]))
 for(const c of incoming){const k=c.s+'|'+c.x,existing=map.get(k);if(!existing)map.set(k,c);else if(!existing.en&&c.en)map.set(k,{...existing,en:c.en})}
 return [...map.values()].sort((a,b)=>(a.s??Infinity)-(b.s??Infinity))
}
export function publicHits(data,l,q=''){
 return (validExampleIndex(data)?data.examples:[]).filter(h=>h.lang===l&&(!q||phraseMatch(h.x,q,l)))
 .sort((a,b)=>b.verified.localeCompare(a.verified)||Number(b.kind==='transcript')-Number(a.kind==='transcript'))
}
export function localHits(videos,l,q,limit=80){
 if(!normalized(q,l))return []
 const hits=[]
 for(const v of Object.values(videos||{})){
  if(!v||v.lang!==l||!id(v.yid)||v.example||!Array.isArray(v.cues))continue
  const cues=v.cues.filter(c=>c&&str(c.x,2000)&&validRange(c.s,c.e)&&c.e!=null).slice(0,20000).sort((a,b)=>a.s-b.s)
  for(let i=0;i<cues.length&&hits.length<limit;i++){
   const first=cues[i]
   let x=first.x,m=first.en||'',end=first.e
   for(let j=i;j<=Math.min(i+2,cues.length-1);j++){
    if(j!==i){
     const next=cues[j]
     if(next.s>end+1.5||next.s<first.s||next.e-first.s>45)break
     if(phraseMatch(next.x,q,l))break
     x+=' '+next.x;m=m&&next.en?m+' '+next.en:'';end=Math.max(end,next.e)
    }
    if(phraseMatch(x,q,l)){
     hits.push({lang:l,yid:v.yid,title:String(v.name||'Imported video'),creator:'Your transcript',x,m,s:first.s,e:end,kind:'local',source:'https://www.youtube.com/watch?v='+v.yid});break
    }
   }
  }
  if(hits.length>=limit)break
 }
 return hits
}
export function bookmarkHits(items,l,q){
 return Object.values(items||{}).filter(c=>c&&c.kind==='clip'&&c.lang===l&&id(c.yid)&&time(c.t)&&str(c.line,2000)&&(!q||phraseMatch(c.line,q,l))).map(c=>({lang:l,yid:c.yid,title:c.title||'Saved clip',creator:'Your bookmarks',x:c.line,m:c.note||'',s:c.t,e:validRange(c.t,c.e)?c.e??null:null,kind:'bookmark',source:'https://www.youtube.com/watch?v='+c.yid}))
}
export function distinctHits(hits,limit=100){
 const seen=new Set()
 return hits.filter(h=>{const key=exampleKey(h);if(seen.has(key))return false;seen.add(key);return true}).slice(0,limit)
}
export function externalSearch(l,q){
 const names={ja:'japanese',ko:'korean',es:'spanish'},query=String(q||'').trim()
 return {youglish:names[l]&&query?'https://youglish.com/pronounce/'+encodeURIComponent(query)+'/'+names[l]:null,
 youtube:'https://www.youtube.com/results?search_query='+encodeURIComponent((query?'"'+query+'" ':'')+({ja:'Japanese natural conversation',ko:'Korean natural conversation',ceb:'Bisaya Cebuano conversation',es:'Spanish natural conversation'}[l]||'language conversation'))}
}
export function playbackRange(h){
 if(!id(h.yid)||!validRange(h.s,h.e))throw Error('Invalid clip timestamp.')
 return {s:h.s,e:h.e??Math.min(86400,h.s+8),preview:h.e==null}
}
export function videoId(raw){return youtube(raw)}
