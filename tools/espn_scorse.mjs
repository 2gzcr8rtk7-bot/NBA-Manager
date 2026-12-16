// FRONT OFFICE · STAGIONI PASSATE DA ESPN (2025/26 e 2024/25) → dati/scorse.json
// Medie per giocatore ricalcolate dai tabellini ESPN di tutte le partite di regular season, con la stessa formula PDK di quest'anno:
//   nome → [partite, minuti medi, PDK medi, PDK per minuto, punti, rimbalzi, assist]
// Si lancia una volta sola (i dati delle stagioni finite non cambiano); il workflow lo rilancia solo se il file manca.
import { writeFileSync } from "node:fs";
import { notte, tabellino } from "./espn_dati.mjs";
const STAG = { "25/26": ["2025-10-21", "2026-04-12"], "24/25": ["2024-10-22", "2025-04-13"] };
const addDay = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
async function pool(items, n, fn) { const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }
const OUT = {};
for (const [lab, [da, a]] of Object.entries(STAG)) {
  const giorni = []; for (let d = da; d <= a; d = addDay(d, 1)) giorni.push(d);
  const cal = await pool(giorni, 6, d => notte(d));
  const P = []; giorni.forEach((d, i) => cal[i].filter(g => g.stato === "F" && g.sty === 2).forEach(g => P.push(g)));
  let err = 0; const LOG = {};
  await pool(P, 6, async g => { try { const b = await tabellino(g.id, g.A, g.H, g.sa, g.sh); for (const sd of ["a", "h"]) for (const r of b[sd]) (LOG[r[0]] ||= []).push(r); } catch (e) { err++; } });
  if (err > P.length * .02) { console.log(`ERRORE ${lab}: ${err} tabellini non scaricati su ${P.length}`); process.exit(1); }
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, M = {};
  for (const [n, L] of Object.entries(LOG)) { const g = L.length, mn = L.reduce((s, r) => s + parseInt(r[2]) + (parseInt(r[2].split(":")[1]) || 0) / 60, 0) / g, pk = L.reduce((s, r) => s + r[19], 0) / g;
    M[n] = [g, r1(mn), r1(pk), mn ? r2(pk / mn) : null, r1(L.reduce((s, r) => s + r[3], 0) / g), r1(L.reduce((s, r) => s + r[6], 0) / g), r1(L.reduce((s, r) => s + r[7], 0) / g)]; }
  OUT[lab] = M; console.log(`${lab}: ${P.length} partite, ${Object.keys(M).length} giocatori${err ? `, ${err} tabellini mancanti` : ""}`);
}
writeFileSync("dati/scorse.json", JSON.stringify(OUT));
console.log("Scritto dati/scorse.json");
