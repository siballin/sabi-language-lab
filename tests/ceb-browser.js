// Real app, dedicated Worker, local audio playback and cache. Tiny mock ONNX
// runtime/model substitute for the large network download in the test suite.
import {server} from '../server.js'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {MODEL_BASE,MODEL_SHA,RUNTIME_BASE,RUNTIME_FILES} from '../ceb-voice-core.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const host=server()
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
const model=Buffer.from('test model bytes'),hash=createHash('sha256').update(model).digest('hex')
const table=['0','j','z','d','6','s','g','w','c','-',"'","9","u","v","r","2","e","q","5","t","h","—","8","1","a","p","x"," ","_","l","n","m","4","i","k","3","o","7","b","f","y"].map((v,i)=>v+' '+i).join('\n')
const mock=`export const env={wasm:{}}
export class Tensor{constructor(type,data,dims){Object.assign(this,{type,data,dims})}dispose(){}}
export class InferenceSession{static async create(bytes,options){
 if(new Uint8Array(bytes)[0]!==116||options.executionProviders[0]!=='wasm')throw Error('bad model input')
 return {inputNames:['x','x_length','noise_scale','length_scale','noise_scale_w'],outputNames:['y'],async run(input){
  if(input.x.type!=='int64'||input.x.dims[0]!==1||input.x_length.data[0]!==BigInt(input.x.data.length))throw Error('bad token input')
  return {y:{data:Float32Array.from({length:16000},(_,i)=>Math.sin(i/12)*.1),dispose(){}}}
 },release(){}}
}}`
try{
 await new Promise(resolve=>host.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+host.address().port
 const context=await browser.newContext({serviceWorkers:'block'})
 const page=await context.newPage()
 const core=(await readFile(new URL('../ceb-voice-core.js',import.meta.url),'utf8')).replace(MODEL_SHA,hash)
 const external=[]
 let blockNetwork=false
 await context.route('**/*',async route=>{
  const url=route.request().url()
  if(url===origin+'/ceb-voice-core.js')return route.fulfill({contentType:'text/javascript',body:core})
  if(url.startsWith(origin))return route.continue()
  external.push(url)
  if(blockNetwork)return route.abort()
  const headers={'Access-Control-Allow-Origin':'*'}
  if(url===MODEL_BASE+'model.onnx')return route.fulfill({headers,body:model,contentType:'application/octet-stream'})
  if(url===MODEL_BASE+'tokens.txt')return route.fulfill({headers,body:table,contentType:'text/plain'})
  if(url===RUNTIME_BASE+RUNTIME_FILES[0])return route.fulfill({headers,body:mock,contentType:'text/javascript'})
  if(RUNTIME_FILES.some(f=>url===RUNTIME_BASE+f))return route.fulfill({headers,body:'mock',contentType:'application/octet-stream'})
  return route.abort()
 })
 await page.addInitScript(()=>{Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[]})})
 await page.goto(origin)
 await page.selectOption('#lang','ceb')
 await page.getByRole('link',{name:'Daily',exact:true}).click()
 await page.getByText('Culture notes',{exact:true}).waitFor()
 assert.equal(external.length,0,'No runtime or model downloaded on page load')
 const hear=()=>page.getByRole('button',{name:'Hear',exact:true}).first().click()
 await hear()
 await page.getByText('Playing Cebuano pronunciation.',{exact:true}).waitFor({timeout:25000})
 assert.ok(external.includes(MODEL_BASE+'model.onnx'))
 assert.ok(external.every(u=>u.startsWith(MODEL_BASE)||u.startsWith(RUNTIME_BASE)))
 const count=external.length
 blockNetwork=true
 await page.reload()
 await page.getByText('Culture notes',{exact:true}).waitFor()
 await hear()
 await page.getByText('Playing Cebuano pronunciation.',{exact:true}).waitFor()
 assert.equal(external.length,count,'Previously synthesized audio should play from local cache')
 console.log('PASS Cebuano voice lazy download, worker synthesis, playback and cached audio (mock model)')
}finally{await browser.close();host.close()}
