// Capital e população das fichas do Atlas (/paises/...). Nomes das capitais: os mesmos do jogo "Capitais do mundo"
// (data/gx/cap-world.js); população: data/hl.json (Natural Earth, quase tudo de 2019).
const fs=require("fs"),path=require("path"),R=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const W={},P={};
JSON.parse(R("data/gx/cap-world.js").match(/const D=(\[[\s\S]*?\]);/)[1]).forEach(d=>W[d[6].slice(4)]=[d[0],d[5]]);
JSON.parse(R("data/hl.json")).forEach(r=>P[r[0]]=r[4]);
// países em que só o nome do jogo não basta: [pt, en, observação pt, observação en]
const X={
 bj:[["Porto-Novo","Porto-Novo"]],ci:[["Yamoussoukro","Yamoussoukro"]],tz:[["Dodoma","Dodoma"]],us:[["Washington, D.C.","Washington, D.C."]],
 bo:[["Sucre","Sucre","constitucional","constitutional"],["La Paz","La Paz","sede do governo","seat of government"]],
 za:[["Pretória","Pretoria","executiva","executive"],["Cidade do Cabo","Cape Town","legislativa","legislative"],["Bloemfontein","Bloemfontein","judiciária","judicial"]],
 sz:[["Mbabane","Mbabane","administrativa","administrative"],["Lobamba","Lobamba","legislativa","legislative"]],
 lk:[["Sri Jayawardenepura Kotte","Sri Jayawardenepura Kotte","legislativa","legislative"],["Colombo","Colombo","executiva e judiciária","executive and judicial"]],
 nr:[["Yaren","Yaren","sede do governo","seat of government"]],
 // decreto de 2 de janeiro de 2026; a mudança dos ministérios é aos poucos
 gq:[["Ciudad de la Paz","Ciudad de la Paz","desde 2026","since 2026"],["Malabo","Malabo","até 2026","until 2026"]]};
const capital=(l,cc)=>{const k=l==="en"?1:0;return(X[cc]||(W[cc]?[W[cc]]:[])).map(c=>[c[k],c[k+2]||""])};
// 3 algarismos significativos: "14,6 milhões", "1,4 bilhão", "113.800"
const population=(l,cc)=>{const n=P[cc];if(!(n>0))return"";const v=+n.toPrecision(3),en=l==="en",f=x=>new Intl.NumberFormat(en?"en-US":"pt-BR").format(x);
 if(v>=1e9)return f(v/1e9)+(en?" billion people":v<2e9?" bilhão de habitantes":" bilhões de habitantes");
 if(v>=1e6)return f(v/1e6)+(en?" million people":v<2e6?" milhão de habitantes":" milhões de habitantes");
 return f(v)+(en?" people":" habitantes")};
module.exports={capital,population};
