/* ============ BARRA IN BASSO (Front Office) ============
   6 tasti con simbolo: Home · Lega · TV · Statistiche · Gestione (Centro gestione: Roster, Centro medico, Regolamento) · Altro. «Altro» apre un pannello dal basso con tutte le altre voci.
   I tasti usano gli stessi comandi del gioco (data-cd="tab"/"gmgo"): li gestisce il motore Bleepers. */
const FO_IC={
 home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h5v-5.5h3v5.5h5V10"/>',
 lega:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',
 tv:'<rect x="3" y="6.5" width="18" height="12" rx="2.5"/><path d="M8.5 3.5 12 6.5l3.5-3"/><path d="M10 10.5v4.5l4-2.25z"/>',
 stat:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 altro:'<circle cx="6" cy="6" r="1.8"/><circle cx="12" cy="6" r="1.8"/><circle cx="18" cy="6" r="1.8"/><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/><circle cx="6" cy="18" r="1.8"/><circle cx="12" cy="18" r="1.8"/><circle cx="18" cy="18" r="1.8"/>',
 merc:'<path d="M4 8.5h14.5M15 4.5l4 4-4 4M20 15.5H5.5M9 11.5l-4 4 4 4"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
 rosa:'<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><path d="M16 5.5a3 3 0 0 1 0 5.6M18 14.5c1.7.7 2.7 2.2 3 4.5"/>',
 med:'<rect x="3.5" y="7" width="17" height="12" rx="2.5"/><path d="M9 7V5h6v2M12 10v6M9 13h6"/>',
 reg:'<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M15 3.5V7h3.5M9 11h6M9 14h6M9 17h4"/>',
 trofei:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
 lot:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5c3 2.5 3 14.5 0 17M3.5 12h17M6 6.3c3.5 2 8.5 2 12 0M6 17.7c3.5-2 8.5-2 12 0"/>',
 gest:'<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17M10.5 12.5v1.5h3v-1.5"/>',
 salvi:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>'
};
const foSvg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${FO_IC[k]}</svg>`;
const FO_LEGA=["turno","cal","cla","po","dr"];
function foSel(){const V=window.BDV||{};if(V.open)return"lega";if(V.pl||V.sq)return"";const t=V.tab||"home";return t==="home"?"home":FO_LEGA.includes(t)?"lega":t==="tv"?"tv":t==="stat"?"stat":t==="gest"?"gest":"altro"}
function foBar(){let b=document.getElementById("fobar");if(!b){b=document.createElement("div");b.id="fobar";b.setAttribute("role","navigation");b.setAttribute("aria-label","Menu principale");document.body.appendChild(b)}
  const s=foSel(),it=[["home","Home","tab","home"],["lega","Lega","tab","turno"],["tv","Office TV","tab","tv"],["stat","Statistiche","tab","stat"],["gest","Gestione","gmgo","roster"]];
  b.innerHTML=it.map(([k,l,cd,v])=>`<button type="button" class="fob${s===k?" on":""}" data-cd="${cd}" data-k="${v}" aria-label="${l}"${s===k?' aria-current="page"':""}>${foSvg(k)}<small>${l==="Office TV"?"TV":l==="Statistiche"?"Stat":l}</small></button>`).join("")+
   `<button type="button" class="fob${s==="altro"?" on":""}" data-fo="altro" aria-label="Altre sezioni" aria-haspopup="true">${foSvg("altro")}<small>Altro</small></button>`;
  document.body.classList.add("fo-bar");requestAnimationFrame(()=>{try{foFitBach()}catch(e){}})}
function foAltro(){let p=document.getElementById("fosheet");if(p){p.remove();return}const V=window.BDV||{},t=V.tab,gs=V.gs||"roster";
  const it=[["merc","Mercato","tab","fa",t==="fa"||t==="merc"],["chat","Chat","tab","chat",t==="chat"],["trofei","Sala trofei","tab","trofei",t==="trofei"],["lot","Lottery","tab","lot",t==="lot"],["salvi","Salvataggi","tab","salvi",t==="salvi"]];
  p=document.createElement("div");p.id="fosheet";p.innerHTML=`<div class="fosb" data-fo="chiudi"></div><div class="fosp" role="menu" aria-label="Altre sezioni"><i class="fosg" aria-hidden="true"></i><div class="fosgr">${it.map(([k,l,cd,v,on])=>`<button type="button" role="menuitem" class="fosi${on?" on":""}" data-cd="${cd}" data-k="${v}">${foSvg(k)}<span>${l}</span></button>`).join("")}</div></div>`;
  document.body.appendChild(p);requestAnimationFrame(()=>p.classList.add("su"))}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-fo]");if(a){if(a.dataset.fo==="altro")foAltro();else{const p=document.getElementById("fosheet");if(p)p.remove()}return}
  if(e.target.closest&&e.target.closest("#fosheet [data-cd]")){setTimeout(()=>{const p=document.getElementById("fosheet");if(p)p.remove();scrollTo(0,0)},0)}
  else if(e.target.closest&&e.target.closest("#fobar [data-cd]"))setTimeout(()=>scrollTo(0,0),0)});
/* bacheca della Home: alta quanto lo schermo libero (finisce appena sopra la barra in basso, su qualsiasi iPhone) */
function foFitBach(){const h=document.querySelector(".hbs"),bar=document.getElementById("fobar");if(!h)return;const top=h.getBoundingClientRect().top+scrollY,bh=bar?Math.max(0,innerHeight-bar.getBoundingClientRect().top):0;h.style.setProperty("height",Math.max(360,Math.round(innerHeight-top-bh-22))+"px","important")}
addEventListener("resize",()=>{try{foFitBach()}catch(e){}});
