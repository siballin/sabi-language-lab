import {db,main,lang,change,reset,save,$,modal,esc,refresh,person} from './ui.js'
import {today,learn,explore,practice,dueTotal} from './study.js'
import {watch,leaveWatch,watchKeys} from './watch.js'
import {tutor,cancelChat} from './tutor.js'
import {progress} from './progress.js'
import {settings,backup} from './settings.js'
import {stopSpeech} from './speech.js'
import {daily,leaveDaily} from './daily.js'
import {localChat,cancelLocal} from './local-chat.js'
import {examples,leaveExamples} from './examples.js'
const pages={today,learn,watch,explore,practice,tutor,daily,progress,local:localChat,examples}
const alias={slang:'explore',review:'practice'}
function clean(){
 leaveWatch();cancelChat();cancelLocal();leaveDaily();leaveExamples();stopSpeech()
}
let previousDue
function render(){
 clean();reset();modal.close()
 const hash=location.hash.slice(1),view=Object.hasOwn(pages,hash)?hash:Object.hasOwn(alias,hash)?alias[hash]:'today'
 $('lang').value=lang
 $('nav').innerHTML=Object.keys(pages).filter(k=>!['local','examples'].includes(k)).map(k=>`<a href="#${k}" ${k===view||k==='tutor'&&view==='local'||k==='watch'&&view==='examples'?'aria-current="page"':''}>${k[0].toUpperCase()+k.slice(1)}</a>`).join('')
 $('nav').querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'})
 pages[view]()
 document.title='Sabi · '+view[0].toUpperCase()+view.slice(1)
 window.scrollTo(0,0);previousDue=dueTotal()
}
$('lang').onchange=e=>{clean();change(e.target.value);render()}
$('settings').onclick=settings
$('backup').onclick=backup
$('nav').onclick=e=>{if(e.target.hash===location.hash)render()}
window.addEventListener('sabi-render',render)
window.addEventListener('hashchange',render)
window.addEventListener('keydown',watchKeys)
window.addEventListener('pagehide',()=>{clean();save()})
window.addEventListener('pageshow',e=>{if(e.persisted)render()})
setInterval(()=>{
 const count=dueTotal()
 if(!modal.open&&!main.querySelector(':focus')&&main.querySelector('#filter')&&count!==previousDue)render()
},10000)
window.speechSynthesis?.getVoices()
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
