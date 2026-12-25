// Nomes dos estados/províncias em "Países que visitei" (data/visit.js). O Natural Earth traz nomes cortados ("Federal", "Judaico"),
// repetidos (dois "Moscou", dois "Altai", dois "Washington"), de Portugal ("Quebeque") ou com prefixo só em alguns ("Estado de São Paulo").
// Usado pelo tools/visit.js ao gerar; sozinho corrige os dados prontos: node tools/visitfix.js (idempotente). Os ids não mudam (estão salvos no navegador de quem usa).
const fs=require("fs"),path=require("path");
// id: [PT, EN, ES]; nome chinês em português com o pinyin entre parênteses
const NMO={
"cn-xz":["Tibete (Xizang)","Tibet (Xizang)","Tíbet (Xizang)"],"cn-bj":["Pequim (Beijing)","Beijing","Pekín (Beijing)"],"cn-sh":["Xangai (Shanghai)","Shanghai","Shanghái"],"cn-sc":["Sichuan","Sichuan","Sichuan"],"cn-xj":["Xinjiang","Xinjiang","Xinjiang"],
"br-df":["Distrito Federal","Federal District","Distrito Federal"],"br-ac":["Acre","Acre","Acre"],"br-sp":["São Paulo","São Paulo","São Paulo"],"br-rj":["Rio de Janeiro","Rio de Janeiro","Río de Janeiro"],
"us-dc":["Distrito de Columbia (Washington, D.C.)","District of Columbia (Washington, D.C.)","Distrito de Columbia (Washington D. C.)"],"us-nj":["Nova Jersey","New Jersey","Nueva Jersey"],"ca-qc":["Quebec","Quebec","Quebec"],
// no Natural Earth os códigos de Moscou vêm trocados: a forma de ru-mow é a do oblast e a de ru-mos é a da cidade
"ru-mow":["Oblast de Moscou","Moscow Oblast","Óblast de Moscú"],"ru-mos":["Moscou","Moscow City","Moscú"],
"ru-al":["República de Altai","Altai Republic","República de Altái"],"ru-alt":["Krai de Altai","Altai Krai","Krai de Altái"],
"ru-yev":["Oblast Autônomo Judaico","Jewish Autonomous Oblast","Óblast Autónomo Hebreo"],"ru-ce":["Chechênia","Chechen Republic","Chechenia"],"ru-kda":["Krai de Krasnodar","Krasnodar Krai","Krasnodar"],
"in-ap":["Andhra Pradesh","Andhra Pradesh","Andhra Pradesh"],"in-ka":["Karnataka","Karnataka","Karnataka"],"in-dl":["Délhi","Delhi","Delhi"],
"id-yo":["Yogyakarta","Yogyakarta","Yogyakarta"],"id-kb":["Kalimantan Ocidental","West Kalimantan","Kalimantan Occidental"],"id-ks":["Kalimantan do Sul","South Kalimantan","Kalimantan Meridional"],"id-kt":["Kalimantan Central","Central Kalimantan","Kalimantan Central"],"id-mu":["Molucas do Norte","North Maluku","Molucas Septentrionales"],
"za-nc":["Cabo Setentrional","Northern Cape","Cabo Septentrional"],"za-wc":["Cabo Ocidental","Western Cape","Cabo Occidental"],"za-ec":["Cabo Oriental","Eastern Cape","Cabo Oriental"],
"hk":["Hong Kong","Hong Kong","Hong Kong"]};
const fix=V=>V.map(r=>{const o=NMO[r[0]];return o?[r[0],...o,...r.slice(4)]:r});
module.exports={fix,NMO};
if(require.main===module){
 const p=path.join(__dirname,"..","data","visit.js"),s=fs.readFileSync(p,"utf8"),m=s.match(/const V=(\[[\s\S]*\]);\s*$/),V=JSON.parse(m[1]),N=fix(V);
 N.forEach((r,i)=>{const a=V[i].slice(1,4).join(" | "),b=r.slice(1,4).join(" | ");if(a!==b)console.log(r[0]+": "+a+" → "+b)});
 const x=Object.keys(NMO).filter(k=>!V.some(r=>r[0]===k));if(x.length)console.log("ids sem uso:",x.join(" "));
 const o=s.replace(m[0],()=>"const V="+JSON.stringify(N)+";\n");if(o!==s)fs.writeFileSync(p,o)}
