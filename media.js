export function seconds(str){
 return str.trim().replace(',','.').split(':').reduce((t,n)=>t*60+Number(n),0)
}
export const fmt=t=>t==null?'':Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
export function parseSubs(txt){
 const raw=txt.replace(/\r/g,'').replace(/^\uFEFF?WEBVTT.*\n/,'').trim()
 const clean=s=>s.replace(/<[^>]*>|\{[^}]*\}/g,'').trim()
 const out=[]
 if(raw.includes('-->')){
  for(const block of raw.split(/\n\s*\n/)){
   const lines=block.split('\n'),i=lines.findIndex(s=>s.includes('-->'))
   if(i<0)continue
   const [a,b]=lines[i].split('-->'),s=seconds(a),e=seconds(b.trim().split(/\s/)[0])
   const x=clean(lines.slice(i+1).join(' '))
   if(x&&Number.isFinite(s)&&e>s)out.push({s,e,x})
  }
 }else{
  let t=null
  for(const line of raw.split('\n')){
   let x=clean(line)
   if(!x)continue
   const m=x.match(/^\[?(\d{1,3}(?::\d\d){1,2}(?:[.,]\d+)?)\]?(?:\s+|$)/)
   if(m){t=seconds(m[1]);x=x.slice(m[0].length).trim()}
   if(x){out.push({s:t,e:null,x});t=null}
  }
  let next=null
  for(const c of out.slice().reverse())if(c.s!=null){c.e=next>c.s?next:c.s+4;next=c.s}
 }
 return out.map(c=>{const i=c.x.indexOf('||');return i<0?c:{...c,x:c.x.slice(0,i).trim(),en:c.x.slice(i+2).trim()}}).filter(c=>c.x)
}
export function youtube(raw){
 try{
  const u=new URL(raw),host=u.hostname.replace(/^(www|m|music)\./,'')
  if(u.protocol!=='https:')return null
  const id=host==='youtu.be'?u.pathname.slice(1):host==='youtube.com'?u.searchParams.get('v')||u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]:null
  return /^[\w-]{11}$/.test(id||'')?id:null
 }catch{return null}
}
export const at=(id,t)=>'https://www.youtube.com/watch?v='+id+'&t='+Math.floor(t||0)+'s'
export function tokens(x,l){
 if(!Intl.Segmenter)return x.split(/\s+/)
 return [...new Intl.Segmenter(l,{granularity:'word'}).segment(x)].filter(t=>t.isWordLike).map(t=>t.segment)
}
