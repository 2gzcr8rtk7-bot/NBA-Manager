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

/* Home più interattiva: scorri a destra/sinistra sulla bacheca per passare tra Classifica, Turno e Stat. notte */
(()=>{let x0=null,y0=0;document.addEventListener("touchstart",e=>{const b=e.target.closest&&e.target.closest(".hbs");if(!b||cur!=="bdream"){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  document.addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.6)return;
    const K=["n","c","t","r"],i=Math.max(0,K.indexOf(["n","t","c","r"].includes(BDV.hbt)?BDV.hbt:"n")),j=i+(dx<0?1:-1);if(j<0||j>3)return;BDV.hbt=K[j];BDV.hdir=dx<0?1:-1;render()},{passive:true})})();

/* velocità: i calcoli pesanti del Mercato si fanno in anticipo quando il telefono è libero (e restano salvati fino al turno dopo) */
setTimeout(()=>{const f=()=>{try{if(cur==="bdream"&&G&&G.base)quoteT()}catch(e){}setTimeout(()=>{try{if(cur==="bdream"&&G&&G.base)sqPotenza()}catch(e){}},400)};(window.requestIdleCallback||(c=>setTimeout(c,0)))(f,{timeout:8000})},3500);

/* ===================== BACHECA NOTIZIE (Home principale) =====================
   Migliori e peggiori della notte (tabellini veri ESPN), radar di mercato (piani dei GM bot calcolati dal gioco),
   annunci di vendita e scambi ufficiali tra franchigie (notizie della lega). */
function hNotteDati(){const D=Object.keys(TV.days).sort().filter(d=>(TV.days[d]||[]).some(g=>g[7]&&TV.box[g[7]]));const d=D[D.length-1];if(!d)return null;
  const R=[];(TV.days[d]||[]).forEach(g=>{const b=g[7]&&TV.box[g[7]];if(!b)return;[["a",g[0],g[1]],["h",g[1],g[0]]].forEach(([s,tm,vs])=>(b[s]||[]).forEach(r=>{const m=+(String(r[2]).split(":")[0])||0;if(m<=0)return;R.push({n:r[0],tm,vs,casa:s==="h",tit:!!r[1],min:m,pt:r[3],rb:r[6],as:r[7],st:r[8],bl:r[9],to:r[10],pdk:r[19]||0})}))});return{d,R}}
function hNews(st){const OW=otvOwn(),N0=hNotteDati(),f=["tutte","top","flop","rumors","scambi"].includes(BDV.hnf)?BDV.hnf:"tutte";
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
  const TAG={top:["TOP","g"],flop:["FLOP","r"],rumors:["RUMORS","y"],scambi:["SCAMBIO","b"]};
  const L=ev.filter(e=>f==="tutte"||e.k===f).sort((a,b)=>b.ts-a.ts).slice(0,40);
  const conta=k=>ev.filter(e=>k==="tutte"||e.k===k).length;
  const chips=`<div class="nwch" role="tablist">${[["tutte","Tutte"],["top","Top"],["flop","Flop"],["rumors","Rumors"],["scambi","Scambi"]].map(([k,l])=>`<button type="button" class="${k===f?"on":""}" data-cd="hnf" data-k="${k}" role="tab" aria-selected="${k===f}">${l}<i>${conta(k)}</i></button>`).join("")}</div>`;
  const item=e=>`<button type="button" class="nwi nw-${e.k}" ${e.pl?`data-cd="pl" data-n="${H(e.pl)}"`:e.t?`data-cd="team" data-t="${e.t}"`:""}><span class="nwil">${e.t?badgeT(e.t):""}${e.t2?`<span class="nwil2">${badgeT(e.t2)}</span>`:""}</span><span class="nwib"><span class="nwih"><em class="nwtag ${TAG[e.k][1]}">${TAG[e.k][0]}</em><b>${e.tit}</b><small>${e.d?dd(e.d):""}</small></span><span class="nwit">${e.txt}</span></span></button>`;
  const vuoto={top:"Nessuna partita finita ancora.",flop:"Nessuna partita finita ancora.",rumors:"Nessuna voce di mercato per ora.",scambi:"Nessuno scambio ufficiale tra franchigie per ora: appena i GM chiudono un affare compare qui.",tutte:"Ancora nessuna notizia."};
  /* scorciatoie: classifica, turno, migliore della notte */
  let sc="";try{const C=G.cfg.conf||{},cf=C[ME]==="W"?"W":"E",Lc=st.filter(x=>(C[x.t]==="E")===(cf==="E")),pos=Lc.findIndex(x=>x.t===ME)+1,me=st.find(x=>x.t===ME)||{w:0,l:0};
    const k=Math.max(k0(),Math.min(NT,kNow())),W=week(k),P=pairs(k),pr=P.find(p=>p.includes(ME)),vs=pr?pr.find(x=>x!==ME):null,A=vs?squadra(k,ME,W):null,B=vs?squadra(k,vs,W):null,sco=W.started&&A&&A.score!=null&&B&&B.score!=null;
    sc=`<div class="nwsc"><button type="button" data-cd="hbt" data-k="c"><small>Classifica</small><b>${pos}° ${cf==="E"?"Est":"Ovest"}</b><i>${me.w}-${me.l}</i></button><button type="button" data-cd="hbt" data-k="t"><small>Turno ${k}${W.started&&!W.closed?` <em class="nwlive">LIVE</em>`:""}</small><b>${vs?`vs ${H(TM[vs].nick)}`:"riposo"}</b><i>${sco?`${f1(A.score)}–${f1(B.score)}`:W.closed?"finale":"da giocare"}</i></button><button type="button" data-cd="hbt" data-k="r"><small>Stat. notte</small><b>${top[0]?H(top[0].n.split(" ").slice(-1)[0]):"–"}</b><i>${top[0]?f1(top[0].pdk)+" PDK":"nessuna partita"}</i></button></div>`}catch(e){console.error(e)}
  const cardF=(p,i)=>`<button type="button" class="nwtop flop" data-cd="pl" data-n="${H(p.n)}" aria-label="Flop: ${H(p.n)}, ${f1(p.pdk)} PDK"><span class="nwtr">FLOP</span><span class="nwtl">${badgeT(p.tm)}</span><b>${H(p.n)}</b><small>${p.min}' · ${riga(p)}</small><span class="nwtp">${f1(p.pdk)}<i>PDK</i></span>${own(p.n)}</button>`;
  const strip=top.map(card).join("")+flop.map(cardF).join("");
  return`${sc}${top.length?`<div class="nwsec"><b>Top e flop della notte</b><small>${dd(N0.d)} · tocca per fermare</small></div><div class="nwcar" data-auto="1"><div class="nwtrk">${strip}<span class="nwsep" aria-hidden="true"></span>${strip.replace(/<button /g,'<button tabindex="-1" aria-hidden="true" ')}</div></div>`:""}
  <div class="nwsec"><b>Notizie</b><small>tocca per aprire</small></div>${chips}<div class="nwl">${L.length?L.map(item).join(""):`<p class="nwvu">${vuoto[f]}</p>`}</div>`}

/* striscia Top e flop che scorre da sola (la lista è ripetuta due volte, così riparte senza scatti); si ferma 5 secondi dopo che la tocchi */
(()=>{let ferma=0,ult=0,acc=0;const passo=t=>{const c=document.querySelector('.nwcar[data-auto]');if(c&&!document.hidden&&t>ferma){const dt=ult?Math.min(64,t-ult):16;acc+=dt*0.028;const n=Math.floor(acc);if(n>=1){acc-=n;const tr=c.firstElementChild,met=tr?tr.scrollWidth/2:0;let x=c.scrollLeft+n;if(met&&x>=met)x-=met;c.scrollLeft=x}}ult=t;requestAnimationFrame(passo)};requestAnimationFrame(passo);
  const stop=e=>{if(e.target.closest&&e.target.closest('.nwcar'))ferma=performance.now()+5000};
  document.addEventListener("touchstart",stop,{passive:true});document.addEventListener("pointerdown",stop,{passive:true});document.addEventListener("wheel",stop,{passive:true})})();
