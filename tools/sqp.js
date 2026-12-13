// Gera data/sqp.js: silhuetas detalhadas (Natural Earth 10m) dos países pequenos e ilhas, para os jogos "adivinhe a forma".
// Projeção local (equiretangular com cos da latitude central), normalizada em 900x900 dentro de um viewBox 1000.
const topo=require('topojson-client'),fs=require('fs');
const w10=require('world-atlas/countries-10m.json'),C=require('world-countries');
const D2=JSON.parse(fs.readFileSync(__dirname+'/../data/data2.json','utf8'));
const by={};C.forEach(c=>by[c.cca2.toLowerCase()]=c);
const F={};topo.feature(w10,w10.objects.countries).features.forEach(f=>F[f.id]=f.geometry);
// Chipre inteiro (com o norte), como em tools/sil.js
{const gs=w10.objects.countries.geometries,sel=gs.filter(g=>["Cyprus","N. Cyprus"].includes(g.properties.name));if(sel.length===2)F["196"]=topo.merge(w10,sel)}
const DEUS="nr tv ki mh pw fm sc km st mv kn ag dm to vu sb bn sz ls dj bh mt li ad sm mc va mu cv gd vc lc bb ws gq gm gw tl".split(" ");
function dp(p,t){if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;
 for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}
 return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]}
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
const out={};
for(const r of D2){const cc=r[6],c=by[cc];if(!c||!F[c.ccn3])continue;if(!(c.area<60000||DEUS.includes(cc)))continue;
 const G=F[c.ccn3],P=(G.type==="Polygon"?[G.coordinates]:G.coordinates).map(x=>x[0]);
 let los=P.flat().map(q=>q[0]);const span=Math.max(...los)-Math.min(...los);const wrap=span>180;
 let pl=P.map(ring=>ring.map(q=>[wrap&&q[0]<0?q[0]+360:q[0],q[1]]));
 const las=pl.flat().map(q=>q[1]),lat0=(Math.min(...las)+Math.max(...las))/2,cs=Math.cos(lat0*Math.PI/180);
 pl=pl.map(r=>r.map(q=>[q[0]*cs,-q[1]]));
 const xs=pl.flat().map(q=>q[0]),ys=pl.flat().map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),sz=Math.max(Math.max(...xs)-x0,Math.max(...ys)-y0)||1,k=900/sz;
 const big=Math.max(...pl.map(area));
 let d="";for(const p of pl){if(area(p)*k*k<0.5&&area(p)<big)continue;let q=p.slice(0,-1).map(z=>[(z[0]-x0)*k+50,(z[1]-y0)*k+50]);if(q.length>8)q=dp(q,0.35);
  q=q.map(z=>[Math.round(z[0]*10)/10,Math.round(z[1]*10)/10]);if(q.length<3)continue;let rel=[],px=q[0][0],py=q[0][1];for(let i=1;i<q.length;i++){const dx=+(q[i][0]-px).toFixed(1),dy=+(q[i][1]-py).toFixed(1);if(dx||dy){rel.push(dx+" "+dy);px=q[i][0];py=q[i][1]}}
  if(rel.length>=2)d+="M"+q[0][0]+" "+q[0][1]+"l"+rel.join(" ").replace(/ -/g,"-")+"z"}
 if(d)out[cc]=d}
fs.writeFileSync(__dirname+'/../data/sqp.js',"const SQP="+JSON.stringify(out)+";");
console.log(Object.keys(out).length,"países, KB",Math.round(fs.statSync(__dirname+'/../data/sqp.js').size/1024));
