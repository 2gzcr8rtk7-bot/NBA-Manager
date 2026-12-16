/* FRONT OFFICE · base dell'app: quello che il gioco (motore Bleepers) si aspetta di trovare.
   Qui non ci sono dati inventati: i dati NBA arrivano da dati/stagione.js e dati/giocatori.js (ESPN).
   Le parti dell'app originale che Front Office non ha (Dreamers, Dynasty TV, valori Dreamers) sono vuote. */
let cur="bdream",curTeam=null,curPlayer=null;
const VIEWS={};
function render(){const m=document.getElementById("main");if(!m)return;const f=VIEWS[cur]||VIEWS.bdream;m.innerHTML=`<div class="view">${f?f():""}</div>`;try{foBar()}catch(e){}}
/* niente lega Dynasty / Dreamers */
const ROSTER={},TEAMS={},VALORI={},VALORI_AGG=(typeof VALORI_DR!=="undefined"&&VALORI_DR.agg)||(typeof TV!=="undefined"&&TV.upd||"").slice(0,10),VAL_MAN={},VAL_CR={},TRADES=[],CREDITI={},DEBITI=[],SPECIALI=[],GM_DICH={},GM_OBJ={},GM_GUSTI={},INF_STELLE={},COLDRAFT=null;
const CY_PESI=(typeof VALORI_DR!=="undefined"&&VALORI_DR.cy)?{k:VALORI_DR.cy}:null;
const VAL_EXP=1.4,STAGIONE_CORRENTE="26/27";
const ROSTER_HAS=()=>false;
const isRookie=n=>{try{return NBA_ANNO[n]===NBA_STAG-1}catch(e){return false}};
/* valori del Dreamers: non esistono in Front Office (il gioco usa la sua stima dai PDK veri) */
function valStorico(){try{return{weeks:VALORI_DR.tk?[VALORI_DR.tk]:[]}}catch(e){return{weeks:[]}}}function valAt(){return null}function valOf(){return null}function faValStima(){return null}function faAuto(){return null}
function faValK(){return 1}function rkMix(){return null}function rkAnno(n){try{const y=NBA_STAG-NBA_ANNO[n];return y>=1&&y<=3?y:3}catch(e){return 3}}function faBase(){return null}function valBaseStorica(){return null}
/* turni del fantasy (stesso calendario di Bleepers): 46 turni dal 25/10/2026 al 6/4/2027 */
const DR_REG=36,DR_TOT=46,DR_OFF=2,DR_SCHED=[];
const DR={tab:"turno",k:null,open:null,team:null,th:1};
function drWeek(){return{}}function drStand(){return[]}function fantaLiveNotte(){return null}
const jersey=()=>"";
/* formula del valore (come nell'app originale): PDK di riferimento, età, stelle infortuni (2,5 = neutro) */
const VAL_INJ_B=.75;
const valF=(p,eta,inj)=>Math.pow(Math.max(p,4),1.78)*Math.pow(.93,eta-25)*Math.pow(VAL_INJ_B,Math.max(0,2.5-inj));
/* infortuni ESPN → INJ (lo legge il gioco); vedi injSyncFO in fondo al core */
/* VALORI COME IN DREAMERS (dati/valori.js, letti ogni notte dall'app Dynasty League in sola lettura): nome → valore */
const foNz=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ø/g,"o").replace(/ł/g,"l").replace(/\b(jr|sr|ii|iii|iv)\b\.?/g,"").replace(/[^a-z]/g,"");
function foRuoloDR(n){try{return VALORI_DR.r[foNz(n)]||null}catch(e){return null}}
function foBaseDR(n){try{const v=VALORI_DR.b0[foNz(n)];return v>0?v:null}catch(e){return null}}
function foValDR(n){try{const v=VALORI_DR.v[foNz(n)];return v>0?v:null}catch(e){return null}}
/* schede complete dell'app originale (non incluse: troppo pesanti) */
const vFAP=()=>"",vGiocatore=()=>"";
