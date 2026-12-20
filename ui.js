import {LANG} from './content.js'
import {localLibrary} from './coach.js'
import {profile,upsert,cardFor,uid} from './memory.js'
import {openDB,persist} from './storage.js'
export const $=id=>document.getElementById(id)
export const main=$('main'),modal=$('modal')
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const opt=(arr,v)=>arr.map(a=>`<option ${a===v?'selected':''}>${esc(a)}</option>`).join('')
export const pct=(n,t)=>t?Math.round(100*n/t)+'%':'—'
export const panel=(s,cls='')=>`<section class="panel ${cls}">${s}</section>`
export const row=s=>`<div class="row">${s}</div>`
export const between=s=>`<div class="between">${s}</div>`
export const muted=s=>`<p class="muted">${s}</p>`
export const tag=s=>`<span class="tag">${esc(s)}</span>`
export const title=(t,p='')=>`<div><div class="eyebrow kicker">${esc(LANG[lang].name)} &nbsp; / &nbsp; Sabi</div><h1>${esc(t)}</h1></div>${p?muted(p):''}`
export const meter=(v,n,label)=>`<progress aria-label="${esc(label)}" value="${v}" max="${n||1}"></progress>`
export const paths={book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',play:'M6 3l15 9-15 9Z',chat:'M4 4h16v13H9l-5 4Z M8 9h8M8 12h5',repeat:'M4 11a8 8 0 1 1 2 7M4 5v6h6',arrow:'M4 12h16m-6-6 6 6-6 6',mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 1 1-6 0Zm-4 6a7 7 0 0 0 14 0m-7 7v3',star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z'}
export const icon=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="${paths[n]}"/></svg>`
let actions=new Map(),seq=0,timer
export function btn(label,fn,cls='',extra=''){
 const id=++seq
 actions.set(id,fn)
 return `<button type="button" class="${cls}" data-action="${id}" ${extra}>${label}</button>`
}
export function reset(){actions.clear()}
// Discard handlers after transcript rows, search results or dialog buttons disappear.
const cleanup=new MutationObserver(changes=>{
 for(const change of changes)for(const node of change.removedNodes){
  if(node.nodeType!==1||node.isConnected)continue
  if(node.dataset.action)actions.delete(+node.dataset.action)
  for(const b of node.querySelectorAll('[data-action]'))actions.delete(+b.dataset.action)
 }
})
cleanup.observe(document.body,{childList:true,subtree:true})
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-action]')
 if(!el)return
 const fn=actions.get(+el.dataset.action)
 if(!fn)return
 try{const p=fn(el);if(p?.then){el.disabled=true;await p}}
 catch(error){toast(error.message||'Please try again.')}
 finally{el.disabled=false}
})
export function toast(msg){
 const target=modal.open?$('notice'):$('toast')
 if(!target)return
 target.hidden=false;target.textContent=msg
 clearTimeout(timer);timer=setTimeout(()=>{target.hidden=true},5000)
}
export function dialog(t,s){
 modal.innerHTML=between(`<h2>${esc(t)}</h2>`+btn('Close',()=>modal.close(),'ghost'))+s+'<p id="notice" role="status" hidden></p>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
export const db=await openDB().catch(e=>{main.textContent='Could not open your saved data. No data was replaced. '+e.message;throw e})
export let lang=Object.hasOwn(LANG,localStorage.getItem('sabi:lang'))?localStorage.getItem('sabi:lang'):'ja'
export let exampleQuery=''
export const setExampleQuery=q=>{exampleQuery=String(q||'').slice(0,160)}
export const change=l=>{lang=l;exampleQuery='';localStorage.setItem('sabi:lang',l)}
export const person=()=>profile(db,lang)
export const cards=()=>Object.values(db.items).filter(c=>c.lang===lang&&c.kind==='card')
export const events=()=>db.events.filter(e=>e.lang===lang)
export const phrases=()=>[...localLibrary(lang),...db.generated.filter(c=>c.lang===lang)]
export const card=x=>cardFor(db,lang,x)
export const save=()=>persist(db).catch(()=>toast('Could not save. Export a backup before closing this page.'))
export function add(o){const c=upsert(db,lang,o);save();return c}
export function go(v){
 modal.close()
 if(location.hash==='#'+v)refresh()
 else location.hash=v
}
export function findExamples(q=''){setExampleQuery(q);go('examples')}
export const refresh=()=>window.dispatchEvent(new Event('sabi-render'))
export function edit(o={},after=refresh){
 const old=card(o.x||'')
 const a={...o,...old,m:old?.m||o.m,r:old?.r||o.r}
 dialog(old?'Edit expression':'Save expression',`<div class="stack">
 <label>Expression<input id="expression" value="${esc(a.x)}"></label>
 <label>Meaning<input id="meaning" value="${esc(a.m)}"></label>
 <label>Reading<input id="reading" value="${esc(a.r)}"></label>
 <label>Example<textarea id="example">${esc(a.ex)}</textarea></label>
 <label>Personal note<input id="note" value="${esc(a.note)}"></label>
 ${row(btn('Save',()=>{
  const x=$('expression').value.trim(),m=$('meaning').value.trim()
  if(!x||!m)return toast('Add both the expression and its meaning.')
  if(card(x)&&card(x)!==old)return toast('That expression is already saved.')
  const data={x,m,r:$('reading').value.trim(),ex:$('example').value.trim(),note:$('note').value.trim()}
  if(old){upsert(db,lang,o);Object.assign(old,data)}
  else add({...a,...data})
  save();modal.close();after();toast('Saved to your deck.')
 },'primary')+(old?btn('Delete',()=>{
  if(!confirm('Remove this card and its schedule?'))return
  delete db.items[old.id];save();modal.close();after()
 },'danger'):''))}</div>`)
}
export const unique=arr=>[...new Map(arr.map(c=>[c.x,c])).values()]
export const makeId=uid
