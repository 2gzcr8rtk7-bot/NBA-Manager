/* ============ HOME (Front Office): risultati della notte riordinati ============
   Una riga per giocatore: logo della franchigia · nome (una riga) · avversario, stato, minuti · PDK a destra;
   sotto, le statistiche su una riga sola (in evidenza quelle a doppia cifra). Dati: hRighe() del gioco (partite ESPN). */
function hNotteC(){const D=notti();if(!D.length)return`<p class="hmvu">Nessuna partita in calendario.</p>`;if(!BDV.hd||!D.includes(BDV.hd))BDV.hd=nottePres(D);const d=BDV.hd,i=D.indexOf(d);
  let L=hRighe(d);const owns=[...new Set(L.map(x=>x.t))];if(BDV.hso&&!owns.includes(BDV.hso))BDV.hso=null;if(BDV.hso)L=L.filter(x=>x.t===BDV.hso);
  const live=L.some(x=>x.lv),gioc=L.filter(x=>x.x).length;
  const nav=`<div class="htnv"><button type="button" class="hmar" data-cd="hd" data-d="-1" ${i<=0?"disabled":""} aria-label="Notte precedente">‹</button><span><b>NOTTE DEL ${d.slice(8,10)}/${d.slice(5,7)}</b> · ${live?`<em class="htlv">LIVE</em>`:(gioc?`${gioc} in campo`:"da giocare")}</span><button type="button" class="hmar" data-cd="hd" data-d="1" ${i>=D.length-1?"disabled":""} aria-label="Notte successiva">›</button></div>`;
  const filt=`<div class="hnf"><button type="button" class="${BDV.hso?"":"on"}" data-cd="hsoall">Tutte le squadre</button><button type="button" class="${BDV.hso===ME?"on":""}" data-fohso="1">${ME&&TM[ME]?`${badgeT(ME)} I miei`:"I miei"}</button></div>`;
  const st=(v,l,b)=>`<span class="${b&&v>=10?"dd":""}">${v}<i>${l}</i></span>`;
  const row=x=>{const o=x.x,own=badgeT(x.t);
    if(o){const mn=Math.round(+o.min||0),sb=(o.fga-o.fgm)+(o.fta-o.ftm);
      return`<button type="button" class="hnr${x.t===ME?" me":""}" data-cd="pl" data-n="${H(x.n)}"><span class="hno">${own}</span><span class="hnm"><b>${H(x.n)}</b><small>${H(x.opp)} · ${x.lv?`<em class="htlv">LIVE</em>`:"finale"} · ${mn}'${o.tit?" · titolare":""}</small></span><span class="hnp">${pdkBx(x.p)}</span>
        <span class="hns">${st(o.pts,"pt",1)}${st(o.reb,"rb",1)}${st(o.ast,"as",1)}${st(o.stl,"st",1)}${st(o.blk,"bl",1)}${st(o.tpm,"3p")}${st(o.to,"pp")}<span class="neg">−${sb}<i>tiri sb.</i></span></span></button>`}
    const sub=x.st==="S"?`${H(x.opp)} · 🕐 ${x.ora}`:x.st==="P"?`${H(x.opp)} · rinviata`:x.st==="L"?`${H(x.opp)} · <em class="htlv">LIVE</em> · non ancora in campo`:`${H(x.opp)} · non ha giocato`;
    return`<button type="button" class="hnr nb${x.t===ME?" me":""}" data-cd="pl" data-n="${H(x.n)}"><span class="hno">${own}</span><span class="hnm"><b>${H(x.n)}</b><small>${sub}</small></span><span class="hnp">${x.st==="S"&&x.o&&x.o.avg!=null?`<small>media</small>${pdkBx(x.o.avg)}`:pdkBx(null)}</span></button>`};
  return`${nav}${filt}<div class="hnl">${L.length?L.map(row).join(""):`<p class="hmvu">Nessun giocatore delle rose in campo questa notte.</p>`}</div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-fohso]");if(!b||cur!=="bdream")return;BDV.hso=ME;const y=scrollY;render();scrollTo(0,y)});

/* CLASSIFICA della Home in stile tabella (come l'app NBA): V, P, %, distacco, serie.
   Un tasto cambia tra Est, Ovest e Generale (tutte e 30). Linea tratteggiata dopo l'8ª di ogni conference (playoff). */
function hStand(st){const C=G.cfg.conf||{},v=["E","W","T"].includes(BDV.hcf)?BDV.hcf:(C[ME]==="W"?"W":"E");
  const pc=x=>{const n=x.w+x.l;if(!n)return".000";const q=x.w/n;return q>=1?"1.000":"."+String(Math.round(q*1000)).padStart(3,"0")};
  const sr=f=>{if(!f||!f.length)return["–",""];const u=f[f.length-1];let n=0;for(let i=f.length-1;i>=0&&f[i]===u;i--)n++;return[u+n,u==="V"?"v":"p"]};
  const L=v==="T"?st:st.filter(x=>(C[x.t]==="E")===(v==="E")),T=L[0]||{w:0,l:0};
  const tit=v==="T"?"LEGA":v==="E"?"EST":"OVEST";
  const seg=`<div class="hseg" role="tablist" aria-label="Quale classifica">${[["E","Est"],["W","Ovest"],["T","Generale"]].map(([k,n])=>`<button type="button" class="${k===v?"on":""}" data-cd="hcf" data-k="${k}" role="tab" aria-selected="${k===v}">${n}</button>`).join("")}</div>`;
  return`${seg}<div class="hst"><div class="hstr hd"><span class="hstt">${tit}</span><span>V</span><span>P</span><span>%</span><span>DIST</span><span>SERIE</span></div>${L.map((x,i)=>{const gb=((T.w-x.w)+(x.l-T.l))/2,[s,sc]=sr(x.f);
      return`<button type="button" class="hstr${x.t===ME?" me":""}${v!=="T"&&i===7?" cut":""}" data-cd="team" data-t="${x.t}" aria-label="${i+1}. ${H(TM[x.t].name)}, ${x.w} vinte ${x.l} perse"><span class="hstt"><i>${i+1}</i>${badgeT(x.t)}<b>${H(x.t)}</b>${v==="T"?`<em class="hstc">${C[x.t]==="E"?"Est":"Ovest"}</em>`:""}</span><span>${x.w}</span><span>${x.l}</span><span>${pc(x)}</span><span>${i===0||gb===0?"--":String(gb).replace(/^0\./,".")}</span><span class="${sc}">${s}</span></button>`}).join("")}</div>
    <p class="hstn">${v==="T"?"Tutte le 30 squadre insieme. I playoff si decidono per conference: le prime 8 dell'Est e le prime 8 dell'Ovest.":"Le prime 8 vanno ai playoff (sopra la linea tratteggiata)."} DIST = partite di distacco dalla prima, SERIE = vittorie (V) o sconfitte (P) di fila. Scorri di lato per cambiare scheda.</p>`}

/* All'apertura: sempre la Home dell'ultimo salvataggio usato (i Salvataggi solo dal menu Altro) */
function foAvvio(){try{const x=SV();if(!SAVE||!G){const id=x.cur&&x.list.some(y=>y.id===x.cur)?x.cur:(x.list[x.list.length-1]||{}).id;if(id)usaSalvo(id)}
  return G&&G.cfg&&(G.cfg.teams||[]).length&&G.cfg.io?"home":"salvi"}catch(e){return"salvi"}}

/* (tolto: lo scorrimento di lato per cambiare scheda si sovrapponeva ad altre funzioni) */

/* velocità: i calcoli pesanti del Mercato si fanno in anticipo quando il telefono è libero (e restano salvati fino al turno dopo) */
setTimeout(()=>{const f=()=>{try{if(cur==="bdream"&&G&&G.base)quoteT()}catch(e){}setTimeout(()=>{try{if(cur==="bdream"&&G&&G.base)sqPotenza()}catch(e){}},400)};(window.requestIdleCallback||(c=>setTimeout(c,0)))(f,{timeout:8000})},3500);

/* ===================== BACHECA NOTIZIE (Home principale) =====================
   Migliori e peggiori della notte (tabellini veri ESPN), radar di mercato (piani dei GM bot calcolati dal gioco),
   annunci di vendita e scambi ufficiali tra franchigie (notizie della lega). */
function hNotteDati(){const D=Object.keys(TV.days).sort().filter(d=>(TV.days[d]||[]).some(g=>g[7]&&TV.box[g[7]]));const d=D[D.length-1];if(!d)return null;
  const R=[];(TV.days[d]||[]).forEach(g=>{const b=g[7]&&TV.box[g[7]];if(!b)return;[["a",g[0],g[1]],["h",g[1],g[0]]].forEach(([s,tm,vs])=>(b[s]||[]).forEach(r=>{const m=+(String(r[2]).split(":")[0])||0;if(m<=0)return;R.push({n:r[0],tm,vs,casa:s==="h",tit:!!r[1],min:m,pt:r[3],rb:r[6],as:r[7],st:r[8],bl:r[9],to:r[10],pdk:r[19]||0})}))});return{d,R}}
function hNews(st,mini){const OW=otvOwn(),N0=hNotteDati(),f=mini?"tutte":["tutte","top","flop","rumors","scambi","inf"].includes(BDV.hnf)?BDV.hnf:"tutte";
  const f1=v=>(Math.round(v*10)/10).toFixed(1).replace(".",","),dd=d=>{const x=new Date(d+"T12:00:00Z");return x.getUTCDate()+" "+["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"][x.getUTCMonth()]};
  const own=n=>OW[n]?`<span class="nwown">${badgeT(OW[n])}<i>${OW[n]===ME?"tuo":H(TM[OW[n]].nick)}</i></span>`:`<span class="nwown fa"><i>free agent</i></span>`;
  const riga=p=>`${p.pt} PT · ${p.rb} RB · ${p.as} AS${p.st+p.bl>=3?` · ${p.st} ST · ${p.bl} BL`:""}`;
  /* 1) i migliori della notte: carosello da scorrere */
  let top=[],flop=[];if(N0){top=N0.R.slice().sort((a,b)=>b.pdk-a.pdk).slice(0,8);flop=N0.R.filter(p=>p.min>=24).sort((a,b)=>a.pdk-b.pdk).slice(0,5)}
  const card=(p,i)=>`<button type="button" class="nwtop" data-cd="pl" data-n="${H(p.n)}" aria-label="${i+1}° ${H(p.n)}, ${f1(p.pdk)} PDK"><span class="nwtr">${i+1}</span><span class="nwtl">${badgeT(p.tm)}</span><b>${H(p.n)}</b><small>${riga(p)}</small><span class="nwtp">${f1(p.pdk)}<i>PDK</i></span>${own(p.n)}</button>`;
  /* 2) le notizie */
  const ev=[];
  if(N0){top.slice(0,3).forEach((p,i)=>ev.push({k:"top",ts:9e15-i,t:p.tm,pl:p.n,tit:i===0?"MVP della notte":`${i+1}° della notte`,txt:`<b>${H(p.n)}</b> ${riga(p)} ${p.casa?"contro":"a"} ${H(TM[p.vs]?TM[p.vs].nick:p.vs)}: <b>${f1(p.pdk)} PDK</b>.`,d:N0.d}));
    flop.slice(0,3).forEach((p,i)=>ev.push({k:"flop",ts:8e15-i,t:p.tm,pl:p.n,tit:"Serata no",txt:`<b>${H(p.n)}</b> solo ${f1(p.pdk)} PDK in ${p.min} minuti (${p.pt} PT, ${p.to} perse).`,d:N0.d}))}
  const NW=(G&&G.news)||[];
  NW.forEach(n=>{const x=n.x||{},tp=n.tipo;let k=null,tit="";
    if(tp==="tr"){k="scambi";tit="Scambio ufficiale"}
    else if(tp==="asta"&&x.ev==="vinta"){k="scambi";tit="Colpo all'asta"}
    else if(tp==="ann"){k="rumors";tit="In vendita"}
    else if(tp==="fid"||tp==="ponte"||(tp==="asta"&&x.ev==="apri")){k="rumors";tit=tp==="asta"?"Asta aperta":tp==="ponte"?"Cambio di piano":"Voci di mercato"}
    if(!k)return;const t2=[x.b,x.a,...(x.teams||[])].find(z=>z&&z!==n.t&&TM[z])||null;
    ev.push({k,ts:n.ts||0,t:n.t,t2,tit,txt:H(String(n.txt).replace(/^[^\wÀ-ÿ"«(]+/u,"")),d:n.d})});
  /* radar: cosa stanno pensando i GM bot (dal motore del gioco), cambia ogni giorno */
  try{const oggi=oggiUS(),sd=[...oggi].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7),B=BOT.slice().sort((a,b)=>((sd^a.charCodeAt(0)*977^b.length)%7)-((sd^b.charCodeAt(0)*977^a.length)%7)||a.localeCompare(b));let n=0;
    for(const b of B){if(n>=3)break;const s=statoB(b);if(!s||!s.p)continue;const conf=(G.cfg.conf||{})[b]==="W"?"Ovest":"Est";
      ev.push({k:"rumors",ts:7e15-n,t:b,tit:"Radar mercato",txt:s.f==="compra"?`I <b>${H(TM[b].nick)}</b> (${s.p}° a ${conf}) cercano rinforzi: il GM ${s.zona?"vuole blindare i playoff":"punta a rientrare in corsa"}.`:`I <b>${H(TM[b].nick)}</b> (${s.p}° a ${conf}) potrebbero vendere: il GM ${s.mom==="inizio"?"valuta un progetto lungo":"pensa già alla prossima stagione"}.`,d:oggi});n++}}catch(e){}
  /* infortuni veri (ESPN) dei giocatori delle franchigie */
  try{const IL=(typeof INFORTUNI!=="undefined"&&INFORTUNI.lista)||[],vv=n=>{try{return typeof foValDR==="function"?foValDR(n)||0:0}catch(e){return 0}};
    IL.filter(x=>OW[x.p]&&(x.stato==="out"||x.stato==="dtd"||x.stato==="day-to-day"||x.stato)).sort((a,b)=>(OW[b.p]===ME)-(OW[a.p]===ME)||vv(b.p)-vv(a.p)).slice(0,25).forEach((x,i)=>ev.push({k:"inf",ts:6e15-i,t:OW[x.p],pl:x.p,tit:OW[x.p]===ME?"Infortunio · tuo giocatore":"Infortunio",txt:`<b>${H(x.p)}</b> (${H(TM[OW[x.p]].nick)}): ${x.stato==="out"?"fuori":"in dubbio"} · ${H(x.tipo||"")}${x.rientro?` · ${H(x.rientro)}`:""}.`,d:null}))}catch(e){}
  const TAG={top:["TOP","g"],flop:["FLOP","r"],rumors:["MERCATO","y"],scambi:["SCAMBIO","b"],inf:["INFORTUNIO","p"]};
  const L=ev.filter(e=>f==="tutte"||e.k===f).sort((a,b)=>b.ts-a.ts).slice(0,40);
  const conta=k=>ev.filter(e=>k==="tutte"||e.k===k).length;
  const chips=`<div class="nwch" role="tablist">${[["tutte","Tutte"],["top","Top"],["flop","Flop"],["rumors","Mercato"],["scambi","Scambi"],["inf","Infortuni"]].map(([k,l])=>`<button type="button" class="${k===f?"on":""}" data-cd="hnf" data-k="${k}" role="tab" aria-selected="${k===f}">${l}<i>${conta(k)}</i></button>`).join("")}</div>`;
  const item=e=>`<button type="button" class="nwi nw-${e.k}" ${e.pl?`data-cd="pl" data-n="${H(e.pl)}"`:e.t?`data-cd="team" data-t="${e.t}"`:""}><span class="nwil">${e.t?badgeT(e.t):""}${e.t2?`<span class="nwil2">${badgeT(e.t2)}</span>`:""}</span><span class="nwib"><span class="nwih"><em class="nwtag ${TAG[e.k][1]}">${TAG[e.k][0]}</em><b>${e.tit}</b><small>${e.d?dd(e.d):""}</small></span><span class="nwit">${e.txt}</span></span></button>`;
  const vuoto={inf:"Nessun infortunio tra i giocatori delle franchigie.",top:"Nessuna partita finita ancora.",flop:"Nessuna partita finita ancora.",rumors:"Nessuna voce di mercato per ora.",scambi:"Nessuno scambio ufficiale tra franchigie per ora: appena i GM chiudono un affare compare qui.",tutte:"Ancora nessuna notizia."};
  /* scorciatoie: classifica, turno, migliore della notte */
  let sc="";try{const C=G.cfg.conf||{},cf=C[ME]==="W"?"W":"E",Lc=st.filter(x=>(C[x.t]==="E")===(cf==="E")),pos=Lc.findIndex(x=>x.t===ME)+1,me=st.find(x=>x.t===ME)||{w:0,l:0};
    const k=Math.max(k0(),Math.min(NT,kNow())),W=week(k),P=pairs(k),pr=P.find(p=>p.includes(ME)),vs=pr?pr.find(x=>x!==ME):null,A=vs?squadra(k,ME,W):null,B=vs?squadra(k,vs,W):null,sco=W.started&&A&&A.score!=null&&B&&B.score!=null;
    const tm=TM[ME]||{};sc=`<button type="button" class="nwme" data-cd="hbt" data-k="t" aria-label="La tua squadra: ${pos}° ${cf==="E"?"Est":"Ovest"}, turno ${kL(k)}"><span class="nwmel">${badgeT(ME)}</span><span class="nwmec"><b>${H(tm.nick||ME)}</b><small>${pos}° ${cf==="E"?"Est":"Ovest"} · ${me.w}-${me.l}</small></span><span class="nwmer"><small>Turno ${kL(k)}${W.started&&!W.closed?` <em class="nwlive">LIVE</em>`:W.closed?" · finale":""}</small>${vs?`<b>${sco?`${f1(A.score)} <i>–</i> ${f1(B.score)}`:"vs"}</b><small>${sco?"":""}${badgeT(vs)} ${H(TM[vs].nick)}</small>`:`<b>riposo</b>`}</span></button>`}catch(e){console.error(e)}
  const cardF=(p,i)=>`<button type="button" class="nwtop flop" data-cd="pl" data-n="${H(p.n)}" aria-label="Flop: ${H(p.n)}, ${f1(p.pdk)} PDK"><span class="nwtr">FLOP</span><span class="nwtl">${badgeT(p.tm)}</span><b>${H(p.n)}</b><small>${p.min}' · ${riga(p)}</small><span class="nwtp">${f1(p.pdk)}<i>PDK</i></span>${own(p.n)}</button>`;
  const strip=top.map(card).join("")+flop.map(cardF).join("");
  if(mini){const M=ev.filter(e=>e.k!=="top"&&e.k!=="flop"&&(e.t===ME||e.t2===ME)).sort((a,b)=>b.ts-a.ts);const Z=(M.length?M:ev.filter(e=>e.k==="scambi"||e.k==="rumors").sort((a,b)=>b.ts-a.ts)).slice(0,mini);return Z.length?Z.map(item).join(""):`<p class="nwvu">Nessuna notizia sui ${H(TM[ME].nick)} per ora.</p>`}
  return`<div class="nwsec"><b>News della lega</b><small>${N0?"notte del "+dd(N0.d):""}</small></div>${chips}<div class="nwl">${L.length?L.map(item).join(""):`<p class="nwvu">${vuoto[f]}</p>`}</div>`}



/* ===================== HOME DELLA FRANCHIGIA =====================
   La partita del turno in corso (come nella sfida), posizione, prossimo turno, prossima partita NBA,
   probabilità playoff, infortunati, migliore del turno, chi gioca stanotte, ultime notizie. Tutto dal gioco e da ESPN. */
function hFranchigia(st){const f1=v=>v==null?"—":(Math.round(v*10)/10).toFixed(1).replace(".",","),C=G.cfg.conf||{},cf=C[ME]==="W"?"W":"E",cfN=cf==="E"?"Est":"Ovest";
  const k=Math.max(k0(),Math.min(NT,kNow())),W=week(k),pr=pairs(k).find(p=>p.includes(ME)),vs=pr?pr.find(x=>x!==ME):null;
  const GIT=["dom","lun","mar","mer","gio","ven","sab"],MS=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],dIt2=d=>{const x=new Date(d+"T12:00:00Z");return GIT[x.getUTCDay()]+" "+x.getUTCDate()+" "+MS[x.getUTCMonth()]};
  let live="";
  if(vs){const A=squadra(k,ME,W),B=squadra(k,vs,W),pa=W.closed?null:proiez(k,ME,W),pb=W.closed?null:proiez(k,vs,W);let pw=50;if(W.closed)pw=A.score>B.score?100:A.score<B.score?0:50;else if(pa!=null&&pb!=null){const left=Math.max(.15,1-W.nights/W.len);pw=Math.round(100/(1+Math.exp(-(pa-pb)/(40*left+8))))}
    const lead=A.score!=null&&B.score!=null&&A.score!==B.score?(A.score>B.score?ME:vs):null;
    const lato=(t,T,p,r)=>`<div class="fhs${r?" r":""}${lead===t?" lead":""}"><span class="fhl">${badgeT(t)}</span><span class="fhn"><b>${f1(T.score)}</b><small>${p!=null?`proiez. ${f1(p)}`:`${T.played}/10 titolari`}</small></span></div>`;
    const stato=W.closed?"Finale":W.started?`<em class="nwlive">LIVE</em>`:"Da giocare";
    live=`<button type="button" class="fhlive" data-cd="open" data-k="${k}" data-a="${pr[0]}" data-b="${pr[1]}" aria-label="Turno ${kL(k)}: ${H(TM[ME].nick)} contro ${H(TM[vs].nick)}"><span class="fhtop"><small>Turno ${kL(k)}</small>${stato}<small>${W.closed?"":`notte ${Math.min(W.len,W.nights||0)}/${W.len}`}</small></span>
      <span class="fhrow">${lato(ME,A,pa,0)}<span class="fhvs">VS</span>${lato(vs,B,pb,1)}</span>
      <span class="fhnm"><b>${H(TM[ME].nick)}</b><b>${H(TM[vs].nick)}</b></span>
      <span class="fhbar"><i style="width:${pw}%"></i></span><span class="fhpct"><small>${pw}% ${W.closed?"":"vittoria"}</small><small>${100-pw}%</small></span></button>`}
  else live=`<div class="fhlive fhrip"><b>Turno ${kL(k)}: riposo</b><small>Questo turno i ${H(TM[ME].nick)} non giocano.</small></div>`;
  /* caselle */
  const box=[];
  try{const L=st.filter(x=>(C[x.t]==="E")===(cf==="E")),i=L.findIndex(x=>x.t===ME),me=L[i]||{w:0,l:0,f:[]},F=me.f||[],u=F[F.length-1];let n=0;for(let j=F.length-1;j>=0&&F[j]===u;j--)n++;
    box.push(`<button type="button" class="fhb" data-cd="hbt" data-k="c"><small>Classifica</small><b>${i+1}° ${cfN}</b><i>${me.w}-${me.l}${u?` · serie <span class="${u==="V"?"v":"p"}">${u}${n}</span>`:""}${i>=0?(i<8?" · zona playoff":" · fuori playoff"):""}</i></button>`)}catch(e){}
  try{const k2=k+1<=NT?k+1:null,p2=k2?pairs(k2).find(p=>p.includes(ME)):null,v2=p2?p2.find(x=>x!==ME):null;
    box.push(`<button type="button" class="fhb" data-cd="tab" data-k="cal"><small>Prossimo turno</small><b>${k2?(v2?`vs ${H(TM[v2].nick)}`:"riposo"):"stagione finita"}</b><i>${k2?`turno ${kL(k2)}${TURNI[k2-1]?` · dal ${dIt2(TURNI[k2-1][0])}`:""}`:""}</i></button>`)}catch(e){}
  try{const og=oggiUS(),D=Object.keys(TV.days).sort().filter(d=>d>=og);let G0=null,d0=null;for(const d of D){const g=(TV.days[d]||[]).find(g=>(g[0]===ME||g[1]===ME)&&g[5]!=="F");if(g){G0=g;d0=d;break}}
    if(G0){const casa=G0[1]===ME,opp=casa?G0[0]:G0[1],ora=String(G0[6]||""),dd=/\+1/.test(ora)?(()=>{const x=new Date(d0+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+1);return x.toISOString().slice(0,10)})():d0;
      box.push(`<button type="button" class="fhb" data-cd="tab" data-k="tv"><small>Prossima partita NBA</small><b>${casa?"vs":"@"} ${H(TM[opp]?TM[opp].nick:opp)}</b><i>${dIt2(dd)}${ora?` · ${H(ora.replace("+1",""))}`:""}</i></button>`)}}catch(e){}
  try{const Q=quoteT();if(Q&&Q.po&&Q.po[ME]!=null)box.push(`<button type="button" class="fhb" data-cd="tab" data-k="cla"><small>Probabilità</small><b>Playoff ${Math.round(Q.po[ME]*100)}%</b><i>titolo ${Q.tit[ME]<.01&&Q.tit[ME]>0?"<1":Math.round((Q.tit[ME]||0)*100)}% · stima del gioco</i></button>`)}catch(e){}
  try{const R=(roseNow()[ME]||[]),IL=(typeof INFORTUNI!=="undefined"&&INFORTUNI.lista)||[],I=IL.filter(x=>R.includes(x.p));
    box.push(`<button type="button" class="fhb${I.length?" warn":""}" data-cd="gmgo" data-k="med"><small>Infermeria</small><b>${I.length?`${I.length} ${I.length===1?"infortunato":"infortunati"}`:"tutti disponibili"}</b><i>${I.length?H(I.slice(0,2).map(x=>x.p.split(" ").slice(-1)[0]+(x.stato==="out"?" (out)":" (dubbio)")).join(", "))+(I.length>2?"…":""):"nessuno in infermeria"}</i></button>`)}catch(e){}
  try{if(vs){const A=squadra(k,ME,W),T=(A.top||[]).filter(x=>x&&x.e!=null).sort((a,b)=>b.e-a.e)[0];if(T)box.push(`<button type="button" class="fhb" data-cd="pl" data-n="${H(T.n)}"><small>Migliore del turno</small><b>${H(T.n.split(" ").slice(-1)[0])}</b><i>${f1(T.e)} PDK</i></button>`)}}catch(e){}
  try{const og=oggiUS(),Gs=(TV.days[og]||[]).filter(g=>g[5]!=="F"),sq=new Set(Gs.flatMap(g=>[g[0],g[1]])),R=(roseNow()[ME]||[]).filter(n=>PL[n]&&sq.has(PL[n].nba));
    box.push(`<button type="button" class="fhb" data-cd="tab" data-k="tv"><small>Stanotte</small><b>${R.length?`${R.length} ${R.length===1?"giocatore":"giocatori"} in campo`:"nessuno in campo"}</b><i>${Gs.length} partite NBA</i></button>`)}catch(e){}
  return`${live}<div class="fhg">${box.join("")}</div><div class="nwsec"><b>Ultime sui ${H(TM[ME].nick)}</b><button type="button" class="fhall" data-cd="hbt" data-k="w">Tutte le news ›</button></div><div class="nwl">${hNews(st,3)}</div>`}

/* PRIMO AVVIO su un telefono nuovo: niente lega già pronta, si parte creando la propria (scelta franchigia e impostazioni) */
window.foLegaPronta=()=>{try{return!!(G&&G.cfg&&G.cfg.io&&(G.cfg.teams||[]).length)}catch(e){return false}};
function foBenvenuto(){return`<div class="fobv"><img src="icone/icon-192-v1.png" alt=""><h1>Front Office</h1><p>Diventa il general manager di una franchigia NBA. Le altre 29 le guidano i GM bot, e i punti arrivano dalle partite NBA vere, notte dopo notte.</p>
  <div class="fobvl"><div><i>🏀</i><span><b>Scegli la tua franchigia</b><small>una delle 30 squadre NBA, con i suoi giocatori veri</small></span></div><div><i>⚙️</i><span><b>Imposta la lega</b><small>per esempio quanto spesso i GM bot fanno scambi</small></span></div><div><i>📈</i><span><b>Gioca la stagione</b><small>turni, classifica, mercato, playoff e Lottery</small></span></div></div>
  <button type="button" class="fobgo" data-cd="svnew">Inizia una nuova lega ›</button><p class="fobn">La lega resta salvata solo su questo telefono.</p></div>`}

/* ===================== SCHEDA GIOCATORE come in Dreamers =====================
   Testata con maglia e franchigia · PDK medi con posizione in lega · efficienza e ogni 36' · medie stagione (anche sulle ultime N) ·
   grafico · partita per partita divisa per stagioni e mesi · pagella (valore, prezzo e stelle lette da Dreamers) · prossime partite.
   Stagione in corso dai tabellini ESPN (TV.box); 2025/26 e 2024/25 dall'archivio ESPN partita per partita (dati/archivio-*.json). */
const FO_SZ=[["2627","2026/27","Stagione 3"],["2526","2025/26","Stagione 2"],["2425","2024/25","Stagione 1"]],FO_ARC={},FO_SEA={};
const FO_MESI=["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"];
function foArc(lab){if(FO_ARC[lab])return FO_ARC[lab];if(!FO_ARC["_"+lab]){FO_ARC["_"+lab]=1;fetch(`dati/archivio-${lab}.json`).then(r=>r.ok?r.json():null).then(j=>{if(j){FO_ARC[lab]=j;FO_SEA[lab]=null;try{if(cur==="bdream"&&BDV.pl)render()}catch(e){}}else FO_ARC["_"+lab]=0}).catch(()=>{FO_ARC["_"+lab]=0})}return null}
/* tutte le partite di una stagione, per giocatore: {d,opp,casa,tit,win,min,pt,rb,as,st,bl,pp,fgm,fga,tpm,tpa,ftm,fta,pdk} */
function foStagione(lab){const key=lab==="2627"?"2627|"+(TV.upd||""):lab;if(FO_SEA[lab]&&FO_SEA[lab].key===key)return FO_SEA[lab];const P={};
  if(lab==="2627"){for(const d of Object.keys(TV.days).sort())for(const g of TV.days[d]||[]){const B=g[7]&&TV.box[g[7]];if(!B||g[5]!=="F")continue;
      for(const sd of["a","h"]){const casa=sd==="h",opp=casa?g[0]:g[1],win=casa?g[3]>g[2]:g[2]>g[3];for(const r of B[sd]||[]){const[mm,ss]=String(r[2]).split(":"),min=(parseInt(mm)||0)+(parseInt(ss)||0)/60;if(min<=0)continue;
        (P[r[0]]=P[r[0]]||[]).push({d,opp,casa,tit:!!r[1],win,min,pt:r[3],rb:r[6],as:r[7],st:r[8],bl:r[9],pp:r[10],fgm:r[12],fga:r[13],tpm:r[14],tpa:r[15],ftm:r[16],fta:r[17],pdk:r[19]||0})}}}}
  else{const A=foArc(lab);if(!A)return null;const d0=A.d0,dd=k=>{const x=new Date(d0+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+k);return x.toISOString().slice(0,10)};
    for(const[n,L]of Object.entries(A.p))P[n]=L.map(x=>({d:dd(x[0]),opp:x[1],casa:!!(x[2]&1),tit:!!(x[2]&2),win:!!(x[2]&4),min:x[3],pt:x[4],rb:x[5],as:x[6],st:x[7],bl:x[8],pp:x[9],fgm:x[10],fga:x[11],tpm:x[12],tpa:x[13],ftm:x[14],fta:x[15],pdk:x[16]}))}
  const R=Object.entries(P).map(([n,L])=>{const mn=L.reduce((a,x)=>a+x.min,0),pk=L.reduce((a,x)=>a+x.pdk,0);return{n,g:L.length,avg:pk/L.length,eff:mn?pk/mn:null,min:mn/L.length}});
  const o={key,P,R,rkA:R.slice().sort((a,b)=>b.avg-a.avg).map(x=>x.n),rkE:R.filter(x=>x.eff!=null).sort((a,b)=>b.eff-a.eff).map(x=>x.n),rkM:R.slice().sort((a,b)=>b.min-a.min).map(x=>x.n)};FO_SEA[lab]=o;return o}
function foEta(n){try{const d=NASCITA[n];if(!d)return"";const b=new Date(d+"T00:00:00Z"),t=new Date();let m=(t.getUTCFullYear()-b.getUTCFullYear())*12+t.getUTCMonth()-b.getUTCMonth();if(t.getUTCDate()<b.getUTCDate())m--;if(m<0)return"";const a=Math.floor(m/12),mm=m%12;return`${a} anni${mm?` ${mm} ${mm===1?"mese":"mesi"}`:""}`}catch(e){return""}}
function foStelle(v,col,rk){if(v==null)return`<span class="pgnd">n.d.</span>`;const SP="M6 .6l1.6 3.4 3.7.5-2.7 2.6.7 3.7L6 9 2.7 10.8l.7-3.7L.7 4.5l3.7-.5z",w=rk?79:64,id="fos"+Math.random().toString(36).slice(2,8),row=[0,1,2,3,4].map(k=>`<path d="${SP}" transform="translate(${k*13} 0)"/>`).join("");
  return`<span class="pgsw"><svg viewBox="0 0 ${w} 12" width="${Math.round(w*1.2)}" height="14" aria-label="${String(Math.round(v*10)/10).replace(".",",")} stelle"><defs><clipPath id="${id}"><rect width="${v*13}" height="12"/></clipPath></defs><g fill="rgba(255,255,255,.14)">${row}</g><g fill="${col}" clip-path="url(#${id})">${row}</g>${rk?`<path d="${SP}" transform="translate(67 0)" fill="#38bdf8"/>`:""}</svg><b>${(Math.round(v*10)/10).toFixed(1).replace(".",",")}</b></span>`}
function foScheda(n,t,az,nx){if(BDV.cmp&&BDV.cmp.a===n)return foConfronta();const o=PL[n]||{},f1=v=>v==null||isNaN(v)?"—":(Math.round(v*10)/10).toFixed(1).replace(".",","),f2=v=>v==null||isNaN(v)?"—":(Math.round(v*100)/100).toFixed(2).replace(".",",");
  const nz=typeof foNz==="function"?foNz(n):n,ru=(typeof foRuoloDR==="function"&&foRuoloDR(n))||o.r||"",RN={G:"Guardia",A:"Ala",F:"Ala",C:"Centro"}[ru]||"",nba=o.nba||"";
  let num="";try{const x=(typeof FA!=="undefined"?FA:[]).find(y=>y[0]===n);if(x&&x[3]!=null&&x[3]!=="")num=x[3]}catch(e){}
  let inj=null;try{inj=((typeof INFORTUNI!=="undefined"&&INFORTUNI.lista)||[]).find(x=>x.p===n)}catch(e){}
  const tc=t&&TM[t]?TM[t]:{bg:"#334155",name:"Free agent",nick:"Free agent"};
  const szSel=["2627","2526","2425"].includes(BDV.psz)?BDV.psz:"2627",SZ=FO_SZ.find(x=>x[0]===szSel);
  const S=foStagione(szSel),attesa=!S;const ALL=S?(S.P[n]||[]):[],GT=ALL.length,NN=BDV.pln&&BDV.pln<GT&&BDV.plnn===n?BDV.pln:0,GL=NN?ALL.slice(-NN):ALL;
  /* numeri principali */
  let top="";
  if(attesa)top=`<div class="fosk"><p class="note">Carico l'archivio ESPN della stagione ${SZ[1]}…</p></div>`;
  else if(!GL.length)top=`<p class="note">${szSel==="2627"?"Nessuna partita giocata finora: i dati compariranno dopo la prima gara.":"Nessuna partita NBA in questa stagione: non era in NBA o non ha giocato."}</p>`;
  else{const mn=GL.reduce((a,x)=>a+x.min,0),pk=GL.reduce((a,x)=>a+x.pdk,0),avg=pk/GL.length,eff=mn?pk/mn:null,mmed=mn/GL.length,s=k=>GL.reduce((a,x)=>a+(+x[k]||0),0),N=GL.length;
    const tier=(r,T)=>!r?"":r/T<=.25?"g":r/T<=.6?"y":"r",COL={g:"#22c55e",y:"#facc15",r:"#ef4444"},pc=(r,T)=>Math.round((1-(r-1)/T)*100);
    const rk=(r,T)=>r?`<span class="grk ${tier(r,T)}">${r}° su ${T}</span>`:"",bar=(r,T,c)=>r?`<i class="gpb"><b style="width:${pc(r,T)}%;background:${c||COL[tier(r,T)]}"></b></i>`:"<span></span>";
    const T=S.rkA.length,rA=NN?0:S.rkA.indexOf(n)+1,TE=S.rkE.length,rE=NN?0:S.rkE.indexOf(n)+1,TM_=S.rkM.length,rM=NN?0:S.rkM.indexOf(n)+1;
    const cell=(l,v)=>`<div><b>${v}</b><small>${l}</small></div>`,pcf=(a,b)=>b?Math.round(a/b*100)+"%":"—";
    top=`<div class="gnb q${typeof lvl==="function"?lvl(avg):""}"><div class="gnbt"><div class="gnbn">${f2(avg)}</div><div class="gnbx"><small>PDK medi a partita</small>${rk(rA,T)}${rA?`<span class="gnbs">meglio del ${pc(rA,T)}% della lega</span>`:""}</div></div>
      <div class="gnbr"><small>Efficienza</small><b>${f2(eff)}</b>${bar(rE,TE)}${rk(rE,TE)}</div>
      <div class="gnbr"><small>Ogni 36'</small><b>${f1(eff!=null?eff*36:null)}</b>${bar(rE,TE)}${rk(rE,TE)}</div></div>
      <div class="gms"><div class="gmsh"><span>Medie stagione</span><em>${NN?`ultime ${NN} di ${GT} partite`:`${GT} ${GT===1?"partita":"partite"}`}</em></div>
      <div class="gnbr gmsr gmin"><small>Minuti medi</small><b>${f1(mmed)}</b>${bar(rM,TM_,"#facc15")}${rM?`<span class="grk gmy">${rM}° su ${TM_}</span>`:""}</div>
      <div class="gnbr gmsr"><small>Partite</small><b class="glnb"><button type="button" class="glarr" data-fosc="-1" aria-label="Una partita in meno">‹</button><span class="glnum">${N}</span><button type="button" class="glarr" data-fosc="1" aria-label="Una partita in più">›</button></b><em class="glastl">${NN?`Ultime ${NN}`:"Tutte"}</em><span></span></div>
      <div class="gmsg">${cell("Punti",f1(s("pt")/N))}${cell("Rimbalzi",f1(s("rb")/N))}${cell("Assist",f1(s("as")/N))}${cell("Rubate",f1(s("st")/N))}${cell("Stoppate",f1(s("bl")/N))}${cell("Palle perse",f1(s("pp")/N))}${cell("Tiro dal campo",pcf(s("fgm"),s("fga")))}${cell("Tiro da 3",pcf(s("tpm"),s("tpa")))}</div></div>`}
  /* grafico PDK partita per partita */
  let gr="";if(BDV.pgr===n&&GL.length){const L=GL.slice(-40),mx=Math.max(10,...L.map(x=>x.pdk)),w=Math.max(6,Math.floor(330/L.length)),C={v:"#8b5cf6",g:"#22c55e",y:"#facc15",r:"#ef4444",na:"#555"};
    gr=`<div class="fogr"><svg viewBox="0 0 ${L.length*w} 120" preserveAspectRatio="none" aria-label="Grafico PDK">${L.map((x,i)=>{const h=Math.max(2,Math.max(0,x.pdk)/mx*110);return`<rect x="${i*w+1}" y="${118-h}" width="${w-2}" height="${h}" rx="1.5" fill="${C[lvl(x.pdk)]||"#888"}"/>`}).join("")}</svg><small>PDK delle ultime ${L.length} partite (${SZ[1]})</small></div>`}
  /* partita per partita: una tendina per stagione, dentro i mesi */
  const eDot=v=>v==null?"":`<span class="foev ${v>1.1?"g":v>=.8?"y":"r"}"><i></i>${f2(v)}</span>`;
  const blocco=x=>{const[lab,sz,nm]=x,SS=lab===szSel?S:foStagione(lab),L=SS?(SS.P[n]||[]):null;if(L&&!L.length)return"";
    const mn=L?L.reduce((a,y)=>a+y.min,0):0,av=L&&mn?L.reduce((a,y)=>a+y.pdk,0)/mn:null;
    let body="";if(!L)body=`<p class="note" style="padding:10px">Carico l'archivio…</p>`;else{const by={};L.slice().reverse().forEach(g=>{const m=g.d.slice(0,7);(by[m]=by[m]||[]).push(g)});
      body=`<div class="tbl-wrap"><table class="gtab fogt"><thead><tr><th>Data</th><th>Min</th><th>PDK</th><th>Eff.</th><th>PT</th><th>RB</th><th>AS</th><th>ST</th><th>BL</th><th>PP</th><th>TIRI</th><th>3P</th></tr></thead><tbody>${Object.keys(by).sort().reverse().map(m=>{const G2=by[m],m2=G2.reduce((a,y)=>a+y.min,0),e2=m2?G2.reduce((a,y)=>a+y.pdk,0)/m2:null;
        return`<tr class="fomh"><td colspan="12"><b>${FO_MESI[+m.slice(5)-1]}</b><small>${G2.length} ${G2.length===1?"gara":"gare"} · media ${eDot(e2)}</small></td></tr>`+G2.map(g=>`<tr><td class="fogd"><span>${g.d.slice(8)}/${g.d.slice(5,7)}</span><em class="${g.win?"w":"l"}">${g.casa?"vs":"@"} ${H(g.opp)}</em>${g.tit?"<i>titolare</i>":""}</td><td>${f1(g.min)}</td><td><span class="pdkx ${lvl(g.pdk)}"><b>${f1(g.pdk)}</b></span></td><td>${eDot(g.min?g.pdk/g.min:null)}</td><td>${g.pt}</td><td>${g.rb}</td><td>${g.as}</td><td>${g.st}</td><td>${g.bl}</td><td>${g.pp}</td><td>${g.fgm}/${g.fga}</td><td>${g.tpm}/${g.tpa}</td></tr>`).join("")}).join("")}</tbody></table></div>`}
    return`<details class="gmese gszw"${(BDV.pzo&&BDV.pzo.n===n&&lab in BDV.pzo)?(BDV.pzo[lab]?" open":""):(lab===szSel?" open":"")} data-fosz="${lab}"><summary><span class="gmn">${nm} · ${sz}</span><span class="gmesi">${L?`${L.length} ${L.length===1?"gara":"gare"} · media`:"archivio"}</span>${L?eDot(av):""}</summary>${body}</details>`};
  const archivio=FO_SZ.map(blocco).join("");
  /* pagella come in Dreamers */
  let pag="";try{const V=VALORI_DR||{},v=(V.v||{})[nz],b0=(V.b0||{})[nz],P=(V.pg||{})[nz];const dl=v!=null&&b0?Math.round((v-b0)/b0*100):null;
    const c=(lab,sub,val,col,rk)=>`<div class="pgc"><small>${lab}${sub?` <em>${sub}</em>`:""}</small>${foStelle(val,col,rk)}</div>`,PC={pdk:"#facc15",gio:"#22c55e",inj:"#ef4444",min:"#f97316",effg:"#a855f7",effe:"#818cf8",spa:"#ec4899"};
    const eta=(()=>{try{const d=NASCITA[n];return d?Math.floor((Date.now()-new Date(d+"T00:00:00Z"))/(365.25*864e5)):null}catch(e){return null}})();
    pag=`<h2 class="fosh"><span class="t"><span>Pagella</span></span></h2><div class="pgbox"><div class="pgvp"><div><small>Valore</small><b>${v??"n.d."}</b>${b0&&b0!==v?`<em class="vfrom">partenza ${b0} ${dl!=null?`<span class="${dl>=0?"su":"giu"}">${dl>=0?"▲ +":"▼ "}${dl}%</span>`:""}</em>`:""}</div><div><small>Prezzo</small><b class="pr">${P&&P[10]!=null?P[10]:"—"}<i> cr</i></b></div><div class="pgag"><small>Agg.</small><span>${H(V.agg||"")}</span></div></div>
    ${P?`<div class="pgg">${c("PDK",P[14]!=null?f1(P[14]):"",P[0],PC.pdk,P[7])}${c("Giovinezza",eta?eta+" anni":"",P[1],PC.gio)}${c("Infortuni",P[13]?"neutro":"",P[2],PC.inj)}${c("Minutaggio",P[9]!=null?f1(P[9])+"'":"",P[3],PC.min)}${c(P[6]?"Efficienza giovani":"Efficienza esperti",P[8]!=null?f2(P[8]):"",P[4],P[6]?PC.effg:PC.effe)}${c("Spazio in squadra","",P[5],PC.spa)}</div>
    <p class="pgnote">${P[11]?`<b class="pgdr">Draft ${P[11]} · scelta n. ${P[12]}</b> `:""}Più stelle = meglio (Infortuni: più stelle = più sano).${P[7]?" Stella azzurra = rookie.":""}</p>`:`<p class="pgnote">Pagella non disponibile in Dreamers per questo giocatore.</p>`}</div>`}catch(e){}
  return`<button class="gback" data-cd="plx">‹ Indietro</button>
  <div class="ghead foghead" style="--tc:${tc.bg}"><div class="gjer">${(()=>{try{return maglia(t||ME,n,"C")}catch(e){return""}})()}</div><div class="gtit"><small>${H(tc.name)}</small><h3>${H(n)}</h3><p>${RN?RN+" · ":""}${H(nba)}${num!==""?" · #"+H(num):""}${foEta(n)?`<span style="display:block">${foEta(n)}</span>`:""}</p>${inj?`<div class="injtag ${inj.stato==="out"?"out":"dtd"}">${inj.stato==="out"?"Fuori":"In dubbio"} · ${H(inj.tipo||"")}</div>`:""}</div></div>
  <div class="fobtn2"><button type="button" class="advbtn ggrbtn ggy" data-fopgr="1">📈 ${BDV.pgr===n?"Nascondi grafico":"Grafico"}</button><button type="button" class="advbtn ggrbtn ggy" data-focmp="${H(n)}">⚖ Confronta</button></div>${gr}
  ${az||""}
  <div class="fosel"><label>Stagione</label><div class="hseg fosz">${FO_SZ.map(([k,s,l])=>`<button type="button" class="${k===szSel?"on":""}" data-fopsz="${k}">${s}</button>`).join("")}</div></div>
  ${top}
  <h2 class="fosh"><span class="t"><span>Partita per partita</span></span><em>${GT} ${GT===1?"gara":"gare"}</em></h2>${archivio}
  ${pag}
  <h2 class="fosh"><span class="t"><span>Prossime partite</span></span></h2>${(nx||[]).join("")||`<div class="cempty">Nessuna partita nelle prossime 3 settimane.</div>`}
  <p class="note">PDK e efficienza: posizione tra tutti i giocatori NBA con almeno una partita nella stagione scelta, per <b>PDK</b> (punti Dunkest medi a partita) e per <b>efficienza</b> (PDK per minuto). Tabellini ufficiali ESPN; stagioni passate: solo regular season. Pallino: verde sopra 1,10 · giallo 0,80–1,10 · rosso sotto 0,80. Valore, prezzo e stelle della pagella come in Dreamers.</p>`}
document.addEventListener("click",e=>{if(typeof cur==="undefined"||cur!=="bdream"||!BDV.pl)return;const b=e.target.closest&&e.target.closest("[data-fopsz],[data-fosc],[data-fopgr]");if(!b)return;
  if(b.dataset.fopsz){BDV.psz=b.dataset.fopsz;BDV.pln=0;BDV.pzo=null}
  else if(b.dataset.fopgr){BDV.pgr=BDV.pgr===BDV.pl?null:BDV.pl}
  else if(b.dataset.fosc){const S=foStagione(["2627","2526","2425"].includes(BDV.psz)?BDV.psz:"2627"),GT=S?(S.P[BDV.pl]||[]).length:0;let N=BDV.plnn===BDV.pl&&BDV.pln?BDV.pln:GT;N=Math.max(1,Math.min(GT,N+(+b.dataset.fosc)));BDV.pln=N>=GT?0:N;BDV.plnn=BDV.pl}
  const y=scrollY;render();scrollTo(0,y)});
document.addEventListener("toggle",e=>{const d=e.target;if(!d||!d.dataset||!d.dataset.fosz)return;try{if(!BDV.pzo||BDV.pzo.n!==BDV.pl)BDV.pzo={n:BDV.pl};BDV.pzo[d.dataset.fosz]=d.open}catch(x){}if(d.open&&!foStagione(d.dataset.fosz))foArc(d.dataset.fosz)},true);

/* ===================== COMPARATORE (come in Dreamers): due giocatori sullo stesso grafico ===================== */
function foCmpCand(q){const nzq=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();const Q=nzq(q||"").trim(),C=BDV.cmp||{},OW=otvOwn();
  let L=Object.keys(PL).filter(n=>n!==C.a);if(Q)L=L.filter(n=>nzq(n).includes(Q));else{const S=foStagione("2627");L.sort((x,y)=>{const a=S&&S.R.find(r=>r.n===x),b=S&&S.R.find(r=>r.n===y);return(b?b.avg:0)-(a?a.avg:0)})}
  return L.slice(0,40).map(n=>{const t=OW[n],r=(typeof foRuoloDR==="function"&&foRuoloDR(n))||(PL[n]||{}).r||"";return`<button type="button" class="focc" data-focb="${H(n)}">${t?badgeT(t):'<span class="focfa">FA</span>'}<span><b>${H(n)}</b><small>${t?H(TM[t].nick):"free agent"}${r?" · "+({G:"Guardia",A:"Ala",F:"Ala",C:"Centro"}[r]||r):""}</small></span></button>`}).join("")||`<p class="note">Nessun giocatore trovato.</p>`}
function foConfronta(){const C=BDV.cmp,OW=otvOwn(),f1=v=>v==null||isNaN(v)?"—":(Math.round(v*10)/10).toFixed(1).replace(".",","),f2=v=>v==null||isNaN(v)?"—":(Math.round(v*100)/100).toFixed(2).replace(".",",");
  const sz=["2627","2526","2425"].includes(C.sz)?C.sz:"2627",per=["m","w","g"].includes(C.per)?C.per:"m",met=["pdk","min","eff"].includes(C.met)?C.met:"pdk",S=foStagione(sz);
  const card=(n,k,col)=>{const t=OW[n],r=(typeof foRuoloDR==="function"&&foRuoloDR(n))||(PL[n]||{}).r||"";return`<div class="focard" style="--cc:${col}"><i class="focdot"></i>${t?badgeT(t):""}<span><b>${H(n)}</b><small>${t?H(TM[t].nick):"free agent"}${r?" · "+({G:"Guardia",A:"Ala",F:"Ala",C:"Centro"}[r]||r):""}</small></span><button type="button" data-focsw="${k}" aria-label="Cambia giocatore">↻</button>${k==="b"?`<button type="button" data-focx="b" aria-label="Togli">✕</button>`:""}</div>`};
  let h=`<button class="gback" data-focback="1">‹ Scheda di ${H(C.a)}</button><div class="foctit"><small>Due giocatori sullo stesso grafico</small><h3>Comparatore</h3></div>`;
  h+=card(C.a,"a","#5aa9f8");
  if(!C.b||C.slot)return h+(C.b&&C.slot==="a"?"":C.b?card(C.b,"b","#f472b6"):`<div class="focard vuoto" style="--cc:#f472b6"><i class="focdot"></i><span><b>🔍 Scegli il giocatore ${C.slot==="a"?"A":"B"}</b></span></div>`)+`<input type="search" id="focq" class="focq" placeholder="Cerca il giocatore ${C.slot==="a"?"A":"B"}" value="${H(C.q||"")}" autocomplete="off"><div id="focl" class="focl">${foCmpCand(C.q)}</div>`;
  h+=card(C.b,"b","#f472b6");
  const seg=(k,arr,cur)=>`<div class="hseg foseg">${arr.map(([v,l])=>`<button type="button" class="${v===cur?"on":""}" data-focset="${k}" data-v="${v}">${l}</button>`).join("")}</div>`;
  h+=`<div class="focsec"><small>Stagione</small>${seg("sz",FO_SZ.map(x=>[x[0],x[1]]),sz)}</div><div class="focsec"><small>Media per</small>${seg("per",[["m","Mesi"],["w","Settimane"],["g","Partite"]],per)}</div><div class="focsec"><small>Cosa confrontare</small>${seg("met",[["pdk","PDK"],["min","Minuti"],["eff","Efficienza"]],met)}</div>`;
  if(!S)return h+`<p class="note">Carico l'archivio ESPN della stagione…</p>`;
  const A=S.P[C.a]||[],B=S.P[C.b]||[];
  /* raggruppo per periodo */
  const keyOf=g=>{if(per==="m")return g.d.slice(0,7);if(per==="w"){const x=new Date(g.d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()-((x.getUTCDay()+6)%7));return x.toISOString().slice(0,10)}return null};
  const val=L=>{if(!L.length)return null;const mn=L.reduce((a,x)=>a+x.min,0),pk=L.reduce((a,x)=>a+x.pdk,0);return met==="pdk"?pk/L.length:met==="min"?mn/L.length:mn?pk/mn:null};
  let K=[],VA=[],VB=[],LB=[];
  if(per==="g"){const n=Math.max(A.length,B.length);for(let i=0;i<n;i++){K.push(i);LB.push(String(i+1));const a=A[i],b=B[i];VA.push(a?val([a]):null);VB.push(b?val([b]):null)}}
  else{const set=new Set([...A,...B].map(keyOf));K=[...set].sort();const MS=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"];
    K.forEach(k=>{LB.push(per==="m"?MS[+k.slice(5)-1]:`${+k.slice(8)}/${+k.slice(5,7)}`);VA.push(val(A.filter(g=>keyOf(g)===k)));VB.push(val(B.filter(g=>keyOf(g)===k)))})}
  /* grafico a linee */
  const all=[...VA,...VB].filter(v=>v!=null),W=340,Hh=200,pl=30,pr=14,pt=14,pb=28;
  let svg="";if(all.length){let lo=Math.min(...all),hi=Math.max(...all);if(hi-lo<1){hi+=1;lo-=1}const pad=(hi-lo)*.12;lo=Math.max(0,lo-pad);hi+=pad;const X=i=>pl+(K.length<2?(W-pl-pr)/2:i*(W-pl-pr)/(K.length-1)),Y=v=>pt+(1-(v-lo)/(hi-lo))*(Hh-pt-pb);
    const path=V=>{let d="",on=false;V.forEach((v,i)=>{if(v==null){on=false;return}d+=(on?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1);on=true});return d};
    const ticks=[0,1,2,3,4].map(i=>lo+(hi-lo)*i/4),step=Math.max(1,Math.ceil(K.length/7)),ult=V=>{for(let i=V.length-1;i>=0;i--)if(V[i]!=null)return i;return-1},iA=ult(VA),iB=ult(VB),fm=v=>met==="eff"?f2(v):f1(v);
    svg=`<svg viewBox="0 0 ${W} ${Hh}" class="focsvg">${ticks.map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.08)"/><text x="${pl-5}" y="${Y(v)+3}" text-anchor="end">${met==="eff"?f2(v):Math.round(v)}</text>`).join("")}
      ${K.map((k,i)=>i%step===0||i===K.length-1?`<text x="${X(i)}" y="${Hh-10}" text-anchor="middle">${LB[i]}</text>`:"").join("")}
      <path d="${path(VB)}" fill="none" stroke="#f472b6" stroke-width="2.4" stroke-dasharray="6 4" stroke-linejoin="round"/><path d="${path(VA)}" fill="none" stroke="#5aa9f8" stroke-width="2.6" stroke-linejoin="round"/>
      ${per!=="g"?VA.map((v,i)=>v==null?"":`<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="#5aa9f8"/>`).join("")+VB.map((v,i)=>v==null?"":`<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="#f472b6"/>`).join(""):""}
      ${iA>=0?`<rect x="${X(iA)-21}" y="${Y(VA[iA])-22}" width="42" height="16" rx="8" fill="#5aa9f8"/><text x="${X(iA)}" y="${Y(VA[iA])-10.5}" text-anchor="middle" class="foclab">${fm(VA[iA])}</text>`:""}
      ${iB>=0?`<rect x="${X(iB)-21}" y="${Y(VB[iB])+6}" width="42" height="16" rx="8" fill="#f472b6"/><text x="${X(iB)}" y="${Y(VB[iB])+17.5}" text-anchor="middle" class="foclab">${fm(VB[iB])}</text>`:""}</svg>`}
  const tot=L=>{if(!L.length)return{g:0};const mn=L.reduce((a,x)=>a+x.min,0),pk=L.reduce((a,x)=>a+x.pdk,0),s=k=>L.reduce((a,x)=>a+(+x[k]||0),0)/L.length;return{g:L.length,pdk:pk/L.length,min:mn/L.length,eff:mn?pk/mn:null,pt:s("pt"),rb:s("rb"),as:s("as"),st:s("st"),bl:s("bl")}},TA=tot(A),TB=tot(B),sn=n=>n.split(" ").slice(-1)[0];
  const vDR=n=>{try{return(VALORI_DR.v||{})[foNz(n)]??null}catch(e){return null}};
  const riga=(l,a,b,best)=>{const na=parseFloat(String(a).replace(",",".")),nb=parseFloat(String(b).replace(",","."));const w=best&&!isNaN(na)&&!isNaN(nb)&&na!==nb?(best>0?(na>nb?"a":"b"):(na<nb?"a":"b")):"";return`<tr><td>${l}</td><td class="${w==="a"?"win":""}">${a}</td><td class="${w==="b"?"win":""}">${b}</td></tr>`};
  const S1=FO_SZ.find(x=>x[0]===sz);
  h+=`<div class="focch"><div class="focleg"><span class="a"><i></i>${H(sn(C.a))} <b>${met==="eff"?f2(TA.eff):f1(TA[met])}</b></span><span class="b"><i></i>${H(sn(C.b))} <b>${met==="eff"?f2(TB.eff):f1(TB[met])}</b></span></div>${svg||`<p class="note">Nessuna partita dei due giocatori in questa stagione.</p>`}<small class="focnote">${met==="pdk"?"PDK medi":met==="min"?"minuti medi":"efficienza (PDK per minuto)"} ${per==="m"?"di ogni mese":per==="w"?"di ogni settimana":"partita per partita"} · stagione ${S1[1]}</small></div>
  <table class="foctab"><thead><tr><th></th><th class="a">${H(sn(C.a))}</th><th class="b">${H(sn(C.b))}</th></tr></thead><tbody>
  ${riga("Età",foEta(C.a)||"—",foEta(C.b)||"—",0)}${riga("Valore Dreamers",vDR(C.a)??"—",vDR(C.b)??"—",1)}${riga("Partite",TA.g,TB.g,1)}${riga("PDK medio",f1(TA.pdk),f1(TB.pdk),1)}${riga("Minuti medi",f1(TA.min),f1(TB.min),1)}${riga("Efficienza",f2(TA.eff),f2(TB.eff),1)}${riga("Punti",f1(TA.pt),f1(TB.pt),1)}${riga("Rimbalzi",f1(TA.rb),f1(TB.rb),1)}${riga("Assist",f1(TA.as),f1(TB.as),1)}${riga("Rubate",f1(TA.st),f1(TB.st),1)}${riga("Stoppate",f1(TA.bl),f1(TB.bl),1)}</tbody></table>
  <p class="note">Come nel grafico della scheda: ogni punto è la media del periodo. In verde il migliore dei due. Tabellini ufficiali ESPN; stagioni passate: solo regular season.</p>`;
  return h}
document.addEventListener("click",e=>{if(typeof cur==="undefined"||cur!=="bdream")return;const b=e.target.closest&&e.target.closest("[data-focmp],[data-focb],[data-focsw],[data-focx],[data-focset],[data-focback]");if(!b)return;
  if(b.dataset.focmp){BDV.cmp={a:b.dataset.focmp,b:(BDV.cmp&&BDV.cmp.b!==b.dataset.focmp)?BDV.cmp.b:null,slot:null,q:"",sz:BDV.psz||"2627",per:"m",met:"pdk"};if(!BDV.cmp.b)BDV.cmp.slot="b";scrollTo(0,0)}
  else if(!BDV.cmp)return;
  else if(b.dataset.focb){const C=BDV.cmp;if(C.slot==="a"){C.a=b.dataset.focb;BDV.pl=C.a}else C.b=b.dataset.focb;C.slot=null;C.q=""}
  else if(b.dataset.focsw){BDV.cmp.slot=b.dataset.focsw;BDV.cmp.q=""}
  else if(b.dataset.focx){BDV.cmp.b=null;BDV.cmp.slot="b"}
  else if(b.dataset.focset){BDV.cmp[b.dataset.focset]=b.dataset.v}
  else if(b.dataset.focback){BDV.cmp=null}
  const y=b.dataset.focset?scrollY:0;render();scrollTo(0,y)});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="focq"&&BDV.cmp){BDV.cmp.q=e.target.value;const L=document.getElementById("focl");if(L)L.innerHTML=foCmpCand(BDV.cmp.q)}});
