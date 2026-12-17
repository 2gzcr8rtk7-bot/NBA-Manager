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
    const tm=TM[ME]||{};sc=`<button type="button" class="nwme" data-cd="hbt" data-k="t" aria-label="La tua squadra: ${pos}° ${cf==="E"?"Est":"Ovest"}, turno ${k}"><span class="nwmel">${badgeT(ME)}</span><span class="nwmec"><b>${H(tm.nick||ME)}</b><small>${pos}° ${cf==="E"?"Est":"Ovest"} · ${me.w}-${me.l}</small></span><span class="nwmer"><small>Turno ${k}${W.started&&!W.closed?` <em class="nwlive">LIVE</em>`:W.closed?" · finale":""}</small>${vs?`<b>${sco?`${f1(A.score)} <i>–</i> ${f1(B.score)}`:"vs"}</b><small>${sco?"":""}${badgeT(vs)} ${H(TM[vs].nick)}</small>`:`<b>riposo</b>`}</span></button>`}catch(e){console.error(e)}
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
    live=`<button type="button" class="fhlive" data-cd="open" data-k="${k}" data-a="${pr[0]}" data-b="${pr[1]}" aria-label="Turno ${k}: ${H(TM[ME].nick)} contro ${H(TM[vs].nick)}"><span class="fhtop"><small>Turno ${k}</small>${stato}<small>${W.closed?"":`notte ${Math.min(W.len,W.nights||0)}/${W.len}`}</small></span>
      <span class="fhrow">${lato(ME,A,pa,0)}<span class="fhvs">VS</span>${lato(vs,B,pb,1)}</span>
      <span class="fhnm"><b>${H(TM[ME].nick)}</b><b>${H(TM[vs].nick)}</b></span>
      <span class="fhbar"><i style="width:${pw}%"></i></span><span class="fhpct"><small>${pw}% ${W.closed?"":"vittoria"}</small><small>${100-pw}%</small></span></button>`}
  else live=`<div class="fhlive fhrip"><b>Turno ${k}: riposo</b><small>Questo turno i ${H(TM[ME].nick)} non giocano.</small></div>`;
  /* caselle */
  const box=[];
  try{const L=st.filter(x=>(C[x.t]==="E")===(cf==="E")),i=L.findIndex(x=>x.t===ME),me=L[i]||{w:0,l:0,f:[]},F=me.f||[],u=F[F.length-1];let n=0;for(let j=F.length-1;j>=0&&F[j]===u;j--)n++;
    box.push(`<button type="button" class="fhb" data-cd="hbt" data-k="c"><small>Classifica</small><b>${i+1}° ${cfN}</b><i>${me.w}-${me.l}${u?` · serie <span class="${u==="V"?"v":"p"}">${u}${n}</span>`:""}${i>=0?(i<8?" · zona playoff":" · fuori playoff"):""}</i></button>`)}catch(e){}
  try{const k2=k+1<=NT?k+1:null,p2=k2?pairs(k2).find(p=>p.includes(ME)):null,v2=p2?p2.find(x=>x!==ME):null;
    box.push(`<button type="button" class="fhb" data-cd="tab" data-k="cal"><small>Prossimo turno</small><b>${k2?(v2?`vs ${H(TM[v2].nick)}`:"riposo"):"stagione finita"}</b><i>${k2?`turno ${k2}${TURNI[k2-1]?` · dal ${dIt2(TURNI[k2-1][0])}`:""}`:""}</i></button>`)}catch(e){}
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
