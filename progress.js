import {db,lang,person,main,cards,events,btn,tag,title,pct,muted,row,between,panel,meter,esc,save,edit,add,refresh,toast,$,makeId,dialog,modal} from './ui.js'
import {skills,day,dateKey} from './memory.js'
import {weak,retryWeak,quiz} from './study.js'
import {history,recordButton} from './speech.js'
import {costs} from './ai.js'
import {download} from './settings.js'
const win=e=>e.grade>=2
const ratio=a=>pct(a.filter(win).length,a.length)
const stat=(n,t)=>panel(`<div class="stat">${n}</div>`+muted(t))
function trend(all){
 const dates=Array.from({length:14},(_,i)=>dateKey(Date.now()-(13-i)*day))
 const counts=dates.map(d=>all.filter(e=>dateKey(e.at)===d).length)
 const max=Math.max(1,...counts)
 return panel('<h2>Practice history</h2><div class="chart">'+counts.map((n,i)=>`<div title="${dates[i]} · ${n} attempts">${n}<i style="height:${Math.max(3,76*n/max)}px"></i>${dates[i].slice(-2)}</div>`).join('')+'</div>'+muted('Attempts per day over the last two weeks.'))
}
const missions=['Order food without switching languages','Describe a photo for 30 seconds','Watch a scene without subtitles','Ask someone for directions','Record a one-minute diary','Retell a scene in your own words','Send a voice message to a language partner']
export function challenges(){
 const p=person()
 p.missions??=[]
 const a=db.community.filter(o=>o.lang===lang)
 const task=missions[Math.floor(Date.now()/day)%missions.length]
 return panel('<h2>Weekly challenges</h2>'+muted('Practice with a friend or on your own. Share a phrase pack as a file. It contains expressions and meanings only.')+
 [...missions,...a.map(o=>o.task)].map(x=>between(esc(x)+btn(p.missions.includes(x)?'Completed':'Mark done',()=>{
   p.missions=p.missions.includes(x)?p.missions.filter(t=>t!==x):[...p.missions,x];save();refresh()
 }))).join('')+row(btn('Share practice pack',()=>{
 const words=cards().filter(c=>c.m).slice(-10).map(({x,m})=>({x,m}))
 if(!words.length)return toast('Save a phrase first.')
 dialog('Review practice pack',muted(esc(task))+words.map(c=>row(esc(c.x)+' · '+esc(c.m))).join('')+btn('Download pack',()=>download({lang,task,words},'Sabi-practice-'+lang),'primary'))
 })+btn('Open partner pack',()=>$('pack').click()))+'<input hidden type="file" id="pack" accept=".json">')
}
export function progress(){
 const a=events(),p=person(),all=cards(),tried=a.filter(e=>e.seconds>0),recent=a.filter(e=>e.at>Date.now()-7*day)
 const previous=a.filter(e=>e.at<=Date.now()-7*day&&e.at>Date.now()-14*day)
 const active=all.filter(c=>['Recall','Speak','Use'].some(k=>c.tracks[k]?.wins)).length
 const usage=db.usage.filter(e=>e.lang===lang)
 const dollars=usage.reduce((s,e)=>{const [x,y]=costs[e.model]||[0,0];return s+(x*e.input+y*e.output)/1e6},0)
 const task=missions[Math.floor(Date.now()/day)%missions.length]
 main.innerHTML=title('Your progress','Success means a Good or Easy rating without a hint, a correct dictation, or verified usage. A dash means there is no evidence yet.')+
 `<div class="stats">${stat(all.length,'Saved phrases')+stat(active,'Produced successfully')+stat(ratio(a.filter(e=>e.late)),'Delayed recall')+stat(tried.length?Math.round(tried.reduce((s,e)=>s+e.seconds,0)/tried.length)+'s':'—','Mean response time')}</div>`+
 `<div class="pair">${panel('<h2>Skill breakdown</h2>'+skills.map(k=>{
 const sub=a.filter(e=>e.skill===k)
 return between(`<b>${k}</b>${muted(sub.length+' attempts · '+ratio(sub))}`)+meter(sub.filter(win).length,sub.length,k)
 }).join(''))}
 <div class="stack">${trend(a)+panel('<h2>Weekly report</h2>'+between('Last 7 days'+tag(recent.length+' attempts · '+ratio(recent)))+between('Previous 7 days'+tag(previous.length+' attempts · '+ratio(previous)))+muted('Hints used on '+pct(recent.filter(e=>e.hint).length,recent.length)+' of recent attempts. '+all.filter(c=>Date.now()-c.at<7*day).length+' new expressions.'),'mint')}</div></div>
 <div class="pair">${panel(between('<h2>Mistakes</h2>'+btn('Practice weaknesses',retryWeak))+
 (weak().map(c=>between(esc(c.x)+tag(Object.keys(c.tracks).filter(s=>{const t=c.tracks[s];return t.tries&&(!t.reps||t.wins/t.tries<.75)}).join(', ')))).join('')||muted('Missed cards will appear here.'))+
 p.fixes.map(f=>panel(`<s>${esc(f.original)}</s><p>${esc(f.correct)}</p>`+muted(esc(f.why))+row(btn('Save correction',()=>edit({x:f.correct,m:f.m,src:'Tutor correction'}))+btn(f.done?'Reopen':'Resolved',()=>{f.done=!f.done;save();refresh()})))).join(''))}
 ${panel('<h2>Speaking journal</h2>'+muted('Today’s prompt')+`<h3>${esc(task)}</h3>`+recordButton(task)+'<div id="take"></div>'+muted('Recordings stay in this browser. Open the archive to compare attempts.')+'<details id="archive"><summary>Recording archive</summary><div id="recordings" class="stack"></div></details>')}</div>
 ${challenges()}
 <details class="panel"><summary>Media & vocabulary</summary>${Object.values(db.videos).filter(v=>v.lang===lang).map(v=>between(esc(v.name)+tag(all.filter(c=>c.video===v.id).length+' saved'))).join('')||muted('Load a video in Watch to track its vocabulary.')}
 ${all.slice(-20).reverse().map(c=>between(esc(c.x)+tag(skills.filter(k=>c.tracks[k]?.wins).length+' / 6 skills'))).join('')}</details>
 <details class="panel"><summary>Claude usage</summary>${muted(usage.length+' requests · '+usage.reduce((n,e)=>n+e.input+e.output,0)+' tokens · $'+dollars.toFixed(4)+' estimated standard cost. Check actual charges with the provider.')}</details>`
 $('archive').ontoggle=()=>{if($('archive')?.open)history()}
 $('pack').onchange=async e=>{
  try{
   const pack=JSON.parse(await e.target.files[0].text())
   if(pack.lang!==lang||typeof pack.task!=='string'||!Array.isArray(pack.words)||!pack.words.length||pack.words.length>50||!pack.words.every(c=>typeof c.x==='string'&&c.x.trim()&&typeof c.m==='string'&&c.m.trim()))throw Error()
   dialog('Partner challenge',muted(esc(pack.task))+pack.words.map(o=>row(esc(o.x)+' · '+esc(o.m))).join('')+btn('Add & practice',()=>{
    db.community.push({lang,id:makeId(),task:pack.task});modal.close()
    quiz(pack.words.map(({x,m})=>({c:add({x,m}),skill:'Recall'})))
   }))
  }catch{toast('Choose a valid pack for this language.')}
 }
}
