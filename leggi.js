/* PADDOCK · lettura delle foto direttamente sul telefono (Tesseract, gratuito e incluso nell'app: le foto non escono dal telefono) */
let FW=null;
const nrm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function lev(a,b){const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const forme=s=>nrm(s).replace(/\?/g,"7").replace(/[0cq]/g,"o").replace(/2/g,"z").replace(/[1i|!\]]/g,"l").replace(/5/g,"s").replace(/[^a-z0-9]/g,"");
/* quante lettere cambiano per trovare b in un punto qualsiasi di a */
function dentro_(a,b){let p=Array.from({length:b.length+1},(_,i)=>i),m=b.length;for(const x of a){const c=[0];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(x===b[j-1]?0:1));p=c;m=Math.min(m,p[b.length])}return m}
const caricaScript=u=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no(new Error("Non riesco a caricare il lettore: serve internet la prima volta."));document.head.appendChild(s)});
async function lettore(prog){if(FW)return FW;if(!window.Tesseract)await caricaScript("lettura/tesseract.min.js");const b=new URL("lettura/",location.href).href;
  const w=await Tesseract.createWorker("eng",1,{workerPath:b+"worker.min.js",corePath:b+"tesseract-core-simd-lstm.wasm.js",langPath:b.replace(/\/$/,""),workerBlobURL:false,logger:m=>prog&&prog(m)});
  await w.setParameters({tessedit_pageseg_mode:"6"});return FW=w}
/* testo chiaro su fondo scuro -> nero su bianco (canale più luminoso, così si legge anche il viola del giro veloce) */
const negativo=c=>{const x=c.getContext("2d",{willReadFrequently:true}),d=x.getImageData(0,0,c.width,c.height),p=d.data;let a=255,b=0;const h=new Uint32Array(256);for(let i=0;i<p.length;i+=4){const v=255-Math.max(p[i],p[i+1],p[i+2]);p[i]=v;h[v]++}
  /* contrasto pieno anche con foto scure o slavate */
  const n=p.length/4;let q=0;for(let v=0;v<256;v++){q+=h[v];if(q>n*.004){a=v;break}}q=0;for(let v=255;v>=0;v--){q+=h[v];if(q>n*.05){b=v;break}}const k=b-a>25?255/(b-a):1,z=b-a>25?a:0;
  for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=Math.max(0,Math.min(255,(p[i]-z)*k));x.putImageData(d,0,0);return c};
const tela=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";return c};
async function apri(file){const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();return im}finally{URL.revokeObjectURL(u)}}
function prepara(im,W){const h=Math.round(W*im.naturalHeight/im.naturalWidth);if(h>4200)throw new Error("Foto troppo alta: mandala in orizzontale.");const c=tela(W,h);c.getContext("2d",{willReadFrequently:true}).drawImage(im,0,0,W,h);return negativo(c)}
/* "118,782" / "1:18,782" / "11118,782" -> millisecondi */
function tempo(s){let c=String(s).replace(/\D/g,"");if(c.length<4)return null;const ms=+c.slice(-3),sec=+c.slice(-5,-3);let m=c.slice(0,-5);if(sec>59)return null;return{ms,sec,m}}
const giroMs=s=>{const t=tempo(s);if(!t)return null;let m=t.m;if(m.length>1)m=m[0];return(+m||0)*6e4+t.sec*1e3+t.ms};
const totMs=s=>{const t=tempo(s);if(!t)return null;let m=t.m;if(m.length>2)m=m.slice(0,2);return(+m||0)*6e4+t.sec*1e3+t.ms};
/* titolo: circuito e tipo di sessione */
function titolo(righe){const tutto=nrm(righe.join("\n"));
  /* circuito e tipo di sessione dal titolo */
  const it=righe.findIndex(r=>/gr?and\s*pr|prix/i.test(r)),tit=nrm(it>=0?righe[it]:righe.slice(0,8).join(" "));let c=null;for(const x of CIR)if(x[5].split("|").some(k=>tit.includes(k)))c=x[0];
  if(!c)for(const x of CIR)for(const k of x[5].split("|"))if(k.length>4&&!k.includes(" ")&&tit.split(/[^a-z]+/).some(w=>w.length>3&&lev(w,k)<=1))c=c||x[0];
  const grig=/gomma|stato/.test(tutto)&&!/migliore/.test(tutto),quali=/qualific|shootout|q1|q2|q3/.test(tit),tipo=grig?"griglia":quali?"quali":/sprint/.test(tit)?"sprint":"gara";
  return{c,tipo}}
/* una riga della tabella -> dati (null se non è una riga della tabella) */
function leggiRiga(r,tipo,TAG){
  const nomi=Object.entries(PIL).map(([k,v])=>[k,nrm(v[1])]).concat([["P1",nrm(TAG[0])],["P2",nrm(TAG[1])]]);
  const TK=[["fer","ferrari"],["mcl","mclaren"],["mer","mercedes"],["rbu","visa"],["rbu","bulls"],["rbr","oracle"],["wil","williams"],["wil","atlassian"],["amr","aston"],["amr","aramco"],["alp","alpine"],["haa","haas"],["aud","audi"],["aud","revolut"],["cad","cadillac"]];
  const w=r.split(/\s+/);let team=null,ti=-1;w.forEach((x,i)=>{const n=nrm(x).replace(/[^a-z]/g,"");if(n.length<3)return;for(const[t,k]of TK)if(n===k||(n.startsWith(k)&&k.length>3)||(k.length>5&&lev(n,k)<=1)){if(!team)team=t;ti=i}});
    let d=null,best=9;const fin=ti>=0?ti+1:w.length;w.slice(0,fin).forEach(x=>{const n=nrm(x).replace(/[^a-z0-9]/g,"");if(n.length<3)return;for(const[k,s]of nomi){let q=lev(n,s);if(n.length>s.length&&n.endsWith(s))q=0;const lim=k[0]==="P"&&k.length===2?.43:.3;if(q/s.length<=lim&&q/s.length<best){best=q/s.length;d=k}}});
    if(!team||(!d&&(!/\d/.test(r)||w.length<4)))return null;
    /* i vostri nomi hanno numeri dentro: confronto le forme (z=2, ?=7, 0=o) e ignoro i segni attaccati davanti */
    if(!d||best>.2){const g=forme(w.slice(0,fin).join(""));for(const[k,s]of[["P1",TAG[0]],["P2",TAG[1]]]){const f=forme(s);if(f.length<5)continue;const q=dentro_(g,f)/f.length;if(q<=.3&&q<best){best=q;d=k}}}
    /* quello che c'è dopo il nome della squadra */
    let po=w.slice(0,3).map(x=>/^\D?\d{1,2}$/.test(x)?+x.replace(/\D/g,""):null).find(x=>x!=null&&x>0&&x<=22)||null;
    let coda=w.slice(ti+1).filter(x=>!/^(f[1il]|team|hp|racing|bulls|formula|1®?|corsa|~+|®)$/i.test(x)||/^1$/.test(x)).join(" ");
    if(/formula\s*1/i.test(r))coda=coda.replace(/^\s*1®?\s*/,"");coda=coda.replace(/^(?:\s*(?:f[1il]?\s*)?team\b)/i,"").replace(/teafl/i,"");
    const riga={d,team,po,tot:null,gr:null,st:null,best:null,gap:null,giri:0,rit:/\b(rit|dnf|ritirat\w*|sq|squal\w*|np)\b/i.test(coda)?1:0};
    const mg=coda.match(/\+?\s*(\d+|[li|])\s*gir[oi]/i);if(mg){riga.giri=+mg[1]||1;coda=coda.replace(mg[0]," ")}
    coda=coda.replace(/\+\s?a(?=\d)/gi,"+4");
    const tempi=[...coda.matchAll(/(\+)?\s?(\d[\d:.,]*[.,:]\d{3}|\d{6,8}|(?<=\+\s?)\d{4,5})\b/g)];
    const lib=tempi.length?coda.slice(0,tempi[0].index):coda,int=[...lib.matchAll(/\b(\d{1,2}|[oO]|\(o\)|S)\b/g)].map(m=>/o/i.test(m[1])?0:m[1]==="S"?5:+m[1]);
    if(tipo!=="quali"){riga.gr=int[0]>0&&int[0]<=22?int[0]:null;riga.st=int[1]!=null&&int[1]<8?int[1]:null}
    tempi.forEach((m,i)=>{if(m[1]){const g=tempo(m[2]);if(g){let mm=g.m;if(mm.length>1)mm=mm[0];riga.gap=(+mm||0)*6e4+g.sec*1e3+g.ms}}else{const b=giroMs(m[2]);if(riga.best==null&&i===0)riga.best=b;else if(riga.gap==null){const t=totMs(m[2]);if(t>6e5){riga.tot=t;riga.gap=0}else riga.gap=t}}});
    if(tipo==="griglia"){riga.st=null;riga.best=riga.gap=null}
    return riga}
/* ---- geometria: dalle righe riconosciute ricavo dove stanno TUTTE le righe, anche quelle saltate ---- */
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};
/* retta (o parabola) ai minimi quadrati */
function adatta(X,Y,g){const n=g+1,A=Array.from({length:n},(_,i)=>[...Array(n).keys()].map(j=>X.reduce((s,x)=>s+x**(i+j),0)).concat(X.reduce((s,x,k)=>s+Y[k]*x**i,0)));for(let i=0;i<n;i++){let m=i;for(let r=i;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<=n;c++)A[r][c]-=f*A[i][c]}}const k=A.map((r,i)=>r[n]/r[i]);return x=>k.reduce((s,q,i)=>s+q*x**i,0)}
function griglia(L,W){/* L: righe riconosciute con le parole; coordinate da 0 a 1 rispetto alla larghezza */
  const T=L.map(l=>{const P=l.w.map(w=>[(w.x0+w.x1)/2/W,(w.y0+w.y1)/2/W]),q=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(P[j][0]-P[i][0]>.08)q.push((P[j][1]-P[i][1])/(P[j][0]-P[i][0]));return{l,P,m:q.length?med(q):null}});
  const xr=med(T.flatMap(t=>t.P.map(p=>p[0]))),m0=med(T.filter(t=>t.m!=null).map(t=>t.m).concat(T.some(t=>t.m!=null)?[]:[0]));
  T.forEach(t=>{if(t.m==null||Math.abs(t.m-m0)>.05)t.m=m0;t.y=med(t.P.map(p=>p[1]-t.m*(p[0]-xr)))});T.sort((a,b)=>a.y-b.y);
  const df=T.slice(1).map((t,i)=>t.y-T[i].y).filter(x=>x>.006).sort((a,b)=>a-b);if(!df.length)return null;
  /* distanza tra due righe: la più piccola tra quelle che si ripetono */
  let d=df[df.length>>2];d=med(df.filter(x=>x<d*1.4&&x>d*.7));T[0].i=0;for(let i=1;i<T.length;i++)T[i].i=T[i-1].i+Math.round((T[i].y-T[i-1].y)/d);
  let U=T;for(let g=0;g<2;g++){const f=adatta(U.map(t=>t.i),U.map(t=>t.y),U.length>5?2:1),V_=T.filter(t=>Math.abs(f(t.i)-t.y)<d*.3);if(V_.length<3)break;U=V_}
  const fy=adatta(U.map(t=>t.i),U.map(t=>t.y),U.length>5?2:1),fm=U.length>3?adatta(U.map(t=>t.i),U.map(t=>t.m),1):()=>m0;
  /* il numero di posizione lo decide la maggioranza */
  const voti={};U.forEach(t=>{const p=t.l.r.po;if(p&&p-t.i>-22)voti[p-t.i]=(voti[p-t.i]||0)+1});const vv=Object.entries(voti).sort((a,b)=>b[1]-a[1])[0],off=vv?+vv[0]:1-U[0].i;
  return{xr,d,off,fy,fm,n0:U[0].i,n1:U[U.length-1].i,T:U,x0:Math.max(0,Math.min(...U.map(t=>t.l.w[0].x0/W))-d*.6),x1:Math.min(1,Math.max(...U.map(t=>Math.max(...t.l.w.map(w=>w.x1/W))))+d*.6)}}
/* come negativo, ma lo sfondo si misura pezzo per pezzo: così un riflesso sulla TV non copre le scritte */
function locale(c){const W=c.width,h=c.height,x=c.getContext("2d",{willReadFrequently:true}),d=x.getImageData(0,0,W,h),p=d.data,B=48,n=Math.ceil(W/B),f=[];
  for(let b=0;b<n;b++){const q=new Uint32Array(256);let t=0;for(let y=0;y<h;y+=2)for(let u=b*B;u<Math.min(W,b*B+B);u+=2){const i=(y*W+u)*4;q[Math.max(p[i],p[i+1],p[i+2])]++;t++}let s=0,v=0;for(;v<255;v++){s+=q[v];if(s>=t*.5)break}f.push(v)}
  for(let u=0;u<W;u++){const g=Math.max(0,Math.min(n-1,u/B-.5)),a=Math.floor(g),z=Math.min(235,f[a]+(f[Math.min(n-1,a+1)]-f[a])*(g-a)+8),k=255/(Math.max(z+20,Math.min(255,z+150))-z);for(let y=0;y<h;y++){const i=(y*W+u)*4,v=Math.max(p[i],p[i+1],p[i+2]);p[i]=p[i+1]=p[i+2]=255-Math.max(0,Math.min(255,(v-z)*k))}}
  x.putImageData(d,0,0);return c}
/* ritaglio dritto e ingrandito di una sola riga */
function ritaglio(im,G,i,alt,loc){const N=im.naturalWidth,k=alt/(G.d*N),w=Math.round((G.x1-G.x0)*N*k),c=tela(Math.min(5000,w)+40,Math.round(alt*1.02)+16),x=c.getContext("2d",{willReadFrequently:true}),m=G.fm(i);x.fillStyle="#14141c";x.fillRect(0,0,c.width,c.height);x.setTransform(k,-m*k,0,k,20-G.x0*N*k,c.height/2-G.fy(i)*N*k+m*G.xr*N*k);x.drawImage(im,0,0);x.setTransform(1,0,0,1,0,0);return loc?locale(c):negativo(c)}
const CAMPI=["d","team","gr","st","best","gap","giri","rit","tot"];
/* più letture della stessa riga: vince il valore letto uguale almeno due volte, altrimenti il campo resta da controllare */
function vota(K){const o={dub:[]};for(const k of CAMPI){const c=new Map;K.forEach(r=>{const v=r[k];if(v==null||((k==="giri"||k==="rit")&&!v))return;c.set(v,(c.get(v)||0)+1)});const s=[...c].sort((a,b)=>b[1]-a[1])[0];if(!s){o[k]=k==="giri"||k==="rit"?0:null;continue}
    if((k==="giri"||k==="rit")&&s[1]*2<K.length){o[k]=0;continue}o[k]=s[0];if(s[1]<2&&k!=="team"&&k!=="tot")o.dub.push(k==="giri"||k==="rit"?"gap":k)}
  if(o.giri||o.rit){o.gap=null;o.dub=o.dub.filter(k=>k!=="gap")}return o}
const sicura=(o,tipo)=>o.d&&!o.dub.length&&(tipo==="griglia"||(tipo==="quali"?o.best!=null:o.gr&&o.st!=null&&(o.gap!=null||o.giri||o.rit)));
async function leggiFoto(files,TAG,prog){const w=await lettore(prog),R=[],av=(i,p)=>prog&&prog({status:"foto",i,n:files.length,progress:p});
  const psm=m=>w.setParameters({tessedit_pageseg_mode:m});
  for(let f=0;f<files.length;f++){av(f,0);const im=await apri(files[f]);await psm("6");let A=null;
    /* 1) la foto intera: titolo e posizione delle righe */
    for(const W of[2600,2150,1700]){const{data}=await w.recognize(prepara(im,W),{},{text:true,blocks:true}),L=(data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines)).map(l=>({t:l.text.trim(),w:l.words.filter(q=>/[a-z0-9]/i.test(q.text)).map(q=>q.bbox)})).filter(l=>l.t&&l.w.length),h=titolo(L.map(l=>l.t));L.forEach(l=>l.r=leggiRiga(l.t,h.tipo,TAG));const B={...h,W,L:L.filter(l=>l.r)};if(!A||B.L.length>A.L.length)A={...B,c:B.c||A&&A.c};else A.c=A.c||B.c;if(A.L.length>=5&&A.c)break}
    const{tipo}=A,G=A.L.length>2?griglia(A.L,A.W):null,out=[];
    if(!G){A.L.forEach((l,i)=>out.push({...vota([l.r]),pos:l.r.po||i+1}))}
    else{await psm("7");const uno=async(i,alt)=>leggiRiga((await w.recognize(ritaglio(im,G,i,alt,alt===84||alt===70))).data.text.replace(/\n/g," ").trim(),tipo,TAG),
        /* 2) ogni riga da sola, ingrandita; se non torna, la rileggo ad altre grandezze */
        riga=async i=>{const t=G.T.find(t=>t.i===i),K=t?[t.l.r]:[];let o=null;for(const alt of[84,104,70,124]){const r=await uno(i,alt);if(r)K.push(r);o=vota(K);if(K.length>1&&sicura(o,tipo))break;if(!t&&!K.length&&alt===70)break}return K.length?{...o,pos:G.off+i}:null},
        dentro=i=>G.off+i>=1&&G.off+i<=22&&G.fy(i)>0&&G.fy(i)<im.naturalHeight/im.naturalWidth;
      const tot=G.n1-G.n0+1;for(let i=G.n0;i<=G.n1;i++){av(f,(i-G.n0)/tot);if(dentro(i))out.push(await riga(i)||{d:null,team:null,pos:G.off+i,gr:null,st:null,best:null,gap:null,giri:0,rit:0,dub:["d"]})}
      /* 3) righe sopra e sotto quelle trovate: vado avanti finché ce ne sono */
      for(const[a,s]of[[G.n0-1,-1],[G.n1+1,1]])for(let i=a;dentro(i);i+=s){const r=await riga(i);if(!r)break;out.push(r)}
      const p0=Math.min(...out.map(r=>r.pos));if(p0>1&&p0<4)for(let p=1;p<p0;p++)out.push({d:null,team:null,pos:p,gr:null,st:null,best:null,gap:null,giri:0,rit:0,dub:["d"]})}
    out.sort((a,b)=>a.pos-b.pos);
    /* lo stesso pilota non può comparire due volte; i distacchi devono crescere */
    const v=new Set;out.forEach(r=>{if(r.d&&v.has(r.d))r.d=null;if(r.d)v.add(r.d)});
    out.forEach((r,i)=>{if(r.gap==null)return;const pr=out.slice(0,i).filter(q=>q.gap!=null),dp=out.slice(i+1).filter(q=>q.gap!=null);if(pr.filter(q=>q.gap>r.gap).length+dp.filter(q=>q.gap<r.gap).length>Math.max(1,(pr.length+dp.length)/3))r.gap=null});
    out.forEach((r,i)=>{const q=out.slice(0,i).reverse().find(q=>q.gap!=null);if(q&&r.gap!=null&&r.gap<q.gap){r.dub.push("gap");q.dub.push("gap")}});
    const tt=out.find(r=>r.tot);out.forEach(r=>{r.dub=[...new Set(r.dub)];if(!r.dub.length)delete r.dub;delete r.tot;if(tipo==="griglia"){r.gr=r.pos;r.pos=null;r.st=r.best=r.gap=null}});
    if(tipo==="griglia")out.forEach(r=>{if(r.dub)r.dub=r.dub.filter(k=>k==="d")});
    R.push({c:A.c,tipo,tot:tt?tt.tot:null,r:out})}
  return R}
