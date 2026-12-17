// FRONT OFFICE · ARCHIVIO PARTITA PER PARTITA DELLE STAGIONI PASSATE (tabellini ESPN) → dati/archivio-2526.json, dati/archivio-2425.json
// Per la scheda giocatore (come in Dreamers): ogni partita di regular season di ogni giocatore, con la stessa formula PDK di quest'anno.
//   { "d0": "2025-10-21", "p": { nome: [[giorno, avversario, f, min, pt, rb, as, st, bl, pp, tcR, tcT, 3R, 3T, tlR, tlT, pdk], ...] } }
//   giorno = giorni dal d0 (data USA) · f = 1 in casa + 2 titolare + 4 vittoria · min con un decimale
// Le stagioni finite non cambiano: si lancia una volta sola (il workflow lo rilancia solo se i file mancano).
import { writeFileSync, existsSync } from "node:fs";
import { notte, tabellino } from "./espn_dati.mjs";
const STAG = { "2526": ["2025-10-21", "2026-04-12"], "2425": ["2024-10-22", "2025-04-13"] };
const addDay = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const gdiff = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
async function pool(items, n, fn) { const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }
const forza = process.argv.includes("--forza");
for (const [lab, [da, a]] of Object.entries(STAG)) {
  const file = `dati/archivio-${lab}.json`; if (existsSync(file) && !forza) { console.log(`${file} c'è già`); continue; }
  const giorni = []; for (let d = da; d <= a; d = addDay(d, 1)) giorni.push(d);
  const cal = await pool(giorni, 6, d => notte(d).catch(() => notte(d)));
  const P = []; giorni.forEach((d, i) => (cal[i] || []).filter(g => g.stato === "F" && g.sty === 2).forEach(g => P.push([d, g])));
  let err = 0; const LOG = {};
  await pool(P, 6, async ([d, g]) => { let b = null; for (let t = 0; t < 3 && !b; t++) { try { b = await tabellino(g.id, g.A, g.H, g.sa, g.sh) } catch (e) {} } if (!b) { err++; return }
    for (const sd of ["a", "h"]) { const casa = sd === "h", opp = casa ? g.A : g.H, vinta = casa ? g.sh > g.sa : g.sa > g.sh;
      for (const r of b[sd]) { const [mm, ss] = String(r[2]).split(":"), mn = Math.round(((parseInt(mm) || 0) + (parseInt(ss) || 0) / 60) * 10) / 10; if (mn <= 0) continue;
        (LOG[r[0]] ||= []).push([gdiff(da, d), opp, (casa ? 1 : 0) + (r[1] ? 2 : 0) + (vinta ? 4 : 0), mn, r[3], r[6], r[7], r[8], r[9], r[10], r[12], r[13], r[14], r[15], r[16], r[17], Math.round(r[19] * 10) / 10]) } } });
  if (err > P.length * .02) { console.log(`ERRORE ${lab}: ${err} tabellini non scaricati su ${P.length}`); process.exit(1); }
  for (const L of Object.values(LOG)) L.sort((x, y) => x[0] - y[0]);
  writeFileSync(file, JSON.stringify({ d0: da, p: LOG }));
  console.log(`${file}: ${P.length} partite, ${Object.keys(LOG).length} giocatori${err ? `, ${err} tabellini mancanti` : ""}`);
}
