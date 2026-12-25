/* 3D boxer: Mixamo mannequin (three.js) driven by an IK rig with boxing mechanics.
   Fighter frame: faces +Z, up +Y, fighter's left = +X. Orthodox stance. Units: metres. */
import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {clone as skClone} from './SkeletonUtils.js';

let BASE=null;
const loadBase=()=>BASE||(BASE=new Promise((res,rej)=>new GLTFLoader().load('xbot.glb',g=>res(g.scene),undefined,rej)));

/* ---------- poses ----------
 x,z: hip shift (lateral / forward)   d: drop (knee bend)   yaw: hip turn (neg = more bladed)
 tw: extra shoulder turn   lean: forward lean   bend: side bend (+ = towards lead side)   chin: chin tuck
 L,R: glove targets   Lp,Rp: elbow direction   Lr,Rr: fist roll (0 vertical, 1 palm down, -1 palm up)
 sh: [lead, rear] shoulder raise   lf,rf: foot positions   lfa,rfa: foot angle   lh,rh: heel lift */
const P0={x:0,z:0,d:0.10,yaw:-0.78,tw:0.22,lean:0.15,bend:0,chin:0.18,
 L:[0.11,1.45,0.22],R:[-0.05,1.43,0.15],Lp:[-0.25,-1,0.2],Rp:[0.3,-1,0.15],Lr:0,Rr:0,sh:[0.08,0.06],
 lf:[0.13,0.27],rf:[-0.17,-0.25],lfa:-0.30,rfa:-1.0,lh:0,rh:0.06,look:0.9};
const G={};
const K={
 // ---- punches (out fast, back on the same line)
 '1':[[{L:[0.07,1.44,0.72],Lr:1,Lp:[-0.05,-1,0.1],yaw:-1.02,tw:0.14,sh:[0.38,0.06],z:0.04,chin:0.28,R:[-0.05,1.45,0.14]},.13],[G,.17]],
 '2':[[{R:[0.03,1.43,0.76],Rr:1,Rp:[0.05,-1,0],yaw:0.18,tw:0.42,rfa:-0.25,rh:0.17,x:0.03,z:0.08,lean:0.22,sh:[0.06,0.38],L:[0.12,1.49,0.19],chin:0.28},.17],[G,.22]],
 '3':[[{yaw:-0.95,d:0.12,L:[0.22,1.43,0.25],Lp:[0.6,0.3,-0.4],Lr:0.5},.07],[{L:[0.0,1.42,0.28],Lp:[1,0.75,-0.2],Lr:1,yaw:0.12,tw:0.42,lfa:0.35,lh:0.05,rh:0.02,sh:[0.28,0.06],x:-0.02,R:[-0.06,1.46,0.13]},.14],[G,.22]],
 '4':[[{yaw:-0.6,R:[-0.24,1.43,0.25],Rp:[-0.6,0.4,-0.5],Rr:0.5},.09],[{R:[0.02,1.42,0.30],Rp:[-1,0.75,-0.2],Rr:1,yaw:0.28,tw:0.42,rfa:-0.25,rh:0.15,sh:[0.06,0.28]},.16],[G,.24]],
 '1b':[[{d:0.27,lean:0.26,L:[0.07,1.07,0.66],Lr:1,yaw:-1.0,R:[-0.05,1.33,0.13],chin:0.32,sh:[0.3,0.06]},.16],[G,.22]],
 '2b':[[{d:0.27,lean:0.28,R:[0.04,1.07,0.66],Rr:1,yaw:0.12,tw:0.38,rfa:-0.25,rh:0.16,L:[0.12,1.34,0.18],chin:0.32,sh:[0.06,0.3]},.18],[G,.24]],
 '3b':[[{d:0.22,x:0.06,bend:0.14,L:[0.30,1.08,0.27],Lp:[0.6,0.1,-0.5],Lr:0.5},.09],[{d:0.24,x:0.03,bend:0.10,L:[0.02,1.06,0.30],Lp:[1,0.3,-0.2],Lr:1,yaw:0.0,tw:0.36,lfa:0.3,lh:0.04,chin:0.3},.15],[G,.24]],
 '5':[[{d:0.19,x:0.05,bend:0.10,L:[0.17,1.20,0.27],Lp:[0.1,-1,0.2],Lr:-1},.09],[{d:0.06,L:[0.04,1.48,0.42],Lr:-1,Lp:[0,-1,0.3],yaw:-0.5,tw:0.36,lh:0.03},.13],[G,.22]],
 '6':[[{d:0.19,x:-0.04,bend:-0.06,R:[-0.12,1.18,0.24],Rp:[-0.1,-1,0.2],Rr:-1},.09],[{d:0.06,R:[0.02,1.50,0.46],Rr:-1,Rp:[0,-1,0.3],yaw:0.12,tw:0.42,rfa:-0.3,rh:0.16},.14],[G,.22]],
 // ---- defence
 slip:[[{x:-0.19,bend:-0.40,d:0.19,yaw:-0.6,lean:0.18,chin:0.3,rf:[-0.20,-0.25]},.17],[G,.22]],
 roll:[[{x:-0.12,d:0.18,bend:-0.18},.12],[{x:0.0,d:0.33,lean:0.30,chin:0.35},.14],[{x:0.13,d:0.17,bend:0.18},.14],[G,.2]],
 blk:[[{R:[-0.12,1.56,0.06],Rp:[0.1,-1,0.3],bend:-0.08,yaw:-0.65},.12],[G,.1],[{L:[0.15,1.56,0.09],Lp:[-0.1,-1,0.3],bend:0.08,yaw:-0.9},.12],[G,.18]],
 blk1:[[{R:[-0.12,1.56,0.06],Rp:[0.1,-1,0.3],L:[0.11,1.47,0.20],bend:-0.08,yaw:-0.65},.14],[G,.2]],
 blk2:[[{L:[0.15,1.56,0.09],Lp:[-0.1,-1,0.3],R:[-0.05,1.45,0.15],bend:0.08,yaw:-0.9},.14],[G,.2]],
 parry:[[{R:[0.08,1.45,0.34],Rr:0.5,Rp:[0.3,-1,0]},.09],[G,.15]],
 din:[[{d:0.30,lean:0.32,chin:0.35,z:0.14,lf:[0.13,0.48]},.18],[G,.22]],
 dout:[[{d:0.30,lean:0.32,chin:0.35,z:-0.14,rf:[-0.17,-0.46]},.18],[G,.22]],
 duck:[[{d:0.33,lean:0.36,chin:0.35},.17],[G,.22]],
 // ---- feet
 step:[[{lf:[0.13,0.50],z:0.10,lean:0.18},.12],[{lf:[0.13,0.50],rf:[-0.17,0.0],z:0.23},.12],[G,.34]],
 out:[[{rf:[-0.17,-0.48],z:-0.10},.12],[{rf:[-0.17,-0.48],lf:[0.13,0.03],z:-0.23},.12],[G,.34]],
 back:[[{z:-0.15,lean:-0.10,d:0.06,rh:0},.17],[G,.24]],
 lean:[[{z:-0.13,lean:-0.18,rf:[-0.17,-0.33],rh:0},.2],[G,.26]],
 left:[[{lf:[0.40,0.27],x:0.12},.12],[{lf:[0.40,0.27],rf:[0.10,-0.25],x:0.26},.12],[G,.36]],
 right:[[{rf:[-0.44,-0.25],x:-0.12},.12],[{rf:[-0.44,-0.25],lf:[-0.14,0.27],x:-0.26},.12],[G,.36]],
 pivot:[[{yaw:-1.5,tw:0.3,rf:[0.12,-0.30],x:0.06,rfa:-1.7,lfa:-0.9,lh:0.05},.3],[G,.36]],
 launch:[[{z:0.15,lf:[0.13,0.44],rh:0.22,lean:0.22},.12],[G,.26]],
 reset:[[G,.3]],
 idle:[[{d:0.12},.45],[G,.45]],
 // ---- opponent "openings"
 o_far:[[{z:-0.45,lf:[0.13,-0.18],rf:[-0.17,-0.70]},.35],[{z:-0.45,lf:[0.13,-0.18],rf:[-0.17,-0.70]},.5],[G,.4]],
 o_drop:[[{L:[0.22,1.12,0.20],R:[-0.2,1.1,0.10],Lp:[0.5,-1,0],Rp:[-0.5,-1,0],lean:0.04,chin:0,d:0.05},.3],[{L:[0.22,1.12,0.20],R:[-0.2,1.1,0.10],Lp:[0.5,-1,0],Rp:[-0.5,-1,0],lean:0.04,chin:0,d:0.05},.6],[G,.3]],
 o_back:[[{z:-0.2,lean:-0.14,rf:[-0.17,-0.48]},.3],[{z:-0.32,lean:-0.14,lf:[0.13,0.0],rf:[-0.17,-0.52]},.3],[G,.4]],
 o_shell:[[{L:[0.09,1.58,0.15],R:[-0.09,1.58,0.13],Lp:[0.05,-1,0.3],Rp:[-0.05,-1,0.3],d:0.14,lean:0.22,chin:0.35},.25],[{L:[0.09,1.58,0.15],R:[-0.09,1.58,0.13],Lp:[0.05,-1,0.3],Rp:[-0.05,-1,0.3],d:0.14,lean:0.22,chin:0.35},.6],[G,.3]],
 o_ropes:[[{z:-0.35,lean:-0.2,d:0.12,L:[0.12,1.55,0.16],R:[-0.12,1.55,0.13]},.35],[{z:-0.35,lean:-0.2,d:0.12,L:[0.12,1.55,0.16],R:[-0.12,1.55,0.13]},.6],[G,.4]],
 o_in:[[{z:0.25,lf:[0.13,0.50],lean:0.2},.25],[{z:0.3,lf:[0.13,0.50],rf:[-0.17,0.05],L:[0.07,1.44,0.76],Lr:1,yaw:-1.0,sh:[0.38,0.06]},.18],[G,.4]],
 o_circle:[[{x:0.18,lf:[0.40,0.27]},.22],[{x:0.32,lf:[0.40,0.27],rf:[0.12,-0.25]},.22],[{x:0.40,lf:[0.55,0.25],rf:[0.25,-0.25]},.3],[G,.45]],
 o_tired:[[{L:[0.18,1.25,0.2],R:[-0.16,1.22,0.12],lean:0.3,d:0.14,chin:0,Lp:[0.5,-1,0],Rp:[-0.5,-1,0]},.5],[{L:[0.18,1.22,0.2],R:[-0.16,1.2,0.12],lean:0.32,d:0.16,chin:0,Lp:[0.5,-1,0],Rp:[-0.5,-1,0]},.6],[G,.4]]
};

/* ---------- timing: kinetic chain ---------- */
const LOWER=new Set(['x','z','d','yaw','lfa','rfa','rh','lh','lf','rf']),ARMS=new Set(['L','R','Lp','Rp','Lr','Rr','sh']);
const cl=v=>v<0?0:v>1?1:v;
const outC=t=>1-Math.pow(1-t,3),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
function mix(a,b,t,strike){const o={};
 const tl=strike?cl(t*1.4):cl((t-0.12)/0.88),ta=strike?cl((t-0.14)/0.86):cl(t*1.25),tm=strike?cl(t*1.15):t;
 const E=strike?outC:io;
 for(const k in a){const u=E(LOWER.has(k)?tl:ARMS.has(k)?ta:tm);const va=a[k],vb=b[k];o[k]=Array.isArray(va)?va.map((v,i)=>lerp(v,vb[i],u)):lerp(va,vb,u)}return o}
const full=kf=>Object.assign({},P0,kf);

/* ---------- rig ---------- */
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();
const _v1=V(),_v2=V(),_q=Q(),_q2=Q(),Y=new THREE.Vector3(0,1,0);
function wpos(b,out){return b.getWorldPosition(out)}
function setWQ(b,qW){b.parent.getWorldQuaternion(_q2);b.quaternion.copy(_q2.invert().multiply(qW));b.updateMatrixWorld(true)}
function aim(b,child,target){b.updateMatrixWorld(true);const bp=wpos(b,V()),cp=wpos(child,V());_v1.subVectors(cp,bp).normalize();_v2.subVectors(target,bp).normalize();const dq=Q().setFromUnitVectors(_v1,_v2);b.getWorldQuaternion(_q);setWQ(b,dq.multiply(_q))}
function rotW(b,axis,ang){b.getWorldQuaternion(_q);const r=Q().setFromAxisAngle(axis,ang);setWQ(b,r.multiply(_q))}
function ik(up,lo,end,T,pole){
 up.updateMatrixWorld(true);const S=wpos(up,V()),E0=wpos(lo,V()),H0=wpos(end,V());
 const a=S.distanceTo(E0),b=E0.distanceTo(H0);const D=V().subVectors(T,S);let d=D.length();d=Math.min(Math.max(d,Math.abs(a-b)+1e-3),(a+b)*0.999);
 const n=D.normalize();const c=(a*a+d*d-b*b)/(2*d),h=Math.sqrt(Math.max(0,a*a-c*c));
 const pv=pole.clone();pv.sub(n.clone().multiplyScalar(pv.dot(n)));if(pv.lengthSq()<1e-6)pv.set(0,-1,0);pv.normalize();
 const E=S.clone().add(n.clone().multiplyScalar(c)).add(pv.multiplyScalar(h));
 const Tc=S.clone().add(n.multiplyScalar(d));
 aim(up,lo,E);aim(lo,end,Tc)}
const basis=(f,p)=>{const z=V().crossVectors(f,p).normalize();const m=new THREE.Matrix4().makeBasis(f,p,z);return m};

class Rig{
 constructor(root){this.root=root;this.b={};root.traverse(n=>{if(n.isBone)this.b[n.name.replace(/^mixamorig:?/,'')]=n});
  this.rest=new Map();root.traverse(n=>{if(n.isBone)this.rest.set(n,{q:n.quaternion.clone(),p:n.position.clone()})});
  root.updateMatrixWorld(true);const b=this.b;this.hip0=wpos(b.Hips,V());
  this.footQ={L:b.LeftFoot.getWorldQuaternion(Q()),R:b.RightFoot.getWorldQuaternion(Q())};this.footY=wpos(b.LeftFoot,V()).y;
  this.handQ={L:b.LeftHand.getWorldQuaternion(Q()),R:b.RightHand.getWorldQuaternion(Q())};
  // bind hand frames: fingers along the arm, palm down
  this.handM0={L:basis(V().set(1,0,0),V().set(0,-1,0)),R:basis(V().set(-1,0,0),V().set(0,-1,0))};
  this.frame={L:{f:V(),p:V(),pos:V()},R:{f:V(),p:V(),pos:V()}}}
 hand(side,r){const b=this.b,hb=side==='L'?b.LeftHand:b.RightHand,fb=side==='L'?b.LeftForeArm:b.RightForeArm;
  const hp=wpos(hb,V()),fp=wpos(fb,V());const f=hp.clone().sub(fp).normalize();
  const inward=V().set(side==='L'?-1:1,0,0);const ortho=v=>v.sub(f.clone().multiplyScalar(v.dot(f))).normalize();
  const pv=ortho(inward.clone()),pd=ortho(V().set(0,-1,0)),pu=ortho(V().set(0,1,0));
  const p=(r>=0?pv.clone().lerp(pd,r):pv.clone().lerp(pu,-r));ortho(p);
  const M=basis(f,p),M0=this.handM0[side];const R=M.multiply(M0.clone().transpose());
  const q=Q().setFromRotationMatrix(R).multiply(this.handQ[side]);setWQ(hb,q);
  const fr=this.frame[side];fr.f.copy(f);fr.p.copy(p);fr.pos.copy(hp)}
 apply(p){const b=this.b;
  for(const [n,r] of this.rest){n.quaternion.copy(r.q);n.position.copy(r.p)}
  this.root.updateMatrixWorld(true);
  const hp=V().set(this.hip0.x+p.x,this.hip0.y-p.d,this.hip0.z+p.z);
  b.Hips.position.copy(b.Hips.parent.worldToLocal(hp.clone()));b.Hips.updateMatrixWorld(true);
  rotW(b.Hips,Y,p.yaw*0.85);
  const fw=V().set(Math.sin(p.yaw),0,Math.cos(p.yaw)),rt=V().set(Math.cos(p.yaw),0,-Math.sin(p.yaw));
  rotW(b.Hips,rt,p.lean*0.3);
  for(const s of ['Spine','Spine1','Spine2']){rotW(b[s],Y,(p.yaw*0.15+p.tw)/3);rotW(b[s],rt,p.lean*0.7/3);rotW(b[s],fw,-p.bend/3)}
  // shoulders up to protect the chin
  const sy=p.yaw+p.tw,sfw=V().set(Math.sin(sy),0,Math.cos(sy));
  rotW(b.LeftShoulder,sfw,p.sh[0]);rotW(b.RightShoulder,sfw,-p.sh[1]);
  // head: eyes on the opponent, chin down
  const turn=p.yaw+p.tw;rotW(b.Neck,Y,-turn*p.look*0.5);rotW(b.Head,Y,-turn*p.look*0.5);
  rotW(b.Head,V().set(1,0,0),p.chin-p.lean*0.6);rotW(b.Head,V().set(0,0,1),p.bend*0.5);
  // arms
  const T=a=>V().set(a[0]+p.x,a[1]-p.d,a[2]+p.z);
  ik(b.LeftArm,b.LeftForeArm,b.LeftHand,T(p.L),V().fromArray(p.Lp));
  ik(b.RightArm,b.RightForeArm,b.RightHand,T(p.R),V().fromArray(p.Rp));
  this.hand('L',p.Lr);this.hand('R',p.Rr);
  // legs
  const fy=this.footY;
  const LF=V().set(p.lf[0],fy+p.lh,p.lf[1]),RF=V().set(p.rf[0],fy+p.rh,p.rf[1]);
  const kp=a=>V().set(Math.sin(a),0.05,Math.cos(a));
  ik(b.LeftUpLeg,b.LeftLeg,b.LeftFoot,LF,kp(p.lfa*0.5+0.5));
  ik(b.RightUpLeg,b.RightLeg,b.RightFoot,RF,kp(p.rfa*0.9-0.15));
  setWQ(b.LeftFoot,Q().setFromAxisAngle(Y,p.lfa).multiply(Q().setFromAxisAngle(V().set(Math.cos(p.lfa),0,-Math.sin(p.lfa)),p.lh*2.5)).multiply(this.footQ.L));
  setWQ(b.RightFoot,Q().setFromAxisAngle(Y,p.rfa).multiply(Q().setFromAxisAngle(V().set(Math.cos(p.rfa),0,-Math.sin(p.rfa)),p.rh*2.5)).multiply(this.footQ.R));
 }
}

/* ---------- glove ---------- */
function makeGlove(col,side){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:col,roughness:0.32,metalness:0.05});
 const cuffM=new THREE.MeshStandardMaterial({color:0xf0f0ea,roughness:0.6});
 const body=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),m);body.scale.set(0.088,0.068,0.064);body.position.set(0.035,0.006,0);
 const cuff=new THREE.Mesh(new THREE.CylinderGeometry(0.047,0.05,0.075,20),cuffM);cuff.rotation.z=Math.PI/2;cuff.position.set(-0.055,0,0);
 const thumb=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),m);thumb.scale.set(0.045,0.026,0.026);thumb.position.set(0.02,-0.012,0.058*(side==='L'?1:-1));
 [body,cuff,thumb].forEach(x=>{x.castShadow=true;g.add(x)});return g}

/* ---------- viewer ---------- */
const VIEWS={q:[2.05,1.35,2.85],f:[0,1.25,3.6],s:[3.6,1.25,0.3],o:[0.75,1.4,3.6]};
export class Fig{
 constructor(el,o={}){this.el=el;this.opp=!!o.opp;this.speed=1;this.view=o.view||'q';this.mirror=o.mirror!==false&&!this.opp;this.q=[];this.cur=full(G);this.alive=true;this.ready=false;this.paused=false;this.t0=performance.now();
  const w=el.clientWidth||320,h=el.clientHeight||Math.round(w*0.9);
  this.r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});this.r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));this.r.setSize(w,h);this.r.outputColorSpace=THREE.SRGBColorSpace;
  this.r.shadowMap.enabled=true;el.innerHTML='';el.appendChild(this.r.domElement);this.r.domElement.style.cssText='display:block;width:100%;height:100%';
  this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(32,w/h,0.1,50);
  this.scene.add(new THREE.HemisphereLight(0xffffff,0x334455,1.5));const dl=new THREE.DirectionalLight(0xffffff,2.4);dl.position.set(2,4,3);dl.castShadow=true;dl.shadow.mapSize.set(512,512);this.scene.add(dl);
  const rim=new THREE.DirectionalLight(0x9fc4ff,0.9);rim.position.set(-3,2.5,-2);this.scene.add(rim);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(1.4,48),new THREE.MeshStandardMaterial({color:0x2a2f36,roughness:1}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;this.scene.add(fl);
  const ln=new THREE.Mesh(new THREE.RingGeometry(1.36,1.4,48),new THREE.MeshBasicMaterial({color:0x3d444d}));ln.rotation.x=-Math.PI/2;ln.position.y=0.002;this.scene.add(ln);
  this.setView(this.view);
  this._ro=new ResizeObserver(()=>this.resize());this._ro.observe(el);
  loadBase().then(base=>{if(!this.alive)return;const m=skClone(base);this.model=m;
   const body=this.opp?0x6d7f99:0xc9a07c,joint=this.opp?0x2b3340:0x3a2c24;
   m.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;n.material=n.material.clone();n.material.color.setHex(/Joints/.test(n.name)?joint:body);n.material.roughness=0.6;n.material.metalness=0.0}});
   this.scene.add(m);this.rig=new Rig(m);
   const gc=this.opp?0x2f6fd6:0xd62f2f;this.gL=makeGlove(gc,'L');this.gR=makeGlove(gc,'R');this.scene.add(this.gL,this.gR);
   this.ready=true;this.pose(this.cur);this.render();this.loop()}).catch(e=>{el.innerHTML='<div style="padding:20px;color:#9aa1ab;font-size:14px">3D model yüklenemedi</div>'});
 }
 setView(v){this.view=v;const c=VIEWS[v]||VIEWS.q;this.cam.position.set(c[0],c[1],c[2]);if(v==='o')this.cam.lookAt(0,1.05,0.1);else this.cam.lookAt(0,0.92,0.1);
  this.r.domElement.style.transform=(this.mirror&&v==='f')?'scaleX(-1)':'';this.render()}
 resize(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.render()}
 pose(p){if(!this.ready)return;this.rig.apply(p);
  for(const [g,s] of [[this.gL,'L'],[this.gR,'R']]){const fr=this.rig.frame[s];const z=V().crossVectors(fr.f,fr.p.clone().negate()).normalize();const yv=fr.p.clone().negate();
   const m=new THREE.Matrix4().makeBasis(fr.f,yv,z);g.quaternion.setFromRotationMatrix(m);g.position.copy(fr.pos).addScaledVector(fr.f,0.045)}}
 render(){if(this.r&&this.alive)this.r.render(this.scene,this.cam)}
 play(tok){const k=K[tok];if(!k)return;let from=this.cur;this.q=[];k.forEach(([kf,d])=>{const to=full(kf);this.q.push({from,to,d:d/this.speed,strike:kf!==G&&!/^(reset|idle|o_)/.test(tok)});from=to});this.t=0}
 loop(){if(!this.alive)return;requestAnimationFrame(()=>this.loop());const now=performance.now();const dt=Math.min(0.05,(now-(this.last||now))/1000);this.last=now;
  if(this.paused)return;
  if(this.q.length){const s=this.q[0];this.t+=dt;const u=Math.min(1,this.t/s.d);this.cur=mix(s.from,s.to,u,s.strike);if(u>=1){this.q.shift();this.t=0}}
  let p=this.cur;if(!this.noIdle){const w=(now-this.t0)/1000;p=Object.assign({},p,{d:p.d+0.012*Math.sin(w*5.2),x:p.x+0.01*Math.sin(w*2.6)})}
  this.pose(p);this.render()}
 stop(){this.alive=false;try{this._ro.disconnect()}catch(e){}try{this.r.dispose();this.r.forceContextLoss()}catch(e){}this.el.innerHTML=''}
}
export const FG={K,P0,full,dur:tok=>(K[tok]||[]).reduce((s,x)=>s+x[1],0)};
