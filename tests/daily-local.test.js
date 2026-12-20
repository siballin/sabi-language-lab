import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {validIndex,validPack} from '../daily-schema.js'
import {ollamaProvider} from '../local-provider.js'
import {server} from '../server.js'
import {get} from 'node:http'
test('daily pack includes all four languages and required counts',async()=>{
 const index=JSON.parse(await readFile(new URL('../daily/index.json',import.meta.url)))
 assert.ok(validIndex(index))
 for(const date of index.dates){
  const pack=JSON.parse(await readFile(new URL('../daily/'+date+'.json',import.meta.url)))
  assert.ok(validPack(pack,date))
  assert.equal(validPack(pack,'2026-12-21'),false)
  assert.equal(validPack({...pack,languages:{es:pack.languages.es}},date),false)
 }
})
test('Ollama proxy uses private fixed URLs and excludes cloud models',async()=>{
 const calls=[]
 const provider=ollamaProvider(async(url,opts)=>{
  calls.push(url)
  if(url.endsWith('/tags'))return Response.json({models:[{name:'qwen3:14b'},{name:'qwen3:cloud'},{name:'other:8b',remote_host:'https://example.org'}]})
  assert.equal(opts.redirect,'error')
  assert.equal(JSON.parse(opts.body).keep_alive,0)
  return Response.json({message:{content:JSON.stringify({text:'Hola',en:'Hello',reading:'',fix:'',why:'',meaning:''})}})
 })
 assert.deepEqual(await provider.models(),['qwen3:14b'])
 const body={model:'qwen3:14b',language:'es',level:'Beginner',topic:'Travel',messages:[{role:'user',content:'Hola'}]}
 assert.equal((await provider.chat(body)).text,'Hola')
 await assert.rejects(provider.chat({...body,model:'qwen3:cloud'}))
 assert.ok(calls.every(url=>url.startsWith('http://127.0.0.1:11435/api/')))
})
test('local AI rejects cross-origin and missing custom header',async()=>{
 const s=server({localAI:true,provider:{models:async()=>['mock']}})
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+s.address().port+'/api/local/models'
 try{
  assert.equal((await fetch(url)).status,403)
  assert.equal((await fetch(url,{headers:{'X-Sabi-Local':'1',Origin:'https://example.org'}})).status,403)
  assert.equal(await new Promise((resolve,reject)=>get(url,{headers:{'X-Sabi-Local':'1',Host:'example.org'}},r=>{r.resume();resolve(r.statusCode)}).on('error',reject)),403)
  assert.deepEqual(await (await fetch(url,{headers:{'X-Sabi-Local':'1'}})).json(),{models:['mock']})
 }finally{s.close()}
})
