import {readBackup,empty} from './memory.js'
let idb
function transaction(table,action,mode='readonly'){
 return new Promise((resolve,reject)=>{
   const tx=idb.transaction(table,mode)
   const req=action(tx.objectStore(table))
   tx.oncomplete=()=>resolve(req.result)
   tx.onabort=()=>reject(tx.error)
 })
}
export async function openDB(){
 try{
   idb=await new Promise((resolve,reject)=>{
    const r=indexedDB.open('sabi-learning',1)
    r.onupgradeneeded=()=>{for(const n of ['state','audio'])r.result.createObjectStore(n)}
    r.onsuccess=()=>resolve(r.result)
    r.onerror=()=>reject(r.error)
   })
 }catch{ idb=null }
 const data=idb&&await transaction('state',s=>s.get('current'))
 const stored=data||JSON.parse(localStorage.getItem('sabi:v2')||localStorage.getItem('sabi:v1')||'null')
 return stored?readBackup(stored):empty()
}
export async function persist(db){
 if(!idb)return localStorage.setItem('sabi:v2',JSON.stringify(db))
 await transaction('state',s=>s.put(db,'current'),'readwrite')
}
export const saveAudio=a=>transaction('audio',s=>s.put(a,a.id),'readwrite')
export const recordings=()=>idb?transaction('audio',s=>s.getAll()):Promise.resolve([])
export const eraseAudio=id=>transaction('audio',s=>s.delete(id),'readwrite')
