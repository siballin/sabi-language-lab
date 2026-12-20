// Public content only. Reject malformed packs before rendering or caching.
export const languages=['ja','ko','ceb','es']
export const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
const str=(s,n=600)=>typeof s==='string'&&s.trim().length>0&&s.length<=n
const fields=(o,keys)=>o&&keys.every(k=>str(o[k]))
export function validIndex(o){
 return o?.version===1&&Array.isArray(o.dates)&&o.dates.length<=10000&&o.dates.every(dateOK)&&new Set(o.dates).size===o.dates.length
}
export function validPack(o,date){
 if(o?.version!==1||o.date!==date||!dateOK(date)||!o.languages||Object.keys(o.languages).length!==4)return false
 const set=(a,n,fn)=>Array.isArray(a)&&a.length===n&&a.every(fn)
 return languages.every(l=>{
  const p=o.languages[l]
  return p&&set(p.conversations,3,c=>fields(c,['id','title','level'])&&['Beginner','Intermediate','Advanced'].includes(c.level)&&Array.isArray(c.steps)&&c.steps.length>=2&&c.steps.length<=6&&c.steps.every(s=>fields(s,['text','en','task','answer','meaning'])&&(s.reading==null||str(s.reading))))&&new Set(p.conversations.map(c=>c.id)).size===3&&
   set(p.vocabulary,10,v=>fields(v,['x','m','r','w']))&&set(p.slang,5,v=>fields(v,['x','m','r','w','g']))&&
   set(p.grammar,3,g=>fields(g,['title','prompt','answer','meaning','explanation']))&&set(p.culture,2,c=>fields(c,['title','text']))
 })
}
