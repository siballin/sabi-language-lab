import {LANG,spanishVoices} from './content.js'
import {lang,person,toast,$,btn,esc,row,muted,makeId} from './ui.js'
import {saveAudio,recordings,eraseAudio} from './storage.js'
import {selectVoice,compareTranscript} from './voice.js'
import {playCebuano,cancelCebuano} from './ceb-voice.js'
export function speechCode(){return lang==='es'?spanishVoices[person().region]||'es':LANG[lang].bcp}
export function speak(x,{auto=false}={}){
 const bcp=speechCode()
 const v=selectVoice(window.speechSynthesis?.getVoices()||[],bcp)
 if(!v&&lang==='ceb'){
  window.speechSynthesis?.cancel()
  return playCebuano(x,person().speed,toast,{auto})
 }
 cancelCebuano()
 if(!v){toast('No '+LANG[lang].name+' voice installed. Use original clip audio in Watch.');return false}
 const u=new SpeechSynthesisUtterance(x)
 u.voice=v;u.lang=v.lang;u.rate=Number(person().speed)||1
 speechSynthesis.cancel();speechSynthesis.speak(u);return true
}
let rec,recognizer,urls=[],session=0
export function stopSpeech(){
 session++
 cancelCebuano()
 if(rec?.state==='recording')rec.stop()
 recognizer?.abort()
 window.speechSynthesis?.cancel()
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
}
export function comparison(text,transcript){
 if(!transcript.trim()||!Intl.Segmenter)return ''
 const result=compareTranscript(text.slice(0,600),transcript.slice(0,600),lang)
 if(!result.total)return ''
 const missed=result.missing.length?'<p>Try again · '+esc(result.missing.join(' · '))+'</p>':''
 const extra=result.extra.length?'<p>Other words heard · '+esc(result.extra.join(' · '))+'</p>':''
 return '<b>'+result.matched+' of '+result.total+' words matched in order</b>'+missed+extra+muted('This compares the transcript with the phrase. Speech recognition can mishear you.')
}
export function dictate(field){
 const API=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!API)return toast('Speech input is unavailable in this browser. Type your answer instead.')
 if(recognizer)recognizer.abort()
 const r=recognizer=new API(),target=$(field)
 r.lang=speechCode()
 r.onresult=e=>{target.value=e.results[0][0].transcript;target.dispatchEvent(new Event('input'))}
 r.onerror=e=>toast('Voice input unavailable ('+e.error+'). Type or record instead.')
 r.onstart=()=>toast('Listening…')
 r.start()
}
const player=a=>{const url=URL.createObjectURL(a.blob);urls.push(url);return `<audio controls src="${url}"></audio>`}
export function recordButton(phrase,output='take'){
 return btn('Record myself',async el=>{
  if(rec?.state==='recording'){rec.stop();return}
  if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Recording needs a supported browser on localhost or HTTPS.')
  const l=lang,here=session,chunks=[]
  const stream=await navigator.mediaDevices.getUserMedia({audio:true})
  const release=()=>stream.getTracks().forEach(t=>t.stop())
  if(here!==session||!el.isConnected){release();return}
  let r
  try{
   r=rec=new MediaRecorder(stream)
   r.ondataavailable=e=>chunks.push(e.data)
   r.onstop=async()=>{
    release();el.textContent='Record again'
    const a={id:makeId(),at:Date.now(),lang:l,x:phrase,blob:new Blob(chunks,{type:r.mimeType})}
    if(here===session&&el.isConnected&&$(output))$(output).innerHTML=player(a)
    try{await saveAudio(a);toast('Recording saved on this device.')}catch{toast('Recording could not be saved.')}
   }
   r.start();el.textContent='Stop recording'
   setTimeout(()=>{if(r.state==='recording')r.stop()},60000)
  }catch(e){release();throw e}
 })
}
export async function history(){
 const box=$('recordings')
 const all=(await recordings()).filter(a=>a.lang===lang).sort((a,b)=>b.at-a.at)
 box.innerHTML=all.map(a=>`<div><b>${esc(a.x)}</b> ${muted(new Date(a.at).toLocaleString())}${row(player(a)+btn('Remove',async()=>{await eraseAudio(a.id);await history()},'danger'))}</div>`).join('')||muted('Your saved speaking attempts will appear here.')
}
