/* Camera defence mode: the opponent throws one punch at a time, the front camera checks the defence.
   Pose tracking: MediaPipe Pose Landmarker (lite), loaded on first use. The picture never leaves the phone.
   No speech here: on iOS speechSynthesis freezes the camera picture (seen on 25 Dec 2026), so this mode only beeps. */
import {FG} from './fig3d.js';

const CFG=Object.assign({loader:new URL('./mp-wasm.js',import.meta.url).href,
 bin:'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm/vision_wasm_internal.wasm',
 model:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU',len:120},window.__CAMCFG||{});
/* Thresholds. Distances are in shoulder widths, measured in the stance just before each punch.
   Tuned on a recorded round (25 Dec 2026); b2_camTH in localStorage overrides single values. */
let saved={};try{saved=JSON.parse(localStorage.getItem('b2_camTH')||'{}')||{}}catch(e){}
export const TH=Object.assign({slip:0.35,duck:0.30,back:0.86,backEar:0.92,blkX:0.5,blkY:0.20,wrY:0.33,rmin:0.55,rmax:1.6,hold:2,still:0.16,near:0.34,far:0.13,nearRun:0.45,guardLow:0.55},saved);
const TEMPO={calm:{sp:0.6,tel:0.8,name:1,gap:[2.6,3.6],late:0.32},normal:{sp:0.72,tel:0.45,name:0,gap:[1.9,2.8],late:0.25},fast:{sp:0.9,tel:0.22,name:0,gap:[1.2,2.0],late:0.18}};
const NAME={'1':['Jab','Jab'],'2':['Cross','Cross'],'3':['Sol kroşe','Left hook'],'4':['Sağ kroşe','Right hook']};
/* opponent's left hand ('1','3') arrives on your right side, his right hand ('2','4') on your left */
const SIDE={'1':'r','2':'l','3':'r','4':'l'};
const OKBY={'1':['slip','duck','back','blkR','blkL'],'2':['slip','duck','back','blkL','blkR'],'3':['blkR','duck','back'],'4':['blkL','duck','back']};
const DNAME={slip:['Slip','Slip'],duck:['Eğildin','Duck'],back:['Geri çıktın','Stepped back'],blkR:['Sağ blok','Right block'],blkL:['Sol blok','Left block']};
const HINT={'1':['Slip ya da blok','Slip or block'],'2':['Slip ya da blok','Slip or block'],'3':['Sağ eldiven şakağa ya da eğil','Right glove to the temple, or duck'],'4':['Sol eldiven şakağa ya da eğil','Left glove to the temple, or duck']};
const KEYS=['slip','duck','back','blkL','blkR'];
const VER='9.4';
const FOCUS=['Her savunmadan sonra gardına dön.','Back to your guard after every defence.'];

let PL=null;
function loadPose(){if(PL)return PL;PL=(async()=>{const {PoseLandmarker}=await import('./mp-vision.js');const fs={wasmLoaderPath:CFG.loader,wasmBinaryPath:CFG.bin};
  const mk=d=>PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:CFG.model,delegate:d},runningMode:'VIDEO',numPoses:1});
  if(CFG.delegate==='GPU'){try{return await mk('GPU')}catch(e){}}return mk('CPU')})();PL.catch(()=>{PL=null});return PL}

/* ---------- measuring a frame (pure functions) ---------- */
export function measure(lm,W,H){if(!lm||lm.length<25)return null;const p=i=>({x:lm[i].x*W,y:lm[i].y*H,v:lm[i].visibility==null?1:lm[i].visibility});
 const n=p(0),ls=p(11),rs=p(12);if(n.v<0.5||ls.v<0.5||rs.v<0.5)return null;const sw=Math.hypot(ls.x-rs.x,ls.y-rs.y);if(sw<4)return null;const le=p(7),re=p(8);
 return {nx:n.x,ny:n.y,sw,sy:(ls.y+rs.y)/2,ew:Math.hypot(le.x-re.x,le.y-re.y),le,re,lw:p(15),rw:p(16),lg:p(19),rg:p(20),W,H}}
const med=(a,k)=>{const v=a.map(k).sort((x,y)=>x-y);return v[v.length>>1]};
export function baseline(buf){if(buf.length<3)return null;return {nx:med(buf,m=>m.nx),ny:med(buf,m=>m.ny),sw:med(buf,m=>m.sw),ew:med(buf,m=>m.ew)}}
/* is the head standing still? (spread of the last frames, in shoulder widths) */
export function still(buf){if(buf.length<5)return false;const b=buf.slice(-7),sw=med(b,m=>m.sw);const sp=k=>(Math.max(...b.map(k))-Math.min(...b.map(k)))/sw;return sp(m=>m.nx)<TH.still&&sp(m=>m.ny)<TH.still}
/* which defences are visible in this frame, compared with the stance just before the punch */
export function detect(m,B){const sw=B.sw,o={};o.dx=(m.nx-B.nx)/sw;o.dy=(m.ny-B.ny)/sw;o.r=m.sw/sw;o.re=B.ew>1?m.ew/B.ew:1;
 if(o.r<TH.rmin||o.r>TH.rmax){o.bad=true;return o}
 o.slip=Math.abs(o.dx)>=TH.slip;o.duck=o.dy>=TH.duck;
 o.back=o.r<=TH.back&&o.re<=TH.backEar&&Math.abs(o.dx)<TH.slip*0.7&&o.dy<TH.duck*0.7;
 const near=(g,e,y)=>g.v>0.5&&Math.abs(g.x-e.x)/sw<=TH.blkX&&(g.y-e.y)/sw<=y;
 o.blkL=near(m.lg,m.le,TH.blkY)||near(m.lw,m.le,TH.wrY);o.blkR=near(m.rg,m.re,TH.blkY)||near(m.rw,m.re,TH.wrY);return o}
/* glove already at the temple (covering up), judged without a baseline */
export function covering(m){const near=(g,e,y)=>g.v>0.5&&Math.abs(g.x-e.x)/m.sw<=TH.blkX&&(g.y-e.y)/m.sw<=y;return near(m.lg,m.le,TH.blkY)||near(m.lw,m.le,TH.wrY)||near(m.rg,m.re,TH.blkY)||near(m.rw,m.re,TH.wrY)}
export function framing(m){if(!m)return 'none';const f=m.sw/m.W;if(f>TH.near)return 'near';if(f<TH.far)return 'far';if(m.nx<m.W*0.3||m.nx>m.W*0.7)return 'side';if(m.ny<m.H*0.12)return 'high';if(m.ny>m.H*0.55)return 'low';return 'ok'}

/* ---------- UI ---------- */
const CSS=`#cam{position:fixed;inset:0;z-index:60;background:#0b0d10;color:#fff;display:flex;flex-direction:column;font-family:inherit;-webkit-user-select:none;user-select:none}
#cam .ktop{display:flex;align-items:center;gap:10px;padding:max(12px,env(safe-area-inset-top)) 14px 6px;position:relative;z-index:3}
#cam .tm{font-size:44px;font-weight:800;font-variant-numeric:tabular-nums;flex:1}
#cam .ib{background:#22262d;border:0;color:#fff;border-radius:12px;width:46px;height:46px;font-size:18px;font-family:inherit}
#cam .stage{position:relative;flex:1;min-height:0;overflow:hidden}
#cam .ofig{position:absolute;inset:0}
#cam .fb{position:absolute;left:10px;right:10px;top:4px;text-align:center;font-size:38px;line-height:1.1;font-weight:800;pointer-events:none;text-shadow:0 2px 8px #000}
#cam .kcue{position:absolute;left:10px;right:10px;top:52px;text-align:center;font-size:20px;font-weight:700;color:#e6e8eb;pointer-events:none;text-shadow:0 2px 8px #000}
#cam .tel{position:absolute;top:0;bottom:0;width:38%;pointer-events:none;opacity:0;transition:opacity .12s}
#cam .tel.r{right:0;background:linear-gradient(to left,#ff3b3bcc,#ff3b3b00)}#cam .tel.l{left:0;background:linear-gradient(to right,#ff3b3bcc,#ff3b3b00)}#cam .tel.kon{opacity:1}
#cam .fb.kok{color:#5fd38d}#cam .fb.no{color:#ff6b6b}
#cam .flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s}
#cam .flash.hit{box-shadow:inset 0 0 0 10px #ff3b3b,inset 0 0 90px #ff3b3b88;opacity:1;transition:none}
#cam .flash.kok{box-shadow:inset 0 0 0 6px #37c978;opacity:1;transition:none}
#cam .pip{position:absolute;right:12px;bottom:12px;width:104px;height:138px;border-radius:14px;overflow:hidden;background:#000;border:2px solid #2c323a}
#cam .pip video,#cam .pip canvas{position:absolute;inset:0;width:100%;height:100%;max-height:none;border-radius:0;object-fit:cover;transform:scaleX(-1)}
#cam.setup .pip{right:0;bottom:0;left:0;top:0;width:auto;height:auto;border:0;border-radius:0}
#cam.setup .ofig,#cam.setup .fb,#cam.setup .kcue,#cam.setup .tm,#cam.setup #cps{visibility:hidden}
#cam .setmsg{position:absolute;left:18px;right:18px;bottom:26px;z-index:2;display:none;text-shadow:0 2px 10px #000,0 0 3px #000}
#cam.setup .setmsg{display:block}#cam .setmsg button{display:none;margin-top:14px;border:0;border-radius:14px;padding:14px 20px;font-size:17px;font-weight:800;background:#f5c518;color:#121417;font-family:inherit;text-shadow:none}#cam .setmsg b{display:block;font-size:34px;line-height:1.1;font-weight:800}#cam .setmsg span{display:block;margin-top:8px;font-size:16px;color:#f0f1f3}
#cam .res{position:absolute;inset:0;background:#0b0d10;padding:18px;overflow:auto;display:none;z-index:4}#cam.done .res{display:block}#cam.done .ktop{visibility:hidden}
#cam .res h2{font-size:64px;margin:8px 0 0}
#cam .res .weak{background:#1a1e24;border-radius:14px;padding:12px 14px;margin:14px 0;font-size:16px;line-height:1.35}
#cam .res button{width:100%;border:0;border-radius:14px;padding:16px;font-size:18px;font-weight:800;margin-top:10px;font-family:inherit}
#cam .res .y{background:#f5c518;color:#121417}#cam .res .g{background:#22262d;color:#fff}#cam .res .mut{color:#9aa1ab;font-size:17px}
#cam .dbg{position:absolute;left:8px;top:74px;font:11px monospace;color:#8f8;white-space:pre;pointer-events:none}`;

export function camSheet(env){const {S,X,sheet,closeSheet}=env;const L=(a,b)=>X([a,b]);
 const cur={tempo:S.get('camTempo','calm')};const last=S.get('camLast',null);
 sheet('<h2>📷 '+L('Kameralı savunma','Camera defence')+'</h2><div class="mut" style="margin-bottom:12px">'+L('Rakip tek tek yumruk atar; kamera savunmanı görür.','He throws one punch at a time; the camera sees your defence.')+'</div>'+
  '<div class="card" style="margin-bottom:12px"><b>'+L('Odak','Focus')+':</b> '+X(FOCUS)+(last&&last.weak?'<div class="mut sm" style="margin-top:6px">'+L('Geçen sefer zorlandığın','Last time you struggled with')+': '+X(NAME[last.weak])+L(' — bu tur daha sık gelir.',' — it comes more often this round.')+'</div>':'')+'</div>'+
  '<div class="seg" id="ctp" style="margin:6px 0 14px">'+[['calm',L('Sakin','Calm')],['normal','Normal'],['fast',L('Hızlı','Fast')]].map(o=>'<button data-v="'+o[0]+'" class="'+(o[0]===cur.tempo?'on':'')+'">'+o[1]+'</button>').join('')+'</div>'+
  '<button class="btn yel big" id="cgo">▶ '+L('Başla','Start')+' · 2:00</button>'+
  '<div class="mut sm" style="margin-top:10px">'+L('Telefonu göğüs hizasında dik koy, ışık önünden gelsin. Görüntü telefondan çıkmaz. İlk açılışta model iner (internet gerekir).','Stand the phone upright at chest height with the light in front of you. The picture stays on the phone. The model downloads on first use (needs internet).')+' · v'+VER+'</div>',
  s=>{s.querySelectorAll('#ctp button').forEach(b=>b.onclick=()=>{cur.tempo=b.dataset.v;S.set('camTempo',cur.tempo);s.querySelectorAll('#ctp button').forEach(x=>x.classList.toggle('on',x===b))});
   s.querySelector('#cgo').onclick=()=>{closeSheet();runCam(env,{tempo:cur.tempo})}})}

export async function runCam(env,opt){const {S,X,beep,newFig,killFig}=env;const L=(a,b)=>X([a,b]);try{beep&&beep(0)}catch(e){}
 if(!document.getElementById('camcss')){const st=document.createElement('style');st.id='camcss';st.textContent=CSS;document.head.appendChild(st)}
 const el=document.createElement('div');el.id='cam';el.className='setup';
 el.innerHTML='<div class="ktop"><div class="tm" id="ctm"></div><button class="ib" id="cps">❚❚</button><button class="ib" id="cx">✕</button></div>'+
  '<div class="stage"><div class="ofig" id="cfig"></div><div class="tel l" id="ctl"></div><div class="tel r" id="ctr"></div><div class="fb" id="cfb"></div><div class="kcue" id="ccue"></div><div class="flash" id="cfl"></div>'+
  '<div class="pip"><video playsinline muted autoplay></video><canvas></canvas></div><div class="setmsg"><b id="csm"></b><span id="css2"></span><button id="crt"></button></div><div class="dbg" id="cdbg"></div>'+
  '<div class="res" id="cres"></div></div>';
 document.body.appendChild(el);const $=id=>el.querySelector('#'+id);const video=el.querySelector('video'),cv=el.querySelector('canvas'),cx=cv.getContext('2d');
 const T=TEMPO[opt.tempo]||TEMPO.calm;const dbg=/camdbg/.test(location.search)||!!window.__CAMDBG;
 const st={ph:'load',left:CFG.len,paused:false,buf:[],m:null,fresh:false,stats:{},by:{},ok:0,n:0,cur:null,next:0,low:0,lowN:0,alive:true,events:[],t:0,fr:0};
 window.__cam=st;let stream=null,pose=null,fig=null,wl=null,raf=0,lastV=-1,lastP=0,cueOwn='';
 const setMsg=(a,b)=>{$('csm').textContent=a;$('css2').textContent=b||''};
 const cue=(txt,own)=>{$('ccue').textContent=txt;cueOwn=txt?own||'':''};
 const big=(txt,cls)=>{$('cfb').className='fb'+(cls?' '+cls:'');$('cfb').textContent=txt};
 const tel=s=>{$('ctl').classList.toggle('kon',s==='l');$('ctr').classList.toggle('kon',s==='r')};
 const close=()=>{st.alive=false;cancelAnimationFrame(raf);try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}try{killFig&&fig&&killFig(fig)}catch(e){}try{wl&&wl.release()}catch(e){}el.remove();if(window.__cam===st)window.__cam=null};
 $('cx').onclick=()=>{if(st.ph==='run'&&st.n>0)finish();else close()};$('cps').onclick=()=>{if(st.ph!=='run')return;st.paused=!st.paused;$('cps').textContent=st.paused?'▶':'❚❚';if(fig)fig.paused=st.paused;const now=performance.now()/1000;
  if(st.paused)st.pt=now;else{const d=now-st.pt;st.next+=d;const c=st.cur;if(c){c.tc+=d;c.t0+=d;c.end+=d;if(c.vt)c.vt+=d}st.buf.length=0}cue(st.paused?L('Duraklatıldı','Paused'):'','pause')};
 const showRetry=on=>{$('crt').style.display=on?'block':'none'};$('crt').textContent=L('Tekrar dene','Try again');
 const GUM={audio:false,video:{facingMode:'user',width:{ideal:480},height:{ideal:640}}};
 /* (re)open the camera: the old stream is stopped first, so iOS starts a new capture instead of handing back a frozen one */
 async function openCam(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('nocam');try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}stream=null;
  const g=++gen;const s2=await navigator.mediaDevices.getUserMedia(GUM);if(!st.alive||g!==gen){s2.getTracks().forEach(t=>t.stop());throw new Error('stale')}stream=s2;video.srcObject=s2;lastV=-1;st.lf=performance.now()/1000;await video.play().catch(()=>{})}
 const camState=()=>{const tr=stream&&stream.getVideoTracks()[0];return !tr?'no-track':tr.readyState==='ended'?'ended':tr.muted?'muted':video.paused?'paused':'no-frames'};
 let busy=false,looping=false,gen=0;
 /* a new picture has arrived? requestVideoFrameCallback says so exactly; until it has proved itself on this device the video clock is used */
 let vfc=false,vfcN=0;const hasV=typeof video.requestVideoFrameCallback==='function';
 const armV=()=>{if(hasV&&st.alive)video.requestVideoFrameCallback(()=>{vfc=true;vfcN++;armV()})};armV();
 const trackDead=()=>{const tr=stream&&stream.getVideoTracks()[0];return !tr||tr.readyState==='ended'||tr.muted};
 async function recover(){if(busy||!st.alive||st.ph==='done')return;busy=true;st.rec=(st.rec||0)+1;st.lr=performance.now()/1000;try{await openCam();st.cerr=''}catch(e){if(e&&e.message==='stale')return;st.cerr=String(e&&e.name||e).slice(0,40)}busy=false}
 async function boot(){if(busy)return;busy=true;st.ph='load';st.err='';showRetry(false);setMsg(L('Bir saniye','One moment'),L('Kamera ve model açılıyor…','Opening the camera and the model…'));
  const slow=setTimeout(()=>{if(st.alive&&st.ph==='load'&&!stream){setMsg(L('Kamera cevap vermiyor','The camera is not answering'),L('İzin penceresi çıktıysa “İzin ver”e bas. Çıkmadıysa uygulamayı tamamen kapatıp yeniden aç.','If a permission box is showing, tap Allow. If not, close the app completely and open it again.'));showRetry(true)}},8000);
  try{await openCam()}catch(e){clearTimeout(slow);if(e&&e.message==='stale')return;busy=false;st.ph='err';st.err='camera';st.perr=String(e&&e.name||e).slice(0,40);setMsg(L('Kamera açılamadı','The camera did not open'),L('Kamera iznini kontrol et. Olmazsa uygulamayı tamamen kapatıp yeniden aç ya da bu sayfayı Safari’de aç.','Check the camera permission. If that fails, close the app completely and open it again, or open this page in Safari.')+' ['+st.perr+']');showRetry(true);return}
  clearTimeout(slow);busy=false;if(!st.alive)return close();
  try{pose=await loadPose()}catch(e){st.ph='err';st.err='model';st.perr=String(e&&e.message||e).slice(0,90);setMsg(L('Model yüklenemedi','The model did not load'),L('İlk açılışta internet gerekir. Bağlantıyı kontrol edip tekrar dene.','The first run needs internet. Check the connection and try again.')+' ['+st.perr+']');try{stream.getTracks().forEach(t=>t.stop())}catch(_){}stream=null;showRetry(true);return}
  if(!st.alive)return close();
  try{wl=wl||(navigator.wakeLock&&await navigator.wakeLock.request('screen'))}catch(e){}
  if(!fig){fig=newFig($('cfig'),{opp:true,view:'c',mirror:false});fig.speed=T.sp}
  st.ph='setup';st.hold=0;st.lf=performance.now()/1000;if(!looping){looping=true;loop()}}
 $('crt').onclick=()=>{if(st.ph==='err'||st.ph==='load'){busy=false;boot()}else{busy=false;recover()}};
 const last=S.get('camLast',null);const types=['1','1','2','2','3','4'];if(last&&last.weak&&NAME[last.weak])types.push(last.weak,last.weak);
 const flash=c=>{const f=$('cfl');f.className='flash '+(c==='ok'?'kok':c);setTimeout(()=>{if(st.alive)f.className='flash'},c==='hit'?260:160)};
 const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 function drawPip(lm){const W=video.videoWidth||480,H=video.videoHeight||640;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cx.clearRect(0,0,W,H);if(!lm)return;cx.strokeStyle='#fff';cx.lineWidth=Math.max(3,W/80);cx.lineCap='round';
  const P=i=>[lm[i].x*W,lm[i].y*H];const ln=(a,b)=>{const p=P(a),q=P(b);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke()};
  [[11,12],[11,13],[13,15],[12,14],[14,16]].forEach(([a,b])=>ln(a,b));const n=P(0),r=Math.hypot(P(7)[0]-P(8)[0],P(7)[1]-P(8)[1])*0.75;cx.beginPath();cx.arc(n[0],n[1],Math.max(8,r),0,7);cx.stroke()}
 /* a punch: warning first (side glow, plus the name at calm tempo), then the animation, then the verdict */
 function startPunch(now){const B=baseline(st.buf.slice(-8));if(!B)return false;const k=types[Math.floor(Math.random()*types.length)];const hit=FG.hit(k)/T.sp;
  st.cur={k,B,tc:now,t0:now+T.tel,end:now+T.tel+hit+T.late,done:false,played:false,run:{}};st.events.push({k,t:now});tel(SIDE[k]);cue('');
  big(T.name?X(NAME[k]):'');return true}
 function settle(ok,how){const c=st.cur;c.done=true;c.vt=st.t;tel('');const s=st.stats[c.k]||(st.stats[c.k]={n:0,ok:0});s.n++;st.n++;
  if(ok){s.ok++;st.ok++;st.by[how]=(st.by[how]||0)+1;flash('ok');beep&&beep(1,1040);big('✓ '+X(DNAME[how]),'kok');cue('')}
  else{flash('hit');beep&&beep(1,180);big('✗ '+X(NAME[c.k]),'no');cue(X(HINT[c.k]),'hint')}
  const e=st.events[st.events.length-1];e.ok=ok;e.how=how||null;e.dt=+(st.t-c.tc).toFixed(2);
  st.next=st.t+T.gap[0]+Math.random()*(T.gap[1]-T.gap[0]);st.buf.length=0}
 function finish(){st.ph='done';tel('');try{stream.getTracks().forEach(t=>t.stop())}catch(e){}let weak=null,wr=2;for(const k in st.stats){const s=st.stats[k];if(s.ok/s.n<wr){wr=s.ok/s.n;weak=k}}if(wr>=1)weak=null;
  S.set('camLast',{d:Date.now(),n:st.n,ok:st.ok,weak,tempo:opt.tempo});el.className='done';beep&&beep(2,660);
  /* one line on how it went and one thing to work on next: no score table, no streaks (spec) */
  $('cres').innerHTML='<div class="mut">'+L('Kameralı savunma','Camera defence')+'</div><h2>'+st.ok+' / '+st.n+'</h2><div class="mut">'+L('yumruğu savundun','punches defended')+'</div>'+
   '<div class="weak">'+(weak?L('Sıradaki odak','Next focus')+': <b>'+X(NAME[weak])+'</b><br>'+X(HINT[weak]):(st.n?L('Hepsini savundun. Bir üst tempoyu dene.','You defended them all. Try one tempo up.'):L('Yumruk atılmadı.','No punches were thrown.')))+'</div>'+
   '<button class="y" id="cag">'+L('Tekrar','Again')+'</button><button class="g" id="cdn">'+L('Bitir','Done')+'</button>';
  $('cag').onclick=()=>{close();runCam(env,opt)};$('cdn').onclick=close}
 function loop(){if(!st.alive)return;raf=requestAnimationFrame(loop);const now=performance.now()/1000;const dt=Math.min(0.1,now-(st.t||now));st.t=now;st.fresh=false;
  if(video.readyState>=2&&(vfcN>3?vfc:video.currentTime!==lastV)&&!trackDead()&&now-lastP>0.045){vfc=false;lastV=video.currentTime;lastP=now;let lm=null;try{const r=pose.detectForVideo(video,performance.now());lm=r.landmarks&&r.landmarks[0]}catch(e){st.perr=String(e)}
   st.m=measure(lm,video.videoWidth||480,video.videoHeight||640);st.fresh=true;st.fr++;drawPip(lm);
   if(st.m&&!(st.cur&&!st.cur.done)){st.buf.push(st.m);if(st.buf.length>24)st.buf.shift()}}
  /* camera watchdog: iOS can freeze or stop the picture (a call, Siri, speech, the camera button in the status bar) */
  if(st.fresh){st.lf=now;if(st.stalled){st.stalled=false;st.rec=0;showRetry(false)}}
  else if(!st.paused&&now-st.lf>0.8&&(st.ph==='setup'||st.ph==='count'||st.ph==='run')){const stall=now-st.lf;st.m=null;
   if(!st.stalled){st.stalled=true;st.stalls=(st.stalls||0)+1;const c=st.cur;if(c&&!c.done){st.events.pop();st.cur=null}tel('');big('');cue('');drawPip(null);st.ph='setup';st.hold=0;st.ft=0;el.className='setup'}
   if(video.paused&&now-(st.lp||0)>0.6){st.lp=now;video.play().catch(()=>{})}
   if(stall>2.5&&now-(st.lr||0)>6&&(st.rec||0)<4)recover();
   setMsg(L('Kamera görüntü vermiyor','No picture from the camera'),(stall>6?L('iPhone kamerayı durdurmuş olabilir. Uygulamayı tamamen kapatıp yeniden aç.','iOS may have stopped the camera. Close the app completely and open it again.'):L('Yeniden deniyorum…','Trying again…'))+' ['+camState()+(st.cerr?' '+st.cerr:'')+']');showRetry(stall>4);
   $('ctm').textContent=fmt(st.left);return}
  const m=st.m;
  if(st.ph==='setup'){$('ctm').textContent=fmt(st.left);if(!st.fresh)return;const f=framing(m);
   if(f==='ok'){st.hold+=now-(st.ft||now);setMsg(L('Böyle kal.','Hold it.'),L('Gardını al, kıpırdama.','Guard up, stay still.'));if(st.hold>1.3){st.ph='count';st.cd=4;el.className='';beep&&beep(1,660)}}
   else{st.hold=0;const M={none:[L('Kadraja gir.','Step into the picture.'),L('Telefonu dik koy; başın ve omuzların görünsün.','Stand the phone upright; head and shoulders in view.')],near:[L('Geri adım at.','Step back.'),L('Sağa sola kaçacak yer kalsın.','Leave room to move to both sides.')],
     far:[L('Biraz yaklaş.','Come a bit closer.'),''],side:[L('Ortaya geç.','Move to the middle.'),''],high:[L('Küçük bir adım geri.','Small step back.'),L('Başının üstünde boşluk kalsın.','Leave some space above your head.')],low:[L('Telefonu biraz yükselt.','Raise the phone a little.'),L('Eğilince de görünmelisin.','You should stay in view when you duck.')]}[f];setMsg(M[0],M[1])}
   st.ft=now;return}
  if(st.ph==='count'){st.cd-=dt;big(st.cd>0.05?String(Math.ceil(st.cd)):'');cue(st.cd>0.05?X(FOCUS):'','count');$('ctm').textContent=fmt(st.left);if(st.cd<=0){st.ph='run';st.next=now+1.2;st.buf.length=0;cue('');beep&&beep(2,880)}return}
  if(st.ph!=='run'||st.paused)return;
  st.left-=dt;$('ctm').textContent=fmt(st.left);const c=st.cur;
  if(c&&!c.played&&now>=c.t0){c.played=true;fig.speed=T.sp;fig.play(c.k)}
  if(c&&!c.done){if(st.fresh&&m){const d=detect(m,c.B);st.d=d;if(d.bad)c.run={};else{let how=null;for(const key of OKBY[c.k]){c.run[key]=d[key]?(c.run[key]||0)+1:0;if(!how&&c.run[key]>=TH.hold)how=key}if(how)settle(true,how)}}
   else if(st.fresh&&!m)c.run={};
   if(!c.done&&now>=c.end)settle(false)}
  else{if(st.left<=0){if(!c||now>c.vt+0.8)finish();return}
   if(m){const low=m.lw.y>m.sy+TH.guardLow*m.sw&&m.rw.y>m.sy+TH.guardLow*m.sw;
    if(low){st.low+=dt;if(st.low>1.2&&!st.lowS){st.lowS=true;st.lowN++;cue(L('Gard!','Guard up!'),'guard')}}else{st.low=0;if(st.lowS){st.lowS=false;if(cueOwn==='guard')cue('')}}
    const close2=m.sw/m.W>TH.nearRun;if(close2)cue(L('Geri adım at','Step back'),'near');else if(cueOwn==='near')cue('');
    if(now>=st.next&&!close2){const cov=covering(m);if((still(st.buf)&&!cov)||now>st.next+2.2){if(cueOwn==='reset')cue('');startPunch(now)}else if(now>st.next+1.2&&(!cueOwn||cueOwn==='hint'))cue(cov?L('Gardına dön','Back to your guard'):L('Yerine dön','Reset'),'reset')}}
   else if(now>st.next+1.5&&(!cueOwn||cueOwn==='hint'))cue(L('Kadraja gir','Step into the picture'),'reset')}
  if(dbg&&st.d)$('cdbg').textContent='dx '+st.d.dx.toFixed(2)+'\ndy '+st.d.dy.toFixed(2)+'\nr  '+st.d.r.toFixed(2)+' e '+st.d.re.toFixed(2)+'\n'+KEYS.filter(k=>st.d[k]).join(' ')+'\nfps '+(st.fr/Math.max(1,now-(st.t0||(st.t0=now)))).toFixed(0)}
 boot()}
