// Gera data/world.js (mapa-múndi numa só projeção, para o jogo Formas) e data/flags.js (lista para o jogo Bandeiras).
const topo=require('topojson-client'),fs=require('fs');
const w=require('world-atlas/countries-50m.json'),w10=require('world-atlas/countries-10m.json'),C=require('world-countries');
const D2=JSON.parse(fs.readFileSync(__dirname+'/../data/data2.json','utf8'));
const by2={};C.forEach(c=>by2[c.cca2.toLowerCase()]=c);
const F={};for(const t of[w,w10]){const o=t===w?t.objects.countries:t.objects.countries;topo.feature(t,o).features.forEach(f=>{const s=JSON.stringify(f.geometry).length,k=f.id;const cur=F[k];if(!cur||(t===w10)===false&&s>cur.s)F[k]={g:f.geometry,s:s,t:t===w10?10:50};})}
const F10={};topo.feature(w10,w10.objects.countries).features.forEach(f=>F10[f.id]=f.geometry);
const W=2000,LAT0=84,LAT1=-58,K=W/360,H=Math.round((LAT0-LAT1)*K);
const pj=(lo,la)=>[(lo+180)*K,(LAT0-Math.max(LAT1-5,Math.min(LAT0+3,la)))*K];
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
function dp(p,t){if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;
for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}
return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]}
const ring=(q,t)=>{q=q.slice(0,-1);const h=q.length>>1;return dp(q.slice(0,h+1),t).slice(0,-1).concat(dp(q.slice(h).concat([q[0]]),t).slice(0,-1))};
const EX=[["Groenlândia",["Greenland","Kalaallit Nunaat","Groelandia","Groenlandia"],1,1,"","Greenland","gl"],["Hong Kong",["Hong Kong SAR","Hongkong","Honk Kong"],3,2,"","Hong Kong","hk"],
 // Kosovo: pedido do usuário (não tem código numérico ISO; a forma vem do world-atlas pelo nome)
 ["Kosovo",["Kosova","Kosovë","Kosovo i Metohija"],4,2,"","Kosovo","xk"]];
const KOS=topo.feature(w,w.objects.countries).features.find(f=>f.properties.name==="Kosovo");
const CS=new Set(["va","mc","sm","ad","li","sg","mt","nr","tv","hk","mo"]);const out=[],flags=[];let miss=[];
for(const r of D2.concat(EX)){const c=by2[r[6]];if(!c){miss.push(r[6]);continue}
 const small=c.area<3000;const G=r[6]==="xk"?KOS&&KOS.geometry:(small&&F10[c.ccn3])?F10[c.ccn3]:(F[c.ccn3]||{}).g;if(!G){miss.push(r[6]);continue}
 let polys=[];
 for(const pp of (G.type==="Polygon"?[G.coordinates]:G.coordinates)){let prev=pp[0][0][0];const ps=pp[0].map(q=>{let lo=q[0];while(lo-prev>180)lo-=360;while(prev-lo>180)lo+=360;prev=lo;return pj(lo,q[1])});
  polys.push(ps);const xs=ps.map(z=>z[0]),mn=Math.min(...xs),mx=Math.max(...xs);
  if(mx>W)polys.push(ps.map(z=>[z[0]-W,z[1]]));if(mn<0)polys.push(ps.map(z=>[z[0]+W,z[1]]));}
 const big=Math.max(...polys.map(area));polys=polys.filter(p=>area(p)>=Math.max(big*0.004,small?0:0.8));
 let d="",xs=[],ys=[],bi=0,ba=-1;
 polys.forEach((p,i)=>{const a=area(p);if(a>ba){ba=a;bi=i}});
 for(const p of polys){let q=p.length>6?ring(p,small?0.1:0.32):p;q=q.map(z=>[Math.round(z[0]*10)/10,Math.round(z[1]*10)/10]);
  if(q.length<3)continue;let rel=[],px=q[0][0],py=q[0][1];for(let i=1;i<q.length;i++){const dx=q[i][0]-px,dy=q[i][1]-py;if(dx||dy){rel.push(+dx.toFixed(1)+" "+ +dy.toFixed(1));px=q[i][0];py=q[i][1]}}
  if(rel.length<2)continue;d+="M"+q[0][0]+" "+q[0][1]+"l"+rel.join(" ").replace(/ -/g,"-")+"z"}
 const m=polys[bi].map(z=>z);const x0=Math.min(...m.map(z=>z[0])),x1=Math.max(...m.map(z=>z[0])),y0=Math.min(...m.map(z=>z[1])),y1=Math.max(...m.map(z=>z[1]));
 const cx=((Math.round((x0+x1)/2)%W)+W)%W,cy=Math.round((y0+y1)/2),sz=Math.max(x1-x0,y1-y0);
 out.push([r[0],r[1],r[2],r[3],d||"M"+cx+" "+cy+"l1 0z",r[5],r[6],[cx,cy],CS.has(r[6])?1:0]);
 if(D2.includes(r)||r[6]==="xk")flags.push([r[0],r[1],r[2],r[3],"",r[5],r[6]]);}
{const gl=out.findIndex(o=>o[6]==="gl"),dk=out.find(o=>o[6]==="dk");if(gl>=0&&dk){dk[4]=dk[4]+out[gl][4];out.splice(gl,1)}}
// Somalilândia → Somália, norte de Chipre → Chipre, Marrocos sem o Saara Ocidental (caminhos gerados por tools/xland.js)
{let X={};try{X=JSON.parse(fs.readFileSync(__dirname+"/../data/xland.json","utf8")).merge||{}}catch(e){}for(const k in X){const o=out.find(o=>o[6]===k);if(o)o[4]+=X[k]}
 let Y={};try{Y=JSON.parse(fs.readFileSync(__dirname+"/../data/xland.json","utf8")).replace||{}}catch(e){}for(const k in Y){const o=out.find(o=>o[6]===k);if(o)o[4]=Y[k]}}
fs.writeFileSync(__dirname+'/../data/world.js',"const D="+JSON.stringify(out)+";const VB=[0,0,"+W+","+H+"];");
fs.writeFileSync(__dirname+'/../data/flags.js',"const D="+JSON.stringify(flags)+";");
console.log(out.length,"faltando",miss,"small",out.filter(o=>o[8]).length,"KB",Math.round(fs.statSync(__dirname+'/../data/world.js').size/1024),"H",H);
