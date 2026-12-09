// gera hl-data.js: [cca2, nomePt, nomeEn, areaKm2, populacao, PIB(US$ milhões)]
const fs=require("fs"),M=require("../data/meta.json"),D=require("../data/data2.json");
const g=JSON.parse(fs.readFileSync(process.env.NE50||"/tmp/ne/ne50.geojson","utf8")),by={};
g.features.forEach(f=>{const p=f.properties;for(const k of[p.ADM0_A3,p.ISO_A3_EH,p.ISO_A3])if(k&&k!=="-99")by[k]=by[k]||p});
const rows=[];let miss=[];
M.forEach((m,i)=>{const p=by[m.c3];if(!p){miss.push(m.c3);return}
 const pop=+p.POP_EST||0,gdp=+p.GDP_MD||0;rows.push([D[i][6],D[i][0],D[i][5],Math.round(m.ar)||0,pop,gdp])});
fs.writeFileSync(__dirname+"/../data/hl.json",JSON.stringify(rows));
console.log(rows.length,"sem match:",miss.join(","),"gdp0:",rows.filter(r=>!r[5]).length,"pop0:",rows.filter(r=>!r[4]).length,"area0:",rows.filter(r=>!r[3]).length);
