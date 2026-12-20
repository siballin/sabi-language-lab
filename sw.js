const cache='sabi-studio-v3.3.0'
const assets=['./','index.html','app.js','speech.js','voice.js','study.js','settings.js','tutor.js','progress.js','media.js','watch.js','content.js','coach.js','offline-content.js','ui.js','storage.js','memory.js','daily.js','daily-schema.js','local-chat.js','ceb-voice.js','ceb-voice-core.js','ceb-voice-worker.js','examples.js','examples-core.js','examples/index.json','daily/index.json','daily/2026-12-20.json','style.css','mark.svg','coast.svg']
const runtimeBase='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/'
const runtimeUrls=new Set(['ort.wasm.min.mjs','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm'].map(f=>runtimeBase+f))
const urls=new Set(assets.map(a=>new URL(a,self.location).href))
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cache).then(bucket=>bucket.addAll(assets)))
})
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys
  .filter(k=>k.startsWith('sabi-studio-')&&k!==cache)
  .map(k=>caches.delete(k)))))
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.hash=''
 // Only cache the exact pinned third-party speech runtime files. The model
 // and generated audio are handled separately by the speech worker.
 if(runtimeUrls.has(url.href)){
  event.respondWith((async()=>{
   try{
    const bucket=await caches.open('sabi-ceb-runtime-1.22.0')
    const saved=await bucket.match(url.href)
    if(saved)return saved
    const response=await fetch(event.request)
    if(response.ok&&response.type!=='opaque')try{await bucket.put(url.href,response.clone())}catch{}
    return response
   }catch{return Response.error()}
  })());return
 }
 // Only the application shell is public. Never cache private backups.
 const dailyPath=url.origin===self.location.origin&&url.pathname.startsWith(new URL('daily/',self.location).pathname)&&/^(index|\d{4}-\d{2}-\d{2})\.json$/.test(url.pathname.split('/').at(-1))
 if(!urls.has(url.href)&&!dailyPath)return
 event.respondWith((async()=>{
  const bucket=await caches.open(cache)
  try{
   const response=await fetch(event.request)
   if(response.ok){await bucket.put(url.href,response.clone());return response}
   return (await bucket.match(url.href))||response
  }catch{
   return (await bucket.match(url.href))||Response.error()
  }
 })())
})
