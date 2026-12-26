// Monta a pasta duelo/nuvem/ (telas + bandeiras sem nome interno) que vai para a Cloudflare. Uso: node duelo/montar.js
const fs=require("fs"),path=require("path"),N=require("./nucleo.js"),M=require("./motor.js"),D=path.join(__dirname,"nuvem"),F=path.join(__dirname,"../node_modules/flag-icons/flags/4x3");
fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(path.join(D,"bandeiras"),{recursive:true});
for(const f of["index.html","app.js","estilo.css"])fs.copyFileSync(path.join(__dirname,"publico",f),path.join(D,f));
fs.writeFileSync(path.join(D,"base.js"),"window.B="+N.BASE(true));
const cc=new Set([...M.D.paises,...M.D.capitais].map(p=>p.cc));for(const c of cc)fs.writeFileSync(path.join(D,"bandeiras",c+".svg"),N.limpa(fs.readFileSync(path.join(F,c+".svg"),"utf8")));
console.log("nuvem/ pronta: "+cc.size+" bandeiras");
