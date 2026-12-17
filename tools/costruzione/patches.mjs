import fs from 'node:fs';
const OTV = fs.readFileSync(new URL('./officetv.js', import.meta.url), 'utf8');
const HOMEJS = fs.readFileSync(new URL('./home.js', import.meta.url), 'utf8');
// Modifiche di Front Office al motore Bleepers: [descrizione, testo originale (stringa o RegExp), testo nuovo]
// Le stringhe si sostituiscono dappertutto; se una non si trova la costruzione lo segnala.
export const PATCHES = [
  // scritte (wordmark) delle squadre bot della lega originale: nella Copia NBA si usano i loghi NBA
  ['via le scritte delle squadre bot', /const WM=\{"ROB":[^\n]*\n/, 'const WM={};\n'],

  // memoria del telefono separata da Dynasty League (stesso indirizzo github.io: senza questo i salvataggi si mescolerebbero)
  ['memoria: salvataggi', '"dl_bdr_', '"fo_bdr_'],
  ['memoria: ricarica', '"bd_reload"', '"fo_reload"'],
  ['memoria: filtri', '"bd_svf_"', '"fo_svf_"'],
  ['memoria: ai', '"bd_ai"', '"fo_ai"'],
  ['memoria: trade', '"bdtrk_"', '"fotrk_"'],

  // solo la modalità Copia NBA: la scheda «Nuova partita» va dritta alla scelta della franchigia NBA
  ['solo Copia NBA nella nuova partita', '  const tot=(C.io?1:0)+C.sel.length;\n  const tipo=`<h4 class="drplh" style="margin-top:0">Come si parte',
    '  const tot=(C.io?1:0)+C.sel.length;\n  C.tipo="nba";return nbaForm(C);\n  const tipo=`<h4 class="drplh" style="margin-top:0">Come si parte'],
  // niente leghe condivise con codice (servivano gli strumenti della lega Dynasty)
  ['via «Entra in una lega con altre persone»', 'function uffEntraCard(){', 'function uffEntraCard(){return"";'],
  ['testo dei salvataggi', 'Ogni salvataggio è una dinastia a sé, salvata su questo telefono: scegli quante squadre (da 8 a 16) e quale guidare, fai il draft a crediti contro i GM bot e la lega va avanti da sola con le partite NBA vere, anno dopo anno.',
    'Ogni salvataggio è una dinastia a sé, salvata su questo telefono: scegli la tua franchigia NBA, le altre 29 le guidano i GM bot, e la lega va avanti da sola con le partite NBA vere, anno dopo anno.'],

  // menu: niente Dynasty TV (per ora), «Dreamers» diventa «Lega»
  ['menu: Lega e Office TV', '["dr","Dreamers"],["tv","Dynasty TV"],', '["dr","Lega"],["tv","Office TV"],'],
  // Office TV leggera al posto di Dynasty TV (vedi officetv.js)
  ['Office TV', 'function vTVb(){', OTV + '\nfunction vTVb(){return vOTV();'],
  ['intestazione della lega', '<span class="drlogo">BLEEPERS</span><small>Dreamers contro i GM bot', '<span class="drlogo">FRONT OFFICE</span><small>Copia NBA contro i GM bot'],
  ['nota in fondo', 'Partite e PDK veri della NBA (Dynasty TV, ${H(TV.upd||"")}). Turni, punteggi, mercato, aste e trade speciali come nel Dreamers originale; gli altri GM sono bot.',
    'Partite, tabellini e PDK veri della NBA da ESPN (aggiornati il ${H(TV.upd||"")}). Le altre 29 franchigie sono guidate dai GM bot.'],
  ['aiuto chat: sezioni', 'In alto hai le sezioni: Dreamers (turno, calendario, classifica, playoff), Dynasty TV, Statistiche', 'In alto hai le sezioni: Lega (turno, calendario, classifica, playoff), Office TV, Statistiche'],
  ['aiuto chat: percorsi', /in Dreamers › /g, 'in Lega › '],

  // logo in alto: quello di Front Office
  ['logo in alto', 'img/98cb6dfa2b36.webp', 'icone/icon-192-v1.png'],
  // via la freccia rossa «esci» (in Front Office si resta sempre nel gioco: i salvataggi sono nel menu)
  ['via il tasto esci', /<button class="bdtb bk" data-cd="exit" aria-label="Torna a Dreamers">[\s\S]*?<\/button>/, ''],
  // via gli strumenti dell'app originale (College, Efficienza Cup, Trend, Comparatore) che Front Office non ha
  ['via gli strumenti esterni nelle Statistiche', 'function statTools(){return`', 'function statTools(){return"";return`'],

  // HOME: al posto della fila di 30 loghi piccoli, le due classifiche Est e Ovest (tocca una squadra per aprirla)
  ['home: classifiche Est e Ovest', '<div class="hmrail" style="--rc:${N<=8?N:Math.ceil(N/2)}">${claEW(st).map(x=>`<button class="hrl" data-cd="team" data-t="${x.t}" style="--tc:${TM[x.t].bg}" aria-label="${TM[x.t].name} ${x.w}-${x.l}">${badgeT(x.t)}<small>${x.w}-${x.l}</small></button>`).join("")}</div>',
    '${NBAM()?hBach(st):`<div class="hmrail" style="--rc:${N<=8?N:Math.ceil(N/2)}">${claEW(st).map(x=>`<button class="hrl" data-cd="team" data-t="${x.t}" style="--tc:${TM[x.t].bg}" aria-label="${TM[x.t].name} ${x.w}-${x.l}">${badgeT(x.t)}<small>${x.w}-${x.l}</small></button>`).join("")}</div>`}'],
  ['home: funzione classifiche', 'function vHome(){if(!roseBase())',
    'function hConf(st){const C=G.cfg.conf||{},tab=(c,tit)=>{const L=st.filter(x=>(C[x.t]==="E")===(c==="E"));return`<div class="hcfc"><div class="hcfh"><span>${tit}</span><span>V-P</span></div>${L.map((x,i)=>`${i===8?`<div class="hcfcut"></div>`:""}<button class="hcfr${x.t===ME?" me":""}${i<8?" po":i===8&&false?"":x.t===ME?"":" x"}" data-cd="team" data-t="${x.t}" style="--tc:${TM[x.t].bg}" aria-label="${H(TM[x.t].name)} ${x.w}-${x.l}"><span class="hcfp">${i+1}</span>${badgeT(x.t)}<span class="hcfn">${H(TM[x.t].nick)}</span><span class="hcfwl">${x.w}-${x.l}</span></button>`).join("")}</div>`};return`<input type="checkbox" id="hcfx" class="hcfx" hidden><div class="hcf">${tab("E","Est")}${tab("W","Ovest")}</div><label for="hcfx" class="hcfmore"><span class="a">Classifica completa ▾</span><span class="b">Solo le prime 8 ▴</span></label>`}\nfunction vHome(){if(!roseBase())'],

  // HOME (bacheca in alto): schede Turno (tutte le sfide) e Classifica (Est e Ovest); via la striscia delle sfide con gli infortunati
  ['home: bacheca Turno/Classifica/Risultati', 'function hConf(st){',
    HOMEJS + '\nfunction hTurnoC(){let k=BDV.hk||kNow();k=Math.max(k0(),Math.min(NT,k));const W=week(k),stt=W.closed?"finale":W.started?"live":"da giocare";const P=pairs(k),rp=riposa(k);\n  const rows=P.map(([a,b])=>{const A=squadra(k,a,W),B=squadra(k,b,W),has=W.started&&A.score!=null&&B.score!=null,la=has&&A.score>B.score,lb=has&&B.score>A.score;return`<button type="button" class="htr${a===ME||b===ME?" me":""}" data-cd="open" data-k="${k}" data-a="${a}" data-b="${b}" aria-label="${H(TM[a].nick)} contro ${H(TM[b].nick)}"><span class="htt">${badgeT(a)}<span class="htn">${H(TM[a].nick)}</span></span><b class="hts${la?" w":lb?" l":""}">${has?f1(A.score):"–"}</b><i class="htd">-</i><b class="hts${lb?" w":la?" l":""}">${has?f1(B.score):"–"}</b><span class="htt r"><span class="htn">${H(TM[b].nick)}</span>${badgeT(b)}</span></button>`}).join("");\n  return`<div class="htnv"><button type="button" class="hmar" data-cd="hk" data-d="-1" ${k<=k0()?"disabled":""} aria-label="Turno precedente">‹</button><span><b>TURNO ${kL(k)}</b> · ${dIt(TURNI[k-1][0])}–${dIt(TURNI[k-1][1])} · ${W.started&&!W.closed?`<em class="htlv">LIVE</em>`:stt}</span><button type="button" class="hmar" data-cd="hk" data-d="1" ${k>=NT?"disabled":""} aria-label="Turno successivo">›</button></div><div class="htl">${rows||`<p class="hmvu">Nessuna sfida in questo turno.</p>`}</div>${rp.length&&P.length?`<p class="hmvu htrp">${isPO(k)?"Fuori dai playoff":"Riposa"}: ${rp.map(t=>TM[t].nick).join(", ")}</p>`:""}`}\nfunction hBach(st){const t=["n","t","c","r","w"].includes(BDV.hbt)?BDV.hbt:"n";let body="";try{body=t==="n"?hFranchigia(st):t==="w"?hNews(st):t==="c"?hStand(st):t==="r"?hNotteC():hTurnoC()}catch(e){console.error(e);body=`<p class="hmvu">Non disponibile.</p>`}return`<div class="hmcard m all hbach"><div class="hmtabs" role="tablist">${[["n",(TM[ME]?TM[ME].nick:"Home")],["c","Classifica"],["t","Turno"],["r","Stat. notte"],["w","News"]].map(([k,n])=>`<button type="button" class="hmtab${k===t?" on":""}${k==="n"?" hteam":""}" data-cd="hbt" data-k="${k}" role="tab" aria-selected="${k===t}">${n}</button>`).join("")}</div><div class="hbs hbs-${t}">${body}</div></div>`}\nfunction hConf(st){'],
  ['home: classifica intera', '${i<8?" po":i===8&&false?"":x.t===ME?"":" x"}', '${i<8?" po":""}'],
  ['home: via il tasto classifica completa', '<label for="hcfx" class="hcfmore"><span class="a">Classifica completa ▾</span><span class="b">Solo le prime 8 ▴</span></label>', ''],
  ['home: bacheca sotto nascosta (è già nelle schede)', '<div class="hmcard m all hmmulti${live?" live":""}">', '<div class="hmcard m all hmmulti${live?" live":""}${NBAM()?" hfo-off":""}">'],
  ['home: tasti della bacheca', 'else if(a==="hpg"){BDV.hpg=+d.k;top=false}', 'else if(a==="hpg"){BDV.hpg=+d.k;top=false}\n  else if(a==="hbt"){BDV.hbt=d.k;top=false}\n  else if(a==="hcf"){BDV.hcf=d.k;top=false}\n  else if(a==="hnf"){BDV.hnf=d.k;top=false}'],
  ['home: via la striscia sfide/infortunati', '<div class="hmqrow hsxf">${hSfide()}</div>', '${NBAM()?"":`<div class="hmqrow hsxf">${hSfide()}</div>`}'],
  ['home: bacheca sotto solo risultati della notte', 'const st=classifica(),pg=BDV.hpg||0,PGN=["Risultati","Turno","Classifica"]', 'const st=classifica(),pg=NBAM()?0:(BDV.hpg||0),PGN=NBAM()?["Risultati della notte"]:["Risultati","Turno","Classifica"]'],

  // VALORI: quelli di Dreamers (dati/valori.js); per chi non c'è resta la stima dell'app
  ['ruoli come in Dreamers', 'function addP(n,r,nba,nm,q){', 'function addP(n,r,nba,nm,q){r=foRuoloDR(n)||r;'],
  ['freccia del valore rispetto a inizio stagione', 'const vDelta0=n=>{try{const a=VAL_MAN[n],', 'const vDelta0=n=>{try{const a=foBaseDR(n),'],
  ['valori come in Dreamers', 'function dVal(n){if(LB_MAN[n]!=null)return LB_MAN[n];', 'function dVal(n){{const z=foValDR(n);if(z!=null)return z}if(LB_MAN[n]!=null)return LB_MAN[n];'],

  // BARRA IN BASSO: i tocchi sulla barra e sul pannello «Altro» valgono come quelli dentro il gioco
  ['tocchi dalla barra in basso', 'const b=e.target.closest("[data-cd]");if(!b||!b.closest(".bdroom")){', 'const b=e.target.closest("[data-cd]");if(!b||!b.closest(".bdroom,#fobar,#fosheet")){'],

  // parole rimaste sullo schermo
  ['valore Dreamers', /valore Dreamers/g, 'valore base'],
  ['valori Dreamers', /([Vv])alori Dreamers/g, '$1alori base'],
  ['calcolatore Dreamers', /calcolatore Dreamers/g, 'calcolatore dei valori'],
  ['Regolamento Dreamers', /Regolamento Dreamers: /g, 'Regolamento: '],
  ['Dreamers originale', /del Dreamers originale/g, 'del gioco'],
  ['Dynasty TV', /Dynasty TV/g, 'Office TV'],
  ['Dynasty · Bleepers', 'Dynasty · Bleepers', 'Front Office'],
  ['nome del gioco', /Bleepers/g, 'Front Office'],
  ['nome del gioco maiuscolo', /BLEEPERS/g, 'FRONT OFFICE'],
  ['avvio: Home e non Salvataggi (1)', 'if(!kp&&SV().list.length){BDV.tab="salvi";', 'if(!kp&&SV().list.length){BDV.tab=foAvvio();'],
  ['avvio: Home e non Salvataggi (2)', 'else if(SV().list.length)BDV.tab="salvi"}catch(e){}', 'else if(SV().list.length)BDV.tab=foAvvio()}catch(e){}'],
  ['lega: classifica a tabella come la Home', 'function vClaNBA(st,P){', 'function vClaNBA(st,P){return`<div class="fostand">${hStand(st)}</div>`;'],
  ['velocità: ricorda i calcoli del Mercato (1)', 'let TTC={key:null,v:null},', 'let TTC=(()=>{try{const x=JSON.parse(localStorage.getItem("fo_ttc")||"null");if(x&&x.key&&x.v)return x}catch(e){}return{key:null,v:null}})(),'],
  ['velocità: ricorda i calcoli del Mercato (2)', 'TTC={key,v};TTF=', 'TTC={key,v};try{localStorage.setItem("fo_ttc",JSON.stringify(TTC))}catch(e){}TTF='],
  ['velocità: ricorda la forza delle squadre (1)', 'let BPOT=null;', 'let BPOT=(()=>{try{const x=JSON.parse(localStorage.getItem("fo_bpot")||"null");if(x&&x.key)return x}catch(e){}return null})();'],
  ['velocità: ricorda la forza delle squadre (2)', 'key=new Date().toISOString().slice(0,13)+"|"+k+"|"+(G&&G.cfg&&G.cfg.season)', 'key=new Date().toISOString().slice(0,10)+"|"+(TV.upd||"")+"|"+k+"|"+(G&&G.cfg&&G.cfg.season)'],
  ['velocità: ricorda la forza delle squadre (3)', 'BPOT={key,R};return R}', 'BPOT={key,R};try{localStorage.setItem("fo_bpot",JSON.stringify(BPOT))}catch(e){}return R}'],
  ['campetto: niente etichette sopra le maglie (½, C ×1,5, 6° pieno)', 'function slotPill(px,yBot,slot,fs){', 'function slotPill(px,yBot,slot,fs){return;'],
  ['campetto: giocatori in campo più grandi (1)', 'jwC=118,wP=215,TUCK=18', 'jwC=150,wP=252,TUCK=22'],
  ['campetto: giocatori in campo più grandi (2)', 'uniNameFs(courtNames,wP,28),PFS=35', 'uniNameFs(courtNames,wP,34),PFS=44'],
  ['primo avvio: benvenuto invece della lista vuota dei salvataggi', 'function vSalvi(){', 'function vSalvi(){if(!SV().list.length)return foBenvenuto();'],
  ['scheda giocatore come in Dreamers', "vDelta(n)}</span></div>`;\n  return`<button class=\"gback\" data-cd=\"plx\">\u2039 Indietro</button>", "vDelta(n)}</span></div>`;\n  if(!OP)return foScheda(n,t,az+(BDV.fa&&BDV.fa.n===n?vChiama(n):\"\")+(BDV.spn===n?vSpBox(n):\"\")+vRientro(n),nx);\n  return`<button class=\"gback\" data-cd=\"plx\">\u2039 Indietro</button>"],
];
