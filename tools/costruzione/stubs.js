/* FRONT OFFICE · base dell'app: quello che il gioco (motore Bleepers) si aspetta di trovare.
   Qui non ci sono dati inventati: i dati NBA arrivano da dati/stagione.js e dati/giocatori.js (ESPN).
   Le parti dell'app originale che Front Office non ha (Dreamers, Dynasty TV, valori Dreamers) sono vuote. */
let cur="bdream",curTeam=null,curPlayer=null;
const VIEWS={};
function render(){const m=document.getElementById("main");if(!m)return;const f=VIEWS[cur]||VIEWS.bdream;m.innerHTML=`<div class="view">${f?f():""}</div>`}
/* niente lega Dynasty / Dreamers */
const ROSTER={},TEAMS={},VALORI={},VALORI_AGG=null,VAL_MAN={},VAL_CR={},TRADES=[],CREDITI={},DEBITI=[],SPECIALI=[],GM_DICH={},GM_OBJ={},GM_GUSTI={},INF_STELLE={},COLDRAFT=null,CY_PESI=null;
const VAL_EXP=1.4,STAGIONE_CORRENTE="26/27";
const ROSTER_HAS=()=>false;
const isRookie=n=>{try{return NBA_ANNO[n]===NBA_STAG-1}catch(e){return false}};
/* valori del Dreamers: non esistono in Front Office (il gioco usa la sua stima dai PDK veri) */
function valStorico(){return null}function valAt(){return null}function valOf(){return null}function faValStima(){return null}function faAuto(){return null}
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
