// Ollama is intentionally accessed only over a fixed, private loopback URL.
import {LANG} from './content.js'
const base='http://127.0.0.1:11435'
const nameOK=n=>typeof n==='string'&&n.length<=100&&/^[\w./:-]+$/.test(n)&&!/(?:^|[-:./])cloud(?:$|[-:./])/i.test(n)&&!n.includes('://')
const fields=['text','en','reading','fix','meaning','why']
const bounded=(s,n)=>typeof s==='string'&&s.length<=n
const schema={type:'object',properties:Object.fromEntries(fields.map(k=>[k,{type:'string'}])),required:fields,additionalProperties:false}
export function ollamaProvider(request=fetch){
 async function call(path,opts={}){
  const response=await request(base+path,{...opts,redirect:'error',signal:opts.signal||AbortSignal.timeout(6000)})
  if(!response.ok)throw Error('Ollama unavailable')
  return response.json()
 }
 async function models(){
  const data=await call('/api/tags')
  return (Array.isArray(data.models)?data.models:[]).filter(m=>nameOK(m.name)&&!m.remote_host&&!m.remote_model).map(m=>m.name)
 }
 async function chat(body,signal){
  const {model,language,level,topic,messages}=body||{}
  if(!nameOK(model)||!Object.hasOwn(LANG,language)||!bounded(level,40)||!bounded(topic,500)||!Array.isArray(messages)||messages.length>16||!messages.every(m=>m&&['user','assistant'].includes(m.role)&&bounded(m.content,2000)))throw Error('Invalid chat request')
  if(!(await models()).includes(model))throw Error('Choose an installed local model')
  const system='You are a friendly '+LANG[language].name+' language tutor for a '+level+' learner. Topic: '+topic+'. Hold a natural conversation in the target language, asking one short question per turn. Return JSON only: text = target language reply, en = accurate English translation, reading = pronunciation/romanization if helpful (empty otherwise), fix = corrected version of the latest learner reply only if needed (empty otherwise), meaning = translation of corrected reply (empty if no correction), why = short English explanation of correction (empty if no correction). Accept natural alternatives and regional variations. If uncertain, say so. Never pretend to certify pronunciation or accuracy. Do not output commands or links.'
  const data=await call('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'system',content:system},...messages],stream:false,format:schema,think:false,keep_alive:0,options:{num_ctx:4096,num_predict:650,temperature:0.65}}),signal})
  const answer=JSON.parse(data.message?.content||'')
  if(!answer||!fields.every(k=>bounded(answer[k],2000))||!answer.text.trim()||!answer.en.trim())throw Error('Model returned an invalid response')
  return Object.fromEntries(fields.map(k=>[k,answer[k]]))
 }
 return {models,chat}
}
