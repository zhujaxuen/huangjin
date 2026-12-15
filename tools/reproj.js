// Reprojeta os mapas RECORTADOS do mapa-múndi (ct-*, cap-<continente>, w-*, q-sd-*) para uma projeção cilíndrica
// centrada no próprio recorte: Mercator (formas certas) e, nos recortes que passam de 72°N (Ásia, Rússia, América do
// Norte), Miller, que infla menos o Ártico. Meridianos sempre na vertical: nada aparece "girado" (a azimutal deixava a
// Arábia em pé). O mapa-múndi inteiro continua na projeção de tools/world.js; a Oceania não é cortada no antimeridiano.
// Também acrescenta XL (terra neutra de data/xland.json). Marca META.pj=2: rodar de novo não reprojeta outra vez.
// Ordem: gxworld → extra → reproj → ck → build. cap-<continente> não são regerados por gxworld: o original em
// coordenadas do mundo está no git (pj ausente); reproj troca o CTX deles pelo data/world.js atual.
const fs=require("fs"),R=p=>__dirname+"/../"+p;
const XJ=JSON.parse(fs.readFileSync(R("data/xland.json"),"utf8")),XL=XJ.d,XMG=XJ.merge||{};// XMG: territórios anexados, fora do enquadramento
const K=2000/360,RAD=Math.PI/180,RR=2000/(2*Math.PI);
const geo=([x,y])=>[x/K-180,84-y/K];
// recortes que cortam o norte (o usuário achou o Canadá e a Rússia grandes demais e o resto pequeno)
const CUT={"ct-america-do-norte":61,"ct-europa":66.5,"q-sd-europa":66.5,"cap-europa":66.5,"ct-asia":60,"q-sd-asia":60,"cap-asia":60};
// Europa: a Islândia vai para um quadrinho no canto (como nos atlas) e as ilhas do Atlântico (Açores, Madeira, Canárias)
// ficam fora do enquadramento, que assim sai centrado no continente
const INSET={"ct-europa":"is","q-sd-europa":"is","cap-europa":"is"};
// posição do quadrinho (fração do mapa a partir do canto de cima à esquerda); padrão = no canto. Capitais da Europa: no Atlântico, a oeste da Escócia (pedido do usuário)
const INSETPOS={"cap-europa":[0.02,0.03]};
// margem extra de mar à esquerda (fração da largura), para o quadrinho não encostar na Irlanda
const PADL={"cap-europa":0.24};
const EUR=/europa|baltico|balcas|danubio|q-sd-ue/,ALL=/^(ct-asia|q-sd-asia|q-sd-russia|ct-oceania|cap-oceania)$/;
const parse=d=>{const out=[];const re=/([Mlz])([^Mlz]*)/g;let m,x=0,y=0,cur=null;while((m=re.exec(d||""))){const n=(m[2].match(/-?\d*\.?\d+/g)||[]).map(Number);
 if(m[1]==="M"){x=n[0];y=n[1];cur=[[x,y]];out.push(cur);for(let i=2;i+1<n.length;i+=2){x+=n[i];y+=n[i+1];cur.push([x,y])}}else if(m[1]==="l"){for(let i=0;i+1<n.length;i+=2){x+=n[i];y+=n[i+1];cur.push([x,y])}}}return out};
const r1=v=>Math.round(v*10)/10;
const enc=rings=>rings.map(r=>{let x=r1(r[0][0]),y=r1(r[0][1]);const parts=[];for(let i=1;i<r.length;i++){const dx=r1(r[i][0]-x),dy=r1(r[i][1]-y);if(!dx&&!dy)continue;parts.push(dx+" "+dy);x=r1(x+dx);y=r1(y+dy)}return parts.length<2?"":"M"+r1(r[0][0])+" "+r1(r[0][1])+"l"+parts.join(" ").replace(/ -/g,"-")+"z"}).join("");
const cen=r=>{const g=r.map(geo);return[g.reduce((s,p)=>s+p[0],0)/g.length,g.reduce((s,p)=>s+p[1],0)/g.length]};
const isGL=r=>{const c=cen(r);return c[0]>-75&&c[0]<-25&&c[1]>59};            // Groenlândia
const isArc=r=>cen(r)[1]>74;                                                   // Svalbard, Terra de Francisco José…
// cilíndrica centrada em l0; o deslocamento de 360° é escolhido por anel inteiro (o anel não "estica" na emenda)
const merc=la=>Math.log(Math.tan(Math.PI/4+Math.max(-85,Math.min(85,la))*RAD/2)),mill=la=>1.25*Math.log(Math.tan(Math.PI/4+0.4*Math.max(-85,Math.min(85,la))*RAD));
function proj(l0,miller){const fy=miller?mill:merc;return([lo,la],sh=0)=>[RR*(lo-l0+sh)*RAD,-RR*fy(la)]}
const wrap=v=>((v+180)%360+360)%360-180;
// menor arco que contém todas as longitudes → centro
function lonMid(ls){const a=ls.map(l=>((l%360)+360)%360).sort((x,y)=>x-y);let gap=-1,at=0;for(let i=0;i<a.length;i++){const g=(i+1<a.length?a[i+1]:a[0]+360)-a[i];if(g>gap){gap=g;at=i}}
 const start=a[(at+1)%a.length],end=a[at]+(at+1<a.length?0:0);let span=((end-start)%360+360)%360;return start+span/2}
const WCTX=new Function(fs.readFileSync(R("data/world.js"),"utf8")+";return D")().map(r=>r[4]).join("");
let n=0,nx=0;
for(const f of fs.readdirSync(R("data/gx"))){if(!/\.js$/.test(f)||/^(ck|adm|cn|fl|sq)-/.test(f)&&f!=="adm-us.js")continue;const id=f.slice(0,-3),file=R("data/gx/"+f);
 const src=fs.readFileSync(file,"utf8");if(!/const VB=/.test(src)||!/const CTX=/.test(src))continue;
 const o=new Function(src+";return{D,CTX,VB,META,XL:typeof XL!=='undefined'?XL:null}")();
 if(/^cap-/.test(id)&&!o.META.pj)o.CTX=WCTX;
 const whole=o.VB.join()==="0,0,2000,789",crop=!whole&&(/^(ct|cap|w|q-sd)-/.test(id)||id==="q-centro-caribe")&&!o.META.pj;
 const write=(D,CTX,VB,META,xl)=>fs.writeFileSync(file,"const D="+JSON.stringify(D)+";const CTX="+JSON.stringify(CTX)+";const VB="+JSON.stringify(VB)+";const XL="+JSON.stringify(xl)+";const META="+JSON.stringify(META)+";");
 // EUA: Alasca e Havaí já vêm deslocados para baixo à esquerda; aqui ganham um quadrinho em volta (META.inset)
 if(/^(adm-us|q-2l-eua)$/.test(id)&&!o.META.inset){const box=r=>{const a=parse(r[4]).flat(),x=Math.min(...a.map(p=>p[0])),y=Math.min(...a.map(p=>p[1])),pd=8;return[Math.round(x-pd),Math.round(y-pd),Math.round(Math.max(...a.map(p=>p[0]))-x+2*pd),Math.round(Math.max(...a.map(p=>p[1]))-y+2*pd)]};
  o.META.inset=o.D.filter(r=>/alaska|hawaii/i.test(r[6])).map(box);write(o.D,o.CTX,o.VB,o.META,o.XL);continue}
 if(!crop){if(whole&&o.XL===null){write(o.D,o.CTX,o.VB,o.META,XL);nx++}else if(o.XL!==null&&src.indexOf("const XL=")>src.indexOf("const META="))write(o.D,o.CTX,o.VB,o.META,o.XL);continue}
 const eur=EUR.test(id),isIce=r=>{const c=cen(r);return c[0]>-25&&c[0]<-13&&c[1]>63&&c[1]<67},drop=(r,cc)=>(eur||cc==="dk")&&isGL(r)||(eur||cc==="no")&&isArc(r)||INSET[id]&&cc===""&&isIce(r);// Islândia do fundo sai (ela está no quadrinho)
 // pontos que definem o enquadramento: linhas-alvo, só o que está dentro do recorte antigo
 const V=o.VB,inV=p=>ALL.test(id)||p[0]>=V[0]&&p[0]<=V[0]+V[2]&&p[1]>=V[1]&&p[1]<=V[1]+V[3];
 const tgt=o.META.tg?o.META.tg.concat(o.META.home!=null?[o.META.home]:[]):o.D.map((r,i)=>i);
 const pts=[];tgt.forEach(i=>{const r=o.D[i];if(eur&&r[6]==="ru"&&!/mar-negro|baltico/.test(id))return;const t=XMG[r[6]],p4=t&&r[4].endsWith(t)?r[4].slice(0,-t.length):r[4],rs=parse(p4).filter(q=>!drop(q,r[6]));
  if(rs.length)rs.forEach(q=>q.forEach(p=>{if(inV(p))pts.push(geo(p))}));if(!rs.length&&r[7]&&inV(r[7]))pts.push(geo(r[7]))});
 if(!pts.length)tgt.forEach(i=>{const r=o.D[i];if(r[7])pts.push(geo(r[7]))});
 // América do Norte: o enquadramento corta as ilhas árticas do Canadá (o usuário achou o Canadá grande demais);
 // a projeção continua Miller (decidida com todos os pontos)
 const miller=Math.max(...pts.map(p=>Math.abs(p[1])))>72;if(CUT[id]||INSET[id]){const k=pts.filter(p=>(!CUT[id]||p[1]<=CUT[id])&&(!INSET[id]||p[0]>=-12));pts.length=0;pts.push(...k)}
 const l0=lonMid(pts.map(p=>p[0])),P0=proj(l0,miller);
 const P=g=>P0(g,wrap(g[0]-l0)-(g[0]-l0));
 const tr=(d,cc)=>{const seen=new Set();const rs=[];for(const q of parse(d)){if(drop(q,cc))continue;const gq=q.map(geo),m=gq.reduce((s,p)=>s+p[0],0)/gq.length,sh=wrap(m-l0)-(m-l0);const g=gq.map(p=>P0(p,sh));const key=r1(g[0][0])+","+r1(g[0][1])+","+g.length;if(seen.has(key))continue;seen.add(key);rs.push(g)}return enc(rs)};
 const far=[-99999,-99999];
 const D=o.D.map(r=>{const q=r.slice();if(q[4]){q[4]=tr(q[4],q[6]);if(!q[4])q[4]="M"+far[0]+" "+far[1]+"l.1 0z"}if(q[7]){const v=P(geo(q[7]));q[7]=v?[r1(v[0]),r1(v[1])]:far}return q});
 const pp=pts.map(P).filter(Boolean);let x0=Math.min(...pp.map(p=>p[0])),x1=Math.max(...pp.map(p=>p[0])),y0=Math.min(...pp.map(p=>p[1])),y1=Math.max(...pp.map(p=>p[1]));
 const pad=Math.max(12,0.05*Math.max(x1-x0,y1-y0));x0-=pad;x1+=pad;y0-=pad;y1+=pad;if(PADL[id])x0-=PADL[id]*(x1-x0);let w=x1-x0,h=y1-y0;
 if(w/h<1.2){const nw=h*1.2;x0-=(nw-w)/2;w=nw}else if(w/h>2.1){const nh=w/2.1;y0-=(nh-h)/2;h=nh}
 const VB=[Math.round(x0),Math.round(y0),Math.round(w),Math.round(h)];
 const META=Object.assign({},o.META,{pj:2,ctx:1});
 let ctxOut=tr(o.CTX,"");
 if(INSET[id]){const r=D.find(r=>r[6]===INSET[id]||r[6]==="cap-"+INSET[id]);
  // jogos de países: o contorno é a linha do país; capitais: a terra da Islândia vem do fundo (CTX) e vai junto para o quadrinho
  const rs=r[4]?parse(r[4]):parse(o.CTX).filter(isIce).map(q=>{const gq=q.map(geo),mm=gq.reduce((s,p)=>s+p[0],0)/gq.length;return gq.map(p=>P0(p,wrap(mm-l0)-(mm-l0)))});
  const a=rs.flat(),bx=Math.min(...a.map(p=>p[0])),by=Math.min(...a.map(p=>p[1])),bw=Math.max(...a.map(p=>p[0]))-bx,bh=Math.max(...a.map(p=>p[1]))-by;
  const ps=INSETPOS[id],m=Math.round(VB[2]*.015),ip=Math.round(VB[2]*.012),ix=ps?Math.round(VB[2]*ps[0]):m,iy=ps?Math.round(VB[3]*ps[1]):m,dx=VB[0]+ix+ip-bx,dy=VB[1]+iy+ip-by;
  const moved=enc(rs.map(q=>q.map(p=>[p[0]+dx,p[1]+dy])));if(r[4])r[4]=moved;else ctxOut+=moved;
  if(r[7]&&r[7][0]>-9e4)r[7]=[r1(r[7][0]+dx),r1(r[7][1]+dy)];
  META.inset=[VB[0]+ix,VB[1]+iy,Math.round(bw+2*ip),Math.round(bh+2*ip)]}
 write(D,ctxOut,VB,META,tr(XL,""));n++}
console.log("reprojetados",n,"com XL no mundo inteiro",nx);
