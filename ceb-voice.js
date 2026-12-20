import {SAMPLE_RATE,segmentText,speedLimit,validPCM} from './ceb-voice-core.js'
let worker,active,context,source,serial=0,jobID=0,enabled=false
export function cebuanoEnabled(){
 try{return enabled||localStorage.getItem('sabi:ceb-voice')==='1'}catch{return enabled}
}
export function cancelCebuano(){
 serial++
 if(source){try{source.stop()}catch{};source.disconnect();source=null}
}
function terminate(error){
 const current=active
 worker?.terminate();worker=null
 if(current){clearTimeout(current.timer);active=null;current.reject(error)}
}
function getWorker(){
 if(worker)return worker
 worker=new Worker(new URL('./ceb-voice-worker.js',import.meta.url),{type:'module'})
 worker.onmessage=({data})=>{
  const current=active
  if(!current||data.id!==current.id)return
  if(data.status){current.status(data.status);return}
  clearTimeout(current.timer)
  active=null
  if(data.error)current.reject(Error(data.error))
  else if(!validPCM(data.audio))current.reject(Error('The voice returned invalid audio.'))
  else current.resolve(data.audio)
 }
 worker.onerror=()=>terminate(Error('The browser could not start the Cebuano voice engine.'))
 worker.onmessageerror=()=>terminate(Error('The voice engine returned an unreadable response.'))
 return worker
}
function request(text,rate,status){
 const w=getWorker(),id=++jobID
 let resolve,reject
 const promise=new Promise((ok,bad)=>{resolve=ok;reject=bad})
 active={id,text,rate,status,resolve,reject,promise,timer:setTimeout(()=>terminate(Error('Voice download or synthesis timed out. Try again on Wi-Fi.')),300000)}
 try{w.postMessage({type:'synthesize',id,text,rate})}catch(e){terminate(e)}
 return promise
}
export function playCebuano(text,rate,notify,{auto=false}={}){
 if(auto&&!cebuanoEnabled())return false
 // AudioContext is opened/resumed synchronously inside the user's Hear gesture.
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio||!window.Worker||!window.WebAssembly){notify('This browser cannot run the local Cebuano voice. Try a newer browser.');return false}
 try{segmentText(text);if(!context||context.state==='closed')context=new Audio()}
 catch(e){notify(e.message||'Audio unavailable.');return false}
 if(auto&&context.state!=='running')return false
 enabled=true
 try{localStorage.setItem('sabi:ceb-voice','1')}catch{}
 cancelCebuano()
 const version=serial,ctx=context,speed=speedLimit(rate),msg=s=>{if(version===serial)notify(s)}
 const resumed=ctx.resume().then(()=>true,()=>false)
 ;(async()=>{
  try{
   let pcm
   const previous=active
   if(previous){
    if(previous.text===text&&previous.rate===speed){previous.status=msg;pcm=await previous.promise}
    else{msg('Finishing the previous Cebuano phrase…');await previous.promise.catch(()=>{});if(version!==serial)return}
   }
   if(pcm==null){if(version!==serial)return;pcm=await request(text,speed,msg)}
   if(version!==serial)return
   if(!await resumed||ctx.state!=='running'){msg('Audio is ready. Tap Hear again to play it.');return}
   if(version!==serial)return
   const buffer=ctx.createBuffer(1,pcm.length,SAMPLE_RATE)
   buffer.copyToChannel(pcm,0)
   const node=ctx.createBufferSource();node.buffer=buffer;node.connect(ctx.destination);source=node
   node.onended=()=>{node.disconnect();if(source===node)source=null}
   node.start()
   msg('Playing Cebuano pronunciation.')
  }catch(e){msg('Cebuano voice unavailable: '+e.message+' Try Hear again on Wi-Fi; original clips are still available in Watch.')}
 })()
 return true
}
