const CACHE='lex-app-preview-v3';
const scope=new URL(self.registration.scope);
const assets=['index.html','app-tabs.css','app-tabs.js','platform-adaptive.css','platform-adaptive.js','app-platform.webmanifest','app-icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets.map(p=>new URL(p,scope).href)))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lex-app-preview-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||!assets.some(p=>u.href===new URL(p,scope).href))return;e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r;}catch(err){return (await c.match(e.request))||Response.error();}})());});