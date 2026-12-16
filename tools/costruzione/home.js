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
