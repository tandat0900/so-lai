// Đổi số bản này mỗi lần sửa app, các máy đã cài sẽ tự nhận bản mới.
const V='so-lai-3',FILES=["./", "index.html", "app.js", "manifest.webmanifest", "rates.json", "fonts/fonts.css", "fonts/bc-latin-600.woff2", "fonts/bc-latin-700.woff2", "fonts/bc-latin-ext-600.woff2", "fonts/bc-latin-ext-700.woff2", "fonts/bc-vietnamese-600.woff2", "fonts/bc-vietnamese-700.woff2", "fonts/bvp-latin-400.woff2", "fonts/bvp-latin-500.woff2", "fonts/bvp-latin-600.woff2", "fonts/bvp-latin-ext-400.woff2", "fonts/bvp-latin-ext-500.woff2", "fonts/bvp-latin-ext-600.woff2", "fonts/bvp-vietnamese-400.woff2", "fonts/bvp-vietnamese-500.woff2", "fonts/bvp-vietnamese-600.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('so-lai-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // Biểu lãi suất: ưu tiên mạng, mất mạng thì dùng bản đã lưu.
 if(u.pathname.endsWith('/rates.json')){e.respondWith(caches.open(V).then(async c=>{try{const r=await fetch(e.request,{signal:AbortSignal.timeout(5000)});if(r.ok)await c.put('rates.json',r.clone());return r}catch{return await c.match('rates.json')||Response.error()}}));return}
 e.respondWith(caches.open(V).then(async c=>(await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true}))||fetch(e.request)))});
