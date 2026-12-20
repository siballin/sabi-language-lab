import {courses,lesson,PRE,LANG} from './content.js'
import {day,record,norm,skills,due,plan,dateKey} from './memory.js'
import {db,lang,person,cards,card,events,phrases,add,edit,unique,save,refresh,main,$,esc,go,btn,tag,title,muted,panel,between,row,opt,dialog,modal,toast,meter,icon,pct,findExamples} from './ui.js'
import {speak,dictate,recordButton,stopSpeech,comparison} from './speech.js'
import {collection,topics,contains} from './coach.js'
import {settings} from './settings.js'

const modes=['Read','Recall','Listen','Dictation','Gap fill','Build','Speak','Use']
const skillOf=m=>({'Gap fill':'Write',Build:'Write',Dictation:'Write',Write:'Write'}[m]||m)
const line=(ic,name,detail,action)=>`<div class="listitem"><div class="icon">${icon(ic)}</div><div class="grow"><b>${esc(name)}</b>${muted(esc(detail))}</div>${action}</div>`
const here=()=>courses[lang]
const nextUnit=()=>{
 const p=person()
 const start=p.placement||0
 const recommended=here().findIndex((_,i)=>i>=start&&!p.units.includes(i))
 return recommended>=0?recommended:here().findIndex((_,i)=>!p.units.includes(i))
}
export const weak=()=>cards().filter(c=>Object.values(c.tracks).some(t=>t.tries&&(!t.reps||t.wins/t.tries<.75)))
const mixed=()=>plan(cards(),events(),Math.max(3,Math.ceil(person().minutes/2)))
export const dueTotal=()=>cards().filter(c=>c.m&&skills.some(k=>(c.tracks[k]?.due||0)<=Date.now())).length
export function today(){
 const p=person(),i=nextUnit(),all=events(),recent=all.filter(e=>dateKey(e.at)===dateKey(Date.now()))
 const count=recent.length,goal=Math.max(2,Math.round(p.minutes/2)),done=p.units.length
 const queue=mixed(),first=queue.length?()=>quiz(queue):i>=0?()=>unit(i):()=>go('explore')
 const daily=btn(queue.length?'Start review '+icon('arrow'):i>=0?'Start lesson '+icon('arrow'):'Find new words '+icon('arrow'),first,'primary')
 const clips=Object.values(db.videos).filter(v=>v.lang===lang).sort((a,b)=>b.at-a.at)
 const misses=new Set(weak())
 const focus=queue.find(({c})=>misses.has(c))?.c
 const mins=Math.max(1,Math.floor(p.minutes/4))
 main.innerHTML=`<section class="hero"><div class="copy"><div class="eyebrow kicker">${esc(LANG[lang].name)} · ${p.minutes} min plan</div>
 <h1>${({es:'¡Hola!',ja:'こんにちは',ko:'안녕하세요',ceb:'Kumusta!'})[lang]}</h1>
 <p>${queue.length?'Practice '+queue.length+' saved expressions, then try one in a new conversation.':i>=0?'Start with '+esc(here()[i][0].toLowerCase())+', then bring what you learn into a real conversation.':'Bring a new phrase from a favorite show into your next conversation.'}</p>
 ${row(daily+btn('Daily practice',()=>go('daily'))+btn('Edit plan',settings,'ghost'))}</div><div class="art" role="img" aria-label="A red train crossing the water beneath a mountain at sunset"></div></section>
 <div class="split"><div class="stack">
 ${panel(between('<h2>Today’s plan</h2>'+tag(p.minutes+' min'))+
 line('book',i<0?'Revisit foundations':here()[i][0],'Lesson '+(i<0?1:i+1)+' · '+mins+' min',btn('Learn',()=>unit(Math.max(0,i))))+
 line('repeat',focus?'Revisit '+focus.x:'Active recall',queue.length?queue.length+' expressions · '+mins+' min':'Try the starter set · '+mins+' min',btn('Practice',()=>queue.length?quiz(queue):starterQuiz()))+
 line('play',clips.length?'Continue your clip':'Listen to a scene','Shadow a line · '+mins+' min',btn('Watch',()=>go('watch')))+
 line('chat','Use it in conversation',p.goal+' · '+(p.minutes-3*mins)+' min',btn('Tutor',()=>go('tutor'))))}
 </div><div class="stack">
 ${panel(between('<h2>Daily goal</h2>'+btn('Progress',()=>go('progress'),'ghost'))+`<div class="stat">${count} / ${goal}</div>`+meter(count,goal,'Daily practice')+muted(count>=goal?'Goal complete. Try a conversation to finish.':'Practice attempts across your skills')+between('<b>'+cards().length+' saved</b><b>'+done+' / '+here().length+' lessons</b>'))}
 ${panel('<div class="eyebrow">Phrase of the day</div>'+featured() ,'mint')}
 </div></div>
 ${Object.keys(db.items).length&&Date.now()-Number(localStorage.getItem('sabi:lastExport')||0)>7*day?muted('Your study history lives in this browser. Use Back up my progress below to keep a copy.') :''}`
}
function featured(){
 const list=phrases(),o=list[Math.floor(Date.now()/day)%list.length]
 return `<h2>${esc(o.x)}</h2><p>${esc(o.m)}</p>`+row(btn('Hear',()=>speak(o.x))+btn(card(o.x)?'Edit card':'Save phrase',()=>edit(o))+btn('Find in videos',()=>findExamples(o.x)))
}
export function learn(){
 const p=person()
 main.innerHTML=title('Foundations','Follow the lessons in order or start with a quick placement check.')+(lang==='es'?muted('Reading hints use an approximate Latin American pronunciation. Capitals mark stress. Set a region in Settings for speech and tutor practice.'):'')+panel(between(`<h2>${p.units.length} of ${here().length} complete</h2>`+btn('Check my level',placement))+meter(p.units.length,here().length,'Course progress'),'mint')+`<div class="cards">${here().map(([name,desc],i)=>panel(tag(p.units.includes(i)?'Complete':'Lesson '+(i+1))+`<h2>${name}</h2><p>${esc(desc)}</p>`+btn('Open lesson',()=>unit(i),nextUnit()===i?'primary':''))).join('')}</div>`
}
function placement(){
 let i=0,hits=[]
 function step(){
  const o=lesson(lang,i)[1]
  const options=[0,3,5].map(n=>lesson(lang,(i+n)%here().length)[1].m).sort(()=>Math.random()-.5)
  dialog('Placement · '+(i+1)+' / '+here().length,`<div class="big">${esc(o.x)}</div><div class="stack">${[...options,'I’m unsure'].map(m=>row(btn(esc(m),()=>{
    hits.push(m===o.m);i++
    if(i<here().length)return step()
    const n=hits.filter(Boolean).length,level=n<4?'Beginner':n<7?'Intermediate':'Advanced',first=hits.indexOf(false)
    dialog('Your starting point',`<p>${n} of ${i} correct on these starter items. Try ${first<0?'media practice':here()[first][0]} next.</p>`+muted('This sets tutor difficulty. Lessons stay available.')+btn('Use '+level,()=>{person().level=level;person().placement=Math.max(0,first);save();modal.close();first<0?go('watch'):unit(first)},'primary'))
  }))).join('')}</div>`)
 }
 step()
}
export function unit(i){
 const a=here()[i],examples=lesson(lang,i)
 main.innerHTML=title(a[0])+panel(tag('Lesson '+(i+1))+`<h2>${esc(a[1])}</h2>`,'mint')+`<div class="pair">${examples.map(o=>panel(`<div class="big">${esc(o.x)}</div>${muted(esc(o.r))}<p>${esc(o.m)}</p>`+row(btn('Listen',()=>speak(o.x))+btn('Save & edit',()=>edit(o,()=>unit(i)))+btn('Find in videos',()=>findExamples(o.x))))).join('')}</div>`+row(btn('Practice this lesson',()=>{
 const cs=examples.map(add)
 quiz([...cs.map(c=>({c,skill:'Read'})),...cs.map(c=>({c,skill:'Recall'}))],i)
 },'primary')+btn('All lessons',learn))
 window.scrollTo(0,0)
}
export function explore(){
 const list=unique([...phrases(),...cards()])
 main.innerHTML=title('Explore','Search by phrase, meaning or reading. Save expressions to review them across skills.')+
 panel(row(`<input id="search" aria-label="Search expressions" placeholder="Search expressions…"><select aria-label="Filter" id="category">${opt(['All','My deck','Collection','vocabulary','slang','casual','polite','rude','lesson','dialogue'])}</select>`+btn('New card',()=>edit())))+
 `<details class="panel"><summary>Build a themed collection</summary><div class="row"><input aria-label="Collection topic" id="topic" value="${esc(person().interests)}" placeholder="Travel, food, sports, music…">${btn('Find phrases',()=>{
 const a=collection(lang,$('topic').value,[...cards(),...phrases()],24)
 themed=a.map(c=>c.x);$('search').value='';$('category').value='Collection';show()
 if(!a.length)toast('No built-in phrases match that topic. Try Travel or Everyday.')
 },'primary')}</div>${row(topics.map(x=>btn(esc(x),()=>{$('topic').value=x;const a=collection(lang,x,[...cards(),...phrases()],24);themed=a.map(c=>c.x);$('search').value='';$('category').value='Collection';show()})).join(''))}${muted('Collections use bundled and saved expressions. You can also add your own.')}</details>
 <div class="cards" id="grid"></div>`
 let themed=[]
 function show(){
 const q=$('search').value.toLowerCase(),g=$('category').value
 $('grid').innerHTML=list.filter(o=>(g==='All'||g==='My deck'&&card(o.x)||g==='Collection'&&themed.includes(o.x)||g===o.g)&&[o.x,o.m,o.r,o.w,o.ex].join(' ').toLowerCase().includes(q)).map(o=>panel(between(`<span class="tag ${o.g==='rude'?'rude':''}">${esc(o.g||'Saved')}</span>`+btn('Hear',()=>speak(o.x),'ghost'))+`<h2>${esc(o.x)}</h2>${muted(esc(o.r))}<p>${esc(o.m||'Add a meaning')}</p>${muted(esc(o.w||o.note||''))}${o.ex?'<p>'+esc(o.ex)+'</p>':''}`+row(btn(card(o.x)?'Edit':'Save',()=>edit(o,show))+btn('Practice',()=>{if(!o.m)return edit(o);quiz([{c:add(o),skill:'Recall'}])},'primary')+btn('Find in videos',()=>findExamples(o.x))))).join('')||muted('No matches. Try another word or filter.')
 }
 $('search').oninput=show;$('category').onchange=show;show()
}
function starterQuiz(mode='Read'){quiz(phrases().slice(0,4).map(o=>({c:add(o),skill:mode})))}
let mode='Read'
export function practice(){
 const all=cards(),pool=all.filter(o=>o.m),dueNow=due(pool,skillOf(mode)),items=mixed()
 const start=arr=>quiz(arr.map(c=>({c,skill:mode})))
 main.innerHTML=title('Practice','Each skill has its own schedule. Rate your first attempt before trying again.')+
 panel(between('<h2>Adaptive review</h2>'+tag(dueTotal()+' ready'))+
 row(btn(items.length?'Start mixed review':'Try four starter phrases',()=>items.length?quiz(items):starterQuiz(),'primary')+btn('Practice weaknesses · '+weak().length,()=>retryWeak())),'mint')+
 panel('<h2>Choose an exercise</h2><div class="row tabs">'+modes.map(m=>btn(m,()=>{mode=m;practice()},m===mode?'active':'')).join('')+'</div>'+
 muted(({Read:'See the expression and recall the meaning.',Recall:'Translate from English without a hint.',Listen:'Hear a phrase and recall its meaning.',Dictation:'Type exactly what you hear. Requires a supported voice.',Build:'Put the shuffled pieces in order.','Gap fill':'Restore the missing part of a phrase.',Speak:'Record and compare your pronunciation.',Use:'Produce an original sentence and check it against the model.'})[mode])+
 row(btn(pool.length?'Start due · '+dueNow.length:'Start sample',()=>pool.length?start(dueNow.slice(0,15)):starterQuiz(mode),'primary',pool.length&&!dueNow.length?'disabled':'')+(pool.length?btn('Practice anytime',()=>start(pool.slice().sort(()=>Math.random()-.5).slice(0,10))):'')))+
 `<details class="panel"><summary>Custom practice</summary>
 <div class="row"><input id="filter" placeholder="Topic, word or source" aria-label="Filter deck"><select id="range" aria-label="Recently saved">${opt(['Any time','7 days','14 days','30 days'])}</select><select id="limit" aria-label="Exercise count">${opt([5,10,20,30])}</select></div>
 ${row(btn('Use saved cards',()=>{
 const q=$('filter').value.toLowerCase(),n=parseInt($('range').value)||Infinity
 start(pool.filter(c=>Date.now()-c.at<=n*day&&[c.x,c.m,c.w,c.note,c.src].join(' ').toLowerCase().includes(q)).slice(0,+$('limit').value))
 })+btn('Practice matching phrases',()=>{const a=collection(lang,$('filter').value,[...cards(),...phrases()],+$('limit').value);if(!a.length)return toast('No matches. Try another topic.');start(a.map(add))}))}</details>`+
 panel(between('<h2>Your deck · '+all.length+'</h2>'+btn('New card',()=>edit()))+
 (all.map(c=>{
 const t=c.tracks[skillOf(mode)]
 return line('book',c.x,(c.m||'Meaning needed')+' · '+(t?.due>Date.now()?new Date(t.due).toLocaleString():'Ready'),btn('Edit',()=>edit(c)))
 }).join('')||muted('Save phrases from lessons, Explore or Watch to build your deck.')))
}
export function retryWeak(){
 const a=weak().filter(c=>c.m).map(c=>({c,skill:Object.entries(c.tracks).filter(([,v])=>v.tries).sort((a,b)=>a[1].wins/a[1].tries-b[1].wins/b[1].tries)[0][0]}))
 if(!a.length)return toast('No weak cards yet. Try a review first.')
 quiz(a)
}
export function quiz(queue,unitIndex){
 if(!queue.length)return toast('No matching cards. Try another set.')
 let index=0,hits=0
 function step(){
  stopSpeech()
  if(index===queue.length){
   const passed=hits===queue.length
   if(passed&&unitIndex!=null&&!person().units.includes(unitIndex)){person().units.push(unitIndex);save()}
   main.innerHTML=title(passed?'Nicely done!':'Session complete')+panel(`<h2>${hits} of ${index} without help</h2>`+muted(unitIndex!=null&&!passed?'Get each prompt right without a hint to complete this lesson.':'Your next review will adapt to each answer.')+row(btn('Try again',()=>quiz(queue,unitIndex))+btn('Continue',()=>unitIndex!=null?learn():go('today'),'primary')),'mint')
   return
  }
  const {c,skill:m}=queue[index],skill=skillOf(m),audio=['Listen','Dictation'].includes(m)
  const start=Date.now()
  let hint=false,checked=false
  const pieces=c.x.trim().includes(' ')?c.x.split(/\s+/):Array.from(c.x)
  const gap=Math.floor(pieces.length/2)
  const prompt=audio?'Listen to the phrase':m==='Read'||m==='Speak'?c.x:m==='Gap fill'?pieces.map((x,i)=>i===gap?'____':x).join(' '):m==='Use'?'Use “'+c.x+'” in a new sentence.':c.m
  const expected=['Listen','Read'].includes(m)?c.m:m==='Gap fill'?pieces[gap]:c.x
  const hear=()=>speak(c.x)
  const tiles=pieces.slice().sort(()=>Math.random()-.5)
  if(tiles.length>1&&tiles.every((x,i)=>x===pieces[i]))tiles.push(tiles.shift())
  main.innerHTML=between(tag(m+' · '+(index+1)+' / '+queue.length)+btn('End session',refresh,'ghost'))+
  meter(index,queue.length,'Session progress')+
  panel(`<div class="big">${esc(prompt)}</div>${audio||m==='Speak'?row(btn('Play audio',hear)):''}
  ${m==='Build'?row(tiles.map(x=>btn(esc(x),el=>{$('answer').value+=x+(c.x.includes(' ')?' ':'');el.hidden=true},'tile')).join('')+btn('Reset',()=>{$('answer').value='';document.querySelectorAll('.tile').forEach(b=>b.hidden=false)})):''}
  ${m==='Speak'?row(recordButton(c.x))+ '<div id="take"></div>'+muted('Compare your recording to the model and rate intelligibility.'):''}
  <textarea id="answer" aria-label="Your answer" placeholder="${m==='Speak'?'Optional voice transcript':'Type your answer or recall it aloud'}" autocomplete="off"></textarea>
  ${row(btn('Voice input',()=>dictate('answer'))+btn('Hint',()=>{hint=true;$('hint').textContent=Array.from(expected)[0]+'…'})+btn('Check answer',check,'primary'))}
  <p id="hint"></p><div id="feedback" class="stack"></div>`,'prompt')
  if(audio&&!speak(c.x,{auto:true})){
   $('hint').textContent=lang==='ceb'?'Tap Play audio to download or start the free Cebuano voice. You can also switch to reading.':'Audio unavailable. Use an original clip in Watch or switch to reading.'
   $('hint').insertAdjacentHTML('afterend',row(btn('Switch to reading',()=>{queue[index]={c,skill:'Read'};step()})))
  }
  $('answer').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();check()}}
  function check(){
   if(checked)return
   checked=true
   const typed=$('answer').value.trim(),match=norm(typed)===norm(expected)
   const seconds=Math.round((Date.now()-start)/1000)
   $('answer').readOnly=true
   $('feedback').innerHTML=panel(`<b>${m==='Use'?'Check your phrasing':typed&&match?'Exact match':typed?'Compare your answer':'Self-check'}</b>
   ${m==='Speak'||m==='Dictation'?comparison(c.x,typed):''}
   <h2>${esc(c.x)}</h2><p>${esc(c.r)} · ${esc(c.m)}</p>${muted(esc(c.ex||c.use||''))}
   ${/^https:\/\/www\.youtube\.com\//.test(c.src)?`<a href="${esc(c.src)}" target="_blank" rel="noopener">Open source clip</a>`:''}
   ${row(btn('Listen',hear)+btn('Edit',()=>edit(c,()=>db.items[c.id]?step():refresh()))+btn('Find in videos',()=>findExamples(c.x))+(m==='Use'&&typed?btn('Check phrase',el=>{
     $('useFeedback').textContent=contains(typed,c.x,lang)?'Your answer contains the target expression. Compare the context with the example and rate your own answer.':'The exact expression was not found. An inflected or differently worded answer may still be valid. Compare your attempt with the model.'
     el.remove()
   }):''))}
   <p id="useFeedback"></p>
   ${muted(hint?'A hint limits this attempt to Hard.':'Rate your first try. Equivalent wording counts.')}
   ${row(['Again','Hard','Good','Easy'].map((g,n)=>btn(g,()=>{
     record(db,c,skill,n,seconds,hint)
     if(n>=2&&!hint)hits++
     save();index++;step()
   },n===2?'primary':'',hint&&n>=2?'disabled':'')).join(''))}`,'mint')
   $('feedback').scrollIntoView({block:'nearest'})
  }
  window.scrollTo(0,0)
 }
 step()
}
