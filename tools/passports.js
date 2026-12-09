// Gera data/pass.js a partir do passport-index-dataset (MIT, ilyankou; fonte: passportindex.org; atualizado 2025-01-12).
const fs=require("fs");const D=JSON.parse(fs.readFileSync(__dirname+"/../data/data2.json","utf8"));
const csv=fs.readFileSync(process.argv[2]||"/tmp/pm.csv","utf8").trim().split("\n").slice(1).map(l=>l.split(","));
const names={};D.forEach(r=>names[r[6].toUpperCase()]=[r[0],r[5]]);
const UN={TW:["Taiwan","Taiwan"],HK:["Hong Kong","Hong Kong"],MO:["Macau","Macao"],PS:["Palestina","Palestine"],XK:["Kosovo","Kosovo"]};
const OFF=Object.keys(names).sort((a,b)=>names[a][0].localeCompare(names[b][0],"pt"));Object.assign(names,UN);
const O=[...OFF,...Object.keys(UN)];
const idx=Object.fromEntries(O.map((c,i)=>[c,i]));
const code=v=>/^\d+$/.test(v)||v==="visa free"?"f":v==="visa on arrival"?"a":v==="e-visa"?"e":v==="eta"?"t":v==="visa required"?"v":v==="no admission"?"x":v==="-1"?"-":"?";
const M={};O.forEach(c=>M[c]=Array(O.length).fill("?"));
csv.forEach(([p,d,r])=>{if(idx[p]!==undefined&&idx[d]!==undefined)M[p][idx[d]]=code(r)});
O.forEach(c=>{M[c][idx[c]]="-";M[c]=M[c].join("")});
const bad=O.filter(c=>/\?/.test(M[c].replace(/\?/g,"?")));
fs.writeFileSync(__dirname+"/../data/pass.js","const PASS="+JSON.stringify({u:"2025-01-12",x:Object.keys(UN).map(c=>O.indexOf(c)),o:O.map(c=>c.toLowerCase()),n:O.map(c=>names[c]),m:O.map(c=>M[c])})+";\n");
console.log("passports",O.length,"unknown cells",O.reduce((a,c)=>a+(M[c].match(/\?/g)||[]).length,0));
