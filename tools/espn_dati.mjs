// FRONT OFFICE · DATI NBA DA ESPN
// Lo lancia GitHub da solo ogni notte (.github/workflows/dati-espn.yml): nessuno deve lanciare niente a mano.
// Scrive due file usati dall'app:
//   dati/stagione.js   → TV: squadre, calendario della stagione, risultati e tabellini di ogni partita finita (con PDK)
//   dati/giocatori.js  → FA (tutti i giocatori NBA con le medie), NASCITA, NBA_ANNO, GMNBA (rose ESPN), INFORTUNI, REPORT_INFO
// Le stagioni passate (medie PDK 2025/26 e 2024/25) stanno in dati/scorse.json, rifatto da tools/espn_scorse.mjs (una volta sola).
// Fonte unica: ESPN (site.api.espn.com, nessuna chiave). Niente dati inventati: se ESPN non risponde o i controlli non tornano
// lo script esce con errore e NON scrive niente (restano i dati di prima).
// Uso: node tools/espn_dati.mjs            notti nuove fino a quella appena finita + calendario + rose + infortuni
//      node tools/espn_dati.mjs --tutto    ricarica tutta la stagione dall'inizio
//      node tools/espn_dati.mjs --prova    fa tutto ma non scrive
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const ARG = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; }));
const SEASON_START = "2026-10-20", SEASON_END = "2027-04-11", LAB = "26/27", NBA_STAG = 2027;
const API = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba";
const OUT_TV = "dati/stagione.js", OUT_PL = "dati/giocatori.js", SCORSE = "dati/scorse.json";

/* ---------- rete ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(url) {
  let err;
  for (let t = 1; t <= 5; t++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "front-office", "Accept": "application/json" }, signal: AbortSignal.timeout(20000) });
      if (r.ok) return await r.json();
      err = new Error(`HTTP ${r.status}`); if (r.status < 500 && r.status !== 429) break;
    } catch (e) { err = e; }
    await sleep(1500 * t);
  }
  throw new Error(`ESPN non raggiungibile (${url}): ${err && err.message}`);
}
async function pool(items, n, fn) { const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }

/* ---------- date ---------- */
const nyDate = iso => new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
const romaDate = iso => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Rome" });
const romaOra = iso => new Date(iso).toLocaleTimeString("it-IT", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit", hour12: false });
const addDay = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const now = new Date(), rome = k => now.toLocaleString("it-IT", { timeZone: "Europe/Rome", ...k });
const AGG = rome({ day: "2-digit", month: "2-digit", year: "numeric" }), ORA = rome({ hour: "2-digit", minute: "2-digit", hour12: false });
const ROMA_OGGI = now.toLocaleDateString("en-CA", { timeZone: "Europe/Rome" });
const FINO = ARG.fino || addDay(ROMA_OGGI, -1);   // ultima notte USA già finita

/* ---------- sigle e nomi ---------- */
const ESPN_AB = { GS: "GSW", NY: "NYK", NO: "NOP", SA: "SAS", UTAH: "UTA", WSH: "WAS" }, esAb = a => ESPN_AB[a] || a;
// id NBA.com delle squadre (servono per i file dei loghi in loghi/nba/<id>.svg)
const NBA_ID = { ATL: 1610612737, BOS: 1610612738, BKN: 1610612751, CHA: 1610612766, CHI: 1610612741, CLE: 1610612739, DAL: 1610612742, DEN: 1610612743,
  DET: 1610612765, GSW: 1610612744, HOU: 1610612745, IND: 1610612754, LAC: 1610612746, LAL: 1610612747, MEM: 1610612763, MIA: 1610612748, MIL: 1610612749,
  MIN: 1610612750, NOP: 1610612740, NYK: 1610612752, OKC: 1610612760, ORL: 1610612753, PHI: 1610612755, PHX: 1610612756, POR: 1610612757, SAC: 1610612758,
  SAS: 1610612759, TOR: 1610612761, UTA: 1610612762, WAS: 1610612764 };

/* ---------- PDK: formula Dunkest (come tvPdk dell'app originale) ---------- */
export function pdk(s, starter, win) {
  let v = s.pts + s.dreb + 1.25 * s.oreb + 1.5 * (s.ast + s.stl + s.blk) - 1.5 * s.tov - (s.fga - s.fgm) - (s.fta - s.ftm) + (starter ? 1 : 0);
  const t = s.tpm; v += t >= 5 ? 5 : t >= 3 ? t : 0;
  const c = [s.pts, s.reb, s.ast, s.stl, s.blk].filter(x => x >= 10).length; v += c >= 4 ? 50 : c === 3 ? 10 : c === 2 ? 5 : 0;
  if (win) v += .05 * Math.abs(v); return Math.round(v * 100) / 100;
}
const num = v => { const x = parseFloat(String(v == null ? "" : v).replace("+", "")); return isNaN(x) ? 0 : x; };
const pair = v => { const m = String(v || "").split("-"); return [num(m[0]), num(m[1])]; };

/* tabellino ESPN di una partita finita → {a:[righe], h:[righe], err:[]} ; riga = [nome, titolare, "mm:ss", pts, oreb, dreb, reb, ast, stl, blk, tov, pf, fgm, fga, tpm, tpa, ftm, fta, +/-, pdk] */
export async function tabellino(id, A, H, sa, sh) {
  const S = await getJSON(`${API}/summary?event=${id}`), P = (S.boxscore && S.boxscore.players) || [], out = { a: [], h: [], err: [], pos: {}, ids: {} };
  for (const [sd, team, mine, their] of [["a", A, sa, sh], ["h", H, sh, sa]]) {
    const T = P.find(t => esAb(t.team.abbreviation) === team); if (!T) { out.err.push(`manca il tabellino di ${team}`); continue; }
    const St = (T.statistics || [])[0] || {}, lab = (St.labels || St.names || []).map(z => String(z).toUpperCase()), ix = z => lab.indexOf(z);
    let somma = 0;
    for (const p of St.athletes || []) {
      const a = p.athlete || {}, n = a.displayName || ""; if (!n) continue;
      if (a.position && a.position.abbreviation) out.pos[n] = a.position.abbreviation; if (a.id) out.ids[n] = a.id;
      if (p.didNotPlay || !p.stats || !p.stats.length) continue;
      const s = p.stats, gv = z => ix(z) >= 0 ? s[ix(z)] : 0;
      const [fgm, fga] = pair(gv("FG")), [tpm, tpa] = pair(gv("3PT")), [ftm, fta] = pair(gv("FT"));
      const st = { pts: num(gv("PTS")), oreb: num(gv("OREB")), dreb: num(gv("DREB")), reb: num(gv("REB")), ast: num(gv("AST")), stl: num(gv("STL")), blk: num(gv("BLK")),
        tov: num(gv("TO")), pf: num(gv("PF")), fgm, fga, tpm, tpa, ftm, fta };
      const mn = String(gv("MIN") || "0"), [mm, ss] = mn.includes(":") ? mn.split(":").map(z => parseInt(z) || 0) : [parseInt(mn) || 0, 0];
      somma += st.pts;
      out[sd].push([n, p.starter ? 1 : 0, mm + ":" + String(ss).padStart(2, "0"), st.pts, st.oreb, st.dreb, st.reb, st.ast, st.stl, st.blk, st.tov, st.pf,
        fgm, fga, tpm, tpa, ftm, fta, Math.round(num(gv("+/-"))), pdk(st, p.starter, mine > their)]);
    }
    if (somma !== mine) out.err.push(`${team}: somma punti giocatori ${somma} ≠ punteggio ${mine}`);
    if (out[sd].length < 5) out.err.push(`${team}: meno di 5 giocatori nel tabellino`);
    out[sd].sort((x, y) => (y[1] - x[1]) || (parseInt(y[2]) - parseInt(x[2])) || (y[3] - x[3]));
  }
  return out;
}

/* partite di una notte (data USA) dal tabellone ESPN */
export async function notte(d) {
  const sb = await getJSON(`${API}/scoreboard?dates=${d.replace(/-/g, "")}`), L = [];
  for (const e of sb.events || []) {
    if (nyDate(e.date) !== d) continue;
    const c = e.competitions[0], ty = (e.status || c.status || {}).type || {}, sty = ((e.season || {}).type);
    const h = c.competitors.find(x => x.homeAway === "home"), a = c.competitors.find(x => x.homeAway === "away");
    const A = esAb(a.team.abbreviation), H = esAb(h.team.abbreviation);
    if (!NBA_ID[A] || !NBA_ID[H]) continue;   // All-Star, squadre non NBA
    const stato = /POSTPONED|CANCELED|CANCELLED/.test(ty.name || "") ? "R" : ty.completed && ty.state === "post" ? "F" : ty.state === "in" ? "L" : "S";
    const rd = romaDate(e.date), ora = romaOra(e.date) + (rd > d ? "+1" : "");
    L.push({ id: e.id, A, H, sa: num(a.score), sh: num(h.score), per: (e.status || {}).period || 0, stato, ora, sty });
  }
  return L;
}

async function main() {
  /* ---------- dati di prima ---------- */
  let TV = null;
  if (!ARG.tutto && existsSync(OUT_TV)) TV = new Function(readFileSync(OUT_TV, "utf8") + ";return TV")();
  if (!TV) TV = { upd: "", teams: {}, rec: {}, days: {}, box: {} };
  const fatte = new Set(Object.entries(TV.days).filter(([d, L]) => L.length && L.every(g => g[5] === "F" || g[5] === "R")).map(([d]) => d));

  /* ---------- squadre ---------- */
  const tj = await getJSON(`${API}/teams`), TEAMS = tj.sports[0].leagues[0].teams.map(x => x.team);
  if (TEAMS.length !== 30) throw new Error(`ESPN: ${TEAMS.length} squadre invece di 30`);
  for (const t of TEAMS) { const ab = esAb(t.abbreviation); TV.teams[ab] = [t.displayName, NBA_ID[ab], "#" + (t.color || "333333").toUpperCase()]; }

  /* ---------- calendario + notti finite ---------- */
  const giorni = []; for (let d = SEASON_START; d <= SEASON_END; d = addDay(d, 1)) giorni.push(d);
  const ERR = [], NUOVE = [];
  const cal = await pool(giorni, 6, async d => (fatte.has(d) && d <= FINO) ? null : await notte(d));
  for (let i = 0; i < giorni.length; i++) {
    const d = giorni[i], L = cal[i]; if (!L) continue;
    const old = TV.days[d] || [];
    const reg = L.filter(g => g.sty === 2 || g.sty === 6 || g.sty == null);   // regular season (+ NBA Cup a eliminazione)
    TV.days[d] = reg.map(g => { const o = old.find(x => x[0] === g.A && x[1] === g.H);
      return [g.A, g.H, g.stato === "F" ? g.sa : null, g.stato === "F" ? g.sh : null, g.per > 4 ? 1 : 0, g.stato === "F" ? "F" : g.stato === "R" ? "R" : "S", g.stato === "F" ? "" : g.ora, g.stato === "F" ? `${d}_${g.A}${g.H}` : (o && o[7]) || "", g.id]; });
    if (!TV.days[d].length) delete TV.days[d];
    if (d <= FINO) for (const g of reg) {
      if (g.stato === "F" && !TV.box[`${d}_${g.A}${g.H}`]) NUOVE.push({ d, ...g });
      if (g.stato === "L" || (g.stato === "S" && d < FINO)) ERR.push(`${d} ${g.A}-${g.H}: partita non ancora finita su ESPN`);
    }
  }
  console.log(`Calendario: ${Object.keys(TV.days).length} giorni · tabellini da scaricare: ${NUOVE.length}`);

  /* ---------- tabellini nuovi ---------- */
  const POS = {}, IDS = {};
  const BX = await pool(NUOVE, 6, async g => { const b = await tabellino(g.id, g.A, g.H, g.sa, g.sh); b.err.forEach(e => ERR.push(`${g.d} ${g.A}-${g.H}: ${e}`)); return b; });
  NUOVE.forEach((g, i) => { const b = BX[i]; TV.box[`${g.d}_${g.A}${g.H}`] = { a: b.a, h: b.h, src: "ESPN" }; Object.assign(POS, b.pos); Object.assign(IDS, b.ids); });
  if (ERR.length) { console.log("ERRORE: dati ESPN non affidabili, nessun file scritto:\n  " + ERR.slice(0, 40).join("\n  ")); process.exit(2); }

  /* record delle squadre */
  const rec = {}; Object.keys(TV.teams).forEach(t => rec[t] = [0, 0]);
  for (const day of Object.values(TV.days)) for (const G of day) if (G[5] === "F") { const wA = G[2] > G[3]; rec[G[0]][wA ? 0 : 1]++; rec[G[1]][wA ? 1 : 0]++; }
  TV.rec = rec; TV.upd = `${AGG} · ${ORA}`; TV.src = "Calendario, risultati e tabellini: ESPN. PDK con la formula Dunkest.";

  /* ---------- rose ESPN (squadra, ruolo, numero, nascita, anni in NBA) ---------- */
  const ROSE = await pool(TEAMS, 6, async t => ({ ab: esAb(t.abbreviation), r: await getJSON(`${API}/teams/${t.id}/roster`) }));
  const RU = {}, NASCITA = {}, NBA_ANNO = {}, INFO = {};
  for (const { ab, r } of ROSE) for (const a of r.athletes || []) {
    const n = a.displayName; if (!n) continue;
    const pos = (a.position && a.position.abbreviation) || "";
    RU[n] = { t: ab, r: pos }; INFO[n] = { t: ab, pos, j: a.jersey || "" };
    if (a.dateOfBirth) NASCITA[n] = a.dateOfBirth.slice(0, 10);
    if (a.experience && a.experience.years != null) NBA_ANNO[n] = NBA_STAG - 1 - a.experience.years;
  }
  if (Object.keys(RU).length < 400) throw new Error(`rose ESPN incomplete (${Object.keys(RU).length} giocatori)`);

  /* ---------- tutti i giocatori: medie di quest'anno dai tabellini ---------- */
  const LOG = {};
  for (const d of Object.keys(TV.days).sort()) for (const G of TV.days[d]) { const B = G[7] && TV.box[G[7]]; if (!B) continue;
    for (const [sd, team] of [["a", G[0]], ["h", G[1]]]) for (const r of B[sd]) (LOG[r[0]] ||= { t: team, L: [] }).L.push(r), LOG[r[0]].t = team; }
  const SC = existsSync(SCORSE) ? JSON.parse(readFileSync(SCORSE, "utf8")) : {};
  const ruolo = p => { const s = String(p || "").toUpperCase(); return s.startsWith("C") ? "C" : s.startsWith("G") || s === "PG" || s === "SG" ? "G" : "F"; };
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
  const nomi = new Set([...Object.keys(RU), ...Object.keys(LOG)]);
  const FA = [];
  for (const n of nomi) {
    const I = INFO[n], D = LOG[n], st = {};
    if (D && D.L.length) { const L = D.L, g = L.length, mn = L.reduce((a, r) => a + parseInt(r[2]) + (parseInt(r[2].split(":")[1]) || 0) / 60, 0) / g, pk = L.reduce((a, r) => a + r[19], 0) / g;
      st[LAB] = [g, r1(mn), r1(pk), mn ? r2(pk / mn) : null, r1(L.reduce((a, r) => a + r[3], 0) / g), r1(L.reduce((a, r) => a + r[6], 0) / g), r1(L.reduce((a, r) => a + r[7], 0) / g)]; }
    for (const z of ["25/26", "24/25"]) if (SC[z] && SC[z][n]) st[z] = SC[z][n];
    FA.push([n, I ? I.t : D.t, ruolo(I ? I.pos : POS[n]), I ? I.j : "", st]);
  }
  const best = f => { for (const s of [LAB, "25/26", "24/25"]) if (f[4][s]) return f[4][s][2]; return -999; };
  FA.sort((a, b) => best(b) - best(a));

  /* ---------- infortuni ESPN ---------- */
  const TRI = JSON.parse(readFileSync(new URL("./tri.json", import.meta.url), "utf8"));
  const trI = t => String(t || "").replace(/[A-Za-z']+/g, w => TRI[w.toLowerCase()] || w);
  const mapSt = (st, fs) => { const a = String(st).toLowerCase(), c = String(fs).toLowerCase(); return /\bout\b|suspen/.test(a) ? "out" : /doubt/.test(a + " " + c) ? "dubbio" : /question/.test(a + " " + c) ? "quest" : /probab/.test(a + " " + c) ? "prob" : "dtd"; };
  const IJ = await getJSON(`${API}/injuries`), lista = [];
  for (const tm of IJ.injuries || []) for (const i of tm.injuries || []) {
    const a = i.athlete || {}, n = a.displayName; if (!n) continue; const d = i.details || {}, fs = (d.fantasyStatus && (d.fantasyStatus.description || d.fantasyStatus.abbreviation)) || "";
    const parte = trI(d.detail || d.location || ""), fem = /a$/.test(parte.split(" ").pop()), lato = /left/i.test(d.side || "") ? (fem ? "sinistra" : "sinistro") : /right/i.test(d.side || "") ? (fem ? "destra" : "destro") : "";
    let tipo = [[parte, lato].filter(Boolean).join(" "), trI(d.type || "")].filter(Boolean).join(" · ") || "Non specificato";
    const m = String(d.returnDate || "").match(/(\d{4})-(\d{2})-(\d{2})/);
    lista.push({ p: n, nba: (RU[n] && RU[n].t) || esAb((a.team && a.team.abbreviation) || ""), stato: mapSt(i.status, fs + " " + (i.shortComment || "") + " " + (i.longComment || "")),
      tipo: tipo.charAt(0).toUpperCase() + tipo.slice(1), ...(m ? { rientro: `Rientro stimato ${m[3]}/${m[2]}` } : {}), ...(i.shortComment ? { nota: i.shortComment } : {}), fonti: ["ESPN"] });
  }
  const INFORTUNI = { agg: `${AGG} · ${ORA}`, fonti: ["ESPN – NBA Injuries"], lista };

  /* ---------- niente da salvare? (l'ora di aggiornamento da sola non conta) ---------- */
  const firma = () => JSON.stringify([{ ...TV, upd: "" }, FA, NASCITA, NBA_ANNO, RU, lista]);
  if (existsSync(OUT_TV) && existsSync(OUT_PL) && !ARG.forza) { try {
    const vTV = new Function(readFileSync(OUT_TV, "utf8") + ";return TV")(), V = new Function(readFileSync(OUT_PL, "utf8") + ";return [FA,NASCITA,NBA_ANNO,GMNBA.ruoli,INFORTUNI.lista]")();
    if (JSON.stringify([{ ...vTV, upd: "" }, ...V]) === firma()) { console.log("Nessuna novità rispetto ai dati salvati: file non toccati"); return; } } catch (e) {} }

  /* ---------- registro delle corse ---------- */
  let RI = { runs: [] }; if (existsSync(OUT_PL)) try { RI = new Function(readFileSync(OUT_PL, "utf8") + ";return REPORT_INFO")() || RI; } catch (e) {}
  const notti = [...new Set(NUOVE.map(g => g.d))].sort();
  const ultima = Object.keys(TV.days).filter(d => TV.days[d].some(g => g[5] === "F")).sort().pop();
  RI.runs.unshift({ quando: `${AGG} · ${ORA}`, fonte: "ESPN", notti, fino: ultima, partite: NUOVE.length, esito: "ok" }); RI.runs = RI.runs.slice(0, 30);

  console.log(`Partite nuove: ${NUOVE.length} (${notti.join(", ") || "nessuna notte nuova"}) · giocatori: ${FA.length} · nelle rose: ${Object.keys(RU).length} · infortuni: ${lista.length} · ultima notte: ${ultima}`);
  if (ARG.prova) { console.log("--prova: nessun file scritto"); return; }
  const J = x => JSON.stringify(x);
  writeFileSync(OUT_TV, `/* FRONT OFFICE · stagione NBA ${LAB} da ESPN – generato da tools/espn_dati.mjs, non modificare a mano */\nconst TV=${J(TV)};\n`);
  writeFileSync(OUT_PL, `/* FRONT OFFICE · giocatori NBA da ESPN – generato da tools/espn_dati.mjs, non modificare a mano */\n` +
    `const NBA_STAG=${NBA_STAG};\nconst FA=${J(FA)};\nconst NASCITA=${J(NASCITA)};\nconst NBA_ANNO=${J(NBA_ANNO)};\nconst GMNBA={ruoli:${J(RU)}};\n` +
    `const INFORTUNI=${J(INFORTUNI)};\nconst REPORT_INFO=${J(RI)};\n`);
  console.log(`Scritti ${OUT_TV} e ${OUT_PL} · ${AGG} ${ORA}`);
}
if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.log("ERRORE: " + e.message); process.exit(1); });
