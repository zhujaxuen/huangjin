// Correções dos jogos de estados/regiões (adm-*): tira as linhas sem nome do Natural Earth (não dava para completar o jogo)
// e conserta nomes. Usado pelo tools/gx.js ao gerar; sozinho corrige os dados prontos: node tools/admfix.js && node tools/ck.js (idempotente)
const fs=require("fs"),path=require("path");
// código: [PT, EN, o nome antigo estava errado e não deve valer]
const FIX={
"IR-northkhorasan":["Khorasan do Norte","North Khorasan",1],"IR-razavikhorasan":["Khorasan Razavi","Razavi Khorasan",1],"IR-southkhorasan":["Khorasan do Sul","South Khorasan",1],
"IR-tehran":["Teerã","Tehran"],"IR-esfahan":["Isfahan","Isfahan"],
// três províncias do Vietnã vinham com o nome da região onde ficam
"VN-ongnambo":["Dong Nai","Đồng Nai",1],"VN-ongbac":["Bac Kan","Bắc Kạn",1],"VN-ongbangsonghong":["Hung Yen","Hưng Yên",1],
"SE-jamtland":["Jämtland","Jämtland"],"SE-varmland":["Värmland","Värmland"],"SE-vastragotaland":["Västra Götaland","Västra Götaland"],"SE-uppsala":["Uppsala","Uppsala"],
"SE-sodermanland":["Södermanland","Södermanland"],"SE-ostergotland":["Östergötland","Östergötland"],"SE-kalmar":["Kalmar","Kalmar"],"SE-halland":["Halland","Halland"],"SE-jonkoping":["Jönköping","Jönköping"],
"CH-jura":["Jura","Jura"],"CL-laaraucania":["Araucanía","Araucanía"],"UA-transcarpathia":["Transcarpátia","Zakarpattia"],"UA-chernihiv":["Chernihiv","Chernihiv"],
"ZA-free":["Estado Livre","Free State"],"DE-bremen":["Bremen","Bremen"],"DE-sachsen":["Saxônia","Saxony"],
"MX-distritofederal":["Cidade do México","Mexico City",1],"MX-coahuila":["Coahuila","Coahuila"],
"AR-larioja":["La Rioja","La Rioja"],"AR-cordoba":["Córdoba","Córdoba"],
"PE-madrededios":["Madre de Dios","Madre de Dios"],"PE-lalibertad":["La Libertad","La Libertad"],"PE-cusco":["Cusco","Cusco"],
"CO-laguajira":["La Guajira","La Guajira"],"CO-sanandresyprovidencia":["San Andrés e Providencia","San Andrés and Providencia"],
"VE-distritocapital":["Distrito Capital","Capital District"],
"CA-quebec":["Quebec","Quebec"],"US-newjersey":["Nova Jersey","New Jersey"],
"KZ-astana":["Astana","Astana"],"KZ-southkazakhstan":["Turquistão","Turkistan"],
"RU-yevrey":["Oblast Autônomo Judaico","Jewish Autonomous Oblast"],"RU-chechnya":["Chechênia","Chechen Republic"],
"IN-andhrapradesh":["Andhra Pradesh","Andhra Pradesh"],"IN-karnataka":["Karnataka","Karnataka"],"IN-delhi":["Délhi","Delhi"],
"PL-lesserpoland":["Pequena Polônia","Lesser Poland Voivodeship"],"PL-greaterpoland":["Grande Polônia","Greater Poland Voivodeship"],
"TH-bangkokmetropolis":["Bangkok","Bangkok"],"SA-aljawf":["Al Jawf","Al-Jawf"]};
const fix=D=>D.filter(d=>d[0]&&d[5]).map(d=>{const f=FIX[d[6]];if(!f||(d[0]===f[0]&&d[5]===f[1]))return d;
 const old=[d[0],d[5]],al=(d[1]||[]).filter(x=>!(f[2]&&old.includes(x)));if(!f[2])al.push(...old);
 const r=d.slice();r[0]=f[0];r[5]=f[1];r[1]=[...new Set([...al,f[1],f[0]])];return r});
// "Digite um estado…", "Digite uma província…"
const ph=s=>"Digite "+(/(a|ão)$/.test(s)&&s!=="cantão"?"uma ":"um ")+s+"…";
module.exports={fix,ph,FIX};
if(require.main===module){
 const R=p=>path.join(__dirname,"..",p),G=JSON.parse(fs.readFileSync(R("data/gx.json"),"utf8")),used=new Set();
 for(const f of fs.readdirSync(R("data/gx"))){if(!/^(adm-|q-2l-eua)/.test(f))continue;const p=R("data/gx/"+f),s=fs.readFileSync(p,"utf8");
  const m=s.match(/const D=(\[[\s\S]*?\]);(?=const )/),D=JSON.parse(m[1]),N=fix(D);D.forEach(d=>used.add(d[6]));
  const out=s.replace(m[0],()=>"const D="+JSON.stringify(N)+";").replace(/Digite um\(a\) ([^…"]+)…/,(_,x)=>ph(x));
  const g=G.find(x=>x.id===f.slice(0,-3));let o2=out;
  if(g&&N.length!==D.length){const lim=Math.max(120,Math.min(900,Math.round(N.length*7/30)*30));/* mesma conta do gx.js */g.n=N.length;g.lim=lim;g.desc=g.desc.map(x=>x.replace(String(D.length),String(N.length)));o2=o2.replace(/"lim":\d+/,'"lim":'+lim)}
  if(o2!==s){fs.writeFileSync(p,o2);console.log(f,D.length+" → "+N.length,N.filter((d,i)=>{const a=D.find(x=>x[6]===d[6]);return a[0]!==d[0]||a[5]!==d[5]}).map(d=>d[0]).join(", "))}}
 fs.writeFileSync(R("data/gx.json"),JSON.stringify(G));
 const x=Object.keys(FIX).filter(k=>!used.has(k));if(x.length)console.log("códigos sem uso:",x.join(" "))}
