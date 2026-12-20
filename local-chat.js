import {lang,person,main,$,title,panel,row,between,btn,muted,esc,opt,tag,save,edit,makeId,toast,go} from './ui.js'
import {speak,dictate} from './speech.js'
let request
export const localHost=()=>['127.0.0.1','localhost'].includes(location.hostname)&&location.protocol==='http:'
export function cancelLocal(){request?.abort();request=null}
async function api(path,body,signal){
 const r=await fetch('/api/local/'+path,{method:body?'POST':'GET',headers:{'X-Sabi-Local':'1',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal,cache:'no-store'})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Local AI is unavailable.')
 return data
}
export function localChat(){
 const p=person();p.localChat??=[]
 main.innerHTML=title('Local AI tutor','Open-ended language practice powered by an optional model on your computer.')+
 panel(row(btn('Guided tutor',()=>go('tutor'))+tag('No paid API')))+
 (!localHost()?panel('<h2>Run Ollama on your PC</h2>'+muted('The hosted site cannot access your private model. Daily packs and guided conversations are still available here for free.')+'<ol><li>Open your Sabi Language Lab repository.</li><li>Install Ollama if needed, then run <code>ollama pull qwen3:14b</code> (or use an installed model).</li><li>Run <code>npm run local</code> and open the link below.</li></ol><p><a href="http://127.0.0.1:8080/#local">Open local tutor</a></p>'+muted('Local and hosted progress are separate. Export and import a backup in Settings to move your deck.')):panel('<h2>Ollama connection</h2><div id="local-status" role="status">Looking for installed models…</div>')+
 panel('<label>Model<select id="local-model" disabled></select></label><label>Conversation topic<input id="local-topic" maxlength="500" value="'+esc(p.localTopic||'Everyday conversation')+'"></label>'+muted('Model translations and corrections can be wrong, especially for Bisaya. Verify unfamiliar phrases.')+row(btn('New conversation',()=>{cancelLocal();p.localChat=[];save();localChat()})+btn('Check connection',localChat))+
 '<div class="chat" id="local-messages" aria-live="polite"></div><textarea id="local-say" aria-label="Message" maxlength="2000" placeholder="Type a reply in your target language"></textarea>'+row(btn('Voice input',()=>dictate('local-say'))+btn('Start / send',send,'primary','id="local-send" disabled'))+'<p id="local-feedback" role="status"></p>'))
 if(!localHost())return
 $('local-topic').onchange=e=>{p.localTopic=e.target.value;save()}
 $('local-say').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('local-send').click()}}
 renderMessages()
 cancelLocal()
 const ctrl=request=new AbortController()
 api('models',null,ctrl.signal).then(data=>{
  if(ctrl.signal.aborted)return
  const models=data.models||[]
  if(!models.length)throw Error('No local models installed. Run ollama pull qwen3:14b, then check the connection.')
  $('local-model').innerHTML=opt(models,p.localModel||models[0])
  $('local-model').disabled=false;$('local-send').disabled=false
  $('local-model').onchange=e=>{p.localModel=e.target.value;save()}
  $('local-status').textContent='Connected • '+models.length+' installed local model'+(models.length===1?'':'s')
 }).catch(e=>{if(!ctrl.signal.aborted&&$('local-status'))$('local-status').textContent='Not connected. Run npm run local, then check the connection. '+(e.message||'')})
}
function renderMessages(){
 const box=$('local-messages'),p=person()
 if(!box)return
 box.innerHTML=p.localChat.map(m=>m.me?'<div class="bubble me">'+esc(m.text)+'</div>':'<div class="bubble"><b>'+esc(m.text)+'</b>'+muted(esc(m.reading))+muted(esc(m.en))+row(btn('Hear',()=>speak(m.text),'ghost')+btn('Save reply',()=>edit({x:m.text,m:m.en,r:m.reading,src:'Local AI'},renderMessages),'ghost'))+(m.fix?panel('<b>Suggested correction</b><p>'+esc(m.fix)+'</p>'+muted(esc(m.meaning))+muted(esc(m.why))+row(btn('Save correction',()=>edit({x:m.fix,m:m.meaning,note:m.why,src:'Local AI'},renderMessages),'ghost')+btn(m.saved?'Saved to mistakes':'Review correction later',()=>{if(m.saved)return;m.saved=true;p.fixes.unshift({id:makeId(),at:Date.now(),original:m.original,correct:m.fix,m:m.meaning,why:m.why});save();renderMessages()},'ghost',m.saved?'disabled':''))):'')+'</div>').join('')||muted('Choose a topic and start, or type your own opening message.')
 box.scrollTop=box.scrollHeight
}
async function send(){
 const p=person(),input=$('local-say'),message=input.value.trim()
 if(!message&&p.localChat.length)return toast('Type a reply first.')
 const model=$('local-model').value,topic=$('local-topic').value.trim()||'Everyday conversation'
 if(!model)return
 p.localTopic=topic;p.localModel=model
 const messages=p.localChat.slice(-14).map(m=>({role:m.me?'user':'assistant',content:m.text}))
 messages.push({role:'user',content:message||'Start the conversation.'})
 cancelLocal();const ctrl=request=new AbortController(),sendButton=$('local-send')
 sendButton.disabled=true;$('local-feedback').textContent='Generating locally…';input.disabled=true
 const timeout=setTimeout(()=>ctrl.abort(),240000)
 try{
  const answer=await api('chat',{model,language:lang,level:p.level,topic,messages},ctrl.signal)
  if(ctrl.signal.aborted||request!==ctrl)return
  if(message)p.localChat.push({me:true,text:message})
  p.localChat.push({...answer,original:message,at:Date.now()})
  input.value='';save();renderMessages();$('local-feedback').textContent=''
 }catch(e){if(request===ctrl&&$('local-feedback'))$('local-feedback').textContent=ctrl.signal.aborted?'Local generation timed out. Try again.':(e.message||'Generation failed. Try again.')}
 finally{clearTimeout(timeout);if(request===ctrl){request=null;sendButton.disabled=false;input.disabled=false;input.focus()}}
}
