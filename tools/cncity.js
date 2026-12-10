// Gera o jogo "Maiores cidades da China" (pontos no mapa das províncias) e o registra em data/gx.json.
// A projeção é a mesma de tools/cn.js: ajusta x/y lineares a partir das capitais já projetadas em data/cnc.js.
// Depois de rodar: node tools/ck.js (cria o gêmeo de clicar).
const fs=require("fs"),R=p=>__dirname+"/../"+p;
const src=fs.readFileSync(R("tools/cn.js"),"utf8"),T=eval("("+src.slice(src.indexOf("const T={")+8,src.indexOf("};",src.indexOf("const T={"))+1)+")");
const C=eval(fs.readFileSync(R("data/cnc.js"),"utf8")+";({D,CTX})");
// regressão linear x=a*lon+b, y=c*lat+d
const fit=(xs,ys)=>{const n=xs.length,mx=xs.reduce((s,v)=>s+v,0)/n,my=ys.reduce((s,v)=>s+v,0)/n;let sxy=0,sxx=0;xs.forEach((x,k)=>{sxy+=(x-mx)*(ys[k]-my);sxx+=(x-mx)**2});const a=sxy/sxx;return[a,my-a*mx]};
const pts=C.D.map(r=>[T[r[6].slice(4)],r[7]]).filter(p=>p[0]);
const fx=fit(pts.map(p=>p[0][8]),pts.map(p=>p[1][0])),fy=fit(pts.map(p=>p[0][7]),pts.map(p=>p[1][1]));
const pj=(lat,lon)=>[Math.round(fx[0]*lon+fx[1]),Math.round(fy[0]*lat+fy[1])];
const err=Math.max(...pts.map(p=>{const q=pj(p[0][7],p[0][8]);return Math.hypot(q[0]-p[1][0],q[1]-p[1][1])}));
// [pt, en, apelidos, província (iso), lat, lon]
const CITIES=[
["Xangai","Shanghai",["Shanghai","Xanghai"],"CN-SH",31.23,121.47],["Pequim","Beijing",["Beijing","Peking","Pekin"],"CN-BJ",39.90,116.41],
["Shenzhen","Shenzhen",[],"CN-GD",22.54,114.06],["Cantão","Guangzhou",["Guangzhou","Canton","Canton"],"CN-GD",23.13,113.26],
["Chengdu","Chengdu",[],"CN-SC",30.57,104.07],["Tianjin","Tianjin",["Tientsin"],"CN-TJ",39.13,117.20],["Chongqing","Chongqing",["Chungking"],"CN-CQ",29.56,106.55],
["Wuhan","Wuhan",[],"CN-HB",30.59,114.31],["Xi'an","Xi'an",["Xian","Sian"],"CN-SN",34.34,108.94],["Hangzhou","Hangzhou",[],"CN-ZJ",30.27,120.16],
["Dongguan","Dongguan",[],"CN-GD",23.02,113.75],["Foshan","Foshan",[],"CN-GD",23.02,113.12],["Nanquim","Nanjing",["Nanjing","Nanking"],"CN-JS",32.06,118.80],
["Shenyang","Shenyang",["Mukden"],"CN-LN",41.80,123.43],["Zhengzhou","Zhengzhou",[],"CN-HA",34.75,113.63],["Qingdao","Qingdao",["Tsingtao"],"CN-SD",36.07,120.38],
["Suzhou","Suzhou",[],"CN-JS",31.30,120.59],["Changsha","Changsha",[],"CN-HN",28.23,112.94],["Harbin","Harbin",[],"CN-HL",45.80,126.53],
["Kunming","Kunming",[],"CN-YN",25.04,102.71],["Hefei","Hefei",[],"CN-AH",31.82,117.23],["Dalian","Dalian",[],"CN-LN",38.91,121.61],
["Jinan","Jinan",[],"CN-SD",36.65,117.12],["Xiamen","Xiamen",["Amoy"],"CN-FJ",24.48,118.09],["Hong Kong","Hong Kong",["Hongkong"],"HK",22.32,114.17],
["Ningbo","Ningbo",[],"CN-ZJ",29.87,121.55],["Fuzhou","Fuzhou",[],"CN-FJ",26.07,119.30],["Changchun","Changchun",[],"CN-JL",43.82,125.32],
["Shijiazhuang","Shijiazhuang",[],"CN-HE",38.04,114.51],["Urumqi","Ürümqi",["Urumchi","Urumqi"],"CN-XJ",43.83,87.62]];
const rows=CITIES.map(c=>{const t=T[c[3]];if(!t)throw new Error("sem província "+c[3]);return[c[0],c[2].filter(a=>a!==c[0]&&a!==c[1]),t[0],0,"",c[1],"cnx-"+c[1].toLowerCase().replace(/[^a-z]/g,""),pj(c[4],c[5]),0]});
const REG=[["Norte","Nordeste","Leste","Centro-Sul","Sudoeste","Noroeste"],["North","Northeast","East","South-Central","Southwest","Northwest"]];
const id="cn-cidades",name=["Maiores cidades da China","Biggest cities in China"],lim=240;
const meta={id,t:"c",name,ph:["Digite uma cidade…","Type a city…"],lim,reg:REG,zoom:1,rand:0,flatReg:0};
fs.writeFileSync(R("data/gx/"+id+".js"),"const D="+JSON.stringify(rows)+";const CTX="+JSON.stringify(C.CTX)+";const VB=[0,0,1000,1000];const META="+JSON.stringify(meta)+";");
const G=JSON.parse(fs.readFileSync(R("data/gx.json"),"utf8")).filter(g=>g.id!==id);
G.splice(G.findIndex(g=>/^cap-/.test(g.id)),0,{id,sec:"capitais",slug:["maiores-cidades-china","biggest-cities-china"],name,n:rows.length,lim,type:"c",feat:false,cc:"cn",desc:["30 das cidades mais populosas da China, de Xangai a Urumqi. Encontre todas no mapa.","30 of China's most populous cities, from Shanghai to Ürümqi. Find them all on the map."]});
fs.writeFileSync(R("data/gx.json"),JSON.stringify(G));
console.log(rows.length,"cidades; erro máximo da projeção:",err.toFixed(1),"px");
