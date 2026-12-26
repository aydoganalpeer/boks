const C='boks10-v1',MP='boks-mp-v1'; // MP keeps the pose model across app updates
const PRE=['./','index.html','app.js','fig3d.js','cam.js','mp-vision.js','mp-wasm.js','moves.bin','boxer.glb','three.js','GLTFLoader.js','BufferGeometryUtils.js','SkeletonUtils.js','manifest.json','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==MP).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
 if(/cdn\.jsdelivr\.net\/npm\/@mediapipe\/|storage\.googleapis\.com\/mediapipe-models\//.test(u.href)){e.respondWith(caches.open(MP).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok)c.put(e.request,res.clone());return res}))));return}
 if(u.origin!==location.origin)return;
 if(/\.(glb|png|bin)$|three\.js$|mp-(vision|wasm)\.js$/.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res})));return}
 e.respondWith(fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res}).catch(()=>caches.match(e.request)))});
