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

/* CLASSIFICA della Home in stile tabella (come l'app NBA): V, P, %, distacco, serie; linea tratteggiata dopo l'8ª (playoff) */
function hStand(st){const C=G.cfg.conf||{};
  const pc=x=>{const n=x.w+x.l;if(!n)return".000";const v=x.w/n;return v>=1?"1.000":"."+String(Math.round(v*1000)).padStart(3,"0")};
  const sr=f=>{if(!f||!f.length)return["–",""];const u=f[f.length-1];let n=0;for(let i=f.length-1;i>=0&&f[i]===u;i--)n++;return[u+n,u==="V"?"v":"p"]};
  const tab=(c,tit)=>{const L=st.filter(x=>(C[x.t]==="E")===(c==="E")),T=L[0]||{w:0,l:0};
    return`<div class="hst"><div class="hstr hd"><span class="hstt">${tit}</span><span>V</span><span>P</span><span>%</span><span>DIST</span><span>SERIE</span></div>${L.map((x,i)=>{const gb=((T.w-x.w)+(x.l-T.l))/2,[s,sc]=sr(x.f);
      return`<button type="button" class="hstr${x.t===ME?" me":""}${i===7?" cut":""}" data-cd="team" data-t="${x.t}" aria-label="${i+1}. ${H(TM[x.t].name)}, ${x.w} vinte ${x.l} perse"><span class="hstt"><i>${i+1}</i>${badgeT(x.t)}<b>${H(x.t)}</b></span><span>${x.w}</span><span>${x.l}</span><span>${pc(x)}</span><span>${i===0||gb===0?"--":String(gb).replace(/^0\./,".")}</span><span class="${sc}">${s}</span></button>`}).join("")}</div>`};
  return`<div class="hsts">${tab("E","EST")}${tab("W","OVEST")}<p class="hstn">Le prime 8 di ogni conference vanno ai playoff (sopra la linea tratteggiata). DIST = partite di distacco dalla prima, SERIE = vittorie (V) o sconfitte (P) di fila.</p></div>`}
