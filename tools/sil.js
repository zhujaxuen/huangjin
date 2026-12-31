// Refaz em data/data2.json (silhuetas do jogo "Formas") os países que ganham um território vizinho (regra do usuário:
// o que não é país independente entra no país que o administra): Marrocos + Saara Ocidental, Somália + Somalilândia,
// Chipre + norte de Chipre, Índia + Siachen. Mesmo desenho de tools/b2.js. Uso: node tools/sil.js
const fs=require("fs"),topo=require("topojson-client"),w=require("world-atlas/countries-50m.json"),F=__dirname+"/../data/data2.json";
const U={ma:["Morocco","W. Sahara"],so:["Somalia","Somaliland"],cy:["Cyprus","N. Cyprus"],in:["India","Siachen Glacier"],xk:["Kosovo"]};
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
function dp(p,t){if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;
 for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}
 return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]}
function ring(q,t){q=q.slice(0,-1);const h=q.length>>1;return dp(q.slice(0,h+1),t).slice(0,-1).concat(dp(q.slice(h).concat([q[0]]),t).slice(0,-1))}
const D=JSON.parse(fs.readFileSync(F,"utf8")),gs=w.objects.countries.geometries;
// Kosovo (pedido do usuário): não tem código numérico ISO e ficou fora de tools/b2.js; entra no fim da lista, para não mudar a ordem dos outros
if(!D.some(r=>r[6]==="xk"))D.push(["Kosovo",["Kosova","Kosovë","Kosovo i Metohija"],4,2,"","Kosovo","xk"]);
{const FM=__dirname+"/../data/meta.json",M=JSON.parse(fs.readFileSync(FM,"utf8"));if(!M.some(m=>m.a==="xk")){M.push({a:"xk",c3:"UNK",ar:10908,b:["ALB","MKD","MNE","SRB"],l:["sqi","srp"],u:["EUR"]});fs.writeFileSync(FM,JSON.stringify(M))}}
for(const cc in U){const row=D.find(r=>r[6]===cc);const sel=gs.filter(g=>U[cc].includes(g.properties.name));if(!row||sel.length!==U[cc].length)continue;
 const G=topo.merge(w,sel);const polys=(G.type==="Polygon"?[G.coordinates]:G.coordinates).map(p=>p[0]).sort((a,b)=>area(b)-area(a));
 const r0=polys[0],xs0=r0.map(p=>p[0]),ys0=r0.map(p=>p[1]),cx=(Math.min(...xs0)+Math.max(...xs0))/2,cy=(Math.min(...ys0)+Math.max(...ys0))/2,mainA=area(r0);
 const th=Math.max(3,0.8*Math.max(Math.max(...xs0)-Math.min(...xs0),Math.max(...ys0)-Math.min(...ys0)));
 const keep=polys.filter(r=>{if(r===r0)return true;const x=r.map(p=>p[0]),y=r.map(p=>p[1]);return Math.max(Math.abs((Math.min(...x)+Math.max(...x))/2-cx),Math.abs((Math.min(...y)+Math.max(...y))/2-cy))<=th&&area(r)>=mainA*0.003}).slice(0,30);
 const k=Math.cos(cy*Math.PI/180),pts=keep.map(r=>r.map(p=>[p[0]*k,-p[1]])),all=pts.flat();
 const x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1]));
 const s=900/Math.max(x1-x0,y1-y0),ox=(1000-(x1-x0)*s)/2,oy=(1000-(y1-y0)*s)/2;let d="";
 for(const r of pts){let q=r.map(p=>[(p[0]-x0)*s+ox,(p[1]-y0)*s+oy]);if(q.length<5)continue;q=ring(q,1.3).map(p=>[Math.round(p[0]),Math.round(p[1])]);
  const rel=[];let px=q[0][0],py=q[0][1];for(let i=1;i<q.length;i++){const dx=q[i][0]-px,dy=q[i][1]-py;if(dx||dy){rel.push(dx+" "+dy);px=q[i][0];py=q[i][1]}}
  if(rel.length>=3)d+="M"+q[0][0]+" "+q[0][1]+"l"+rel.join(" ").replace(/ -/g,"-")+"z"}
 if(d){row[4]=d;console.log(cc,d.length)}}
fs.writeFileSync(F,JSON.stringify(D));
