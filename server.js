// Optional personal server. Keep the data directory outside the static file list.
import {createServer} from 'node:http'
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises'
import {timingSafeEqual} from 'node:crypto'
import {readBackup} from './memory.js'
import {costsList} from './models.js'
import {pathToFileURL} from 'node:url'
const allowed=new Set('index.html style.css mark.svg coast.svg app.js memory.js media.js voice.js speech.js storage.js study.js settings.js content.js ui.js ai.js models.js tutor.js watch.js progress.js sw.js'.split(' '))
const mime={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml'}
export function server({token=process.env.SABI_TOKEN,key=process.env.ANTHROPIC_API_KEY,dir=process.env.SABI_DATA||'.sabi',provider=fetch}={}){
 let busy=false,calls=[]
 return createServer(async(req,res)=>{
  function send(status,obj,type='application/json'){
   res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'SAMEORIGIN'})
   res.end(Buffer.isBuffer(obj)?obj:JSON.stringify(obj))
  }
  try{
   const file=req.url.split('?')[0].slice(1)||'index.html'
   if(req.method==='GET'&&allowed.has(file))return send(200,await readFile(new URL(file,import.meta.url)),mime[file.split('.').pop()])
   if(!['api/lesson','api/sync'].includes(file))return send(404,{})
   if(!token)return send(503,{})
   const expected=Buffer.from('Bearer '+token),actual=Buffer.from(req.headers.authorization||'')
   if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return send(401,{})
   const chunks=[]
   let bytes=0
   for await(const chunk of req){
    bytes+=chunk.length
    if(bytes>(file==='api/sync'?16000000:65000))return send(413,{})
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
   if(!key)return send(503,{})
   if(req.method!=='POST'||!Object.hasOwn(costsList,body.model)||typeof body.system!=='string'||typeof body.messages?.[0]?.content!=='string')return send(400,{})
   calls=calls.filter(t=>Date.now()-t<60000)
   if(calls.length>=12)return send(429,{})
   calls.push(Date.now())
   const response=await provider('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':key,'anthropic-version':'2023-06-01','content-type':'application/json'},body:JSON.stringify({model:body.model,system:body.system,messages:[{role:'user',content:body.messages[0].content}],max_tokens:3500}),signal:AbortSignal.timeout(60000)})
   send(response.status,response.ok?await response.json():{})
  }catch(e){send(e instanceof SyntaxError?400:500,{})}
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT||8080)
 server().listen(port,'127.0.0.1',()=>console.log('Sabi is ready at http://127.0.0.1:'+port))
}
