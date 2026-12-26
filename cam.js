/* Camera modes: the front camera watches the user through a pose model.
   - defence: the opponent steps in and throws at the lens; the camera says whether each punch was defended.
              One punch at a time first; after three defended in a row he throws series (Kev's block ladder).
              Which punches and series he throws, and which chain you attack with, can be chosen on the start sheet;
              🐢 / 🐇 in the round change the tempo.
   - attack:  the opponent opens up, a short chain is shown and the camera counts which hand came out
   - mixed:   both in one round, as in sparring: he attacks, and he opens up (often right after an exchange you defended)
   The opponent is seen through your own eyes (fig3d view p): the step in and the wind-up are the warning.
   Pose tracking: MediaPipe Pose Landmarker (lite), loaded on first use. The picture never leaves the phone.
   No speech here: on iOS speechSynthesis freezes the camera picture (seen on 25 Dec 2026), so these modes only beep. */
import {FG} from './fig3d.js';

const VER='12.1';
const CFG=Object.assign({loader:new URL('./mp-wasm.js',import.meta.url).href,
 bin:'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm/vision_wasm_internal.wasm',
 model:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU',len:120},window.__CAMCFG||{});

/* Thresholds. Distances are in shoulder widths; defence is measured against the stance just before each punch.
   Defence values were set from two recordings of Alper (25 and 26 Dec 2026); the attack values are first guesses.
   b2_camTH in localStorage overrides single values. */
let saved={};try{saved=JSON.parse(localStorage.getItem('b2_camTH')||'{}')||{}}catch(e){}
export const TH=Object.assign({
 slip:0.22,duck:0.24,back:0.86,backEar:0.90,       // head off the line, head down, body smaller (stepped or leaned back)
 blkX:0.5,blkY:0.25,wrY:0.36,                      // glove at the same-side temple (finger tip / wrist below the ear, at most)
 parX:0.22,parMove:0.15,parY:0.5,headStill:0.10,   // parry: a glove comes in front of the face while the head stays put
 rmin:0.55,rmax:1.6,hold:2,pre:0.32,still:0.16,    // sanity limits, frames in a row, window before impact (s), "standing still"
 near:0.34,far:0.13,nearRun:0.45,nearAtk:0.28,nearRunAtk:0.38,guardLow:0.55,
 pFa:0.62,pFaBack:0.8,pExt:0.42,pRise:0.13,pWide:0.45,pS:3,pSlow:1.5,pMax:1.0},saved); // punches: forearm pointing at the camera, arm reaching, wide swing

/* step: he steps in (s) · trav: the glove travels to you (s) · late: grace after it lands · cmb: between two landings in a series
   calm = with help: the punch is named and its side glows while he steps in */
const TEMPO={calm:{step:0.7,trav:1.0,name:1,gap:[1.4,2.0],late:0.3,cmb:1.35,aBase:1.6,aPer:0.9},
 normal:{step:0.45,trav:0.66,name:0,gap:[1.2,1.8],late:0.24,cmb:1.0,aBase:1.2,aPer:0.7},
 fast:{step:0.28,trav:0.42,name:0,gap:[0.9,1.4],late:0.18,cmb:0.75,aBase:0.9,aPer:0.5},
 /* real: every punch at its recorded speed (trav 0 = the clip's own time to full reach: jab 0.23 s, cross 0.37 s, hooks 0.29 s), uneven pauses */
 real:{step:0.2,trav:0,name:0,gap:[0.7,2.4],late:0.16,cmb:0.5,aBase:0.8,aPer:0.45}};
const ORD=['calm','normal','fast','real'];const tempoNames=L=>({calm:L('Sakin','Calm'),normal:'Normal',fast:L('Hızlı','Fast'),real:L('Gerçek','Real')});
/* where each glove lands, in his frame (metres): just in front of the lens, i.e. your face */
const AIM={'1':[0.07,1.40,0.98],'2':[0.05,1.40,1.0],'3':[0.06,1.42,0.88],'4':[0.04,1.42,0.9]};
/* What can be chosen on the start sheet (asked for by Alper on 26 Dec 2026; the choices sit behind one closed line, the defaults start with one tap).
   PUN: the punches he may throw at you. SERIES: what he may throw in a row: the double jab and the two-punch steps of Kev's block ladder
   (1-2 parry+slip, 1-4 parry+roll, 3-2 block+slip), plus 1-2-3 as an optional three (off by default). ATK: Kev's punch-only combinations for the attack round. */
const PUN=['1','2','3','4'];
const SERIES=[['1','1'],['1','2'],['1','4'],['3','2'],['1','2','3']],SER_DEF=['12','14','32'];
const ATK=[['1','1'],['1','2'],['1','1','2'],['1','2','3'],['1','2','3','2'],['1','2','5'],['1','6','3','2'],['2','3b'],['2','5']]; // the last two: slip answers (cross then body hook, cross then uppercut)
const lab=k=>k==='3b'?'3↓':k; // a body shot is shown with an arrow down
const getCfg=S=>{let pun=S.get('camPun',null);pun=PUN.filter(k=>Array.isArray(pun)?pun.includes(k):true);if(!pun.length)pun=PUN.slice();
 let ser=S.get('camSer',null);if(!Array.isArray(ser))ser=SER_DEF;ser=SERIES.map(q=>q.join('')).filter(k=>ser.includes(k));
 let chain=S.get('camChain','auto');if(!ATK.some(c=>c.join('')===chain))chain='auto';return {pun,ser,from:S.get('camSerFrom','after')==='start'?'start':'after',chain}};
/* the series that can really come: chosen, and made only of chosen punches */
const usable=c=>SERIES.filter(q=>c.ser.includes(q.join(''))&&q.every(k=>c.pun.includes(k)));
const NAME={'1':['Jab','Jab'],'2':['Cross','Cross'],'3':['Sol kroşe','Left hook'],'4':['Sağ kroşe','Right hook'],'5':['Sol aparkat','Left uppercut'],'6':['Sağ aparkat','Right uppercut'],'3b':['Gövdeye kroşe','Body hook']};
/* opponent's left hand ('1','3') arrives on your right side, his right hand ('2','4') on your left */
const SIDE={'1':'r','2':'l','3':'r','4':'l'};
/* what counts against which punch (Kev's block ladder: jab = parry, hooks = same-side block) */
const OKBY={'1':['slip','duck','parry','back'],'2':['slip','duck','parry','back'],'3':['blkR','duck','slip','back'],'4':['blkL','duck','slip','back']};
const DNAME={slip:['Slip','Slip'],parry:['Parry','Parry'],duck:['Eğilme','Duck'],back:['Geri adım','Step back'],blkR:['Sağ blok','Right block'],blkL:['Sol blok','Left block']};
const HINT={'1':['slip ya da parry','slip or parry'],'2':['slip ya da parry','slip or parry'],'3':['sağ eldiven şakakta kalsın ya da eğil','keep the right glove on the temple, or duck'],'4':['sol eldiven şakakta kalsın ya da eğil','keep the left glove on the temple, or duck']};
const KEYS=['slip','parry','duck','back','blkL','blkR'];
const FOCUS={def:['Yumruğu bekle, savun, gardına dön.','Wait for the punch, defend, back to guard.'],atk:['Vur ve gardına dön.','Hit and get back to your guard.'],mix:['Savun, karşılığını ver, gardına dön.','Defend, answer back, return to guard.']};
/* attack: chains from Kev's combinations; which hand throws each punch (orthodox) */
const CHAINS=[['1','2'],['1','1','2'],['1','2','3'],['1','2','3','2']];
const HAND={'1':'L','2':'R','3':'L','4':'R','5':'L','6':'R','3b':'L'};

let PL=null;
function loadPose(){if(PL)return PL;PL=(async()=>{const {PoseLandmarker}=await import('./mp-vision.js');const fs={wasmLoaderPath:CFG.loader,wasmBinaryPath:CFG.bin};
  const mk=d=>PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:CFG.model,delegate:d},runningMode:'VIDEO',numPoses:1});
  if(CFG.delegate==='GPU'){try{return await mk('GPU')}catch(e){}}return mk('CPU')})();PL.catch(()=>{PL=null});return PL}

/* ---------- measuring a frame (pure functions, also used by the tests) ---------- */
export function measure(lm,W,H,wl){if(!lm||lm.length<25)return null;const p=i=>({x:lm[i].x*W,y:lm[i].y*H,v:lm[i].visibility==null?1:lm[i].visibility});
 const n=p(0),ls=p(11),rs=p(12);if(n.v<0.5||ls.v<0.5||rs.v<0.5)return null;const sw=Math.hypot(ls.x-rs.x,ls.y-rs.y);if(sw<4)return null;const le=p(7),re=p(8);
 const d3=(a,b)=>wl&&wl[a]&&wl[b]?Math.hypot(wl[a].x-wl[b].x,wl[a].y-wl[b].y,wl[a].z-wl[b].z):0;
 const fa=(e,w)=>{const a=p(e),b=p(w);return a.v>0.5&&b.v>0.5?Math.hypot(a.x-b.x,a.y-b.y):0};
 return {nx:n.x,ny:n.y,sw,sx:(ls.x+rs.x)/2,sy:(ls.y+rs.y)/2,ew:Math.hypot(le.x-re.x,le.y-re.y),le,re,lw:p(15),rw:p(16),lg:p(19),rg:p(20),extL:d3(11,15),extR:d3(12,16),faL:fa(13,15),faR:fa(14,16),W,H}}
const med=(a,k)=>{const v=a.map(k).sort((x,y)=>x-y);return v[v.length>>1]};
/* the stance just before a punch: head position, size, and how far each glove is from the middle of the face */
export function baseline(buf){if(buf.length<3)return null;return {nx:med(buf,m=>m.nx),ny:med(buf,m=>m.ny),sw:med(buf,m=>m.sw),ew:med(buf,m=>m.ew),gl:med(buf,m=>Math.abs(m.lg.x-m.nx)/m.sw),gr:med(buf,m=>Math.abs(m.rg.x-m.nx)/m.sw)}}
/* is the head standing still? (spread of the last frames, in shoulder widths) */
export function still(buf){if(buf.length<5)return false;const b=buf.slice(-7),sw=med(b,m=>m.sw);const sp=k=>(Math.max(...b.map(k))-Math.min(...b.map(k)))/sw;return sp(m=>m.nx)<TH.still&&sp(m=>m.ny)<TH.still}
/* which defences are visible in this frame, compared with the stance just before the punch */
export function detect(m,B){const sw=B.sw,o={};o.dx=(m.nx-B.nx)/sw;o.dy=(m.ny-B.ny)/sw;o.r=m.sw/sw;o.re=B.ew>1?m.ew/B.ew:1;
 if(o.r<TH.rmin||o.r>TH.rmax){o.bad=true;return o}
 o.slip=Math.abs(o.dx)>=TH.slip;o.duck=o.dy>=TH.duck;
 const put=Math.abs(o.dx)<TH.headStill&&Math.abs(o.dy)<TH.headStill*1.5;
 o.back=o.r<=TH.back&&o.re<=TH.backEar&&put;
 const near=(g,e,y)=>g.v>0.5&&Math.abs(g.x-e.x)/sw<=TH.blkX&&(g.y-e.y)/sw<=y;
 o.blkL=near(m.lg,m.le,TH.blkY)||near(m.lw,m.le,TH.wrY);o.blkR=near(m.rg,m.re,TH.blkY)||near(m.rw,m.re,TH.wrY);
 /* parry: a glove that was beside the face is now in front of it */
 const par=(g,b0)=>{if(g.v<=0.5)return false;const x=Math.abs(g.x-m.nx)/sw;return x<=TH.parX&&b0-x>=TH.parMove&&Math.abs(g.y-m.ny)/sw<=TH.parY};
 o.parry=put&&(par(m.lg,B.gl)||par(m.rg,B.gr));return o}
export function framing(m,near){if(!m)return 'none';const f=m.sw/m.W;if(f>(near||TH.near))return 'near';if(f<TH.far)return 'far';if(m.nx<m.W*0.3||m.nx>m.W*0.7)return 'side';if(m.ny<m.H*0.12)return 'high';if(m.ny>m.H*0.55)return 'low';return 'ok'}

/* ---------- punches (attack mode) ----------
   Seen from the front, a straight punch hardly moves sideways: the arm points at the camera. So a punch is read from
   (a) the forearm looking much shorter than at rest, (b) the model's 3D arm length growing, or (c) the wrist swinging
   wide of where it rests beside the head (hooks). Each hand is watched on its own; one event per punch, at the
   moment the hand goes out. First version: set from resting values only, not yet checked against real punches. */
export class PunchDetector{
 constructor(){const mk=()=>({fa:[],ex:[],g:null,out:false,t0:0,calm:0});this.h={L:mk(),R:mk()};this.sw=0;this.prev=null}
 feed(t,m){const out=[];if(!m){this.prev=null;return out}
  this.sw=this.sw?this.sw*0.9+m.sw*0.1:m.sw;const sw=this.sw;const P={L:[(m.lw.x-m.nx)/sw,(m.lw.y-m.ny)/sw],R:[(m.rw.x-m.nx)/sw,(m.rw.y-m.ny)/sw]};
  const pv=this.prev,ok=pv&&t>pv.t&&t-pv.t<=0.25;this.prev={t,P};const md=a=>a.length>=5?a.slice().sort((x,y)=>x-y)[a.length>>1]:0;
  for(const k of ['L','R']){const s=this.h[k],p=P[k],fa=(k==='L'?m.faL:m.faR)/sw,ex=k==='L'?m.extL:m.extR,vis=(k==='L'?m.lw.v:m.rw.v)>0.5;
   const sp=ok?Math.hypot(p[0]-pv.P[k][0],p[1]-pv.P[k][1])/(t-pv.t):0;const fa0=md(s.fa),ex0=md(s.ex);
   const short=vis&&fa0>0&&fa>0&&fa<=TH.pFa*fa0,reach=vis&&ex0>0&&ex>=TH.pExt&&ex-ex0>=TH.pRise,wide=vis&&s.g&&Math.hypot(p[0]-s.g[0],p[1]-s.g[1])>=TH.pWide&&sp>=TH.pS;
   if(!s.out){if(short||reach||wide){s.out=true;s.t0=t;s.calm=0;out.push({t,hand:k,why:short?'short':reach?'reach':'wide',fa:fa0?+(fa/fa0).toFixed(2):0,ex:+ex.toFixed(2)})}
    else if(sp<TH.pSlow){if(fa>0){s.fa.push(fa);if(s.fa.length>40)s.fa.shift()}if(ex>0){s.ex.push(ex);if(s.ex.length>40)s.ex.shift()}s.g=s.g?[s.g[0]*0.8+p[0]*0.2,s.g[1]*0.8+p[1]*0.2]:p}}
   else{const back=!short&&!reach&&!wide&&(fa0===0||fa===0||fa>=TH.pFaBack*fa0);s.calm=back?s.calm+1:0;if(s.calm>=2||t-s.t0>TH.pMax){s.out=false;s.calm=0}}}
  return out}}

/* ---------- UI ---------- */
const CSS=`#cam{position:fixed;inset:0;z-index:60;background:#0b0d10;color:#fff;display:flex;flex-direction:column;font-family:inherit;-webkit-user-select:none;user-select:none}
#cam .ktop{display:flex;align-items:center;gap:10px;padding:max(12px,env(safe-area-inset-top)) 14px 6px;position:relative;z-index:3}
#cam .tm{font-size:44px;line-height:1;font-weight:800;font-variant-numeric:tabular-nums;flex:1}#cam .tm small{display:block;margin-top:3px;font-size:13px;font-weight:700;color:#9aa1ab}
#cam .ib{background:#22262d;border:0;color:#fff;border-radius:12px;width:46px;height:46px;font-size:18px;font-family:inherit}
#cam .stage{position:relative;flex:1;min-height:0;overflow:hidden}
#cam .ofig{position:absolute;inset:0}
#cam .fb{position:absolute;left:10px;right:10px;top:4px;text-align:center;font-size:38px;line-height:1.1;font-weight:800;pointer-events:none;text-shadow:0 2px 8px #000}
#cam .kcue{position:absolute;left:10px;right:10px;top:52px;text-align:center;font-size:20px;font-weight:700;color:#e6e8eb;pointer-events:none;text-shadow:0 2px 8px #000}
#cam .kchs{position:absolute;left:0;right:0;top:2px;display:flex;justify-content:center;gap:10px;pointer-events:none}
#cam .kch{min-width:78px;padding:8px 10px 9px;border-radius:16px;background:#1d2229ee;border:3px solid #3a424d;text-align:center;box-shadow:0 4px 14px #0008}
#cam .kch b{display:block;font-size:52px;line-height:1;font-weight:900}#cam .kch small{display:block;margin-top:3px;font-size:13px;font-weight:700;color:#c9ced6;white-space:nowrap}
#cam .kch.now{border-color:#f5c518}#cam .kch.hit{background:#1f7a4a;border-color:#5fd38d}#cam .kch.miss{background:#7a1f1f;border-color:#ff6b6b}
#cam .tel{position:absolute;top:0;bottom:0;width:26%;pointer-events:none;opacity:0;transition:opacity .12s}
#cam .tel.r{right:0;background:linear-gradient(to left,#ff3b3b99,#ff3b3b00)}#cam .tel.l{left:0;background:linear-gradient(to right,#ff3b3b99,#ff3b3b00)}#cam .tel.kon{opacity:1}
#cam .flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s}
#cam .flash.hit{box-shadow:inset 0 0 0 12px #ff3b3b;background:#ff3b3b33;opacity:1;transition:none}
#cam .flash.kok{box-shadow:inset 0 0 0 12px #37c978;background:#37c97826;opacity:1;transition:none}
#cam .vd{position:absolute;left:0;right:0;top:36%;text-align:center;pointer-events:none;opacity:0;transition:opacity .25s;text-shadow:0 3px 14px #000,0 0 4px #000}
#cam .vd.kon{opacity:1;transition:none}#cam .vd b{display:block;font-size:56px;line-height:1;font-weight:900;letter-spacing:.5px}#cam .vd span{display:block;margin-top:8px;font-size:22px;font-weight:800;color:#fff}
#cam .vd.kok b{color:#5fe39a}#cam .vd.no b{color:#ff6b6b}
#cam .pip{position:absolute;right:12px;bottom:12px;width:104px;height:138px;border-radius:14px;overflow:hidden;background:#000;border:2px solid #2c323a}
#cam .pip video,#cam .pip canvas{position:absolute;inset:0;width:100%;height:100%;max-height:none;border-radius:0;object-fit:cover;transform:scaleX(-1)}
#cam.setup .pip{right:0;bottom:0;left:0;top:0;width:auto;height:auto;border:0;border-radius:0}
#cam.setup .ofig,#cam.setup .fb,#cam.setup .kcue,#cam.setup .kchs,#cam.setup .vd,#cam.setup .tm,#cam.setup #cps,#cam.setup #csl,#cam.setup #cfa{visibility:hidden}
#cam .setmsg{position:absolute;left:18px;right:18px;bottom:26px;z-index:2;display:none;text-shadow:0 2px 10px #000,0 0 3px #000}
#cam.setup .setmsg{display:block}#cam .setmsg button{display:none;margin-top:14px;border:0;border-radius:14px;padding:14px 20px;font-size:17px;font-weight:800;background:#f5c518;color:#121417;font-family:inherit;text-shadow:none}#cam .setmsg b{display:block;font-size:34px;line-height:1.1;font-weight:800}#cam .setmsg span{display:block;margin-top:8px;font-size:16px;color:#f0f1f3}
#cam .res{position:absolute;inset:0;background:#0b0d10;padding:18px;overflow:auto;display:none;z-index:4}#cam.done .res{display:block}#cam.done .ktop{visibility:hidden}
#cam .res h2{font-size:64px;margin:8px 0 0}
#cam .res .weak{background:#1a1e24;border-radius:14px;padding:12px 14px;margin:14px 0;font-size:16px;line-height:1.35}
#cam .res button{width:100%;border:0;border-radius:14px;padding:16px;font-size:18px;font-weight:800;margin-top:10px;font-family:inherit}
#cam .res .y{background:#f5c518;color:#121417}#cam .res .g{background:#22262d;color:#fff}#cam .res .mut{color:#9aa1ab;font-size:17px}
#cam .res .lnk{background:none;color:#7f8792;font-size:14px;font-weight:600;padding:10px;margin-top:14px;text-decoration:underline}
#cam .dbg{position:absolute;left:8px;top:120px;font:11px monospace;color:#8f8;white-space:pre;pointer-events:none}`;

const SCSS=`.kmore{display:block;width:100%;text-align:left;background:var(--card2);border:0;border-radius:12px;padding:10px 12px;margin:0 0 12px;color:var(--ink);font:inherit;font-size:15px;font-weight:700}
.kmore small{display:block;margin-top:3px;font-weight:500;font-size:13px;line-height:1.3;color:var(--mut)}
.kopt{margin:-4px 0 14px}.klab{font-size:13px;font-weight:700;color:var(--mut);margin:10px 2px 6px}.klab small{font-weight:500}
.kops{display:flex;flex-wrap:wrap;gap:6px}
.kops button{min-height:42px;padding:0 13px;border-radius:12px;border:2px solid transparent;background:var(--card2);color:var(--mut);font:inherit;font-size:15px;font-weight:700}
.kops button.on{border-color:var(--yel);background:#2e2a16;color:var(--ink)}.kops button.dis{opacity:.35}`;
const css=(id,txt)=>{if(!document.getElementById(id)){const e=document.createElement('style');e.id=id;e.textContent=txt;document.head.appendChild(e)}};
const chainOf=S=>CHAINS[(S.get('camAtk',0)|0)%CHAINS.length];

/* first step: which camera round (three choices); the tempo comes on the next sheet */
export function camPick(env){const {X,sheet}=env;const L=(a,b)=>X([a,b]);
 sheet('<h2>📷 '+L('Kameralı raunt','Camera round')+'</h2><div class="mut" style="margin-bottom:14px">'+L('Kamera seni izler ve sayar. Görüntü telefondan çıkmaz.','The camera watches you and counts. The picture stays on the phone.')+'</div>'+
  '<button class="hero blue" id="cpd"><span class="i">🛡️</span><span><b>'+L('Savunma','Defence')+'</b><small>'+L('Rakip sana doğru atar; “Savundun” ya da “Yedin” der','He throws at you; it says “Defended” or “Hit”')+'</small></span></button>'+
  '<button class="hero blue" id="cpa"><span class="i">🥊</span><span><b>'+L('Atak','Attack')+'</b><small>'+L('Rakip açık verir; seriyi sen atarsın (ilk sürüm)','He opens up; you throw the chain (first version)')+'</small></span></button>'+
  '<button class="hero blue" id="cpm"><span class="i">⚔️</span><span><b>'+L('Karışık','Mixed')+'</b><small>'+L('Sparring gibi: bazen atar, bazen açık verir (ilk sürüm)','Like sparring: he attacks, and he opens up (first version)')+'</small></span></button>',
  s=>{s.querySelector('#cpd').onclick=()=>camSheet(env,'def');s.querySelector('#cpa').onclick=()=>camSheet(env,'atk');s.querySelector('#cpm').onclick=()=>camSheet(env,'mix')})}

export function camSheet(env,mode){const {S,X,sheet,closeSheet}=env;const L=(a,b)=>X([a,b]);mode=mode==='atk'||mode==='mix'?mode:'def';css('camscss',SCSS);
 const cur={tempo:S.get('camTempo','calm')};if(!TEMPO[cur.tempo])cur.tempo='calm';const cfg=getCfg(S);const last=S.get('camLast',null);const atk=mode==='atk',mix=mode==='mix',TN=tempoNames(L);
 const chainNow=()=>cfg.chain==='auto'?chainOf(S):ATK.find(c=>c.join('')===cfg.chain);
 /* one line that says what is set; tapping it opens the choices */
 const sumC=()=>L('Zincir','Chain')+': '+(cfg.chain==='auto'?L('otomatik','automatic')+' ('+chainNow().map(lab).join(' – ')+')':chainNow().map(lab).join(' – '));
 const sumD=()=>{const u=usable(cfg);return (cfg.pun.length===PUN.length?L('Dört yumruk','All four punches'):cfg.pun.map(k=>X(NAME[k])).join(', '))+' · '+(u.length?L('seri','series')+': '+u.map(q=>q.join('-')).join(', ')+' ('+(cfg.from==='start'?L('baştan','from the start'):L('3 savunmadan sonra','after 3 defended'))+')':L('yalnızca tek yumruk','single punches only'))};
 const sum=()=>atk?sumC()+L(' · tek yumrukla başlar, temiz geldikçe uzar',' · starts with one punch and grows as it comes clean'):mix?sumD()+' · '+sumC():sumD();
 const chip=(v,t,on,dis)=>'<button data-v="'+v+'" class="'+(on?'on':'')+(dis?' dis':'')+'">'+t+'</button>';
 const serChips=()=>SERIES.map(q=>{const k=q.join('');return chip(k,q.join('-'),cfg.ser.includes(k),!q.every(p=>cfg.pun.includes(p)))}).join('');
 const optC='<div class="klab">'+(mix?L('Senin zincirin','Your chain'):L('Zincir','Chain'))+'</div><div class="kops" id="cchn">'+chip('auto',L('Otomatik','Automatic'),cfg.chain==='auto')+ATK.map(c=>chip(c.join(''),c.map(lab).join('-'),cfg.chain===c.join(''))).join('')+'</div>';
 const optD='<div class="klab">'+L('Rakibin yumrukları','His punches')+'</div><div class="kops" id="cpun">'+PUN.map(k=>chip(k,X(NAME[k]),cfg.pun.includes(k))).join('')+'</div>'+
   '<div class="klab">'+L('Seriler','Series')+' <small>'+L('(hiçbiri seçili değilse yalnızca tek yumruk)','(none chosen = single punches only)')+'</small></div><div class="kops" id="cser">'+serChips()+'</div>'+
   '<div class="klab">'+L('Seri ne zaman gelsin','When the series come')+'</div><div class="seg" id="cfrom">'+[['after',L('3 savunmadan sonra','After 3 defended')],['start',L('Baştan','From the start')]].map(o=>'<button data-v="'+o[0]+'" class="'+(o[0]===cfg.from?'on':'')+'">'+o[1]+'</button>').join('')+'</div>';
 sheet('<h2>📷 '+(atk?L('Kameralı atak','Camera attack'):mix?L('Kameralı karışık','Camera sparring'):L('Kameralı savunma','Camera defence'))+'</h2><div class="mut" style="margin-bottom:12px">'+
  (atk?L('Rakip gardını açar, seri ekranda yazar. Kamera hangi elin çıktığını sayar; yumruğun türünü ayırmaz. İlk sürüm: sayım henüz senin yumruklarınla ayarlanmadı.','He opens his guard and the chain shows on screen. The camera counts which hand came out; it cannot tell the kind of punch. First version: the counting is not tuned on your punches yet.')
   :mix?L('Sparring gibi: rakip bazen atar (savun), bazen gardını açar ve seri ekranda yazar (vur). Savunduğun yumruktan sonra çoğu zaman karşılık fırsatı gelir. İlk sürüm: senin yumruklarının sayımı henüz ayarlanmadı.','Like sparring: sometimes he throws (defend), sometimes he opens his guard and a chain shows on screen (hit). After a punch you defended, a chance to answer often follows. First version: the counting of your punches is not tuned yet.')
      :L('Rakip adım atar ve yumruğu sana doğru atar: omzunu ve eldiveni izle. Yumruk geldiği anda “Savundun” ya da “Yedin” yazar.','He steps in and throws at you: watch his shoulder and the glove. The moment it arrives the screen says “Defended” or “Hit”.'))+'</div>'+
  '<div class="card" style="margin-bottom:12px"><b>'+L('Odak','Focus')+':</b> '+X(FOCUS[mode])+(!atk&&last&&last.weak&&cfg.pun.includes(last.weak)?'<div class="mut sm" style="margin-top:6px">'+L('Geçen sefer zorlandığın','Last time you struggled with')+': '+X(NAME[last.weak])+L(' — bu tur daha sık gelir.',' — it comes more often this round.')+'</div>':'')+'</div>'+
  '<div class="seg" id="ctp" style="margin:6px 0 6px">'+ORD.map(k=>'<button data-v="'+k+'" class="'+(k===cur.tempo?'on':'')+'">'+TN[k]+'</button>').join('')+'</div>'+
  '<div class="mut sm" style="margin:0 2px 12px">'+L('Gerçek: yumruk gerçek hızında gelir, aralar düzensizdir.','Real: punches come at real speed, with uneven pauses.')+'</div>'+
  '<button class="kmore" id="cop">'+(atk?L('Zincir seçimi','Choose the chain'):mix?L('Yumruk, seri ve zincir seçimi','Choose punches, series and chain'):L('Yumruk ve seri seçimi','Choose punches and series'))+' ▾<small id="csum">'+sum()+'</small></button><div class="kopt" id="copt" hidden>'+(atk?optC:mix?optD+optC:optD)+'</div>'+
  '<button class="btn yel big" id="cgo">▶ '+L('Başla','Start')+' · 2:00</button>'+
  '<div class="mut sm" style="margin-top:10px">'+(atk||mix?L('Telefonu göğüs hizasında dik koy ve kolların sığacak kadar geri dur.','Stand the phone upright at chest height and stay far enough back for your arms to fit.'):L('Telefonu göğüs hizasında dik koy, ışık önünden gelsin.','Stand the phone upright at chest height with the light in front of you.'))+' '+L('Görüntü telefondan çıkmaz.','The picture stays on the phone.')+' · v'+VER+'</div>',
  s=>{const q=i=>s.querySelector('#'+i),all=(i,f)=>s.querySelectorAll('#'+i+' button').forEach(f),upd=()=>{q('csum').textContent=sum()};
   all('ctp',b=>b.onclick=()=>{cur.tempo=b.dataset.v;S.set('camTempo',cur.tempo);all('ctp',x=>x.classList.toggle('on',x===b))});
   q('cop').onclick=()=>{q('copt').hidden=!q('copt').hidden};
   if(atk||mix)all('cchn',b=>b.onclick=()=>{cfg.chain=b.dataset.v;S.set('camChain',cfg.chain);all('cchn',x=>x.classList.toggle('on',x===b));upd()});
   if(!atk){const serBind=()=>all('cser',b=>b.onclick=()=>{if(b.classList.contains('dis'))return;const k=b.dataset.v;cfg.ser=cfg.ser.includes(k)?cfg.ser.filter(x=>x!==k):cfg.ser.concat(k);S.set('camSer',cfg.ser);b.classList.toggle('on',cfg.ser.includes(k));upd()});serBind();
    all('cpun',b=>b.onclick=()=>{const k=b.dataset.v;if(cfg.pun.includes(k)&&cfg.pun.length===1)return;cfg.pun=PUN.filter(x=>x===k?!cfg.pun.includes(k):cfg.pun.includes(x));S.set('camPun',cfg.pun);b.classList.toggle('on',cfg.pun.includes(k));q('cser').innerHTML=serChips();serBind();upd()});
    all('cfrom',b=>b.onclick=()=>{cfg.from=b.dataset.v;S.set('camSerFrom',cfg.from);all('cfrom',x=>x.classList.toggle('on',x===b));upd()})}
   q('cgo').onclick=()=>{closeSheet();runCam(env,{tempo:cur.tempo,mode,pun:cfg.pun.slice(),series:usable(cfg),from:cfg.from,chain:(atk||mix)&&cfg.chain!=='auto'?chainNow().slice():null})}})}

export async function runCam(env,opt){const {S,X,beep,newFig,killFig}=env;const L=(a,b)=>X([a,b]);try{beep&&beep(0)}catch(e){}
 const mode=opt.mode==='atk'||opt.mode==='mix'?opt.mode:'def',atk=mode==='atk',mix=mode==='mix',arms=atk||mix; // arms: your punches are counted, so you stand further back
 css('camcss',CSS);
 const el=document.createElement('div');el.id='cam';el.className='setup';
 el.innerHTML='<div class="ktop"><div class="tm"><span id="ctm"></span><small id="ctn"></small></div><button class="ib" id="csl" aria-label="slower">🐢</button><button class="ib" id="cfa" aria-label="faster">🐇</button><button class="ib" id="cps">❚❚</button><button class="ib" id="cx">✕</button></div>'+
  '<div class="stage"><div class="ofig" id="cfig"></div><div class="tel l" id="ctl"></div><div class="tel r" id="ctr"></div><div class="fb" id="cfb"></div><div class="kcue" id="ccue"></div><div class="kchs" id="cch"></div>'+
  '<div class="flash" id="cfl"></div><div class="vd" id="cvd"><b></b><span></span></div>'+
  '<div class="pip"><video playsinline muted autoplay></video><canvas></canvas></div><div class="setmsg"><b id="csm"></b><span id="css2"></span><button id="crt"></button></div><div class="dbg" id="cdbg"></div>'+
  '<div class="res" id="cres"></div></div>';
 document.body.appendChild(el);const $=id=>el.querySelector('#'+id);const video=el.querySelector('video'),cv=el.querySelector('canvas'),cx=cv.getContext('2d');
 if(!TEMPO[opt.tempo])opt.tempo='calm';let T=TEMPO[opt.tempo];const dbg=/camdbg/.test(location.search)||!!window.__CAMDBG;
 const st={mode,ph:'load',left:CFG.len,paused:false,buf:[],m:null,fresh:false,stats:{},by:{},ok:0,n:0,cur:null,next:0,low:0,alive:true,events:[],punches:[],log:[],t:0,fr:0};
 window.__cam=st;let stream=null,pose=null,fig=null,wl=null,raf=0,lastV=-1,lastP=0,cueOwn='';
 const setMsg=(a,b)=>{$('csm').textContent=a;$('css2').textContent=b||''};
 const cue=(txt,own)=>{$('ccue').textContent=txt;cueOwn=txt?own||'':''};
 const big=(txt,cls)=>{$('cfb').className='fb'+(cls?' '+cls:'');$('cfb').textContent=txt};
 const tel=s=>{$('ctl').classList.toggle('kon',s==='l');$('ctr').classList.toggle('kon',s==='r')};
 /* the verdict: big, in the middle, with a colour flash, at the moment the punch arrives; it clears itself */
 const verdict=(ok,title,sub,dur)=>{const v=$('cvd');v.className='vd kon '+(ok?'kok':'no');v.firstChild.textContent=title;v.lastChild.textContent=sub||'';st.vdT=st.t+(dur||1.4);
  const f=$('cfl');f.className='flash '+(ok?'kok':'hit');setTimeout(()=>{if(st.alive)f.className='flash'},450);try{beep&&beep(1,ok?1040:180)}catch(e){}};
 const clearVerdict=()=>{$('cvd').className='vd';st.vdT=0};
 const close=()=>{st.alive=false;cancelAnimationFrame(raf);try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}try{killFig&&fig&&killFig(fig)}catch(e){}try{wl&&wl.release()}catch(e){}el.remove();if(window.__cam===st)window.__cam=null};
 $('cx').onclick=()=>{if((st.n>0||(st.atk&&st.atk.n>0))&&st.ph!=='done'&&st.ph!=='err')finish();else close()};
 const resume=()=>{const now=performance.now()/1000,d=now-st.pt;st.paused=false;st.rs=0;$('cps').textContent='❚❚';if(fig)fig.paused=false;st.next+=d;const c=st.cur;if(c){for(const k of ['tc','t0','imp','end','vt'])if(c[k])c[k]+=d}st.buf.length=0;big('');cue('')};
 $('cps').onclick=()=>{if(st.ph!=='run')return;const now=performance.now()/1000;
  if(!st.paused){st.paused=true;st.rs=0;st.pt=now;$('cps').textContent='▶';if(fig)fig.paused=true;tel('');big('');cue(L('Duraklatıldı','Paused'),'pause')}
  else if(st.rs){st.rs=0;big('');cue(L('Duraklatıldı','Paused'),'pause')}
  else{st.rs=now+3;cue(L('Yerine geç, gardını al.','Get back in place, guard up.'),'pause')}};
 /* 🐢 / 🐇: one tempo down or up, from the next punch on; it is remembered like the choice on the start sheet */
 const TN=tempoNames(L);const showTempo=()=>{$('ctn').textContent=TN[opt.tempo]};showTempo();
 const setTempo=d=>{const i=Math.max(0,Math.min(ORD.length-1,ORD.indexOf(opt.tempo)+d));if(ORD[i]===opt.tempo)return;opt.tempo=ORD[i];T=TEMPO[opt.tempo];S.set('camTempo',opt.tempo);showTempo();try{beep&&beep(1,d>0?990:520)}catch(e){}};
 $('csl').onclick=()=>setTempo(-1);$('cfa').onclick=()=>setTempo(1);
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
  if(!fig){fig=newFig($('cfig'),{opp:true,view:'p',mirror:false});fig.speed=1}
  st.ph='setup';st.hold=0;st.hw=0;st.lf=performance.now()/1000;if(!looping){looping=true;loop()}}
 $('crt').onclick=()=>{if(st.ph==='err'||st.ph==='load'){busy=false;boot()}else{busy=false;recover()}};
 const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 /* setup: the outline to stand in (head, shoulders, body); green once the framing is right */
 function drawOutline(W,H,ok){const sh=(arms?0.19:0.22)*W,hx=W/2,hy=H*0.3,r=sh*0.36,sy=hy+r+sh*0.22,b=Math.min(H*0.97,sy+sh*1.7);cx.save();cx.strokeStyle=ok?'#5fe39a':'#ffffffd0';cx.lineWidth=Math.max(4,W/70);cx.lineJoin='round';if(!ok)cx.setLineDash([W/26,W/40]);
  cx.beginPath();cx.arc(hx,hy,r,0,7);cx.stroke();cx.beginPath();cx.moveTo(hx-sh*0.62,b);cx.lineTo(hx-sh*0.66,sy+sh*0.2);cx.quadraticCurveTo(hx-sh*0.64,sy,hx-sh*0.3,sy-sh*0.06);cx.lineTo(hx+sh*0.3,sy-sh*0.06);cx.quadraticCurveTo(hx+sh*0.64,sy,hx+sh*0.66,sy+sh*0.2);cx.lineTo(hx+sh*0.62,b);cx.stroke();cx.restore()}
 function drawPip(lm){const W=video.videoWidth||480,H=video.videoHeight||640;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cx.clearRect(0,0,W,H);if(st.ph==='setup')drawOutline(W,H,st.hold>0);if(!lm)return;cx.strokeStyle='#fff';cx.lineWidth=Math.max(3,W/80);cx.lineCap='round';
  const P=i=>[lm[i].x*W,lm[i].y*H];const ln=(a,b)=>{const p=P(a),q=P(b);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke()};
  [[11,12],[11,13],[13,15],[12,14],[14,16]].forEach(([a,b])=>ln(a,b));const n=P(0),r=Math.hypot(P(7)[0]-P(8)[0],P(7)[1]-P(8)[1])*0.75;cx.beginPath();cx.arc(n[0],n[1],Math.max(8,r),0,7);cx.stroke()}
 const gapT=()=>(T.gap[0]+Math.random()*(T.gap[1]-T.gap[0]))*(mix?0.6+Math.random():1); // mixed: uneven pauses
 const tooClose=m=>m.sw/m.W>(arms?TH.nearRunAtk:TH.nearRun);

 /* ===== defence ===== */
 /* straight punches come twice as often as hooks; the punch that gave trouble last time comes more often still */
 const last=S.get('camLast',null);const PUNS=opt.pun&&opt.pun.length?PUN.filter(k=>opt.pun.includes(k)):PUN;const types=[];for(const k of PUNS){types.push(k);if(k==='1'||k==='2')types.push(k)}
 if(!atk&&last&&last.weak&&PUNS.includes(last.weak))types.push(last.weak,last.weak);
 const SER=opt.series===undefined?SERIES.filter(q=>SER_DEF.includes(q.join(''))):(opt.series||[]),serMode=!SER.length?'none':opt.from==='start'?'start':'after';
 /* He steps in (the warning), the glove travels to the lens, and the verdict comes as it lands. A series is judged punch by punch
    against the stance before its first punch. Series come from the start, or (default) after three single punches defended in a row,
    and then two series lost send him back to single punches. No series chosen: single punches only. */
 const Dz={len:serMode==='start'?2:1,clean:0,fail:0,best:1,full:0,cn:0};st.def=Dz;
 function arm(t0){const c=st.cur,k=c.seq[c.i],tv=T.trav||FG.hit(k);Object.assign(c,{k,t0,trav:tv,imp:t0+tv,end:t0+tv+T.late,played:false,ret:false,run:{},seen:{},how:null,early:null});
  st.events.push({k,t:+st.t.toFixed(2),i:c.i,of:c.seq.length});if(T.name){tel(SIDE[k]);big(X(NAME[k]))}}
 function startPunch(now){const B=baseline(st.buf.slice(-8));if(!B)return false;const seq=Dz.len>=2&&SER.length?SER[Math.floor(Math.random()*SER.length)]:[types[Math.floor(Math.random()*types.length)]];
  st.cur={kind:'def',seq,i:0,B,tc:now,done:false,hits:0};if(seq.length>1)Dz.cn++;clearVerdict();cue('');$('cch').innerHTML='';arm(now+T.step);fig.dolly(1,T.step);return true}
 function settle(ok){const c=st.cur;c.vt=st.t;tel('');big('');const s=st.stats[c.k]||(st.stats[c.k]={n:0,ok:0});s.n++;st.n++;const last=c.i>=c.seq.length-1,dur=last?1.4:Math.max(0.4,Math.min(0.9,T.cmb-0.25));
  if(ok){s.ok++;st.ok++;st.by[c.how]=(st.by[c.how]||0)+1;verdict(true,L('SAVUNDUN','DEFENDED'),X(DNAME[c.how]),dur)}
  else{c.hits++;verdict(false,L('YEDİN','HIT'),X(NAME[c.k])+(last?' · '+(c.early&&c.early!=='blkL'&&c.early!=='blkR'?L('erken, yumruğu bekle','too early, wait for the punch'):X(HINT[c.k])):''),dur)}
  const e=st.events[st.events.length-1];e.ok=ok?1:0;e.how=ok?c.how:(c.early?'early:'+c.early:null);e.dt=+(st.t-c.t0).toFixed(2);
  if(!last){c.i++;arm(Math.max(st.t+0.05,c.imp+T.cmb-(T.trav||FG.hit(c.seq[c.i]))));return}
  c.done=true;
  if(c.seq.length>1){if(c.hits===0){Dz.full++;Dz.fail=0}else Dz.fail++}
  if(serMode==='after'){if(c.seq.length===1){if(ok){if(++Dz.clean>=3){Dz.len=2;Dz.best=2;Dz.clean=0;Dz.fail=0}}else Dz.clean=0}else if(Dz.fail>=2){Dz.len=1;Dz.fail=0;Dz.clean=0}}
  /* mixed: an exchange you defended completely often leaves him open; he stays close and the chain comes as soon as you are back in your stance */
  st.open=mix&&c.hits===0&&Math.random()<0.6;st.nk=st.open?'atk':null;
  if(st.open)st.next=st.t+0.4;else{fig.dolly(0,0.45);st.next=st.t+gapT()+(c.hits?0.6:0)}st.buf.length=0}
 function stepDef(now,dt,m){const c=st.cur;
  if(c&&!c.done){
   if(!c.played&&now>=c.t0){c.played=true;fig.speed=FG.hit(c.k)/c.trav;fig.play(c.k,{aim:AIM[c.k]})}
   if(c.played&&!c.ret&&now>=c.imp){c.ret=true;fig.speed=1.15}
   if(st.fresh&&m){const d=detect(m,c.B);st.d=d;if(d.bad)c.run={};else{const inWin=now>=c.imp-TH.pre;
     for(const key of OKBY[c.k]){c.run[key]=d[key]?(c.run[key]||0)+1:0;if(c.run[key]>=TH.hold){if(inWin)c.seen[key]=1;else c.early=key}}
     c.how=OKBY[c.k].find(key=>c.seen[key])||null}}
   else if(st.fresh&&!m)c.run={};
   if(c.how&&now>=c.imp)settle(true);else if(now>=c.end)settle(false);return}
  if(st.left<=0){if(!c||now>c.vt+1.2)finish();return}
  if(!m){if(now>st.next+1.5&&!cueOwn)cue(L('Kadraja gir','Step into the picture'),'frame');return}
  if(cueOwn==='frame')cue('');
  const low=m.lw.y>m.sy+TH.guardLow*m.sw&&m.rw.y>m.sy+TH.guardLow*m.sw;
  if(low){st.low+=dt;if(st.low>1.2&&!cueOwn)cue(L('Gard!','Guard up!'),'guard')}else{st.low=0;if(cueOwn==='guard')cue('')}
  const cl=tooClose(m);if(cl)cue(L('Geri adım at','Step back'),'near');else if(cueOwn==='near')cue('');
  if(now>=st.next&&!cl&&(still(st.buf)||now>st.next+1.5))startPunch(now)}

 /* ===== attack ===== */
 const chain=opt.chain&&opt.chain.length?opt.chain:chainOf(S);const A={len:1,clean:0,fail:0,full:0,best:1,n:0,okn:0,pd:new PunchDetector(),lastPunch:0};st.atk=A;
 const chips=(seq,idx,cls)=>{$('cch').innerHTML=seq.map((k,i)=>'<div class="kch '+(i<idx?'hit':cls&&i>=idx?cls:i===idx?'now':'')+'"><b>'+lab(k)+'</b><small>'+X(NAME[k])+'</small></div>').join('')};
 function startCall(now){const seq=chain.slice(0,A.len);const win=T.aBase+T.aPer*seq.length;
  st.cur={kind:'atk',seq,hands:seq.map(k=>HAND[k]),tc:now,end:now+win,idx:0,done:false,wrong:0};st.events.push({seq:seq.join(''),t:+now.toFixed(2)});
  clearVerdict();cue('');chips(seq,0);fig.speed=1;if(fig.nu<0.95)fig.dolly(1,0.35);fig.play('o_open');try{beep&&beep(1,880)}catch(e){}}
 function settleCall(ok){const c=st.cur;c.done=true;c.vt=st.t;A.n++;if(!mix)st.n++;const n=c.seq.length;
  if(ok){A.okn++;if(!mix)st.ok++;A.clean++;A.fail=0;if(n===chain.length)A.full++;chips(c.seq,n);verdict(true,L('TAMAM','GOOD'),c.seq.map(lab).join(' – '));
   if(A.clean>=2&&A.len<chain.length){A.len++;A.clean=0;A.best=Math.max(A.best,A.len)}}
  else{A.fail++;A.clean=0;chips(c.seq,c.idx,'miss');verdict(false,L('EKSİK','NOT ALL'),c.idx+' / '+n+' '+L('görüldü','seen'));if(A.fail>=2&&A.len>1){A.len--;A.fail=0}}
  const e=st.events[st.events.length-1];e.ok=ok?1:0;e.seen=c.idx;e.wrong=c.wrong;e.dt=+(st.t-c.tc).toFixed(2);
  try{fig.play('idle')}catch(_){}st.next=st.t+gapT();if(mix){fig.dolly(0,0.45);st.open=false;st.nk=null;st.buf.length=0}}
 const feed=(now,m)=>{const evs=st.fresh?A.pd.feed(now,m):[];for(const ev of evs){A.lastPunch=now;st.pe=(st.pe||0)+1;st.lastEv=ev;st.punches.push([+(now-st.t0r).toFixed(2),ev.hand,ev.why])}return evs};
 function stepAtk(now,dt,m,evs0){const c=st.cur;const evs=evs0||feed(now,m);
  if(c&&!c.done){
   for(const ev of evs){if(c.idx>=c.seq.length)break;if(ev.hand===c.hands[c.idx]){c.idx++;chips(c.seq,c.idx);try{beep&&beep(1,1320)}catch(e){}}else c.wrong++}
   if(c.idx>=c.seq.length)settleCall(true);else if(now>=c.end)settleCall(false);return}
  if(c&&c.done&&now>c.vt+1.3&&$('cch').innerHTML)$('cch').innerHTML='';
  if(st.left<=0){if(!c||now>c.vt+1.2)finish();return}
  if(!m){if(now>st.next+1.5&&!cueOwn)cue(L('Kadraja gir','Step into the picture'),'frame');return}
  if(cueOwn==='frame')cue('');
  const cl=tooClose(m);if(cl)cue(L('Geri adım at — kolların sığsın','Step back — leave room for your arms'),'near');else if(cueOwn==='near')cue('');
  if(now>=st.next&&!cl&&now-A.lastPunch>0.5)startCall(now)}

 /* ===== mixed: he attacks and he opens up, as in sparring =====
    Your punches are watched all round, so the detector keeps its resting values; they only count while a chain is on screen.
    What comes next is decided once (st.nk): an opening after a defended exchange, otherwise one time in four he opens up, else he attacks. */
 function stepMix(now,dt,m){const evs=feed(now,m),c=st.cur;
  if(c&&!c.done){if(c.kind==='atk')stepAtk(now,dt,m,evs);else stepDef(now,dt,m);return}
  if(c&&c.kind==='atk'&&now>c.vt+1.3&&$('cch').innerHTML)$('cch').innerHTML='';
  if(st.left<=0){if(!c||now>c.vt+1.2)finish();return}
  if(!m){if(now>st.next+1.5&&!cueOwn)cue(L('Kadraja gir','Step into the picture'),'frame');return}
  if(cueOwn==='frame')cue('');
  const low=m.lw.y>m.sy+TH.guardLow*m.sw&&m.rw.y>m.sy+TH.guardLow*m.sw;
  if(low){st.low+=dt;if(st.low>1.2&&!cueOwn)cue(L('Gard!','Guard up!'),'guard')}else{st.low=0;if(cueOwn==='guard')cue('')}
  const cl=tooClose(m);if(cl)cue(L('Geri adım at — kolların sığsın','Step back — leave room for your arms'),'near');else if(cueOwn==='near')cue('');
  if(now<st.next||cl||!(still(st.buf)||now>st.next+1.2))return;
  if(!st.nk)st.nk=Math.random()<0.25?'atk':'def';
  if(st.nk==='atk'){if(now-A.lastPunch>(st.open?0.3:0.5)){startCall(now);st.nk=null}}else if(startPunch(now))st.nk=null}

 /* ===== end of the round ===== */
 function shareData(){const blob=new Blob([JSON.stringify({v:VER,mode,tempo:opt.tempo,W:video.videoWidth,H:video.videoHeight,ua:navigator.userAgent,th:TH,events:st.events,punches:st.punches,
   cols:['t','nx','ny','sw','sx','sy','lwx','lwy','rwx','rwy','lgx','lgy','rgx','rgy','lex','ley','rex','rey','extL','extR','faL','faR'],log:st.log})],{type:'application/json'});
  const name='boks-kamera-'+mode+'.json';try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:name}).catch(()=>{});return}}catch(e){}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
 function finish(){st.ph='done';tel('');try{stream.getTracks().forEach(t=>t.stop())}catch(e){}el.className='done';try{beep&&beep(2,660)}catch(e){}
  /* one line on how it went and one thing to work on next: no score table, no streaks (spec) */
  let body,weak=null,wr=2;if(!atk){for(const k in st.stats){const q=st.stats[k];if(q.ok/q.n<wr){wr=q.ok/q.n;weak=k}}if(wr>=1)weak=null;
   S.set('camLast',{d:Date.now(),n:st.n,ok:st.ok,weak,tempo:opt.tempo,two:Dz.cn?[Dz.full,Dz.cn]:null})}
  if(arms&&A.full>=3&&!opt.chain)S.set('camAtk',((S.get('camAtk',0)|0)+1)%CHAINS.length);
  const reach=L('Ulaştığın zincir','You reached')+': <b>'+chain.slice(0,A.best).map(lab).join(' – ')+'</b>',ser=Dz.cn?'<br>'+L('Seri','Series')+': <b>'+Dz.full+' / '+Dz.cn+'</b> '+L('tam savunuldu','fully defended'):'';
  if(atk)body='<div class="mut">'+L('Kameralı atak','Camera attack')+'</div><h2>'+st.ok+' / '+st.n+'</h2><div class="mut">'+L('seri tam geldi','chains came complete')+'</div>'+
    '<div class="weak">'+reach+(A.full>=3?'<br>'+(opt.chain?L('Zincir oturdu.','This chain is in.'):L('Zincir oturdu; bir dahaki tur yeni zincir.','This chain is in; next round a new one.')):A.best<chain.length?'<br>'+L('Sıradaki halka','Next link')+': <b>'+lab(chain[A.best])+'</b> ('+X(NAME[chain[A.best]])+')':'')+'</div>';
  else if(mix)body='<div class="mut">'+L('Kameralı karışık','Camera sparring')+'</div><h2>'+st.ok+' / '+st.n+'</h2><div class="mut">'+L('yumruğu savundun','punches defended')+'</div>'+
    '<div class="weak">'+L('Atak','Attack')+': <b>'+A.okn+' / '+A.n+'</b> '+L('seri tam geldi','chains came complete')+' · '+reach+ser+(weak?'<br>'+L('Sıradaki odak','Next focus')+': <b>'+X(NAME[weak])+'</b> · '+X(HINT[weak]):'')+'</div>';
  else body='<div class="mut">'+L('Kameralı savunma','Camera defence')+'</div><h2>'+st.ok+' / '+st.n+'</h2><div class="mut">'+L('yumruğu savundun','punches defended')+'</div>'+
    '<div class="weak">'+(weak?L('Sıradaki odak','Next focus')+': <b>'+X(NAME[weak])+'</b><br>'+X(HINT[weak]):(st.n?L('Hepsini savundun. Bir üst tempoyu dene.','You defended them all. Try one tempo up.'):L('Yumruk atılmadı.','No punches were thrown.')))+ser+'</div>';
  $('cres').innerHTML=body+'<button class="y" id="cag">'+L('Tekrar','Again')+'</button><button class="g" id="cdn">'+L('Bitir','Done')+'</button><button class="lnk" id="csh">'+L('Ayar verisini paylaş (görüntü içermez)','Share tuning data (no pictures)')+'</button>';
  $('cag').onclick=()=>{close();runCam(env,opt)};$('cdn').onclick=close;$('csh').onclick=shareData}

 /* ===== the loop ===== */
 function loop(){if(!st.alive)return;raf=requestAnimationFrame(loop);const now=performance.now()/1000;const dt=Math.min(0.1,now-(st.t||now));st.t=now;st.fresh=false;
  if(st.vdT&&now>st.vdT)clearVerdict();
  if(video.readyState>=2&&(vfcN>3?vfc:video.currentTime!==lastV)&&!trackDead()&&now-lastP>0.045){vfc=false;lastV=video.currentTime;lastP=now;let lm=null,w3=null;try{const r=pose.detectForVideo(video,performance.now());lm=r.landmarks&&r.landmarks[0];w3=r.worldLandmarks&&r.worldLandmarks[0]}catch(e){st.perr=String(e)}
   const m=st.m=measure(lm,video.videoWidth||480,video.videoHeight||640,w3);st.fresh=true;st.fr++;drawPip(lm);
   if(m&&!(st.cur&&!st.cur.done)){st.buf.push(m);if(st.buf.length>24)st.buf.shift()}
   if(m&&st.ph==='run'&&st.log.length<4000){const r=Math.round;st.log.push([+(now-st.t0r).toFixed(2),r(m.nx),r(m.ny),r(m.sw),r(m.sx),r(m.sy),r(m.lw.x),r(m.lw.y),r(m.rw.x),r(m.rw.y),r(m.lg.x),r(m.lg.y),r(m.rg.x),r(m.rg.y),r(m.le.x),r(m.le.y),r(m.re.x),r(m.re.y),+m.extL.toFixed(2),+m.extR.toFixed(2),r(m.faL),r(m.faR)])}}
  /* camera watchdog: iOS can freeze or stop the picture (a call, Siri, speech, the camera button in the status bar) */
  if(st.fresh){st.lf=now;if(st.stalled){st.stalled=false;st.rec=0;showRetry(false)}}
  else if(!st.paused&&now-st.lf>0.8&&(st.ph==='setup'||st.ph==='count'||st.ph==='run')){const stall=now-st.lf;st.m=null;
   if(!st.stalled){st.stalled=true;st.stalls=(st.stalls||0)+1;const c=st.cur;if(c&&!c.done){st.events.pop();if(c.kind==='def'&&c.seq.length>1)Dz.cn--;st.cur=null}st.open=false;st.nk=null;tel('');big('');cue('');clearVerdict();$('cch').innerHTML='';st.ph='setup';st.hold=0;st.ft=0;st.hw=0;el.className='setup';drawPip(null);try{fig&&fig.dolly(0,0.3)}catch(e){}}
   if(video.paused&&now-(st.lp||0)>0.6){st.lp=now;video.play().catch(()=>{})}
   if(stall>2.5&&now-(st.lr||0)>6&&(st.rec||0)<4)recover();
   setMsg(L('Kamera görüntü vermiyor','No picture from the camera'),(stall>6?L('iPhone kamerayı durdurmuş olabilir. Uygulamayı tamamen kapatıp yeniden aç.','iOS may have stopped the camera. Close the app completely and open it again.'):L('Yeniden deniyorum…','Trying again…'))+' ['+camState()+(st.cerr?' '+st.cerr:'')+']');showRetry(stall>4);
   $('ctm').textContent=fmt(st.left);return}
  const m=st.m;
  if(st.ph==='setup'){$('ctm').textContent=fmt(st.left);if(!st.fresh)return;let f=framing(m,arms?TH.nearAtk:TH.near);
   /* gloves up and in the picture before the bell: asked for during the first 4 s of good framing only, so a camera that cannot see the hands never blocks the round */
   if(f==='ok'&&!atk){const up=g=>g.v>0.5&&g.y<m.sy+TH.guardLow*m.sw;if(!st.hw)st.hw=now;if(up(m.lw)&&up(m.rw))st.hm=now;else if(now-st.hw<4){if(now-(st.hm||st.hw)>0.5)setMsg(L('Gardını al.','Guard up.'),L('İki eldiven de çenenin önünde, kadrajda olsun.','Both gloves in front of your chin, in the picture.'));st.ft=now;return}}
   if(f==='ok'){st.hold+=now-(st.ft||now);setMsg(L('Böyle kal.','Hold it.'),L('Gardını al, kıpırdama.','Guard up, stay still.'));if(st.hold>1.3){st.ph='count';st.cd=4;el.className='';try{beep&&beep(1,660)}catch(e){}}}
   else{st.hold=0;const M={none:[L('Çizginin içine gir.','Stand in the outline.'),L('Telefonu dik koy; başın ve omuzların görünsün.','Stand the phone upright; head and shoulders in view.')],near:[L('Geri adım at.','Step back.'),arms?L('Kolların kadraja sığsın.','Leave room for your arms.'):L('Sağa sola kaçacak yer kalsın.','Leave room to move to both sides.')],
     far:[L('Biraz yaklaş.','Come a bit closer.'),''],side:[L('Ortaya geç.','Move to the middle.'),''],high:[L('Küçük bir adım geri.','Small step back.'),L('Başının üstünde boşluk kalsın.','Leave some space above your head.')],low:[L('Telefonu biraz yükselt.','Raise the phone a little.'),L('Eğilince de görünmelisin.','You should stay in view when you duck.')]}[f];setMsg(M[0],M[1])}
   st.ft=now;return}
  if(st.ph==='count'){st.cd-=dt;if(arms&&st.fresh)A.pd.feed(now,m);big(st.cd>0.05?String(Math.ceil(st.cd)):'');cue(st.cd>0.05?X(FOCUS[mode]):'','count');$('ctm').textContent=fmt(st.left);
   if(st.cd<=0){st.ph='run';st.next=now+1.2;st.buf.length=0;if(!st.t0r)st.t0r=now;big('');cue('');try{beep&&beep(2,880)}catch(e){}}return}
  if(st.ph==='run'&&st.paused&&st.rs){const r=st.rs-now;if(r<=0)resume();else big(String(Math.ceil(r)))}
  if(st.ph!=='run'||st.paused)return;
  st.left-=dt;$('ctm').textContent=fmt(st.left);
  if(mix)stepMix(now,dt,m);else if(atk)stepAtk(now,dt,m);else stepDef(now,dt,m);
  if(dbg){const d=st.d,e=st.lastEv;$('cdbg').textContent=(d&&!atk?'dx '+d.dx.toFixed(2)+'\ndy '+d.dy.toFixed(2)+'\nr  '+d.r.toFixed(2)+' e '+d.re.toFixed(2)+'\n'+KEYS.filter(k=>d[k]).join(' ')+'\n':'')+(atk?'punches '+(st.pe||0)+(e?'\nlast '+e.hand+' '+e.why+' fa'+e.fa+' ex'+e.ex:'')+'\n':'')+'fps '+(st.fr/Math.max(1,now-(st.tdb||(st.tdb=now)))).toFixed(0)}}
 boot()}
