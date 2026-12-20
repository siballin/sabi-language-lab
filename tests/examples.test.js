import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {validExampleIndex,validExample,phraseMatch,publicHits,localHits,transcriptCues,mergeCues,externalSearch,playbackRange,distinctHits,bookmarkHits,videoId} from '../examples-core.js'
const index=JSON.parse(readFileSync(new URL('../examples/index.json',import.meta.url),'utf8'))
test('public index is valid and supports all four languages',()=>{
 assert.ok(validExampleIndex(index))
 for(const l of ['ja','ko','ceb','es'])assert.ok(publicHits(index,l).length)
 assert.ok(publicHits(index,'es','buenos dias').some(h=>h.x==='Buenos días'))
 assert.equal(publicHits(index,'ja','buenos dias').length,0)
 assert.equal(validExampleIndex({...index,examples:[...index.examples,index.examples[0]]}),false)
 assert.ok(!validExample({...index.examples[0],source:'javascript:alert(1)'}))
 assert.ok(!validExample({...index.examples[0],source:'https://user:pw@example.com'}))
 assert.ok(!validExample({...index.examples[0],s:-1}))
 assert.ok(!validExample({...index.examples[0],verified:'2026-02-31'}))
})
test('query normalization and word boundaries',()=>{
 assert.ok(phraseMatch('¿Cómo estás?','como estas','es'))
 assert.ok(phraseMatch('あ り が と う','ありがとう','ja'))
 assert.ok(phraseMatch('안녕 하세요','안녕하세요','ko'))
 assert.ok(phraseMatch('Lami kaayo ni.','lami kaayo','ceb'))
 assert.ok(!phraseMatch('chocolate','hola','es'))
 assert.ok(!phraseMatch('hello','!', 'es'))
})
test('local transcript matches adjacent cues but not unrelated or distant cues',()=>{
 const cues=transcriptCues('WEBVTT\n\n00:00:10.000 --> 00:00:12.000\n¿Dónde está || Where is\n\n00:00:12.500 --> 00:00:14.000\nla estación? || the station?\n\n00:01:00.000 --> 00:01:03.000\nGracias')
 const v={lang:'es',name:'Demo',yid:'abcdefghijk',cues}
 const h=localHits({v},'es','donde esta la estacion')
 assert.equal(h.length,1);assert.equal(h[0].s,10);assert.equal(h[0].e,14)
 assert.equal(h[0].m,'Where is the station?')
 assert.equal(localHits({v},'es','estacion gracias').length,0)
 assert.equal(localHits({v},'ja','donde').length,0)
 assert.equal(localHits({v:{...v,example:true}},'es','donde').length,0)
 assert.equal(mergeCues(cues,cues).length,3)
 assert.equal(transcriptCues('not timed').length,0)
})
test('clip ranges, search links, bookmarks and duplicate filtering',()=>{
 const h=index.examples[0]
 assert.deepEqual(playbackRange(h),{s:h.s,e:h.s+8,preview:true})
 assert.throws(()=>playbackRange({...h,s:-1}))
 assert.equal(distinctHits([h,h]).length,1)
 assert.ok(externalSearch('ja','ありがとう').youglish.includes('/japanese'))
 assert.equal(externalSearch('ceb','lami').youglish,null)
 assert.ok(externalSearch('ceb','lami').youtube.includes('lami'))
 assert.equal(videoId('https://youtu.be/abcdefghijk'),'abcdefghijk')
 assert.equal(videoId('https://example.com/watch?v=abcdefghijk'),null)
 const clip={kind:'clip',lang:'ceb',yid:'abcdefghijk',t:0,line:'Lami kaayo',note:'Delicious'}
 assert.equal(bookmarkHits({clip},'ceb','lami').length,1)
})
