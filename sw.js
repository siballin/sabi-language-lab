const cache='sabi-studio-v2.0.0'
const assets=['./','index.html','app.js','speech.js','voice.js','study.js','settings.js','tutor.js','progress.js','media.js','watch.js','content.js','ai.js','models.js','ui.js','storage.js','memory.js','style.css','mark.svg','coast.svg']
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sabi-studio-')&&k!==cache).map(k=>caches.delete(k))))))
const urls=new Set(assets.map(a=>new URL(a,self.location).href))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!urls.has(e.request.url))return
 e.respondWith(fetch(e.request).then(async response=>{
   if(response.ok)await (await caches.open(cache)).put(e.request,response.clone())
   return response
 }).catch(()=>caches.match(e.request)))
})
