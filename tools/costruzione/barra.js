/* ============ BARRA IN BASSO (Front Office) ============
   5 tasti: Lega (ventaglio: Turni, Calendario, Classifica, Playoff) · Office TV · HOME (al centro, più grande) · Gestione (ventaglio: Mercato, Centro Dati, Centro medico, Roster, Lottery) · Altro (ventaglio: Chat, Sala trofei, Salvataggi).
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
 salvi:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
 imp:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'
};
const foSvg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${FO_IC[k]}</svg>`;
const FO_LEGA=["turno","cal","cla","po","dr"],FO_GEST=["fa","merc","calc","stat","gest","lot"];
FO_IC.cal='<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>';
FO_IC.cla='<path d="M5 6h14M5 12h14M5 18h14"/><circle cx="2.5" cy="6" r=".6"/><circle cx="2.5" cy="12" r=".6"/><circle cx="2.5" cy="18" r=".6"/>';
FO_IC.po='<path d="M3 5h5v5H3zM3 14h5v5H3zM8 7.5h3v9H8M11 12h4M15 9.5h6v5h-6z"/>';
FO_IC.turno='<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/>';
/* che tasto della barra è acceso */
function foSel(){const V=window.BDV||{};if(V.open)return"lega";if(V.pl||V.sq)return"";const t=V.tab||"home";return t==="home"?"home":FO_LEGA.includes(t)?"lega":t==="tv"?"tv":FO_GEST.includes(t)?"gest":"altro"}
/* le voci dei menu a ventaglio: [icona, nome, comando, valore, acceso?] */
function foVoci(m){const V=window.BDV||{},t=V.tab,gs=V.gs||"roster";
  if(m==="lega")return[["turno","Turni","tab","turno",t==="turno"||!!V.open],["cal","Calendario","tab","cal",t==="cal"],["cla","Classifica","tab","cla",t==="cla"],["po","Playoff","tab","po",t==="po"]];
  if(m==="gest")return[["merc","Mercato","tab","fa",t==="fa"||t==="merc"||t==="calc"],["stat","Centro Dati","tab","stat",t==="stat"],["med","Centro medico","gmgo","med",t==="gest"&&gs==="med"],["rosa","Roster","gmgo","roster",t==="gest"&&gs!=="med"],["lot","Lottery","tab","lot",t==="lot"]];
  return[["chat","Chat","tab","chat",t==="chat"],["trofei","Sala trofei","tab","trofei",t==="trofei"],["salvi","Salvataggi","tab","salvi",t==="salvi"],["imp","Impostazioni","fo","imp",false]]}
function foBar(){let b=document.getElementById("fobar");if(!b){b=document.createElement("div");b.id="fobar";b.setAttribute("role","navigation");b.setAttribute("aria-label","Menu principale");document.body.appendChild(b)}
  const s=foSel(),k=(id,l,att,ic)=>`<button type="button" class="fob${id==="home"?" fohome":""}${s===id?" on":""}" ${att} aria-label="${l}"${s===id?' aria-current="page"':""}>${foSvg(ic||id)}<small>${l}</small></button>`;
  const h=k("lega","Lega",'data-fo="lega" aria-haspopup="true"')+k("tv","Office TV",'data-cd="tab" data-k="tv"',"tv")+k("home","Home",'data-cd="tab" data-k="home"')+k("gest","Gestione",'data-fo="gest" aria-haspopup="true"')+k("altro","Altro",'data-fo="altro" aria-haspopup="true"');
  if(b.__h!==h){b.innerHTML=h;b.__h=h}
  document.body.classList.add("fo-bar");try{document.body.classList.toggle("fo-nobar",!(window.foLegaPronta&&window.foLegaPronta()))}catch(e){}requestAnimationFrame(()=>{try{foFitBach()}catch(e){}})}
/* menu a ventaglio: le voci escono ad arco sopra il tasto premuto */
function foChiudi(subito){const p=document.getElementById("fosheet");if(!p)return;if(subito){p.remove();return}p.classList.remove("su");setTimeout(()=>p.remove(),180);document.querySelectorAll("#fobar .fob.ap").forEach(x=>x.classList.remove("ap"))}
function foVentaglio(m,btn){const old=document.getElementById("fosheet");if(old){const was=old.dataset.m;foChiudi(true);document.querySelectorAll("#fobar .fob.ap").forEach(x=>x.classList.remove("ap"));if(was===m)return}
  const it=foVoci(m),r=btn.getBoundingClientRect(),bar=document.getElementById("fobar").getBoundingClientRect(),W=innerWidth,n=it.length,R=Math.min(W/2-50,n>4?150:n>3?140:120),cx=W/2,cy=bar.top-4;
  const a0=n>4?168:n>3?158:145,a1=180-a0;
  const p=document.createElement("div");p.id="fosheet";p.dataset.m=m;
  p.innerHTML=`<div class="fosb" data-fo="chiudi"></div><div class="fofan" role="menu" aria-label="${m==="lega"?"Lega":m==="gest"?"Gestione":"Altro"}">${it.map(([ic,l,cd,v,on],i)=>{const ang=(a0-(a0-a1)*(n>1?i/(n-1):.5))*Math.PI/180,x=cx+Math.cos(ang)*R,y=cy-Math.sin(ang)*R*.95-46;
    return`<button type="button" role="menuitem" class="fofi${on?" on":""}" ${cd==="fo"?`data-fo="${v}"`:`data-cd="${cd}" data-k="${v}"`} style="left:${Math.round(x)}px;top:${Math.round(y)}px;--dx:${Math.round(r.left+r.width/2-x)}px;--dy:${Math.round(cy-y)}px;transition-delay:${i*22}ms"><i>${foSvg(ic)}</i><span>${l}</span></button>`}).join("")}</div>`;
  document.body.appendChild(p);btn.classList.add("ap");requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add("su")))}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-fo]");if(a){const m=a.dataset.fo;if(m==="chiudi")foChiudi();else if(m==="imp"){foChiudi(true);foImp()}else if(m==="tema"){foTema(a.dataset.k)}else if(m==="font"){foFont(a.dataset.k)}else if(m==="impx"){foImpChiudi()}else foVentaglio(m,a);return}
  if(e.target.closest&&e.target.closest("#fosheet [data-cd]")){setTimeout(()=>{foChiudi(true);scrollTo(0,0)},0)}
  else if(e.target.closest&&e.target.closest("#fobar [data-cd]"))setTimeout(()=>{foChiudi(true);scrollTo(0,0)},0)});
/* bacheca della Home: alta quanto lo schermo libero (finisce appena sopra la barra in basso, su qualsiasi iPhone) */
function foFitBach(){const h=document.querySelector(".hbs"),bar=document.getElementById("fobar");if(!h)return;const top=h.getBoundingClientRect().top+scrollY,bh=bar?Math.max(0,innerHeight-bar.getBoundingClientRect().top):0;h.style.setProperty("height",Math.max(360,Math.round(innerHeight-top-bh-22))+"px","important")}
addEventListener("resize",()=>{try{foFitBach()}catch(e){}});

/* ============ IMPOSTAZIONI: stile dell'app (temi di colore) ============ */
const FO_TEMI=[["nero","Nero NBA","nero e azzurro, come l'app NBA",{bg:"#000",card:"#16181d",card2:"#1c1f26",line:"#2a2e37",acc:"#5aa9f8",ink:"#04101f",tab:"#f5b400"}],
 ["dreamers","Viola Dreamers","il viola di Dreamers",{bg:"#0c0618",card:"#1a1030",card2:"#221640",line:"#36265e",acc:"#a78bfa",ink:"#14062e",tab:"#c084fc"}],
 ["dunkest","Arancione Dunkest","blu notte e arancione",{bg:"#0a0f1c",card:"#141b2d",card2:"#1a2338",line:"#28334d",acc:"#ff6a13",ink:"#1f0b00",tab:"#ff6a13"}],
 ["parquet","Parquet","legno e ambra, caldo",{bg:"#120d08",card:"#1f1710",card2:"#271d14",line:"#3d2e20",acc:"#e8a44a",ink:"#1e1206",tab:"#e8a44a"}],
 ["smeraldo","Smeraldo","verde scuro e menta",{bg:"#03100b",card:"#0d1f17",card2:"#12281e",line:"#1f3d2e",acc:"#34d399",ink:"#03140c",tab:"#34d399"}],
 ["rosso","Rosso arena","rosso acceso e oro",{bg:"#0f0405",card:"#1e0c0f",card2:"#271014",line:"#3f1d23",acc:"#f43f5e",ink:"#ffffff",tab:"#fbbf24"}]];
function foTemaOra(){try{return localStorage.getItem("fo_tema")||"nero"}catch(e){return"nero"}}
function foTemaApplica(k){const T=FO_TEMI.find(x=>x[0]===k)||FO_TEMI[0];if(T[0]==="nero")delete document.documentElement.dataset.tema;else document.documentElement.dataset.tema=T[0];
  try{let m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement("meta");m.name="theme-color";document.head.appendChild(m)}m.content=T[3].bg}catch(e){}}
function foTema(k){try{localStorage.setItem("fo_tema",k)}catch(e){}foTemaApplica(k);foImp(true)}
function foImpChiudi(){const p=document.getElementById("foimp");if(!p)return;p.classList.remove("su");setTimeout(()=>p.remove(),200)}
function foImp(rifai){let p=document.getElementById("foimp");const cur=foTemaOra(),fcur=foFontOra();
  const h=`<div class="fib" data-fo="impx"></div><div class="fip" role="dialog" aria-label="Impostazioni"><div class="fih"><b>Impostazioni</b><button type="button" data-fo="impx">Fatto</button></div><div class="fis">Stile dell'app</div><div class="fig">${FO_TEMI.map(([k,n,d,c])=>`<button type="button" class="fit${k===cur?" on":""}" data-fo="tema" data-k="${k}" aria-pressed="${k===cur}" style="--t-bg:${c.bg};--t-card:${c.card};--t-card2:${c.card2};--t-line:${c.line};--t-acc:${c.acc};--t-ink:${c.ink};--t-tab:${c.tab}"><span class="fiv"><span class="tb"><i></i><i></i><i></i></span><span class="cd"><i></i><i></i><i></i></span><span class="br"><i></i><i></i><i></i><i></i><i></i></span></span><b>${n}</b><small>${d}</small></button>`).join("")}</div><div class="fis" style="margin-top:16px">Carattere delle scritte</div><div class="fif">${FO_FONT.map(([k,n,fam,d])=>`<button type="button" class="fic${k===fcur?" on":""}" data-fo="font" data-k="${k}" aria-pressed="${k===fcur}" style="font-family:${fam}"><b>${n}</b><span>KNICKS 118 · Classifica</span><small>${d}</small></button>`).join("")}</div><p class="fin">Colore e carattere cambiano subito e restano salvati su questo telefono.</p></div>`;
  if(p&&rifai){p.innerHTML=h;p.classList.add("su");return}if(p)p.remove();p=document.createElement("div");p.id="foimp";p.innerHTML=h;document.body.appendChild(p);requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add("su")))}
foTemaApplica(foTemaOra());

/* carattere delle scritte (tutti gratuiti e inclusi nell'app) */
const FO_FONT=[["barlow","Barlow","'Barlow',sans-serif","quello di adesso"],["oswald","Oswald","'Oswald',sans-serif","alto e stretto, da tabellone"],["roboto","Roboto Condensed","'Roboto Condensed',sans-serif","pulito, da app sportiva"],["saira","Saira Condensed","'Saira Condensed',sans-serif","squadrato, sportivo"]];
function foFontOra(){try{return localStorage.getItem("fo_font")||"barlow"}catch(e){return"barlow"}}
function foFontApplica(k){if(!k||k==="barlow")delete document.documentElement.dataset.font;else document.documentElement.dataset.font=k}
function foFont(k){try{localStorage.setItem("fo_font",k)}catch(e){}foFontApplica(k);foImp(true)}
foFontApplica(foFontOra());
