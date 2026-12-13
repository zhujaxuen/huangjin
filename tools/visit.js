// Mapa "Países que visitei": data/visit.js = países do mapa-múndi (data/world.js) + estados/províncias
// dos 9 países grandes que o Natural Earth 50m divide (domínio público): EUA, Canadá, Brasil, Rússia, China,
// Austrália, Índia, Indonésia e África do Sul. Crimeia e Sebastopol ficam com a Ucrânia (como no mapa-múndi).
// Uso: node tools/visit.js /caminho/ne_50m_admin_1_states_provinces.geojson
// nomes corrigidos (o Natural Earth traz "do Tibete", "Sujuão"…): português com o pinyin entre parênteses
const NMO={"cn-xz":["Tibete (Xizang)","Tibet (Xizang)","Tíbet (Xizang)"],"cn-bj":["Pequim (Beijing)","Beijing","Pekín (Beijing)"],"cn-sh":["Xangai (Shanghai)","Shanghai","Shanghái"],"cn-sc":["Sichuan","Sichuan","Sichuan"],"cn-xj":["Xinjiang","Xinjiang","Xinjiang"]};
const fs=require("fs"),R=p=>__dirname+"/../"+p;
const G=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const W=new Function(fs.readFileSync(R("data/world.js"),"utf8")+";return{D,VB}")();
const SUB=new Set(["us","ca","br","ru","cn","au","in","id","za"]);
// mesma projeção de tools/world.js
const Wd=2000,LAT0=84,LAT1=-58,K=Wd/360;
const pj=([lo,la])=>[(lo+180)*K,(LAT0-Math.max(LAT1-5,Math.min(LAT0+3,la)))*K];
const dp=(p,t)=>{if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;
 for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}
 return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]};
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
const ring=(q,t)=>{q=q.slice(0,-1);if(q.length<4)return q;const h=q.length>>1;return dp(q.slice(0,h+1),t).slice(0,-1).concat(dp(q.slice(h).concat([q[0]]),t).slice(0,-1))};
const r1=v=>Math.round(v*10)/10;
const path=rings=>rings.map(r=>{let x=r1(r[0][0]),y=r1(r[0][1]);const parts=[];for(let i=1;i<r.length;i++){const dx=r1(r[i][0]-x),dy=r1(r[i][1]-y);if(!dx&&!dy)continue;parts.push(dx+" "+dy);x=r1(x+dx);y=r1(y+dy)}return"M"+r1(r[0][0])+" "+r1(r[0][1])+"l"+parts.join(" ").replace(/ -/g,"-")+"z"}).join("");
const es=new Intl.DisplayNames(["es"],{type:"region"});
const esN=(cc,en)=>{try{const n=es.of(cc.toUpperCase());return n&&n!==cc.toUpperCase()?n:en}catch(e){return en}};
const out=[];
// países (os 9 grandes entram como "pais" sem desenho próprio; o desenho vem dos estados)
W.D.forEach(r=>{const cc=r[6];out.push([cc,r[0],r[5],esN(cc,r[5]),SUB.has(cc)?"":r[4],"",r[8]?r[7]:0])});
// estados/províncias
let nSub=0;G.features.forEach(f=>{const p=f.properties,cc=(p.iso_a2||"").toLowerCase();if(!SUB.has(cc))return;if(/^UA-/.test(p.iso_3166_2||""))return;
 const polys=f.geometry.type==="Polygon"?[f.geometry.coordinates]:f.geometry.coordinates;
 let rings=polys.map(pl=>ring(pl[0].map(pj),0.35)).filter(r=>r.length>2);const big=rings.reduce((m,r)=>Math.max(m,area(r)),0);rings=rings.filter(r=>area(r)>Math.min(0.4,big*0.5));
 const en=p.name_en||p.name,id=(p.iso_3166_2||cc+"-"+nSub).toLowerCase(),o=NMO[id];out.push([id,o?o[0]:p.name_pt||en,o?o[1]:en,o?o[2]:p.name_es||en,path(rings),cc,0]);nSub++});
// Macau: só na lista das províncias da China (como ponto), não como país (pedido do usuário)
{const w10=require("world-atlas/countries-10m.json"),tc=require("topojson-client"),K=2000/360,f=tc.feature(w10,w10.objects.countries).features.find(f=>f.id==="446");
 const g=f.geometry,P=g.type==="Polygon"?[g.coordinates]:g.coordinates,r1=v=>Math.round(v*10)/10;
 const d=P.map(pl=>{const q=pl[0].map(([lo,la])=>[r1((lo+180)*K),r1((84-la)*K)]);let x=q[0][0],y=q[0][1],s="";for(let i=1;i<q.length;i++){const dx=r1(q[i][0]-x),dy=r1(q[i][1]-y);if(!dx&&!dy)continue;s+=" "+dx+" "+dy;x=r1(x+dx);y=r1(y+dy)}return"M"+q[0][0]+" "+q[0][1]+"l"+s.trim().replace(/ -/g,"-")+"z"}).join("");
 out.push(["cn-mo","Macau","Macao","Macao",d,"cn",0])}// contorno real (world-atlas 10m), sem bolinha
fs.writeFileSync(R("data/visit.js"),"// gerado por tools/visit.js\nconst VB="+JSON.stringify(W.VB)+";const V="+JSON.stringify(out)+";\n");
console.log("países",W.D.length,"estados",nSub,"KB",Math.round(fs.statSync(R("data/visit.js")).size/1024));
