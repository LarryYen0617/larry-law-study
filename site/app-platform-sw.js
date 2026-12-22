const CACHE='lex-app-preview-v15';
const scope=new URL(self.registration.scope);
const assets=['side-navigation.js','press.css','daily-snapshot.js','au180.png','au192.png','au512.png','class-notes/au-law.html','au-reader.js','au-notes.js','note-dedup.js','au-reader.js?v=20261222-audit','au-notes.js?v=20261222-audit','note-dedup.js?v=20261222-audit','personal-notes-data.js','analysis-notes-data.js','portal.css','portal.js','portal.js?v=20261222-audit','portal-rules.html','./','deutsch.html','index.html','app-tabs.css','app-tabs.js','platform-adaptive.css','platform-adaptive.js','app-platform.webmanifest','app-icon.svg','theme-tokens.css','home.css'];
const paths=new Set(assets.map(p=>new URL(p,scope).pathname));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets.map(p=>new URL(p,scope).href)))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lex-app-preview-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!paths.has(u.pathname))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{
   const r=await fetch(e.request);
   if(r.ok&&r.type==='basic')await c.put(e.request,r.clone());
   return r;
  }catch(err){
   const exact=await c.match(e.request);
   if(exact)return exact;
   // Never substitute an older asset for an explicitly versioned request.
   if(u.search)return Response.error();
   return (await c.match(u.href))||Response.error();
  }
 })());
});
