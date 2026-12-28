/* PADDOCK · funziona anche senza rete. A ogni pubblicazione aumentare CACHE e i ?v= dei file cambiati. */
const CACHE="paddock-v11",LETT="paddock-lettura-1";
const BASE=["./","index.html","stile.css?v=11","dati.js?v=11","leggi.js?v=11","app.js?v=11","news.js?v=11","manifest.webmanifest","icone/paddock-180-v1.png","icone/paddock-192-v1.png","font/titillium-web-latin-400-normal.woff2","font/titillium-web-latin-600-normal.woff2","font/titillium-web-latin-700-normal.woff2","font/titillium-web-latin-900-normal.woff2"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==LETT&&/^(front-office-|paddock-)/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==="navigate"){e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put("index.html",c))}return x}).catch(()=>caches.open(CACHE).then(c=>c.match("index.html"))));return}
  const dove=u.pathname.includes("/lettura/")?LETT:CACHE;e.respondWith(caches.open(dove).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))))});
