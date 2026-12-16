// FRONT OFFICE · VALORI DEI GIOCATORI COME IN DREAMERS (Dynasty League) → dati/valori.js
// L'app Dynasty League calcola da sola i valori dei giocatori (lista di Francesco + aggiornamento automatico della domenica).
// Qui la si apre IN SOLA LETTURA (copia scaricata da GitHub, mai modificata), si entra in Bleepers come farebbe un telefono
// e si legge il valore Dreamers di ogni giocatore (lo stesso che usa la Copia NBA dell'originale), il suo ruolo (G/A/C di Dreamers)
// il valore di inizio stagione (per la freccia ▲/▼), i cambi dell'ultima domenica (striscia in alto)
// e i pesi che il sistema Cyber dell'originale impara da solo (CY_PESI). Niente valori inventati.
// Uso: node tools/valori_dreamers.mjs <cartella Dynasty-league>   (serve playwright; CHROME=percorso di Chrome facoltativo)
import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const DIR = path.resolve(process.argv[2] || "dynasty"), OUT = "dati/valori.js";
if (!existsSync(path.join(DIR, "index.html"))) { console.log(`ERRORE: non trovo ${DIR}/index.html`); process.exit(1); }
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".webmanifest": "application/json" };
const srv = createServer((q, r) => { const p = path.join(DIR, decodeURIComponent(q.url.split("?")[0])); if (!p.startsWith(DIR) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }); r.end(readFileSync(p)); }).listen(0, "127.0.0.1");
await new Promise(r => srv.once("listening", r));
const port = srv.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox"] });
let res;
try {
  const pg = await browser.newPage();
  await pg.route("**/*", rt => { const u = rt.request().url(); return u.startsWith(`http://127.0.0.1:${port}/`) ? rt.continue() : rt.abort(); });   // niente rete esterna
  await pg.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "load", timeout: 120000 });
  await pg.waitForTimeout(3000);
  await pg.evaluate(() => { cur = "bdream"; render(); });
  await pg.waitForFunction(() => window.BDREAM && window.BDREAM.LIST && window.BDREAM.LIST.length > 400, null, { timeout: 120000 });
  res = await pg.evaluate(() => ({ agg: typeof VALORI_AGG !== "undefined" ? String(VALORI_AGG) : "", cy: (window.CY_PESI && window.CY_PESI.k) || null, L: window.BDREAM.LIST.map(o => [o.n, Math.round(o.D0 || 0), o.r, typeof VAL_MAN !== "undefined" ? VAL_MAN[o.n] ?? null : null]),
    tk: (() => { try { const w = valStorico(Date.now()).weeks.find(x => x.ch.length); return w ? { date: w.date, ch: w.ch.map(x => ({ n: x.n, a: x.a, b: x.b, p: x.p })) } : null; } catch (e) { return null; } })() }));
} finally { await browser.close(); srv.close(); }

const nz = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ø/g, "o").replace(/ł/g, "l").replace(/\b(jr|sr|ii|iii|iv)\b\.?/g, "").replace(/[^a-z]/g, "");
const v = {}, r = {}, b0 = {}; for (const [n, x, ru, a] of res.L) { if (x > 0) v[nz(n)] = x; if (ru) r[nz(n)] = ru; if (a != null) b0[nz(n)] = a; }
if (Object.keys(v).length < 300) { console.log(`ERRORE: troppo pochi valori letti (${Object.keys(v).length}): file non toccato`); process.exit(1); }
const agg = res.agg.replace(/\s*\(.*\)\s*/, "").trim();
const txt = `/* FRONT OFFICE · valori dei giocatori come in Dreamers (letti dall'app Dynasty League, sola lettura) – generato da tools/valori_dreamers.mjs, non modificare a mano */\nconst VALORI_DR=${JSON.stringify({ agg, v, r, b0, tk: res.tk, cy: res.cy })};\n`;
if (existsSync(OUT) && readFileSync(OUT, "utf8") === txt) { console.log(`Valori Dreamers: nessuna novità (${Object.keys(v).length} giocatori, al ${agg})`); process.exit(0); }
writeFileSync(OUT, txt);
console.log(`Valori Dreamers scritti: ${Object.keys(v).length} giocatori, aggiornati al ${agg}`);
