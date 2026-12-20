import {spanishVoices} from './content.js'
import {db,person,save,refresh,modal,dialog,toast,esc,$,row,btn,opt,muted,lang} from './ui.js'
import {readBackup,merge,dateKey} from './memory.js'
import {token,direct,model,configure,costs} from './ai.js'
export function download(obj,file){
 const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download=file+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}
export function backup(){
 download({app:'sabi',...db},'Sabi-'+dateKey(Date.now()))
 localStorage.setItem('sabi:lastExport',Date.now())
}
async function sync(upload){
 if(!token)return toast('Save your server access token first.')
 const revision=Number(localStorage.getItem('sabi:revision')||0)
 const res=await fetch('./api/sync',{method:upload?'PUT':'GET',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:upload?JSON.stringify({revision,data:db}):undefined})
 if(!res.ok)return toast(res.status===409?'The server copy changed. Download and merge first.':'Sync unavailable. Check your Sabi server and token.')
 const json=await res.json()
 if(!upload){
  if(!json.data)return toast('No server backup yet.')
  if(!confirm('Merge the server copy? Existing local schedules and profiles take priority.'))return
  merge(db,readBackup(json.data));await save()
 }
 localStorage.setItem('sabi:revision',json.revision)
 modal.close();refresh();toast(upload?'Saved to your server.':'Merged server progress.')
}
export function settings(){
 const p=person()
 dialog('Settings',`<div class="stack"><h3>Study plan</h3>
 ${row(`<label>Daily minutes<select id="minutes">${opt([5,10,15,20,30,45,60,90],p.minutes)}</select></label><label>Level<select id="level">${opt(['Beginner','Intermediate','Advanced'],p.level)}</select></label>`)}
 <label>Goal<input id="goal" value="${esc(p.goal)}"></label>
 <label>Interests<input id="interests" placeholder="Food, music, sports…" value="${esc(p.interests)}"></label>
 ${lang==='es'?`<label>Spanish region<select id="region">${opt(Object.keys(spanishVoices),p.region)}</select></label>${muted('Applies to tutor conversations, generated vocabulary and voice selection. If a regional voice is unavailable, Sabi uses another installed Spanish voice.')}`:''}
 <label>Speech speed<select id="voiceRate">${opt([.6,.75,1,1.25],p.speed)}</select></label>
 <details class="panel"><summary>Claude & server connection</summary>
 ${muted('Optional. Use a personal server token for sync and AI. Credentials only last until you reload.')}
 <label>Sabi server token<input type="password" autocomplete="off" id="serverToken"></label>
 <label>Claude model<select id="model">${opt(Object.keys(costs),model)}</select></label>
 <details><summary>Direct browser access</summary>
 ${muted('For personal use only. A direct API key is accessible to page scripts. It takes priority over server AI. Requests may cost money.')}
 <label>Anthropic session key<input type="password" autocomplete="off" id="direct"></label>
 </details>
 ${localStorage.getItem('sabi:cfg')?btn('Remove old saved API settings',el=>{localStorage.removeItem('sabi:cfg');el.remove()}):''}
 </details>
 ${btn('Save settings',()=>{
  Object.assign(p,{minutes:+$('minutes').value,level:$('level').value,goal:$('goal').value.trim(),interests:$('interests').value.trim(),speed:+$('voiceRate').value})
  if(lang==='es')p.region=$('region').value
  p.customized=true
  configure($('serverToken').value.trim(),$('direct').value.trim(),$('model').value)
  save();modal.close();refresh();toast('Settings saved.')
 },'primary')}
 <h3>Progress & backups</h3>
 ${muted('Backups include chats, transcripts and study history. Media files, microphone recordings and credentials stay on your device. Imports merge cards and preserve local schedules.')}
 ${row(btn('Export backup',backup)+btn('Import backup',()=>$('upload').click()))}
 <input id="upload" hidden type="file" accept=".json">
 ${row(btn('Upload to server',()=>sync(true))+btn('Merge from server',()=>sync(false)))}
 ${muted('Server sync is manual and requires a configured personal server. Voice dictation may send audio to your browser’s speech service.')}
 </div>`)
 $('serverToken').value=token;$('direct').value=direct
 $('upload').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  try{
   const other=readBackup(JSON.parse(await f.text()))
   if(!confirm('Merge '+Object.keys(other.items).length+' saved items?'))return
   const merged=merge(structuredClone(db),other)
   Object.assign(db,merged);await save();modal.close();refresh();toast('Backup imported.')
  }catch{toast('Could not read this Sabi backup.')}
 }
}
