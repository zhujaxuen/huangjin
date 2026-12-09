const fs=require("fs"),topo=require("topojson-client"),w10=require("world-atlas/countries-10m.json");
const g=JSON.parse(fs.readFileSync("/tmp/ne1.geojson","utf8")).features.filter(f=>f.properties.adm0_a3==="CHN"&&f.properties.iso_3166_2!=="CN-X01~");
const c10=topo.feature(w10,w10.objects.countries).features;
const sar=n=>c10.find(f=>f.properties.name&&f.properties.name.startsWith(n));
const T={ // iso:[regiao,pt,en,alias,capPt,capEn,capAlias,lat,lon]
"CN-BJ":[0,"Pequim","Beijing",["Beijing"],"Pequim","Beijing",["Beijing"],39.90,116.41],"CN-TJ":[0,"Tianjin","Tianjin",[],"Tianjin","Tianjin",[],39.13,117.20],
"CN-HE":[0,"Hebei","Hebei",[],"Shijiazhuang","Shijiazhuang",[],38.04,114.51],"CN-SX":[0,"Shanxi","Shanxi",[],"Taiyuan","Taiyuan",[],37.87,112.55],
"CN-NM":[0,"Mongólia Interior","Inner Mongolia",["Nei Mongol"],"Hohhot","Hohhot",["Huhehaote"],40.84,111.75],
"CN-LN":[1,"Liaoning","Liaoning",[],"Shenyang","Shenyang",[],41.80,123.43],"CN-JL":[1,"Jilin","Jilin",[],"Changchun","Changchun",[],43.82,125.32],"CN-HL":[1,"Heilongjiang","Heilongjiang",[],"Harbin","Harbin",[],45.80,126.53],
"CN-SH":[2,"Xangai","Shanghai",["Shanghai"],"Xangai","Shanghai",["Shanghai"],31.23,121.47],"CN-JS":[2,"Jiangsu","Jiangsu",[],"Nanquim","Nanjing",["Nanjing"],32.06,118.80],
"CN-ZJ":[2,"Zhejiang","Zhejiang",[],"Hangzhou","Hangzhou",[],30.27,120.16],"CN-AH":[2,"Anhui","Anhui",[],"Hefei","Hefei",[],31.82,117.23],
"CN-FJ":[2,"Fujian","Fujian",[],"Fuzhou","Fuzhou",[],26.07,119.30],"CN-JX":[2,"Jiangxi","Jiangxi",[],"Nanchang","Nanchang",[],28.68,115.86],"CN-SD":[2,"Shandong","Shandong",[],"Jinan","Jinan",[],36.65,117.00],
"CN-HA":[3,"Henan","Henan",[],"Zhengzhou","Zhengzhou",[],34.75,113.62],"CN-HB":[3,"Hubei","Hubei",[],"Wuhan","Wuhan",[],30.59,114.31],"CN-HN":[3,"Hunan","Hunan",[],"Changsha","Changsha",[],28.23,112.94],
"CN-GD":[3,"Guangdong","Guangdong",[],"Cantão","Guangzhou",["Guangzhou","Canton","Cantao"],23.13,113.26],"CN-GX":[3,"Guangxi","Guangxi",[],"Nanning","Nanning",[],22.82,108.37],"CN-HI":[3,"Hainan","Hainan",[],"Haikou","Haikou",[],20.04,110.20],
"HK":[3,"Hong Kong","Hong Kong",[],"Hong Kong","Hong Kong",[],22.32,114.17],"MO":[3,"Macau","Macau",["Macao"],"Macau","Macau",["Macao"],22.20,113.54],
"CN-CQ":[4,"Chongqing","Chongqing",[],"Chongqing","Chongqing",[],29.56,106.55],"CN-SC":[4,"Sichuan","Sichuan",["Sujuão","Sichuão"],"Chengdu","Chengdu",[],30.57,104.07],
"CN-GZ":[4,"Guizhou","Guizhou",[],"Guiyang","Guiyang",[],26.65,106.63],"CN-YN":[4,"Yunnan","Yunnan",[],"Kunming","Kunming",[],25.04,102.71],"CN-XZ":[4,"Tibete","Tibet",["Xizang"],"Lassa","Lhasa",["Lhasa"],29.65,91.12],
"CN-SN":[5,"Shaanxi","Shaanxi",[],"Xi’an","Xi’an",["Xian","Xi'an"],34.34,108.94],"CN-GS":[5,"Gansu","Gansu",[],"Lanzhou","Lanzhou",[],36.06,103.83],"CN-QH":[5,"Qinghai","Qinghai",[],"Xining","Xining",[],36.62,101.78],
"CN-NX":[5,"Ningxia","Ningxia",[],"Yinchuan","Yinchuan",[],38.49,106.23],"CN-XJ":[5,"Xinjiang","Xinjiang",["Sinquião","Sinkiang"],"Urumqi","Urumqi",["Urumchi"],43.83,87.62]};
const feats=g.map(f=>[f.properties.iso_3166_2,f.geometry]);feats.push(["HK",sar("Hong Kong").geometry],["MO",sar("Macao").geometry]);
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
function dp(p,t){if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;
for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}
return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]}
const ring=(q,t)=>{q=q.slice(0,-1);const h=q.length>>1;return dp(q.slice(0,h+1),t).slice(0,-1).concat(dp(q.slice(h).concat([q[0]]),t).slice(0,-1))};
const K=Math.cos(35*Math.PI/180);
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
const rank=[...info].sort((a,b)=>b.ar-a.ar).map(x=>x.iso);
const pd=iso=>["CN-BJ","CN-SH","CN-HI","HK"].includes(iso)||rank.indexOf(iso)<8?0:rank.indexOf(iso)<19?1:2;
const ce=["CN-BJ","CN-SH","HK","CN-GD","CN-TJ","CN-CQ","CN-XZ"],cm=["CN-SC","CN-SN","CN-JS","CN-HB","CN-ZJ","CN-XJ","MO","CN-LN","CN-HL","CN-HN","CN-FJ","CN-HA"];
const cd=iso=>ce.includes(iso)?0:cm.includes(iso)?1:2;
const ctx=info.map(x=>x.d).join("");
const DP=info.map(x=>{const t=T[x.iso];return[t[1],t[3],t[0],pd(x.iso),x.d,t[2],"cnp-"+x.iso,x.c,x.sz<70?1:0]});
const DC=info.map(x=>{const t=T[x.iso];return[t[4],t[6],t[0],cd(x.iso),"",t[5],"cnc-"+x.iso,pj(t[8],t[7]),0]});
fs.writeFileSync(__dirname+"/../data/cnp.js","const D="+JSON.stringify(DP)+";const CTX="+JSON.stringify(ctx)+";");
fs.writeFileSync(__dirname+"/../data/cnc.js","const D="+JSON.stringify(DC)+";const CTX="+JSON.stringify(ctx)+";");
console.log("entradas",DP.length,"tamanho ctx",ctx.length,"niveis provincias",[0,1,2].map(n=>DP.filter(d=>d[3]===n).length),"capitais",[0,1,2].map(n=>DC.filter(d=>d[3]===n).length));
console.log("HK",DP.find(d=>d[0]==="Hong Kong").slice(7),"dot Lassa",DC.find(d=>d[0]==="Lassa")[7]);
