// Mapa das línguas da China: converte o mapa feito pelo usuário (pasta "fonte" do pacote mapa-linguas-china)
// em data/zhlang.js, já projetado (cônica equivalente de Albers, como o d3 do original) para o navegador
// desenhar sem d3. Uso: node tools/zhlang.js [pasta fonte com map.topo.json e template.html]
// Para mudar a classificação, edite build.py na pasta fonte, rode o pipeline dela e depois este script.
const fs=require("fs"),path=require("path"),tc=require("topojson-client");
const SRC=process.argv[2]||path.join(__dirname,"../../mapas-china/src/fonte");
const topo=JSON.parse(fs.readFileSync(path.join(SRC,"map.topo.json"),"utf8"));
const tpl=fs.readFileSync(path.join(SRC,"template.html"),"utf8");
const grab=n=>new Function("return "+tpl.match(new RegExp("const "+n+" = (\\{[\\s\\S]*?\\n\\});"))[1])();
const G=grab("G"),SC=grab("SC"),MF=grab("MF");
// --- projeção (d3.geoConicEqualArea().parallels([25,47]).rotate([-105,0]))
const R=Math.PI/180,s0=Math.sin(25*R),n=(s0+Math.sin(47*R))/2,c=1+s0*(2*n-s0),r0=Math.sqrt(c)/n;
const pr=(lo,la)=>{const r=Math.sqrt(c-2*n*Math.sin(la*R))/n,x=(lo-105)*R*n;return[r*Math.sin(x),-(r0-r*Math.cos(x))]};
const [sx,sy]=topo.transform.scale,[tx,ty]=topo.transform.translate;
const arcs=topo.arcs.map(a=>{let x=0,y=0;return a.map(p=>{x+=p[0];y+=p[1];return pr(x*sx+tx,y*sy+ty)})});
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;arcs.flat().forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
const W=900,H=720,M=12,k=Math.min((W-2*M)/(x1-x0),(H-2*M)/(y1-y0)),ox=(W-k*(x1-x0))/2-k*x0,oy=(H-k*(y1-y0))/2-k*y0;
const Q=10;// 0,1 px
const qa=arcs.map(a=>{let px=0,py=0;const o=[];a.forEach(([x,y],i)=>{const X=Math.round((k*x+ox)*Q),Y=Math.round((k*y+oy)*Q);if(i&&X===px&&Y===py&&i<a.length-1)return;o.push([X-px,Y-py]);px=X;py=Y});return o});
const T={type:"Topology",transform:{scale:[1/Q,1/Q],translate:[0,0]},objects:{raw:topo.objects.raw},arcs:qa};
// props compactas: [n,p,v,s,m,ml,z,c]
const geoms=T.objects.raw.geometries;geoms.forEach(g=>{const p=g.properties;g.properties=[p.n,p.p,p.v,p.s,p.m||"",p.ml||"",p.z,p.c]});
// --- rótulos: maior pedaço de cada grupo, ponto interno
const area=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(a/2)};
const inside=(pt,poly)=>{let o=false;for(const r of poly)for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[cc,d]=r[j];if((b>pt[1])!==(d>pt[1])&&pt[0]<(cc-a)*(pt[1]-b)/(d-b)+a)o=!o}return o};
const cen=r=>{let A=0,X=0,Y=0;for(let i=0,j=r.length-1;i<r.length;j=i++){const f=r[j][0]*r[i][1]-r[i][0]*r[j][1];A+=f;X+=(r[j][0]+r[i][0])*f;Y+=(r[j][1]+r[i][1])*f}return[X/(3*A),Y/(3*A)]};
const inner=poly=>{const cc=cen(poly[0]);if(inside(cc,poly))return cc;const xs=poly[0].map(p=>p[0]),ys=poly[0].map(p=>p[1]);const[a,b,cx,d]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];let best=null,bd=1e18;
 for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){const p=[a+(b-a)*i/24,cx+(d-cx)*j/24];if(inside(p,poly)){const dd=(p[0]-cc[0])**2+(p[1]-cc[1])**2;if(dd<bd){bd=dd;best=p}}}return best||cc};
const lk=ml=>ml.split(/[;,(]| e /)[0].trim();
const lab=v=>{const key=v===1?g=>g.properties[3]:g=>g.properties[4]?lk(g.properties[5]):null;const out=[];
 for(const kk of [...new Set(geoms.map(key))].filter(x=>x&&x!=="nonhan")){const m=tc.merge(T,geoms.filter(g=>key(g)===kk));
  const polys=m.coordinates.sort((p,q)=>area(q[0])-area(p[0]));const big=polys[0],pt=inner(big);out.push([kk,+pt[0].toFixed(1),+pt[1].toFixed(1),Math.round(area(big[0]))])}return out};
const L={1:lab(1),2:lab(2)};
const D={G,SC,MF,L,topo:T};// traduções (ZL.X) entram no build, de lib/zhlang-text.js
fs.writeFileSync(path.join(__dirname,"../data/zhlang.js"),"const ZL="+JSON.stringify(D)+";\n");
console.log("zhlang:",geoms.length,"áreas,",L[1].length,"+",L[2].length,"rótulos,",Math.round(fs.statSync(path.join(__dirname,"../data/zhlang.js")).size/1024),"KB");
