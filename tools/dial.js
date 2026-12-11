// Línguas e dialetos da China por condado → data/cn-dial.json (lido por tools/extra.js no jogo cn-linguas).
// Fonte dos condados: geoBoundaries CHN ADM2 (domínio público, PDDL; origem NASMG/Revolutionary GIS).
// Baixar geoBoundaries-CHN-ADM2_simplified.geojson e rodar: node tools/dial.js /caminho/do/arquivo.geojson
// As regras abaixo são uma simplificação dos mapas de grupos dialetais (Language Atlas of China):
// cada condado recebe o grupo pela província e pela posição (lon/lat). Taiwan fica de fora.
const fs=require("fs"),R=p=>__dirname+"/../"+p;
const G=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const load=f=>new Function(fs.readFileSync(R(f),"utf8")+";return{D}")();
// projeção igual à de tools/extra.js (lineares ajustados pelas capitais de data/cnc.js)
const src=fs.readFileSync(R("tools/cn.js"),"utf8"),T=eval("("+src.slice(src.indexOf("const T={")+8,src.indexOf("};",src.indexOf("const T={"))+1)+")");
const C=load("data/cnc.js"),CP=load("data/cnp.js");
const fit=(xs,ys)=>{const n=xs.length,mx=xs.reduce((s,v)=>s+v,0)/n,my=ys.reduce((s,v)=>s+v,0)/n;let sxy=0,sxx=0;xs.forEach((x,k)=>{sxy+=(x-mx)*(ys[k]-my);sxx+=(x-mx)**2});const a=sxy/sxx;return[a,my-a*mx]};
const pts=C.D.map(r=>[T[r[6].slice(4)],r[7]]).filter(p=>p[0]);
const fx=fit(pts.map(p=>p[0][8]),pts.map(p=>p[1][0])),fy=fit(pts.map(p=>p[0][7]),pts.map(p=>p[1][1]));
const pj=([lon,lat])=>[fx[0]*lon+fx[1],fy[0]*lat+fy[1]];
// contornos das províncias (M absoluto, l relativo, z) para achar a província de cada condado
const PR=CP.D.map(r=>{const rings=[];let cur=null,x=0,y=0;const re=/([Mlz])([^Mlz]*)/g;let m;while((m=re.exec(r[4]))){const n=(m[2].match(/-?\d*\.?\d+/g)||[]).map(Number);
  if(m[1]==="M"){x=n[0];y=n[1];cur=[[x,y]];rings.push(cur);for(let i=2;i+1<n.length;i+=2){x+=n[i];y+=n[i+1];cur.push([x,y])}}else if(m[1]==="l"){for(let i=0;i+1<n.length;i+=2){x+=n[i];y+=n[i+1];cur.push([x,y])}}}
  return[r[6].replace(/^cnp-(CN-)?/,""),rings]});
const inR=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const prov=p=>{let best=null,bd=1e9;for(const[k,rs]of PR){let n=0;rs.forEach(r=>{if(inR(p,r))n++});if(n%2)return k;
  rs.forEach(r=>r.forEach(q=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;best=k}}))}return best};
const polys=f=>f.geometry.type==="Polygon"?[f.geometry.coordinates]:f.geometry.coordinates;
const cen=f=>{let best=null,ba=-1;polys(f).forEach(p=>{const r=p[0];let a=0,sx=0,sy=0;for(let i=0,j=r.length-1;i<r.length;j=i++){const c=r[j][0]*r[i][1]-r[i][0]*r[j][1];a+=c;sx+=(r[j][0]+r[i][0])*c;sy+=(r[j][1]+r[i][1])*c}if(Math.abs(a)>ba){ba=Math.abs(a);best=[sx/(3*a),sy/(3*a)]}});return best};
// ---- grupos (ordem = ordem da lista no jogo)
const L=[
 ["man","Mandarim","Mandarin",["Putonghua","Mandarin","Guanhua"],0],
 ["yue","Cantonês","Cantonese",["Yue","Cantones","Cantonese"],0],
 ["wu","Wu","Wu",["Xangaines","Shanghainese","Xangainês"],0],
 ["min","Min","Min",["Hokkien","Minnan","Min Nan","Teochew","Hainanes","Hainanese"],0],
 ["hak","Hakka","Hakka",["Kejia","Haca"],0],
 ["gan","Gan","Gan",[],0],
 ["xia","Xiang","Xiang",["Hunanes","Hunanese"],0],
 ["jin","Jin","Jin",[],0],
 ["hui","Hui","Hui",["Huizhou","Hui de Huizhou","Huizhou Chinese"],0],
 ["pin","Pinghua","Pinghua",[],0],
 ["tib","Tibetano","Tibetan",["Tibetan","Tibetano"],1],
 ["uig","Uigur","Uyghur",["Uyghur","Uigure","Uighur","Uygur"],1],
 ["kaz","Cazaque","Kazakh",["Kazakh","Cazaque","Kazak"],1],
 ["mon","Mongol","Mongolian",["Mongolian","Mongol"],1],
 ["zhu","Zhuang","Zhuang",[],1],
 ["kor","Coreano","Korean",["Korean","Coreano"],1]];
const rule=(pv,x,y)=>{switch(pv){
 case"XZ":return"tib";
 case"QH":return x>100.9&&y>35.5&&y<37.6?"man":"tib";
 case"SC":return(x<102.3&&y>27.8)||(x<103.3&&y>31.4)?"tib":"man";
 case"GS":return x<103.6&&x>101.4&&y>33.4&&y<35.4?"tib":"man";
 case"YN":return x<100&&y>27.4?"tib":x>104&&y<24.4?"zhu":"man";
 case"XJ":return y>43.6&&x>84.3&&x<89.6?"man":(y>43&&x<84.3)||(y>46.3&&x>85.5)?"kaz":"uig";
 case"NM":return x<106.5?"mon":y>=42.3&&x<119.5?"mon":x>=119.5||(y<42.3&&x>=114)?"man":"jin";
 case"JL":return x>128.6&&y>42.2&&y<44.6?"kor":"man";
 case"HE":return(x<115.5&&y>40.2)||(x<114.3&&y>37.5&&y<38.8)||(x<114.2&&y<37)?"jin":"man";
 case"SX":return y<36.4&&x<112.2?"man":"jin";
 case"SN":return y>36.6?"jin":"man";
 case"HA":return y>34.95&&x<114.6?"jin":"man";
 case"JS":return(y<32.1&&x>119.3)||(y<32.2&&x>121.2)?"wu":"man";
 case"SH":return"wu";
 case"ZJ":return x<119.35&&y>29.4&&y<29.9?"hui":y<27.6&&x>120.3?"min":"wu";
 case"AH":return x>117.7&&x<118.95&&y>29.4&&y<30.45?"hui":x>118.7&&y>30.3&&y<31.3?"wu":y<30.6&&x<117.2?"gan":"man";
 case"JX":return y<26.5?"hak":x>117.6&&y>29?"hui":x>117.7&&y<28.8&&y>28.1?"wu":"gan";
 case"FJ":return x<116.9&&y<26.4?"hak":x<117.6&&y>26.6?"gan":"min";
 case"GD":return(x>=115.25&&y<23.8)||(y<21.4&&x<110.6)?"min":(y>=23.8&&x>=115.3)||(x>=114.4&&y>=23.3)||y>=24.3||(x>=114.35&&y>=22.5&&x<115.25)?"hak":"yue";
 case"HK":case"MO":return"yue";
 case"GX":return x>108.1&&x<109.3&&y>22.6&&y<23.3?"pin":x>110.5&&y>25.45?"xia":(y<22.3&&x>107.9)||(x>108.9&&y<24)||(x>110.9&&y<24.6)?"yue":x<108.4?"zhu":"man";
 case"HN":return x>113.4&&y>26.6&&y<28.8?"gan":(x<110.4)||(y>28.6&&x<112.2)||(y<26&&x>112.5)?"man":"xia";
 case"HB":return(y<30&&x>113.8)||(y<30.2&&x>114.6)?"gan":"man";
 case"HI":return"min";
 default:return"man"}};
// ---- atribui cada condado
const cnt={};const feats=[];G.features.forEach(f=>{const c=cen(f);if(c[0]>120&&c[1]<25.35&&c[1]>21.8)return; // Taiwan
 const pv=prov(pj(c)),k=rule(pv,c[0],c[1]);cnt[k]=(cnt[k]||0)+1;feats.push([f,k])});
// ---- dissolve: arestas internas (que aparecem nos dois sentidos dentro do grupo) somem; o resto vira anéis
const Q=p=>p[0].toFixed(5)+","+p[1].toFixed(5);
const dissolve=fs_=>{const E=new Map();fs_.forEach(f=>polys(f).forEach(p=>p.forEach(r=>{for(let i=0;i+1<r.length;i++){const a=Q(r[i]),b=Q(r[i+1]);if(a===b)continue;const rk=b+">"+a;if(E.has(rk)){E.delete(rk)}else E.set(a+">"+b,[r[i],r[i+1],a,b])}})));
 const out=new Map();for(const v of E.values()){if(!out.has(v[2]))out.set(v[2],[]);out.get(v[2]).push(v)}
 const rings=[];for(const[st,arr]of out){while(arr.length){let e=arr.pop();const ring=[e[0]];let guard=0;while(guard++<1e6){ring.push(e[1]);if(e[3]===st)break;const nx=out.get(e[3]);if(!nx||!nx.length)break;e=nx.pop()}if(ring.length>3)rings.push(ring)}}
 return rings};
// Douglas-Peucker em coordenadas projetadas
const dp=(pts,eps)=>{if(pts.length<3)return pts;let md=0,mi=0;const[a,b]=[pts[0],pts[pts.length-1]],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;
 for(let i=1;i<pts.length-1;i++){const p=pts[i];let d;if(!L2)d=Math.hypot(p[0]-a[0],p[1]-a[1]);else{const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2));d=Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}if(d>md){md=d;mi=i}}
 return md>eps?dp(pts.slice(0,mi+1),eps).slice(0,-1).concat(dp(pts.slice(mi),eps)):[a,b]};
const area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(s/2)};
const path=rings=>rings.map(r=>{const q=r.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]);let s="M"+q[0][0]+" "+q[0][1]+"l",x=q[0][0],y=q[0][1];const parts=[];for(let i=1;i<q.length;i++){const dx=Math.round((q[i][0]-x)*10)/10,dy=Math.round((q[i][1]-y)*10)/10;if(!dx&&!dy)continue;parts.push(dx+" "+dy);x+=dx;y+=dy}return s+parts.join(" ").replace(/ -/g,"-")+"z"}).join("");
const res=L.map(([k,pt,en,al,rg])=>{const fsK=feats.filter(x=>x[1]===k).map(x=>x[0]);if(!fsK.length)return null;
 let rings=dissolve(fsK).map(r=>r.map(pj)).map(r=>{const s=dp(r.concat([r[0]]),0.45);return s.slice(0,-1)}).filter(r=>r.length>2&&area(r)>0.6);
 const big=rings.reduce((m,r)=>area(r)>area(m)?r:m,rings[0]);let sx=0,sy=0;big.forEach(p=>{sx+=p[0];sy+=p[1]});
 return{k,pt,en,al,rg,d:path(rings),xy:[Math.round(sx/big.length),Math.round(sy/big.length)],n:fsK.length}}).filter(Boolean);
fs.writeFileSync(R("data/cn-dial.json"),JSON.stringify(res));
console.log(res.map(r=>r.pt+" "+r.n+" ("+Math.round(r.d.length/1024)+" KB)").join(", "),"| total",Math.round(JSON.stringify(res).length/1024),"KB");
