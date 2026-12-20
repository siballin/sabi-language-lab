// Sabi language lab: Japanese, Korean and Bisaya through real media.
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LANG={
 ja:{name:'Japanese',voice:'ja',bcp:'ja-JP',rom:'romaji'},
 ko:{name:'Korean',voice:'ko',bcp:'ko-KR',rom:'romanization'},
 ceb:{name:'Bisaya (Cebuano)',voice:null,bcp:'fil-PH',rom:'pronunciation'}
};
// x native, r reading, m meaning, g register, w where you hear it, ex example
const PH={
ja:[
['やばい','yabai','Crazy / awesome / terrible, all in one word','slang','Everywhere: anime, variety, street interviews','やばい、これ美味しい！ This is insanely good!'],
['マジで','maji de','For real? / seriously','casual','Anime, variety reactions','マジで？ For real?'],
['うざい','uzai','Annoying, get lost','rude','School anime, arguments','うざいな。 You\'re so annoying.'],
['ムカつく','mukatsuku','That pisses me off','casual','Anime, dramas','マジでムカつく。 That seriously pisses me off.'],
['うるさい','urusai','Noisy / shut up','rude','Every tsundere ever','うるさい！ Shut up!'],
['草','kusa','lol (grass, from www)','slang','Online, YouTube comments, streamers','それは草。 That\'s hilarious.'],
['エモい','emoi','Emotional, nostalgic, hits the feels','slang','Gen Z talk, music, vlogs','この曲エモい。 This song hits.'],
['推し','oshi','Your favourite, your bias','slang','Idol and anime fans','推しが尊い。 My fave is precious.'],
['ガチ','gachi','Legit, serious, hardcore','slang','Gamers, variety shows','ガチで？ Seriously?'],
['任せて','makasete','Leave it to me','casual','Anime hero lines','ここは任せて！ Leave this to me!'],
['なんだと？','nan da to','What did you say?!','casual','Anime fights','なんだと？ What did you just say?'],
['お疲れ様です','otsukaresama desu','Thanks for your hard work (greeting at work)','polite','Variety show wrap-ups, offices','今日もお疲れ様です。 Good work today.'],
['なるほど','naruhodo','I see, that makes sense','polite','Talk shows, everyday','なるほどね。 Ahh, I get it.'],
['ぴえん','pien','Sad little crying sound (aww)','slang','Gen Z texting','財布忘れた、ぴえん。 Forgot my wallet, sob.']
],
ko:[
['대박','daebak','Awesome! / No way!','slang','Every variety show reaction','대박! 진짜 맛있다. Wow, this is so good.'],
['헐','heol','OMG / what?!','slang','Variety, texting','헐, 진짜? Whoa, seriously?'],
['진짜?','jinjja?','Really?','casual','Everywhere','진짜? 거짓말! Really? No way!'],
['아이고','aigo','Oh my / ugh (sigh)','casual','Older cast members, dramas','아이고, 힘들다. Ugh, this is hard.'],
['꿀잼','kkuljaem','Super fun (honey fun)','slang','Reviews, variety captions','이 예능 꿀잼이야. This show is so fun.'],
['노잼','nojaem','Boring (no fun)','slang','Roasting jokes on variety','아 노잼! Ugh, not funny!'],
['갑분싸','gapbunssa','The mood suddenly got awkward','slang','Variety captions, memes','갑분싸... Suddenly awkward...'],
['킹받네','kingbatne','So annoying it\'s king-level','slang','Gen Z, YouTube comments','아 킹받네. Ugh, that\'s so irritating.'],
['인정','injeong','Facts / I admit it','slang','Variety banter','인정? 어 인정. Agreed? Yep, agreed.'],
['레전드','lejeondeu','Legendary moment','slang','Variety clip titles','이건 레전드다. This one\'s legendary.'],
['막내','maknae','Youngest member of a group','casual','K-pop, variety','막내가 해야지. The maknae should do it.'],
['벌칙','beolchik','Penalty (for losing a game)','casual','Running-Man-style games','벌칙은 물폭탄! The penalty is a water bomb!'],
['미쳤다','michyeotda','That\'s insane (good or bad)','casual','Reactions, music shows','목소리 미쳤다. Their voice is insane.'],
['수고하셨습니다','sugohasyeotseumnida','Thank you for your hard work','polite','End of every show and shift','오늘 수고하셨습니다. Thanks for today.'],
['화이팅','hwaiting','You got this! (fighting)','casual','Before missions, sports','우리 화이팅! Let\'s go, us!']
],
ceb:[
['Unsa man?','oon-SAH man','What is it? / What?','casual','Everyday, vlogs','Unsa man ni? What is this?'],
['Ambot','am-BOT','I don\'t know / whatever','casual','Arguments, comedy','Ambot nimo! Whatever, you!'],
['Bai','bye','Bro, dude','slang','Friends, street interviews','Unsa na, bai? What\'s up, bro?'],
['Day / Inday','die / in-DIE','Girl, miss (to a young woman)','casual','Markets, family','Asa ka, day? Where are you going, girl?'],
['Lami kaayo','LAH-mee ka-AH-yo','So delicious','casual','Food vlogs','Lami kaayo ang lechon! The lechon is so good!'],
['Gwapa / Gwapo','GWAH-pa / GWAH-po','Beautiful / handsome','casual','Flirting, compliments','Gwapa kaayo ka. You\'re really beautiful.'],
['Kapoy','KAH-poy','Tired, exhausting','casual','After work, after school','Kapoy kaayo ko. I\'m so tired.'],
['Amping!','AM-ping','Take care!','casual','Goodbyes','Sige, amping ha! Okay, take care!'],
['Mao jud!','MAH-o jood','Exactly! That\'s it!','slang','Agreeing loudly','Mao jud, bai! Exactly, bro!'],
['Pastilan!','pas-TEE-lan','Oh my gosh! (exasperated)','slang','Comedy, titas','Pastilan, ka-late nimo! Good grief, you\'re so late!'],
['Atay!','AH-tie','Damn! (mild curse, lit. liver)','rude','Friends, frustration','Atay, nabuak! Damn, it broke!'],
['Libog','LEE-bog','Confusing (careful: rude in Tagalog)','casual','Classrooms, directions','Libog kaayo ni. This is so confusing.'],
['Bisdak','BIS-dak','Proud native Bisaya (Bisayang Dako)','slang','Music, identity, vlogs','Bisdak ko, bai! I\'m Bisdak, bro!'],
['Salamat kaayo','sa-LAH-mat ka-AH-yo','Thank you very much','polite','Everywhere','Salamat kaayo sa tanan. Thanks so much for everything.'],
['Ganahan ko nimo','ga-NA-han ko NEE-mo','I like you','casual','Love songs, films','Ganahan man ko nimo. I actually like you.']
]};
const SAMPLE={
ja:[['えっ、マジで？','Wait, seriously?'],['やばい、遅刻する！','Crap, I\'m gonna be late!'],['任せて。俺がやる。','Leave it to me. I\'ll do it.'],['うるさいな、もう。','Ugh, you\'re so loud.'],['お疲れ様でした！','Great work today!']],
ko:[['헐, 대박! 진짜?','Whoa, no way! Really?'],['막내가 벌칙 받아야지.','The maknae has to take the penalty.'],['갑분싸... 왜 이래?','Suddenly awkward... what\'s with you?'],['아이고, 배고파 죽겠다.','Ugh, I\'m starving to death.'],['수고하셨습니다!','Thank you for your hard work!']],
ceb:[['Uy, unsa man ni?','Hey, what\'s this?'],['Ambot nimo, bai.','Whatever, bro.'],['Lami kaayo ang lechon diri!','The lechon here is so good!'],['Kapoy na kaayo ko.','I\'m so tired already.'],['Sige, amping ha!','Okay, take care!']]
};
const FIND={
ja:{note:'Anime, Japanese variety and street interviews. Open one, choose Show transcript (or turn on Japanese captions), paste the lines above and mine them.',q:[['Anime scenes with Japanese subs','アニメ 名場面 日本語字幕'],['Japanese variety shows','日本 バラエティ 爆笑'],['Gaki no Tsukai','ガキの使い'],['Street interviews','Japanese street interview'],['Anime slang explained','anime japanese slang explained'],['Japanese vlogs','日本語 vlog 日常']]},
ko:{note:'K-pop variety is perfect immersion: fast real speech, slang, captions on screen. Clip it, paste the transcript, loop the reactions.',q:[['Running Man','Running Man funny moments'],['Knowing Bros','아는 형님 Knowing Bros'],['2 Days 1 Night','1박2일 레전드'],['Workman','워크맨 Workman'],['Idol variety','idol variety show funny eng sub'],['Korean slang 신조어','신조어 테스트']]},
ceb:{note:'Heads up: most big Filipino teleseryes are in Tagalog, not Bisaya. For real Bisaya, go to Cebu regional TV, Bisaya vlogs and comedy, Bisaya films and Bisrock music.',q:[['Bisaya comedy','Bisaya comedy'],['Bisaya vlogs','Bisaya vlog'],['Bisaya films','Bisaya movie'],['Bisrock songs with lyrics','Bisrock lyrics'],['Cebu news in Bisaya','Balitang Bisdak'],['Cebuano lessons','learn Cebuano Bisaya']]}
};
const SCENES={
ja:['Ordering at a ramen shop','Meeting your friend\'s anime club','Losing a variety show game and getting a penalty','Asking a stranger for directions in Shibuya'],
ko:['Ordering at a Korean BBQ place','You lose rock-paper-scissors on a variety show mission','Meeting a friend\'s friend at a café','Taking a taxi in Seoul'],
ceb:['Haggling at a Carbon market stall in Cebu','Riding a jeepney and telling the driver where to stop','Meeting your tita at a family fiesta','Ordering lechon and puso at a carinderia']
};
const REGS=[['all','All'],['slang','Slang'],['casual','Casual'],['polite','Polite'],['rude','Rude']];

// ---------- state ----------
let lang='ja',view='watch';
try{lang=localStorage.getItem('sabi:lang')||'ja'}catch(e){}
if(!LANG[lang])lang='ja';
const S={items:{}}; // id -> card or clip
let cues=[],cur=-1,srcUrl='',loop=false,blur=false,dir='n2e',msgs=[],gen=[],reg='all',revealed=false;
function loadLocal(){try{const j=JSON.parse(localStorage.getItem('sabi:v1')||'{}');S.items=j.items||{}}catch(e){}}
function saveLocal(){try{localStorage.setItem('sabi:v1',JSON.stringify({items:S.items}))}catch(e){toast('Could not save: browser storage is full or blocked')}}
function put(it){S.items[it.id]=it;saveLocal();renderAll()}
function del(id){delete S.items[id];saveLocal();renderAll()}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const cards=()=>Object.values(S.items).filter(i=>i.kind==='card'&&i.lang===lang);
const clips=()=>Object.values(S.items).filter(i=>i.kind==='clip'&&i.lang===lang).sort((a,b)=>b.at-a.at);
const dueCards=()=>cards().filter(c=>c.due<=Date.now()).sort((a,b)=>a.due-b.due);
const slug=s=>Array.from(s).map(c=>c.codePointAt(0).toString(36)).join('').slice(0,60);
function hasCard(x){return cards().some(c=>c.x===x)}
function addCard(o){
  if(hasCard(o.x)){toast('Already in your deck');return}
  put({kind:'card',id:'c-'+lang+'-'+slug(o.x),lang,x:o.x,r:o.r||'',m:o.m||'',ex:o.ex||'',src:o.src||'',due:Date.now(),ivl:0,ease:2.5,reps:0,at:Date.now()});
  toast('Added to your deck');
}

// ---------- settings & backup ----------
const cfg={key:'',model:'claude-opus-5-5'};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('sabi:cfg')||'{}'))}catch(e){}
$('setbtn').onclick=()=>{$('apikey').value=cfg.key;$('model').value=cfg.model;$('setdlg').showModal()};
$('setdlg').addEventListener('close',()=>{
  if($('setdlg').returnValue!=='save')return;
  cfg.key=$('apikey').value.trim();cfg.model=$('model').value;client=null;
  try{localStorage.setItem('sabi:cfg',JSON.stringify(cfg))}catch(e){}
  toast(cfg.key?'Settings saved':'Key removed');
});
$('exportbtn').onclick=()=>{
  const blob=new Blob([JSON.stringify({app:'sabi',version:1,items:S.items},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sabi-backup-'+new Date().toLocaleDateString('en-CA')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('importf').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;
  try{const j=JSON.parse(await f.text());if(!j||typeof j.items!=='object')throw 0;
    let n=0;Object.values(j.items).forEach(it=>{if(it&&typeof it.id==='string'&&(it.kind==='card'||it.kind==='clip')){S.items[it.id]=it;n++}});
    saveLocal();renderAll();toast('Imported '+n+' items')}catch(x){toast('That file is not a Sabi backup')}
  e.target.value='';
});

// ---------- Claude ----------
let client=null;
async function getClient(){
  if(!cfg.key){$('setbtn').click();throw {message:'Add your Anthropic API key in Settings first.'}}
  if(!client){
    const {default:Anthropic}=await import('https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.23.0/+esm');
    client=new Anthropic({apiKey:cfg.key,dangerouslyAllowBrowser:true});
  }
  return client;
}
function errText(e){
  const s=e&&e.status;
  if(s===401)return'Your API key was rejected. Check it in Settings.';
  if(s===429)return'Rate limited. Wait a minute and try again.';
  if(s===529||s===503)return'Claude is overloaded right now. Try again shortly.';
  if(s===400&&/credit/i.test(e.message||''))return'Your Anthropic account is out of credits.';
  return (e&&e.message)||'Something went wrong. Try again.';
}
// One call to Claude. With schema: returns parsed JSON. With onText: streams text.
async function ask({system,messages,schema,onText,effort='low',max=16000,signal}){
  const c=await getClient();
  const params={model:cfg.model,max_tokens:max,system,messages,
    output_config:schema?{effort,format:{type:'json_schema',schema}}:{effort}};
  // Opus and Sonnet 5.5 can fall back to another model when a safety check declines.
  if(cfg.model!=='claude-haiku-5-5'){params.betas=['server-side-fallback-2026-07-01'];params.fallbacks='default'}
  const stream=c.beta.messages.stream(params,{signal});
  if(onText)stream.on('text',(d,snap)=>onText(snap));
  const msg=await stream.finalMessage();
  if(msg.stop_reason==='refusal')throw {message:'Claude declined that one. Try rephrasing.'};
  const text=msg.content.filter(b=>b.type==='text').map(b=>b.text).join('');
  if(msg.stop_reason==='max_tokens'&&schema)throw {message:'The answer was cut off. Try again.'};
  return schema?JSON.parse(text):text;
}
function speak(text){
  try{const u=new SpeechSynthesisUtterance(text);u.lang=LANG[lang].bcp;u.rate=.9;
    const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-').startsWith(LANG[lang].bcp.slice(0,2)));if(v)u.voice=v;
    speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){toast('Speech is not available in this browser')}
}
function sysBase(){const L=LANG[lang];return `You are a sharp, funny ${L.name} tutor for an English speaker who learns through anime, K-pop variety shows and Filipino media. Teach real spoken language, slang and register honestly, including rude words, with clear warnings about when not to use them.${lang==='ceb'?' Bisaya here means Cebuano as spoken in Cebu and Mindanao; point out when a word differs from Tagalog.':''}`}
const obj=(props,req)=>({type:'object',properties:props,required:req||Object.keys(props),additionalProperties:false});
const str={type:'string'};

// ---------- subtitles ----------
const tsec=s=>{const p=s.trim().replace(',','.').split(':').map(Number);return p.reduce((a,b)=>a*60+b,0)};
const fmt=t=>t==null?'':Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function parseSubs(txt){
  txt=txt.replace(/\r/g,'').replace(/^WEBVTT.*\n/,'');
  const out=[];
  if(/-->/.test(txt)){
    txt.split(/\n\s*\n/).forEach(b=>{
      const ls=b.split('\n').filter(Boolean);const i=ls.findIndex(l=>l.includes('-->'));
      if(i<0)return;const [a,z]=ls[i].split('-->');
      const x=ls.slice(i+1).join(' ').replace(/<[^>]+>/g,'').replace(/\{[^}]+\}/g,'').trim();
      if(x)out.push({s:tsec(a),e:tsec(z.trim().split(' ')[0]),x});
    });
    return out;
  }
  const ls=txt.split('\n').map(l=>l.trim()).filter(Boolean);let t=null;
  ls.forEach(l=>{if(/^\d{1,2}(:\d{2}){1,2}$/.test(l))t=tsec(l);else{out.push({s:t,e:null,x:l});t=null}});
  out.forEach((c,i)=>{if(c.s!=null&&c.e==null){const n=out.slice(i+1).find(d=>d.s!=null);c.e=n?n.s:c.s+4}});
  return out;
}
function sampleCues(){return SAMPLE[lang].map(([x,e],i)=>({s:null,e:null,x,en:e,sample:1}))}
function ytId(u){try{const p=new URL(u);if(!/^https:$/.test(p.protocol))return null;if(/youtu\.be$/.test(p.hostname))return p.pathname.slice(1).split('/')[0]||null;if(/youtube\.com$/.test(p.hostname))return p.searchParams.get('v')||(p.pathname.match(/\/(shorts|embed|live)\/([\w-]+)/)||[])[2]||null}catch(e){}return null}
const ytAt=(id,t)=>'https://www.youtube.com/watch?v='+encodeURIComponent(id)+'&t='+Math.max(0,Math.floor(t||0))+'s';

// One player API over a local <video> or the YouTube embed.
let yt=null,ytReady=false,ytCur='',mode='none';
const P={
  time(){return mode==='yt'&&ytReady?yt.getCurrentTime():mode==='file'?$('vid').currentTime:0},
  seek(t){if(mode==='yt'&&ytReady){yt.seekTo(t,true);yt.playVideo()}else if(mode==='file'){$('vid').currentTime=t;$('vid').play().catch(()=>{})}},
  rate(r){if(mode==='yt'&&ytReady)yt.setPlaybackRate(r);else if(mode==='file')$('vid').playbackRate=r}
};
function showPlayer(m){
  mode=m;$('empty').classList.add('hide');
  $('vid').classList.toggle('hide',m!=='file');$('ytbox').classList.toggle('hide',m!=='yt');
  if(m!=='file')$('vid').pause();
  if(m!=='yt'&&ytReady)yt.pauseVideo();
}
function playYouTube(id,t){
  srcUrl='https://www.youtube.com/watch?v='+id;showPlayer('yt');
  if(!window.YT||!YT.Player){toast('YouTube is still loading. Try again in a second.');return}
  if(!yt){
    yt=new YT.Player('yt',{videoId:id,playerVars:{start:Math.floor(t||0),playsinline:1,rel:0,cc_load_policy:0},
      events:{onReady:()=>{ytReady=true;ytCur=id;P.rate(+$('rate').value);yt.playVideo()}}});
  }else if(ytReady){yt.loadVideoById({videoId:id,startSeconds:Math.floor(t||0)});ytCur=id;P.rate(+$('rate').value)}
  renderCues();
}
$('ytform').addEventListener('submit',e=>{e.preventDefault();const id=ytId($('yturl').value.trim());if(!id){toast('That does not look like a YouTube link');return}playYouTube(id,0);$('yturl').value=''});

function renderCues(){
  const sample=cues.length&&cues[0].sample;
  $('cuetitle').textContent=sample?'Sample lines':'Lines ('+cues.length+')';
  $('cuenote').textContent=sample?'Made up for practice':'';
  const yid=mode==='yt'?null:ytId(srcUrl);
  $('cuelist').innerHTML=cues.map((c,i)=>`<div class="cue${i===cur?' on':''}" data-i="${i}"><span class="t">${esc(fmt(c.s))}</span><div><div class="x n">${esc(c.x)}</div>${c.en?`<div class="e">${esc(c.en)}</div>`:''}</div>${yid&&c.s!=null?`<a href="${esc(ytAt(yid,c.s))}" target="_blank" rel="noopener" title="Open on YouTube at this moment">YouTube ↗</a>`:''}</div>`).join('');
}
function showCue(i,seek){
  if(i<0||i>=cues.length)return;
  cur=i;const c=cues[i];
  document.querySelectorAll('.cue').forEach(el=>el.classList.toggle('on',+el.dataset.i===i));
  const el=document.querySelector(`.cue[data-i="${i}"]`);if(el)el.scrollIntoView({block:'nearest'});
  $('subx').textContent=c.x;$('sube').textContent=c.en||'';
  $('selx').textContent=c.x;$('sele').textContent=c.en||'';
  if(seek&&mode!=='none'&&c.s!=null)P.seek(c.s);
}
$('cuelist').addEventListener('click',e=>{if(e.target.closest('a'))return;const r=e.target.closest('.cue');if(r)showCue(+r.dataset.i,true)});
setInterval(()=>{
  if(mode==='none'||!cues.length)return;
  const t=P.time();
  if(loop&&cur>=0&&cues[cur].e!=null&&t>cues[cur].e){P.seek(cues[cur].s);return}
  if(loop)return;
  const i=cues.findIndex(c=>c.s!=null&&t>=c.s&&t<c.e);
  if(i>=0&&i!==cur)showCue(i,false);
  if(i<0&&cues.some(c=>c.s!=null)){$('subx').textContent='';$('sube').textContent=''}
},200);
$('fvid').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const v=$('vid');v.src=URL.createObjectURL(f);v.controls=true;showPlayer('file');v.playbackRate=+$('rate').value});
$('fsub').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;const c=parseSubs(await f.text());if(!c.length){toast('No lines found in that file');return}cues=c;cur=-1;renderCues();showCue(0,false);toast(c.length+' lines loaded')});
$('bpaste').onclick=()=>{$('pasteform').classList.toggle('hide');$('pastetx').focus()};
$('pastecancel').onclick=()=>$('pasteform').classList.add('hide');
$('pasteform').addEventListener('submit',e=>{e.preventDefault();const c=parseSubs($('pastetx').value);if(!c.length){toast('Paste at least one line');return}cues=c;cur=-1;$('pasteform').classList.add('hide');$('pastetx').value='';renderCues();showCue(0,false)});
$('bprev').onclick=()=>showCue(Math.max(0,cur-1),true);
$('bnext').onclick=()=>showCue(Math.min(cues.length-1,cur+1),true);
$('bloop').onclick=()=>{loop=!loop;$('bloop').classList.toggle('on',loop);if(loop&&cur>=0)showCue(cur,true)};
$('bblur').onclick=()=>{blur=!blur;$('bblur').classList.toggle('on',blur);$('screen').classList.toggle('blur',blur)};
$('rate').onchange=()=>P.rate(+$('rate').value);
addEventListener('keydown',e=>{
  if(view!=='watch'||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowRight'){e.preventDefault();$('bnext').click()}
  else if(e.key==='ArrowLeft'){e.preventDefault();$('bprev').click()}
  else if(e.key==='l'||e.key==='L')$('bloop').click();
  else if(e.key==='h'||e.key==='H')$('bblur').click();
});
$('bhear').onclick=()=>{if(cur>=0)speak(cues[cur].x)};
$('bsave').onclick=()=>{if(cur<0)return;const c=cues[cur];addCard({x:c.x,m:c.en||lastExplain[c.x]?.natural||'',r:lastExplain[c.x]?.reading||'',src:mode==='yt'&&c.s!=null&&ytId(srcUrl)?ytAt(ytId(srcUrl),c.s):'From a subtitle line'})};

const lastExplain={};
$('bexplain').onclick=async()=>{
  if(cur<0)return;const line=cues[cur].x,box=$('explain');
  box.innerHTML='<h3>Breakdown</h3><p class="think">Reading the line…</p>';
  const L=LANG[lang];
  try{
    const r=await ask({system:sysBase(),effort:'medium',
      messages:[{role:'user',content:`Break down this ${L.name} line heard in a show:\n"""${line}"""\nreading: the ${L.rom} of the whole line. natural: natural English. literal: word-for-word English. register: slang, casual, polite or rude. words: each word or chunk with its reading and meaning in context. grammar: 1-3 short sentences on the key grammar. slang: notes on slang, contractions or anything a textbook would not teach, or empty. use: when the learner could say this and when they should not.`}],
      schema:obj({reading:str,natural:str,literal:str,register:{type:'string',enum:['slang','casual','polite','rude']},words:{type:'array',items:obj({w:str,reading:str,meaning:str})},grammar:str,slang:str,use:str})});
    lastExplain[line]=r;
    const reg=String(r.register||'casual');
    box.innerHTML=`<div class="row" style="justify-content:space-between"><h3>Breakdown</h3><span class="tag ${esc(reg)}">${esc(reg)}</span></div>
    <p style="font-size:20px;font-weight:600;margin:12px 0 2px">${esc(r.natural)}</p>
    <p class="mut" style="margin:0">${esc(r.reading)}</p><p class="mut sm" style="margin:4px 0 0">Literally: ${esc(r.literal)}</p>
    <div class="words">${(Array.isArray(r.words)?r.words:[]).map(w=>`<div class="word"><div><b class="n">${esc(w.w)}</b><div class="mut sm">${esc(w.reading)}</div></div><div>${esc(w.meaning)}</div></div>`).join('')}</div>
    ${r.grammar?`<p><b>Grammar.</b> ${esc(r.grammar)}</p>`:''}${r.slang?`<p><b>Street notes.</b> ${esc(r.slang)}</p>`:''}${r.use?`<p><b>Using it.</b> ${esc(r.use)}</p>`:''}`;
    if(!cues[cur].en&&cues[cur].x===line){cues[cur].en=r.natural;renderCues();showCue(cur,false)}
  }catch(e){box.innerHTML='<h3>Breakdown</h3><p class="mut">'+esc(errText(e))+'</p>'}
};

// ---------- clips ----------
function renderFind(){
  const F=FIND[lang];$('findnote').textContent=F.note;
  $('find').innerHTML=F.q.map(([l,s])=>`<a href="https://www.youtube.com/results?search_query=${encodeURIComponent(s)}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join('');
}
function renderClips(){
  const cs=clips();
  $('cliplist').innerHTML=cs.length?cs.map(c=>`<div class="clip"><div><div class="x n">${esc(c.line||'(no line)')}</div><div class="mut sm">${esc(fmt(c.t))}${c.note?' · '+esc(c.note):''}</div></div><div class="row"><button data-play="${esc(c.id)}">Play here</button><a class="chip" href="${esc(ytAt(c.yid,c.t))}" target="_blank" rel="noopener">YouTube ↗</a>${c.line?`<button data-card="${esc(c.id)}">Card</button>`:''}<button data-del="${esc(c.id)}" aria-label="Delete clip">✕</button></div></div>`).join(''):'<p class="mut">No clips yet. Find a moment on YouTube, copy the link, note the time and the line.</p>';
}
$('cliplist').addEventListener('click',e=>{const d=e.target.closest('[data-del]'),c=e.target.closest('[data-card]'),p=e.target.closest('[data-play]');if(p){const it=S.items[p.dataset.play];playYouTube(it.yid,it.t);scrollTo({top:0,behavior:'smooth'})}if(d)del(d.dataset.del);if(c){const it=S.items[c.dataset.card];addCard({x:it.line,m:it.note||'',src:ytAt(it.yid,it.t)})}});
$('clipform').addEventListener('submit',e=>{
  e.preventDefault();const yid=ytId($('curl').value.trim());
  if(!yid){$('clipmsg').textContent='Paste a YouTube link that starts with https://';return}
  let t=0;const tv=$('ctime').value.trim();if(/^\d+(:\d{1,2}){0,2}$/.test(tv))t=tsec(tv);else{try{t=+new URL($('curl').value).searchParams.get('t')?.replace('s','')||0}catch(x){}}
  put({kind:'clip',id:'k-'+uid(),lang,yid,t,line:$('cline').value.trim(),note:$('cnote').value.trim(),at:Date.now()});
  ['curl','ctime','cline','cnote'].forEach(i=>$(i).value='');$('clipmsg').textContent='Saved';
});

// ---------- slang ----------
const PRE={ja:['Gen Z texting','Anime battle lines','Insults and comebacks','Flirting','Food reactions','Otaku words'],ko:['Gen Z 신조어','Variety show game talk','Roasting friends','Flirting','K-pop fan words','Food reactions'],ceb:['Roasting friends','Flirting (pang-uyab)','Market and food','Family and titas','Texting shortcuts','Kanto street talk']};
function phCard(p,i,src){
  const inD=hasCard(p.x);
  return `<div class="ph"><div class="row" style="justify-content:space-between"><span class="tag ${esc(p.g)}">${esc(p.g)}</span><span class="mut sm">${esc(p.w)}</span></div><div class="x n">${esc(p.x)}</div><div class="r">${esc(p.r)}</div><div class="m">${esc(p.m)}</div>${p.ex?`<div class="ex n">${esc(p.ex)}</div>`:''}<div class="row"><button data-hear="${src}:${i}">Hear</button><button data-add="${src}:${i}" ${inD?'disabled':''}>${inD?'In deck':'Add to deck'}</button></div></div>`;
}
const basePh=()=>PH[lang].map(([x,r,m,g,w,ex])=>({x,r,m,g,w,ex}));
function renderSlang(){
  $('slangtitle').textContent=LANG[lang].name+' slang you\'ll actually hear';
  $('genpre').innerHTML=PRE[lang].map(p=>`<button class="chip" type="button" data-pre="${esc(p)}">${esc(p)}</button>`).join('');
  $('regf').innerHTML=REGS.map(([k,l])=>`<button class="chip${reg===k?' on':''}" data-reg="${k}">${l}</button>`).join('');
  const qq=$('slangq').value.trim().toLowerCase();
  const list=basePh().map((p,i)=>[p,i]).filter(([p])=>(reg==='all'||p.g===reg)&&(!qq||[p.x,p.r,p.m,p.ex].join(' ').toLowerCase().includes(qq)));
  $('phlist').innerHTML=list.map(([p,i])=>phCard(p,i,'b')).join('')||'<p class="mut">Nothing matches.</p>';
  const g=gen.filter(x=>x.lang===lang);
  $('genout').innerHTML=g.length?`<h3>Fresh from Claude</h3><div class="cards" style="margin-bottom:28px">${g.map((p,i)=>phCard(p,gen.indexOf(p),'g')).join('')}</div>`:'';
}
function phFrom(k){const [s,i]=k.split(':');return s==='b'?basePh()[+i]:gen[+i]}
document.getElementById('v-slang').addEventListener('click',e=>{
  const h=e.target.closest('[data-hear]'),a=e.target.closest('[data-add]'),r=e.target.closest('[data-reg]'),p=e.target.closest('[data-pre]');
  if(h)speak(phFrom(h.dataset.hear).x);
  if(a){const ph=phFrom(a.dataset.add);addCard({x:ph.x,r:ph.r,m:ph.m,ex:ph.ex,src:ph.w})}
  if(r){reg=r.dataset.reg;renderSlang()}
  if(p){$('gentopic').value=p.dataset.pre;generate()}
});
$('slangq').addEventListener('input',renderSlang);
$('genform').addEventListener('submit',e=>{e.preventDefault();generate()});
async function generate(){
  const topic=$('gentopic').value.trim()||'everyday slang';const L=LANG[lang];
  $('genout').innerHTML='<p class="think">Claude is writing slang about '+esc(topic)+'…</p>';$('genbtn').disabled=true;
  const have=basePh().concat(gen).map(p=>p.x).join(', ');
  try{
    const r=await ask({system:sysBase(),
      messages:[{role:'user',content:`Give 8 real, currently used ${L.name} words or phrases about: "${topic}". Prefer what people actually say in shows, vlogs and with friends over textbook phrases. Skip these: ${have}.\nx: as written natively. r: ${L.rom}. m: short English meaning. g: register. w: where you'd hear it, under 6 words. ex: one short example sentence in ${L.name} followed by its English.`}],
      schema:obj({items:{type:'array',items:obj({x:str,r:str,m:str,g:{type:'string',enum:['slang','casual','polite','rude']},w:str,ex:str})}})});
    const arr=(Array.isArray(r)?r:r&&Array.isArray(r.items)?r.items:[]).filter(p=>p&&p.x).map(p=>({x:String(p.x),r:String(p.r||''),m:String(p.m||''),g:['slang','casual','polite','rude'].includes(p.g)?p.g:'casual',w:String(p.w||''),ex:String(p.ex||''),lang}));
    gen=arr.concat(gen).slice(0,40);renderSlang();
  }catch(e){$('genout').innerHTML='<p class="mut">'+esc(errText(e))+'</p>'}
  $('genbtn').disabled=false;
}

// ---------- review ----------
function when(t){const d=t-Date.now();if(d<=0)return'Now';const m=d/6e4;if(m<60)return Math.ceil(m)+' min';const h=m/60;if(h<24)return Math.round(h)+' h';const n=Math.round(h/24);return n+(n===1?' day':' days')}
function nextIvl(c,g){
  if(g===0)return{ivl:0,due:Date.now()+6e4,ease:Math.max(1.3,c.ease-.2),reps:0};
  const reps=c.reps+1;let ivl;
  if(reps===1)ivl=g===3?4:1;else if(reps===2)ivl=g===1?2:g===2?3:6;else ivl=Math.max(c.ivl+1,Math.round(c.ivl*c.ease*(g===1?.6:g===3?1.3:1)));
  return{ivl,due:Date.now()+ivl*864e5,ease:Math.max(1.3,c.ease+(g===1?-.15:g===3?.15:0)),reps};
}
function renderReview(){
  const d=dueCards(),all=cards(),c=d[0];
  $('sdue').textContent=d.length;$('stot').textContent=all.length;
  const learned=all.filter(x=>x.ivl>=21).length;$('slearn').textContent=learned;
  $('sbar').innerHTML=all.length?`<div class="sm mut">Progress to learned</div><div class="bar"><i style="width:${Math.round(learned/all.length*100)}%"></i></div>`:'';
  $('dirbtn').textContent=dir==='n2e'?LANG[lang].name+' → English':'English → '+LANG[lang].name;
  if(!c){
    $('flash').innerHTML=all.length?`<div class="m">All caught up</div><div class="ex">Next card in ${esc(when(Math.min(...all.map(x=>x.due))))}. Go mine more lines in Watch.</div>`:`<div class="m">Your deck is empty</div><div class="ex">Add phrases from Slang or save lines from Watch, then come back.</div><div><a class="chip" href="#slang" style="color:#fff;margin-top:8px">Open slang</a></div>`;
    $('gradebox').innerHTML='';
  }else{
    const front=dir==='n2e'?`<div class="x n">${esc(c.x)}</div>`:`<div class="m">${esc(c.m||'(no meaning saved)')}</div>`;
    $('flash').innerHTML=front+(revealed?(dir==='n2e'?`<div class="r">${esc(c.r)}</div><div class="m">${esc(c.m)}</div>`:`<div class="x n">${esc(c.x)}</div><div class="r">${esc(c.r)}</div>`)+(c.ex?`<div class="ex n">${esc(c.ex)}</div>`:'')+(/^https:/.test(c.src||'')?`<div><a href="${esc(c.src)}" target="_blank" rel="noopener" style="color:var(--sub)">Watch the clip ↗</a></div>`:c.src?`<div class="ex">${esc(c.src)}</div>`:''):'');
    $('gradebox').innerHTML=revealed?`<div class="grades">${[['Again',0],['Hard',1],['Good',2],['Easy',3]].map(([l,g])=>`<button data-g="${g}">${l}<small>${esc(g===0?'1 min':when(nextIvl(c,g).due))}</small></button>`).join('')}</div><div class="row" style="margin-top:8px"><button id="rhear">Hear it</button></div>`:`<div class="row" style="margin-top:12px"><button class="pri" id="reveal" style="flex:1">Show answer (space)</button><button id="rhear">Hear it</button></div>`;
  }
  $('decktb').innerHTML=all.sort((a,b)=>a.due-b.due).map(c=>`<tr><td class="n"><b>${esc(c.x)}</b><div class="mut sm">${esc(c.r)}</div></td><td>${esc(c.m)}</td><td>${esc(when(c.due))}</td><td><button data-rm="${esc(c.id)}" aria-label="Delete card">Delete</button></td></tr>`).join('')||'<tr><td colspan="4" class="mut">No cards yet.</td></tr>';
}
document.getElementById('v-review').addEventListener('click',e=>{
  const c=dueCards()[0];
  if(e.target.closest('#reveal')){revealed=true;renderReview()}
  else if(e.target.closest('#rhear')&&c)speak(c.x);
  else if(e.target.closest('[data-g]')&&c){revealed=false;put(Object.assign({},c,nextIvl(c,+e.target.closest('[data-g]').dataset.g)))}
  else if(e.target.closest('[data-rm]'))del(e.target.closest('[data-rm]').dataset.rm);
  else if(e.target.closest('#dirbtn')){dir=dir==='n2e'?'e2n':'n2e';revealed=false;renderReview()}
});
addEventListener('keydown',e=>{
  if(view!=='review'||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key===' '&&!revealed&&dueCards().length){e.preventDefault();revealed=true;renderReview()}
  else if(revealed&&/^[1-4]$/.test(e.key)){const b=document.querySelector(`[data-g="${+e.key-1}"]`);if(b)b.click()}
});

// ---------- tutor ----------
function renderScenes(){$('tscene').innerHTML=SCENES[lang].map(s=>`<option>${esc(s)}</option>`).join('');$('tscenel').classList.toggle('hide',$('tmode').value!=='scene')}
function opener(){
  const L=LANG[lang],m=$('tmode').value;
  return m==='scene'?`Scene: ${$('tscene').value}. I'll start, you answer in ${L.name}.`:m==='explain'?`Ask me anything about ${L.name}: a line from a show, a slang word, why someone said it that way.`:`Let's talk in ${L.name}. Tell me what you watched lately, and I'll keep it at your level and fix mistakes as we go.`;
}
function renderMsgs(){
  const box=$('msgs');
  box.innerHTML=`<div class="msg a">${esc(opener())}</div>`+msgs.map((m,i)=>`<div class="msg ${m.role==='user'?'u':'a'}"><span>${esc(m.content)}</span>${m.role==='assistant'&&m.content?`<div><button data-say="${i}">Hear</button></div>`:''}</div>`).join('');
  box.scrollTop=box.scrollHeight;
}
function tutorSys(){
  const L=LANG[lang],m=$('tmode').value,lv=$('tlevel').value;
  const fmtRule=`Format every reply as plain text: first your line in ${L.name}, then a line with its ${L.rom}, then a line with the English. If the learner made a mistake, end with "Fix:" and the corrected version plus a few words why. Keep replies short and spoken, like a real person. Level: ${lv}.`;
  if(m==='explain')return `${sysBase()} Answer the learner's questions about ${L.name} clearly and briefly, with examples written natively, their ${L.rom} and English. Plain text, no markdown.`;
  if(m==='scene')return `${sysBase()} Act out this scene with the learner, playing the other person: ${$('tscene').value}. Stay in character, speak casually like real people do there. ${fmtRule}`;
  return `${sysBase()} Be a casual chat partner who loves anime, variety shows and Filipino TV. Ask follow-up questions. ${fmtRule}`;
}
let ctl=null;
async function send(text){
  if($('tsend').disabled)return;msgs.push({role:'user',content:text});msgs.push({role:'assistant',content:''});renderMsgs();
  const idx=msgs.length-1;$('tsend').disabled=true;ctl=new AbortController();
  const span=()=>$('msgs').lastElementChild.querySelector('span');
  const convo=msgs.slice(0,-1).map(m=>({role:m.role,content:m.content}));
  convo.unshift({role:'user',content:'(Start)'},{role:'assistant',content:opener()});
  try{
    msgs[idx].content=await ask({system:tutorSys(),messages:convo,max:4000,signal:ctl.signal,onText:text=>{msgs[idx].content=text;const s=span();if(s)s.textContent=text;$('msgs').scrollTop=1e9}});
  }catch(e){if(!(e&&e.name==='AbortError'))msgs[idx].content=msgs[idx].content||errText(e)}
  $('tsend').disabled=false;renderMsgs();
}
$('tform').addEventListener('submit',e=>{e.preventDefault();const t=$('tin').value.trim();if(!t)return;$('tin').value='';send(t)});
$('tin').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('tform').requestSubmit()}});
$('msgs').addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)speak(msgs[+b.dataset.say].content.split('\n')[0])});
$('tnew').onclick=()=>{if(ctl)ctl.abort();msgs=[];renderMsgs()};
['tmode','tscene','tlevel'].forEach(i=>$(i).addEventListener('change',()=>{renderScenes();if(!msgs.length)renderMsgs()}));

// ---------- shell ----------
let tt;function toast(t){const el=$('toast');el.textContent=t;el.classList.remove('hide');clearTimeout(tt);tt=setTimeout(()=>el.classList.add('hide'),1800)}
function renderAll(){
  $('due').textContent=dueCards().length;$('due').classList.toggle('hide',!dueCards().length);
  renderClips();if(view==='slang')renderSlang();if(view==='review')renderReview();
}
function setLang(l,keepCues){
  lang=l;document.documentElement.dataset.lang=l;try{localStorage.setItem('sabi:lang',l)}catch(e){}
  document.querySelectorAll('.langs button').forEach(b=>b.classList.toggle('on',b.dataset.l===l));
  document.documentElement.lang=l==='ceb'?'ceb':l;
  if(!keepCues){cues=sampleCues();cur=-1;renderCues();showCue(0,false);msgs=[];gen=gen;$('explain').innerHTML='<h3>Breakdown</h3><p class="mut">Pick a line and press Break it down. Claude gives the natural meaning, the literal one, each word, the grammar, any slang and how rude or polite it sounds.</p>'}
  revealed=false;renderFind();renderScenes();renderMsgs();renderAll();
}
document.querySelector('.langs').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.l!==lang)setLang(b.dataset.l)});
function route(){
  const h=location.hash.slice(1);view=['watch','slang','review','tutor'].includes(h)?h:'watch';
  ['watch','slang','review','tutor'].forEach(v=>$('v-'+v).classList.toggle('hide',v!==view));
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===view));
  renderAll();
}
addEventListener('hashchange',route);

loadLocal();
setLang(lang,false);
route();
if(!cfg.key)setTimeout(()=>toast('Tip: add your Anthropic API key in Settings to unlock Claude'),800);
