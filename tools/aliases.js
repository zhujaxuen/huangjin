// Normaliza nomes (pt-BR) e acrescenta apelidos (inglês, espanhol, siglas, grafias de Portugal) em data/data2.json.
// Rode: node tools/aliases.js  (idempotente) e depois node tools/world.js && node tools/gx.js
const fs=require("fs"),C=require("world-countries"),F=__dirname+"/../data/data2.json";
const D=JSON.parse(fs.readFileSync(F,"utf8")),by={};C.forEach(c=>by[c.cca2.toLowerCase()]=c);
const dn=l=>new Intl.DisplayNames(l,{type:"region"}),BR=dn("pt-BR"),PT=dn("pt-PT"),EN=dn("en"),ES=dn("es");
const key=x=>String(x).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
const KEEP={cd:"República Democrática do Congo",cg:"República do Congo",nl:"Países Baixos",mm:"Mianmar",tl:"Timor-Leste",ci:"Costa do Marfim",cz:"Tchéquia",sz:"Essuatíni",mk:"Macedônia do Norte",ba:"Bósnia e Herzegovina",tt:"Trinidad e Tobago",kn:"São Cristóvão e Névis",pg:"Papua-Nova Guiné",va:"Vaticano"};
const M={us:["EUA","USA","US","United States of America","Estados Unidos da America","America"],gb:["UK","GB","Great Britain","Grã-Bretanha","Reino Unido da Grã-Bretanha"],ae:["EAU","UAE","Emirados","Emirados Arabes"],
cd:["RDC","DRC","RD Congo","DR Congo","Congo Kinshasa","Zaire","Congo Democratic Republic","Congo"],cg:["Congo","Congo Brazzaville","Republic of the Congo"],cf:["RCA","CAR","Central African Republic","Centro Africana"],
kr:["Coreia do Sul","South Korea","Korea South","República da Coreia"],kp:["Coreia do Norte","North Korea","Korea North"],tl:["Timor Leste","Timor-Leste","East Timor","Timor Oriental","Timor"],
tr:["Turkey","Türkiye","Turkiye","Turquia"],cz:["República Tcheca","Tcheca","Czech Republic","Czechia","Chéquia","Republica Checa"],ci:["Ivory Coast","Cote d'Ivoire","Costa do Marfim"],
kn:["Saint Kitts","St Kitts","São Cristóvão","Sao Cristovao","Cristovao","Kitts e Nevis","Saint Kitts and Nevis","Kitts","San Cristóbal"],lc:["Santa Lúcia","St Lucia","Saint Lucia","Lucia"],vc:["São Vicente","Saint Vincent","St Vincent","Vicente"],
ag:["Antígua","Antigua","Antigua and Barbuda","Antígua e Barbuda"],tt:["Trinidad","Trinidade e Tobago","Trinidad and Tobago"],st:["São Tomé","Sao Tome","Sao Tome and Principe","São Tomé e Príncipe"],cv:["Cabo Verde","Cape Verde"],
sb:["Ilhas Salomão","Solomon Islands","Salomão","Salomao"],mh:["Ilhas Marshall","Marshall Islands","Marshall"],fm:["Micronésia","Micronesia","Estados Federados da Micronésia"],
ba:["Bosnia","Bósnia","Bosnia and Herzegovina","Bósnia e Herzegovina","Bosnia Herzegovina","Bosnia e Herzegovina","Bosnia-Herzegovina"],mk:["Macedônia","Macedonia","North Macedonia","Macedónia do Norte"],
sz:["Suazilândia","Eswatini","Swaziland"],mm:["Burma","Birmânia","Myanmar","Mianmar"],nl:["Holanda","Netherlands","Holland","Países Baixos"],by:["Belarus","Bielorrússia","Bielo-Rússia"],
va:["Vatican","Vatican City","Cidade do Vaticano","Santa Sé","Holy See"],gm:["Gambia","The Gambia"],sa:["Arábia Saudita","Saudi Arabia","Arabia Saudita"],pg:["PNG","Papua Nova Guiné","Papua New Guinea"],
do:["República Dominicana","Dominican Republic"],bn:["Brunei Darussalam"],lk:["Ceilão","Ceylon"],ir:["Irã","Irão","Iran"],ye:["Iêmen","Iémen","Yemen"],ph:["Filipinas","Philippines"],la:["Laos"],
nz:["NZ","Nova Zelandia"],za:["RSA","South Africa"],ru:["Russia","Rússia"],cn:["PRC","República Popular da China"],jp:["Japao"],ch:["Switzerland","Suíça","Suica"],se:["Sweden","Suécia"],dk:["Denmark","Dinamarca"],sy:["Siria","Syria"],
mc:["Monaco","Mônaco","Mónaco"],bh:["Bahrain","Bahrein","Barein"],kh:["Camboja","Cambodia"],mv:["Maldivas","Maldives"],ls:["Lesoto","Lesotho"],mu:["Maurício","Mauritius","Mauricio"],gw:["Guiné Bissau","Guine-Bissau","Guinea-Bissau","Guinea Bissau"],gq:["Guiné Equatorial","Equatorial Guinea"],pw:["Palau","Palaos"],ws:["Samoa","Samoa Ocidental"],dm:["Dominica"],gd:["Granada","Grenada"],bb:["Barbados"]};
D.forEach(r=>{const c=r[6],cc=c.toUpperCase();let nm=KEEP[c]||BR.of(cc);const old=r[0];const al=new Set([old,PT.of(cc),BR.of(cc),EN.of(cc),ES.of(cc),r[5]].concat(r[1]||[]).concat(M[c]||[]));
 const x=by[c];if(x){al.add(x.name.common);al.add(x.name.official);(x.altSpellings||[]).forEach(a=>al.add(a));[x.translations.por,x.translations.spa].forEach(t=>{if(t){al.add(t.common);al.add(t.official)}})}
 r[0]=nm;const seen=new Set([key(nm)]);r[1]=[...al].filter(a=>a&&(key(a).length>=3||key(a)==="uk")).filter(a=>{const k=key(a);if(!k||seen.has(k))return false;seen.add(k);return true})});
// remove apelidos que coincidem com o nome principal de OUTRO país
const prim={};D.forEach(r=>prim[key(r[0])]=r[6]);D.forEach(r=>{r[1]=r[1].filter(a=>{const p=prim[key(a)];return !p||p===r[6]})});
const cnt={};D.forEach(r=>new Set(r[1].map(key)).forEach(k=>cnt[k]=(cnt[k]||0)+1));
D.forEach(r=>{const man=new Set((M[r[6]]||[]).map(key));r[1]=r[1].filter(a=>cnt[key(a)]<2||man.has(key(a)))});

fs.writeFileSync(F,JSON.stringify(D));console.log("ok",D.length,D.find(r=>r[6]==="ba")[1].slice(0,8));
