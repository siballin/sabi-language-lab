import {LANG,SCENES} from './content.js'
import {db,person,lang,main,$,save,btn,row,between,tag,panel,esc,title,muted,toast,dialog,modal,opt,card,add,edit,makeId,cards,go,refresh} from './ui.js'
import {ask} from './ai.js'
import {record} from './memory.js'
import {weak} from './study.js'
import {speak,dictate} from './speech.js'
let pending=false,version=0
export function cancelChat(){version++;pending=false}
function archive(){
 const p=person()
 cancelChat()
 if(p.chat.length)p.history.unshift({at:Date.now(),chat:p.chat,mode:p.mode,scene:p.scene})
 p.chat=[];p.focus=[]
 save()
}
function history(){
 const p=person()
 dialog('Past conversations',p.history.map((s,i)=>panel(between(esc(s.scene||s.mode)+btn('Resume',()=>{
  p.history.splice(i,1);archive();p.mode=s.mode;p.scene=s.scene;p.chat=s.chat;save();modal.close();tutor()
 }))+muted(new Date(s.at).toLocaleString())+muted(esc(s.chat.at(-1)?.text)))).join('')||muted('Start a new chat to archive the current one.'))
}
function report(){
 const p=person(),turns=p.chat.filter(m=>m.me),fix=p.chat.filter(m=>m.fix)
 const used=[...new Set(p.chat.flatMap(m=>m.used||[]))]
 dialog('Conversation report',panel(`<h3>${turns.length} turns · ${fix.length} corrections</h3>`+muted('Expressions used in context as identified by Claude')+`<p>${esc(used.join(' · ')||'None yet')}</p>`,'mint')+fix.map(m=>panel(esc(m.fix)+muted(esc(m.why)))).join('')+btn('Review mistakes',()=>go('progress')))
}
export function tutor(){
 const p=person()
 p.scene=p.scene||SCENES[lang][0]
 main.innerHTML=title('Tutor','Chat with Claude using your saved phrases. Voice input depends on your browser and language.')+
 `<div class="split"><div class="stack">${panel(between('<h2>'+esc(p.mode)+'</h2>'+tag(p.level))+
 '<div class="chat" id="chat" aria-live="polite"></div>'+
 '<textarea id="say" aria-label="Message" placeholder="Write in either language…"></textarea>'+
 row(btn('Voice input',()=>dictate('say'))+btn('Send',()=>send(false),'primary','id="submit"')+btn('Session report',report)))}
 ${row(btn('New conversation',()=>{archive();tutor()})+btn('History',history))}
 </div><div class="stack">${panel('<h2>Session settings</h2>'+
 `<label>Mode<select id="mode">${opt(['Chat','Roleplay','Explain'],p.mode)}</select></label>
 ${p.mode==='Roleplay'?`<label>Scenario<select id="scene">${opt([...SCENES[lang],'Custom'],p.scene)}</select></label>
 ${p.scene==='Custom'?`<label>Describe the situation<input id="custom" value="${esc(p.custom)}"></label>`:''}
 <label>Objective<input id="objective" value="${esc(p.objective||p.goal)}"></label>`:''}
 <label>Personality<select id="tone">${opt(['Friendly','Patient teacher','Playful friend','Strict coach'],p.tone)}</select></label>
 <label>Difficulty<select id="level">${opt(['Beginner','Intermediate','Advanced'],p.level)}</select></label>`+
 [['help','Show English'],['reading','Show reading'],['auto','Speak replies'],['delay','Save corrections for report']].map(([k,s])=>`<label class="row"><input type="checkbox" id="${k}" ${(p[k]??(k==='reading'))?'checked':''}>${s}</label>`).join(''))}
 ${panel('<h3>Practice targets</h3>'+muted(esc(targets().map(c=>c.x).join(' · ')||'Save expressions to personalize your chats.')),'mint')}</div></div>`
 for(const k of ['mode','scene','tone','level','help','reading','auto','delay','custom','objective']){
  const el=$(k);if(!el)continue
  el.onchange=()=>{
    if(['mode','scene'].includes(k))archive()
    p[k]=el.type==='checkbox'?el.checked:el.value
    save()
    if(!['objective','custom'].includes(k))tutor()
  }
 }
 $('say').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();$('submit').click()}}
 messages()
}
function targets(){
 const focus=(person().focus||[]).map(id=>db.items[id]).filter(c=>c?.lang===lang)
 return [...new Set([...focus,...weak(),...cards().slice(-8).reverse()])].slice(0,8)
}
function messages(){
 const p=person(),box=$('chat')
 if(!box)return
 box.innerHTML=p.chat.map(m=>m.me?`<div class="bubble me">${esc(m.text)}</div>`:
 `<div class="bubble"><b>${esc(m.text)}</b>${p.reading!==false?muted(esc(m.reading)):''}${p.help?muted(esc(m.en)):''}
 ${!p.delay&&m.fix?panel(esc(m.fix)+muted(esc(m.why)),'peach'):''}
 ${m.goal?tag('Objective reached'):''}
 ${row(btn('Hear',()=>speak(m.text),'ghost')+btn('Save',()=>edit({x:m.text,r:m.reading,m:m.en,src:'Tutor'},messages),'ghost'))}</div>`).join('')||
 panel('<h3>'+esc(p.mode==='Roleplay'?(p.scene==='Custom'?p.custom:p.scene):p.mode==='Explain'?'Ask about an expression':'Talk about '+(p.interests||'your day'))+'</h3>'+muted('Connect Claude in Settings to begin. Only the latest turns and practice targets are included.')+btn('Start with a prompt',()=>send(true)),'mint')
 if(pending)box.innerHTML+=muted('Thinking…')
 box.scrollTop=box.scrollHeight
}
async function send(opening){
 if(pending)return
 const p=person(),input=$('say'),text=opening?'':input.value.trim()
 if(!text&&!opening)return toast('Type a message first.')
 const current=++version,goal=p.objective||p.goal,focus=targets().map(c=>c.x)
 pending=true
 if(text)p.chat.push({me:true,text,at:Date.now()})
 input.value='';messages()
 try{
  const reply=await ask('Act as the requested conversation partner. Use the target language with a separate English translation and reading. Introduce practice targets naturally. For roleplay stay in character and introduce a complication. Assess only the latest learner message. Leave fix and why empty unless correcting a real mistake. Mark goal true only if the learner met the roleplay objective. List only targets used correctly by the learner in their latest turn. Ask a follow-up.',{mode:p.mode,scenario:p.mode==='Roleplay'?(p.scene==='Custom'?p.custom:p.scene):'',goal,focus,style:p.tone,level:p.level,interests:p.interests,opening,chat:p.chat.slice(-14).map(m=>({speaker:m.me?'learner':'partner',line:m.text}))},{text:'',en:'',reading:'',fix:'',why:'',meaning:'English meaning of correction',used:[],goal:false})
  if(current!==version)return
  if(typeof reply.text!=='string'||!reply.text)throw Error('Try a shorter message.')
  const used=focus.filter(x=>text.includes(x)&&card(x)&&Array.isArray(reply.used)&&reply.used.includes(x))
  p.chat.push({...reply,goal:p.mode==='Roleplay'&&reply.goal===true,me:false,at:Date.now(),used})
  for(const x of used)record(db,card(x),'Use',2,0)
  if(text&&reply.fix)p.fixes.unshift({id:makeId(),at:Date.now(),original:text,correct:reply.fix,why:reply.why,m:reply.meaning})
  if(p.auto)speak(reply.text)
  save()
 }catch(e){
  if(current!==version)return
  if(text){p.chat.pop();$('say').value=text}
  toast(e.message)
 }finally{if(current===version){pending=false;messages()}}
}
