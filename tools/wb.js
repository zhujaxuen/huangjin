// População e PIB (data/hl.json) com os dados abertos do Banco Mundial (CC BY 4.0). Uso: node tools/wb.js <pasta com SP.POP.TOTL.json e NY.GDP.MKTP.CD.json>
// Arquivos: https://api.worldbank.org/v2/country/all/indicator/<código>?format=json&per_page=400&mrnev=1 (o valor mais recente de cada país)
// Sem dado no Banco Mundial (ou mais velho que o que já havia), o valor antigo fica: Vaticano, PIB da Coreia do Norte, Iêmen, Sudão do Sul e Eritreia.
// Depois: node tools/gxworld.js && node tools/extra.js && node tools/reproj.js && node tools/ck.js (os jogos de ranking usam estes números).
const fs=require("fs"),path=require("path"),P=process.argv[2],F=__dirname+"/../data/hl.json",H=JSON.parse(fs.readFileSync(F,"utf8"));
const get=c=>{const j=JSON.parse(fs.readFileSync(path.join(P,c+".json"),"utf8")),o={};j[1].forEach(r=>o[r.country.id.toLowerCase()]=[+r.date,r.value]);return o};
const pop=get("SP.POP.TOTL"),gdp=get("NY.GDP.MKTP.CD"),old=[];
H.forEach(h=>{const p=pop[h[0]],g=gdp[h[0]];if(p&&p[0]>=2020)h[4]=Math.round(p[1]);else old.push(h[0]+" população");if(g&&g[0]>=2020)h[5]=Math.round(g[1]/1e6);else old.push(h[0]+" PIB")});
fs.writeFileSync(F,JSON.stringify(H));console.log(H.length,"países; ficaram com o valor antigo:",old.join(", "));
