// Static browser smoke tests run without network, API credits or user profiles.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
const p=await browser.newPage({serviceWorkers:'block'})
p.setDefaultTimeout(3000)
const errors=[]
p.on('pageerror',e=>{console.error(e);errors.push(e)})
let calls=0
await p.route('**/*',async route=>{
 const path=new URL(route.request().url()).pathname.slice(1)||'index.html'
 if(path==='api/lesson'){
  calls++
  const req=route.request().postDataJSON()
  const reply=req.system.includes('Explain the selected')?{natural:'Hello',reading:'hello',words:[],grammar:'Greeting'}:{text:'안녕하세요',en:'Hello',fix:'안녕하세요',why:'Use the polite form',meaning:'Hello',used:[]}
  return route.fulfill({json:{content:[{type:'text',text:JSON.stringify(reply)}],usage:{input_tokens:5,output_tokens:5}}})
 }
 if(!/^[\w.-]+$/.test(path))return route.abort()
 return route.fulfill({path:fileURLToPath(new URL('../'+path,import.meta.url))})
})
const click=name=>p.getByRole('button',{name,exact:true}).first().click()
const nav=name=>p.getByRole('link',{name,exact:true}).click()
const text=()=>p.locator('main').innerText()
const seed={items:{test:{id:'test',kind:'card',x:'書く',lang:'ja',m:'write',ease:2.5,ivl:2,reps:1,due:1}}}
await p.addInitScript(s=>{localStorage.setItem('sabi:v1',JSON.stringify(s))},seed)
try{
 await p.goto('http://localhost:8080/')
 await p.locator('.hero').waitFor()
 assert.match(await text(),/1 saved/)
 await nav('Practice')
 await click('Start due · 1')
 await click('Check answer');await click('Good')

 await nav('Today')
 await nav('Practice')
 await click('Recall');await click('Start due · 1')
 await p.fill('#answer','書く');await click('Check answer')
 assert.match(await text(),/Exact match/)
 await click('Again')
 await p.reload();await nav('Progress');assert.match(await text(),/書く/)
 console.log('PASS v1 migration, separate schedules, reload and weakness report')
 await nav('Watch')
 await click('Paste lines');await p.fill('#lines','0:01 Hello\n0:05 Bye');await click('Use lines')
 await click('Break it down');await p.getByText('Breakdown',{exact:true}).waitFor()
 await click('Break it down');assert.equal(calls,1)
 await click('Save as flashcard');await click('Save')
 await click('Listen first');assert.doesNotMatch(await text(),/Hello|Bye/)
 await click('Listen first');await click('Quiz this clip');await click('Check answer');await click('Hard')
 console.log('PASS transcript, explanation cache, editing, hidden answers and clip quiz')
 await p.selectOption('#lang','ko');await nav('Tutor')
 await p.selectOption('#mode','Roleplay');await p.selectOption('#scene','Taking a taxi in Seoul')
 await p.selectOption('#level','Beginner')
 assert.equal(await p.inputValue('#scene'),'Taking a taxi in Seoul')
 await p.fill('#say','안녕');await click('Send');await p.locator('.bubble:not(.me)').waitFor()
 await p.reload();await p.locator('.bubble:not(.me)').waitFor()
 await nav('Progress');assert.match(await text(),/Use the polite form/)
 console.log('PASS roleplay selection, simulated Claude response, persistent corrections')
 await nav('Learn');await click('Open lesson');await click('Practice this lesson')
 for(let i=0;i<4;i++){await click('Check answer');await click('Good')}
 await click('Continue');assert.match(await text(),/1 of 8 complete/)
 await click('Settings');await p.selectOption('#minutes','30');await click('Save settings')
 await nav('Today');assert.match(await text(),/30 MIN PLAN/i)
 console.log('PASS lesson completion and personalized plan')
 await p.selectOption('#lang','ceb');await nav('Explore')
 await p.fill('#search','Lami kaayo')
 await click('Save');await p.locator('dialog').getByRole('button',{name:'Save',exact:true}).click();await nav('Practice')
 for(const m of ['Read','Recall','Listen','Dictation','Gap fill','Build','Speak','Use']){
  await click(m);await click('Practice anytime')
  await click('Check answer');await click('Hard');await nav('Today');await nav('Practice')
 }
 console.log('PASS eight exercise modes')
 for(const width of [360,768,1366]){
  await p.setViewportSize({width,height:850})
  for(const tab of ['Today','Learn','Watch','Explore','Practice','Tutor','Progress']){
   await nav(tab)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tab+' overflows at '+width)
   assert.ok(await p.evaluate(()=>Array.from(document.querySelectorAll('nav a')).every(a=>a.scrollWidth<=a.clientWidth+1)),tab+' nav')
  }
 }
 console.log('PASS all routes at three viewport sizes')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
