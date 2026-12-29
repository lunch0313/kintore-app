// 電波がなくても開けるように、ファイルを端末に置く
const V='kin-23e8f3a16b',F=["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "engine.js", "body.js", "figures.js", "foods.js", "app.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kin-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const hit=()=>caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}));
  // 1つの版でそろえるため、端末のファイルを先に使う。更新は新しい sw.js で入れ替わる
  e.respondWith(hit().then(r=>r||fetch(e.request)))});
