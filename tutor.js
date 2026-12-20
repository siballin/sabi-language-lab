import {SCENES} from './content.js'
import {db,person,lang,main,$,save,btn,row,between,tag,panel,esc,title,muted,toast,dialog,modal,add,edit,makeId,cards,phrases,go,opt,findExamples} from './ui.js'
import {repeatSteps,phraseSteps,lookUp,exactAnswer} from './coach.js'
import {record} from './memory.js'
import {weak} from './study.js'
import {speak,dictate} from './speech.js'

export function cancelChat(){}
export function startDaily(steps,name){
 const p=person()
 archive();p.mode='Roleplay';p.scene='Custom';p.custom=name;p.guidedSteps=steps
 p.chat.push({...steps[0],kind:'prompt',index:0,at:Date.now()})
 save();go('tutor')
}
function targets(){
 const focus=(person().focus||[]).map(id=>db.items[id]).filter(c=>c?.lang===lang&&c.m)
 return [...new Set([...focus,...weak(),...cards().slice(-8).reverse()])].filter(c=>c.m).slice(0,8)
}
function archive(){
 const p=person()
 if(p.chat.length)p.history.unshift({at:Date.now(),chat:p.chat,mode:p.mode,scene:p.scene,steps:p.guidedSteps,custom:p.custom,objective:p.objective})
 p.chat=[];p.guidedSteps=null
 save()
}
function history(){
 const p=person()
 dialog('Past conversations',p.history.map((s,i)=>panel(between(esc(s.scene||s.mode)+btn('Resume',()=>{
  p.history.splice(i,1);archive();p.mode=s.mode;p.scene=s.scene;p.chat=s.chat;p.guidedSteps=s.steps;p.custom=s.custom;p.objective=s.objective;save();modal.close();tutor()
 }))+muted(new Date(s.at).toLocaleString())+muted(esc(s.chat.at(-1)?.text)))).join('')||muted('Start a new chat to archive the current one.'))
}
function report(){
 const p=person(),attempts=p.chat.filter(m=>m.kind==='feedback'&&m.rated)
 const checked=attempts.filter(m=>m.grade>=2).length,fix=p.chat.filter(m=>m.fix)
 dialog('Conversation report',panel(`<h3>${checked} of ${attempts.length} replies rated successful</h3>`+muted('Exact model matches and your self-assessments are recorded in practice history.'),'mint')+
 fix.map(m=>panel(esc(m.fix)+muted(esc(m.why)))).join('')+btn('Review mistakes',()=>go('progress')))
}
export function tutor(){
 const p=person()
 p.scene=p.scene||SCENES[lang][0]
 main.innerHTML=title('Tutor','Practice guided conversations, rehearse your saved phrases and look up expressions. Everything runs on this device.')+
 row(btn('Local AI conversations',()=>go('local'),'primary')+btn('Daily conversations',()=>go('daily'))) +
 `<div class="split"><div class="stack">${panel(between('<h2>'+esc(p.mode==='Chat'?'Conversation practice':p.mode)+'</h2>'+tag('Free practice'))+
 '<div class="chat" id="chat" aria-live="polite"></div>'+
 '<textarea id="say" aria-label="Message" placeholder="'+(p.mode==='Explain'?'Type a phrase to look up…':'Type your response in the target language…')+'"></textarea>'+
 row(btn('Voice input',()=>dictate('say'))+btn(p.mode==='Explain'?'Look up':'Send',submit,'primary','id="submit"')+btn('Session report',report)))}
 ${row(btn('New conversation',()=>{archive();tutor()})+btn('History',history))}
 </div><div class="stack">${panel('<h2>Session settings</h2>'+
 `<label>Mode<select id="mode">${opt(['Chat','Roleplay','Explain'],p.mode)}</select></label>
 ${p.mode==='Roleplay'?`<label>Scenario<select id="scene">${opt([...SCENES[lang],'Custom'],p.scene)}</select></label>
 ${p.scene==='Custom'?`<label>Rehearsal topic<input id="custom" value="${esc(p.custom)}"></label>${muted('Custom practice rehearses your saved expressions. Choose a built-in scenario for a complete dialogue.')}`:''}
 `:''}`+
 [['help','Show English'],['reading','Show reading'],['auto','Speak prompts']].map(([k,s])=>`<label class="row"><input type="checkbox" id="${k}" ${(p[k]??(k==='reading'))?'checked':''}>${s}</label>`).join(''))}
 ${panel('<h3>Practice targets</h3>'+muted(esc(targets().map(c=>c.x).join(' · ')||'Save expressions to rehearse them in conversation practice.')),'mint')}</div></div>`
 for(const k of ['mode','scene','help','reading','auto','custom']){
  const el=$(k);if(!el)continue
  el.onchange=()=>{
   if(['mode','scene','custom'].includes(k))archive()
   p[k]=el.type==='checkbox'?el.checked:el.value;save()
   if(k!=='custom')tutor()
  }
 }
 $('say').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();$('submit').click()}}
 messages()
}
const current=()=>person().chat.at(-1)
function messages(){
 const p=person(),box=$('chat')
 if(!box)return
 const last=current()
 box.innerHTML=p.chat.map(m=>{
  if(m.me)return `<div class="bubble me">${esc(m.text)}</div>`
  if(m.kind==='prompt')return `<div class="bubble">
  ${m.text?'<b>'+esc(m.text)+'</b>':''}
  ${p.help?muted(esc(m.en)):''}${muted(esc(m.task))}
  ${row((m.text?btn('Hear',()=>speak(m.text),'ghost')+btn('Find in videos',()=>findExamples(m.text),'ghost'):'')+(m===last?btn('Show hint',()=>{m.hint=true;save();messages()},'ghost'):''))}
  ${m.hint?muted('Model: '+esc(m.answer)):''}</div>`
  if(m.kind==='feedback')return `<div class="bubble">
  <b>${m.match&&!m.hint?'Exact match':m.hint?'Model shown':'Compare with the model'}</b>
  <p>${esc(m.answer)}</p>${p.reading!==false?muted(esc(m.reading)):''}${muted(esc(m.meaning))}
  ${!m.match?muted('Other natural replies may be valid. Rate your first attempt yourself.'):''}
  ${row(btn('Hear answer',()=>speak(m.answer),'ghost')+btn('Edit card',()=>edit({x:m.answer,m:m.meaning,r:m.reading},messages),'ghost')+btn('Find in videos',()=>findExamples(m.answer),'ghost'))}
  ${m.rated?tag(m.grade>=2?'Successful':'Needs practice'):m===last?row(btn('Needs practice',()=>rate(m,0))+btn('Got it',()=>rate(m,2),'primary',m.hint?'disabled':'')):''}
  </div>`
  if(m.kind==='done')return panel('<h3>Dialogue complete</h3>'+muted('Review the report or repeat the conversation.')+btn('Practice again',()=>{const steps=p.guidedSteps;archive();p.guidedSteps=steps;advance(0)}),'mint')
  if(m.kind==='lookup')return panel('<h3>'+esc(m.text)+'</h3>'+muted(esc(m.en))+ (m.words||[]).map(o=>between(esc(o.x)+' · '+esc(o.m)+btn('Save',()=>edit(o,messages)))).join('')+muted(esc(m.why||'')))
  return `<div class="bubble"><b>${esc(m.text)}</b>${p.reading!==false?muted(esc(m.reading)):''}${p.help?muted(esc(m.en)):''}${m.fix?muted(esc(m.fix)+' · '+esc(m.why)):''}</div>`
 }).join('')||panel('<h3>'+esc(p.mode==='Roleplay'?(p.scene==='Custom'?p.custom||'Phrase rehearsal':p.scene):p.mode==='Explain'?'Look up an expression':'Practice saved phrases')+'</h3>'+muted(p.mode==='Explain'?'Search the local dictionary for a phrase.':'Work through prepared replies and record how well you remembered each expression.')+(p.mode==='Explain'?'':btn('Start with a prompt',begin)),'mint')
 if(p.chat.length&&p.mode!=='Explain'&&!p.guidedSteps&&!['prompt','feedback','done'].includes(last?.kind))box.innerHTML+=panel(muted('This conversation was saved in an earlier version. Start guided practice when ready.')+btn('Start guided practice',()=>{archive();begin()}))
 box.scrollTop=box.scrollHeight
}
function begin(){
 const p=person()
 p.guidedSteps=p.mode==='Roleplay'&&p.scene!=='Custom'?repeatSteps(lang,p.scene):phraseSteps(lang,targets())
 advance(0)
}
function advance(i){
 const p=person(),step=p.guidedSteps?.[i]
 if(!step)p.chat.push({kind:'done',text:'Dialogue complete',at:Date.now()})
 else{
  p.chat.push({...step,kind:'prompt',index:i,at:Date.now()})
  if(p.auto&&step.text)speak(step.text,{auto:true})
 }
 save();messages()
}
function submit(){
 const p=person(),input=$('say'),text=input.value.trim()
 if(!text)return toast('Type a reply first.')
 if(p.mode==='Explain'){
  const d=lookUp(lang,text,[...phrases(),...cards()])
  p.chat.push({me:true,text,at:Date.now()},{kind:'lookup',text:d.entry?.x||text,en:d.entry?.m||'No exact dictionary entry.',words:[...(d.entry?[d.entry]:[]),...d.words],why:[d.grammar,d.use,!d.entry?'Matching expressions only. An unfamiliar phrase needs a translation from your own source.':''].filter(Boolean).join(' '),at:Date.now()})
  input.value='';save();messages();return
 }
 if(!p.guidedSteps)return begin()
 const prompt=current()
 if(prompt?.kind!=='prompt')return toast('Rate the current reply or start a new conversation.')
 p.chat.push({me:true,text,at:Date.now()},{kind:'feedback',index:prompt.index,answer:prompt.answer,meaning:prompt.meaning,reading:prompt.reading,match:exactAnswer(text,prompt.answer),hint:prompt.hint,attempt:text,at:Date.now()})
 input.value='';save();messages()
}
function rate(m,grade){
 if(m.rated||current()!==m)return
 const p=person(),c=add({x:m.answer,m:m.meaning,r:m.reading,src:'Guided tutor'})
 record(db,c,'Use',grade,0,!!m.hint)
 m.rated=true;m.grade=m.hint?Math.min(grade,1):grade
 if(!grade)p.fixes.unshift({id:makeId(),at:Date.now(),original:m.attempt,correct:m.answer,why:'Practice the model reply. Alternative wording may also be valid.',m:m.meaning})
 save()
 advance(m.index+1)
}
