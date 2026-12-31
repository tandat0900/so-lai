// App đã chuyển sang https://so-lai-app.web.app. Bản này gỡ bản lưu cũ trên các máy đã cài.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('so-lai-'))await caches.delete(k);await self.clients.claim();const L=await self.clients.matchAll({type:'window'});await self.registration.unregister();for(const c of L)c.navigate(c.url).catch(()=>{})})()));
