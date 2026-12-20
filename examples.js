import {lang,db,person,main,$,btn,row,panel,between,title,muted,tag,esc,dialog,modal,toast,save,makeId,exampleQuery,setExampleQuery,go} from './ui.js'
import {validExampleIndex,publicHits,localHits,bookmarkHits,distinctHits,externalSearch,transcriptCues,mergeCues,videoId,safeSource} from './examples-core.js'
import {at,fmt} from './media.js'
import {openExample} from './watch.js'
let index,controller,debounce
export function leaveExamples(){controller?.abort();controller=null;clearTimeout(debounce)}
function saveMatch(h){
 const existing=Object.values(db.items).find(c=>c.kind==='clip'&&c.lang===lang&&c.yid===h.yid&&c.t===h.s&&c.line===h.x)
 if(existing)return toast('Already bookmarked.')
 const id=makeId()
 db.items[id]={kind:'clip',id,lang,yid:h.yid,t:h.s,e:h.e??null,line:h.x,note:h.m||'',title:h.title,evidence:h.kind,at:Date.now()}
 save();toast('Clip bookmarked in Watch.')
}
function importTranscript(){
 dialog('Add a YouTube transcript',panel('<label>YouTube video URL<input id="example-url" placeholder="https://www.youtube.com/watch?v=..."></label><label>Video title (optional)<input id="example-title" maxlength="200"></label><label>Timed transcript<textarea id="example-transcript" rows="8" placeholder="0:10 Kumusta ka? || How are you?"></textarea></label><label>Or choose an SRT, VTT or TXT file<input id="example-file" type="file" accept=".srt,.vtt,.txt"></label>'+muted('Use transcripts you own, have permission to use, or have obtained legitimately. They stay in this browser; no video or transcript is uploaded. TXT end times are estimates; SRT/VTT supplies explicit cue ranges.')+btn('Index transcript',async()=>{
  const l=lang,id=videoId($('example-url').value.trim())
  if(!id)return toast('Enter a valid HTTPS YouTube video link.')
  const name=$('example-title').value.trim()||'YouTube · '+id,file=$('example-file').files[0]
  if(file&&file.size>5000000)return toast('Choose a file under 5 MB.')
  const raw=file?await file.text():$('example-transcript').value
  if(l!==lang||!modal.open||!$('example-url'))return
  const cues=transcriptCues(raw)
  if(!cues.length)return toast('No timed cues found. Include timestamps such as 0:10 or upload SRT/VTT.')
  const k=lang+'-'+id
  const v=db.videos[k]??={id:k,lang,name,yid:id,cues:[],time:0}
  v.cues=mergeCues(v.cues,cues);v.at=Date.now();if(name!=='YouTube · '+id)v.name=name
  delete v.lesson
  save();modal.close();draw();toast('Indexed '+cues.length+' timed lines.')
 },'primary')))
}
function draw(){
 const box=$('example-results')
 if(!box)return
 const q=($('example-query')?.value||'').trim(),local=localHits(db.videos,lang,q),pub=publicHits(index,lang,q),marks=bookmarkHits(db.items,lang,q)
 const hits=distinctHits([...local,...pub,...marks])
 $('example-search-links').innerHTML=(()=>{
  const links=externalSearch(lang,q)
  return row((links.youglish?'<a class="btn" href="'+esc(links.youglish)+'" target="_blank" rel="noopener noreferrer">Search YouGlish ↗</a>':'')+'<a class="btn" href="'+esc(links.youtube)+'" target="_blank" rel="noopener noreferrer">Search YouTube ↗</a>')+muted(lang==='ceb'?'YouGlish does not currently support Cebuano. YouTube search finds candidate videos, not confirmed timestamps.':'YouGlish searches its own video index. YouTube search finds candidates, not confirmed timestamps.')
 })()
 const labels={local:'Imported transcript',transcript:'Creator transcript',chapter:'Creator chapter marker',bookmark:'Your bookmark'}
 const total=Object.values(db.videos).filter(v=>v?.lang===lang&&v.yid&&!v.example&&v.cues?.some(c=>Number.isFinite(c.s))).length
 $('example-count').textContent=total+' indexed video'+(total===1?'':'s')+' · '+hits.length+' '+(q?'matches':'available examples')
 box.innerHTML=hits.map(h=>panel(tag(labels[h.kind]||'Example')+'<h3>'+esc(h.x)+'</h3>'+muted(esc(h.m))+
 '<b>'+esc(h.title)+'</b>'+muted(esc(h.creator)+' · '+fmt(h.s)+(h.e!=null?' – '+fmt(h.e):' · start marker only'))+
 (h.kind==='chapter'?muted('This is the creator’s lesson chapter, not a verified utterance boundary.'):h.e==null?muted('The start is documented; the practice preview is 8 seconds.'):'')+
 row(btn('Practice clip',()=>openExample(h),'primary')+btn('Bookmark',()=>saveMatch(h))+'<a class="btn" href="'+esc(at(h.yid,h.s))+'" target="_blank" rel="noopener noreferrer">YouTube ↗</a>'+((h.kind==='chapter'||h.kind==='transcript')&&safeSource(h.source)?'<a class="btn" href="'+esc(safeSource(h.source))+'" target="_blank" rel="noopener noreferrer">Source ↗</a>':'')))).join('')||
 panel('<h3>No verified timestamp matches yet</h3>'+muted(q?'Search YouGlish or YouTube for more videos, or add a timed transcript. Sabi won’t invent timestamps.':'Type a phrase to search your imported transcripts, or add a video transcript.'))
 $('example-library').innerHTML=Object.values(db.videos).filter(v=>v?.lang===lang&&v.yid&&!v.example&&v.cues?.some(c=>Number.isFinite(c.s))).sort((a,b)=>b.at-a.at).map(v=>between('<div><b>'+esc(v.name)+'</b>'+muted(v.cues.filter(c=>Number.isFinite(c.s)).length+' timed lines')+'</div>'+btn('Open in Watch',()=>{person().current=v.id;save();go('watch')}))).join('')||muted('Add a video transcript to search its spoken lines.')
}
export function examples(){
 leaveExamples()
 const ctrl=controller=new AbortController()
 main.innerHTML=title('Real-world examples','Find phrases in actual video transcripts and creator-published chapter timestamps.')+
 panel('<label>Phrase in your study language<input id="example-query" maxlength="160" placeholder="Enter a phrase" value="'+esc(exampleQuery)+'"></label>'+row(btn('Search clips',()=>{setExampleQuery($('example-query').value);draw()},'primary')+btn('Add a video transcript',importTranscript)+btn('Watch',()=>go('watch')))+
 '<div id="example-search-links"></div><p id="example-status" class="muted" role="status">Loading public examples…</p><p id="example-count" class="muted"></p>')+
 '<div id="example-results" class="grid"></div><details class="panel"><summary>My transcript library</summary><div id="example-library"></div></details>'
 $('example-query').oninput=e=>{setExampleQuery(e.target.value);clearTimeout(debounce);debounce=setTimeout(draw,140)}
 $('example-query').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();setExampleQuery(e.target.value);draw()}}
 draw()
 fetch('./examples/index.json',{signal:ctrl.signal,cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Index unavailable');return r.json()}).then(data=>{
  if(ctrl.signal.aborted)return
  if(!validExampleIndex(data))throw Error('Invalid example index')
  index=data;$('example-status').textContent='Public examples and your local transcripts are ready.';draw()
 }).catch(()=>{if(!ctrl.signal.aborted&&$('example-status'))$('example-status').textContent='Public index unavailable. Your imported transcripts and bookmarks still work.'})
}
