// Gera data/xland.json: terras que existem no mapa mas não são países dos jogos (Saara Ocidental, Palestina,
// Taiwan…). Hoje só Taiwan e Palestina; os demais territórios entram no país que os administra. Terra neutra (sem clique),
// para não aparecer "mar" no meio dos continentes. Mesma projeção de tools/world.js.
// Uso: node tools/xland.js   (depois rode tools/gxworld.js, extra.js, reproj.js, ck.js e o build)
const topo=require("topojson-client"),fs=require("fs"),R=p=>__dirname+"/../"+p;
const w=require("world-atlas/countries-50m.json");
const W=new Function(fs.readFileSync(R("data/world.js"),"utf8")+";return{D,VB}")();
const Wd=2000,LAT0=84,LAT1=-58,K=Wd/360;
const pj=([lo,la])=>[(lo+180)*K,(LAT0-Math.max(LAT1-5,Math.min(LAT0+3,la)))*K];
const dp=(p,t)=>{if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;
 for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}
 return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]};
const ring=(q,t)=>{q=q.slice(0,-1);if(q.length<4)return q;const h=q.length>>1;return dp(q.slice(0,h+1),t).slice(0,-1).concat(dp(q.slice(h).concat([q[0]]),t).slice(0,-1))};
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
// anéis dos países do jogo (coordenadas absolutas) para o teste "este ponto já é de algum país?"
const rings=[];W.D.forEach(r=>{const re=/([Mlz])([^Mlz]*)/g;let m,x=0,y=0,cur=null;while((m=re.exec(r[4]))){const n=(m[2].match(/-?\d*\.?\d+/g)||[]).map(Number);
 if(m[1]==="M"){x=n[0];y=n[1];cur=[[x,y]];rings.push(cur);for(let i=2;i+1<n.length;i+=2){x+=n[i];y+=n[i+1];cur.push([x,y])}}else if(m[1]==="l"){for(let i=0;i+1<n.length;i+=2){x+=n[i];y+=n[i+1];cur.push([x,y])}}}});
const inside=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const covered=p=>rings.some(r=>inside(p,r));
const r1=v=>Math.round(v*10)/10;
const path=rr=>rr.map(r=>{let x=r1(r[0][0]),y=r1(r[0][1]);const parts=[];for(let i=1;i<r.length;i++){const dx=r1(r[i][0]-x),dy=r1(r[i][1]-y);if(!dx&&!dy)continue;parts.push(dx+" "+dy);x=r1(x+dx);y=r1(y+dy)}return"M"+r1(r[0][0])+" "+r1(r[0][1])+"l"+parts.join(" ").replace(/ -/g,"-")+"z"}).join("");
const out=[],names=[],merge={},MG={"Puerto Rico":"us","Guam":"us","U.S. Virgin Is.":"us","Falkland Is.":"gb","S. Geo. and the Is.":"gb","Isle of Man":"gb","Fr. Polynesia":"fr","New Caledonia":"fr","St. Pierre and Miquelon":"fr","Fr. S. Antarctic Lands":"fr","Curaçao":"nl","Faeroe Is.":"dk","Åland":"fi","Heard I. and McDonald Is.":"au"};
const ONLY=new Set(["Taiwan","Palestine"]);
// Territórios que não são países independentes entram no país que os administra (regra do usuário):
// REPL = vizinhos por terra, unidos ao país num contorno só (sem linha interna): Saara Ocidental → Marrocos etc.
// MG = ilhas/territórios separados, acrescentados ao caminho do país (o enquadramento dos recortes os ignora).
// Só Taiwan e Palestina continuam como terra neutra (ONLY).
const REPL={"W. Sahara":["Morocco","ma"],"Somaliland":["Somalia","so"],"N. Cyprus":["Cyprus","cy"],"Siachen Glacier":["India","in"]};
const geoms=w.objects.countries.geometries,replace={};
const gpath=g=>{const polys=(g.type==="Polygon"?[g.coordinates]:g.coordinates).map(pl=>pl[0].map(pj));const big=Math.max(...polys.map(area));
 return path(polys.filter(p=>area(p)>=Math.max(big*0.004,0.8)).map(p=>ring(p.concat([p[0]]),0.32)).filter(r=>r.length>=3))};
for(const t in REPL){const[cn,cc]=REPL[t];const gs=geoms.filter(g=>g.properties.name===cn||g.properties.name===t);if(gs.length===2)replace[cc]=gpath(topo.merge(w,gs))}
// Crimeia: no world-atlas é um polígono da Rússia (pequeno demais, o filtro de área do world.js o descartava e ficava
// um buraco no mar). Vai para a Ucrânia, como na ONU e no mapa de visitados.
{const ua=geoms.find(g=>g.properties.name==="Ukraine"),ru=geoms.find(g=>g.properties.name==="Russia"),rc=topo.feature(w,ru).geometry.coordinates;
 const k=rc.findIndex(p=>{const xs=p[0].map(q=>q[0]),ys=p[0].map(q=>q[1]);return Math.min(...xs)>32&&Math.max(...xs)<37&&Math.min(...ys)>44&&Math.max(...ys)<46.5});
 if(k>=0)replace.ua=gpath(topo.merge(w,[ua,{type:"Polygon",arcs:ru.arcs[k]}]))}
topo.feature(w,w.objects.countries).features.forEach(f=>{const g=f.geometry;if(REPL[f.properties.name])return;if(!g||!ONLY.has(f.properties.name)&&!MG[f.properties.name])return;const polys=g.type==="Polygon"?[g.coordinates]:g.coordinates;
 const keep=[];polys.forEach(pl=>{if(pl[0].every(p=>p[1]<-57))return;const rr=ring(pl[0].map(pj),0.35);if(rr.length<3||area(rr)<0.4)return;
  // ponto de teste: média dos vértices (anéis pequenos) — se já cai dentro de um país do jogo, ignora
  const c=[rr.reduce((s,p)=>s+p[0],0)/rr.length,rr.reduce((s,p)=>s+p[1],0)/rr.length];
  const hits=rr.filter((p,i)=>i%Math.max(1,rr.length>>3)===0).filter(covered).length,tot=rr.filter((p,i)=>i%Math.max(1,rr.length>>3)===0).length;
  if(!MG[f.properties.name]&&f.properties.name!=="Palestine"&&covered(c)&&hits>=tot/2)return;keep.push(rr)});
 if(!keep.length)return;if(MG[f.properties.name]){const k=MG[f.properties.name];merge[k]=(merge[k]||"")+path(keep);return}out.push(path(keep));names.push(f.properties.name)});
// data/world.js já recebe as uniões e os acréscimos agora;
// tools/world.js faz o mesmo quando for rodado de novo.
{const src=fs.readFileSync(R("data/world.js"),"utf8");const D=new Function(src+";return D")();let ch=0;for(const k in merge){const o=D.find(o=>o[6]===k);if(o&&!o[4].includes(merge[k])){o[4]+=merge[k];ch++}}
 for(const k in replace){const o=D.find(o=>o[6]===k);if(o&&o[4]!==replace[k]){o[4]=replace[k];ch++}}
 if(ch)fs.writeFileSync(R("data/world.js"),"const D="+JSON.stringify(D)+";const VB="+JSON.stringify(W.VB)+";");}
fs.writeFileSync(R("data/xland.json"),JSON.stringify({names,d:out.join(""),merge,replace}));
console.log(names.length,"terras:",names.join(", "),"KB",Math.round(fs.statSync(R("data/xland.json")).size/1024));
