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
function vOTV(){const D=otvNotti();if(!D.length)return`<div class="cempty">Nessuna partita in calendario.</div>`;
  if(!BDV.otd||!TV.days[BDV.otd])BDV.otd=otvOggi();const d=BDV.otd,i=D.indexOf(d),L=TV.days[d]||[],OW=otvOwn();
  if(BDV.otg){const G=L.find(g=>g[7]===BDV.otg);if(G&&TV.box[G[7]])return otvBox(d,G,OW);BDV.otg=null}
  const nav=`<div class="otvnav"><button type="button" class="hmar" data-otv="d" data-k="-1" ${i<=0?"disabled":""} aria-label="Notte precedente">‹</button><span><b>NOTTE DEL ${dIt(d)}</b><small>${otvData(d)} (data USA) · ${L.length} ${L.length===1?"partita":"partite"}</small></span><button type="button" class="hmar" data-otv="d" data-k="1" ${i>=D.length-1?"disabled":""} aria-label="Notte successiva">›</button></div>`;
  /* i tuoi giocatori in campo stanotte */
  const mine=[],prossime=[];L.forEach(G=>{const B=G[7]&&TV.box[G[7]];if(B)[["a",G[0]],["h",G[1]]].forEach(([s,t])=>(B[s]||[]).forEach(r=>{if(OW[r[0]]===ME)mine.push({n:r[0],t,p:r[19],m:r[2]})}));else if(G[5]!=="F"){try{const R=(roseNow()[ME]||[]).filter(n=>PL[n]&&(PL[n].nba===G[0]||PL[n].nba===G[1]));if(R.length)prossime.push({G,R})}catch(e){}}});
  mine.sort((a,b)=>(b.p??-99)-(a.p??-99));
  const io=ME&&TM[ME]?`<div class="otvme"><div class="otvh">${badgeT(ME)}<span>I TUOI ${H(TM[ME].nick.toUpperCase())} STANOTTE</span><span>${mine.length?mine.reduce((a,x)=>a+x.p,0).toFixed(1).replace(".",",")+" PDK":""}</span></div>${mine.map(x=>`<button type="button" class="otvmr" data-cd="pl" data-n="${H(x.n)}"><span class="otvmn">${H(x.n)}</span><small>${x.m} min</small>${pdkBx(x.p)}</button>`).join("")}${prossime.map(({G,R})=>{const vs=R.some(n=>PL[n].nba===G[0])?G[1]:G[0];return`<p class="otvpx">🕐 <b>${H(String(G[6]||"").replace("+1"," (+1)"))}</b> contro ${badgeT(vs)} <b>${H(TM[vs]?TM[vs].nick:vs)}</b> · ${R.length} ${R.length===1?"tuo giocatore":"tuoi giocatori"} in campo</p>`}).join("")}${mine.length||prossime.length?"":`<p class="hmvu">Nessun tuo giocatore in campo questa notte.</p>`}</div>`:"";
  const card=G=>{const[A,Hh,sa,sh,ot,st,ora,key]=G,fin=st==="F",wa=fin&&sa>sh,wh=fin&&sh>sa,box=key&&TV.box[key];
    return`<button type="button" class="otvg${box?"":" nb"}" ${box?`data-otv="g" data-k="${key}"`:""} aria-label="${H(TV.teams[A]?TV.teams[A][0]:A)} contro ${H(TV.teams[Hh]?TV.teams[Hh][0]:Hh)}"><span class="otvt">${badgeT(A)}<span class="otvtn"><b>${H(TM[A]?TM[A].nick:A)}</b><small>${TV.rec&&TV.rec[A]?TV.rec[A].join("-"):""}</small></span></span><span class="otvs">${fin?`<b class="${wa?"w":"l"}">${sa}</b><i>-</i><b class="${wh?"w":"l"}">${sh}</b><small>finale${ot?" · suppl.":""}</small>`:st==="R"?`<small class="otvr">rinviata</small>`:`<em>🕐 ${H(String(ora||"").replace("+1",""))}</em><small>ora italiana</small>`}</span><span class="otvt r">${badgeT(Hh)}<span class="otvtn"><b>${H(TM[Hh]?TM[Hh].nick:Hh)}</b><small>${TV.rec&&TV.rec[Hh]?TV.rec[Hh].join("-"):""}</small></span></span></button>`};
  return`<div class="otv">${nav}${io}<h4 class="drplh">Partite NBA<span>${L.filter(g=>g[5]==="F").length}/${L.length} finite</span></h4><div class="otvl">${L.map(card).join("")}</div><p class="note">Risultati e tabellini ufficiali ESPN (aggiornati il ${H(TV.upd||"")}). Tocca una partita finita per il tabellino.</p></div>`}
function otvBox(d,G,OW){const[A,Hh,sa,sh,ot]=G,B=TV.box[G[7]],s=BDV.ots==="h"?"h":"a",t=s==="a"?A:Hh,R=(B[s]||[]).slice();
  const row=r=>{const o=OW[r[0]],me=o===ME;return`<button type="button" class="otvbr${me?" me":""}" data-cd="pl" data-n="${H(r[0])}"><span class="otvnm"><span class="otvo">${o?badgeT(o):""}</span><span class="nm">${H(r[0])}</span>${r[1]?`<i class="otvst">T</i>`:""}</span><span>${Math.round(otvMm(r[2]))}</span><span>${r[3]}</span><span>${r[6]}</span><span>${r[7]}</span><span class="p">${pdkBx(r[19])}</span></button>`};
  return`<div class="otv"><button type="button" class="otvbk" data-otv="back">‹ Notte del ${dIt(d)}</button>
  <div class="otvsc"><span class="otvt">${badgeT(A)}<b>${H(TM[A]?TM[A].nick:A)}</b></span><span class="otvs"><b class="${sa>sh?"w":"l"}">${sa}</b><i>-</i><b class="${sh>sa?"w":"l"}">${sh}</b><small>finale${ot?" · suppl.":""}</small></span><span class="otvt r">${badgeT(Hh)}<b>${H(TM[Hh]?TM[Hh].nick:Hh)}</b></span></div>
  <div class="drtabs cdsub otvside"><button data-otv="s" data-k="a" aria-pressed="${s==="a"}">${H(TM[A]?TM[A].nick:A)}</button><button data-otv="s" data-k="h" aria-pressed="${s==="h"}">${H(TM[Hh]?TM[Hh].nick:Hh)}</button></div>
  <div class="otvbx"><div class="otvbr hd"><span>${H(TV.teams[t]?TV.teams[t][0]:t)}</span><span>MIN</span><span>PT</span><span>RIM</span><span>AS</span><span class="p">PDK</span></div>${R.map(row).join("")}</div>
  <p class="note">T = titolare. Il logo accanto al nome è la franchigia della lega che ha il giocatore. Tocca un giocatore per la sua scheda.</p></div>`}
document.addEventListener("click",e=>{if(cur!=="bdream"||BDV.tab!=="tv")return;const b=e.target.closest("[data-otv]");if(!b)return;const a=b.dataset.otv,k=b.dataset.k;let top=true;
  if(a==="d"){const D=otvNotti(),i=D.indexOf(BDV.otd)+ +k;if(D[i])BDV.otd=D[i];BDV.otg=null;top=false}
  else if(a==="g"){BDV.otg=k;BDV.ots="a"}else if(a==="s"){BDV.ots=k;top=false}else if(a==="back"){BDV.otg=null}
  const y=scrollY;render();if(top)scrollTo(0,0);else scrollTo(0,y)});
