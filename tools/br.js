const fs=require("fs");
const g=JSON.parse(fs.readFileSync(process.env.NE1||"/tmp/ne1.geojson","utf8")).features.filter(f=>f.properties.adm0_a3==="BRA");
const T={ // iso:[regiao,pt,en,alias,capPt,capEn,capAlias,lat,lon]  regiões: 0 Norte,1 Nordeste,2 Centro-Oeste,3 Sudeste,4 Sul
"BR-AC":[0,"Acre","Acre",[],"Rio Branco","Rio Branco",[],-9.97,-67.81],"BR-AP":[0,"Amapá","Amapá",["Amapa"],"Macapá","Macapá",["Macapa"],0.03,-51.07],
"BR-AM":[0,"Amazonas","Amazonas",[],"Manaus","Manaus",[],-3.12,-60.02],"BR-PA":[0,"Pará","Pará",["Para"],"Belém","Belém",["Belem"],-1.46,-48.50],
"BR-RO":[0,"Rondônia","Rondônia",["Rondonia"],"Porto Velho","Porto Velho",[],-8.76,-63.90],"BR-RR":[0,"Roraima","Roraima",[],"Boa Vista","Boa Vista",[],2.82,-60.67],
"BR-TO":[0,"Tocantins","Tocantins",[],"Palmas","Palmas",[],-10.18,-48.33],
"BR-AL":[1,"Alagoas","Alagoas",[],"Maceió","Maceió",["Maceio"],-9.67,-35.74],"BR-BA":[1,"Bahia","Bahia",[],"Salvador","Salvador",[],-12.97,-38.50],
"BR-CE":[1,"Ceará","Ceará",["Ceara"],"Fortaleza","Fortaleza",[],-3.73,-38.53],"BR-MA":[1,"Maranhão","Maranhão",["Maranhao"],"São Luís","São Luís",["Sao Luis"],-2.53,-44.30],
"BR-PB":[1,"Paraíba","Paraíba",["Paraiba"],"João Pessoa","João Pessoa",["Joao Pessoa"],-7.12,-34.86],"BR-PE":[1,"Pernambuco","Pernambuco",[],"Recife","Recife",[],-8.05,-34.88],
"BR-PI":[1,"Piauí","Piauí",["Piaui"],"Teresina","Teresina",[],-5.09,-42.80],"BR-RN":[1,"Rio Grande do Norte","Rio Grande do Norte",[],"Natal","Natal",[],-5.79,-35.21],
"BR-SE":[1,"Sergipe","Sergipe",[],"Aracaju","Aracaju",[],-10.91,-37.07],
"BR-DF":[2,"Distrito Federal","Federal District",["DF"],"Brasília","Brasília",["Brasilia"],-15.78,-47.93],"BR-GO":[2,"Goiás","Goiás",["Goias"],"Goiânia","Goiânia",["Goiania"],-16.68,-49.25],
"BR-MT":[2,"Mato Grosso","Mato Grosso",[],"Cuiabá","Cuiabá",["Cuiaba"],-15.60,-56.10],"BR-MS":[2,"Mato Grosso do Sul","Mato Grosso do Sul",[],"Campo Grande","Campo Grande",[],-20.47,-54.62],
"BR-ES":[3,"Espírito Santo","Espírito Santo",["Espirito Santo"],"Vitória","Vitória",["Vitoria"],-20.32,-40.34],"BR-MG":[3,"Minas Gerais","Minas Gerais",[],"Belo Horizonte","Belo Horizonte",["BH"],-19.92,-43.94],
"BR-RJ":[3,"Rio de Janeiro","Rio de Janeiro",[],"Rio de Janeiro","Rio de Janeiro",["Rio"],-22.91,-43.17],"BR-SP":[3,"São Paulo","São Paulo",["Sao Paulo"],"São Paulo","São Paulo",["Sao Paulo"],-23.55,-46.63],
"BR-PR":[4,"Paraná","Paraná",["Parana"],"Curitiba","Curitiba",[],-25.43,-49.27],"BR-RS":[4,"Rio Grande do Sul","Rio Grande do Sul",[],"Porto Alegre","Porto Alegre",[],-30.03,-51.23],
"BR-SC":[4,"Santa Catarina","Santa Catarina",[],"Florianópolis","Florianópolis",["Florianopolis","Floripa"],-27.60,-48.55]};
const feats=g.map(f=>[f.properties.iso_3166_2,f.geometry]);
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
function dp(p,t){if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;
for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}
return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]}
const ring=(q,t)=>{q=q.slice(0,-1);const h=q.length>>1;return dp(q.slice(0,h+1),t).slice(0,-1).concat(dp(q.slice(h).concat([q[0]]),t).slice(0,-1))};
const K=Math.cos(15*Math.PI/180);
const P=feats.map(([iso,geo])=>{if(!T[iso])throw new Error("sem tabela: "+iso);let polys=(geo.type==="Polygon"?[geo.coordinates]:geo.coordinates).map(p=>p[0]).sort((a,b)=>area(b)-area(a));
 const big=area(polys[0]);return{iso,rings:polys.filter(r=>area(r)>=big*0.002).slice(0,15)}});
const all=P.flatMap(p=>p.rings.flat()).map(p=>[p[0]*K,-p[1]]);
const X0=Math.min(...all.map(p=>p[0])),X1=Math.max(...all.map(p=>p[0])),Y0=Math.min(...all.map(p=>p[1])),Y1=Math.max(...all.map(p=>p[1]));
const S=900/Math.max(X1-X0,Y1-Y0),OX=(1000-(X1-X0)*S)/2,OY=(1000-(Y1-Y0)*S)/2;
const pj=(lon,lat)=>[Math.round((lon*K-X0)*S+OX),Math.round((-lat-Y0)*S+OY)];
const path=rs=>rs.map(r=>{const q=ring(r.map(p=>pj(p[0],p[1])),0.9).map(p=>[Math.round(p[0]),Math.round(p[1])]);let rel=[],px=q[0][0],py=q[0][1];
 for(let i=1;i<q.length;i++){const dx=q[i][0]-px,dy=q[i][1]-py;if(dx||dy){rel.push(dx+" "+dy);px=q[i][0];py=q[i][1]}}return rel.length<3?"":"M"+q[0][0]+" "+q[0][1]+"l"+rel.join(" ").replace(/ -/g,"-")+"z"}).join("");
const info=P.map(p=>{const d=path(p.rings),pts=p.rings[0].map(q=>pj(q[0],q[1])),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);
 const ar=area(p.rings.flat().length?p.rings.reduce((a,r)=>a.concat(r.map(q=>pj(q[0],q[1]))),[]):[]);return{iso:p.iso,d,c:[Math.round((Math.min(...xs)+Math.max(...xs))/2),Math.round((Math.min(...ys)+Math.max(...ys))/2)],sz:Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)),ar:p.rings.reduce((s,r)=>s+area(r.map(q=>pj(q[0],q[1]))),0)}});
const EZ=["BR-SP","BR-RJ","BR-MG","BR-BA","BR-RS","BR-PR","BR-SC","BR-AM","BR-PA","BR-PE","BR-CE","BR-GO","BR-DF","BR-MT"],HD=["BR-AC","BR-AP","BR-RR","BR-SE","BR-AL"];
const pd=iso=>EZ.includes(iso)?0:HD.includes(iso)?2:1;
const CE=["BR-SP","BR-RJ","BR-DF","BR-BA","BR-CE","BR-PE","BR-MG","BR-AM","BR-RS","BR-PR","BR-PA"],CH=["BR-TO","BR-AP","BR-RR","BR-AC","BR-RO"];
const cd=iso=>CE.includes(iso)?0:CH.includes(iso)?2:1;
const ctx=info.map(x=>x.d).join("");
const DP=info.map(x=>{const t=T[x.iso];return[t[1],t[3],t[0],pd(x.iso),x.d,t[2],"brp-"+x.iso,x.c,x.sz<60?1:0]});
const DC=info.map(x=>{const t=T[x.iso];return[t[4],t[6],t[0],cd(x.iso),"",t[5],"brc-"+x.iso,pj(t[8],t[7]),0]});
fs.writeFileSync(__dirname+"/../data/brp.js","const D="+JSON.stringify(DP)+";const CTX="+JSON.stringify(ctx)+";");
fs.writeFileSync(__dirname+"/../data/brc.js","const D="+JSON.stringify(DC)+";const CTX="+JSON.stringify(ctx)+";");
console.log("estados",DP.length,"niveis",[0,1,2].map(n=>DP.filter(d=>d[3]===n).length),[0,1,2].map(n=>DC.filter(d=>d[3]===n).length),"pequenos",DP.filter(d=>d[8]).map(d=>d[0]));
