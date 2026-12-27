// Página de cada país (/paises/<país>/): dados, mapa "Onde fica" (src/client/where.js + assets/loc-<continente>.json) e jogos em que o país aparece.
// Textos novos: PT e EN aqui; o espanhol sai de data/es-dict.json e das regras em lib/es.js.
const fs=require("fs"),path=require("path"),R=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const GX=require("./gx.js"),CAPS=require("./caps.js"),DUE=require("./ads.js").DUE,QUIZ=require("../src/client/shared.js").QUIZ;
const D=JSON.parse(R("data/data2.json")),M=JSON.parse(R("data/meta.json")),WC={};require("world-countries").forEach(c=>WC[c.cca2.toLowerCase()]=c);
const PASS=new Function(R("data/pass.js")+";return PASS")(),POP={};JSON.parse(R("data/hl.json")).forEach(r=>POP[r[0]]=r[4]);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const CONT=["africa","america-do-norte","america-do-sul","asia","europa","oceania"],QC=["africa","na","sa","asia","eu","oc"];
// ---- nome local: world-countries, com correções (nomes trocados, incompletos ou em ordem estranha)
const NAT={iq:["العراق"],za:["South Africa","Suid-Afrika","iNingizimu Afrika"],ma:["المغرب"],mv:["ދިވެހިރާއްޖެ"],kh:["កម្ពុជា"],uz:["Oʻzbekiston"],tm:["Türkmenistan"],tj:["Тоҷикистон"],bo:["Bolivia","Buliwya","Wuliwya"],cd:["République démocratique du Congo"],cg:["Congo"],kz:["Қазақстан"],by:["Беларусь"],ba:["Bosna i Hercegovina","Босна и Херцеговина"],la:["ລາວ"],km:["Komori","Comores","جزر القمر"],va:["Vaticano"],fj:["Fiji","Viti"],er:["ኤርትራ","إريتريا"],me:["Crna Gora","Црна Гора"],rs:["Србија","Srbija"],bn:["Brunei"],kp:["조선"],mn:["Монгол Улс"],bt:["འབྲུག་ཡུལ"],be:["België","Belgique","Belgien"],ch:["Schweiz","Suisse","Svizzera","Svizra"],gq:["Guinea Ecuatorial","Guinée équatoriale","Guiné Equatorial"],"in":["भारत","India"],il:["ישראל"],af:["افغانستان"],pk:["پاکستان","Pakistan"],ie:["Éire","Ireland"],pe:["Perú"],py:["Paraguay","Paraguái"],sd:["السودان"],so:["Soomaaliya"],kg:["Кыргызстан"],lu:["Lëtzebuerg","Luxembourg","Luxemburg"],az:["Azərbaycan"],lb:["لبنان"],td:["Tchad","تشاد"],no:["Norge","Noreg"],cf:["Centrafrique","Bêafrîka"],my:["Malaysia"],pg:["Papua New Guinea","Papua Niugini"],mu:["Maurice","Mauritius"],na:["Namibia"],lk:["ශ්‍රී ලංකාව","இலங்கை"],pw:["Belau","Palau"],bz:["Belize"]};
const native=(cc,shown)=>{const a=NAT[cc]||[...new Set(Object.values((WC[cc].name||{}).native||{}).map(x=>x.common))];return a.filter(x=>x!==shown).slice(0,4)};
const phone=cc=>{const i=WC[cc].idd||{},s=i.suffixes||[];if(cc==="va")return"+39 / +379";if(!i.root)return"";if(i.root==="+7")return"+7";if(i.root==="+1")return s.length>3?"+1":s.map(x=>"+1 "+x).join(" / ");return i.root+(s.length===1?s[0]:"")};
const passN=cc=>{const k=PASS.o.indexOf(cc);return k<0?0:(PASS.m[k].match(/[fat]/g)||[]).length};
// ---- posição por área entre os 195 países (o Kosovo entra na conta, embora não tenha página)
const AR=[...M.map(m=>m.ar),WC.xk?WC.xk.area:10908].sort((a,b)=>b-a);
const ord=n=>n+(n%100>10&&n%100<14?"th":["th","st","nd","rd"][n%10]||"th");
const rank=(l,a)=>{const n=AR.indexOf(a)+1,big=n<=AR.length/2,k=big?n:AR.length-n+1;return l==="en"?`(${k===1?"":ord(k)+" "}${big?"largest":"smallest"} in the world)`:`(${k===1?"":k+"º "}${big?"maior":"menor"} do mundo)`};
const near=i=>{let b=-1,v=1e9;M.forEach((m,k)=>{if(k===i||!m.ar)return;const d=Math.abs(Math.log(m.ar/M[i].ar));if(d<v){v=d;b=k}});return v<.35?b:-1};
// ---- países de cada jogo
const memo={},codes=id=>{if(memo[id])return memo[id];const o=new Function(R("data/gx/"+id+".js")+";return{D,META}")(),rows=o.META.tg?o.META.tg.map(k=>o.D[k]):o.D;return memo[id]=new Set(rows.map(r=>String(r[6]||"").replace(/^cap-/,"")))};
const GROUPS=[["q-ue","União Europeia","European Union"],["w-otan","OTAN","NATO"],["w-g7","G7","G7"],["w-g20","G20","G20"],["w-brics","BRICS","BRICS"],["w-asean","ASEAN","ASEAN"],["w-opep","OPEP","OPEC"]];
const OWN=/^(adm-|brp$|brc$|cnp$|cnc$|cn-|q-2l-(china|brasil|eua)$|q-sd-(china|brasil|russia)$|q-china-viz$|q-2front-cn$|qz-)/;
/* ordem dos cartões: estados, capitais, outros mapas, quizzes */
const ow=id=>/^(adm-|brp$|cnp$)/.test(id)?0:/^(brc|cnc)$/.test(id)?1:/^qz-/.test(id)?3:2;
const NOTIN=/^(adm-|cn-|sq-|q-2l-|q-2letras$|q-az$|q-rota$|q-vizinhos$|cap-rand20$|cap-world$)/;
const LANGS={jp:"lang:ja",kr:"lang:ko",ru:"lang:ru",cn:"mandarim"},LN={jp:["Aprender japonês","Learn Japanese"],kr:["Aprender coreano","Learn Korean"],ru:["Aprender russo","Learn Russian"],cn:["Aprender mandarim","Learn Mandarin"],ar:["Aprender árabe","Learn Arabic"]};
let ALL={};
function games(l,U,i){const en=l==="en",p=en?1:0,u=U[l],cc=D[i][6],c=D[i][2];
 const all=ALL[l]=ALL[l]||[...new Map(GX.SEC.flatMap(s=>GX.items(l,U,s.id)).map(x=>[x.id,x])).values()],by=Object.fromEntries(all.map(x=>[x.id,x]));
 const own=all.filter(x=>x.c===cc&&OWN.test(x.id)).sort((a,b)=>ow(a.id)-ow(b.id));
 let h="";
 if(own.length||(cc==="br"&&!en&&DUE)){h+=`<h2>${en?"Games about this country":"Jogos sobre este país"}</h2><div class="cards gxl cty">${own.slice(0,cc==="cn"?8:12).map(x=>GX.card(l,x)).join("")}${cc==="br"&&!en&&DUE?`<a class="card play thc" href="${DUE}"><span class="thw"><span class="the">⚔️</span></span><div><h3>Duelo de estados</h3><p>Seu estado contra outro, ao vivo: 5 perguntas, 8 segundos cada.</p></div></a>`:""}</div>`;
  if(cc==="cn")h+=`<p><a href="${u["gxs:china"]}">${en?"See all China games →":"Ver todos os jogos da China →"}</a></p>`}
 const first=["ct-"+CONT[c],"cap-"+CONT[c],"fl-"+CONT[c]],rest=GX.G.filter(g=>!g.ck&&g.type!=="s"&&!NOTIN.test(g.id)&&!first.includes(g.id)&&by[g.id]&&!own.includes(by[g.id])&&codes(g.id).has(cc)).sort((a,b)=>codes(a.id).size-codes(b.id).size).map(g=>g.id);
 const ids=[...first.filter(k=>by[k]&&codes(k).has(cc)),...rest.slice(0,9),...["shape","flags","cap-world"].filter(k=>k!=="cap-world"||codes(k).has(cc))],qz=QUIZ.filter(q=>q.id===QC[c]+"-geo"||q.id===QC[c]+"-hist");
 const chip=(url,n,t)=>`<a class="qc" href="${url}"><b>${esc(n)}</b><span>${t}</span></a>`,lk=LANGS[cc]&&u[LANGS[cc]]?[u[LANGS[cc]],LN[cc][p]]:M[i].l.includes("ara")&&u["lang:ar"]?[u["lang:ar"],LN.ar[p]]:null;
 h+=`<h2>${en?"Where else it appears":"Onde mais ele aparece"}</h2><div class="qrow cgm">${ids.map(k=>chip(by[k].ck||by[k].url,by[k].name,GX.fm(by[k].m*60))).join("")}${qz.map(q=>chip(u.quiz+"?play=k:"+q.id,q.t[p],"Quiz")).join("")}${lk?chip(lk[0],lk[1],en?"Languages":"Idiomas"):""}</div>`;
 return h}
// linhas de dados; o = {C (rótulos), nb, lgs, cur (já prontos no build), link(k) = <a> de outro país, area}
function facts(l,U,i,o){const en=l==="en",p=en?1:0,u=U[l],cc=D[i][6],C=o.C,row=(t,d)=>d?`<dt>${t}</dt><dd>${d}</dd>`:"",nf=(x,k)=>new Intl.NumberFormat(en?"en-US":"pt-BR",{maximumFractionDigits:k}).format(x);
 const nat=native(cc,o.name),caps=CAPS.capital(l,cc).map(([c,x])=>`<span>${esc(c)}</span>`+(x?` <small>(${esc(x)})</small>`:"")).join(", "),pop=CAPS.population(l,cc),a=M[i].ar,den=POP[cc]>0&&a>=1?POP[cc]/a:0,k=near(i),pn=passN(cc);
 const gr=GROUPS.filter(g=>codes(g[0]).has(cc)).map(g=>`<a href="${u["gx:ck-"+g[0]]||u["gx:"+g[0]]}">${g[1+p]}</a>`).join(", ");
 return`<dl class="facts">`+row(en?"Local name":"Nome local",nat.map(x=>`<bdi translate="no">${esc(x)}</bdi>`).join(" · "))+row(C.cp,caps)+row(C.po,pop?`<span>${pop}</span> <small>${C.yr}</small>`:"")
  +row(en?"Density":"Densidade",den?`<span>${nf(den,den<10?1:0)} ${en?"people":"hab."}/km²</span>`:"")+row(C.ar,`<span>${nf(a<1?.49:a,2)} km²</span> <small>${rank(l,a)}</small>`)+row(en?"Similar size":"Tamanho parecido",k>=0?o.link(k):"")
  +row(C.ct,C.cont[D[i][2]])+row(C.nb,o.nb)+row(en?"Coast":"Litoral",WC[cc].landlocked?(en?"No access to the sea":"Não tem saída para o mar"):"")+row(C.lg,o.lgs)+row(C.cu,o.cur)+row(en?"Groups":"Grupos",gr)
  +row(en?"Phone code":"Código de telefone",phone(cc))+row(en?"Internet domain":"Final dos sites",WC[cc].tld[0]||"")+row(en?"Passport":"Passaporte",pn?`<a href="${u.passports}">${en?pn+" destinations without a visa in advance":pn+" destinos sem visto antes da viagem"}</a>`:"")+`</dl>`}
const where=(l,i)=>`<h2>${l==="en"?"Where it is":"Onde fica"}</h2><div class="where" data-src="/assets/loc-${CONT[D[i][2]]}.json" data-c="${D[i][6]}"></div><p class="wname">${l==="en"?"Click another country to see its page.":"Clique em outro país para ver a página dele."}</p><script src="/assets/where.js" defer></script>`;
// mapas do "Onde fica": os mesmos dos jogos de países por continente
const maps=w=>CONT.forEach(c=>{const o=new Function(R("data/gx/ct-"+c+".js")+";return{D,META,CTX,VB}")();w("assets/loc-"+c+".json",JSON.stringify({v:o.VB,x:o.CTX,n:o.META.inset||0,c:o.D.map(r=>[r[6],r[4],r[7]])}))});
// ---- idiomas e moedas: correções ao world-countries (códigos sem nome e moedas que mudaram)
const LG={at:["deu"],ch:["deu","fra","ita","roh"]},MO={zw:["ZWG","USD"],fm:["USD"],sl:["SLE"],bg:["EUR"],cu:["CUP"],ki:["AUD"],tv:["AUD"]};
const LX={nau:["nauruano","Nauruan"],tvl:["tuvaluano","Tuvaluan"],bwg:["barue","Barwe"],kck:["kalanga","Kalanga"],khi:["línguas coissãs","Khoisan"],ndc:["ndau","Ndau"],toi:["tonga da Zâmbia","Zambian Tonga"],zib:["língua de sinais do Zimbábue","Zimbabwean Sign Language"],smi:["sámi","Sámi"],nzs:["língua de sinais da Nova Zelândia","New Zealand Sign Language"],hgm:["khoekhoe","Khoekhoe"],kwn:["kwangali","Kwangali"],ber:["berbere","Berber"],cnr:["montenegrino","Montenegrin"],jam:["patoá jamaicano","Jamaican Patois"],pov:["crioulo da Guiné-Bissau","Guinea-Bissau Creole"],hif:["hindi de Fiji","Fiji Hindi"],zdj:["comoriano","Comorian"],bjz:["crioulo de Belize","Belizean Creole"]};
const CX={ZWG:["Ouro do Zimbábue (ZiG)","Zimbabwe Gold (ZiG)"],SLE:["Leone de Serra Leoa","Sierra Leonean Leone"],PEN:["Sol peruano","Peruvian Sol"]};
const dn=(l,ty,c)=>{const x=(ty==="language"?LX:CX)[c];if(x)return x[l==="en"?1:0];try{return new Intl.DisplayNames(l==="en"?"en":"pt",{type:ty}).of(c)||c}catch(e){return c}};
const langs=(l,i)=>(LG[D[i][6]]||M[i].l).map(c=>dn(l,"language",c)).join(", "),curs=(l,i)=>(MO[D[i][6]]||M[i].u).map(c=>dn(l,"currency",c)).join(", ");
// a Guiana Francesa é parte da França e faz divisa com o Brasil e o Suriname
const guiana=(l,cc)=>({br:["FRA"],sr:["FRA"],fr:["BRA","SUR"]}[cc]||[]).map(c=>[c,l==="en"?"through French Guiana":"pela Guiana Francesa"]);
module.exports={guiana,langs,curs,facts,games,where,maps,native,phone};
