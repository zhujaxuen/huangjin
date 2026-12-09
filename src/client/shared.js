// Dados compartilhados entre navegador e Node: desafios prontos (PRESETS) e selos (BADGES).
(function(root){
const P=[],add=(id,g,scope,diff,len,pt,en)=>P.push({id:id,g:g,scope:scope,diff:diff,len:len,n:[pt,en]});
const CONT=[["África","Africa"],["América do Norte","North America"],["América do Sul","South America"],["Ásia","Asia"],["Europa","Europe"],["Oceania","Oceania"]];
["shape","flag"].forEach(function(g){
  add(g+"-10",g,-1,0,10,"Aquecimento","Warm-up");
  add(g+"-20",g,-1,3,20,"Mundo em 20","World in 20");
  add(g+"-hard",g,-1,2,20,"Só os difíceis","Hard only");
  add(g+"-all",g,-1,3,-1,"Todos os países","Every country");
  CONT.forEach(function(c,i){add(g+"-c"+i,g,i,3,-1,"Todos — "+c[0],"All — "+c[1])});
  add(g+"-sd",g,-1,3,0,"Morte súbita","Sudden death");
});
const BRR=[["Região Norte","North region"],["Região Nordeste","Northeast region"],["Região Centro-Oeste","Center-West region"],["Região Sudeste","Southeast region"],["Região Sul","South region"]];
const FILL=[{id:"fill-mt",g:"mt",lim:120,t:["Sete Cumes","Seven Summits"]},{id:"fill-shape",g:"shape",lim:900,t:["Países do mundo","Countries of the world"]},{id:"fill-flag",g:"flag",lim:900,t:["Bandeiras do mundo","Flags of the world"]},{id:"fill-brp",g:"brp",lim:240,t:["Estados do Brasil","Brazilian states"]},{id:"fill-brc",g:"brc",lim:240,t:["Capitais do Brasil","Brazilian capitals"]},{id:"fill-cnp",g:"cnp",lim:300,t:["Províncias da China","Provinces of China"]},{id:"fill-cnc",g:"cnc",lim:300,t:["Capitais da China","Capitals of China"]},{id:"fill-fl-asia",g:"fl-asia",lim:630,t:["Bandeiras da Ásia","Flags of Asia"],gx:1},{id:"fill-cap-asia",g:"cap-asia",lim:480,t:["Capitais da Ásia","Capitals of Asia"],gx:1},{id:"fill-fl-america-do-sul",g:"fl-america-do-sul",lim:180,t:["Bandeiras da América do Sul","Flags of South America"],gx:1},{id:"fill-cap-america-do-sul",g:"cap-america-do-sul",lim:120,t:["Capitais da América do Sul","Capitals of South America"],gx:1},{id:"fill-fl-africa",g:"fl-africa",lim:750,t:["Bandeiras da África","Flags of Africa"],gx:1},{id:"fill-cap-africa",g:"cap-africa",lim:540,t:["Capitais da África","Capitals of Africa"],gx:1},{id:"fill-fl-europa",g:"fl-europa",lim:630,t:["Bandeiras da Europa","Flags of Europe"],gx:1},{id:"fill-cap-europa",g:"cap-europa",lim:420,t:["Capitais da Europa","Capitals of Europe"],gx:1},{id:"fill-fl-oceania",g:"fl-oceania",lim:210,t:["Bandeiras da Oceania","Flags of Oceania"],gx:1},{id:"fill-cap-oceania",g:"cap-oceania",lim:120,t:["Capitais da Oceania","Capitals of Oceania"],gx:1},{id:"fill-fl-america-do-norte",g:"fl-america-do-norte",lim:330,t:["Bandeiras da América do Norte e Caribe","Flags of North America and the Caribbean"],gx:1},{id:"fill-cap-america-do-norte",g:"cap-america-do-norte",lim:240,t:["Capitais da América do Norte e Caribe","Capitals of North America and the Caribbean"],gx:1},{id:"fill-adm-us",g:"adm-us",lim:360,t:["Estados dos EUA","US states"],gx:1},{id:"fill-cap-world",g:"cap-world",lim:1920,t:["Capitais do mundo","World capitals"],gx:1},{id:"fill-cap-top20",g:"cap-top20",lim:180,t:["20 capitais mais populosas","20 most populous capitals"],gx:1},{id:"fill-cap-top50",g:"cap-top50",lim:480,t:["50 capitais mais populosas","50 most populous capitals"],gx:1}];
const DF=[["Fácil","Easy"],["Médio","Medium"],["Difícil","Hard"],["Misto","Mixed"]];
const GN={shape:["Países do mundo","Countries of the world"],flag:["Bandeiras","Flags"],mt:["Sete Cumes","Seven Summits"],cnp:["Províncias da China","Provinces of China"],cnc:["Capitais da China","Capitals of China"],brp:["Estados do Brasil","Brazilian states"],brc:["Capitais do Brasil","Brazilian capitals"]};
const KEY={shape:"shape",flag:"flags",mt:"mt",cnp:"cnp",cnc:"cnc",brp:"brp",brc:"brc"};
function pdesc(p,en){const i=en?1:0,cn=/^(cn|br)[pc]$/.test(p.g);
  const q=p.len>0?p.len+(en?" questions":" perguntas"):p.len===0?(en?"Until you miss":"Até errar"):(en?"All of them":"Todos");
  const sc=p.g[0]==="b"?(p.scope>=0?BRR[p.scope][i]:(en?"Brazil":"Brasil")):cn?"China":p.scope>=0?CONT[p.scope][i]:(en?"World":"Mundo todo");
  return q+" · "+sc+" · "+DF[p.diff][i]+(en?" · timed":" · com cronômetro")}
const QUIZ=[{id:"china-geo",g:"china",t:["China: divisões e geografia","China: divisions and geography"]},{id:"china-cultura",g:"china",t:["China: língua e cultura","China: language and culture"]},{id:"china-historia",g:"china",t:["China: história","China: history"]},{id:"usa-geo",g:"x",t:["EUA: geografia","USA: geography"]},{id:"usa-hist",g:"x",t:["EUA: história","USA: history"]},{id:"asia-geo",g:"x",t:["Ásia: geografia","Asia: geography"]},{id:"asia-hist",g:"x",t:["Ásia: história","Asia: history"]},{id:"sa-geo",g:"x",t:["América do Sul: geografia","South America: geography"]},{id:"sa-hist",g:"x",t:["América do Sul: história","South America: history"]},{id:"africa-geo",g:"x",t:["África: geografia","Africa: geography"]},{id:"africa-hist",g:"x",t:["África: história","Africa: history"]},{id:"eu-geo",g:"x",t:["Europa: geografia","Europe: geography"]},{id:"eu-hist",g:"x",t:["Europa: história","Europe: history"]},{id:"oc-geo",g:"x",t:["Oceania: geografia","Oceania: geography"]},{id:"na-geo",g:"x",t:["América do Norte e Caribe: geografia","North America and Caribbean: geography"]},{id:"world-fisico",g:"x",t:["Mundo: geografia física","World: physical geography"]},{id:"world-hist",g:"x",t:["Mundo: história geral","World: general history"]},{id:"brasil-geo",g:"x",t:["Brasil: geografia","Brazil: geography"]},{id:"brasil-hist",g:"x",t:["Brasil: história","Brazil: history"]},{id:"japan",g:"x",t:["Japão: geografia e cultura","Japan: geography and culture"]},{id:"nat-oceanos",g:"x",t:["Oceanos e mares","Oceans and seas"]},{id:"nat-rios",g:"x",t:["Rios, lagos e cachoeiras","Rivers, lakes and waterfalls"]},{id:"nat-vulcoes",g:"x",t:["Vulcões e terremotos","Volcanoes and earthquakes"]},{id:"nat-desertos",g:"x",t:["Desertos","Deserts"]},{id:"nat-animais",g:"x",t:["Animais do mundo","Animals of the world"]},{id:"nat-florestas",g:"x",t:["Florestas e biomas","Forests and biomes"]},{id:"nat-clima",g:"x",t:["Clima e fenômenos","Climate and weather"]},{id:"nat-ilhas",g:"x",t:["Ilhas e arquipélagos","Islands and archipelagos"]},{id:"nat-montanhas",g:"x",t:["Montanhas e cordilheiras","Mountains and ranges"]},{id:"nat-planeta",g:"x",t:["Planeta Terra","Planet Earth"]},{id:"mar-antigo",g:"x",t:["Maravilhas do mundo antigo","Wonders of the ancient world"]},{id:"mar-moderno",g:"x",t:["As Novas Sete Maravilhas","The New Seven Wonders"]},{id:"mun-idiomas",g:"x",t:["Idiomas do mundo","World languages"]},{id:"mun-escritas",g:"x",t:["Escritas e alfabetos","Scripts and alphabets"]},{id:"mun-moedas",g:"x",t:["Moedas do mundo","World currencies"]},{id:"mun-moedas2",g:"x",t:["Moedas: curiosidades","Currencies: curiosities"]},{id:"mun-capitais",g:"x",t:["Capitais que surpreendem","Surprising capitals"]},{id:"mun-bandeiras",g:"x",t:["Bandeiras: curiosidades","Flags: curiosities"]},{id:"mun-recordes",g:"x",t:["Recordes do planeta","Planet records"]},{id:"mun-fronteiras",g:"x",t:["Fusos, fronteiras e estreitos","Time zones, borders and straits"]},{id:"mar-natureza",g:"x",t:["Maravilhas da natureza","Natural wonders"]},{id:"rel-mundo",g:"x",t:["Religiões do mundo","World religions"]},{id:"rel-festas",g:"x",t:["Festas e símbolos religiosos","Religious festivals and symbols"]}];
const MN={area:["área","area"],pop:["população","population"],gdp:["PIB","GDP"]};
const B=[
{id:"china",ic:"🐒",n:["Rei Macaco","Monkey King"],items:[
 {fill:"cnp",a:.9},{fill:"cnc",a:.85},{kq:"china-geo",a:.9},{kq:"china-cultura",a:.9},{kq:"china-historia",a:.9}]},
{id:"world",ic:"🧭",n:["Mestre do mundo","World master"],items:[{fill:"shape",a:.9},{fill:"flag",a:.9},{fill:"mt",a:1},{fill:"cap-world",a:.85},{fill:"cap-top50",a:.9},{fill:"cap-top20",a:1},{kq:"world-hist",a:.9},{kq:"world-fisico",a:.9},{hl:15,m:"area"},{hl:15,m:"pop"}]},
{id:"brasil",ic:"🌳",n:["Curupira","Curupira"],items:[{fill:"brp",a:.95},{fill:"brc",a:.9}]},
{id:"usa",ic:"🛣️",n:["Rota 66","Route 66"],items:[{fill:"adm-us",a:.9},{kq:"usa-geo",a:.9},{kq:"usa-hist",a:.9}]},
{id:"asia",ic:"🐪",n:["Rota da Seda","Silk Road"],items:[{fill:"fl-asia",a:.9},{fill:"cap-asia",a:.9},{kq:"asia-geo",a:.9},{kq:"asia-hist",a:.9}]},
{id:"sa",ic:"🦅",n:["Condor dos Andes","Andean Condor"],items:[{fill:"fl-america-do-sul",a:.9},{fill:"cap-america-do-sul",a:.9},{kq:"sa-geo",a:.9},{kq:"sa-hist",a:.9}]},
{id:"africa",ic:"🦁",n:["Grande Safári","Great Safari"],items:[{fill:"fl-africa",a:.9},{fill:"cap-africa",a:.9},{kq:"africa-geo",a:.9},{kq:"africa-hist",a:.9}]},
{id:"europe",ic:"🏰",n:["Grand Tour","Grand Tour"],items:[{fill:"fl-europa",a:.9},{fill:"cap-europa",a:.9},{kq:"eu-geo",a:.9},{kq:"eu-hist",a:.9}]},
{id:"oceania",ic:"🛶",n:["Navegador Polinésio","Polynesian Navigator"],items:[{fill:"fl-oceania",a:.9},{fill:"cap-oceania",a:.9},{kq:"oc-geo",a:.9}]},
{id:"na",ic:"🏴‍☠️",n:["Pirata do Caribe","Caribbean Pirate"],items:[{fill:"fl-america-do-norte",a:.9},{fill:"cap-america-do-norte",a:.9},{kq:"na-geo",a:.9}]},
{id:"sabio",ic:"📚",n:["Enciclopédia Ambulante","Walking Encyclopedia"],items:[{kq:"world-hist",a:.9},{kq:"world-fisico",a:.9},{kq:"brasil-geo",a:.9},{kq:"brasil-hist",a:.9},{kq:"japan",a:.9}]},
{id:"d7",ic:"🔥",n:["Constância","Consistency"],items:[{days:7}]},
{id:"hl",ic:"⚖️",n:["Olho clínico","Sharp eye"],items:[{hl:15,m:"area"},{hl:15,m:"pop"},{hl:15,m:"gdp"}]}];
function names(ids,en){return ids.map(function(x){const p=P.find(function(q){return q.id===x});return "“"+GN[p.g][en?1:0]+" · "+p.n[en?1:0]+"”"}).join(en?" or ":" ou ")}
function idesc(it,en){
  if(it.fill){const z=FILL.find(function(q){return q.g===it.fill});return "“"+z.t[en?1:0]+"”"+(en?": find at least "+Math.round(it.a*100)+"% in "+z.lim/60+" min":": acerte pelo menos "+Math.round(it.a*100)+"% em "+z.lim/60+" min")}
  if(it.kq){const z=QUIZ.find(function(q){return q.id===it.kq});return (en?"Quiz “":"Quiz “")+z.t[en?1:0]+"”"+(en?": at least ":": pelo menos ")+Math.round(it.a*100)+(en?"% correct":"% de acertos")}
  if(it.hl)return en?"Streak of "+it.hl+" in Higher or lower ("+MN[it.m][1]+")":"Sequência de "+it.hl+" no Maior ou menor ("+MN[it.m][0]+")";
  if(it.days)return en?"Play on "+it.days+" days in a row":"Jogue "+it.days+" dias seguidos";
  if(it.sd)return names(it.pre,en)+(en?": score "+it.sd+" or more":": faça "+it.sd+" pontos ou mais");
  const a=Math.round(it.a*100);
  return names(it.pre,en)+(en?": at least "+a+"% correct, "+it.s+" s or less per question on average, timer on":": pelo menos "+a+"% de acertos, em média até "+it.s+" s por pergunta, com cronômetro")}
function iurl(it,u){
  if(it.fill)return u[it.fill]||u["gx:"+it.fill];if(it.kq)return u.quiz+"?play=k:"+it.kq;if(it.hl)return u.hl;if(it.days)return u.home;
  const p=P.find(function(q){return q.id===it.pre[0]});return u[KEY[p.g]]+"?q="+p.id}
function test(it,e){
  if(e.hl!==undefined)return !!it.hl&&e.m===it.m&&e.hl>=it.hl;
  if(it.hl)return false;
  if(it.days)return (e.days||0)>=it.days;
  if(it.fill)return e.preset==="fill-"+it.fill&&e.score/e.total>=it.a&&true;
  if(it.kq)return e.preset==="kq-"+it.kq&&e.score/e.total>=it.a;
  if(!it.pre||it.pre.indexOf(e.preset)<0)return false;
  if(it.sd)return e.score>=it.sd;
  return !!e.timed&&e.total>0&&e.score/e.total>=it.a&&e.sec/e.total<=it.s}
root.MVSH={FILL:FILL,iurl:iurl,QUIZ:QUIZ,PRESETS:P,BADGES:B,GN:GN,KEY:KEY,CONT:CONT,pdesc:pdesc,idesc:idesc,test:test};
if(typeof module!=="undefined")module.exports=root.MVSH;
})(typeof window!=="undefined"?window:globalThis);
