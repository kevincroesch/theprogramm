// Bump VERSION whenever any app file changes.
const VERSION='neon-training-v1';
const FILES=['./','index.html','style.css','plan.js','app.js','manifest.webmanifest','icon-192.png','icon-512.png','barlow-latin-500-normal.woff2','barlow-latin-700-normal.woff2','exo-2-latin-800-italic.woff2','yellowtail-latin-400-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Only remove this app's old caches: other apps can share the same github.io origin.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('neon-training-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
