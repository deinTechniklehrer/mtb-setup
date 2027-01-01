// Offline-Speicher: erst aus dem Gerät, neue Fassung lädt im Hintergrund
const V='mtb-setup-dcf2a1490e',F=["index.html", "impressum.html", "datenschutz.html", "app.js", "engine.js", "bike.js", "icons.js", "archivo.woff2", "blackops.woff2", "icon-192.png", "icon-512.png", "manifest.webmanifest"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...F].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mtb-setup-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
