/* FRONT OFFICE · service worker (app installabile e utilizzabile anche senza rete).
   CACHE: a ogni pubblicazione aumenta il numero, così i telefoni prendono i file nuovi.
   - Dati NBA (dati/*.js): prima la rete (si aggiornano ogni notte), se non c'è rete la copia salvata.
   - Tutto il resto: la copia salvata, aggiornata in sottofondo. */
const CACHE = "front-office-v3";
const BASE = ["./", "index.html", "stile.css?v=3", "core.js?v=3", "gioco.js?v=3", "dati/stagione.js?v=1", "dati/giocatori.js?v=1", "dati/valori.js?v=1",
  "manifest.webmanifest", "icone/icon-180-v1.png", "icone/icon-192-v1.png", "icone/icon-512-v1.png",
  "font/barlow-latin-400-normal.woff2", "font/barlow-latin-600-normal.woff2", "font/barlow-latin-700-normal.woff2",
  "font/barlow-condensed-latin-800-italic.woff2", "font/barlow-condensed-latin-700-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith("front-office-")).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (/\/dati\/[^/]+\.js$/.test(u.pathname) || r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(x => x || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
