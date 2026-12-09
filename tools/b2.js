const topo=require('topojson-client'),w=require('world-atlas/countries-50m.json'),C=require('world-countries');
const by={};C.forEach(c=>by[c.ccn3]=c);
const w10=require("world-atlas/countries-10m.json"),F10={};topo.feature(w10,w10.objects.countries).features.forEach(f=>F10[f.id]=f);
const fc=(()=>{const seen=new Map(),sz=f=>JSON.stringify(f.geometry.coordinates).length;
 for(const f of topo.feature(w,w.objects.countries).features){const o=seen.get(f.id);if(!o||sz(f)>sz(o))seen.set(f,f)&&seen.delete(o?o.id:0),seen.set(f.id,f)}
 const a=[...seen.entries()].filter(e=>typeof e[0]!=="object").map(e=>e[1]);
 const ids=new Set(a.map(f=>f.id));for(const id in F10)if(!ids.has(id)&&by[id]&&by[id].independent)a.push(F10[id]);return a})();
const EASY="BRA ARG CHL ITA JPN AUS IND MEX EGY ESP FRA MDG CAN USA CHN RUS NOR CUB ISL TUR PER COL IDN ZAF DEU GBR NZL SAU PRT GRC IRL SWE FIN UKR PHL THA VEN BOL URY MAR NGA KAZ KOR VNM IRN PAK ISR POL NLD CHE KEN ETH DZA LBY".split(" ");
const T={IDN:60,JPN:25,PHL:15,CAN:60,RUS:130,CHL:25,MYS:20,NZL:15,FJI:10,USA:0};
const X={USA:["EUA","Estados Unidos da America"],GBR:["Inglaterra","Reino Unido"],CZE:["Republica Tcheca","Chequia"],MMR:["Birmania"],CIV:["Costa do Marfim"],SWZ:["Suazilandia","Essuatini"],TLS:["Timor Leste"],COD:["Congo"],ARE:["Emirados Arabes"],MKD:["Macedonia"],PRK:["Coreia do Norte"],KOR:["Coreia do Sul"]};
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
function dp(p,t){if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;
for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}
return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]}
function ring(q,t){q=q.slice(0,-1);const h=q.length>>1;return dp(q.slice(0,h+1),t).slice(0,-1).concat(dp(q.slice(h).concat([q[0]]),t).slice(0,-1))}
const out=[],meta=[];const chaikin=q=>{const o=[];for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];o.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]])}o.push(o[0]);return o};const cnt=[0,0,0];
for(const f of fc){const c=by[f.id];if(!c||!c.independent||c.region==="Antarctic")continue;
 const cont=c.region==="Africa"?0:c.region==="Americas"?(c.subregion==="South America"?2:1):c.region==="Asia"?3:c.region==="Europe"?4:5;
 const G0=(c.area<50000&&F10[f.id])?F10[f.id].geometry:f.geometry;const G=Math.max(...(G0.type==="Polygon"?[G0.coordinates]:G0.coordinates).map(p=>p[0].length))<8?f.geometry:G0;let polys=(G.type==="Polygon"?[G.coordinates]:G.coordinates).map(p=>p[0]).sort((a,b)=>area(b)-area(a));
 const bb=r=>{const x=r.map(p=>p[0]),y=r.map(p=>p[1]);return[(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2,Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)]};
 let sx=0,sy=0;polys[0].forEach(p=>{sx+=Math.sin(p[0]*Math.PI/180);sy+=Math.cos(p[0]*Math.PI/180)});
 const cx0=Math.atan2(sx,sy)*180/Math.PI;
 const un=r=>r.map(p=>[((p[0]-cx0+540)%360)-180+cx0,p[1]]);
 const m0=bb(un(polys[0]));const cx=m0[0],cy=m0[1],mainA=area(un(polys[0]));
 const th=T[c.cca3]??Math.max(3,0.8*Math.max(m0[2],m0[3]));
 let keep=[];for(const r of polys){const u=un(r);const [bx,by2]=bb(u);if(r!==polys[0]&&(Math.max(Math.abs(bx-cx),Math.abs(by2-cy))>th||area(u)<mainA*0.003))continue;keep.push(u);if(keep.length>=30)break}
 const k=Math.cos(cy*Math.PI/180);
 let pts=keep.map(r=>r.map(p=>[p[0]*k,-p[1]]));const all=pts.flat();
 const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const s=900/Math.max(x1-x0,y1-y0),ox=(1000-(x1-x0)*s)/2,oy=(1000-(y1-y0)*s)/2;
 if(["RUS","PRT","FRA","USA","ESP","NLD","DNK"].includes(c.cca3))console.log(c.cca3,"polys",keep.length,"w",Math.round((x1-x0)*s),"h",Math.round((y1-y0)*s));
 let d="";
 for(const r of pts){let q=r.map(p=>[(p[0]-x0)*s+ox,(p[1]-y0)*s+oy]);if(q.length<5)continue;if(c.area<5000)q=chaikin(chaikin(q));q=ring(q,c.area<50000?0.45:1.3).map(p=>[Math.round(p[0]),Math.round(p[1])]);
  let rel=[],px=q[0][0],py=q[0][1];for(let i=1;i<q.length;i++){const dx=q[i][0]-px,dy=q[i][1]-py;if(dx||dy){rel.push(dx+" "+dy);px=q[i][0];py=q[i][1]}}
  if(rel.length<3)continue;d+="M"+q[0][0]+" "+q[0][1]+"l"+rel.join(" ").replace(/ -/g,"-")+"z"}
 if(!d)continue;
 const diff=EASY.includes(c.cca3)?0:(c.area>=45000?1:2);cnt[diff]++;
 const pt=c.translations.por.common;const al=[...new Set([c.name.common,...(X[c.cca3]||[])])].filter(a=>a!==pt);
 out.push([pt,al,cont,diff,d,c.name.common,c.cca2.toLowerCase()]);meta.push({a:c.cca2.toLowerCase(),c3:c.cca3,ar:c.area,b:c.borders||[],l:Object.keys(c.languages||{}),u:Object.keys(c.currencies||{})});}
require("fs").writeFileSync(__dirname+"/../data/data2.json",JSON.stringify(out));require("fs").writeFileSync(__dirname+"/../data/meta.json",JSON.stringify(meta));
console.log(out.length,cnt,JSON.stringify(out).length);
const cc=[0,0,0,0,0,0];out.forEach(o=>cc[o[2]]++);console.log(cc);
