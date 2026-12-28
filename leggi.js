/* PADDOCK · lettura delle foto direttamente sul telefono (Tesseract, gratuito e incluso nell'app: le foto non escono dal telefono) */
let FW=null;
const nrm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function lev(a,b){const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const caricaScript=u=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no(new Error("Non riesco a caricare il lettore: serve internet la prima volta."));document.head.appendChild(s)});
async function lettore(prog){if(FW)return FW;if(!window.Tesseract)await caricaScript("lettura/tesseract.min.js");const b=new URL("lettura/",location.href).href;
  const w=await Tesseract.createWorker("eng",1,{workerPath:b+"worker.min.js",corePath:b+"tesseract-core-simd-lstm.wasm.js",langPath:b.replace(/\/$/,""),workerBlobURL:false,logger:m=>prog&&prog(m)});
  await w.setParameters({tessedit_pageseg_mode:"6"});return FW=w}
/* testo chiaro su fondo scuro -> nero su bianco (canale più luminoso, così si legge anche il viola del giro veloce) */
async function prepara(file,W=2600){const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();const H_=Math.round(W*im.naturalHeight/im.naturalWidth);if(H_>4200)throw new Error("Foto troppo alta: mandala in orizzontale.");const c=document.createElement("canvas");c.width=W;c.height=H_;const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(im,0,0,W,H_);const d=x.getImageData(0,0,W,H_),p=d.data;for(let i=0;i<p.length;i+=4){const v=255-Math.max(p[i],p[i+1],p[i+2]);p[i]=p[i+1]=p[i+2]=v}x.putImageData(d,0,0);return c}finally{URL.revokeObjectURL(u)}}
/* "118,782" / "1:18,782" / "11118,782" -> millisecondi */
function tempo(s){let c=String(s).replace(/\D/g,"");if(c.length<4)return null;const ms=+c.slice(-3),sec=+c.slice(-5,-3);let m=c.slice(0,-5);if(sec>59)return null;return{ms,sec,m}}
const giroMs=s=>{const t=tempo(s);if(!t)return null;let m=t.m;if(m.length>1)m=m[0];return(+m||0)*6e4+t.sec*1e3+t.ms};
const totMs=s=>{const t=tempo(s);if(!t)return null;let m=t.m;if(m.length>2)m=m.slice(0,2);return(+m||0)*6e4+t.sec*1e3+t.ms};
function interpreta(testo,TAG){const righe=testo.split("\n").map(s=>s.trim()).filter(Boolean),tutto=nrm(testo);
  /* circuito e tipo di sessione dal titolo */
  const it=righe.findIndex(r=>/gr?and\s*pr|prix/i.test(r)),tit=nrm(it>=0?righe[it]:righe.slice(0,8).join(" "));let c=null;for(const x of CIR)if(x[5].split("|").some(k=>tit.includes(k)))c=x[0];
  if(!c)for(const x of CIR)for(const k of x[5].split("|"))if(k.length>4&&!k.includes(" ")&&tit.split(/[^a-z]+/).some(w=>w.length>3&&lev(w,k)<=1))c=c||x[0];
  const grig=/gomma|stato/.test(tutto)&&!/migliore/.test(tutto),quali=/qualific|shootout|q1|q2|q3/.test(tit),tipo=grig?"griglia":quali?"quali":/sprint/.test(tit)?"sprint":"gara";
  const nomi=Object.entries(PIL).map(([k,v])=>[k,nrm(v[1])]).concat([["P1",nrm(TAG[0])],["P2",nrm(TAG[1])]]);
  const TK=[["fer","ferrari"],["mcl","mclaren"],["mer","mercedes"],["rbu","visa"],["rbu","bulls"],["rbr","oracle"],["wil","williams"],["wil","atlassian"],["amr","aston"],["amr","aramco"],["alp","alpine"],["haa","haas"],["aud","audi"],["aud","revolut"],["cad","cadillac"]];
  const out=[];let tot=null;
  for(const r of righe){const w=r.split(/\s+/);let team=null,ti=-1;w.forEach((x,i)=>{const n=nrm(x).replace(/[^a-z]/g,"");if(n.length<3)return;for(const[t,k]of TK)if(n===k||(n.startsWith(k)&&k.length>3)||(k.length>5&&lev(n,k)<=1)){if(!team)team=t;ti=i}});
    let d=null,best=9;const fin=ti>=0?ti+1:w.length;w.slice(0,fin).forEach(x=>{const n=nrm(x).replace(/[^a-z0-9]/g,"");if(n.length<3)return;for(const[k,s]of nomi){let q=lev(n,s);if(n.length>s.length&&n.endsWith(s))q=0;const lim=k[0]==="P"&&k.length===2?.43:.3;if(q/s.length<=lim&&q/s.length<best){best=q/s.length;d=k}}});
    if(!team||(!d&&!/\d/.test(r)))continue;if(!d&&team&&w.length<4)continue;
    /* quello che c'è dopo il nome della squadra */
    let po=w.slice(0,3).map(x=>/^\D?\d{1,2}$/.test(x)?+x.replace(/\D/g,""):null).find(x=>x!=null&&x>0&&x<=22)||null;
    let coda=w.slice(ti+1).filter(x=>!/^(f[1il]|team|hp|racing|bulls|formula|1®?|corsa|~+|®)$/i.test(x)||/^1$/.test(x)).join(" ");
    if(/formula\s*1/i.test(r))coda=coda.replace(/^\s*1®?\s*/,"");coda=coda.replace(/^(?:\s*(?:f[1il]?\s*)?team\b)/i,"").replace(/teafl/i,"");
    const riga={d,team,po,pos:null,gr:null,st:null,best:null,gap:null,giri:0,rit:/\b(rit|dnf|ritirat\w*|sq|squal\w*|np)\b/i.test(coda)?1:0};
    const mg=coda.match(/\+?\s*(\d+|[li|])\s*gir[oi]/i);if(mg){riga.giri=+mg[1]||1;coda=coda.replace(mg[0]," ")}
    coda=coda.replace(/\+\s?a(?=\d)/gi,"+4");
    const tempi=[...coda.matchAll(/(\+)?\s?(\d[\d:.,]*[.,:]\d{3}|\d{6,8}|(?<=\+\s?)\d{4,5})\b/g)];
    const lib=tempi.length?coda.slice(0,tempi[0].index):coda,int=[...lib.matchAll(/\b(\d{1,2}|[oO]|\(o\)|S)\b/g)].map(m=>/o/i.test(m[1])?0:m[1]==="S"?5:+m[1]);
    if(tipo!=="quali"){riga.gr=int[0]>0&&int[0]<=22?int[0]:null;riga.st=int[1]!=null&&int[1]<8?int[1]:null}
    tempi.forEach((m,i)=>{if(m[1]){const g=tempo(m[2]);if(g){let mm=g.m;if(mm.length>1)mm=mm[0];riga.gap=(+mm||0)*6e4+g.sec*1e3+g.ms}}else{const b=giroMs(m[2]);if(riga.best==null&&i===0)riga.best=b;else if(riga.gap==null){const t=totMs(m[2]);if(t>6e5){tot=t;riga.gap=0}else riga.gap=t}}});
    if(tipo==="griglia"){riga.st=null;riga.best=riga.gap=null}
    out.push(riga)}
  /* la posizione è l'ordine delle righe: il numero di partenza lo decide la maggioranza dei numeri letti */
  const voti={};out.forEach((r,i)=>{if(r.po){const o=r.po-i;if(o>0)voti[o]=(voti[o]||0)+1}});const off=+(Object.entries(voti).sort((a,b)=>b[1]-a[1])[0]||[1])[0];
  out.forEach((r,i)=>{r.pos=off+i;if(tipo==="griglia"){r.gr=r.pos;r.pos=null}delete r.po});
  /* i distacchi devono crescere: se uno non torna lo lascio vuoto da controllare */
  let pg=0;out.forEach(r=>{if(r.gap==null)return;if(r.gap<pg)r.gap=null;else pg=r.gap});
  const visti=new Set();out.forEach(r=>{if(r.d&&visti.has(r.d))r.d=null;if(r.d)visti.add(r.d)});
  return{c,tipo,tot,r:out}}
/* ogni foto si legge due volte a grandezze diverse: dove le letture non coincidono il campo viene segnato da controllare */
function confronta(A,B){if(!B.r.length)return A;if(!A.r.length)return B;A.c=A.c||B.c;A.tot=A.tot||B.tot;if(A.tipo!==B.tipo)return A;const giu=A.tipo==="griglia"?"gr":"pos";
  B.r.forEach(b=>{if(!b.d)return;let a=A.r.find(x=>x.d===b.d);if(!a){a=A.r.find(x=>!x.d&&x[giu]===b[giu]);if(a){a.d=b.d;a.dub=["d"]}else if(!A.r.some(x=>x[giu]===b[giu])){b.dub=["d"];A.r.push(b)}return}
    for(const k of["pos","gr","st","best","gap"]){if(a[k]==null&&b[k]!=null&&!(k==="gap"&&a.giri))a[k]=b[k],(a.dub=a.dub||[]).push(k);else if(b[k]!=null&&a[k]!=null&&a[k]!==b[k])(a.dub=a.dub||[]).push(k)}if(!a.giri&&b.giri&&a.gap==null)a.giri=b.giri});
  A.r.sort((x,y)=>(x[giu]??99)-(y[giu]??99));return A}
async function leggiFoto(files,TAG,prog){const w=await lettore(prog),R=[];for(let i=0;i<files.length;i++){const una=async W=>{prog&&prog({status:"foto",i,n:files.length});const c=await prepara(files[i],W);const{data}=await w.recognize(c);return interpreta(data.text,TAG)};
    const a=await una(2600),b=await una(2150),B=Object.fromEntries(b.r.filter(x=>x.d).map(x=>[x.d,{...x}])),o=confronta(a,b);
    /* spareggio: se due letture su tre danno lo stesso valore vince quello e il campo non è più incerto */
    if(o.r.some(x=>x.dub)){for(const W of[3000,1900]){if(!o.r.some(x=>x.dub&&x.dub.length))break;const c=await una(W);o.r.forEach(x=>{const y=c.r.find(q=>q.d===x.d),z=B[x.d];if(!x.dub||!y)return;x.dub=x.dub.filter(k=>{if(k==="d")return false;if(y[k]==null)return true;if(y[k]===x[k])return false;if(z&&y[k]===z[k]){x[k]=y[k];return false}return true})})}}
    R.push(o)}return R}
