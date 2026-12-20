// Optional personal server. Keep the data directory outside the static file list.
import {createServer} from 'node:http'
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises'
import {timingSafeEqual} from 'node:crypto'
import {readBackup} from './memory.js'
import {pathToFileURL} from 'node:url'
import {ollamaProvider} from './local-provider.js'
import {dateOK,validIndex,validPack} from './daily-schema.js'
import {validExampleIndex} from './examples-core.js'
const allowed=new Set('index.html style.css mark.svg coast.svg app.js memory.js media.js voice.js speech.js storage.js study.js settings.js content.js offline-content.js coach.js ui.js tutor.js watch.js progress.js sw.js daily.js daily-schema.js local-chat.js ceb-voice.js ceb-voice-core.js ceb-voice-worker.js examples.js examples-core.js'.split(' '))
const mime={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',json:'application/json'}
export function server({token=process.env.SABI_TOKEN,dir=process.env.SABI_DATA||'.sabi',localAI=false,provider=ollamaProvider(),remoteDaily=false}={}){
 let busy=false,aiBusy=false
 const downloaded=new Map()
 return createServer(async(req,res)=>{
  function send(status,obj,type='application/json'){
   res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'SAMEORIGIN'})
   res.end(Buffer.isBuffer(obj)?obj:JSON.stringify(obj))
  }
  try{
   const file=req.url.split('?')[0].slice(1)||'index.html'
   if(req.method==='GET'&&allowed.has(file))return send(200,await readFile(new URL(file,import.meta.url)),mime[file.split('.').pop()])
   if(req.method==='GET'&&file==='examples/index.json'){
    if(remoteDaily){
     try{
      const r=await fetch('https://siballin.github.io/sabi-language-lab/'+file,{redirect:'error',signal:AbortSignal.timeout(4000)})
      if(r.ok){const data=await r.json();if(validExampleIndex(data)){downloaded.set(file,data);return send(200,data)}}
     }catch{}
     if(downloaded.has(file))return send(200,downloaded.get(file))
    }
    return send(200,await readFile(new URL(file,import.meta.url)),mime.json)
   }
   const day=/^daily\/(index|\d{4}-\d{2}-\d{2})\.json$/.exec(file)?.[1]
   if(req.method==='GET'&&day&&(day==='index'||dateOK(day))){
    if(remoteDaily){
     try{
      const response=await fetch('https://siballin.github.io/sabi-language-lab/'+file,{redirect:'error',signal:AbortSignal.timeout(4000)})
      if(response.ok){
       const data=await response.json()
       if(day==='index'?validIndex(data):validPack(data,day)){downloaded.set(file,data);return send(200,data)}
      }
     }catch{}
     if(downloaded.has(file))return send(200,downloaded.get(file))
    }
    try{return send(200,await readFile(new URL(file,import.meta.url)),mime.json)}catch{return send(404,{})}
   }
   if(file==='api/local/models'||file==='api/local/chat'){
    // Prevent cross-origin requests, DNS rebinding, and accidentally exposing the model.
    const host=req.headers.host||'',origin=req.headers.origin
    if(!localAI||!/^127\.0\.0\.1(?::\d+)?$|^localhost(?::\d+)?$/.test(host)||req.headers['x-sabi-local']!=='1'||(origin&&origin!=='http://'+host)||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return send(403,{error:'Local AI is disabled or access was denied.'})
    if(file.endsWith('models')&&req.method==='GET'){
     try{return send(200,{models:await provider.models()})}catch{return send(503,{error:'Private Ollama is not running.'})}
    }
    if(!file.endsWith('chat')||req.method!=='POST')return send(405,{})
    if(aiBusy)return send(409,{error:'A local generation is already running.'})
    aiBusy=true
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),230000)
    res.on('close',()=>ctrl.abort())
    try{
     let bytes=0;const chunks=[]
     for await(const chunk of req){bytes+=chunk.length;if(bytes>100000)return send(413,{});chunks.push(chunk)}
     return send(200,await provider.chat(JSON.parse(Buffer.concat(chunks).toString()),ctrl.signal))
    }catch(e){if(!res.destroyed)return send(400,{error:'Local model request failed. Verify the model is installed and try again.'})}
    finally{clearTimeout(timer);aiBusy=false}
    return
   }
   if(file!=='api/sync')return send(404,{})
   if(!token)return send(503,{})
   const expected=Buffer.from('Bearer '+token),actual=Buffer.from(req.headers.authorization||'')
   if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return send(401,{})
   const chunks=[]
   let bytes=0
   for await(const chunk of req){
    bytes+=chunk.length
    if(bytes>16000000)return send(413,{})
    chunks.push(chunk)
   }
   const body=bytes?JSON.parse(Buffer.concat(chunks).toString()):{}
   if(file==='api/sync'){
    if(busy)return send(409,{})
    busy=true
    try{
     const path=dir+'/progress.json'
     let saved={revision:0,data:null}
     try{saved=JSON.parse(await readFile(path,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
     if(req.method==='GET')return send(200,saved)
     if(req.method!=='PUT'||body.revision!==saved.revision)return send(409,{})
     const next={revision:saved.revision+1,data:readBackup(body.data)}
     await mkdir(dir,{recursive:true})
     await writeFile(path+'.tmp',JSON.stringify(next),{mode:0o600})
     await rename(path+'.tmp',path)
     return send(200,{revision:next.revision})
    }finally{busy=false}
   }
  }catch(e){send(e instanceof SyntaxError?400:500,{})}
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT||8080)
 server().listen(port,'127.0.0.1',()=>console.log('Sabi is ready at http://127.0.0.1:'+port))
}
