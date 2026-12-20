// Gera os jogos "clicar no mapa" (gêmeos): roda DEPOIS de tools/world.js e tools/gx.js. Cada gêmeo é um jogo separado (id ck-*).
const fs=require("fs"),R=p=>__dirname+"/../"+p;
const G=JSON.parse(fs.readFileSync(R("data/gx.json"),"utf8")).filter(g=>!g.ck);
const CONT=[["África","América do Norte","América do Sul","Ásia","Europa","Oceania","Antártida"],["Africa","North America","South America","Asia","Europe","Oceania","Antarctica"]];
const BR=[["Norte","Nordeste","Centro-Oeste","Sudeste","Sul"],["North","Northeast","Center-West","Southeast","South"]];
const CN=[["Norte","Nordeste","Leste","Centro-Sul","Sudoeste","Noroeste"],["North","Northeast","East","South-Central","Southwest","Northwest"]];
const lim=n=>Math.max(60,Math.min(900,Math.round(n*5/30)*30));
const DESC={p:["Aparece o nome de uma região e você clica onde ela fica no mapa.","A region name appears and you click where it is on the map."],c:["Aparece o nome de uma capital e você clica onde ela fica no mapa.","A capital name appears and you click where it is on the map."],f:["Aparece o nome de um país e você clica na bandeira certa.","A country name appears and you click the right flag."]};
const out=[];
const mk=(id,sec,slug,name,n,type,cc,src,metaOver,pre)=>{const L=lim(n),nm=type==="f"?[name[0]+" — clicar na bandeira",name[1]+" — click the flag"]:[name[0]+" — clicar no mapa",name[1]+" — click on the map"];
 const meta=Object.assign({id:"ck-"+id,t:type,name:nm,ph:["",""],lim:L,ck:1},metaOver);
 fs.writeFileSync(R("data/gx/ck-"+id+".js"),pre+"const META="+JSON.stringify(meta)+";");
 out.push({id:"ck-"+id,sec,slug:[slug[0]+"-clique",slug[1]+"-click"],name:nm,n,lim:L,type,feat:false,desc:id==="cn-linguas"?["Aparece uma língua ou dialeto e você clica onde ele é falado. Onde se fala hakka?","A language or dialect appears and you click where it is spoken. Where is Hakka spoken?"]:DESC[type],cc:cc||"",ck:1,of:id})};
// jogos genéricos
G.filter(g=>g.type!=="s"&&!g.nock&&!/rand/.test(g.id)).forEach(g=>{const src=fs.readFileSync(R("data/gx/"+g.id+".js"),"utf8"),a=src.indexOf("const META="),m=JSON.parse(src.slice(a+11,src.lastIndexOf(";")));
 mk(g.id,g.sec,g.slug,g.name,g.n,g.type,g.cc,src,Object.assign({reg:m.reg,zoom:m.zoom,flatReg:m.flatReg},m.ctx?{ctx:1}:{},m.inset?{inset:m.inset}:{}),src.slice(0,a))});
// jogos antigos
const leg=[["world","shape","mundo",["paises-do-mundo","countries-of-the-world"],["Países do mundo","Countries of the world"],196,"p","",CONT,1],
 ["flags","flags","bandeiras",["bandeiras-do-mundo","world-flags"],["Bandeiras do mundo","World flags"],195,"f","",CONT,0],
 ["brp","brp","estados",["estados-do-brasil","brazilian-states"],["Estados do Brasil","Brazilian states"],27,"p","br",BR,0],
 ["brc","brc","capitais",["capitais-do-brasil","brazilian-capitals"],["Capitais do Brasil","Brazilian capitals"],27,"c","br",BR,0],
 ["cnp","cnp","estados",["provincias-da-china","provinces-of-china"],["Províncias da China","Provinces of China"],33,"p","cn",CN,0],
 ["cnc","cnc","capitais",["capitais-da-china","capitals-of-china"],["Capitais da China","Capitals of China"],33,"c","cn",CN,0]];
leg.forEach(([file,key,sec,slug,name,n,t,cc,reg,zoom])=>{const src=fs.readFileSync(R("data/"+file+".js"),"utf8");mk(key,sec,slug,name,n,t,cc,src,{reg,zoom,flatReg:0},src)});
fs.writeFileSync(R("data/gx.json"),JSON.stringify(G.concat(out)));
console.log("gêmeos",out.length);
