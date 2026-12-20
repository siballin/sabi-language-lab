import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseTokens,segmentText,tokenize,modelInputs,validPCM,combineAudio,sha256,SAMPLE_RATE} from '../ceb-voice-core.js'
// Lowercase character IDs from the pinned Cebuano model vocabulary.
const chars=['0','j','z','d','6','s','g','w','c','-',"'","9","u","v","r","2","e","q","5","t","h","—","8","1","a","p","x"," ","_","l","n","m","4","i","k","3","o","7","b","f","y"]
const table=chars.map((v,i)=>v+' '+i).join('\n')
test('Cebuano character tokenization respects the model vocabulary and interspersed blanks',()=>{
 const map=parseTokens(table)
 assert.deepEqual(Array.from(tokenize('maayong',map)),[0n,31n,0n,24n,0n,24n,0n,40n,0n,36n,0n,30n,0n,6n,0n])
 assert.deepEqual(segmentText('Maayong buntag! Kumusta ka?'),['maayong buntag','kumusta ka'])
 assert.deepEqual(segmentText('Áyo; ’g tubig!'),['ayo',"'g tubig"])
 assert.throws(()=>parseTokens('0 0\na 24'))
 assert.throws(()=>segmentText('😊'))
 assert.throws(()=>segmentText('a'.repeat(801)))
 for(const p of segmentText('maayong buntag '.repeat(30)))assert.ok(p.length<=120)
})
test('MMS input tensors, duration control, valid PCM and integrity hash',async()=>{
 class Tensor{constructor(type,data,dims){Object.assign(this,{type,data,dims})}}
 const data=tokenize('ayo',parseTokens(table)),input=modelInputs({Tensor},data,.75)
 assert.deepEqual(input.x.dims,[1,data.length])
 assert.equal(input.x_length.data[0],BigInt(data.length))
 assert.equal(input.x.type,'int64')
 assert.ok(Math.abs(input.length_scale.data[0]-(1/.75))<1e-6)
 const wave=new Float32Array(SAMPLE_RATE).fill(.1)
 assert.ok(validPCM(wave))
 assert.equal(validPCM(new Float32Array(SAMPLE_RATE)),false)
 assert.equal(validPCM(Float32Array.of(NaN)),false)
 assert.equal(combineAudio([wave,wave]).length,SAMPLE_RATE*2+Math.round(SAMPLE_RATE*.13))
 assert.equal(await sha256(new TextEncoder().encode('abc')),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
})
