'use strict';
/* ===================== TIỆN ÍCH ===================== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sample=(a,n)=>shuffle(a).slice(0,n);
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
const app=$('#app');
let TM=[];const later=(f,ms)=>{const id=setTimeout(f,ms);TM.push(id);return id},every=(f,ms)=>{const id=setInterval(f,ms);TM.push(id);return id};
function clearTimers(){TM.forEach(id=>{clearTimeout(id);clearInterval(id)});TM=[]}

/* ===================== LƯU TRỮ ===================== */
const KEY='hanadola_zh_kids_v1';
let DB=null;try{DB=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!DB||!DB.profiles)DB={profiles:{},last:null,set:{}};
const SET=Object.assign({sound:true,music:false,rate:1,showPy:true,showVn:true,showVi:true},DB.set||{});DB.set=SET;
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
let P=null;
const AVATARS=['🐼','🐰','🐱','🐶','🦊','🐻','🐨','🐯','🦄','🐸','🐵','🐧','🐹','🦁'];
function newProfile(name,av){return{name,av,stars:0,total:0,stk:[],prog:{},learned:{},words:{},favs:{},games:0,writes:0,speaks:0,dialogs:0,gift:0,badges:[],unlock:false,gl:0,created:Date.now()}}

/* ===================== ÂM THANH ===================== */
/* Câu khen tiếng Việt (giữ đúng định dạng JSON: tools/export_texts.js đọc khối này để tạo MP3) */
const VIP={
 "ok":["Giỏi quá!","Tuyệt vời!","Con làm đúng rồi!","Đúng rồi, hay lắm!","Xuất sắc luôn!","Con giỏi quá đi!"],
 "bad":["Cố lên nào, thử lại nhé!","Chưa đúng rồi, con thử lại nhé!","Không sao đâu, cố lên con nhé!"],
 "win":["Hoan hô! Con làm tốt lắm!","Tuyệt vời! Con giỏi quá!","Con hoàn thành rồi, giỏi quá!"],
 "gift":["Chúc mừng con nhận được quà!","Oa! Con có quà mới rồi!"],
 "badge":["Chúc mừng con nhận được huy hiệu mới!"]
};
let AC=null,SFXG=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();SFXG=AC.createGain();SFXG.gain.value=.9;SFXG.connect(AC.destination)}catch(e){return null}}if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function tone(f,d,type='sine',vol=.2,when=0,f2){if(!SET.sound)return;const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;const t=c.currentTime+when;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(SFXG);o.start(t);o.stop(t+d+.05)}
let NOISE=null;
function noise(d,when,{type='bandpass',f=1000,f2,q=1,vol=.2}={}){if(!SET.sound)return;const c=ac();if(!c)return;
  if(!NOISE){const n=c.sampleRate*2;NOISE=c.createBuffer(1,n,c.sampleRate);const a=NOISE.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1}
  const s=c.createBufferSource();s.buffer=NOISE;const fl=c.createBiquadFilter();fl.type=type;fl.Q.value=q;const t=c.currentTime+when;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl).connect(g).connect(SFXG);s.start(t,Math.random());s.stop(t+d+.05)}
/* chuông: âm cơ bản + bồi âm kiểu đàn glockenspiel */
function bell(f,when=0,vol=.15,d=.9){tone(f,d,'sine',vol,when);tone(f*2.76,d*.45,'sine',vol*.35,when);tone(f*5.4,d*.2,'sine',vol*.12,when)}
/* kèn đồng: 2 dao động răng cưa lệch nhẹ qua bộ lọc */
function brass(f,when,d,vol=.09){if(!SET.sound)return;const c=ac();if(!c)return;const t=c.currentTime+when,fl=c.createBiquadFilter(),g=c.createGain();fl.type='lowpass';fl.Q.value=2;fl.frequency.setValueAtTime(600,t);fl.frequency.linearRampToValueAtTime(2600,t+.06);fl.frequency.linearRampToValueAtTime(1500,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.setValueAtTime(vol*.85,t+d-.06);g.gain.linearRampToValueAtTime(0,t+d);fl.connect(g).connect(SFXG);
  [-6,6].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+d+.05)})}
const SFX={
 ok(){bell(1047,0,.16,.7);bell(1319,.08,.15,.7);bell(1568,.16,.15,1);tone(3136,.25,'sine',.03,.26)},
 bad(){if(!SET.sound)return;const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();  // "boing" nhẹ nhàng
  o.type='sine';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(150,t+.45);l.frequency.value=16;lg.gain.setValueAtTime(30,t);lg.gain.linearRampToValueAtTime(4,t+.45);l.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(g).connect(SFXG);o.start(t);l.start(t);o.stop(t+.55);l.stop(t+.55)},
 click(){tone(1100,.05,'sine',.08,0,650);tone(2200,.02,'triangle',.02)},
 pop(){noise(.07,0,{type:'highpass',f:1800,vol:.35});tone(520,.1,'sine',.25,0,1700);bell(2093,.06,.05,.25)},
 flip(){noise(.16,0,{f:700,f2:3200,q:1.5,vol:.18});tone(500,.06,'triangle',.05,.1,800)},
 coin(){tone(988,.08,'square',.06);tone(1319,.4,'square',.06,.08);bell(2637,.08,.04,.4)},
 star(){[1568,2093,2637,3136].forEach((f,i)=>bell(f,i*.06,.06,.4))},
 gift(){tone(330,.55,'triangle',.1,0,1320);for(let i=0;i<9;i++)bell(1568+Math.random()*1600,.3+i*.07,.05,.4);[523,659,784,1047].forEach(f=>bell(f,.85,.09,1.2))},
 clap(n=12){for(let k=0;k<n;k++)for(let l=0;l<3;l++)noise(.09,k*.1+Math.random()*.05+l*.017,{f:900+Math.random()*1600,q:1.1,vol:.45})},
 cheer(){if(!SET.sound)return;const c=ac();if(!c)return;const t0=c.currentTime;   // tiếng reo "yay" của cả lớp
  for(let k=0;k<7;k++){const t=t0+Math.random()*.15,f=230+Math.random()*220,d=1+Math.random()*.5,o=c.createOscillator(),v=c.createOscillator(),vg=c.createGain(),g=c.createGain();
   o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.3,t+.25);o.frequency.linearRampToValueAtTime(f*1.15,t+d);v.frequency.value=5+Math.random()*2;vg.gain.value=f*.03;v.connect(vg).connect(o.frequency);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.025,t+.08);g.gain.linearRampToValueAtTime(.018,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);
   [[850,5],[1250,6]].forEach(([ff,q])=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=ff+Math.random()*100;bp.Q.value=q;o.connect(bp).connect(g)});g.connect(SFXG);o.start(t);v.start(t);o.stop(t+d+.05);v.stop(t+d+.05)}
  noise(1.4,.05,{f:1100,q:.7,vol:.05})},
 win(){[[523,0,.12],[523,.14,.12],[523,.28,.12],[784,.42,.38]].forEach(([f,w,d])=>brass(f,w,d));[523,659,784,1047].forEach(f=>brass(f,.86,.9,.06));
  [1568,2093,2637].forEach((f,i)=>bell(f,.86+i*.08,.06,.8));setTimeout(()=>SFX.clap(16),700);setTimeout(()=>SFX.cheer(),800)}
};

/* ---------- Nhạc nền (tạo bằng Web Audio, không cần tải file) ---------- */
const MUSIC={timer:null,g:null,next:0,step:0,duck:false};
const MEL=[72,0,76,0,79,76,0,74, 74,0,71,0,74,79,0,0, 72,0,76,0,81,79,76,0, 77,0,76,74,72,0,74,0];
const BASS=[48,43,45,41],MVOL=.05;
const mtof=m=>440*Math.pow(2,(m-69)/12);
function mnote(f,t,d,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(MUSIC.g);o.start(t);o.stop(t+d+.05)}
function musicTick(){const sp=60/108/2;if(MUSIC.next<AC.currentTime)MUSIC.next=AC.currentTime+.05;
  while(MUSIC.next<AC.currentTime+.4){const s=MUSIC.step%32,t=MUSIC.next,m=MEL[s],b=BASS[s>>3];
  if(m){mnote(mtof(m),t,.45,'triangle',.5);mnote(mtof(m+12),t,.18,'sine',.12)}
  if(s%4===0)mnote(mtof(b),t,.5,'sine',.55);
  if(s%8===2||s%8===6)[0,4,7].forEach(x=>mnote(mtof(b+24+x),t,.25,'sine',.08));
  MUSIC.next+=sp;MUSIC.step++}}
function musicLevel(){return MUSIC.duck?0.0001:MVOL}
function musicStart(){if(MUSIC.timer||!SET.music||document.hidden)return;const c=ac();if(!c)return;
  MUSIC.g=c.createGain();MUSIC.g.gain.setValueAtTime(.0001,c.currentTime);MUSIC.g.gain.exponentialRampToValueAtTime(musicLevel(),c.currentTime+1.2);MUSIC.g.connect(c.destination);
  MUSIC.next=c.currentTime+.1;MUSIC.step=0;MUSIC.timer=setInterval(musicTick,100)}
function musicStop(){if(!MUSIC.timer)return;clearInterval(MUSIC.timer);MUSIC.timer=null;const g=MUSIC.g;try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setTargetAtTime(.0001,AC.currentTime,.15);setTimeout(()=>g.disconnect(),900)}catch(e){}}
function musicDuck(on){MUSIC.duck=on;if(MUSIC.timer&&MUSIC.g){const t=AC.currentTime;MUSIC.g.gain.cancelScheduledValues(t);MUSIC.g.gain.setTargetAtTime(musicLevel(),t,on?.05:.4)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicStop();else if(AC)musicStart()});

/* ===================== ĐỌC & NGHE GIỌNG NÓI ===================== */
/* Ưu tiên file MP3 (audio/index.json); không có mới dùng giọng đọc của máy (speechSynthesis). */
let AIDX=null,AUDIO_OK=null;
fetch('/audio/index.json').then(r=>r.ok?r.json():Promise.reject()).then(j=>{AIDX=j;AUDIO_OK=true}).catch(()=>{AUDIO_OK=false});
const VO=new Audio();VO.preload='auto';
let sayTok=0,zhVoice=null,viVoice=null;
const HAS_TTS='speechSynthesis' in window;
/* vai trong hội thoại -> giọng MP3: trẻ con / đàn ông / còn lại (phụ nữ) = giọng mặc định */
function roleOf(e){return /👦|👧|🧒/.test(e)?'child':/👨|🤵|👮|🧑‍🌾|🧑‍⚕️/.test(e)?'man':''}
function audioUrl(text,o){if(!AIDX)return null;const k=String(text).trim();
  if(o.lang==='vi'){const h=AIDX.vi&&AIDX.vi[k];return h?`/audio/vi/${h}.mp3`:null}
  const h=(o.role&&AIDX[o.role]&&AIDX[o.role][k])||(AIDX.zh&&AIDX.zh[k]);return h?`/audio/zh/${h}.mp3`:null}
function pickVoice(){if(!HAS_TTS)return;const vs=speechSynthesis.getVoices();
  zhVoice=zhVoice&&vs.includes(zhVoice)?zhVoice:vs.find(v=>/zh[-_]CN/i.test(v.lang)&&/xiaoxiao|natural|google/i.test(v.name))||vs.find(v=>/zh[-_]CN/i.test(v.lang))||vs.find(v=>/^zh/i.test(v.lang))||null;
  viVoice=vs.find(v=>/^vi/i.test(v.lang))||null}
if(HAS_TTS){pickVoice();if(speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',pickVoice);else speechSynthesis.onvoiceschanged=pickVoice}
function waitVoices(){return new Promise(res=>{if(speechSynthesis.getVoices().length){pickVoice();return res()}
  let t;const f=()=>{clearTimeout(t);pickVoice();res()};t=setTimeout(f,1500);if(speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',f,{once:true})})}
function stopVoice(){sayTok++;try{VO.pause()}catch(e){}try{HAS_TTS&&speechSynthesis.cancel()}catch(e){}musicDuck(false)}
function say(text,o={}){
  stopVoice();const tok=sayTok;text=String(text||'');
  let done=false,wd=null;const fin=()=>{if(done||tok!==sayTok)return;done=true;clearTimeout(wd);musicDuck(false);o.onend&&o.onend()};
  const watch=ms=>{clearTimeout(wd);wd=setTimeout(fin,ms)};
  if(o.lang==='vi'&&!SET.sound)return fin();
  musicDuck(true);
  const url=audioUrl(text,o);
  if(!url)return tts(text,o,fin,watch,tok);
  const rate=Math.min(2,Math.max(.5,(o.slow?.7:1)*(SET.rate||1)));
  let fell=false;const fallback=()=>{if(fell||done||tok!==sayTok)return;fell=true;tts(text,o,fin,watch,tok)};
  VO.onended=fin;VO.onerror=fallback;
  VO.onloadedmetadata=()=>{if(tok===sayTok&&isFinite(VO.duration))watch(VO.duration/rate*1000+1500)};
  VO.src=url;VO.defaultPlaybackRate=rate;VO.playbackRate=rate;
  if('preservesPitch' in VO)VO.preservesPitch=true;if('webkitPreservesPitch' in VO)VO.webkitPreservesPitch=true;if('mozPreservesPitch' in VO)VO.mozPreservesPitch=true;
  watch(15000);
  const p=VO.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name==='AbortError')return;fallback()});
}
function tts(text,o,fin,watch,tok){
  if(!HAS_TTS)return fin();
  const vi=o.lang==='vi';
  waitVoices().then(()=>{if(tok!==sayTok)return;
    try{speechSynthesis.cancel()}catch(e){}
    const u=new SpeechSynthesisUtterance(text.replace(/[“”"「」…]/g,''));window.__utt=u;   // giữ tham chiếu: tránh lỗi Chrome mất sự kiện onend
    u.lang=vi?'vi-VN':'zh-CN';const v=vi?viVoice:zhVoice;if(v)u.voice=v;
    const r=(o.slow?.55:.85)*(SET.rate||1);u.rate=r;u.pitch=o.pitch||1.1;u.onend=fin;u.onerror=fin;
    // Chrome: speak() ngay sau cancel() đôi khi bị nuốt, hoặc kẹt ở trạng thái "paused"
    setTimeout(()=>{if(tok!==sayTok)return;try{speechSynthesis.resume()}catch(e){}speechSynthesis.speak(u)},80);
    // Chrome máy tính: câu dài >15 giây bị ngắt -> pause/resume định kỳ
    if(!/Android/i.test(navigator.userAgent)){const ka=setInterval(()=>{if(tok!==sayTok||!speechSynthesis.speaking){clearInterval(ka);return}speechSynthesis.pause();speechSynthesis.resume()},9000)}
    watch(Math.max(3000,text.length*700/r)+2500);
  });
}
/* Câu khen / động viên tiếng Việt: kind = ok | bad | win | gift | badge */
function cheer(kind,next){if(!SET.sound||!VIP[kind]){next&&next();return}say(pick(VIP[kind]),{lang:'vi',onend:next})}

/* Mở khóa âm thanh ở lần chạm đầu (iPhone/Android chặn phát tiếng khi bé chưa chạm vào trang) */
let unlocked=false;
function silentWav(){const n=800,b=new Uint8Array(44+n*2),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  let s='';b.forEach(x=>s+=String.fromCharCode(x));return 'data:audio/wav;base64,'+btoa(s)}
function unlockAudio(){
  const c=ac();if(c){try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0)}catch(e){}}
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  musicStart();
  if(unlocked)return;
  if(VO.paused){const t=sayTok;VO.src=silentWav();const p=VO.play();if(p&&p.then)p.then(()=>{unlocked=true;if(t===sayTok)VO.pause()}).catch(()=>{})}
  if(HAS_TTS&&/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)&&!speechSynthesis.speaking){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}
}
['touchend','pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,unlockAudio,{capture:true,passive:true}));
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let REC=null;
const DIG={'0':'零','1':'一','2':'二','3':'三','4':'四','5':'五','6':'六','7':'七','8':'八','9':'九','10':'十'};
const clean=s=>String(s).replace(/10/g,'十').replace(/\d/g,d=>DIG[d]).replace(/[^一-鿿]/g,'');
function sim(a,b){if(!a||!b)return 0;const m=a.length,n=b.length,d=Array.from({length:m+1},()=>new Array(n+1).fill(0));for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=a[i-1]===b[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);return d[m][n]/Math.max(m,n)}
function listen(target,cb){
  if(!SR){cb(null);return}
  try{REC&&REC.abort()}catch(e){}
  const r=new SR();REC=r;r.lang='zh-CN';r.maxAlternatives=5;r.interimResults=false;r.continuous=false;let done=false;
  r.onresult=e=>{done=true;const alts=[...e.results[0]].map(a=>a.transcript);const t=clean(target);let best=0,heard=alts[0]||'';alts.forEach(a=>{const s=sim(clean(a),t);if(s>best){best=s;heard=a}});cb({score:best,heard})};
  r.onerror=e=>{if(!done){done=true;cb({error:e.error})}};
  r.onend=()=>{if(!done){done=true;cb({score:0,heard:''})}};
  try{r.start()}catch(e){done=true;cb({error:'start'})}
}
function stopAll(){clearTimers();stopVoice();try{REC&&REC.abort()}catch(e){}}

/* ===================== HIỂN THỊ CHỮ ===================== */
function ruby(hz,py){
  if(!SET.showPy)return `<span class="hzp">${esc(hz)}</span>`;
  return lineParts(hz,py).map(x=>x.c?`<ruby>${x.c}<rt>${markSyl(x.s,x.t)}</rt></ruby>`:`<span class="pu">${x.p}</span>`).join('');
}
function block(o,cls=''){
  return `<div class="blk ${cls}"><div class="hz">${ruby(o.hz,o.py)}</div>${SET.showVn?`<div class="vn" title="Cách đọc theo kiểu tiếng Việt">🗣️ ${esc(vnText(o.hz,o.py))}</div>`:''}${SET.showVi?`<div class="vi">🇻🇳 ${esc(o.vi)}</div>`:''}</div>`;
}
function hzpy(w){return `<span class="ohz">${w.hz}</span><span class="opy">${pyText(w.hz,w.py)}</span>`}
const hd=(t,sub='')=>`<div class="hd"><button class="back" data-act="back" aria-label="Quay lại">⬅</button><div><h2>${t}</h2>${sub?`<p class="hsub">${sub}</p>`:''}</div></div>`;
function toggles(){return `<div class="toggles"><label><input type="checkbox" data-tg="showPy" ${SET.showPy?'checked':''}> Phiên âm pinyin</label><label><input type="checkbox" data-tg="showVn" ${SET.showVn?'checked':''}> Cách đọc tiếng Việt</label><label><input type="checkbox" data-tg="showVi" ${SET.showVi?'checked':''}> Nghĩa tiếng Việt</label></div>`}

/* ===================== THƯỞNG ===================== */
const PRAISE=[['太棒了！','Tuyệt vời quá!'],['真棒！','Giỏi quá đi!'],['你真聪明！','Con thông minh quá!'],['好极了！','Hay lắm luôn!'],['非常好！','Rất rất tốt!']];
function toast(msg,ms=2600){const t=document.createElement('div');t.className='toast';t.innerHTML=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),ms)}
function confetti(n=40){const box=document.createElement('div');box.className='cfbox';const em=['🎉','⭐','🌟','🎊','💖','🍬','🎈','✨','🧧','🌸'];
  for(let i=0;i<n;i++){const s=document.createElement('span');s.textContent=pick(em);s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()*.7+'s';s.style.fontSize=(18+Math.random()*24)+'px';s.style.animationDuration=(1.8+Math.random()*1.6)+'s';box.appendChild(s)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),4200)}
function praise(msg){const p=pick(PRAISE);SFX.star();SFX.clap(10);confetti(28);toast(`👏 <b>${p[1]}</b>${msg?'<br>'+msg:''}`);setTimeout(()=>cheer('ok',()=>say(p[0],{pitch:1.35})),450)}
function showReward(n,msg,btns=[],plus){
  SFX.win();confetti(70);const p=pick(PRAISE);later(()=>cheer('win',()=>later(()=>say(p[0],{pitch:1.35}),200)),1500);
  const v=Math.max(1,Math.min(3,n));const o=document.createElement('div');o.className='modal';
  o.innerHTML=`<div class="rw pop"><div class="rw-stars">${[0,1,2].map(i=>`<span class="${i<v?'':'dim'}" style="animation-delay:${i*.25}s">⭐</span>`).join('')}</div><h2>${p[1]}</h2><p class="rw-hz">${p[0]}</p><p class="rw-msg">${msg}</p><div class="rw-plus">+${plus??n} ⭐</div><div class="row">${btns.length?btns.map((b,i)=>`<button class="btn ${i?'alt':''}" data-b="${i}">${b[0]}</button>`).join(''):'<button class="btn" data-b="x">Tiếp tục 👍</button>'}</div></div>`;
  document.body.appendChild(o);$$('[data-b]',o).forEach(b=>b.onclick=()=>{SFX.click();o.remove();const f=btns[+b.dataset.b];f&&f[1]()});
}
const STICKERS=[['🐼',10],['🐰',10],['🐱',10],['🐶',10],['🦄',20],['🐲',25],['🦋',10],['🐬',15],['🦖',20],['🐙',15],['🦁',15],['🐧',10],['🍭',10],['🍩',10],['🍓',10],['🧁',15],['🍉',10],['🍦',10],['🌈',20],['⭐',10],['🌙',15],['🌸',10],['🌻',10],['🍀',15],['🎈',10],['🎀',10],['🧸',15],['🪁',15],['🚀',25],['🚂',20],['🛸',30],['🏰',30],['👑',40],['💎',40],['🏆',50],['🎠',30],['🧧',20],['🏮',20],['🐉',50],['🎆',30]];
const BADGES=[
 ['first','🌟','Bài học đầu tiên',p=>Object.keys(p.prog).length>=1],
 ['l5','📚','Xong 5 bài học',p=>Object.keys(p.prog).length>=5],
 ['l12','🎓','Xong 12 bài học',p=>Object.keys(p.prog).length>=12],
 ['all','👑','Xong tất cả bài học',p=>Object.keys(p.prog).length>=TOPICS.length],
 ['s50','⭐','50 ngôi sao',p=>p.total>=50],['s200','🌟','200 ngôi sao',p=>p.total>=200],['s1000','🚀','1000 ngôi sao',p=>p.total>=1000],
 ['w50','🖼️','Học 50 từ',p=>Object.keys(p.words).length>=50],['w200','🧠','Học 200 từ',p=>Object.keys(p.words).length>=200],
 ['c30','💬','Thuộc 30 câu',p=>Object.keys(p.learned).length>=30],['c300','🗣️','Thuộc 300 câu',p=>Object.keys(p.learned).length>=300],
 ['g10','🎮','Chơi 10 lượt game',p=>p.games>=10],['g50','🕹️','Chơi 50 lượt game',p=>p.games>=50],
 ['wr10','✍️','Viết 10 chữ',p=>p.writes>=10],['wr50','🖌️','Viết 50 chữ',p=>p.writes>=50],
 ['sp20','🎤','Nói đúng 20 lần',p=>p.speaks>=20],['d5','🎭','Diễn 5 hội thoại',p=>p.dialogs>=5],
 ['stk10','🎁','Sưu tập 10 sticker',p=>p.stk.length>=10]];
function addStars(n){
  if(!P||!n)return;P.stars+=n;P.total+=n;setTimeout(()=>SFX.coin(),250);
  const s=$('#starN');if(s){s.textContent=P.stars;s.parentNode.classList.remove('bump');void s.offsetWidth;s.parentNode.classList.add('bump')}
  while(P.total>=(P.gift+1)*50){P.gift++;const left=STICKERS.filter(x=>!P.stk.includes(x[0]));if(left.length){const g=pick(left)[0];P.stk.push(g);setTimeout(()=>{toast(`🎁 <b>Quà bất ngờ!</b><br>Con nhận được sticker <span style="font-size:40px">${g}</span>`,3500);SFX.gift();setTimeout(()=>cheer('gift'),900)},4200)}}
  checkBadges();save();
}
function checkBadges(){BADGES.forEach(b=>{if(!P.badges.includes(b[0])&&b[3](P)){P.badges.push(b[0]);setTimeout(()=>{toast(`🏅 <b>Huy hiệu mới!</b><br><span style="font-size:36px">${b[1]}</span> ${b[2]}`,3500);SFX.star();SFX.coin()},2200)}})}
function markWord(w){if(P&&!P.words[w.hz]){P.words[w.hz]=1;checkBadges();save()}}

/* ===================== ĐIỀU HƯỚNG ===================== */
let STACK=[];
function go(name,arg,push=true){stopAll();$$('.modal').forEach(m=>m.remove());if(!P&&name!=='login')name='login';if(push)STACK.push([name,arg]);window.scrollTo(0,0);SCREENS[name](arg);topbar()}
function back(){STACK.pop();const p=STACK.pop()||['home'];go(p[0],p[1])}
function topbar(){const t=$('#top');if(!P){t.classList.add('hide');return}t.classList.remove('hide');
  t.innerHTML=`<button class="tb-me" data-go="home"><span class="av">${P.av}</span><b>${esc(P.name)}</b></button><div class="tb-r"><button class="tb-star" data-go="rewards" title="Phần thưởng">⭐ <b id="starN">${P.stars}</b></button><button class="ib" data-act="set" title="Cài đặt">⚙️</button><button class="ib" data-act="snd" title="Hiệu ứng âm thanh">${SET.sound?'🔊':'🔇'}</button><button class="ib ${SET.music?'':'off'}" data-act="music" title="Nhạc nền">🎵</button><button class="ib" data-go="home" title="Trang chủ">🏠</button><button class="ib" data-act="out" title="Đổi bé khác">👋</button></div>`}

document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){SFX.click();go(g.dataset.go,g.dataset.arg);return}
  const a=e.target.closest('[data-act]');
  if(a){const k=a.dataset.act;
    if(k==='back'){SFX.click();back()}
    else if(k==='snd'){SET.sound=!SET.sound;save();topbar();SFX.click()}
    else if(k==='music'){SET.music=!SET.music;save();SET.music?musicStart():musicStop();topbar();toast(SET.music?'🎵 Đã bật nhạc nền':'🎵 Đã tắt nhạc nền',1400)}
    else if(k==='out'){P=null;DB.last=null;save();STACK=[];go('login')}
    else if(k==='set'){settings()}
    else if(k==='locked'){SFX.bad();toast('🔒 Con hãy học xong bài trước để mở bài này nhé!')}
    return}
  const s=e.target.closest('[data-say]');if(s){e.stopPropagation();say(s.dataset.say,{slow:!!s.dataset.slow,role:s.dataset.vr||''});s.classList.add('pulse');setTimeout(()=>s.classList.remove('pulse'),600)}
});
document.addEventListener('change',e=>{const t=e.target.closest('[data-tg]');if(t){SET[t.dataset.tg]=t.checked;save();const cur=STACK[STACK.length-1];if(cur)go(cur[0],cur[1],false)}});

function settings(){
  const o=document.createElement('div');o.className='modal';
  const voices=HAS_TTS?speechSynthesis.getVoices().filter(v=>/^zh/i.test(v.lang)):[];
  o.innerHTML=`<div class="rw set"><h2>⚙️ Cài đặt</h2>
  <label class="srow">🐢 Tốc độ đọc <input type="range" min="0.6" max="1.3" step="0.1" value="${SET.rate}" id="rt"> <b id="rtv">${SET.rate}x</b></label>
  <div class="srow">🎧 Giọng đọc chuẩn (file MP3): ${AUDIO_OK?'<span class="okc">Sẵn sàng ✅</span>':AUDIO_OK===false?'<span class="warn">Chưa tải được – đang dùng giọng của máy</span>':'Đang tải…'}</div>
  <label class="srow">🎵 Nhạc nền <input type="checkbox" id="msc" ${SET.music?'checked':''}></label>
  <div class="srow">🔈 Giọng dự phòng của máy: ${voices.length?`<select id="vc">${voices.map(v=>`<option ${zhVoice&&zhVoice.name===v.name?'selected':''}>${esc(v.name)}</option>`).join('')}</select>`:'<span class="warn">Máy chưa có giọng tiếng Trung</span>'}</div>
  ${voices.length||AUDIO_OK?'':`<div class="note">💡 Cách thêm giọng đọc: <b>Windows</b>: Cài đặt → Thời gian & ngôn ngữ → Ngôn ngữ → Thêm “中文(中华人民共和国)”. <b>iPhone/iPad</b>: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung. <b>Android</b>: dùng Chrome, cài “Dịch vụ lời nói của Google”. Dùng Chrome hoặc Edge là tốt nhất.</div>`}
  <div class="srow">🎤 Nhận giọng nói: ${SR?'<span class="okc">Có hỗ trợ ✅</span>':'<span class="warn">Trình duyệt này chưa hỗ trợ (dùng Chrome/Edge)</span>'}</div>
  ${toggles()}
  <div class="row"><button class="btn alt" data-say="你好！我们一起学中文吧！">🔊 Thử giọng</button><button class="btn" id="cls">Xong 👍</button></div></div>`;
  document.body.appendChild(o);
  $('#rt',o).oninput=e=>{SET.rate=+e.target.value;$('#rtv',o).textContent=SET.rate+'x';save()};
  const vc=$('#vc',o);if(vc)vc.onchange=()=>{zhVoice=voices.find(v=>v.name===vc.value)||zhVoice};
  $('#msc',o).onchange=e=>{SET.music=e.target.checked;save();SET.music?musicStart():musicStop();topbar()};
  $('#cls',o).onclick=()=>o.remove();
}

/* ===================== MÀN HÌNH ===================== */
const SCREENS={};
SCREENS.login=function(){
  P=null;topbar();const profs=Object.values(DB.profiles);
  app.innerHTML=`<div class="login"><div class="hero"><div class="panda bob">🐼</div><h1>Bé Học Tiếng Trung</h1><p class="sub">学中文 · Vừa học vừa chơi · Nghe – Nói – Đọc – Viết</p></div>
  ${profs.length?`<div class="card"><h3>👋 Chào mừng trở lại! Chọn tên của con:</h3><div class="profiles">${profs.map(p=>`<div class="prof-w"><button class="prof" data-n="${esc(p.name)}"><span class="av">${p.av}</span><b>${esc(p.name)}</b><small>⭐ ${p.stars} · 📚 ${Object.keys(p.prog).length} bài</small></button><button class="pdel" data-d="${esc(p.name)}" title="Xóa">✖</button></div>`).join('')}</div></div>`:''}
  <div class="card newp"><h3>✨ ${profs.length?'Thêm bé mới':'Con tên là gì nhỉ?'}</h3><input id="nm" maxlength="20" placeholder="Nhập tên của bé…" autocomplete="off"><p class="lbl">Chọn bạn đồng hành:</p><div class="avs">${AVATARS.map((a,i)=>`<button class="avb ${i?'':'sel'}" data-a="${a}">${a}</button>`).join('')}</div><button class="btn big" id="gobtn">Bắt đầu học 🚀</button></div></div>`;
  let av=AVATARS[0];
  $$('.avb').forEach(b=>b.onclick=()=>{$$('.avb').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');av=b.dataset.a;SFX.click()});
  $$('.prof').forEach(b=>b.onclick=()=>login(b.dataset.n));
  $$('.pdel').forEach(b=>b.onclick=()=>{if(confirm(`Xóa hồ sơ của "${b.dataset.d}"? Tiến độ học sẽ mất.`)){delete DB.profiles[b.dataset.d];save();SCREENS.login()}});
  const start=()=>{const n=$('#nm').value.trim();if(!n){$('#nm').classList.add('shake');setTimeout(()=>$('#nm').classList.remove('shake'),500);toast('Con nhập tên trước nhé! ✏️');return}
    if(!DB.profiles[n])DB.profiles[n]=newProfile(n,av);login(n)};
  $('#gobtn').onclick=start;$('#nm').onkeydown=e=>{if(e.key==='Enter')start()};
};
function login(n){P=DB.profiles[n];const d=newProfile(n,P.av);for(const k in d)if(P[k]===undefined)P[k]=d[k];DB.last=n;save();ac();SFX.win();STACK=[];go('home');setTimeout(()=>say(/[一-鿿]/.test(n)?'你好，'+n+'！欢迎回来！':'你好！欢迎回来！',{pitch:1.3}),500)}

const HOME=[['path','🗺️','Hành trình học','Bài học theo cấp độ','#ff8f00'],['pinyin','🔤','Phiên âm & Thanh điệu','Nền tảng phát âm','#0288d1'],['vocab','🖼️','Từ vựng hình ảnh','244 từ có hình','#43a047'],['library','💬','5000 câu giao tiếp','Phiên âm + cách đọc','#d81b60'],['dialogs','🎭','Hội thoại tình huống','Nghe & đóng vai','#8e24aa'],['write','✍️','Tập viết chữ Hán','Thứ tự nét chuẩn','#00897b'],['games','🎮','Trò chơi','12 trò vui nhộn','#f4511e'],['rewards','🏆','Phần thưởng','Sticker & huy hiệu','#e53935']];
SCREENS.home=function(){
  const done=Object.keys(P.prog).length,learned=Object.keys(P.learned).length,words=Object.keys(P.words).length;
  const next=TOPICS.find(t=>!P.prog[t.id]);
  app.innerHTML=`<div class="welcome"><div class="wl-av bob">${P.av}</div><div><h2>你好, ${esc(P.name)}! 👋</h2><p>Hôm nay con muốn học gì nào?</p></div></div>
  <div class="stats"><div><b>${done}/${TOPICS.length}</b><span>bài học</span></div><div><b>${words}</b><span>từ đã học</span></div><div><b>${learned}</b><span>câu đã thuộc</span></div><div><b>${P.stk.length}</b><span>sticker</span></div></div>
  ${next?`<button class="cont" data-go="lesson" data-arg="${next.id}">▶️ Học tiếp: <b>${next.e} ${next.n}</b> <span>Cấp ${next.lv}</span></button>`:''}
  ${zhVoice||AUDIO_OK!==false||!HAS_TTS?'':`<div class="note warnbox">🔈 Máy chưa có giọng đọc tiếng Trung nên có thể không nghe được. Bấm ⚙️ để xem cách cài thêm.</div>`}
  <div class="grid">${HOME.map(h=>`<button class="tile" data-go="${h[0]}" style="--c:${h[4]}"><span class="te">${h[1]}</span><b>${h[2]}</b><small>${h[3]}</small></button>`).join('')}</div>`;
};

/* ---------- Hành trình ---------- */
SCREENS.path=function(){
  let h=hd('🗺️ Hành trình học','Mỗi bài có 5 bước: Nghe – Nói – Đọc – Viết – Kiểm tra');
  LEVELS.forEach(L=>{const ts=TOPICS.filter(t=>t.lv===L.id);
    h+=`<div class="lvl" style="--c:${L.c}"><h3>${L.n} <small>${L.sub}</small></h3><div class="path">${ts.map(t=>{const i=TOPICS.indexOf(t),st=P.prog[t.id]||0,open=P.unlock||i===0||(P.prog[TOPICS[i-1].id]||0)>0||st>0;
      return `<button class="node ${open?'':'lock'} ${st?'done':''}" ${open?`data-go="lesson" data-arg="${t.id}"`:'data-act="locked"'}><span class="ne">${open?t.e:'🔒'}</span><span class="nn">${t.n}</span><span class="ns">${'⭐'.repeat(st)}${'<i>☆</i>'.repeat(3-st)}</span></button>`}).join('')}</div></div>`});
  h+=`<label class="unl"><input type="checkbox" id="unl" ${P.unlock?'checked':''}> 🔓 Mở khóa tất cả bài (dành cho bố mẹ)</label>`;
  app.innerHTML=h;$('#unl').onchange=e=>{P.unlock=e.target.checked;save();SCREENS.path()};
};

/* ---------- Bài học ---------- */
let LS=null;
const STEPS=[['👂','Nghe & học từ'],['🗣️','Luyện nói'],['📖','Đọc câu'],['✍️','Tập viết'],['🏁','Kiểm tra']];
SCREENS.lesson=function(id){const t=TOPIC[id];if(!LS||LS.t!==t)LS={t,step:0,i:0,done:{},spoke:{}};renderLesson()};
function renderLesson(){
  stopAll();const t=LS.t;
  app.innerHTML=hd(`${t.e} ${t.n}`,`Cấp ${t.lv} · ${t.words.length} từ · ${t.sents.length} câu`)+`<div class="steps">${STEPS.map((s,i)=>`<button class="stp ${i===LS.step?'on':''} ${LS.done[i]?'ok':''}" data-st="${i}"><span class="se">${LS.done[i]?'✅':s[0]}</span><span>${s[1]}</span></button>`).join('')}</div><div id="stage"></div>`;
  $$('.stp').forEach(b=>b.onclick=()=>{SFX.click();LS.step=+b.dataset.st;LS.i=0;renderLesson()});
  [stLearn,stSpeak,stRead,stWrite,stQuiz][LS.step]($('#stage'),t);
}
function nextStep(){LS.done[LS.step]=1;if(LS.step<4){LS.step++;LS.i=0;renderLesson();window.scrollTo(0,0)}}
function nextBtn(label='Bước tiếp theo ➡️'){return `<div class="row center"><button class="btn big" id="nextS">${label}</button></div>`}
function stLearn(st,t){
  const w=t.words[LS.i];markWord(w);
  st.innerHTML=`<div class="flash pop"><div class="fe bob">${w.e}</div>${block(w,'xl')}<div class="row center"><button class="btn" data-say="${w.hz}">🔊 Nghe</button><button class="btn alt" data-say="${w.hz}" data-slow="1">🐢 Nghe chậm</button></div>
  <div class="dots">${t.words.map((_,i)=>`<i class="${i<=LS.i?'on':''}"></i>`).join('')}</div>
  <div class="row center"><button class="btn ghost" id="pv" ${LS.i?'':'disabled'}>◀ Trước</button><span class="cnt">${LS.i+1}/${t.words.length}</span><button class="btn ${LS.i<t.words.length-1?'ghost':'ok'}" id="nx">${LS.i<t.words.length-1?'Tiếp ▶':'Xong rồi ✅'}</button></div></div>`;
  later(()=>say(w.hz),300);
  $('#pv').onclick=()=>{LS.i--;stLearn(st,t)};
  $('#nx').onclick=()=>{if(LS.i<t.words.length-1){SFX.click();LS.i++;stLearn(st,t)}else{addStars(1);praise('Con đã học xong từ mới! +1 ⭐');nextStep()}};
}
function micBox(target,onScore){
  const id='m'+rnd(1e9);
  return {html:`<button class="btn mic" id="${id}">🎤 Con nói</button><div class="res" id="${id}r"></div>`,bind(){const b=$('#'+id);if(!b)return;b.onclick=()=>{b.disabled=true;doSpeak(target,$('#'+id+'r'),sc=>{b.disabled=false;onScore&&onScore(sc)})}}};
}
function doSpeak(target,el,cb){
  if(!SR){el.innerHTML=`<div class="note">Trình duyệt chưa nghe được giọng nói (hãy mở bằng Chrome/Edge và cho phép micro). Con hãy nói to theo mẫu rồi bấm:</div><button class="btn ok sm">✅ Con đã nói xong</button>`;
    $('button',el).onclick=()=>{el.innerHTML='👏 Giỏi lắm!';SFX.ok();cb&&cb(.75)};return}
  stopVoice();el.innerHTML='<span class="listening">🎙️ Đang nghe… con nói đi!</span>';
  listen(target,r=>{
    if(!r||r.error){el.innerHTML=`<span class="badt">😅 ${r&&r.error==='not-allowed'?'Con cần cho phép dùng micro nhé':r&&r.error==='network'?'Cần có mạng Internet để nhận giọng nói':'Chưa nghe rõ, con thử lại nhé'}</span>`;SFX.bad();cb&&cb(null);return}
    const sc=r.score,n=sc>=.8?3:sc>=.5?2:1;
    el.innerHTML=`<span class="stars">${'⭐'.repeat(n)}</span> <b>${n===3?'Tuyệt vời!':n===2?'Khá lắm! Thử lại cho hay hơn nhé':'Cố lên! Nghe mẫu rồi nói lại nhé'}</b><small>Máy nghe được: “${esc(r.heard||'…')}”</small>`;
    if(n>=2){SFX.ok();if(n===3){SFX.clap(8);confetti(15);later(()=>cheer('ok'),500)}P.speaks++;save()}else{SFX.bad();later(()=>cheer('bad'),500)}cb&&cb(sc)});
}
function stSpeak(st,t){
  const items=[...t.words,...t.sents.slice(0,5)];
  st.innerHTML=`<div class="tip">🗣️ Bấm <b>🔊</b> để nghe mẫu, rồi bấm <b>🎤 Con nói</b> và đọc to. Mỗi lần nói hay được thưởng ⭐!</div><div class="list">${items.map((o,i)=>`<div class="item spk">${o.e?`<span class="ie">${o.e}</span>`:''}${block(o)}<div class="act"><button class="btn sm" data-say="${o.hz}">🔊</button><button class="btn sm alt" data-say="${o.hz}" data-slow="1">🐢</button><span id="mk${i}"></span></div></div>`).join('')}</div>${nextBtn()}`;
  items.forEach((o,i)=>{const m=micBox(o.hz,sc=>{if(sc>=.6&&!LS.spoke[o.hz]){LS.spoke[o.hz]=1;addStars(1)}});$('#mk'+i).innerHTML=m.html;m.bind()});
  $('#nextS').onclick=nextStep;
}
function sentCard(s,extra=''){
  const fav=P.favs[s.k],lr=P.learned[s.k];
  return `<div class="item sc ${lr?'learned':''}" data-k="${s.k}"><span class="num">#${s.k+1}</span>${block(s)}<div class="act"><button class="btn sm" data-say="${esc(s.hz)}">🔊</button><button class="btn sm alt" data-say="${esc(s.hz)}" data-slow="1">🐢</button><span class="mslot"></span><button class="btn sm ghost fav ${fav?'on':''}" title="Yêu thích">${fav?'❤️':'🤍'}</button><button class="btn sm ghost lrn ${lr?'on':''}" title="Đánh dấu đã thuộc">${lr?'✅ Đã thuộc':'☑️ Thuộc'}</button></div>${extra}</div>`;
}
function bindSentCards(root){
  $$('.sc',root).forEach(c=>{const s=ALL[+c.dataset.k];
    const m=micBox(s.hz,sc=>{if(sc>=.6){if(!P.learned[s.k]){P.learned[s.k]=1;addStars(1);c.classList.add('learned');const b=$('.lrn',c);b.classList.add('on');b.textContent='✅ Đã thuộc'}save()}});
    $('.mslot',c).innerHTML=m.html;m.bind();
    $('.fav',c).onclick=e=>{const b=e.currentTarget;P.favs[s.k]=!P.favs[s.k];if(!P.favs[s.k])delete P.favs[s.k];b.textContent=P.favs[s.k]?'❤️':'🤍';SFX.click();save()};
    $('.lrn',c).onclick=e=>{const b=e.currentTarget;if(P.learned[s.k]){delete P.learned[s.k];b.textContent='☑️ Thuộc';c.classList.remove('learned')}else{P.learned[s.k]=1;b.textContent='✅ Đã thuộc';c.classList.add('learned');SFX.ok();checkBadges()}save()};
  });
}
function playSeq(cards,i=0,opt={}){
  if(i>=cards.length){opt.done&&opt.done();return}
  cards.forEach(c=>c.el.classList.remove('playing'));const c=cards[i];c.el.classList.add('playing');c.el.scrollIntoView({behavior:'smooth',block:'center'});
  say(c.hz,{pitch:c.pitch,role:c.role,onend:()=>{later(()=>{c.el.classList.remove('playing');playSeq(cards,i+1,opt)},600)}});
}
function stRead(st,t){
  st.innerHTML=`<div class="tip">📖 Đọc to từng câu. Bấm <b>▶️ Nghe cả bài</b> để nghe liên tục.</div>${toggles()}<div class="row center"><button class="btn" id="pall">▶️ Nghe cả bài</button><button class="btn ghost" id="pstop">⏹ Dừng</button></div><div class="list">${t.sents.map(s=>sentCard(s)).join('')}</div>${nextBtn()}`;
  bindSentCards(st);
  $('#pall').onclick=()=>playSeq($$('.sc',st).map(el=>({el,hz:ALL[+el.dataset.k].hz})));
  $('#pstop').onclick=()=>stopAll();
  $('#nextS').onclick=()=>{addStars(1);nextStep()};
}
function topicChars(t){const s=[];t.words.forEach(w=>[...w.hz].forEach(c=>{if(!s.includes(c))s.push(c)}));return s.slice(0,12)}
function stWrite(st,t){st.innerHTML=`<div class="tip">✍️ Xem cách viết từng nét, rồi con tự viết theo bằng ngón tay hoặc chuột.</div><div id="wrbox"></div>${nextBtn('Đi kiểm tra 🏁')}`;writerUI($('#wrbox',st),topicChars(t));$('#nextS').onclick=nextStep}
function stQuiz(st,t){
  const pool=t.words.length>=4?t.words:ALLW;const others=ALLW;
  const qs=shuffle([...sample(t.words,3).map(w=>qListen(w,pool)),...sample(t.words,2).map(w=>qMeaning(w,pool)),...sample(t.words,2).map(w=>qPick(w,pool)),...sample(t.sents,1).map(s=>qSent(s,t.sents.length>=4?t.sents:ALL))]);
  runQuiz(st,qs,(sc,tot)=>{
    const stars=sc>=tot-1?3:sc>=Math.ceil(tot*.6)?2:1,prev=P.prog[t.id]||0;if(stars>prev)P.prog[t.id]=stars;
    const bonus=prev?0:5;addStars(stars+bonus);LS.done[4]=1;
    const i=TOPICS.indexOf(t),nx=TOPICS[i+1];
    showReward(stars,`Con trả lời đúng <b>${sc}/${tot}</b> câu!${bonus?'<br>🎁 Thưởng hoàn thành bài mới: +5 ⭐':''}`,[[nx?`Bài tiếp: ${nx.e} ${nx.n} ➡️`:'🗺️ Về hành trình',()=>nx?(LS=null,go('lesson',nx.id)):go('path')],['🔁 Làm lại',()=>renderLesson()]],stars+bonus);
  });
}

/* ---------- Câu hỏi trắc nghiệm ---------- */
function distract(item,pool,n,key='hz',need){
  const seen=new Set([item[key],item.vi,need?item[need]:null]);const out=[];
  for(const x of shuffle(pool)){if(out.length>=n)break;if(seen.has(x[key])||seen.has(x.vi)||(need&&(!x[need]||seen.has(x[need]))))continue;seen.add(x[key]);seen.add(x.vi);if(need)seen.add(x[need]);out.push(x)}
  if(out.length<n&&pool!==ALLW&&pool!==ALL)return distract(item,pool[0]&&pool[0].e?ALLW:ALL,n,key,need);
  return out;
}
function qListen(w,pool){return{prompt:'👂 Nghe và chọn hình đúng',say:w.hz,cls:'emo',opts:[{h:w.e,ok:1},...distract(w,pool,3,'hz','e').map(x=>({h:x.e}))],after:w.hz}}
function qMeaning(w,pool){return{prompt:`<div class="qhz">${ruby(w.hz,w.py)}</div><p>Từ này nghĩa là gì?</p>`,say:w.hz,opts:[{h:(w.e||'')+' '+w.vi,ok:1},...distract(w,pool,3).map(x=>({h:(x.e||'')+' '+x.vi}))]}}
function qPick(w,pool){return{prompt:`<div class="qemo">${w.e}</div><p>“<b>${w.vi}</b>” tiếng Trung là?</p>`,cls:'hzo',after:w.hz,opts:[{h:hzpy(w),ok:1},...distract(w,pool,3).map(x=>({h:hzpy(x)}))]}}
function qSent(s,pool){return{prompt:`<div class="qhz s">${ruby(s.hz,s.py)}</div><p>Câu này nghĩa là gì?</p>`,say:s.hz,opts:[{h:s.vi,ok:1},...distract(s,pool,3).map(x=>({h:x.vi}))]}}
function runQuiz(el,qs,onDone){
  let i=0,score=0;
  function show(){
    if(i>=qs.length){onDone(score,qs.length);return}
    const q=qs[i],op=q.keep?q.opts:shuffle(q.opts);
    el.innerHTML=`<div class="quiz pop"><div class="qbar"><div style="width:${i/qs.length*100}%"></div></div><div class="qn">Câu ${i+1}/${qs.length} · Đúng: ${score} ⭐</div><div class="qp">${q.prompt}</div>${q.say?`<button class="btn sm" data-say="${esc(q.say)}">🔊 Nghe lại</button>`:''}<div class="opts ${q.cls||''}">${op.map((o,k)=>`<button class="opt" data-k="${k}">${o.h}</button>`).join('')}</div></div>`;
    if(q.say)later(()=>say(q.say),350);
    $$('.opt',el).forEach(b=>b.onclick=()=>{
      const o=op[+b.dataset.k];$$('.opt',el).forEach(x=>x.disabled=true);
      if(o.ok){b.classList.add('right');score++;SFX.ok()}else{b.classList.add('wrong');SFX.bad();$$('.opt',el)[op.findIndex(x=>x.ok)].classList.add('right')}
      let moved=false;const nx=()=>{if(moved)return;moved=true;later(()=>{i++;show()},o.ok?350:700)};
      later(()=>cheer(o.ok?'ok':'bad',()=>q.after?later(()=>say(q.after,{onend:nx}),150):nx()),350);
      later(nx,9000);
    });
  }
  show();
}

/* ---------- Phiên âm ---------- */
SCREENS.pinyin=function(){
  const tones=[['妈','ma1','mẹ','Thanh 1 · ngang, cao và kéo dài','M 5 5 L 95 5','ā'],['麻','ma2','tê / cây gai','Thanh 2 · đi lên, giống dấu sắc','M 5 45 L 95 5','á'],['马','ma3','con ngựa','Thanh 3 · xuống thấp rồi lên, giống dấu hỏi','M 5 25 Q 50 70 95 10','ǎ'],['骂','ma4','mắng','Thanh 4 · rơi mạnh, dứt khoát (ghi bằng dấu huyền)','M 5 5 L 95 50','à']];
  const ini=W2('b 爸 ba4|p 爬 pa2|m 妈 ma1|f 飞 fei1|d 大 da4|t 他 ta1|n 你 ni3|l 来 lai2|g 哥 ge1|k 看 kan4|h 好 hao3|j 家 jia1|q 七 qi1|x 小 xiao3|zh 中 zhong1|ch 吃 chi1|sh 是 shi4|r 人 ren2|z 在 zai4|c 菜 cai4|s 四 si4|y 鱼 yu2|w 我 wo3');
  const fin=W2('a 八 ba1|o 波 bo1|e 饿 e4|i 一 yi1|u 五 wu3|ü 女 nv3|ai 爱 ai4|ei 黑 hei1|ao 猫 mao1|ou 狗 gou3|an 看 kan4|en 门 men2|ang 糖 tang2|eng 灯 deng1|ong 红 hong2|er 二 er4|ia 家 jia1|ie 谢 xie4|iao 小 xiao3|iu 六 liu4|ian 天 tian1|in 心 xin1|iang 想 xiang3|ing 星 xing1|ua 花 hua1|uo 国 guo2|uai 快 kuai4|ui 水 shui3|uan 船 chuan2|un 春 chun1|uang 黄 huang2|üe 学 xue2|üan 远 yuan3|ün 云 yun2');
  const cell=x=>`<button class="pc" data-say="${x[1]}"><b>${x[0]}</b><span class="pch">${x[1]}</span><small>${pyText(x[1],x[2])}</small><i>${vnText(x[1],x[2])}</i></button>`;
  app.innerHTML=hd('🔤 Phiên âm & Thanh điệu','Bấm vào ô để nghe')+`
  <div class="card"><h3>🎵 4 thanh điệu – cùng chữ “ma” mà nghĩa khác nhau!</h3><div class="tones">${tones.map((t,i)=>`<button class="tc t${i+1}" data-say="${t[0]}"><svg viewBox="0 0 100 55"><path d="${t[4]}" /></svg><b>${t[5]}</b><span class="tch">${t[0]}</span><small>${t[2]}</small><p>${t[3]}</p></button>`).join('')}</div>
  <p class="note">💡 Mẹo: Thanh nhẹ (không dấu) đọc ngắn và nhẹ, ví dụ 妈妈 māma. Hai thanh 3 đứng liền nhau thì chữ đầu đọc thành thanh 2: 你好 nǐ hǎo → đọc “ní hảo”.</p></div>
  <div class="card"><h3>🗣️ “Cách đọc tiếng Việt” là gì?</h3><p>Dòng màu cam 🗣️ dưới mỗi câu ghi gần đúng cách đọc bằng chữ Việt để con dễ đọc theo. Dấu tiếng Việt thay cho thanh điệu: <b>thanh 1 → không dấu</b>, <b>thanh 2 → dấu sắc</b>, <b>thanh 3 → dấu hỏi</b>, <b>thanh 4 → dấu huyền</b>. Đây chỉ là cách đọc <b>gần đúng</b>, con hãy luôn nghe 🔊 giọng chuẩn và nhìn pinyin để phát âm chính xác nhé!</p></div>
  <div class="card"><h3>🅱️ Thanh mẫu (phụ âm đầu)</h3><div class="pgrid">${ini.map(cell).join('')}</div></div>
  <div class="card"><h3>🅰️ Vận mẫu (vần)</h3><div class="pgrid">${fin.map(cell).join('')}</div></div>
  <div class="row center"><button class="btn big" data-go="game" data-arg="tone">🎵 Chơi game Đoán thanh điệu</button></div>`;
};
function W2(s){return s.split('|').map(x=>x.split(' '))}

/* ---------- Từ vựng ---------- */
let VT='all';
SCREENS.vocab=function(){
  const ws=VT==='all'?ALLW:TOPIC[VT].words;
  app.innerHTML=hd('🖼️ Từ vựng hình ảnh',`${ws.length} từ · Bấm vào thẻ để nghe`)+`<div class="chips"><button class="chip ${VT==='all'?'on':''}" data-t="all">🌈 Tất cả</button>${TOPICS.map(t=>`<button class="chip ${VT===t.id?'on':''}" data-t="${t.id}">${t.e} ${t.n}</button>`).join('')}</div>
  <div class="row center"><button class="btn" id="vall">▶️ Nghe lần lượt</button><button class="btn ghost" id="vstop">⏹ Dừng</button></div>
  <div class="vgrid">${ws.map((w,i)=>`<button class="vt ${P.words[w.hz]?'seen':''}" data-i="${i}"><span class="ve">${w.e}</span><span class="vh">${ruby(w.hz,w.py)}</span>${SET.showVn?`<span class="vv">${vnText(w.hz,w.py)}</span>`:''}<span class="vm">${w.vi}</span></button>`).join('')}</div>`;
  $$('.chip').forEach(c=>c.onclick=()=>{VT=c.dataset.t;SFX.click();SCREENS.vocab()});
  $$('.vt').forEach(b=>b.onclick=()=>{const w=ws[+b.dataset.i];say(w.hz);markWord(w);b.classList.add('seen','pulse');setTimeout(()=>b.classList.remove('pulse'),600)});
  $('#vall').onclick=()=>playSeq($$('.vt').map(el=>({el,hz:ws[+el.dataset.i].hz})));
  $('#vstop').onclick=()=>stopAll();
};

/* ---------- Kho 5000 câu ---------- */
let LIB={cat:'all',q:'',page:0};
function catName(c){return TOPIC[c]?`${TOPIC[c].e} ${TOPIC[c].n}`:c==='dlg'?'🎭 Câu trong hội thoại':GCATS[c]||c}
SCREENS.library=function(){
  const cats=[...TOPICS.map(t=>t.id),'dlg',...Object.keys(GCATS)];
  app.innerHTML=hd('💬 Kho 5000 câu giao tiếp',`Con đã thuộc <b>${Object.keys(P.learned).length}</b>/5000 câu`)+`
  <div class="libtop"><input id="lq" placeholder="🔍 Tìm câu: tiếng Việt, chữ Hán hoặc pinyin…" value="${esc(LIB.q)}"><select id="lc"><option value="all">📚 Tất cả 5000 câu</option><option value="fav">❤️ Câu yêu thích</option><option value="learned">✅ Câu đã thuộc</option><option value="todo">☑️ Câu chưa thuộc</option><optgroup label="Câu chọn lọc theo chủ đề">${cats.filter(c=>TOPIC[c]||c==='dlg').map(c=>`<option value="${c}">${catName(c)}</option>`).join('')}</optgroup><optgroup label="Câu luyện theo mẫu ngữ pháp">${Object.keys(GCATS).map(c=>`<option value="${c}">${GCATS[c]}</option>`).join('')}</optgroup></select></div>
  ${toggles()}<div class="row center"><button class="btn" id="lall">▶️ Nghe cả trang</button><button class="btn ghost" id="lstop">⏹ Dừng</button><button class="btn alt" id="lrand">🎲 Câu ngẫu nhiên</button></div>
  <div id="linfo" class="linfo"></div><div id="llist" class="list"></div><div id="lpg" class="pager"></div>`;
  $('#lc').value=LIB.cat;
  let tmr;$('#lq').oninput=e=>{clearTimeout(tmr);tmr=setTimeout(()=>{LIB.q=e.target.value;LIB.page=0;renderLib()},250)};
  $('#lc').onchange=e=>{LIB.cat=e.target.value;LIB.page=0;renderLib()};
  $('#lall').onclick=()=>playSeq($$('#llist .sc').map(el=>({el,hz:ALL[+el.dataset.k].hz})));
  $('#lstop').onclick=()=>stopAll();
  $('#lrand').onclick=()=>{const s=pick(ALL);LIB={cat:'all',q:'',page:Math.floor(s.k/20)};SCREENS.library();later(()=>{const el=$(`.sc[data-k="${s.k}"]`);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('playing');say(s.hz)}},300)};
  renderLib();
};
function libItems(){
  let a=ALL;const c=LIB.cat;
  if(c==='fav')a=a.filter(s=>P.favs[s.k]);else if(c==='learned')a=a.filter(s=>P.learned[s.k]);else if(c==='todo')a=a.filter(s=>!P.learned[s.k]);else if(c!=='all')a=a.filter(s=>s.cat===c);
  if(LIB.q.trim()){const q=norm(LIB.q.trim());a=a.filter(s=>{if(!s._s)s._s=norm(s.hz+' '+s.vi+' '+pyPlain(s.py)+' '+pyPlain(s.py).replace(/ /g,''));return s._s.includes(q)})}
  return a;
}
function renderLib(){
  const a=libItems(),per=20,pages=Math.max(1,Math.ceil(a.length/per));if(LIB.page>=pages)LIB.page=pages-1;
  const cur=a.slice(LIB.page*per,LIB.page*per+per);
  $('#linfo').innerHTML=`Tìm thấy <b>${a.length}</b> câu · Trang ${LIB.page+1}/${pages}`;
  $('#llist').innerHTML=cur.length?cur.map(s=>sentCard(s,`<div class="tag">${catName(s.cat)}</div>`)).join(''):'<div class="empty">🔍 Không có câu nào. Con thử tìm từ khác nhé!</div>';
  bindSentCards($('#llist'));
  const pg=$('#lpg');pg.innerHTML=`<button class="btn ghost" ${LIB.page?'':'disabled'} data-p="${LIB.page-1}">◀</button><select id="pgs">${Array.from({length:pages},(_,i)=>`<option value="${i}" ${i===LIB.page?'selected':''}>Trang ${i+1}</option>`).join('')}</select><button class="btn ghost" ${LIB.page<pages-1?'':'disabled'} data-p="${LIB.page+1}">▶</button>`;
  $$('[data-p]',pg).forEach(b=>b.onclick=()=>{LIB.page=+b.dataset.p;renderLib();$('#linfo').scrollIntoView({behavior:'smooth'})});
  $('#pgs').onchange=e=>{LIB.page=+e.target.value;renderLib()};
}

/* ---------- Hội thoại ---------- */
SCREENS.dialogs=function(){
  app.innerHTML=hd('🎭 Hội thoại tình huống','Nghe cả bài, rồi chọn một vai để con diễn cùng máy!')+`<div class="grid dl">${DIALOGS.map(d=>`<button class="tile dtile" data-go="dialog" data-arg="${d.id}" style="--c:${LEVELS[d.lv-1].c}"><span class="te">${d.e}</span><b>${d.n}</b><small>Cấp ${d.lv} · ${d.lines.length} câu · ${Object.values(d.sp).map(s=>s[1]).join(' ')}</small></button>`).join('')}</div>`;
};
SCREENS.dialog=function(id){
  const d=DIALOGS.find(x=>x.id===id),keys=Object.keys(d.sp);
  app.innerHTML=hd(`${d.e} ${d.n}`,`Cấp ${d.lv}`)+toggles()+`<div class="row center"><button class="btn" id="dall">▶️ Nghe cả bài</button><button class="btn ghost" id="dstop">⏹ Dừng</button></div>
  <div class="card roles"><b>🎭 Đóng vai:</b> con muốn làm ai? ${keys.map(k=>`<button class="btn alt sm" data-role="${k}">${d.sp[k][1]} ${d.sp[k][0]}</button>`).join('')}</div>
  <div class="chat">${d.lines.map((l,i)=>{const sp=d.sp[l.sp],side=keys.indexOf(l.sp)%2?'r':'l';return `<div class="bub ${side}" data-i="${i}"><div class="who"><span>${sp[1]}</span>${sp[0]}</div><div class="bc">${block(l)}<div class="act"><button class="btn sm" data-say="${esc(l.hz)}" data-vr="${roleOf(sp[1])}">🔊</button><button class="btn sm alt" data-say="${esc(l.hz)}" data-vr="${roleOf(sp[1])}" data-slow="1">🐢</button></div><div class="turn"></div></div></div>`}).join('')}</div>`;
  const bubs=$$('.bub');
  $('#dall').onclick=()=>playSeq(d.lines.map((l,i)=>({el:bubs[i],hz:l.hz,pitch:d.sp[l.sp][2],role:roleOf(d.sp[l.sp][1])})),0,{done:()=>{}});
  $('#dstop').onclick=()=>{stopAll();bubs.forEach(b=>b.classList.remove('playing'))};
  $$('[data-role]').forEach(b=>b.onclick=()=>roleplay(d,b.dataset.role,bubs));
};
function roleplay(d,role,bubs){
  stopAll();toast(`🎭 Con đóng vai <b>${d.sp[role][0]}</b> ${d.sp[role][1]}. Đến lượt con thì nói nhé!`);
  let i=0;
  const step=()=>{
    bubs.forEach(b=>{b.classList.remove('playing','myturn');$('.turn',b).innerHTML=''});
    if(i>=d.lines.length){P.dialogs++;addStars(3);showReward(3,`Con đã diễn xong hội thoại “${d.n}”!`,[['🔁 Diễn lại',()=>roleplay(d,role,bubs)],['🎭 Bài khác',()=>go('dialogs')]]);return}
    const l=d.lines[i],b=bubs[i];b.scrollIntoView({behavior:'smooth',block:'center'});
    if(l.sp!==role){b.classList.add('playing');say(l.hz,{pitch:d.sp[l.sp][2],role:roleOf(d.sp[l.sp][1]),onend:()=>later(()=>{i++;step()},500)})}
    else{b.classList.add('myturn');const m=micBox(l.hz,sc=>{if(sc!==null&&sc>=.4)later(()=>{i++;step()},1200)});
      $('.turn',b).innerHTML=`<div class="yt">⭐ Đến lượt con nói!</div><div class="act">${m.html}<button class="btn sm ok" id="skipT">Xong ➡️</button></div>`;m.bind();
      $('#skipT').onclick=()=>{i++;step()}}
  };
  step();
}

/* ---------- Tập viết ---------- */
let WT=TOPICS[0].id;
SCREENS.write=function(){
  app.innerHTML=hd('✍️ Tập viết chữ Hán','Chọn chủ đề rồi chọn chữ muốn viết')+`<div class="chips">${TOPICS.map(t=>`<button class="chip ${WT===t.id?'on':''}" data-t="${t.id}">${t.e} ${t.n}</button>`).join('')}</div><div class="row center"><input id="cch" maxlength="1" placeholder="Nhập 1 chữ Hán" class="cch"><button class="btn sm" id="cgo">Viết chữ này</button></div><div id="wrbox"></div>`;
  $$('.chip').forEach(c=>c.onclick=()=>{WT=c.dataset.t;SCREENS.write()});
  writerUI($('#wrbox'),topicChars(TOPIC[WT]));
  $('#cgo').onclick=()=>{const c=$('#cch').value.trim();if(/[一-鿿]/.test(c))writerUI($('#wrbox'),[c]);else toast('Con nhập một chữ Hán nhé!')};
};
function writerUI(el,chars){
  el.innerHTML=`<div class="wr"><div class="chars">${chars.map(c=>`<button class="ch" data-c="${c}">${c}</button>`).join('')}</div><div class="wr-main"><div class="hwbox"><div id="hw" class="hw"></div></div><div class="wr-info" id="wrinfo"></div><div class="row center"><button class="btn" id="wanim">▶️ Xem cách viết</button><button class="btn ok" id="wquiz">✍️ Con tự viết</button><button class="btn alt" id="wsay">🔊</button></div><div id="wmsg" class="wmsg"></div></div></div>`;
  let writer=null,cur;
  function load(c){
    cur=c;$$('.ch',el).forEach(b=>b.classList.toggle('on',b.dataset.c===c));
    const info=CHARMAP[c];$('#wrinfo',el).innerHTML=info?`<b class="wpy">${markSyl(info.s,info.t)}</b> <span class="vn">🗣️ ${vnSyl(info.s,info.t)||''}</span> · có trong từ: <b>${info.w.hz}</b> ${info.w.e} (${info.w.vi})`:'';
    const box=$('#hw',el);box.innerHTML='';$('#wmsg',el).innerHTML='';writer=null;
    if(window.HanziWriter){
      writer=HanziWriter.create(box,c,{width:260,height:260,padding:14,showOutline:true,strokeColor:'#e91e63',radicalColor:'#ff9800',outlineColor:'#d7ccc8',drawingColor:'#3949ab',drawingWidth:22,strokeAnimationSpeed:1,delayBetweenStrokes:250,highlightColor:'#ffeb3b',
        onLoadCharDataError:()=>{writer=null;fallback(box,c)}});
      later(()=>{try{writer&&writer.animateCharacter()}catch(e){}},400);
    }else fallback(box,c);
    say(c);
  }
  function fallback(box,c){
    box.innerHTML=`<canvas width="260" height="260" class="cv"></canvas>`;const cv=$('canvas',box),x=cv.getContext('2d');
    const bg=()=>{x.clearRect(0,0,260,260);x.fillStyle='rgba(233,30,99,.15)';x.font='210px KaiTi,STKaiti,"Noto Serif SC",serif';x.textAlign='center';x.textBaseline='middle';x.fillText(c,130,140)};bg();
    let dn=false;const pos=e=>{const r=cv.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return[(t.clientX-r.left)*260/r.width,(t.clientY-r.top)*260/r.height]};
    const sd=e=>{dn=true;const[a,b]=pos(e);x.beginPath();x.moveTo(a,b);e.preventDefault()},mv=e=>{if(!dn)return;const[a,b]=pos(e);x.lineTo(a,b);x.strokeStyle='#3949ab';x.lineWidth=14;x.lineCap='round';x.lineJoin='round';x.stroke();e.preventDefault()},up=()=>dn=false;
    cv.onmousedown=sd;cv.onmousemove=mv;cv.onmouseup=up;cv.onmouseleave=up;cv.ontouchstart=sd;cv.ontouchmove=mv;cv.ontouchend=up;
    $('#wmsg',el).innerHTML=`<div class="note">📶 Không tải được hướng dẫn nét (cần Internet). Con tô theo chữ mờ nhé! <button class="btn sm ghost" id="wclr">🧽 Xóa</button></div>`;$('#wclr',el).onclick=bg;
  }
  $$('.ch',el).forEach(b=>b.onclick=()=>{SFX.click();load(b.dataset.c)});
  $('#wanim',el).onclick=()=>{if(writer){writer.cancelQuiz&&writer.cancelQuiz();writer.showCharacter();writer.animateCharacter()}else toast('Đang ở chế độ tô chữ mờ ✏️')};
  $('#wsay',el).onclick=()=>say(cur);
  $('#wquiz',el).onclick=()=>{
    if(!writer){P.writes++;addStars(1);praise('Con tô chữ đẹp quá!');return}
    writer.hideCharacter();$('#wmsg',el).innerHTML='<span class="listening">✍️ Con viết từng nét theo đúng thứ tự nhé…</span>';
    writer.quiz({showHintAfterMisses:2,onMistake:()=>SFX.bad(),onCorrectStroke:()=>SFX.click(),
      onComplete:s=>{const m=s.totalMistakes,n=m<=1?3:m<=4?2:1;P.writes++;addStars(n);$('#wmsg',el).innerHTML=`<span class="stars">${'⭐'.repeat(n)}</span> <b>${n===3?'Viết đẹp tuyệt!':n===2?'Giỏi lắm!':'Cố lên, viết lại nhé!'}</b> (sai ${m} lần) +${n}⭐`;praise();say(cur)}});
  };
  load(chars[0]);
}

/* ===================== TRÒ CHƠI ===================== */
const GAMES=[
 ['listen','🎧','Nghe & chọn hình','Nghe từ, chạm vào hình đúng','#29b6f6',gListen],
 ['balloon','🎈','Bắn bóng bay','Bóng nào có chữ đúng thì bắn!','#ec407a',gBalloon],
 ['memory','🃏','Lật thẻ trí nhớ','Ghép hình với chữ Hán','#7e57c2',gMemory],
 ['whack','🐹','Đập chuột chữ','Đập trúng chú chuột có chữ đúng','#8d6e63',gWhack],
 ['tone','🎵','Đoán thanh điệu','Nghe rồi đoán thanh 1-2-3-4','#26a69a',gTone],
 ['scramble','🧩','Xếp câu','Sắp xếp thẻ thành câu đúng','#ffa726',gScramble],
 ['fill','📝','Điền từ còn thiếu','Chọn từ đúng điền vào câu','#66bb6a',gFill],
 ['read','📖','Đọc hiểu','Đọc chữ Hán, chọn nghĩa','#5c6bc0',gRead],
 ['tf','⚡','Đúng hay Sai?','Thử thách tốc độ 45 giây','#ef5350',gTF],
 ['math','🧮','Toán tiếng Trung','Tính nhẩm bằng tiếng Trung','#ab47bc',gMath],
 ['pymatch','🔗','Nối pinyin','Nối chữ Hán với phiên âm','#00acc1',gPyMatch],
 ['speak','🎤','Thử tài phát âm','Nói to, máy chấm điểm','#ff7043',gSpeak]];
function gamePool(){let p=P.gl?ALLW.filter(w=>w.lv===P.gl):ALLW;return p.length>=8?p:ALLW}
SCREENS.games=function(){
  app.innerHTML=hd('🎮 Trò chơi','Chơi càng nhiều, sao càng nhiều ⭐')+`<div class="chips center"><span class="lbl">Từ vựng:</span>${['Tất cả',...LEVELS.map(l=>l.n)].map((n,i)=>`<button class="chip ${P.gl===i?'on':''}" data-l="${i}">${n}</button>`).join('')}</div><div class="grid">${GAMES.map(g=>`<button class="tile" data-go="game" data-arg="${g[0]}" style="--c:${g[4]}"><span class="te">${g[1]}</span><b>${g[2]}</b><small>${g[3]}</small></button>`).join('')}</div>`;
  $$('[data-l]').forEach(c=>c.onclick=()=>{P.gl=+c.dataset.l;save();SCREENS.games()});
};
let GCUR=null;
SCREENS.game=function(id){const g=GAMES.find(x=>x[0]===id);GCUR=id;app.innerHTML=hd(`${g[1]} ${g[2]}`,g[3])+`<div id="gst" class="gst"></div>`;g[5]($('#gst'))};
function endGame(stars,msg){clearTimers();P.games++;addStars(stars);const id=GCUR;showReward(stars,msg,[['🔁 Chơi lại',()=>go('game',id,false)],['🎮 Trò khác',()=>go('games')]])}
const starsFor=(s,t)=>s>=t-1?3:s>=Math.ceil(t*.6)?2:1;
const BCOL=['#ff5c8a','#ffb300','#4fc3f7','#81c784','#ba68c8','#ff8a65','#4db6ac'];
function emoPool(){const seen=new Set();return gamePool().filter(w=>w.t!=='think').filter(w=>{if(seen.has(w.e))return false;seen.add(w.e);return true})}

function gListen(st){const p=emoPool();runQuiz(st,sample(p,8).map(w=>qListen(w,p)),(s,t)=>endGame(starsFor(s,t),`Con nghe đúng <b>${s}/${t}</b> từ!`))}
function gRead(st){const p=gamePool();const ss=ALL.slice(0,CURATED_COUNT).filter(s=>s.cat!=='dlg'&&(!P.gl||s.lv===P.gl));
  const qs=shuffle([...sample(p,3).map(w=>qMeaning(w,p)),...sample(p,2).map(w=>qPick(w,p)),...sample(ss,3).map(s=>qSent(s,ss))]);runQuiz(st,qs,(s,t)=>endGame(starsFor(s,t),`Con đọc hiểu đúng <b>${s}/${t}</b> câu!`))}
function gMemory(st){
  const ws=sample(emoPool(),6),cards=shuffle(ws.flatMap((w,i)=>[{i,h:`<span class="me">${w.e}</span>`},{i,h:`<span class="mh">${w.hz}</span><span class="mp">${pyText(w.hz,w.py)}</span>`}]));let open=[],found=0,moves=0,lock=false;
  st.innerHTML=`<div class="ginfo">Lật 2 thẻ khớp nhau (hình ↔ chữ) · Lượt: <b id="mv">0</b> · Cặp: <b id="mf">0</b>/6</div><div class="mem">${cards.map((c,k)=>`<button class="mc" data-k="${k}"><div class="mi"><div class="mf">🐼</div><div class="mb">${c.h}</div></div></button>`).join('')}</div>`;
  $$('.mc',st).forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('flip'))return;b.classList.add('flip');SFX.flip();const c=cards[+b.dataset.k];if(c.h.includes('mh'))say(ws[c.i].hz);open.push([b,c]);
    if(open.length===2){moves++;$('#mv',st).textContent=moves;const[a,bb]=open;
      if(a[1].i===bb[1].i){found++;$('#mf',st).textContent=found;SFX.ok();later(()=>say(ws[c.i].hz),300);a[0].classList.add('got');bb[0].classList.add('got');open=[];if(found===6)later(()=>endGame(moves<=9?3:moves<=14?2:1,`Con tìm đủ 6 cặp sau <b>${moves}</b> lượt!`),1100)}
      else{lock=true;later(()=>{SFX.flip();a[0].classList.remove('flip');bb[0].classList.remove('flip');open=[];lock=false},1000)}}});
}
function gBalloon(st){
  const ws=sample(emoPool(),6);let target,score=0,lives=3;const goal=10;
  st.innerHTML=`<div class="ginfo"><span id="bt" class="target"></span><button class="btn sm" id="br">🔊</button><span>🎯 <b id="bs">0</b>/${goal}</span><span id="bl">❤️❤️❤️</span></div><div class="sky" id="sky"><div class="cloud c1">☁️</div><div class="cloud c2">☁️</div></div>`;
  const sky=$('#sky',st);
  const nt=()=>{target=pick(ws.filter(w=>w!==target));$('#bt',st).innerHTML=`Bắn bóng: <span class="te2">${target.e}</span> <b>${target.vi}</b>`;say(target.hz)};
  $('#br',st).onclick=()=>say(target.hz);
  function spawn(){const w=Math.random()<.45?target:pick(ws);const b=document.createElement('button');b.className='balloon';b.style.left=(4+Math.random()*78)+'%';b.style.setProperty('--b',pick(BCOL));b.style.animationDuration=(6.5+Math.random()*3)+'s';b.innerHTML=`<span>${w.hz}</span>`;
    b.onclick=()=>{if(b.dataset.x)return;b.dataset.x=1;
      if(w.hz===target.hz){score++;SFX.pop();b.classList.add('popped');$('#bs',st).textContent=score;setTimeout(()=>b.remove(),300);if(score>=goal)return endGame(lives===3?3:lives===2?2:1,'Con đã bắn trúng 10 quả bóng!');nt()}
      else{SFX.bad();b.classList.add('wrongb');lives--;$('#bl',st).textContent='❤️'.repeat(lives)+'🤍'.repeat(3-lives);setTimeout(()=>b.remove(),500);if(lives<=0)return endGame(score>=6?2:1,`Con được <b>${score}</b> điểm. Chơi lại nhé!`)}};
    b.addEventListener('animationend',()=>b.remove());sky.appendChild(b)}
  nt();spawn();every(spawn,1150);
}
function gWhack(st){
  const ws=sample(emoPool(),6);let target,score=0,time=40;const cur=new Array(9).fill(null);
  st.innerHTML=`<div class="ginfo"><span id="wt" class="target"></span><button class="btn sm" id="wrp">🔊</button><span>⭐ <b id="wsc">0</b></span><span>⏱️ <b id="wtm">40</b>s</span></div><div class="holes">${Array.from({length:9},(_,i)=>`<div class="hole"><button class="mole" data-i="${i}"></button></div>`).join('')}</div>`;
  const moles=$$('.mole',st);
  const nt=()=>{target=pick(ws.filter(w=>w!==target));$('#wt',st).innerHTML=`Đập chuột có chữ: <span class="te2">${target.e}</span> <b>${target.vi}</b>`;say(target.hz)};
  $('#wrp',st).onclick=()=>say(target.hz);
  moles.forEach((m,i)=>m.onclick=()=>{const w=cur[i];if(!w)return;cur[i]=null;m.classList.remove('up');if(w.hz===target.hz){score++;SFX.pop();$('#wsc',st).textContent=score;m.parentNode.classList.add('hit');setTimeout(()=>m.parentNode.classList.remove('hit'),400);nt()}else{SFX.bad();m.parentNode.classList.add('miss');setTimeout(()=>m.parentNode.classList.remove('miss'),400)}});
  function up(){const free=[...Array(9).keys()].filter(i=>!cur[i]);if(!free.length)return;const i=pick(free),w=Math.random()<.45?target:pick(ws);cur[i]=w;moles[i].innerHTML=`<span class="mface">🐹</span><span class="mhz">${w.hz}</span>`;moles[i].classList.add('up');later(()=>{if(cur[i]===w){cur[i]=null;moles[i].classList.remove('up')}},1700)}
  nt();every(up,850);every(()=>{time--;$('#wtm',st).textContent=time;if(time<=0)endGame(score>=12?3:score>=7?2:1,`Con đập trúng <b>${score}</b> chú chuột!`)},1000);
}
function gTone(st){
  const H=['Ngang —','Sắc ↗','Hỏi ↘↗','Huyền ↘'];
  const pool=P.gl?TONECHARS.filter(c=>CHARMAP[c].w.lv===P.gl):TONECHARS;const cs=sample(pool.length>=8?pool:TONECHARS,8);
  runQuiz(st,cs.map(c=>{const x=CHARMAP[c];return{prompt:`<div class="qhz">${c}</div><p class="bigpy">${x.s.replace(/v/g,'ü')} <span>?</span></p><p>Chữ này đọc thanh mấy?</p>`,say:c,cls:'tones4',keep:1,opts:[1,2,3,4].map(t=>({h:`<b>${markSyl(x.s,t)}</b><small>Thanh ${t} · ${H[t-1]}</small>`,ok:t===x.t?1:0}))}}),(s,t)=>endGame(starsFor(s,t),`Con đoán đúng <b>${s}/${t}</b> thanh điệu! Tai con thính quá!`));
}
function gScramble(st){
  const pool=ALL.slice(0,CURATED_COUNT).filter(s=>(!P.gl||s.lv===P.gl)&&!/[，,、；]/.test(s.hz.replace(/[。！？!?.]$/,''))).map(s=>({s,ch:chunkSent(s.hz,s.py)})).filter(x=>x.ch.length>=3&&x.ch.length<=6);
  const rounds=sample(pool,5);let r=0,score=0;
  function show(){
    if(r>=rounds.length)return endGame(starsFor(Math.round(score),rounds.length),`Con xếp đúng <b>${Math.round(score)}/${rounds.length}</b> câu!`);
    const {s,ch}=rounds[r];let order=shuffle(ch.map((_,i)=>i));if(order.every((v,i)=>v===i))order=order.reverse();let ans=[],tries=0;
    const cH=c=>`<b>${c.hz}</b><small>${SET.showPy?c.py:''}</small>`;
    function draw(){
      st.innerHTML=`<div class="ginfo">Câu ${r+1}/${rounds.length} · Chạm các thẻ theo đúng thứ tự</div><div class="scr-vi">🇻🇳 ${esc(s.vi)} <button class="btn sm" data-say="${esc(s.hz)}">🔊 Nghe</button></div>
      <div class="ans">${ans.length?ans.map((k,j)=>`<button class="chunk on" data-j="${j}">${cH(ch[k])}</button>`).join(''):'<span class="ph">👇 Chạm vào các thẻ bên dưới…</span>'}</div>
      <div class="bank">${order.map(k=>ans.includes(k)?`<span class="chunk ghost">${cH(ch[k])}</span>`:`<button class="chunk" data-k="${k}">${cH(ch[k])}</button>`).join('')}</div>`;
      $$('.bank button.chunk',st).forEach(b=>b.onclick=()=>{SFX.click();ans.push(+b.dataset.k);draw();if(ans.length===ch.length)check()});
      $$('.ans .chunk',st).forEach(b=>b.onclick=()=>{ans.splice(+b.dataset.j,1);draw()});
    }
    function check(){if(ans.map(k=>ch[k].hz).join('')===ch.map(c=>c.hz).join('')){score+=tries?.5:1;SFX.ok();say(s.hz);$('.ans',st).classList.add('good');later(()=>{r++;show()},1700)}else{tries++;SFX.bad();later(()=>cheer('bad'),300);$('.ans',st).classList.add('shake');later(()=>{ans=[];draw()},900)}}
    draw();later(()=>say(s.hz),350);
  }
  show();
}
function gFill(st){
  const items=[];TOPICS.filter(t=>!P.gl||t.lv===P.gl).forEach(t=>t.sents.forEach(s=>{const ws=t.words.filter(w=>s.hz.split(w.hz).length===2);if(ws.length&&t.words.length>=4){const w=ws.sort((a,b)=>b.hz.length-a.hz.length)[0];items.push({s,w,t})}}));
  const qs=sample(items,8).map(({s,w,t})=>({prompt:`<div class="qhz s">${s.hz.replace(w.hz,'<span class="blank">'+'＿'.repeat(w.hz.length)+'</span>')}</div><p class="qvi">🇻🇳 ${esc(s.vi)}</p><p>Chọn từ còn thiếu:</p>`,cls:'hzo',after:s.hz,opts:[{h:hzpy(w),ok:1},...sample(t.words.filter(x=>x.hz!==w.hz&&!s.hz.includes(x.hz)),3).map(x=>({h:hzpy(x)}))]}));
  runQuiz(st,qs,(s,t)=>endGame(starsFor(s,t),`Con điền đúng <b>${s}/${t}</b> câu!`));
}
function gTF(st){
  const p=emoPool();let score=0,wrong=0,time=45;
  st.innerHTML=`<div class="ginfo"><span>✅ <b id="ts">0</b></span><span>❌ <b id="tw">0</b></span><span>⏱️ <b id="tt">45</b>s</span></div><div class="tfc" id="tfc"></div><div class="row center tfb"><button class="btn big ok" id="yes">✔ Đúng</button><button class="btn big no" id="no">✖ Sai</button></div>`;
  let cur;
  function show(){const w=pick(p),ok=Math.random()<.5,sh=ok?w:pick(p.filter(x=>x.e!==w.e));cur=ok;$('#tfc',st).innerHTML=`<div class="tfe pop">${w.e}</div><div class="tfw">${ruby(sh.hz,sh.py)}</div>`;say(sh.hz)}
  const ans=v=>{if(v===cur){score++;SFX.ok();$('#ts',st).textContent=score}else{wrong++;SFX.bad();$('#tw',st).textContent=wrong;$('#tfc',st).classList.add('shake');setTimeout(()=>$('#tfc',st)&&$('#tfc',st).classList.remove('shake'),400)}show()};
  $('#yes',st).onclick=()=>ans(true);$('#no',st).onclick=()=>ans(false);
  show();every(()=>{time--;$('#tt',st).textContent=time;if(time<=0)endGame(score>=15&&wrong<=3?3:score>=8?2:1,`Con trả lời đúng <b>${score}</b> câu, sai ${wrong} câu trong 45 giây!`)},1000);
}
const NZ=['零','一','二','三','四','五','六','七','八','九','十'],NP=['ling2','yi1','er4','san1','si4','wu3','liu4','qi1','ba1','jiu3','shi2'];
function gMath(st){
  const qs=Array.from({length:8},()=>{const plus=Math.random()<.6;let a,b,c;if(plus){a=1+rnd(9);b=1+rnd(10-a);c=a+b}else{a=2+rnd(9);b=1+rnd(a-1);c=a-b}
    const hz=`${NZ[a]}${plus?'加':'减'}${NZ[b]}等于几？`,py=`${NP[a]} ${plus?'jia1':'jian3'} ${NP[b]} deng3 yu2 ji3`;
    const ops=new Set([c]);while(ops.size<4){const v=Math.max(0,Math.min(10,c+rnd(7)-3));ops.add(v)}
    return{prompt:`<div class="qemo small">${'🍎'.repeat(a)}<br>${plus?'➕':'➖'}<br>${'🍎'.repeat(b)}</div><div class="qhz s">${ruby(hz,py)}</div>`,say:hz,cls:'nums',after:`${NZ[a]}${plus?'加':'减'}${NZ[b]}等于${NZ[c]}`,opts:[...ops].map(v=>({h:`<b>${v}</b><small>${NZ[v]} ${pyText(NZ[v],NP[v])}</small>`,ok:v===c?1:0}))}});
  runQuiz(st,qs,(s,t)=>endGame(starsFor(s,t),`Con tính đúng <b>${s}/${t}</b> phép tính bằng tiếng Trung!`));
}
function gPyMatch(st){
  let round=0,mist=0;const p=gamePool();
  function show(){
    if(round>=3)return endGame(mist<=2?3:mist<=6?2:1,`Con nối xong 3 lượt, sai ${mist} lần!`);
    const ws=sample(p,5),L=shuffle(ws),R=shuffle(ws);let sel=null,done=0;
    st.innerHTML=`<div class="ginfo">Lượt ${round+1}/3 · Chạm chữ Hán bên trái rồi chạm pinyin đúng bên phải</div><div class="match"><div class="mcol">${L.map(w=>`<button class="mt l" data-h="${w.hz}">${w.e} <b>${w.hz}</b></button>`).join('')}</div><div class="mcol">${R.map(w=>`<button class="mt r" data-h="${w.hz}">${pyText(w.hz,w.py)}</button>`).join('')}</div></div>`;
    $$('.mt.l',st).forEach(b=>b.onclick=()=>{if(b.classList.contains('done'))return;$$('.mt.l',st).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b;say(b.dataset.h);SFX.click()});
    $$('.mt.r',st).forEach(b=>b.onclick=()=>{if(!sel||b.classList.contains('done'))return;if(b.dataset.h===sel.dataset.h){b.classList.add('done');sel.classList.add('done');sel.classList.remove('sel');sel=null;SFX.ok();done++;if(done===5){round++;later(show,900)}}else{mist++;SFX.bad();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400)}});
  }
  show();
}
function gSpeak(st){
  const ws=sample(emoPool(),5);let i=0,tot=0;
  function show(){
    if(i>=ws.length){const avg=tot/ws.length;return endGame(avg>=.8?3:avg>=.5?2:1,`Điểm phát âm trung bình của con: <b>${Math.round(avg*100)}</b>/100`)}
    const w=ws[i];let best=0;const m=micBox(w.hz,sc=>{if(sc!==null)best=Math.max(best,sc)});
    st.innerHTML=`<div class="ginfo">Từ ${i+1}/${ws.length} · Nghe mẫu rồi nói thật to nhé!</div><div class="flash pop"><div class="fe bob">${w.e}</div>${block(w,'xl')}<div class="row center"><button class="btn" data-say="${w.hz}">🔊 Nghe mẫu</button><button class="btn alt" data-say="${w.hz}" data-slow="1">🐢</button></div><div class="row center">${m.html}</div><div class="row center"><button class="btn ok" id="snx">Tiếp ➡️</button></div></div>`;
    m.bind();later(()=>say(w.hz),300);
    $('#snx',st).onclick=()=>{tot+=SR?best:.75;i++;show()};
  }
  show();
}

/* ---------- Phần thưởng ---------- */
SCREENS.rewards=function(){
  const own=new Set(P.stk);
  app.innerHTML=hd('🏆 Phần thưởng của '+esc(P.name),'Dùng ⭐ để đổi sticker. Cứ đủ 50 ⭐ là có quà bất ngờ 🎁')+`
  <div class="stars-big"><span class="bob">⭐</span><b>${P.stars}</b><small>ngôi sao đang có · tổng đã kiếm: ${P.total}</small><div class="gbar"><div style="width:${(P.total%50)*2}%"></div></div><small>Còn ${50-P.total%50} ⭐ nữa là có quà bất ngờ 🎁</small></div>
  <div class="card"><h3>📒 Album sticker (${P.stk.length}/${STICKERS.length})</h3><div class="album">${STICKERS.map(s=>`<span class="stk ${own.has(s[0])?'':'no'}">${own.has(s[0])?s[0]:'❔'}</span>`).join('')}</div></div>
  <div class="card"><h3>🛍️ Cửa hàng sticker</h3><div class="shop">${STICKERS.filter(s=>!own.has(s[0])).map(s=>`<button class="si ${P.stars>=s[1]?'':'cant'}" data-s="${s[0]}" data-c="${s[1]}"><span>${s[0]}</span><b>${s[1]} ⭐</b></button>`).join('')||'<p>🎉 Con đã sưu tập đủ tất cả sticker!</p>'}</div></div>
  <div class="card"><h3>🏅 Huy hiệu</h3><div class="badges">${BADGES.map(b=>`<div class="bd ${P.badges.includes(b[0])?'':'no'}"><span>${b[1]}</span><small>${b[2]}</small></div>`).join('')}</div></div>
  <div class="card"><h3>📊 Thành tích</h3><div class="stats"><div><b>${Object.keys(P.prog).length}</b><span>bài học xong</span></div><div><b>${Object.keys(P.words).length}</b><span>từ đã học</span></div><div><b>${Object.keys(P.learned).length}</b><span>câu đã thuộc</span></div><div><b>${P.games}</b><span>lượt chơi game</span></div><div><b>${P.writes}</b><span>chữ đã viết</span></div><div><b>${P.speaks}</b><span>lần nói hay</span></div><div><b>${P.dialogs}</b><span>hội thoại đã diễn</span></div></div></div>`;
  $$('.si').forEach(b=>b.onclick=()=>{const c=+b.dataset.c;if(P.stars<c){SFX.bad();toast(`Con cần thêm ${c-P.stars} ⭐ nữa nhé! Học và chơi thêm để kiếm sao nào 💪`);return}
    P.stars-=c;P.stk.push(b.dataset.s);checkBadges();save();SFX.gift();SFX.clap(8);confetti(30);setTimeout(()=>cheer('gift'),800);toast(`🎉 Con đã đổi được <span style="font-size:40px">${b.dataset.s}</span>`);SCREENS.rewards();topbar()});
};

/* ===================== KHỞI ĐỘNG ===================== */
if(DB.last&&DB.profiles[DB.last]){P=DB.profiles[DB.last];const d=newProfile(P.name,P.av);for(const k in d)if(P[k]===undefined)P[k]=d[k];go('home')}else go('login');

/* PWA: cài như app trên điện thoại/máy tính bảng */
if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}
