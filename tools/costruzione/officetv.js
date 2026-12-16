/* ============ OFFICE TV (Front Office): partite NBA vere da ESPN, notte per notte, con i tabellini ============
   Al posto di Dynasty TV dell'app originale (troppo pesante). Dati: TV (dati/stagione.js).
   - lista delle partite della notte (risultato o orario italiano), frecce per cambiare notte
   - in cima: i giocatori della TUA franchigia che giocano quella notte, con PDK
   - tocca una partita: tabellino delle due squadre (minuti, punti, rimbalzi, assist, PDK); i giocatori delle franchigie della lega hanno il loro logo */
function otvNotti(){return Object.keys(TV.days).filter(d=>(TV.days[d]||[]).length).sort()}
function otvOggi(){const D=otvNotti(),o=oggiUS();if(TV.days[o]&&TV.days[o].length)return o;const p=D.filter(d=>d<=o);return p.length?p[p.length-1]:D[0]}
const otvMm=s=>{const m=String(s||"0").split(":");return(+m[0]||0)+(+m[1]||0)/60};
function otvOwn(){const O={};try{const R=roseNow();ORD.forEach(t=>(R[t]||[]).forEach(n=>O[n]=t))}catch(e){}return O}
function otvData(d){const g=new Date(d+"T12:00:00Z");return GGL[g.getUTCDay()]+" "+dIt(d)}
const OTV_GL=["D","L","M","M","G","V","S"],OTV_GG=["Dom","Lun","Mar","Mer","Gio","Ven","Sab"],OTV_MM=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
const otvAdd=(d,n)=>{const g=new Date(d+"T12:00:00Z");g.setUTCDate(g.getUTCDate()+n);return g.toISOString().slice(0,10)};
const otvIt=d=>{const g=new Date(d+"T12:00:00Z");return OTV_GG[g.getUTCDay()]+" "+g.getUTCDate()+" "+OTV_MM[g.getUTCMonth()].slice(0,3)};
const otvCal='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/></svg>';
function vOTV(){const D=otvNotti();if(!D.length)return`<div class="cempty">Nessuna partita in calendario.</div>`;
  if(!BDV.otd||!TV.days[BDV.otd])BDV.otd=otvOggi();const d=BDV.otd,L=TV.days[d]||[],OW=otvOwn();
  if(BDV.otg){const G=L.find(g=>g[7]===BDV.otg);if(G&&TV.box[G[7]])return otvBox(d,G,OW);BDV.otg=null}
  /* striscia della settimana (date USA, come l'app NBA): domenica-sabato */
  const g0=new Date(d+"T12:00:00Z"),st=otvAdd(d,-g0.getUTCDay()),W=[0,1,2,3,4,5,6].map(i=>otvAdd(st,i)),oggi=oggiUS();
  const prev=D.filter(x=>x<st).pop(),next=D.find(x=>x>W[6]);
  const strip=`<div class="otvmon"><button type="button" class="otvwk" data-otv="day" data-k="${prev||""}" ${prev?"":"disabled"} aria-label="Settimana precedente">‹</button><span>${otvCal}${OTV_MM[g0.getUTCMonth()]} ${g0.getUTCFullYear()}</span><button type="button" class="otvwk" data-otv="day" data-k="${next||""}" ${next?"":"disabled"} aria-label="Settimana successiva">›</button></div>
  <div class="otvweek">${W.map((x,i)=>{const n=(TV.days[x]||[]).length;return`<button type="button" class="otvday${x===d?" on":""}${x===oggi?" oggi":""}" ${n?`data-otv="day" data-k="${x}"`:"disabled"} aria-label="${otvIt(x)}${n?`, ${n} partite`:", nessuna partita"}"><i>${OTV_GL[i]}</i><b>${+x.slice(8)}</b></button>`}).join("")}</div>`;
  const card=G=>{const[A,Hh,sa,sh,ot,stt,ora,key]=G,fin=stt==="F",wa=fin&&sa>sh,wh=fin&&sh>sa,box=key&&TV.box[key];
    /* i giocatori della tua franchigia in questa partita */
    let mio="";if(box){const m=[];["a","h"].forEach(s=>(box[s]||[]).forEach(r=>{if(OW[r[0]]===ME)m.push(r[19]||0)}));if(m.length)mio=`<span class="otvmio">${badgeT(ME)} ${m.length} ${m.length===1?"tuo":"tuoi"} · ${m.reduce((a,x)=>a+x,0).toFixed(1).replace(".",",")} PDK</span>`}
    else if(!fin&&ME){try{const n=(roseNow()[ME]||[]).filter(x=>PL[x]&&(PL[x].nba===A||PL[x].nba===Hh)).length;if(n)mio=`<span class="otvmio">${badgeT(ME)} ${n} ${n===1?"tuo giocatore":"tuoi giocatori"} in campo</span>`}catch(e){}}
    const top=fin?`Finale${ot?" · suppl.":""}`:stt==="R"?"Rinviata":otvIt(/\+1/.test(ora||"")?otvAdd(d,1):d);
    const mid=fin?`<span class="otvsco"><b class="${wa?"w":"l"}">${sa}</b><b class="${wh?"w":"l"}">${sh}</b></span>`:stt==="R"?`<span class="otvora r">–</span>`:`<span class="otvora">${H(String(ora||"").replace("+1",""))}</span>`;
    const sq=(t,r)=>`<span class="otvsq"><span class="otvlg">${badgeT(t)}</span><b>${H(TM[t]?TM[t].nick:t)}</b><small>${TV.rec&&TV.rec[t]?TV.rec[t].join("-"):""}</small></span>`;
    const foot=[box?`<span class="otvtb"><i>▶</i>Tabellino</span>`:"",mio,!box&&!mio&&!fin&&stt!=="R"?`<span>ora italiana</span>`:""].filter(Boolean);
    return`<button type="button" class="otvc${box?"":" nb"}${mio?" mine":""}" ${box?`data-otv="g" data-k="${key}"`:""} aria-label="${H(TV.teams[A]?TV.teams[A][0]:A)} contro ${H(TV.teams[Hh]?TV.teams[Hh][0]:Hh)}"><span class="otvmain">${sq(A)}<span class="otvmid"><small>${top}</small>${mid}</span>${sq(Hh)}</span>${foot.length?`<span class="otvft">${foot.join('<i class="otvdot">•</i>')}</span>`:""}</button>`};
  return`<div class="otv">${strip}<div class="otvl">${L.map(card).join("")}</div><p class="note">Risultati e tabellini ufficiali ESPN (aggiornati il ${H(TV.upd||"")}). Orari in ora italiana; le date in alto sono quelle USA, come nell'app NBA.</p></div>`}
function otvBox(d,G,OW){const[A,Hh,sa,sh,ot]=G,B=TV.box[G[7]],s=BDV.ots==="h"?"h":"a",t=s==="a"?A:Hh,R=(B[s]||[]).slice();
  const row=r=>{const o=OW[r[0]],me=o===ME;return`<button type="button" class="otvbr${me?" me":""}" data-cd="pl" data-n="${H(r[0])}"><span class="otvnm"><span class="otvo">${o?badgeT(o):""}</span><span class="nm">${H(r[0])}</span>${r[1]?`<i class="otvst">T</i>`:""}</span><span>${Math.round(otvMm(r[2]))}</span><span>${r[3]}</span><span>${r[6]}</span><span>${r[7]}</span><span class="p">${pdkBx(r[19])}</span></button>`};
  return`<div class="otv"><button type="button" class="otvbk" data-otv="back">‹ Tutte le partite</button>
  <div class="otvc nb otvhead"><span class="otvmain"><span class="otvsq"><span class="otvlg">${badgeT(A)}</span><b>${H(TM[A]?TM[A].nick:A)}</b><small>${TV.rec&&TV.rec[A]?TV.rec[A].join("-"):""}</small></span><span class="otvmid"><small>Finale${ot?" · suppl.":""} · ${otvIt(d)}</small><span class="otvsco"><b class="${sa>sh?"w":"l"}">${sa}</b><b class="${sh>sa?"w":"l"}">${sh}</b></span></span><span class="otvsq"><span class="otvlg">${badgeT(Hh)}</span><b>${H(TM[Hh]?TM[Hh].nick:Hh)}</b><small>${TV.rec&&TV.rec[Hh]?TV.rec[Hh].join("-"):""}</small></span></span></div>
  <div class="drtabs cdsub otvside"><button data-otv="s" data-k="a" aria-pressed="${s==="a"}">${H(TM[A]?TM[A].nick:A)}</button><button data-otv="s" data-k="h" aria-pressed="${s==="h"}">${H(TM[Hh]?TM[Hh].nick:Hh)}</button></div>
  <div class="otvbx"><div class="otvbr hd"><span>${H(TV.teams[t]?TV.teams[t][0]:t)}</span><span>MIN</span><span>PT</span><span>RIM</span><span>AS</span><span class="p">PDK</span></div>${R.map(row).join("")}</div>
  <p class="note">T = titolare. Il logo accanto al nome è la franchigia della lega che ha il giocatore. Tocca un giocatore per la sua scheda.</p></div>`}
document.addEventListener("click",e=>{if(cur!=="bdream"||BDV.tab!=="tv")return;const b=e.target.closest("[data-otv]");if(!b)return;const a=b.dataset.otv,k=b.dataset.k;let top=true;
  if(a==="d"){const D=otvNotti(),i=D.indexOf(BDV.otd)+ +k;if(D[i])BDV.otd=D[i];BDV.otg=null;top=false}
  else if(a==="day"){if(k&&TV.days[k])BDV.otd=k;BDV.otg=null;top=false}
  else if(a==="g"){BDV.otg=k;BDV.ots="a"}else if(a==="s"){BDV.ots=k;top=false}else if(a==="back"){BDV.otg=null}
  const y=scrollY;render();if(top)scrollTo(0,0);else scrollTo(0,y)});
