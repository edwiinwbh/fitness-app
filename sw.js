const CACHE='fitness-shell-v6-27c';
const SHELL=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./anatomy-front.webp','./anatomy-back.webp','./anatomy-license.txt','./body.js','./nutrition.js?v=626'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fitness-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);
 if(u.origin==='https://raw.githubusercontent.com'&&u.pathname.startsWith('/yuhonas/free-exercise-db/main/exercises/')&&event.request.destination==='image'){
  event.respondWith(caches.open('fitness-photo-v1').then(async c=>{const hit=await c.match(event.request);if(hit)return hit;const res=await fetch(event.request);if(res.ok||res.type==='opaque'){await c.put(event.request,res.clone());const keys=await c.keys();if(keys.length>180)await Promise.all(keys.slice(0,keys.length-180).map(k=>c.delete(k)));}return res;}));return;
 }
 if(u.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){
 event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put('./index.html',copy)));}return response;}).catch(()=>caches.match('./index.html')));return;
 }
 if(SHELL.some(p=>new URL(p,self.registration.scope).href===event.request.url))event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
});