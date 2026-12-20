// MMS Cebuano character frontend (original versioned Sherpa-ONNX conversion).
export const SAMPLE_RATE=16000
export const MODEL_BASE='https://huggingface.co/willwade/mms-tts-multilingual-models-onnx/resolve/fe0b5bb7bfd39e5d1d1218876c458bfb06706e3d/ceb/'
export const MODEL_SHA='714e6014e7dde76d74c6a60f796106785ae821aa8a67f3acedb9b59c2f89433b'
export const RUNTIME_BASE='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/'
export const RUNTIME_FILES=['ort.wasm.min.mjs','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm']
export const RUNTIME_CACHE='sabi-ceb-runtime-1.22.0'
export const MODEL_CACHE='sabi-ceb-model-fe0b5bb'
export const AUDIO_CACHE='sabi-ceb-pcm-fe0b5bb-v1'
export function parseTokens(text){
 const map=new Map()
 for(const line of text.split(/\r?\n/)){
  if(!line)continue
  const m=/^(.) (\d+)$/u.exec(line)
  if(!m)throw Error('Invalid Cebuano token table')
  const id=Number(m[2])
  if(id>40)throw Error('Invalid Cebuano token ID')
  map.set(m[1],id)
 }
 if(map.get(' ')!==27||map.get('a')!==24||map.get('m')!==31||map.get('0')!==0||new Set(map.values()).size!==41)throw Error('Unexpected Cebuano vocabulary')
 return map
}
export const speedLimit=value=>Math.max(.6,Math.min(1.25,Number(value)||1))
export function segmentText(value){
 const text=String(value).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[‘’]/g,"'").replace(/[^a-z0-9_'\-—\s.!?,;:]/gu,' ').replace(/\s+/g,' ').trim()
 if(!/[a-z0-9]/.test(text))throw Error('Enter a Cebuano phrase to hear.')
 if(text.length>800)throw Error('Choose a shorter phrase (up to 800 characters).')
 const pieces=text.split(/[.!?,;:]+/).map(s=>s.trim()).filter(s=>/[a-z0-9]/.test(s)),out=[]
 for(const piece of pieces){
  let line=''
  for(const word of piece.split(' ')){
   if(word.length>120)throw Error('Choose a shorter phrase.')
   if(line.length+word.length+1>120){out.push(line);line=''}
   line+=(line?' ':'')+word
  }
  if(line)out.push(line)
 }
 if(!out.length)throw Error('No pronounceable Cebuano text.')
 return out
}
export function tokenize(text,map){
 const ids=[0]
 for(const char of text){if(map.has(char))ids.push(map.get(char),0)}
 if(ids.length<=1)throw Error('The voice cannot pronounce this text.')
 return BigInt64Array.from(ids,BigInt)
}
export function modelInputs(ort,ids,rate){
 const scalar=v=>new ort.Tensor('float32',Float32Array.of(v),[1])
 return {x:new ort.Tensor('int64',ids,[1,ids.length]),x_length:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),noise_scale:scalar(.667),length_scale:scalar(1/speedLimit(rate)),noise_scale_w:scalar(.8)}
}
export function validPCM(audio){
 if(!(audio instanceof Float32Array)||audio.length<SAMPLE_RATE/20||audio.length>120*SAMPLE_RATE)return false
 let peak=0
 for(const s of audio){if(!Number.isFinite(s))return false;peak=Math.max(peak,Math.abs(s))}
 return peak>.0001
}
export function combineAudio(parts){
 const pause=Math.round(SAMPLE_RATE*.13),size=parts.reduce((n,p)=>n+p.length,0)+pause*(parts.length-1)
 if(size>120*SAMPLE_RATE)throw Error('Generated speech is too long.')
 const audio=new Float32Array(size);let i=0
 for(const part of parts){audio.set(part,i);i+=part.length+pause}
 return audio
}
export async function sha256(data){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('')
}
