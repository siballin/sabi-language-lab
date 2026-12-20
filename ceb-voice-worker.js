import {MODEL_BASE,MODEL_SHA,RUNTIME_BASE,RUNTIME_FILES,RUNTIME_CACHE,MODEL_CACHE,AUDIO_CACHE,parseTokens,segmentText,tokenize,modelInputs,speedLimit,validPCM,combineAudio,sha256} from './ceb-voice-core.js'
let session,ort,tokens,chain=Promise.resolve()
const status=(id,message)=>self.postMessage({id,status:message})
const cacheOpen=async name=>{try{return await caches.open(name)}catch{return null}}
async function staticResource(url,cache){
 const saved=await cache?.match(url)
 if(saved)return saved
 const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error('Download failed ('+r.status+')')
 if(cache)try{await cache.put(url,r.clone())}catch{}
 return r
}
async function modelBytes(id,cache){
 const url=MODEL_BASE+'model.onnx'
 const cached=await cache?.match(url)
 if(cached){
  const buffer=await cached.arrayBuffer()
  if(await sha256(buffer)===MODEL_SHA)return buffer
  await cache.delete(url)
 }
 status(id,'Downloading Cebuano voice (114 MB)…')
 const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error('Voice download failed ('+r.status+')')
 let buffer
 if(r.body){
  const reader=r.body.getReader(),chunks=[];let received=0,last=0
  try{
   while(true){
    const {done,value}=await reader.read()
    if(done)break
    received+=value.length
    if(received>160000000)throw Error('Unexpected voice file size.')
    chunks.push(value)
    if(Date.now()-last>800){last=Date.now();status(id,'Downloading Cebuano voice: '+Math.round(received/1e6)+' MB / 114 MB')}
   }
  }finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
  const data=new Uint8Array(received);let pos=0
  for(const chunk of chunks){data.set(chunk,pos);pos+=chunk.length}
  buffer=data.buffer
 }else buffer=await r.arrayBuffer()
 if(await sha256(buffer)!==MODEL_SHA)throw Error('Voice download did not pass its integrity check.')
 if(cache)try{await cache.put(url,new Response(buffer,{headers:{'Content-Type':'application/octet-stream'}}))}catch{status(id,'Voice downloaded; storage is full, so it may need downloading again.')}
 return buffer
}
async function initialize(id){
 if(session)return
 status(id,'Preparing the free Cebuano speech engine…')
 const modelCache=await cacheOpen(MODEL_CACHE),runtimeCache=await cacheOpen(RUNTIME_CACHE)
 // Pre-cache the pinned runtime for use on a later offline visit. The SW also
 // caches these exact three files; no URLs are built from learner text.
 if(runtimeCache)await Promise.all(RUNTIME_FILES.map(async file=>{const r=await staticResource(RUNTIME_BASE+file,runtimeCache);await r.body?.cancel().catch(()=>{})}))
 ort=await import(RUNTIME_BASE+RUNTIME_FILES[0])
 ort.env.wasm.numThreads=1
 ort.env.wasm.proxy=false
 ort.env.wasm.wasmPaths=RUNTIME_BASE
 const table=await staticResource(MODEL_BASE+'tokens.txt',modelCache)
 tokens=parseTokens(await table.text())
 const bytes=await modelBytes(id,modelCache)
 status(id,'Loading Cebuano voice into memory…')
 const created=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all'})
 if(!['x','x_length','noise_scale','length_scale','noise_scale_w'].every(k=>created.inputNames.includes(k))||!created.outputNames.includes('y')){
  await created.release();throw Error('Unexpected voice model interface.')
 }
 session=created
}
async function synthesize(id,text,rate){
 const pieces=segmentText(text),speed=speedLimit(rate)
 const key=await sha256(new TextEncoder().encode(JSON.stringify([pieces,speed])))
 // A local cache entry uses only a hash; no user text or speech is uploaded.
 const cache=await cacheOpen(AUDIO_CACHE)
 const url=new URL('./__sabi_cebuano_audio/'+key,self.location.href).href
 const prior=await cache?.match(url)
 if(prior){
  const pcm=new Float32Array(await prior.arrayBuffer())
  if(validPCM(pcm))return pcm
  await cache.delete(url)
 }
 await initialize(id)
 status(id,'Generating Cebuano pronunciation on this device…')
 const parts=[]
 for(const piece of pieces){
  const inputs=modelInputs(ort,tokenize(piece,tokens),speed)
  let result
  try{
   result=await session.run(inputs)
   const part=Float32Array.from(result.y.data)
   if(!validPCM(part))throw Error('The voice returned unusable audio.')
   parts.push(part)
  }finally{
   for(const tensor of Object.values(inputs))tensor.dispose?.()
   if(result)for(const tensor of Object.values(result))tensor.dispose?.()
  }
 }
 const pcm=combineAudio(parts)
 if(cache)try{
  const keys=await cache.keys()
  for(const old of keys.slice(0,Math.max(0,keys.length-39)))await cache.delete(old)
  await cache.put(url,new Response(pcm.buffer,{headers:{'Content-Type':'application/octet-stream'}}))
 }catch{}
 return pcm
}
self.onmessage=({data})=>{
 if(data?.type!=='synthesize'||typeof data.id!=='number')return
 const {id,text,rate}=data
 chain=chain.then(async()=>{
  try{const audio=await synthesize(id,text,rate);self.postMessage({id,audio},[audio.buffer])}
  catch(e){self.postMessage({id,error:String(e?.message||'Cebuano voice unavailable').slice(0,200)})}
 })
}
