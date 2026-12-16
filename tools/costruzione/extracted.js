const NBA_MV={};
const nbaMvTxt=x=>x.a?`${x.tipo==="scambio"?"Scambiato":x.tipo==="firma"?"Firma":x.tipo==="preso dai tagli"?"Preso dai tagli":"Passato"} ${x.da?`da ${x.da} `:""}a ${x.a}`:`Tagliato${x.da?` da ${x.da}`:""}: ora senza squadra NBA`;
const nbaMvD=d=>{const p=String(d||"").split("-");return p.length===3?`${+p[2]}/${+p[1]}`:""};
function nbaMvTag(n){const x=NBA_MV[n];if(!x)return"";return`<span class="nbamv">🔁 ${nbaMvTxt(x)}${x.d?` · ${nbaMvD(x.d)}`:""}</span>`}
function ldImg(src){let __duc=false;if(typeof src==="string"&&/loghi\/duc-[\w-]+\.webp/.test(src)){src="loghi/duc-25-hd.webp?v=4";__duc=true}/* (1430) condivisioni: sempre il logo «UT · Becco bianco» *//* (1406) nelle condivisioni sempre il logo di giorno */return new Promise(r=>{const i=new Image();if(__duc)i.__duc=1;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
const DLS_DEF={plv:true,tick:true,sepOn:true,sepW:1,sepC:"#0b0b12",cOut:"#dc2626",cDub:"#f59e0b",cOk:"#5dcb3c",pV:"#7c3aed",pG:"#3ba764",pY:"#f5b400",pR:"#dc2626",sj:1,sn:1,st:1,sp:1,sov:-10,floor:"auto",line:"white",lw:1,planks:true,gloss:1,apron:"team",logo:true,tname:true,paint:false,role:true,cap:true,shadow:true,sq:false,noanim:false,decor:true,th:"classico",cb:"#1e3a8a",ca:"#e4163a",cg:"#f5b400",hs:true,ht:false,np:false,pvNight:false,pvTeam:"",pvHide:false,pvSz:"s",pj:"jersey",pjp:{},tm:{},bxS:"",bxC:"#e8631a",bxB:false,bxBc:"#e8631a",bxG:"",bxR:"",bxN:"",bxT:{},gdc:false,ntp:"bar"};
let DLS={...DLS_DEF};
let effSq=null,effSqPick=false;
let esqMese=null,esqAdv=false,esqMet="pdk";
const ESP={da:null,a:null,sz:"2026/27"};
let esqRole="GFC",esqFOpen=false;
const espPad=v=>String(v).padStart(2,"0");
function espMonth(sz,m){const y0=+sz.slice(0,4),y=m>=8?y0:y0+1,last=new Date(Date.UTC(y,m,0)).getUTCDate(),mx=perOggi();let da=`${y}-${espPad(m)}-01`,a=`${y}-${espPad(m)}-${espPad(last)}`;if(m===+mx.slice(5,7)&&a>mx)a=mx;if(da<PER_MIN)da=PER_MIN;return{da,a}}
function potRng(sd){let x=0;for(const c of String(sd))x=(x*31+c.charCodeAt(0))>>>0;x=x||1;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function potSim(o){const N=o.names.filter(n=>o.H[n]&&o.H[n].length),NS=o.NS||160,rnd=potRng(o.seed||"p");
  const C={};N.forEach(n=>{const L=o.H[n],tw=L.reduce((a,x)=>a+x[1],0);let c=0;C[n]=L.map(x=>(c+=x[1]/tw,[x[0],c]))});
  const pick=n=>{const r=rnd(),L=C[n];for(const x of L)if(r<=x[1])return x[0];return L[L.length-1][0]};
  let s=0;for(let i=0;i<NS;i++){const A={},G=o.GD[Math.floor(rnd()*o.GD.length)]||1;N.forEach(n=>{const av=o.AV[n]??1;if(av<=0)return;let b=null;for(let j=0;j<G;j++){if(rnd()>av)continue;const v=pick(n);if(b==null||v>b)b=v}if(b!=null)A[n]={s:b,g:1,b}});s+=o.score(A)}
  return s/NS}
function potStoria(cur,ref){const wc=!ref.length?1:Math.min(.6,cur.length/10),L=[],c=cur.slice(-20),den=c.reduce((a,_,j)=>a+Math.pow(.93,j),0);
  c.forEach((v,i)=>L.push([v,wc*Math.pow(.93,c.length-1-i)/den]));if(wc<1){const r=ref.slice(-40);r.forEach(v=>L.push([v,(1-wc)/r.length]))}return L}
function potGD(turni,nbas){const GD=[];turni.forEach(([s,e])=>{const len=Math.round((Date.parse(e)-Date.parse(s))/864e5)+1;nbas.forEach(nba=>{let g=0;for(let i=0;i<len;i++){const d=new Date(Date.parse(s)+i*864e5).toISOString().slice(0,10);if(((typeof TV!=="undefined"&&TV.days[d])||[]).some(x=>x[0]===nba||x[1]===nba))g++}GD.push(g)})});const f=GD.filter(g=>g>0);return f.length?f:[2]}
const POT_TD={};
function potTeamDates(nba){const key=nba+"|"+((typeof TV!=="undefined"&&TV.upd)||"");if(POT_TD[key])return POT_TD[key];const L=[];Object.keys((typeof TV!=="undefined"&&TV.days)||{}).sort().forEach(d=>{if((TV.days[d]||[]).some(x=>(x[0]===nba||x[1]===nba)&&x[5]==="F"))L.push(d)});return POT_TD[key]=L}
function potAv(nba,giocate){const td=potTeamDates(nba).slice(-15);if(td.length<4)return 1;const got=td.filter(d=>giocate.has(d)||giocate.has(new Date(Date.parse(d)-864e5).toISOString().slice(0,10))||giocate.has(new Date(Date.parse(d)+864e5).toISOString().slice(0,10))).length;return Math.max(.3,Math.min(1,got/td.length))}
const POT_INJ={out:0,dubbio:.45,quest:.65,dtd:.8,prob:.92};
function sqRiga(o){const f=v=>Math.round(v).toLocaleString("it-IT"),P=o.pot;
  return`<div class="sqpk sqpk2" ${o.attr} role="button" tabindex="0"><span class="sqpkw" style="--tc:${o.bg}">${o.badge}</span><span class="sqpkn"><b>${o.nick}</b><small>${o.city}</small></span>
   <span class="sqpkx"><span class="sqpkv${o.sort==="v"?" on":""}"><small>${o.rv}° · valore</small><b>${f(o.val)}</b></span><span class="sqpkv sqpkp${o.sort==="p"?" on":""}"><small>${o.rp}° · potenza</small><b>${P?f(P.oggi):"—"}</b><em>${P?`piena <span class="sqpi">${f(P.piena)}</span>`:""}</em></span></span><i>›</i></div>`}
const __vnzC=new Map();
const vnz=s=>{let v=__vnzC.get(s);if(v!==undefined)return v;v=s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/ş/g,"s").replace(/[.'’]/g,"").replace(/\s+(jr|sr|ii|iii|iv)$/,"").replace(/\s+/g," ").trim();if(__vnzC.size>30000)__vnzC.clear();__vnzC.set(s,v);return v};
const VALMAP=(()=>{const m={};Object.entries(VALORI).forEach(([n,a])=>m[vnz(n)]=a);return m})();
const INJ_STORIA={"Jalen Williams":"25/10","Chet Holmgren":"30/10"};
function eta(n){const d=NASCITA[n];if(!d)return 25;const b=new Date(d+"T00:00:00Z"),t=new Date();let a=t.getUTCFullYear()-b.getUTCFullYear();if(t.getUTCMonth()<b.getUTCMonth()||(t.getUTCMonth()===b.getUTCMonth()&&t.getUTCDate()<b.getUTCDate()))a--;return a}
const RTR=n=>{const r=ruoloDi(n);return`<i class="rtr ${r}" title="${{G:"Guardia",F:"Ala",C:"Centro"}[r]}"></i>`};
const RUOLO_MAP={PG:"G",SG:"G",G:"G",SF:"F",PF:"F",F:"F",C:"C"};
function ruoloDi(n){for(const a of Object.values(ROSTER)){const p=a.find(x=>x[0]===n);if(p)return p[2]}const v=VALMAP[vnz(n)];if(v)return RUOLO_MAP[v[0]]||"F";
  try{const x=FA.find(r=>r[0]===n);if(x&&RUOLO_MAP[x[2]])return RUOLO_MAP[x[2]]}catch(e){}return"F"}
function valEta(n,t){const d=NASCITA[n];if(!d)return 25;return(t-Date.parse(d+"T00:00:00Z"))/(365.25*864e5)}
const valRound=v=>v>=1000?Math.round(v/10)*10:Math.max(5,Math.round(v/5)*5);
function rkForma(G,p,wc){if(!G||G.length<5||p==null)return p;const c=G.reduce((a,x)=>a+x[1],0)/G.length,l5=G.slice(-5).reduce((a,x)=>a+x[1],0)/5;return p+wc*.4*(l5-c)}
const vtPts=v=>Math.pow(Math.max(0,v)/1000,VAL_EXP)*1000;
let faMinM=0/* (1139) minutaggio minimo: contano solo le partite con almeno N minuti */,faEta=0/* (1612) filtro età: 0 = tutte, N = sotto N anni */,FA_RK26=null,faSz="26/27",faRole="GFC",faGL=false,faFA=false,faSq=false,faRk=false,faNba="",faDt="",faOpen=false,faP=null,faFrom="fa";
const FBX_T={PT:25,RB:7,AS:7,ST:3,BL:3,"3P":3};
const bxTh=()=>({...FBX_T,TO:3,MINg:30,MINr:25,TOg:1,FGr:42,FGg:50,...(typeof DLS!=="undefined"&&DLS.bxT||{})});
let gFrom="roster";
const perOggi=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const PER_MIN="2024-10-22";
function perSzRange(sz){const R={"2024/25":["2024-10-22","2025-04-13"],"2025/26":["2025-10-21","2026-04-12"],"2026/27":["2026-10-20",perOggi()]}[sz]||["2026-10-20",perOggi()];return[R[0],R[1]>perOggi()?perOggi():R[1]]}
let TRN={ruoli:"GFC",sz:"2026/27",sz2:"2026/27",mese:"",mese2:"",met:"pdk",dir:"up",soglia:"10",minp:"3",team:"",grp:"",on:null,from:null};
function snBoxR(r){const miss=(r[13]-r[12])+(r[17]-r[16]),att=(+r[13]||0)+(+r[17]||0),pp=+r[10]||0,v={PT:+r[3]||0,RB:+r[6]||0,AS:+r[7]||0,ST:+r[8]||0,BL:+r[9]||0},dd=Object.values(v).filter(z=>z>=10).length>=2,
  gr=bxTh(),c=(l,x)=>(dd&&x>=10?" gb":"")+(x>=gr[l]?" gv":""),cell=(l,x,cl)=>`<span class="${cl.trim()}"><b>${x}</b><small>${l}</small></span>`;
  return`<div class="bxs">${["PT","RB","AS","ST","BL"].map(l=>cell(l,v[l],c(l,v[l]))).join("")}${cell("3P",+r[14]||0,(+r[14]||0)>=gr["3P"]?"gv":"")}${cell("TO",pp,pp>=gr.TO?"gr2":pp<=gr.TOg?"gv":"")}${cell("TIRI SBAGL.","-"+miss,(+r[13]||0)<5?"":(+r[12]||0)/(+r[13])<gr.FGr/100?"gr2":(+r[12]||0)/(+r[13])>gr.FGg/100?"gv":"")}</div><em class="bxt">${r[12]}/${r[13]} tiri · ${r[14]}/${r[15]} da 3 · ${r[16]}/${r[17]} tl${r[1]?" · titolare +1":""}</em>`}
const INJ={},INJ_RIENTRI=[];
const injOut=n=>!!(INJ[n]&&INJ[n].stato==="out");
function injRit(n){const i=INJ[n];if(!i||i.stato!=="out")return null;
  const iso=(d,m)=>`${m>=8?2026:2027}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`,add=(s,k)=>{const d=new Date(s+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+k);return d.toISOString().slice(0,10)};
  const ag=(INFORTUNI.agg.match(/(\d{2})\/(\d{2})/)||[]),bol=ag[1]?iso(+ag[1],+ag[2]):null,st=INJ_STORIA[n]?(()=>{const q=INJ_STORIA[n].split("/").map(Number);return iso(q[0],q[1])})():null,ref=st||bol;
  const tx=String(i.rientro||""),T=tx.toLowerCase(),tipo=String(i.tipo||"").toLowerCase();
  const dates=[...tx.matchAll(/(\d{1,2})\/(\d{1,2})/g)].map(m=>iso(+m[1],+m[2]));
  const sing=/\b(out|fuori|assente|assenza|riposo)\b[^.]*\b(il|stasera|stanotte|questa notte)\b|tenuto fuori|\bstasera\b|\bstanotte\b/.test(T)||/^riposo/.test(tipo);
  const expl=/rientr|stimat|esp[nn]:|fino al|tornerà|rivalutazion/.test(T);
  if(dates.length&&expl&&!/^out il |tenuto fuori il /.test(T)){const d=dates[dates.length-1];return{da:d,tipo:"data",sicuro:true}}
  if(sing){const d=dates.length?dates[0]:(bol||null);return d?{da:add(d,1),tipo:"singola",sicuro:true}:{da:null,tipo:"ignoto",sicuro:false}}
  if(dates.length&&!expl)return{da:add(dates[0],1),tipo:"singola",sicuro:false};
  const w=T.match(/(\d+)(?:\s*[-–]\s*(\d+))?\s*(settiman|mes|giorn)/);
  if(w&&ref){const a=+w[1],b=w[2]?+w[2]:a,u=w[3]==="settiman"?7:w[3]==="mes"?30:1;return{da:add(ref,Math.round((a+b)/2*u)),tipo:"durata",sicuro:false}}
  const g=T.match(/(?:prime|primi)\s+(\d+)(?:\s*[-–]\s*(\d+))?\s+partit/);
  if(g){const N=+(g[2]||g[1]),nba=((Object.values(ROSTER).flat().find(x=>x[0]===n))||[])[3],ds=Object.keys(TV.days||{}).sort();let c=0,dd=null;
    for(const d of ds){if((TV.days[d]||[]).some(x=>x[0]===nba||x[1]===nba)){c++;if(c===N){dd=d;break}}}
    if(dd)return{da:add(dd,1),tipo:"partite",sicuro:false}}
  return{da:null,tipo:"ignoto",sicuro:false}}
const pdkLvl=v=>v==null?"na":v>=40?"v":v>=30?"g":v>=20?"y":"r";
const pdkB=(v,txt)=>v==null||isNaN(v)?'<span class="dash">—</span>':`<span style="color:#fff!important;-webkit-text-fill-color:#fff!important" class="pdkx ${pdkLvl(+v)}">${txt??pdkF(+v)}</span>`;
const pdkF=v=>v.toLocaleString("it-IT",{minimumFractionDigits:1,maximumFractionDigits:1});
function shRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const SH_F=(w,s,it)=>`${it?"italic ":""}${w} ${s}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`,SH_B=(w,s)=>`${w} ${s}px Barlow,Arial,sans-serif`;
let CNT=false;
const drSur=n=>{if(/^Victor Wembanyama$/i.test(n))return"Wemby";if(/^Giannis Antetokounmpo$/i.test(n))return"Giannis";/* (1113) nome corto in campo */const p=n.replace(/\s+(Jr\.?|II|III|IV)$/i,"").split(" ");return p.length>1?p.slice(1).join(" "):p[0]};
const SEG={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg","-":"g"," ":""};
const SEGP={a:"M2.4 1H9.6L8.4 2.6H3.6Z",b:"M10.6 1.8L9 3.4V8.8L10.6 9.6Z",c:"M10.6 10.4L9 11.2V16.6L10.6 18.2Z",d:"M2.4 19H9.6L8.4 17.4H3.6Z",e:"M1.4 10.4L3 11.2V16.6L1.4 18.2Z",f:"M1.4 1.8L3 3.4V8.8L1.4 9.6Z",g:"M2.4 10L3.5 9.2H8.5L9.6 10L8.5 10.8H3.5Z"};
const segD=ch=>`<svg class="sg" viewBox="0 0 12 20" aria-hidden="true">${Object.entries(SEGP).map(([k,d])=>`<path d="${d}"${(SEG[ch]||"").includes(k)?' class="on"':""}/>`).join("")}</svg>`;
function shSend(cv,fn,txt,btn){cv.toBlob(bl=>{const file=new File([bl],fn,{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file],text:txt}).catch(()=>{});
  else{const a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download=fn;document.body.appendChild(a);a.click();a.remove();if(btn)btn.classList.add("done")}},"image/png")}
const DR_TH=["Galassia","App","Neon","Parquet","Carta","Tabellone","App colori","Tabellone colori"],DR_THS=[0,1,3,5,6,7],DR_BASE_TH=[0,1,2,3,4,5,1,5],drTfH=h=>{const n=parseInt(h.slice(1),16),l=(0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))/255;return l>.62?"#111":"#fff"},drTf=t=>drTfH(TEAMS[t].bg),/* G-Dreamers: stile predefinito = "App colori" (6) di giorno, Galassia verde (0) con la modalità notte; la scelta col tasto 🎨 vale per entrambe le sezioni */drThG=()=>typeof CNT!=="undefined"&&CNT?0:DR._th!=null?DR._th:6,drThemeNext=(g)=>{const c=g?drThG():DR.th;DR.th=DR_THS[(DR_THS.indexOf(c)+1)%DR_THS.length];try{localStorage.setItem("dl_drth",DR.th)}catch(e){}};
const DU_SOLO=/\s(Wembanyama|Antetokounmpo)$/i;
function duNm(n){const m=DU_SOLO.exec(n);return m?m[1]:n.replace(/^(\S)\S*\s+(.+)$/,"$1.\u00a0$2")}
const TVD=()=>typeof TV!=="undefined"?TV:{teams:{},rec:{},days:{},box:{}};
const TV_GG=["Domenica","Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato"],TV_G3=["Dom","Lun","Mar","Mer","Gio","Ven","Sab"],TV_MM=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
const tvDt=s=>new Date(s+"T12:00:00Z");
const NBA_LG_OK=new Set();
function tvLogo(c,cls=""){const t=TVD().teams[c]||[c,0,"#333"];return`<span class="tvlw ${cls}${t[1]&&NBA_LG_OK.has(String(t[1]))?" ok":""}" style="background:${t[2]}"><em>${c}</em>${t[1]?`<img src="loghi/nba/${t[1]}.svg" alt="" data-id="${t[1]}" onload="nbaLgOk(this)" onerror="nbaLgFb(this)">`:""}</span>`}
const WIDE_MQ="(min-width:1000px), (min-width:640px) and (orientation:landscape)";
const wideOK=()=>{try{return matchMedia(WIDE_MQ).matches}catch(e){return false}};
function tvDual(html,make,cur,other,labA,labB){try{if(!wideOK()||!html)return html;const h2=make(other);const pick=h=>{const i=h.indexOf('<div class="tbl-wrap');if(i<0)return null;const j=h.indexOf('</table></div>',i);return j<0?null:[i,j+14]};
  const p1=pick(html),p2=pick(h2||"");if(!p1||!p2)return html;const t1=html.slice(p1[0],p1[1]),t2=h2.slice(p2[0],p2[1]);
  const L=cur==="a"||cur===undefined?[[labA,t1],[labB,t2]]:[[labA,t2],[labB,t1]];
  return html.slice(0,p1[0])+`<div class="tvdual">${L.map(([lab,t])=>`<div class="tvdcol"><div class="tvdh">${lab}</div>${t}</div>`).join("")}</div>`+html.slice(p1[1])}catch(e){return html}}
const __tvNmC=new Map();
const tvNm=n=>{const k=String(n||"");let v=__tvNmC.get(k);if(v===undefined){v=k.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[.'’]/g,"").replace(/\s+(jr|sr|ii|iii|iv)$/,"").replace(/[^a-z0-9]+/g," ").trim();if(__tvNmC.size>20000)__tvNmC.clear();__tvNmC.set(k,v)}return v};
function tvShort(n){const p=String(n||"").trim().split(/\s+/);if(p.length<2)return n;return p[0].charAt(0)+". "+p.slice(1).join(" ")}
const TVL={st:{},on:false,err:false,t:null,last:""};
const tvMin=s=>{const m=/PT(\d+)M([\d.]+)S/.exec(s||"");if(!m)return"0:00";const ss=Math.floor(+m[2]);return`${+m[1]}:${String(ss).padStart(2,"0")}`};
function tvPdk(s,starter,win){let v=s.points+s.reboundsDefensive+1.25*s.reboundsOffensive+1.5*(s.assists+s.steals+s.blocks)-1.5*s.turnovers-.5*(s.blocksReceived||0)-(s.fieldGoalsAttempted-s.fieldGoalsMade)-(s.freeThrowsAttempted-s.freeThrowsMade)+(starter?1:0);
  const t=s.threePointersMade;v+=t>=5?5:t>=3?t:0;const c=[s.points,s.reboundsTotal,s.assists,s.steals,s.blocks].filter(x=>x>=10).length;v+=c>=4?50:c===3?10:c===2?5:0;if(win)v+=.05*Math.abs(v);return Math.round(v*100)/100}
function tvLiveSide(tm,win){return(tm.players||[]).filter(p=>p.played==="1").map(p=>{const s=p.statistics,st=p.starter==="1";
  return[p.name,st?1:0,tvMin(s.minutes),s.points,s.reboundsOffensive,s.reboundsDefensive,s.reboundsTotal,s.assists,s.steals,s.blocks,s.turnovers,s.foulsPersonal,s.fieldGoalsMade,s.fieldGoalsAttempted,s.threePointersMade,s.threePointersAttempted,s.freeThrowsMade,s.freeThrowsAttempted,Math.round(s.plusMinusPoints),tvPdk(s,st,win),p.position||""]}).sort((x,y)=>y[1]-x[1])}
async function tvBoxes(d){if(typeof TV==="undefined"||!d||!TV.days[d])return false;let ch=false;
  for(const G of TV.days[d]){if(G[5]!=="F")continue;const key=G[7]||d+"_"+G[0]+G[1],id=TVL.gid[key];if(TV.box[key]||!id||TVL.bx[key])continue;TVL.bx[key]=1;
    try{const b=await fetch(`https://cdn.nba.com/static/json/liveData/boxscore/boxscore_${id}.json`,{cache:"no-store"});if(!b.ok)continue;const B=(await b.json()).game,aw=B.awayTeam.score>B.homeTeam.score;
      TV.box[key]={a:tvLiveSide(B.awayTeam,aw),h:tvLiveSide(B.homeTeam,!aw),live:1,fin:1};G[7]=key;ch=true}catch(e){}}
  return ch}
let CMR={pa:null,pb:null,met:"pdk",q:"",slot:null,from:null};