const cache='sabi-studio-v3.0.0'
const assets=['./','index.html','app.js','speech.js','voice.js','study.js','settings.js','tutor.js','progress.js','media.js','watch.js','content.js','coach.js','offline-content.js','ui.js','storage.js','memory.js','style.css','mark.svg','coast.svg']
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
 // Only the application shell is public. Never cache private backups.
 if(!urls.has(url.href))return
 event.respondWith((async()=>{
  const bucket=await caches.open(cache)
  try{
   const response=await fetch(event.request)
   if(response.ok)await bucket.put(url.href,response.clone())
   return response
  }catch{
   return (await bucket.match(url.href))||Response.error()
  }
 })())
})
