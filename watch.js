import {SAMPLE,FIND} from './content.js'
import {parseSubs,fmt,youtube,at,tokens,seconds} from './media.js'
import {lang,db,events,cards,person,save,makeId,btn,main,$,dialog,modal,card,phrases,unique,esc,row,between,panel,muted,tag,title,toast,edit,add,pct,refresh,go,findExamples} from './ui.js'
import {playbackRange} from './examples-core.js'
import {clipExpressions,lookUp,contains} from './coach.js'
import {speak,recordButton,comparison} from './speech.js'
import {quiz} from './study.js'
import {record,norm,plan} from './memory.js'
let player,media,cur=0,loop=false,hidden=false,timer,epoch=0,localURL,localID,loading
const source=(v,c)=>v.yid?at(v.yid,c.s):v.name
const key=(v,c)=>JSON.stringify([v.lang,v.id,c.x])
function ytAPI(){
 if(window.YT?.Player)return Promise.resolve()
 if(!loading)loading=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  window.onYouTubeIframeAPIReady=resolve
  script.onerror=()=>{loading=null;reject(Error('Could not load YouTube. Check your connection.'))}
  script.src='https://www.youtube.com/iframe_api';document.head.append(script)
 })
 return loading
}
export function leaveWatch(){
 epoch++;clearInterval(timer)
 if(media&&player){media.time=player.time();save()}
 player?.destroy();player=null
}
function select(v){
 leaveWatch();media=v;person().current=v.id
 cur=0;loop=!!v.example;hidden=false;save();watch()
}
function sample(){
 return {id:'sample-'+lang,lang,name:'Sample dialogue',cues:SAMPLE[lang].map(([x,en])=>({x,en,s:null,e:null}))}
}
function loadVideo(id,name,yid,time){
 leaveWatch()
 const k=lang+'-'+id
 const v=db.videos[k]??={id:k,lang,name,yid,cues:[],time:0}
 v.at=Date.now()
 if(time!=null)v.time=time
 select(v)
}
// A practice excerpt has its own record so full imported subtitles are never overwritten.
export function openExample(h){
 if(h.lang!==lang)return toast('Switch to the clip’s study language first.')
 if(!Number.isFinite(h.s)||h.s<0||h.s>=86400)return toast('Invalid clip timestamp.')
 const {s,e,preview}=playbackRange(h),key=lang+'-example-'+h.yid+'-'+s+'-'+e
 leaveWatch()
 const v=db.videos[key]??={id:key,lang,yid:h.yid,name:String(h.title||'Video example').slice(0,200),cues:[{x:h.x,en:h.m||'',s,e}],example:true}
 v.cues=[{x:h.x,en:h.m||'',s,e}];v.name=String(h.title||'Video example').slice(0,200)
 v.time=s;v.at=Date.now();v.exampleKind=h.kind;v.preview=preview;loop=true;hidden=false;cur=0
 person().current=key;save();go('watch')
}
function replaceCues(cues){
 if(!cues.length)return toast('No usable lines found.')
 if(media.id.startsWith('sample-'))loadVideo(makeId(),'Pasted dialogue')
 media.cues=cues;delete media.lesson;cur=0;loop=false;hidden=false;media.at=Date.now();save();watch()
}
function clipped(){
 return Object.values(db.items).filter(c=>c.kind==='clip'&&c.lang===lang).sort((a,b)=>b.at-a.at)
}
async function attach(){
 const id=epoch,v=media
 if(v.yid){
  await ytAPI()
  if(id!==epoch)return
  new window.YT.Player('yt',{videoId:v.yid,playerVars:{start:Math.floor(v.time||0),playsinline:1,rel:0},events:{
   onReady:e=>{
    const y=e.target
    if(id!==epoch){y.destroy();return}
    player={time:()=>y.getCurrentTime(),seek:t=>{y.seekTo(t,true);y.playVideo()},speed:n=>y.setPlaybackRate(n),destroy:()=>y.destroy()}
    player.speed(+$('rate').value)
   },onError:()=>toast('This video cannot play here. Try another clip or local file.')
  }})
 }else if(v.id===localID&&localURL){
   const video=$('local')
   video.src=localURL;video.onloadedmetadata=()=>video.currentTime=v.time||0
   player={time:()=>video.currentTime,seek:t=>{video.currentTime=t;video.play().catch(()=>{})},speed:n=>video.playbackRate=n,destroy:()=>video.pause()}
 }
}
export function watch(){
 leaveWatch()
 const prev=media
 const v=media=db.videos[person().current]||sample()
 if(prev?.id!==v.id){loop=!!v.example;hidden=false;cur=0}
 cur=Math.min(cur,Math.max(0,v.cues.length-1))
 const recent=Object.values(db.videos).filter(a=>a.lang===lang&&!a.id.startsWith('sample-')).sort((a,b)=>b.at-a.at)
 const picks=clipped()
 main.innerHTML=title('Watch')+row(btn('Find real examples',()=>findExamples(),'primary'))+
 (v.example?panel('<b>'+esc(v.name)+'</b>'+muted((v.preview?'8-second practice preview; the end is approximate. ':'Timed practice excerpt. ')+(v.exampleKind==='chapter'?'Creator chapter marker, not a confirmed spoken-line boundary.':'Use the original video audio to check the context.'))+row(btn('Find another example',()=>findExamples(v.cues[0]?.x))+'<a class="btn" href="'+esc(at(v.yid,v.cues[0]?.s))+'" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>')):'')+
 panel(row(`<input id="url" aria-label="YouTube URL" placeholder="Paste a YouTube link">`+btn('Open video',()=>{
 const url=$('url').value.trim(),id=youtube(url)
 if(!id)return toast('Enter a valid HTTPS YouTube link.')
 const t=new URL(url).searchParams.get('t')
 loadVideo(id,'YouTube · '+id,id,t?parseInt(t)||0:null)
 },'primary')+btn('Local video',()=>$('videoFile').click())+btn('Subtitles',()=>$('subFile').click())+btn('Paste lines',paste))+
 '<input hidden type="file" accept="video/*" id="videoFile"><input hidden type="file" accept=".srt,.vtt,.txt" id="subFile">'+
 muted('Open a video, then add its transcript or subtitle file. For a saved local video, reopen the same file.'))+
 `<div class="split"><div class="stack"><div class="screen">
 ${v.yid?'<div id="yt"></div>':v.id===localID?'<video id="local" playsinline controls></video>':'<p>'+esc(v.name)+'<br>Load a video or practice the lines below.</p>'}
 <strong id="sub"></strong></div>
 ${row(btn('‹ Prev',()=>selectLine(cur-1))+btn('Next ›',()=>selectLine(cur+1))+btn('Loop line',el=>{
 if(!player||v.cues[cur]?.s==null)return toast('Open a video with timed subtitles first.')
 loop=!loop;el.classList.toggle('active',loop);if(loop)selectLine(cur)
 },loop?'active':'','id="loop"')+btn('Listen first',el=>{
 hidden=!hidden;el.classList.toggle('active',hidden);renderLines()
 },hidden?'active':'','id="hideText"')+`<select id="rate" aria-label="Playback speed"><option value=".5">0.5×</option><option value=".75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option></select>`)}
 <div id="selected"></div></div>
 <div class="stack">${panel(between('<h2>Transcript</h2>'+tag(v.cues.length+' lines'))+'<div id="cues"></div>')}
 <div id="vocab"></div></div></div>
 <details class="panel"><summary>Saved media · ${recent.length} sources and ${picks.length} clips</summary>
 ${recent.map(a=>between(esc(a.name)+' · '+fmt(a.time)+btn('Resume',()=>loadVideo(a.id.slice(lang.length+1),a.name,a.yid)))).join('')}
 ${picks.map(a=>panel(`<b>${esc(a.line)}</b>${muted(esc(a.note))}`+row(btn('Play '+fmt(a.t),()=>a.line?openExample({lang:a.lang,yid:a.yid,s:a.t,e:a.e??null,x:a.line,m:a.note,title:a.title||'Saved clip',kind:a.evidence||'bookmark'}):loadVideo(a.yid,'YouTube · '+a.yid,a.yid,a.t))+btn('Card',()=>edit({x:a.line,m:a.note,src:at(a.yid,a.t)}))+btn('Delete',()=>{delete db.items[a.id];save();watch()})))).join('')}
 ${row(btn('Bookmark a link',()=>bookmark())+btn('Open sample dialogue',()=>select(db.videos['sample-'+lang]||sample())))}</details>
 <details class="panel"><summary>Find media</summary>${muted(FIND[lang].note)}${row(FIND[lang].q.map(([a,b])=>`<a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(b)}" target="_blank" rel="noopener">${esc(a)} ↗</a>`).join(''))}</details>`
 $('videoFile').onchange=e=>{
  const f=e.target.files[0];if(!f)return
  if(localURL)URL.revokeObjectURL(localURL)
  localURL=URL.createObjectURL(f)
  const k=f.name+'-'+f.size+'-'+f.lastModified;localID=lang+'-'+k
  loadVideo(k,f.name)
 }
 $('subFile').onchange=async e=>{const f=e.target.files[0];if(f){const lines=parseSubs(await f.text());if(media===v)replaceCues(lines)}}
 $('rate').onchange=()=>player?.speed(+$('rate').value)
 renderLines();attach().catch(e=>toast(e.message))
 let last=Date.now()
 timer=setInterval(()=>{
  if(!player)return
  const t=player.time(),c=v.cues[cur]
  if(Date.now()-last>10000){v.time=t;save();last=Date.now()}
  if(loop&&c?.e!=null){if(t>=c.e||(v.example&&t<c.s-0.75))player.seek(c.s);return}
  const i=v.cues.findIndex(a=>a.s!=null&&t>=a.s&&t<a.e)
  if(i>=0&&i!==cur)selectLine(i,false)
  if(i<0&&c?.s!=null)$('sub').textContent=''
  else if(i===cur&&!hidden)$('sub').textContent=c.x
 },180)
}
function paste(){
 dialog('Paste transcript',`<textarea id="lines" rows="9" placeholder="0:01 First line&#10;0:05 Next line"></textarea>`+muted('Supports SRT, VTT, plain lines and timestamps. For bilingual text, separate the phrase and English meaning with ||. This replaces the current transcript.')+btn('Use lines',()=>{
 const a=parseSubs($('lines').value);modal.close();replaceCues(a)
 },'primary'))
}
function bookmark(){
 const v=media,c=v.cues[cur]
 dialog('Bookmark a clip',`<label>YouTube link<input id="link" value="${v.yid?esc(at(v.yid,c?.s)):''}"></label>
 <label>Start time<input id="time" value="${fmt(c?.s)}" placeholder="2:15"></label><label>Line<input id="phrase" value="${esc(c?.x)}"></label><label>Note<input id="memo"></label>`+btn('Save clip',()=>{
 const link=$('link').value,yid=youtube(link)
 if(!yid)return toast('Enter a YouTube link.')
 const t=$('time').value?seconds($('time').value):parseInt(new URL(link).searchParams.get('t'))||0
 if(!Number.isFinite(t)||t<0||t>=86400)return toast('Check the time.')
 const id=makeId()
 db.items[id]={kind:'clip',id,lang,yid,t,line:$('phrase').value,note:$('memo').value,at:Date.now()}
 save();modal.close();watch()
 },'primary'))
}
function selectLine(i,seek=true){
 const c=media.cues[i];if(!c)return
 $('line-'+cur)?.classList.remove('selected');cur=i
 const el=$('line-'+i);el?.classList.add('selected')
 if(el){
 const box=$('cues')
 if(el.offsetTop-box.offsetTop<box.scrollTop||el.offsetTop-box.offsetTop+el.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTop=el.offsetTop-box.offsetTop
 }
 if(seek&&c.s!=null)player?.seek(c.s)
 selected()
}
function renderLines(){
 const v=media
 $('cues').innerHTML=v.cues.map((c,i)=>btn(`<small>${fmt(c.s)||i+1}</small><span>${hidden?'••••':esc(c.x)+'<small>'+esc(c.en)+'</small>'}</span>`,()=>selectLine(i),cur===i?'selected':'',`id="line-${i}"`)).join('')||muted('Add your transcript to get started.')
 selected()
 if(hidden){$('vocab').innerHTML='';return}
 const words=[...new Set(v.cues.flatMap(c=>tokens(c.x,lang)))]
 const deck=new Map(cards().map(o=>[o.x,o]))
 const known=words.filter(x=>deck.has(x))
 const lookup=new Map(phrases().map(a=>[a.x,a]))
 const matches=clipExpressions(lang,v.cues.slice(cur,cur+120),[...phrases(),...cards()],12)
 const ready=v.cues.filter(c=>c.en||deck.get(c.x)?.m)
 $('vocab').innerHTML=panel('<h3>Clip practice</h3>'+muted(pct(known.length,words.length)+' of unique words saved · '+ready.length+' translated lines')+
 row(btn('Quiz this clip',()=>{
 const cs=unique([...ready.slice(0,12).map(c=>toCard(v,c)),...matches]).slice(0,12)
 if(!cs.length)return toast('Break down a line or save a meaning first.')
 leaveWatch();quiz(cs.map((c,i)=>({c:add(c),skill:i%2?'Recall':'Read'})))
 },'primary')+btn('Extract phrases',()=>extract(v)))+
 row(btn(v.lesson?'Resume clip lesson':'Make a clip lesson',()=>clipLesson(v)))+
 muted('The lesson finds up to eight expressions using the local phrase library and translated lines.')+
 muted('Green means recalled, yellow means saved, peach means new.'))
}
function toCard(v,c){
 const n=db.notes[key(v,c)]||{}
 const match=lookUp(lang,c.x,[...phrases(),...cards()]).entry
 return {x:c.x,m:card(c.x)?.m||c.en||n.natural||match?.m,r:n.reading||match?.r,src:source(v,c),video:v.id,s:c.s,e:c.e,words:n.words,grammar:n.grammar,use:n.use,slang:n.slang,literal:n.literal}
}
function tokenButton(w,c,v){
 const saved=card(w.w)
 return btn(esc(w.w),()=>edit({x:w.w,m:w.meaning,r:w.reading,ex:c.x,src:source(v,c),video:v.id},renderLines),'token '+(saved?saved.tracks.Recall?.reps>=2?'known':'learning':''))
}
function selected(){
 const v=media,c=v.cues[cur],box=$('selected')
 $('sub').textContent=hidden?'':c?.x||''
 if(!c){box.innerHTML='';return}
 const note=db.notes[key(v,c)]
 const glossary=phrases()
 const words=tokens(c.x,lang).map(x=>({w:x,meaning:glossary.find(o=>o.x.toLowerCase()===x.toLowerCase())?.m}))
 const action=row(btn('Hear',()=>{if(player&&c.s!=null)player.seek(c.s);else speak(c.x)})+recordButton(c.x)+btn('Dictation',()=>{
 dialog('What did you hear?','<textarea id="dictate"></textarea>'+row(btn('Replay',()=>{if(player&&c.s!=null)player.seek(c.s);else speak(c.x)})+btn('Check',()=>{
 const attempt=$('dictate').value.trim()
 if(!attempt)return toast('Type what you heard first.')
 const right=norm(c.x)===norm(attempt)
 const o=add(toCard(v,c))
 record(db,o,'Write',right?2:0,0);save()
 dialog(right?'Match':'Compare the original',`<p>${esc(c.x)}</p>`+comparison(c.x,attempt)+muted(esc(c.en))+btn('Edit card',()=>edit(o,renderLines)))
 },'primary')))
 }))
 box.innerHTML=panel((hidden?'<h3>Listen for the words</h3>':`<div class="big">${esc(c.x)}</div><p>${esc(c.en||card(c.x)?.m)}</p>${row(words.map(w=>tokenButton(w,c,v)).join(''))}`+
 row(btn('Break it down',()=>explain(v,c),'primary')+btn(card(c.x)?'Edit card':'Save as flashcard',()=>edit(toCard(v,c),()=>{c.en=card(c.x)?.m||c.en;save();renderLines()}))+(v.yid?btn('Bookmark',bookmark):'')))+action+'<div id="take"></div>'+
 (!hidden&&note?`<h3>Breakdown</h3>${tag(note.register)}<p>${esc(note.natural)} · ${esc(note.reading)}</p>${note.literal?muted('Literally '+esc(note.literal)):''}${words.map(w=>row(tokenButton(w,c,v)+esc(w.reading)+' · '+esc(w.meaning))).join('')}<p>${esc(note.grammar)}</p><p>${esc(note.slang)}</p><p>${esc(note.use)}</p>${note.local?muted('Dictionary matches only. The meaning of an unfamiliar line requires your own translation.'):''}`:''))
}
function explain(v,c){
 const k=key(v,c)
 if(db.notes[k]&&!db.notes[k].local)return toast('The saved explanation is below the controls.')
 const d=lookUp(lang,c.x,[...phrases(),...cards()])
 const n={natural:card(c.x)?.m||c.en||d.entry?.m||'',reading:d.entry?.r||'',words:d.words.map(o=>({w:o.x,meaning:o.m,reading:o.r})),grammar:d.grammar,register:d.register,use:d.use,local:true}
 if(!n.natural&&!n.words.length)return edit(toCard(v,c),()=>{c.en=card(c.x)?.m||'';save();renderLines()})
 db.notes[k]=n
 if(n.natural)c.en=n.natural
 if(card(c.x))add(toCard(v,c))
 save();renderLines()
}
function clipLesson(v){
 if(!v.cues.length)return toast('Add a transcript first.')
 if(!v.lesson){
  const lines=v.cues.slice(cur,cur+60)
  const items=clipExpressions(lang,lines,[...phrases(),...cards()])
  if(!items.length)return toast('No translated phrases found. Save a meaning for one or more lines first.')
  v.lesson={items,task:'Practice using the expressions from this clip.'}
  if(v.id.startsWith('sample-'))db.videos[v.id]=v
  person().current=v.id
  save();renderLines()
 }
 const {task,items}=v.lesson
 const saveItems=()=>items.map(({x,r,m})=>{
  const c=v.cues.find(a=>contains(a.x,x,lang)||norm(a.x)===norm(x))||v.cues[cur]
  return add({x,r,m,video:v.id,src:source(v,c),ex:c.x,s:c.s,e:c.e})
 })
 dialog('Clip lesson',muted(esc(task))+items.map(o=>between('<b>'+esc(o.x)+'</b>'+esc(o.m))).join('')+
 row(btn('Save & practice',()=>{
  const set=saveItems(),queue=plan(set,events(),8)
  modal.close();leaveWatch()
  quiz(queue.length?queue:set.map(c=>({c,skill:'Recall'})))
 },'primary')+btn('Use in roleplay',()=>{
  const p=person()
  if(p.chat.length)p.history.unshift({at:Date.now(),chat:p.chat,mode:p.mode,scene:p.scene})
  p.chat=[];p.guidedSteps=null;p.mode='Roleplay';p.scene='Custom';p.custom=task;p.objective=task
  p.focus=saveItems().map(c=>c.id)
  save();modal.close();location.hash='tutor'
 })))
}
function extract(v){
 const arr=clipExpressions(lang,v.cues.slice(cur,cur+120),[...phrases(),...cards()],12)
 dialog('Expressions from this clip',arr.map(o=>between(esc(o.x)+' · '+esc(o.m)+btn('Save',el=>{
 const c=v.cues.find(a=>contains(a.x,o.x,lang)||norm(a.x)===norm(o.x))||v.cues[cur]
 add({x:o.x,m:o.m,r:o.r,video:v.id,src:source(v,c),ex:c.x});el.textContent='Saved';renderLines()
 }))).join('')||muted('No known phrases matched. Add your own translation with Save as flashcard.'))
}
export function watchKeys(e){
 if(!$('cues')||modal.open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return
 if(e.key==='ArrowRight')selectLine(cur+1)
 if(e.key==='ArrowLeft')selectLine(cur-1)
 if(e.key.toLowerCase()==='h')$('hideText').click()
 if(e.key.toLowerCase()==='l')$('loop').click()
}
