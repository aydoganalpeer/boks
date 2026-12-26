/* 3D boxer v11: a Mixamo character (boxer.glb) driven by motion-capture clips (moves.bin) plus small procedural overlays.
   Fighter frame: faces +Z, up +Y, fighter's left = +X. Orthodox stance. Scene units: metres (bones are in cm). */
import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {clone as skClone} from './SkeletonUtils.js';

let BASE=null,MOVES=null,ALL=null,D=null;
const MODEL='boxer.glb',REFHIP=104.3; // moves were recorded on a skeleton whose hips rest at 104.3 cm
const bn=n=>n.replace(/^mixamorig\d*:?/,'');
/* Any Mixamo character works: re-express its skeleton with world-aligned bones in cm (T-pose kept), which is the frame the moves are stored in. */
function normalizeRig(base){base.updateMatrixWorld(true);const bones=[];base.traverse(n=>{if(n.isBone)bones.push(n)});const hips=bones.find(b=>bn(b.name)==='Hips');
 const wp=new Map();bones.forEach(b=>wp.set(b,b.getWorldPosition(new THREE.Vector3())));
 // what each bone does to its vertices at rest (keeps any de-quantisation baked into the bind matrices)
 const sk=new Map();base.traverse(n=>{if(n.isSkinnedMesh&&!sk.has(n.skeleton))sk.set(n.skeleton,n.skeleton.bones.map((b,i)=>b.matrixWorld.clone().multiply(n.skeleton.boneInverses[i])))});
 const rig=new THREE.Group();rig.name='rig';rig.scale.setScalar(0.01);base.add(rig);const hp=wp.get(hips).clone();rig.add(hips);
 for(const b of bones){b.quaternion.identity();b.scale.setScalar(1);if(b===hips)b.position.copy(hp).multiplyScalar(100);else b.position.copy(wp.get(b)).sub(wp.get(b.parent)).multiplyScalar(100)}
 base.updateMatrixWorld(true);for(const [k,M] of sk)k.bones.forEach((b,i)=>k.boneInverses[i].copy(b.matrixWorld).invert().multiply(M[i]));return hips.position.y}
const loadBase=()=>BASE||(BASE=new Promise((res,rej)=>new GLTFLoader().load(MODEL,g=>{try{g.scene.userData.hipY=normalizeRig(g.scene);res(g.scene)}catch(e){rej(e)}},undefined,rej)));
const loadMoves=()=>MOVES||(MOVES=fetch('moves.bin').then(r=>{if(!r.ok)throw new Error('moves');return r.arrayBuffer()}).then(parseMoves));
const loadAll=()=>ALL||(ALL=Promise.all([loadBase(),loadMoves()]).then(([base,mv])=>{mv.off={};base.traverse(n=>{if(n.isBone)mv.off[bn(n.name)]=n.position.clone()});
 D=mv;D.k=base.userData.hipY/REFHIP;D.ang0=0;D.ang0=stance(D.C[CFG.idle[0]],0).ang;return base}).catch(e=>{ALL=BASE=MOVES=null;throw e}));
function parseMoves(ab){const dv=new DataView(ab),jl=dv.getUint32(0,true);const J=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,jl)));
 const base=4+jl,B=J.bones.length,C={},bi={};J.bones.forEach((b,i)=>bi[b]=i);
 for(const c of J.clips){const o=base+c.off;C[c.id]={id:c.id,n:c.n,pos:new Float32Array(ab,o,c.n*3),q:new Int16Array(ab,o+c.n*12,c.n*B*4)}}
 return {fps:J.fps,bones:J.bones,B,C,bi}}

/* ---------- move table ----------
 parts: [clip, firstFrame, lastFrame, rate]   t:1 = travels (feet end somewhere else)   turn:1 = facing changes
 ov: procedural overlay keyframes [[params, seconds], ...] on top of the clip (or of the guard when there are no parts)
 overlay params: x (to fighter's left), z (forward), d (drop), lean (forward), bend (+ = towards lead side), tw (twist),
                 L/R: glove target relative to the head [left, up, forward] in metres, la/ra: glove offset added to where it is */
const Z0={x:0,z:0,d:0,lean:0,bend:0,tw:0};
const HL=[0.105,0.03,0.085],HR=[-0.105,0.03,0.075]; // glove beside the temple (lead / rear)
const SHL=[0.075,0.07,0.11],SHR=[-0.075,0.07,0.10]; // both gloves in front of the forehead
export const M={
 // punches: [clip, first frame, last frame, rate, flags]  flags: t = feet travel, r = facing changes
 '1':{p:[['jab',4,24,1.15]]},'2':{p:[['cross',9,38,1.35]]},'3':{p:[['lhook',4,27,1.15]]},'4':{p:[['rhook',1,29,1.3]]},
 '5':{p:[['lupper',8,36,1.35]]},'6':{p:[['rupper',7,33,1.3]]},
 '1b':{p:[['bjab2',5,27,1.15]]},'2b':{p:[['bcross',7,36,1.35]]},'3b':{p:[['blhook',12,48,1.5]]},
 // feet
 step:{p:[['stepF',0,30,1.25,'t']]},out:{p:[['stepB',0,27,1.15,'t']]},left:{p:[['stepL',0,24,1.05,'t']]},right:{p:[['stepR',0,26,1.1,'t']]},
 pivot:{p:[['pivL',0,38,1.15,'tr']]},launch:{p:[['stepF',0,30,1.55,'t']]},
 feint:{ov:[[{z:0.09,d:0.05,lean:0.12,la:[0,0,0.08]},.11],[Z0,.17]]},fl:{ov:[[{x:0.11,d:0.05,bend:0.14},.11],[Z0,.16]]},fr:{ov:[[{x:-0.11,d:0.05,bend:-0.14},.11],[Z0,.16]]}, // fake start: forward, to his left, to his right
 back:{ov:[[{z:-0.13,lean:-0.14,d:0.03},.17],[Z0,.24]]},lean:{ov:[[{z:-0.15,lean:-0.2,d:0.02},.2],[Z0,.26]]},
 // defence: small body mechanics on top of the recorded guard, feet stay planted
 slip:{ov:[[{x:-0.13,bend:-0.42,d:0.11,lean:0.12,tw:-0.18},.17],[Z0,.23]]},
 roll:{ov:[[{x:-0.11,d:0.13,bend:-0.22,lean:0.1},.13],[{x:0,d:0.29,lean:0.3},.14],[{x:0.12,d:0.13,bend:0.22,lean:0.1},.14],[Z0,.2]]},
 duck:{ov:[[{d:0.29,lean:0.32},.18],[Z0,.24]]},
 din:{ov:[[{d:0.27,lean:0.3,z:0.12},.18],[Z0,.22]]},dout:{ov:[[{d:0.27,lean:0.3,z:-0.12},.18],[Z0,.22]]},
 parry:{ov:[[{ra:[0.11,-0.03,0.15]},.09],[Z0,.16]]},
 blk1:{ov:[[{R:HR,bend:-0.07,tw:0.1,d:0.02},.13],[Z0,.2]]},blk2:{ov:[[{L:HL,bend:0.07,tw:-0.1,d:0.02},.13],[Z0,.2]]},
 blk:{ov:[[{R:HR,bend:-0.07,tw:0.1,d:0.02},.12],[Z0,.1],[{L:HL,bend:0.07,tw:-0.1,d:0.02},.12],[Z0,.18]]},
 // opponent "openings"
 o_far:{p:[['stepB',0,27,1,'t'],['bidle',0,14,1],['stepF',0,30,1.1,'t']]},
 o_back:{p:[['stepB',0,27,1.2,'t'],['stepF',0,30,1.1,'t']]},
 o_in:{p:[['stepF',0,30,1.3,'t'],['jab',4,24,1.15],['stepB',0,27,1.1,'t']]},
 o_circle:{p:[['stepL',0,24,1,'t'],['stepL',0,24,1,'t'],['stepR',0,26,1,'t'],['stepR',0,26,1,'t']]},
 o_drop:{ov:[[{la:[0.06,-0.36,-0.04],ra:[-0.06,-0.36,0.0],lean:-0.03},.3],[{la:[0.06,-0.36,-0.04],ra:[-0.06,-0.36,0.0],lean:-0.03},.6],[Z0,.3]]},
 o_open:{ov:[[{la:[0.07,-0.4,-0.04],ra:[-0.07,-0.4,0.0],lean:-0.03},.22],[{la:[0.07,-0.4,-0.04],ra:[-0.07,-0.4,0.0],lean:-0.03},6],[Z0,.3]]}, // guard stays open until the next move (camera attack)
 o_shell:{ov:[[{L:SHL,R:SHR,d:0.07,lean:0.2},.25],[{L:SHL,R:SHR,d:0.07,lean:0.2},.6],[Z0,.3]]},
 o_ropes:{ov:[[{L:SHL,R:SHR,z:-0.2,lean:-0.2,d:0.08},.35],[{L:SHL,R:SHR,z:-0.2,lean:-0.2,d:0.08},.6],[Z0,.4]]},
 o_tired:{ov:[[{la:[0.05,-0.22,-0.02],ra:[-0.05,-0.22,0.0],lean:0.28,d:0.08},.5],[{la:[0.05,-0.24,-0.02],ra:[-0.05,-0.24,0.0],lean:0.3,d:0.1},.6],[Z0,.4]]},
 idle:{ov:[[{d:0.02},.45],[Z0,.45]]}
};
export const CFG={idle:['bidle',0,-1,0.85],yaw0:0,fade:0.09};

/* ---------- math helpers ---------- */
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();
const YA=new THREE.Vector3(0,1,0),_q=Q(),_q2=Q(),_v1=V(),_v2=V();
const cl=v=>v<0?0:v>1?1:v,sm=t=>t*t*(3-2*t),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const wpos=(b,o)=>b.getWorldPosition(o);
function setWQ(b,qW){b.parent.getWorldQuaternion(_q2);b.quaternion.copy(_q2.invert().multiply(qW));b.updateMatrixWorld(true)}
function aim(b,child,target){b.updateMatrixWorld(true);const bp=wpos(b,V()),cp=wpos(child,V());_v1.subVectors(cp,bp).normalize();_v2.subVectors(target,bp).normalize();const dq=Q().setFromUnitVectors(_v1,_v2);b.getWorldQuaternion(_q);setWQ(b,dq.multiply(_q))}
function rotW(b,axis,ang){if(!ang)return;b.getWorldQuaternion(_q);const r=Q().setFromAxisAngle(axis,ang);setWQ(b,r.multiply(_q))}
function ik(up,lo,end,T,pole){up.updateMatrixWorld(true);const S=wpos(up,V()),E0=wpos(lo,V()),H0=wpos(end,V());
 const a=S.distanceTo(E0),b=E0.distanceTo(H0);const Dv=V().subVectors(T,S);let d=Dv.length();d=Math.min(Math.max(d,Math.abs(a-b)+1e-3),(a+b)*0.999);
 const n=Dv.normalize();const c=(a*a+d*d-b*b)/(2*d),h=Math.sqrt(Math.max(0,a*a-c*c));
 const pv=pole.clone();pv.sub(n.clone().multiplyScalar(pv.dot(n)));if(pv.lengthSq()<1e-8)pv.set(0,0,1);pv.normalize();
 const E=S.clone().add(n.clone().multiplyScalar(c)).add(pv.multiplyScalar(h));const Tc=S.clone().add(n.multiplyScalar(d));
 aim(up,lo,E);aim(lo,end,Tc)}

/* ---------- clip sampling ---------- */
function sQ(c,f,bi,out){const B=D.B,i0=Math.max(0,Math.min(c.n-1,Math.floor(f))),i1=Math.min(c.n-1,i0+1),u=f-i0,a=(i0*B+bi)*4,b=(i1*B+bi)*4,q=c.q;
 let x=q[a]+(q[b]-q[a])*u,y=q[a+1]+(q[b+1]-q[a+1])*u,z=q[a+2]+(q[b+2]-q[a+2])*u,w=q[a+3]+(q[b+3]-q[a+3])*u;const l=Math.hypot(x,y,z,w)||1;return out.set(x/l,y/l,z/l,w/l)}
function sP(c,f,out){const i0=Math.max(0,Math.min(c.n-1,Math.floor(f))),i1=Math.min(c.n-1,i0+1),u=f-i0,p=c.pos;
 return out.set(p[i0*3]+(p[i1*3]-p[i0*3])*u,p[i0*3+1]+(p[i1*3+1]-p[i0*3+1])*u,p[i0*3+2]+(p[i1*3+2]-p[i0*3+2])*u).multiplyScalar(D.k)}
const _a=Q(),_b=Q(),_c=Q(),_p=V();
function ankle(c,f,side,out){const bi=D.bi,o=D.off;sQ(c,f,bi.Hips,_a);sQ(c,f,bi[side+'UpLeg'],_b);sQ(c,f,bi[side+'Leg'],_c);
 out.copy(o[side+'Foot']).applyQuaternion(_c).add(o[side+'Leg']).applyQuaternion(_b).add(o[side+'UpLeg']).applyQuaternion(_a).add(sP(c,f,_p));return out}
const _L=V(),_R=V();
function stance(c,f){ankle(c,f,'Left',_L);ankle(c,f,'Right',_R);return {mx:(_L.x+_R.x)/2,mz:(_L.z+_R.z)/2,ang:Math.atan2(_L.x-_R.x,_L.z-_R.z)}}
const SEG=new Map();
function seg(part){const [id,a0,b0,rate,fl]=part;const c=D.C[id];if(!c)return null;const a=a0<0?c.n-1+a0+1:a0,b=b0<0?c.n+b0:Math.min(b0,c.n-1);const key=id+'|'+a+'|'+b;let s=SEG.get(key);
 if(!s){const A=stance(c,a),Bn=stance(c,b);const rot=D.ang0-A.ang+CFG.yaw0;const ex=Bn.mx-A.mx,ez=Bn.mz-A.mz,cs=Math.cos(rot),sn=Math.sin(rot);
  s={c,a,b,rot,mx:A.mx,mz:A.mz,dx:ex*cs+ez*sn,dz:-ex*sn+ez*cs,dyaw:wrap(Bn.ang-A.ang)};SEG.set(key,s)}
 return Object.assign({rate:rate||1,t:/t/.test(fl||''),turn:/r/.test(fl||'')},s)}
function newPose(){return {hp:V(),hq:Q(),q:D.bones.map(()=>Q())}}
function evalSeg(S,f,R,out){const c=S.c,u=sm(cl((f-S.a)/Math.max(1,S.b-S.a)));sP(c,f,_p);
 let x=_p.x-S.mx,z=_p.z-S.mz,cs=Math.cos(S.rot),sn=Math.sin(S.rot),sx=x*cs+z*sn,sz=-x*sn+z*cs,yc=0;
 if(!S.t){sx-=u*S.dx;sz-=u*S.dz}
 if(!S.turn){yc=-u*S.dyaw;const c2=Math.cos(yc),s2=Math.sin(yc),tx=sx*c2+sz*s2;sz=-sx*s2+sz*c2;sx=tx}
 const c3=Math.cos(R.yaw),s3=Math.sin(R.yaw);out.hp.set(R.x*100+sx*c3+sz*s3,_p.y,R.z*100-sx*s3+sz*c3);
 sQ(c,f,0,_a);out.hq.setFromAxisAngle(YA,R.yaw+yc+S.rot).multiply(_a);
 for(let i=1;i<D.B;i++)sQ(c,f,i,out.q[i]);return out}
function endRoot(S,R){ // where the stance is after the segment
 let dx=S.t?S.dx:0,dz=S.t?S.dz:0,dy=S.turn?S.dyaw:0;if(!S.turn&&S.t){const c2=Math.cos(-S.dyaw),s2=Math.sin(-S.dyaw),tx=dx*c2+dz*s2;dz=-dx*s2+dz*c2;dx=tx}
 const c3=Math.cos(R.yaw),s3=Math.sin(R.yaw);R.x+=(dx*c3+dz*s3)/100;R.z+=(-dx*s3+dz*c3)/100;R.yaw=wrap(R.yaw+dy)}
function blend(a,b,w,out){out.hp.lerpVectors(a.hp,b.hp,w);out.hq.slerpQuaternions(a.hq,b.hq,w);for(let i=1;i<D.B;i++)out.q[i].slerpQuaternions(a.q[i],b.q[i],w);return out}
function copyPose(a,out){out.hp.copy(a.hp);out.hq.copy(a.hq);for(let i=1;i<D.B;i++)out.q[i].copy(a.q[i]);return out}

/* ---------- glove ---------- */
function makeGlove(col,side){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:col,roughness:0.32,metalness:0.05});
 const cuffM=new THREE.MeshStandardMaterial({color:0xf0f0ea,roughness:0.6});
 const body=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),m);body.scale.set(0.088,0.068,0.064);body.position.set(0.035,0.006,0);
 const cuff=new THREE.Mesh(new THREE.CylinderGeometry(0.047,0.05,0.075,20),cuffM);cuff.rotation.z=Math.PI/2;cuff.position.set(-0.055,0,0);
 const thumb=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),m);thumb.scale.set(0.045,0.026,0.026);thumb.position.set(0.02,-0.012,0.058*(side==='L'?1:-1));
 [body,cuff,thumb].forEach(x=>{x.castShadow=true;g.add(x)});return g}
function floorTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#262b32';x.fillRect(0,0,256,256);
 x.strokeStyle='#3a424d';x.lineWidth=3;x.strokeRect(0,0,256,256);x.strokeStyle='#2f363f';x.lineWidth=2;x.beginPath();x.moveTo(128,0);x.lineTo(128,256);x.moveTo(0,128);x.lineTo(256,128);x.stroke();
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(40,40);t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;return t}

/* ---------- viewer ---------- */
export const VIEWS={q:[-2.05,1.35,2.85],f:[0,1.25,3.6],s:[-3.6,1.25,0.3],o:[-0.75,1.4,3.6],c:[0.2,1.5,2.7],p:[0.08,1.42,2.45]}; // c: close, face to face; p: through your own eyes (camera mode)
/* view p: the camera stands where your head is, on the line his punches travel. He waits at arm's length plus a step (far) and steps in to throw (near). */
export const POV={near:1.75,ly:[1.03,1.27],fov:46,glove:1.1};
const QYPI=Q().setFromAxisAngle(YA,Math.PI);
export class Fig{
 constructor(el,o={}){this.el=el;this.opp=!!o.opp;this.speed=1;this.view=o.view||'q';this.mirror=o.mirror!==false&&!this.opp;this.alive=true;/* rate: a pace on top of speed, set from the round screen */this.ready=false;this.paused=false;
  this.R={x:0,z:0,yaw:0};this.queue=[];this.seg=null;this.ov=null;this.ct=V();this.cyaw=0;this.nu=0;this.dly=null;this.am=null;this.rate=1;
  const w=el.clientWidth||320,h=el.clientHeight||Math.round(w*0.9);
  this.r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});this.r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));this.r.setSize(w,h);this.r.outputColorSpace=THREE.SRGBColorSpace;
  this.r.shadowMap.enabled=true;el.innerHTML='';el.appendChild(this.r.domElement);this.r.domElement.style.cssText='display:block;width:100%;height:100%';
  this.scene=new THREE.Scene();this.scene.fog=new THREE.Fog(0x14171c,6,15);this.cam=new THREE.PerspectiveCamera(32,w/h,0.1,50);
  this.scene.add(new THREE.HemisphereLight(0xffffff,0x334455,1.5));const dl=new THREE.DirectionalLight(0xffffff,2.4);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);
  const sc=dl.shadow.camera;sc.left=-2;sc.right=2;sc.top=2.4;sc.bottom=-2;sc.near=0.5;sc.far=12;this.dl=dl;this.scene.add(dl,dl.target);
  const rim=new THREE.DirectionalLight(0x9fc4ff,0.9);rim.position.set(3,2.5,-2);this.scene.add(rim);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshStandardMaterial({map:floorTex(),roughness:1}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;this.floor=fl;this.scene.add(fl);
  this.setView(this.view);
  this._ro=new ResizeObserver(()=>this.resize());this._ro.observe(el);
  loadAll().then(base=>{if(!this.alive)return;
   const m=skClone(base);this.model=m;this.b={};m.traverse(n=>{if(n.isBone){const k=bn(n.name);this.b[k]=n;if(/Hand(Thumb|Index|Middle|Ring|Pinky)/.test(k))n.scale.setScalar(0.02)}});
   this.bl=D.bones.map(k=>this.b[k]);
   m.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;n.material=n.material.clone();if(this.opp)n.material.color.multiply(new THREE.Color(0.55,0.68,1.0))}});
   this.scene.add(m);
   const gc=this.opp?0x2f6fd6:0xd62f2f;this.gL=makeGlove(gc,'L');this.gR=makeGlove(gc,'R');this.scene.add(this.gL,this.gR);if(this.view==='p'){this.gL.scale.setScalar(POV.glove);this.gR.scale.setScalar(POV.glove)}
   this.out=newPose();this.from=newPose();this.cur=newPose();this.fw=1;
   this._idle(0);this.ready=true;this.last=performance.now();this.step(0);this.ct.set(this.R.x,0,this.R.z);this.cyaw=this.R.yaw;this.place();this.render();if(!this.manual)this.loop()})
  .catch(e=>{console.error(e);el.innerHTML='<div style="padding:20px;color:#9aa1ab;font-size:14px">3D model yüklenemedi</div>'});
 }
 setView(v){this.view=v;this.r.domElement.style.transform=(this.mirror&&v!=='s')?'scaleX(-1)':'';const fov=v==='p'?POV.fov:32;if(this.cam.fov!==fov){this.cam.fov=fov;this.cam.updateProjectionMatrix()}
  const g=v==='p'?POV.glove:1;if(this.gL){this.gL.scale.setScalar(g);this.gR.scale.setScalar(g)}this.place();this.render()}
 /* view p only: step in (to=1) or back out (to=0) over dur seconds */
 dolly(to,dur){this.dly={a:this.nu,b:to,t:0,d:Math.max(0.01,dur||0.01)}}
 place(){const pv=this.view==='p',c=VIEWS[this.view]||VIEWS.q,cs=Math.cos(this.cyaw),sn=Math.sin(this.cyaw),T=this.ct,cz=pv?c[2]+(POV.near-c[2])*this.nu:c[2];
  this.cam.position.set(T.x+c[0]*cs+cz*sn,c[1],T.z-c[0]*sn+cz*cs);const ly=pv?POV.ly[0]+(POV.ly[1]-POV.ly[0])*this.nu:this.view==='c'?1.22:this.view==='o'?1.05:0.92;if(pv)this.cam.lookAt(T.x,ly,T.z);else this.cam.lookAt(T.x+0.1*sn,ly,T.z+0.1*cs);
  if(this.dl){this.dl.position.set(T.x-1.6,4,T.z+3);this.dl.target.position.set(T.x,0,T.z);this.dl.target.updateMatrixWorld()}
  if(this.floor)this.floor.position.set(Math.round(T.x),0,Math.round(T.z))}
 resize(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.render()}
 render(){if(this.r&&this.alive)this.r.render(this.scene,this.cam)}
 /* --- sequencing --- */
 _begin(S,fade){if(this.seg){copyPose(this.out,this.from);this.fw=0;this.fd=fade}else this.fw=1;this.seg=S;this.f=S.a}
 _idle(fade){const S=seg(CFG.idle);S.idle=true;this._begin(S,fade)}
 /* o.aim=[x,y,z]: a point in the room (metres, his frame) the punching glove is steered to as the punch lands, so it arrives where the viewer's head is */
 play(tok,o){if(!this.ready)return;const m=M[tok];this.am=o&&o.aim&&HANDOF[tok]?{s:HANDOF[tok],T:V().fromArray(o.aim),t:0,h:FG.hit(tok)}:null;if(tok==='reset'||!m){this.queue=[];this.ov=this.ovv?{k:[[Z0,0.2]],t:0,from:this.ovv}:null;this.rc={x:this.R.x,z:this.R.z,yaw:this.R.yaw,t:0};if(!this.seg.idle)this._idle(0.25);return}
  this._commit();this.queue=(m.p||[]).map(p=>seg(p)).filter(Boolean);this.ov=m.ov?{k:m.ov,t:0,from:this.ovv||Z0}:(this.ovv?{k:[[Z0,0.14]],t:0,from:this.ovv}:null);
  if(this.queue.length)this._begin(this.queue.shift(),m.fade||CFG.fade);else if(!this.seg.idle)this._idle(0.15)}
 _commit(){const S=this.seg;if(!S||S.idle||S.done)return;S.done=true;if(S.t||S.turn){const u=cl((this.f-S.a)/Math.max(1,S.b-S.a));if(u>0.6)endRoot(S,this.R)}}
 step(dt){const S=this.seg,fps=D.fps;
  if(this.rc){const r=this.rc;r.t+=dt/0.5;const u=sm(cl(r.t));this.R.x=r.x*(1-u);this.R.z=r.z*(1-u);this.R.yaw=r.yaw*(1-u);if(r.t>=1)this.rc=null}
  this.f+=dt*fps*S.rate*(S.idle?1:this.speed*this.rate);
  if(this.f>=S.b){this.f=S.b;if(S.idle){this._idle(0.3)}else{evalSeg(S,S.b,this.R,this.cur);this._commit();if(this.queue.length)this._begin(this.queue.shift(),CFG.fade);else{this._idle(0.22);if(this.opp&&Math.hypot(this.R.x,this.R.z)>0.01)this.rc={x:this.R.x,z:this.R.z,yaw:this.R.yaw,t:0}}}}
  const A=this.seg;evalSeg(A,this.f,this.R,this.cur);
  if(this.fw<1){this.fw=Math.min(1,this.fw+dt/Math.max(0.01,this.fd));blend(this.from,this.cur,sm(this.fw),this.out)}else copyPose(this.cur,this.out);
  this.apply(this.out);
  if(this.ov){const o=this.ov;o.t+=dt*this.speed*this.rate;let t=o.t,i=0,prev=o.from;while(i<o.k.length&&t>o.k[i][1]){t-=o.k[i][1];prev=o.k[i][0];i++}
   if(i>=o.k.length){this.ov=null;this.ovv=null}else{const u=io(cl(t/o.k[i][1])),to=o.k[i][0],v={};
    for(const k in Z0)v[k]=(prev[k]||0)+((to[k]||0)-(prev[k]||0))*u;
    for(const k of ['L','R','la','ra']){const a=prev[k],b=to[k];if(a&&b){v[k]=a.map((x,j)=>x+(b[j]-x)*u);v[k+'w']=1}else if(b){v[k]=b;v[k+'w']=u}else if(a){v[k]=a;v[k+'w']=1-u}}
    this.ovv=v;this.overlay(v)}}
  if(this.am){const a=this.am,b=this.b;a.t+=dt*this.speed*this.rate;const w=a.t<=a.h?sm(cl((a.t-0.25*a.h)/(0.75*a.h))):1-sm(cl((a.t-a.h)/0.2));
   if(a.t>a.h+0.2)this.am=null;else if(w>0.001){const up=b[a.s+'Arm'],lo=b[a.s+'ForeArm'],hd=b[a.s+'Hand'];const S=wpos(up,V()),K=wpos(lo,V()),H=wpos(hd,V());
    const pole=K.clone().sub(S.clone().add(H).multiplyScalar(0.5));const T=H.clone().lerp(a.T,w);ik(up,lo,hd,T,pole);this.model.updateMatrixWorld(true)}}
  this.gloves()}
 apply(p){const bl=this.bl;bl[0].position.copy(p.hp);bl[0].quaternion.copy(p.hq);for(let i=1;i<bl.length;i++)bl[i].quaternion.copy(p.q[i]);this.model.updateMatrixWorld(true)}
 overlay(o){const b=this.b,yaw=this.R.yaw,fw=V().set(Math.sin(yaw),0,Math.cos(yaw)),rt=V().set(Math.cos(yaw),0,-Math.sin(yaw));
  const LA=wpos(b.LeftFoot,V()),RA=wpos(b.RightFoot,V()),LQ=b.LeftFoot.getWorldQuaternion(Q()),RQ=b.RightFoot.getWorldQuaternion(Q());
  const pl=(u,l,f)=>{const H=wpos(u,V()),K=wpos(l,V()),A=wpos(f,V());return K.sub(H.add(A).multiplyScalar(0.5))};
  const pL=pl(b.LeftUpLeg,b.LeftLeg,b.LeftFoot),pR=pl(b.RightUpLeg,b.RightLeg,b.RightFoot);
  const hw=(s)=>({p:wpos(b[s+'Hand'],V()),q:b[s+'Hand'].getWorldQuaternion(Q()),e:pl(b[s+'Arm'],b[s+'ForeArm'],b[s+'Hand'])});const HL=hw('Left'),HR=hw('Right');
  b.Hips.position.addScaledVector(rt,o.x*100).addScaledVector(fw,o.z*100);b.Hips.position.y-=o.d*100;b.Hips.updateMatrixWorld(true);
  rotW(b.Hips,rt,o.lean*0.3);rotW(b.Hips,fw,-o.bend*0.25);
  for(const s of ['Spine','Spine1','Spine2']){rotW(b[s],YA,o.tw/3);rotW(b[s],rt,o.lean*0.7/3);rotW(b[s],fw,-o.bend*0.75/3)}
  rotW(b.Head,rt,-o.lean*0.55);rotW(b.Head,fw,o.bend*0.6);rotW(b.Neck,YA,-o.tw*0.5);
  ik(b.LeftUpLeg,b.LeftLeg,b.LeftFoot,LA,pL);setWQ(b.LeftFoot,LQ);ik(b.RightUpLeg,b.RightLeg,b.RightFoot,RA,pR);setWQ(b.RightFoot,RQ);
  const hd=wpos(b.Head,V());
  const arm=(s,H,rel,add,w)=>{if(!w)return;const cur=wpos(b[s+'Hand'],V());let T=cur.clone();
   if(rel)T=hd.clone().addScaledVector(rt,rel[0]).addScaledVector(YA,rel[1]).addScaledVector(fw,rel[2]);else if(add)T.addScaledVector(rt,add[0]).addScaledVector(YA,add[1]).addScaledVector(fw,add[2]);
   T.lerpVectors(cur,T,w);ik(b[s+'Arm'],b[s+'ForeArm'],b[s+'Hand'],T,H.e)};
  arm('Left',HL,o.L,o.la,o.Lw||o.law);arm('Right',HR,o.R,o.ra,o.Rw||o.raw);this.model.updateMatrixWorld(true)}
 gloves(){const b=this.b;for(const [g,hb,s] of [[this.gL,b.LeftHand,1],[this.gR,b.RightHand,-1]]){hb.getWorldQuaternion(_q);wpos(hb,_v1);_v2.set(s,0,0).applyQuaternion(_q);
   g.position.copy(_v1).addScaledVector(_v2,0.045);g.quaternion.copy(_q);if(s<0)g.quaternion.multiply(QYPI)}}
 follow(dt){const b=this.b;if(this.dly){const d=this.dly;d.t+=dt/d.d;this.nu=d.a+(d.b-d.a)*sm(cl(d.t));if(d.t>=1)this.dly=null}wpos(b.LeftFoot,_v1);wpos(b.RightFoot,_v2);const gx=this.opp?0:(_v1.x+_v2.x)/2,gz=this.opp?0:(_v1.z+_v2.z)/2,k=1-Math.exp(-dt*3.2);
  this.ct.x+=(gx-this.ct.x)*k;this.ct.z+=(gz-this.ct.z)*k;this.cyaw+=wrap(this.R.yaw-this.cyaw)*(1-Math.exp(-dt*2.6));this.place()}
 loop(){if(!this.alive)return;requestAnimationFrame(()=>this.loop());const now=performance.now();const dt=Math.min(0.05,(now-(this.last||now))/1000);this.last=now;
  if(this.paused||!this.ready)return;this.step(dt);this.follow(dt);this.render()}
 /* test hook: advance by dt seconds and draw */
 tick(dt){this.step(dt);this.follow(dt);this.render()}
 stop(){this.alive=false;try{this._ro.disconnect()}catch(e){}try{this.r.dispose();this.r.forceContextLoss()}catch(e){}this.el.innerHTML=''}
}
const HANDOF={'1':'Left','2':'Right','3':'Left','4':'Right','5':'Left','6':'Right'};
const pd=p=>{const c=D&&D.C[p[0]];if(!c)return 0.4;const a=p[1]<0?c.n+p[1]:p[1],b=p[2]<0?c.n+p[2]:Math.min(p[2],c.n-1);return (b-a)/D.fps/(p[3]||1)};
export const FG={M,dur:tok=>{const m=M[tok];if(!m)return 0.3;const a=(m.p||[]).reduce((s,p)=>s+pd(p),0),o=(m.ov||[]).reduce((s,k)=>s+k[1],0);return Math.max(0.2,(a||o)-(m.cut==null?(a?0.1:0):m.cut))},ready:()=>loadAll().then(()=>true),
 /* seconds from the start of a punch to full extension, at speed 1 */
 hit:tok=>({'1':0.23,'2':0.37,'3':0.29,'4':0.28,'5':0.33,'6':0.35})[tok]||0.3};
loadAll().catch(()=>{});
export const _dbg={get D(){return D},seg,evalSeg,stance};
