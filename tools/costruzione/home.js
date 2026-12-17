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
    const K=["c","t","r"],i=Math.max(0,K.indexOf(["t","c","r"].includes(BDV.hbt)?BDV.hbt:"c")),j=i+(dx<0?1:-1);if(j<0||j>2)return;BDV.hbt=K[j];BDV.hdir=dx<0?1:-1;render()},{passive:true})})();

/* velocità: i calcoli pesanti del Mercato si fanno in anticipo quando il telefono è libero (e restano salvati fino al turno dopo) */
setTimeout(()=>{const f=()=>{try{if(cur==="bdream"&&G&&G.base)quoteT()}catch(e){}setTimeout(()=>{try{if(cur==="bdream"&&G&&G.base)sqPotenza()}catch(e){}},400)};(window.requestIdleCallback||(c=>setTimeout(c,0)))(f,{timeout:8000})},3500);
