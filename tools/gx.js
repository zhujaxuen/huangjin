// Gera os jogos "genéricos": bandeiras por continente, estados/regiões de vários países e capitais.
// Fontes: /tmp/ne1.geojson (admin-1), /tmp/ne2/ppf.geojson (lugares povoados) — ver PLANO.md para baixar.
const fs=require("fs"),path=require("path");
const R=p=>path.join(__dirname,"..",p),NE1=process.env.NE1||"/tmp/ne1.geojson",PP=process.env.PP||"/tmp/ne2/ppf.geojson";
const world=new Function(fs.readFileSync(R("data/world.js"),"utf8")+";return{D,VB}")();
const countries=JSON.parse(fs.readFileSync(R("data/data2.json"),"utf8")); // [pt,aliases,cont,diff,path,en,cca2]
const minv=a=>a.reduce((x,y)=>x<y?x:y,Infinity),maxv=a=>a.reduce((x,y)=>x>y?x:y,-Infinity);const games=[],out=(id,src)=>fs.writeFileSync(R("data/gx/"+id+".js"),src);
const CONT=[["África","América do Norte","América do Sul","Ásia","Europa","Oceania"],["Africa","North America","South America","Asia","Europe","Oceania"]];
const capLim=n=>60*Math.max(1,Math.ceil(n*10/60-0.5));
const lim=(n,per)=>Math.max(120,Math.min(900,Math.round(n*per/30)*30));
// bandeiras por continente: no máximo 4 min (pedido do usuário: 10:30 na Europa era tempo demais)
const flLim=n=>Math.min(240,Math.max(60,Math.ceil(n*5.5/30)*30));
// ---------- 1) bandeiras por continente
const FC=[["africa","África","Africa","da África","of Africa"],["america-do-norte","América do Norte","North America","da América do Norte","of North America"],["america-do-sul","América do Sul","South America","da América do Sul","of South America"],["asia","Ásia","Asia","da Ásia","of Asia"],["europa","Europa","Europe","da Europa","of Europe"],["oceania","Oceania","Oceania","da Oceania","of Oceania"]];
// Kosovo não está em data2.json: entra nas bandeiras (Europa) a partir do world.js, na ordem do nome em inglês (decrescente).
const XK=world.D.find(r=>r[6]==="xk"),FCC=XK&&!countries.some(r=>r[6]==="xk")?(a=>{const i=a.findIndex(r=>r[5].localeCompare(XK[5],"en")<0);a.splice(i<0?a.length:i,0,XK.slice(0,7));return a})(countries.slice()):countries;
FC.forEach(([slug,pt,en,dePt,deEn],c)=>{const rows=FCC.filter(r=>r[2]===c).map(r=>[r[0],r[1],c,1,"",r[5],r[6]]);
 const meta={id:"fl-"+slug,t:"f",name:["Bandeiras "+dePt,"Flags "+deEn],ph:["Digite um país…","Type a country…"],lim:flLim(rows.length),reg:[[pt],[en]],flatReg:1};
 out(meta.id,"const D="+JSON.stringify(rows.map(r=>[r[0],r[1],0,r[3],r[4],r[5],r[6]]))+";const META="+JSON.stringify(meta)+";");
 games.push({cc:["za","us","br","jp","fr","au"][c],id:meta.id,sec:"bandeiras",slug:["bandeiras-"+slug,"flags-"+slug],name:meta.name,n:rows.length,lim:meta.lim,type:"f",feat:c===4||c===2,
  desc:["Veja as "+rows.length+" bandeiras "+dePt+" e digite o país de cada uma.","See the "+rows.length+" flags "+deEn+" and type the country of each one."]});});
// ---------- 1b) países por continente e rankings (mapa-múndi recortado)
{let skip=false;const XMG=(()=>{try{return JSON.parse(fs.readFileSync(__dirname+"/../data/xland.json","utf8")).merge||{}}catch(e){return{}}})(),core4=r=>{const t=XMG[r[6]];return t&&r[4].endsWith(t)?r[4].slice(0,-t.length):r[4]};// territórios anexados (Guam, Malvinas…) não entram no enquadramento
 const bb=(rows,xr)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;rows.forEach(r=>{const re=/([Mlz])([^Mlz]*)/g;let m,cx=0,cy=0,sub=-1;while((m=re.exec(core4(r)))){if(m[1]==="z")continue;if(m[1]==="M"){sub++;const n0=(m[2].match(/-?\d*\.?\d+/g)||[]).map(Number);skip=r[6]==="dk"&&n0[0]<950}if(skip)continue;const n=(m[2].match(/-?\d*\.?\d+/g)||[]).map(Number);for(let i=0;i+1<n.length;i+=2){if(m[1]==="M"){cx=n[i];cy=n[i+1]}else{cx+=n[i];cy+=n[i+1]}if(xr&&(cx<xr[0]||cx>xr[1]))continue;x0=Math.min(x0,cx);x1=Math.max(x1,cx);y0=Math.min(y0,cy);y1=Math.max(y1,cy)}}});
  x0-=25;x1+=25;y0-=25;y1+=25;let w=x1-x0,h=y1-y0;const a=w/h;if(a<1.45){const nw=h*1.45;x0-=(nw-w)/2;w=nw}else if(a>2.2){const nh=w/2.2;y0-=(nh-h)/2;h=nh}
  x0=Math.max(0,Math.min(world.VB[2]-w,x0));y0=Math.max(0,Math.min(world.VB[3]-h,y0));return[Math.round(x0),Math.round(y0),Math.round(w),Math.round(h)]};
 const ml=n=>60*Math.max(1,Math.round(n*10/60));
 const wgame=(id,name,desc,rows,slug,o={})=>{const lm=o.lim||ml(rows.length),meta={id,t:"p",name,ph:["Digite um país…","Type a country…"],lim:lm,reg:CONT,flatReg:o.flat?1:0,zoom:o.zoom?1:0};if(o.ctx)meta.ctx=1;if(o.meta)Object.assign(meta,o.meta);
  const VB=o.vbRows?bb(o.vbRows):o.crop?(o.core?(b=>bb(rows,[b[0],b[0]+b[2]]))(bb(rows.filter(o.core))):bb(rows)):world.VB;
  out(id,"const D="+JSON.stringify(rows.map(r=>r.slice(0,9)))+";const CTX="+JSON.stringify(wctx0)+";const VB="+JSON.stringify(VB)+";const META="+JSON.stringify(meta)+";");
  games.push({id,sec:o.sec||"mundo",slug,name,n:meta.tg?meta.tg.length:rows.length,lim:lm,type:"p",feat:!!o.feat,cc:o.cc||"",desc,nock:o.nock?1:undefined})};
 const wctx0=world.D.map(r=>r[4]).join("");
 // A Rússia é euroasiática: conta na Europa (onde está nos dados) e também na Ásia.
 FC.forEach(([slug,pt,en,dePt,deEn],c)=>{const rows=world.D.filter(r=>r[2]===c||(c===3&&r[6]==="ru"));if(!rows.length)return;
  wgame("ct-"+slug,["Países "+dePt,"Countries "+deEn],["Digite os "+rows.length+" países "+dePt+" e veja o mapa ser preenchido.","Type the "+rows.length+" countries "+deEn+" and watch the map fill in."],rows,["paises-"+slug,"countries-"+slug],{crop:1,flat:1,zoom:1,cc:["za","us","br","jp","fr","au"][c],feat:c===4,core:c===3?r=>r[6]!=="ru":c===4?r=>!/^(ru|fr)$/.test(r[6]):null});});
 // Caribe: os 13 países-ilha independentes (recorte só das ilhas, sem a América Central).
 {const CB="cu jm ht do bs bb tt gd lc vc dm ag kn".split(" "),rows=CB.map(c=>world.D.find(r=>r[6]===c)).filter(Boolean);
  wgame("ct-caribe",["Países do Caribe","Countries of the Caribbean"],["Digite os "+rows.length+" países-ilha do Caribe e veja o mapa ser preenchido.","Type the "+rows.length+" island countries of the Caribbean and watch the map fill in."],rows,["paises-caribe","countries-caribbean"],{crop:1,flat:1,zoom:1,ctx:1,cc:"jm"});}
 const HL=JSON.parse(fs.readFileSync(R("data/hl.json"),"utf8")),byCc=Object.fromEntries(world.D.map(r=>[r[6],r]));
 const rank=(k,n)=>HL.filter(h=>byCc[h[0]]&&h[k]>0).sort((a,b)=>b[k]-a[k]).slice(0,n).map(h=>byCc[h[0]]);
 wgame("top-pop50",["50 países mais populosos","50 most populous countries"],["Os 50 países com mais habitantes: encontre todos no mapa-múndi.","The 50 countries with the most people: find them all on the world map."],rank(4,50),["50-paises-mais-populosos","50-most-populous-countries"],{zoom:1});
 wgame("top-pib50",["50 maiores economias","50 biggest economies"],["Os 50 países com maior PIB: encontre todos no mapa-múndi.","The 50 countries with the highest GDP: find them all on the world map."],rank(5,50),["50-maiores-economias","50-biggest-economies"],{zoom:1});
 // Jogos rápidos (seção "rapidos"): partidas curtas no mapa-múndi.
 {const WC=require("world-countries"),by2=Object.fromEntries(WC.map(c=>[c.cca2.toLowerCase(),c])),c3=Object.fromEntries(WC.map(c=>[c.cca3,c.cca2.toLowerCase()])),ix=Object.fromEntries(world.D.map((r,k)=>[r[6],k]));
  const ql=n=>Math.max(60,30*Math.ceil(n*6/30)),Q={sec:"rapidos",flat:0,zoom:1};
  wgame("q-2letras",["Países por 2 letras","Countries by 2 letters"],["Digite só as 2 primeiras letras do nome: todos os países que começam com elas são pintados.","Type just the first 2 letters of a name: every country starting with them gets painted."],world.D,["paises-2-letras","countries-2-letters"],Object.assign({},Q,{lim:180,nock:1,cc:"br",meta:{p2:1,ph:["2 letras…","2 letters…"],hint:["Digite as 2 primeiras letras de um país. Ex.: “br” pinta Brasil e Brunei.","Type the first 2 letters of a country. E.g. “ch” paints Chad, Chile and China."]}}));
  // Guiana Francesa conta como França (o mapa pinta as duas juntas); fronteiras ficam simétricas.
  const NBL=world.D.map(r=>((by2[r[6]]||{}).borders||[]).map(x=>ix[c3[x==="GUF"?"FRA":x]]).filter(x=>x!=null));NBL.forEach((a,k)=>a.forEach(j=>{if(!NBL[j].includes(k))NBL[j].push(k)}));NBL.forEach(a=>a.sort((x,y)=>x-y));
  wgame("q-vizinhos",["Países pelas fronteiras","Countries by borders"],["Cada país que você digita pinta também todos os vizinhos de fronteira. Dá para pintar o mundo todo?","Every country you type also paints all of its land neighbours. Can you paint the whole world?"],world.D,["paises-pelas-fronteiras","countries-by-borders"],Object.assign({},Q,{lim:240,nock:1,cc:"cn",meta:{nb:NBL,hint:["Digite um país: ele e todos os vizinhos de fronteira são pintados. Ilhas só contam elas mesmas.","Type a country: it and all its land neighbours get painted. Islands only count themselves."]}}));
  const sub=(id,nm,ds,ccs,slug,cc)=>{const rows=world.D.filter(r=>ccs.includes(r[6]));wgame(id,nm,ds(rows.length),rows,slug,Object.assign({},Q,{lim:ql(rows.length),cc}))};
  sub("q-sem-litoral",["Países sem litoral","Landlocked countries"],n=>["Os "+n+" países sem saída para o mar. Encontre todos no mapa.","The "+n+" countries with no coastline. Find them all on the map."],world.D.filter(r=>(by2[r[6]]||{}).landlocked).map(r=>r[6]),["paises-sem-litoral","landlocked-countries"],"bo");
  sub("q-lusofonos",["Países que falam português","Portuguese-speaking countries"],n=>["Os "+n+" países com o português como língua oficial.","The "+n+" countries where Portuguese is an official language."],"br pt ao mz cv gw st tl gq".split(" "),["paises-lingua-portuguesa","portuguese-speaking-countries"],"pt");
  sub("q-hispanos",["Países que falam espanhol","Spanish-speaking countries"],n=>["Os "+n+" países com o espanhol como língua oficial.","The "+n+" countries where Spanish is an official language."],"es mx gt hn sv ni cr pa cu do co ve ec pe bo py cl ar uy gq".split(" "),["paises-lingua-espanhola","spanish-speaking-countries"],"es");
  sub("q-francofonos",["Países que falam francês","French-speaking countries"],n=>["Os "+n+" países com o francês como língua oficial.","The "+n+" countries where French is an official language."],"fr be ch lu mc ca ht sn ml bf ne td cf cm ga cg cd gq bj tg ci gn rw bi dj km mg sc vu".split(" "),["paises-lingua-francesa","french-speaking-countries"],"fr");
  sub("q-arabes",["Países que falam árabe","Arabic-speaking countries"],n=>["Os "+n+" países com o árabe como língua oficial.","The "+n+" countries where Arabic is an official language."],"ma dz tn ly eg sd mr so dj km td sa ye om ae qa bh kw iq sy jo lb".split(" "),["paises-lingua-arabe","arabic-speaking-countries"],"sa");
  // América Central + Caribe (recorte): os países pequenos que somem no mapa da América do Norte
  {const rows="bz gt sv hn ni cr pa cu jm ht do bs bb tt gd lc vc dm ag kn".split(" ").map(c=>world.D.find(r=>r[6]===c)).filter(Boolean);
   wgame("q-centro-caribe",["América Central e Caribe","Central America and the Caribbean"],["Os "+rows.length+" países da América Central e do Caribe, num mapa só deles.","The "+rows.length+" countries of Central America and the Caribbean, on a map of their own."],rows,["america-central-e-caribe","central-america-and-caribbean"],{sec:"rapidos",crop:1,flat:1,zoom:1,ctx:1,cc:"cr",lim:ql(rows.length)})}
  // Países-ilha: sem fronteira terrestre (menos a Austrália, que é continente) + os que dividem uma ilha com outro país.
  sub("q-ilhas",["Países-ilha","Island countries"],n=>["Os "+n+" países formados só por ilhas. Do Japão a Tuvalu.","The "+n+" countries made up only of islands. From Japan to Tuvalu."],world.D.filter(r=>{const c=by2[r[6]];return c&&!c.borders.length&&r[6]!=="au"}).map(r=>r[6]).concat("gb ie ht do pg tl id lk".split(" ")),["paises-ilha","island-countries"],"jp");
  sub("q-ue",["União Europeia","European Union"],n=>["Os "+n+" países-membros da União Europeia.","The "+n+" member states of the European Union."],"at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se".split(" "),["uniao-europeia","european-union"],"");
  sub("q-china-viz",["Vizinhos da China","China's neighbours"],n=>["Os "+n+" países que fazem fronteira terrestre com a China.","The "+n+" countries that share a land border with China."],"af bt mm in kz kp kg la mn np pk ru tj vn".split(" "),["vizinhos-da-china","neighbours-of-china"],"cn");
  // A a Z: um país por letra (a letra é a do nome no idioma da página).
  wgame("q-az",["Países de A a Z","Countries from A to Z"],["Um país para cada letra do alfabeto. Quantas letras você completa?","One country for each letter of the alphabet. How many letters can you fill?"],world.D,["paises-a-z","countries-a-z"],Object.assign({},Q,{lim:90,nock:1,cc:"",meta:{az:1,hint:["Um país para cada letra: vale a primeira letra do nome. Cada letra só uma vez.","One country per letter: the first letter of its name counts. Each letter only once."]}}));
  // De um país ao outro: pares próximos no mapa com 2 a 4 países no meio, ligados por fronteiras terrestres. O jogo sorteia 6 por partida.
  {// sem a ponte França–América do Sul (Guiana Francesa): a rota não atravessa o Atlântico.
   const FS=[ix.fr,ix.br,ix.sr],NBR=NBL.map((v,k)=>v.filter(j=>!(FS.includes(k)&&FS.includes(j)&&(k===ix.fr||j===ix.fr))));
   const big=rank(4,120).map(r=>ix[r[6]]).sort((a,b)=>a-b),dist=s=>{const d={[s]:0},q=[s];while(q.length){const a=q.shift();NBR[a].forEach(b=>{if(d[b]==null){d[b]=d[a]+1;q.push(b)}})}return d};
   const P=[];big.forEach(a=>{const d=dist(a);big.forEach(b=>{if(b>a&&d[b]>=3&&d[b]<=5&&Math.hypot(world.D[a][7][0]-world.D[b][7][0],world.D[a][7][1]-world.D[b][7][1])<=world.VB[2]*.11)P.push([a,b,d[b]])})});
   let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let k=P.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[P[k],P[j]]=[P[j],P[k]]}
   const pool=[3,4,5].flatMap(d=>P.filter(p=>p[2]===d).slice(0,90));
   wgame("q-rota",["De um país ao outro","From one country to another"],["Ligue dois países digitando os que ficam no caminho, por fronteiras terrestres. 6 rotas.","Connect two countries by typing the ones in between, across land borders. 6 routes."],world.D,["de-um-pais-ao-outro","country-to-country"],Object.assign({},Q,{lim:240,nock:1,cc:"",meta:{nb:NBR,rt:pool,hint:["Digite países que liguem os dois destacados, por fronteiras terrestres. Verde = no caminho mais curto.","Type countries that link the two highlighted ones across land borders. Green = on the shortest path."]}}))}
  // ---- Mais jogos rápidos: morte súbita (META.sd), comunidades chinesas, duas fronteiras, Mar do Sul da China
  const SDH=["Cada acerto aparece no mapa. Um país errado e o jogo acaba.","Each right answer shows up on the map. One wrong country and the game is over."];// morte súbita agora é de DIGITAR (o usuário achou a de clicar fácil demais)
  // morte súbita = jogo de clicar: o mapa todo é clicável (D = mundo inteiro), só os alvos (META.tg) valem
  const sd=(id,nm,ds,ccs,slug,cc,lim,ask)=>{if(typeof lim==="function"){ask=lim;lim=0}const all=world.D,tg=all.map((r,k)=>ccs.includes(r[6])?k:-1).filter(k=>k>=0),vr=all.filter(r=>(ccs.includes(r[6])||r[6]===cc)&&!/^(ru|fr)$/.test(r[6])); // Rússia e França (Guiana) esticariam o recorte pelo mundo todo
wgame(id,nm,ds(tg.length),all,slug,Object.assign({},Q,{lim:lim||ql(tg.length),cc,nock:1,zoom:1,vbRows:vr,meta:{sd:1,tg,home:cc?all.findIndex(r=>r[6]===cc):null,ask:ask(tg.length),hint:SDH,ph:ask(tg.length)}}))};
  const nbOf=c=>NBL[ix[c]].map(k=>world.D[k][6]);
  sd("q-sd-china",["Vizinhos da China: morte súbita","China's neighbours: sudden death"],n=>["Os "+n+" vizinhos da China, sem direito a erro.","China's "+n+" neighbours, with no room for mistakes."],nbOf("cn").filter(c=>c!=="hk"),["vizinhos-china-morte-subita","china-neighbours-sudden-death"],"cn",n=>["Digite os "+n+" vizinhos da China","Type China’s "+n+" neighbours"]);
  sd("q-sd-brasil",["Vizinhos do Brasil: morte súbita","Brazil's neighbours: sudden death"],n=>["Os "+n+" vizinhos do Brasil (a França conta pela Guiana Francesa), sem direito a erro.","Brazil's "+n+" neighbours (France counts through French Guiana), with no room for mistakes."],nbOf("br"),["vizinhos-brasil-morte-subita","brazil-neighbours-sudden-death"],"br",n=>["Digite os "+n+" vizinhos do Brasil","Type Brazil’s "+n+" neighbours"]);
  sd("q-sd-russia",["Vizinhos da Rússia: morte súbita","Russia's neighbours: sudden death"],n=>["Os "+n+" vizinhos terrestres da Rússia, sem direito a erro.","Russia's "+n+" land neighbours, with no room for mistakes."],nbOf("ru"),["vizinhos-russia-morte-subita","russia-neighbours-sudden-death"],"ru",n=>["Digite os "+n+" vizinhos da Rússia","Type Russia’s "+n+" neighbours"]);
  sd("q-sd-ue",["União Europeia: morte súbita","European Union: sudden death"],n=>["Os "+n+" membros da União Europeia, sem direito a erro.","The "+n+" EU members, with no room for mistakes."],"at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se".split(" "),["uniao-europeia-morte-subita","european-union-sudden-death"],"",n=>["Digite os "+n+" países da União Europeia","Type the "+n+" EU countries"]);
  // continentes inteiros em morte súbita (clicar)
  const byC=c=>world.D.filter(r=>r[2]===c).map(r=>r[6]);
  sd("q-sd-africa",["África: morte súbita","Africa: sudden death"],n=>["Os "+n+" países da África, sem direito a erro.","Africa's "+n+" countries, with no room for mistakes."],byC(0),["africa-morte-subita","africa-sudden-death"],"",n=>["Digite os "+n+" países da África","Type Africa’s "+n+" countries"]);
  sd("q-sd-europa",["Europa: morte súbita","Europe: sudden death"],n=>["Os "+n+" países da Europa, sem direito a erro.","Europe's "+n+" countries, with no room for mistakes."],byC(4),["europa-morte-subita","europe-sudden-death"],"",n=>["Digite os "+n+" países da Europa","Type Europe’s "+n+" countries"]);
  sd("q-sd-asia",["Ásia: morte súbita","Asia: sudden death"],n=>["Os "+n+" países da Ásia, sem direito a erro.","Asia's "+n+" countries, with no room for mistakes."],byC(3),["asia-morte-subita","asia-sudden-death"],"",n=>["Digite os "+n+" países da Ásia","Type Asia’s "+n+" countries"]);
  sd("q-sd-america-do-sul",["América do Sul: morte súbita","South America: sudden death"],n=>["Os "+n+" países da América do Sul, sem direito a erro.","South America's "+n+" countries, with no room for mistakes."],byC(2),["america-do-sul-morte-subita","south-america-sudden-death"],"",n=>["Digite os "+n+" países da América do Sul","Type South America’s "+n+" countries"]);
  sub("q-diaspora-cn",["Comunidades chinesas no mundo","Chinese communities around the world"],n=>["Os "+n+" países com as maiores comunidades chinesas fora da China (estimativas).","The "+n+" countries with the largest Chinese communities outside China (estimates)."],"th my us id sg ca ph mm au pe vn kr jp gb fr".split(" "),["comunidades-chinesas","chinese-communities"],"sg");
  {const one=new Set(nbOf("cn").concat("cn","hk")),two=[...new Set(nbOf("cn").flatMap(nbOf))].filter(c=>!one.has(c));
   sub("q-2front-cn",["A duas fronteiras da China","Two borders away from China"],n=>["Os "+n+" países que não tocam a China, mas fazem fronteira com um vizinho dela.","The "+n+" countries that don't touch China but border one of its neighbours."],two,["duas-fronteiras-china","two-borders-from-china"],"cn")}
  games.forEach(x=>{if(["q-china-viz","q-sd-china","q-2front-cn","q-mar-china","q-diaspora-cn"].includes(x.id))x.sec="china"});
  sub("q-mar-china",["Mar do Sul da China","South China Sea"],n=>["Os "+n+" países com litoral no Mar do Sul da China.","The "+n+" countries with a coast on the South China Sea."],"cn vn ph my bn id".split(" "),["mar-do-sul-da-china","south-china-sea"],"ph");games.find(x=>x.id==="q-mar-china").sec="china";
 }
 // ---- Mundo: sub-regiões, mares e rios, blocos e mais rankings (recortes com o mapa em volta)
 {const W2=(id,nm,ccs,slug,o={})=>{const rows=world.D.filter(r=>ccs.includes(r[6]));const de=o.de||["d"+(o.f?"a ":"o ")+nm[0],"of "+(o.the?"the ":"")+nm[1]];
   wgame(id,o.title||nm,[o.dp?o.dp[0].replace("N",rows.length):"Digite os "+rows.length+" países "+de[0]+" e veja o mapa ser preenchido.",o.dp?o.dp[1].replace("N",rows.length):"Type the "+rows.length+" countries "+de[1]+" and watch the map fill in."],rows,slug,Object.assign({zoom:1,cc:o.cc||""},o.crop===0?{}:{crop:1,flat:1,ctx:1,core:o.core||null}))};
  const WC=require("world-countries"),by2=Object.fromEntries(WC.map(c=>[c.cca2.toLowerCase(),c])),sr=(...k)=>world.D.filter(r=>k.includes((by2[r[6]]||{}).subregion)).map(r=>r[6]);
  const T=(pt,en)=>["Países "+pt,"Countries of "+en];
  W2("w-africa-ori",["África Oriental","East Africa"],sr("Eastern Africa"),["africa-oriental","east-africa"],{f:1,cc:"ke",title:T("da África Oriental","East Africa")});
  W2("w-africa-oci",["África Ocidental","West Africa"],sr("Western Africa"),["africa-ocidental","west-africa"],{f:1,cc:"ng",title:T("da África Ocidental","West Africa")});
  W2("w-africa-cen",["África Central","Central Africa"],sr("Middle Africa"),["africa-central","central-africa"],{f:1,cc:"cm",title:T("da África Central","Central Africa")});
  W2("w-africa-nor",["Norte da África","North Africa"],sr("Northern Africa"),["norte-da-africa","north-africa"],{cc:"eg",title:T("do Norte da África","North Africa")});
  W2("w-africa-aus",["África Austral","Southern Africa"],sr("Southern Africa","Eastern Africa").filter(c=>"za na bw ls sz zw zm mz mw ao".split(" ").includes(c)).concat("ao"),["africa-austral","southern-africa"],{f:1,cc:"za",title:T("da África Austral","Southern Africa")});
  W2("w-oriente-medio",["Oriente Médio","Middle East"],sr("Western Asia").filter(c=>!["ge","am","az"].includes(c)).concat("ir","eg"),["oriente-medio","middle-east"],{cc:"sa",the:1,title:T("do Oriente Médio","the Middle East")});
  W2("w-sudeste-asia",["Sudeste Asiático","Southeast Asia"],sr("South-Eastern Asia"),["sudeste-asiatico","southeast-asia"],{cc:"th",title:T("do Sudeste Asiático","Southeast Asia")});
  W2("w-sul-asia",["Sul da Ásia","South Asia"],sr("Southern Asia"),["sul-da-asia","south-asia"],{cc:"in",title:T("do Sul da Ásia","South Asia")});
  W2("w-leste-asia",["Leste Asiático","East Asia"],sr("Eastern Asia").filter(c=>c!=="hk"),["leste-asiatico","east-asia"],{cc:"jp",title:T("do Leste Asiático","East Asia")});
  W2("w-asia-central",["Ásia Central","Central Asia"],sr("Central Asia"),["asia-central","central-asia"],{f:1,cc:"kz",title:T("da Ásia Central","Central Asia")});
  W2("w-europa-norte",["Norte da Europa","Northern Europe"],sr("Northern Europe"),["norte-da-europa","northern-europe"],{cc:"se",title:T("do Norte da Europa","Northern Europe")});
  W2("w-europa-sul",["Sul da Europa","Southern Europe"],sr("Southern Europe"),["sul-da-europa","southern-europe"],{cc:"it",title:T("do Sul da Europa","Southern Europe")});
  W2("w-europa-oci",["Europa Ocidental","Western Europe"],sr("Western Europe"),["europa-ocidental","western-europe"],{f:1,cc:"de",core:r=>r[6]!=="fr",title:T("da Europa Ocidental","Western Europe")});
  W2("w-europa-les",["Europa Central e Oriental","Central and Eastern Europe"],sr("Central Europe","Eastern Europe"),["europa-central-oriental","central-eastern-europe"],{f:1,cc:"pl",core:r=>r[6]!=="ru",title:T("da Europa Central e Oriental","Central and Eastern Europe")});
  W2("w-balcas",["Bálcãs","Balkans"],sr("Southeast Europe").concat("gr","si"),["balcas","balkans"],{cc:"rs",de:["dos Bálcãs","of the Balkans"],title:T("dos Bálcãs","the Balkans")});
  W2("w-america-cen",["América Central","Central America"],sr("Central America"),["america-central","central-america"],{f:1,cc:"cr",title:T("da América Central","Central America")});
  W2("w-pacifico",["Ilhas do Pacífico","Pacific Islands"],sr("Melanesia","Micronesia","Polynesia"),["ilhas-do-pacifico","pacific-islands"],{crop:0,cc:"fj",de:["das ilhas do Pacífico","of the Pacific Islands"],title:["Países das ilhas do Pacífico","Pacific Island countries"]});
  // mares, rios e linhas do mapa
  const MD=n=>["Os N países com litoral no "+n[0]+".","The N countries with a coast on the "+n[1]+"."],RV=n=>["Os N países por onde passa o "+n[0]+".","The N countries the "+n[1]+" flows through."];
  W2("w-mediterraneo",["Mar Mediterrâneo","Mediterranean Sea"],"es fr mc it mt si hr ba me al gr tr cy sy lb il eg ly tn dz ma".split(" "),["mar-mediterraneo","mediterranean-sea"],{cc:"gr",core:r=>r[6]!=="fr",dp:MD(["Mar Mediterrâneo","Mediterranean Sea"]),title:["Países do Mediterrâneo","Mediterranean countries"]});
  W2("w-mar-negro",["Mar Negro","Black Sea"],"tr bg ro ua ru ge".split(" "),["mar-negro","black-sea"],{cc:"ge",core:r=>r[6]!=="ru",dp:MD(["Mar Negro","Black Sea"]),title:["Países do Mar Negro","Black Sea countries"]});
  W2("w-baltico",["Mar Báltico","Baltic Sea"],"se fi ru ee lv lt pl de dk".split(" "),["mar-baltico","baltic-sea"],{cc:"ee",core:r=>r[6]!=="ru",dp:MD(["Mar Báltico","Baltic Sea"]),title:["Países do Mar Báltico","Baltic Sea countries"]});
  W2("w-caspio",["Mar Cáspio","Caspian Sea"],"ru kz tm ir az".split(" "),["mar-caspio","caspian-sea"],{cc:"az",core:r=>r[6]!=="ru",dp:MD(["Mar Cáspio","Caspian Sea"]),title:["Países do Mar Cáspio","Caspian Sea countries"]});
  W2("w-nilo",["Rio Nilo","Nile"],"eg sd ss et ug ke tz rw bi cd er".split(" "),["rio-nilo","nile-river"],{cc:"eg",dp:["Os N países da bacia do Rio Nilo.","The N countries of the Nile basin."],title:["Países do Rio Nilo","Nile countries"]});
  W2("w-danubio",["Rio Danúbio","Danube"],"de at sk hu hr rs ro bg md ua".split(" "),["rio-danubio","danube-river"],{cc:"at",dp:RV(["Rio Danúbio","Danube"]),title:["Países do Rio Danúbio","Danube countries"]});
  W2("w-mekong",["Rio Mekong","Mekong"],"cn mm la th kh vn".split(" "),["rio-mekong","mekong-river"],{cc:"la",core:r=>r[6]!=="cn",dp:RV(["Rio Mekong","Mekong"]),title:["Países do Rio Mekong","Mekong countries"]});
  W2("w-equador",["Linha do Equador","Equator"],"ec co br st ga cg cd ug ke so mv id ki".split(" "),["linha-do-equador","equator"],{crop:0,cc:"ec",dp:["Os N países cortados pela Linha do Equador.","The N countries crossed by the Equator."],title:["Países da Linha do Equador","Countries on the Equator"]});
  // blocos e organizações (mapa-múndi inteiro)
  const BL=(id,nm,ccs,slug,dp,cc)=>W2(id,nm,ccs,slug,{crop:0,cc,dp,title:nm});
  BL("w-otan",["OTAN","NATO"],"al be bg ca hr cz dk ee fi fr de gr hu is it lv lt lu me nl mk no pl pt ro sk si es se tr gb us".split(" "),["otan","nato"],["Os N países-membros da OTAN.","The N member countries of NATO."],"");
  BL("w-g20",["G20","G20"],"ar au br ca cn fr de in id it jp mx ru sa za kr tr gb us".split(" "),["g20","g20"],["Os N países do G20 (além da União Europeia e da União Africana).","The N countries of the G20 (plus the EU and the African Union)."],"");
  BL("w-g7",["G7","G7"],"ca fr de it jp gb us".split(" "),["g7","g7"],["Os N países do G7, as grandes economias industrializadas.","The N countries of the G7, the big industrialised economies."],"");
  BL("w-brics",["BRICS","BRICS"],"br ru in cn za eg et ir ae id".split(" "),["brics","brics"],["Os N membros plenos do BRICS.","The N full members of BRICS."],"br");
  BL("w-asean",["ASEAN","ASEAN"],"bn kh id la my mm ph sg th vn tl".split(" "),["asean","asean"],["Os N membros da ASEAN, no Sudeste Asiático.","The N members of ASEAN, in Southeast Asia."],"");
  BL("w-opep",["OPEP","OPEC"],"dz cg gq ga ir iq kw ly ng sa ae ve".split(" "),["opep","opec"],["Os N membros da OPEP, a organização dos exportadores de petróleo.","The N members of OPEC, the oil exporters' organisation."],"");
  // mais rankings
  const HL2=HL.filter(h=>byCc[h[0]]&&h[3]>0&&h[4]>0),rk=(f,n,asc)=>HL2.slice().sort((a,b)=>asc?f(a)-f(b):f(b)-f(a)).slice(0,n).map(h=>h[0]);
  W2("w-menores30",["30 menores países","30 smallest countries"],rk(h=>h[3],30,1),["30-menores-paises","30-smallest-countries"],{crop:0,cc:"va",dp:["Os N menores países do mundo em área: muitos são ilhas e microestados.","The N smallest countries in the world by area: many are islands and microstates."],title:["30 menores países em área","30 smallest countries by area"]});
  W2("w-menos-pop30",["30 países menos populosos","30 least populous countries"],rk(h=>h[4],30,1),["30-paises-menos-populosos","30-least-populous-countries"],{crop:0,cc:"tv",dp:["Os N países com menos habitantes do mundo.","The N countries with the fewest people in the world."],title:["30 países menos populosos","30 least populous countries"]});
  W2("w-densos30",["30 países mais densos","30 most densely populated countries"],rk(h=>h[4]/h[3],30),["30-paises-mais-densos","30-most-dense-countries"],{crop:0,cc:"bd",dp:["Os N países com mais habitantes por km².","The N countries with the most people per km²."],title:["30 países mais densamente povoados","30 most densely populated countries"]});
  W2("w-vazios30",["30 países menos densos","30 least densely populated countries"],rk(h=>h[4]/h[3],30,1),["30-paises-menos-densos","30-least-dense-countries"],{crop:0,cc:"mn",dp:["Os N países com menos habitantes por km².","The N countries with the fewest people per km²."],title:["30 países menos densamente povoados","30 least densely populated countries"]});
 }
 wgame("top-area30",["30 maiores países em área","30 largest countries by area"],["Os 30 maiores países do mundo em extensão territorial.","The 30 largest countries in the world by land area."],rank(3,30),["30-maiores-paises","30-largest-countries"],{zoom:1});
}
// ---------- 2) estados e regiões
const CFG=[ // iso_a2, unidades PT, unidades EN, "de" PT, "de" EN, singular PT, singular EN, clip, regiões(PT)
["US","Estados","states","dos Estados Unidos","of the United States","estado","state",null,{Midwest:"Meio-Oeste",South:"Sul",West:"Oeste",Northeast:"Nordeste"}],
["JP","Prefeituras","prefectures","do Japão","of Japan","prefeitura","prefecture",null,{Hokkaido:"Hokkaido",Tohoku:"Tohoku",Kanto:"Kanto",Chubu:"Chubu",Kinki:"Kinki",Chugoku:"Chugoku",Shikoku:"Shikoku",Kyushu:"Kyushu"}],
["CA","Províncias e territórios","provinces and territories","do Canadá","of Canada","província","province",null,{"Eastern Canada":"Leste","Western Canada":"Oeste","Northern Canada":"Norte"}],
["MX","Estados","states","do México","of Mexico","estado","state"],
["AU","Estados e territórios","states and territories","da Austrália","of Australia","estado","state"],
["RU","Regiões","regions","da Rússia","of Russia","região","region",null,{Volga:"Volga",Central:"Central",Siberian:"Sibéria",Northwestern:"Noroeste",["Far Eastern"]:"Extremo Oriente",Urals:"Urais",Southern:"Sul","North Caucasus":"Cáucaso Norte"}],
["PY","Departamentos","departments","do Paraguai","of Paraguay","departamento","department"],
["AR","Províncias","provinces","da Argentina","of Argentina","província","province"],
["IN","Estados e territórios","states and territories","da Índia","of India","estado","state",null,{Northeast:"Nordeste",Central:"Centro",South:"Sul",East:"Leste",North:"Norte",West:"Oeste"}],
["DE","Estados","states","da Alemanha","of Germany","estado","state"],
["CO","Departamentos","departments","da Colômbia","of Colombia","departamento","department"],
["CL","Regiões","regions","do Chile","of Chile","região","region",[-77,-56.5,-65,-17]],
["PE","Regiões","regions","do Peru","of Peru","região","region"],
["ID","Províncias","provinces","da Indonésia","of Indonesia","província","province"],
["TR","Províncias","provinces","da Turquia","of Turkey","província","province"],
["UY","Departamentos","departments","do Uruguai","of Uruguay","departamento","department"],
["BO","Departamentos","departments","da Bolívia","of Bolivia","departamento","department"],
["VE","Estados","states","da Venezuela","of Venezuela","estado","state"],
["ZA","Províncias","provinces","da África do Sul","of South Africa","província","province",[16,-35,33,-22]],
["PL","Voivodias","voivodeships","da Polônia","of Poland","voivodia","voivodeship"],
["UA","Regiões","regions","da Ucrânia","of Ukraine","região","region"],
["KZ","Regiões","regions","do Cazaquistão","of Kazakhstan","região","region"],
["NG","Estados","states","da Nigéria","of Nigeria","estado","state"],
["EG","Governadorias","governorates","do Egito","of Egypt","governadoria","governorate"],
["KR","Províncias","provinces","da Coreia do Sul","of South Korea","província","province"],
["VN","Províncias","provinces","do Vietnã","of Vietnam","província","province"],
["TH","Províncias","provinces","da Tailândia","of Thailand","província","province"],
["PH","Províncias","provinces","das Filipinas","of the Philippines","província","province"],
["IR","Províncias","provinces","do Irã","of Iran","província","province"],
["SA","Regiões","regions","da Arábia Saudita","of Saudi Arabia","região","region"],
["CH","Cantões","cantons","da Suíça","of Switzerland","cantão","canton"],
["AT","Estados","states","da Áustria","of Austria","estado","state"],
["BE","Províncias","provinces","da Bélgica","of Belgium","província","province"],
["NL","Províncias","provinces","dos Países Baixos","of the Netherlands","província","province",[3,50.5,7.5,53.8]],
["SE","Condados","counties","da Suécia","of Sweden","condado","county"],
["FI","Regiões","regions","da Finlândia","of Finland","região","region"],
["CU","Províncias","provinces","de Cuba","of Cuba","província","province"],
["EC","Províncias","provinces","do Equador","of Ecuador","província","province",[-82,-5.5,-74,2]],
["PT","Distritos","districts","de Portugal","of Portugal","distrito","district",[-10,36,-6,42.5]]];
const ne=JSON.parse(fs.readFileSync(NE1,"utf8")).features;
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
function dp(p,t){if(p.length<3)return p;let m=0,i=0;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;for(let k=1;k<p.length-1;k++){const d=Math.abs(dy*p[k][0]-dx*p[k][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;i=k}}return m>t?dp(p.slice(0,i+1),t).slice(0,-1).concat(dp(p.slice(i),t)):[a,b]}
const ring=(q,t)=>{q=q.slice(0,-1);const h=q.length>>1;return dp(q.slice(0,h+1),t).slice(0,-1).concat(dp(q.slice(h).concat([q[0]]),t).slice(0,-1))};
const clean=(s,en)=>String(s||"").replace(/ (Prefecture|Province|State|Governorate|Region|Oblast|Department|County|Canton)$/i,"").replace(/^de /,"").replace(/^del /,"").trim();
const key=x=>String(x).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
const sl=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const rep=[];const ADM=require("./admfix.js");// nomes corrigidos e linhas sem nome fora
const OVR={"US|District of Columbia":["Distrito de Columbia","District of Columbia",["dc","washington dc"]],"RU|Altay":["Krai de Altai","Altai Krai",[]],"RU|Gorno-Altay":["República de Altai","Altai Republic",[]],"RU|Moskovskaya":["Oblast de Moscou","Moscow Oblast",[]],"RU|Moskva":["Moscou","Moscow City",["moscow","moscovo"]],
"AR|Buenos Aires":["Buenos Aires","Buenos Aires Province",[]],"AR|Ciudad de Buenos Aires":["Cidade de Buenos Aires","Buenos Aires City",["caba"]],"PE|Lima":["Lima","Lima Region",[]],"PE|Lima Province":["Província de Lima","Lima Province",[]],
"UA|Kiev":["Oblast de Kiev","Kyiv Oblast",[]],"UA|Kiev City":["Kiev","Kyiv City",["kyiv"]],"KZ|Almaty":["Região de Almaty","Almaty Region",[]],"KZ|Almaty City":["Almaty","Almaty City",[]]};
for(const [iso,uPt,uEn,dePt,deEn,sPt,sEn,clip,regPt] of CFG){
 let fs1=ne.filter(f=>f.properties.iso_a2===iso&&f.geometry);
 const cr=countries.find(r=>r[6]===iso.toLowerCase());if(!cr){rep.push(iso+": país não encontrado");continue}
 const units=[];
 for(const f of fs1){let polys=(f.geometry.type==="Polygon"?[f.geometry.coordinates]:f.geometry.coordinates).map(p=>p[0].map(q=>[iso==="RU"&&q[0]<0?q[0]+360:q[0],q[1]]));
  if(clip)polys=polys.filter(p=>{const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cy=p.reduce((s,q)=>s+q[1],0)/p.length;return cx>=clip[0]&&cx<=clip[2]&&cy>=clip[1]&&cy<=clip[3]});
  if(!polys.length)continue;
  polys.sort((a,b)=>area(b)-area(a));const big=area(polys[0]);polys=polys.filter(p=>area(p)>=big*0.003).slice(0,20);
  const p=f.properties,o=OVR[iso+"|"+p.name];units.push({p,polys,pt:o?o[0]:clean(p.name_pt||p.name),en:o?o[1]:clean(p.name_en||p.name),nm:o?o[1]:clean(p.name),ex:o?o[2]:[]});}
 if(units.length<5||units.length>110){rep.push(iso+": "+units.length+" unidades, ignorado");continue}
 // inset EUA: Alasca e Havaí
 let tr=(lon,lat,u)=>[lon,lat];
 if(iso==="US"){tr=(lon,lat,u)=>{const n=u.p.name;if(n==="Alaska"){const l=lon<0?lon:lon-360;return[-124+(l+150)*0.33,25.5+(lat-62)*0.5]}if(n==="Hawaii")return[-107+(lon+157)*1.2,24.5+(lat-20.5)*1.2];return[lon,lat]}}
 const pts=[];units.forEach(u=>u.polys.forEach(r=>r.forEach(q=>{const z=tr(q[0],q[1],u);q[0]=z[0];q[1]=z[1];pts.push(q)})));
 const lat0=pts.reduce((s,q)=>s+q[1],0)/pts.length,K=Math.cos(lat0*Math.PI/180);
 const X=pts.map(q=>q[0]*K),Y=pts.map(q=>-q[1]),X0=minv(X),X1=maxv(X),Y0=minv(Y),Y1=maxv(Y);
 const S=900/Math.max(X1-X0,Y1-Y0),W=Math.round((X1-X0)*S)+100,H=Math.round((Y1-Y0)*S)+100,OX=50,OY=50;
 const pj=(lon,lat)=>[Math.round((lon*K-X0)*S+OX),Math.round((-lat-Y0)*S+OY)];
 const pathOf=rs=>rs.map(r=>{const q=ring(r.map(p=>pj(p[0],p[1])),0.8);let rel=[],px=q[0][0],py=q[0][1];for(let i=1;i<q.length;i++){const dx=q[i][0]-px,dy=q[i][1]-py;if(dx||dy){rel.push(dx+" "+dy);px=q[i][0];py=q[i][1]}}return rel.length<3?"":"M"+q[0][0]+" "+q[0][1]+"l"+rel.join(" ").replace(/ -/g,"-")+"z"}).join("");
 // regiões
 const rg=[...new Set(units.map(u=>u.p.region).filter(Boolean))];let useReg=regPt&&rg.length>=2&&rg.length<=8&&units.every(u=>u.p.region);
 const regs=useReg?rg.filter(x=>regPt[x]):[];if(useReg&&regs.length!==rg.length)useReg=false;
 const D=ADM.fix(units.map(u=>{const d=pathOf(u.polys),b=u.polys[0].map(q=>pj(q[0],q[1])),xs=b.map(q=>q[0]),ys=b.map(q=>q[1]);
  const al=[u.nm,u.en,u.pt].concat(u.ex).filter(Boolean);const nmPt=u.pt,nmEn=u.en;
  return[nmPt,al,useReg?rg.indexOf(u.p.region):0,1,d,nmEn,iso+"-"+key(u.nm),[Math.round((minv(xs)+maxv(xs))/2),Math.round((minv(ys)+maxv(ys))/2)],(maxv(xs)-minv(xs))<45&&(maxv(ys)-minv(ys))<45?1:0]}));
 // nomes duplicados
 const seen={};D.forEach(r=>{const k=key(r[0]);seen[k]=(seen[k]||0)+1});const dup=Object.keys(seen).filter(k=>seen[k]>1);if(dup.length)rep.push(iso+": nomes repetidos "+dup.join(","));
 const ctx=D.map(r=>r[4]).join("");const id="adm-"+iso.toLowerCase();
 const meta={id,t:"p",name:[uPt[0].toUpperCase()+uPt.slice(1)+" "+dePt,uEn[0].toUpperCase()+uEn.slice(1)+" "+deEn],ph:[ADM.ph(sPt),"Type a "+sEn+"…"],lim:lim(D.length,7),reg:useReg?[rg.map(x=>regPt[x]),rg]:[[uPt[0].toUpperCase()+uPt.slice(1)],[uEn[0].toUpperCase()+uEn.slice(1)]],flatReg:useReg?0:1};
 out(id,"const D="+JSON.stringify(D)+";const CTX="+JSON.stringify(ctx)+";const VB=[0,0,"+W+","+H+"];const META="+JSON.stringify(meta)+";");
 const feat=["US","JP","CA","MX","AU","RU","AR","PY"].includes(iso);
 games.push({cc:iso.toLowerCase(),id,sec:"estados",slug:[sl(uPt.split(" ")[0])+"-"+sl(cr[0]),sl(uEn.split(" ")[0])+"-"+sl(cr[5])],name:meta.name,n:D.length,lim:meta.lim,type:"p",feat,
  desc:["Digite "+(/^(estados|departamentos|distritos|cantões|condados|territórios|municípios|oblasts|emirados)/i.test(uPt)?"os ":"as ")+D.length+" "+uPt.toLowerCase()+" "+dePt+" e veja o mapa ser preenchido.","Type all "+D.length+" "+uEn+" "+deEn+" and watch the map fill in."]});
 rep.push(iso+": "+D.length+" unidades"+(useReg?" ("+rg.length+" regiões)":"")+", pequenas "+D.filter(r=>r[8]).length);
}
// ---------- 3) capitais
const pp=JSON.parse(fs.readFileSync(PP,"utf8")).features.map(f=>f.properties).filter(p=>p.ADM0CAP===1);
const K0=world.VB[2]/360,pjw=(lon,lat)=>[Math.round((lon+180)*K0),Math.round((84-Math.max(-63,Math.min(87,lat)))*K0)];
const CAPX={mx:["Ciudad de Mexico","Mexico DF","CDMX"],us:["Washington DC","Washington D.C."],in:["Nova Deli","New Delhi","Nueva Delhi"],cn:["Beijing","Peking","Pequim","Pekin"],ua:["Kiev","Kyiv","Kyiv"],mm:["Naypyidaw","Nay Pyi Taw"],lk:["Sri Jayawardenepura Kotte","Kotte"],ci:["Yamoussoukro"],bo:["Sucre","La Paz"],za:["Pretoria","Tshwane"],nl:["Amsterdam"],sa:["Riad","Riyadh","Riyad"],ae:["Abu Dhabi","Abu Dabi"],cz:["Praga","Prague","Praha"],gr:["Atenas","Athens","Athina"],ru:["Moscow","Moscou","Moscu","Moskva"],eg:["El Cairo","Al Qahira","Cairo"],jp:["Tokyo","Toquio","Tokio"],kr:["Seoul","Seul"],th:["Bangkok","Banguecoque","Bangcoc","Krung Thep"],ph:["Manila","Manilha"],pk:["Islamabad"],ir:["Tehran","Teerao","Teheran"],iq:["Bagdad","Baghdad","Bagda"],tr:["Ankara","Angora"],ch:["Berna","Bern","Berne"],at:["Viena","Vienna","Wien"],be:["Bruxelas","Brussels","Bruselas","Bruxelles"],dk:["Copenhague","Copenhagen","Kobenhavn"],se:["Estocolmo","Stockholm"],pl:["Varsovia","Varsovie","Warschau","Warsaw","Warszawa"],ro:["Bucareste","Bucharest","Bucarest","Bucuresti"],hu:["Budapeste","Budapest"],fi:["Helsinque","Helsinki","Helsinki"],no:["Oslo"],pt:["Lisboa","Lisbon","Lisbonne","Lissabon"],es:["Madri","Madrid"],it:["Roma","Rome","Rom"],de:["Berlim","Berlin"],fr:["Paris"],gb:["Londres","London","Londra"],ie:["Dublin","Dublim","Baile Atha Cliath"],br:["Brasilia","Brasília"],ar:["Buenos Aires"],pe:["Lima"],cl:["Santiago","Santiago de Chile"],co:["Bogota","Bogotá","Santa Fe de Bogota"],ve:["Caracas"],cu:["Havana","La Habana","Habana"],ca:["Ottawa","Otawa"],au:["Canberra","Camberra"],nz:["Wellington"],ng:["Abuja"],ke:["Nairobi","Nairóbi"],et:["Addis Abeba","Addis Ababa","Adis Abeba"],ma:["Rabat"],dz:["Argel","Algiers","Alger","Argelia"],tn:["Tunis","Tunez"],ly:["Tripoli","Tripoli"],sd:["Cartum","Khartoum","Jartum"],cd:["Kinshasa","Kinsasa"],ao:["Luanda"],mz:["Maputo"],zw:["Harare"],tz:["Dodoma"],gh:["Acra","Accra"],sn:["Dacar","Dakar"],il:["Jerusalem","Jerusalen","Jerusalém","Yerushalayim"],vn:["Hanoi","Hanói"],id:["Jacarta","Jakarta","Yakarta"],my:["Kuala Lumpur"],sg:["Singapura","Singapore","Singapur"],bd:["Daca","Dhaka","Dacca"],np:["Katmandu","Kathmandu","Catmandu"],af:["Cabul","Kabul"],uz:["Tashkent","Tasquente"],kz:["Astana","Nur-Sultan","Astana"],mn:["Ulan Bator","Ulaanbaatar","Ulán Bator"],kp:["Pyongyang","Pionguiangue"],tw:[]};
const caps=[];
for(const r of countries){const c=pp.filter(p=>String(p.ISO_A2).toLowerCase()===r[6]).sort((a,b)=>b.POP_MAX-a.POP_MAX)[0];if(!c){rep.push("sem capital: "+r[6]);continue}
 const lat=x=>x&&/^[A-Za-zÀ-ÿĀ-ſ\s\-\.\'’]+$/.test(x),ex=(CAPX[r[6]]||[]),al=[c.NAME,c.NAME_EN,c.NAMEASCII,c.NAME_PT,c.NAME_ES,c.NAME_FR,c.NAME_DE,c.NAME_IT,c.NAME_NL,c.NAME_SV,c.NAME_TR,c.NAME_ID,c.NAME_PL,c.NAME_VI,c.NAME_HU,...String(c.NAMEALT||"").split(";"),...ex].map(x=>x&&x.trim()).filter(x=>lat(x)&&x!==c.NAME_PT&&x!==c.NAME_EN);
 caps.push({row:[c.NAME_PT||c.NAME,[...new Set(al)],r[2],1,"",c.NAME_EN||c.NAME,"cap-"+r[6],pjw(c.LONGITUDE,c.LATITUDE),0],pop:c.POP_MAX,cont:r[2]})}
caps.push({row:["Juba",[],0,1,"","Juba","cap-ss",pjw(31.58,4.85),0],pop:525000,cont:0},{row:["Yaren",[],5,1,"","Yaren","cap-nr",pjw(166.92,-0.55),0],pop:1000,cont:5});
// Kosovo (Pristina): fora da tabela de capitais do Natural Earth usada acima
if(!caps.some(c=>c.row[6]==="cap-xk"))caps.push({row:["Pristina",["Prishtina","Prishtinë","Priština","Priştina","Prístina"],4,1,"","Pristina","cap-xk",pjw(21.166,42.667),0],pop:217000,cont:4});
const wctx=world.D.map(r=>r[4]).join("");
const crop=rows=>{const xs=rows.map(r=>r[7][0]),ys=rows.map(r=>r[7][1]);let x0=minv(xs)-70,x1=maxv(xs)+70,y0=minv(ys)-60,y1=maxv(ys)+60;let w=Math.max(260,x1-x0),h=Math.max(150,y1-y0);const r=w/h;if(r<1.5){const nw=h*1.5;x0-=(nw-w)/2;w=nw}else if(r>2.3){const nh=w/2.3;y0-=(nh-h)/2;h=nh}
 x0=Math.max(0,Math.min(world.VB[2]-w,x0));y0=Math.max(0,Math.min(world.VB[3]-h,y0));return[Math.round(x0),Math.round(y0),Math.round(w),Math.round(h)]};
const capGame=(id,name,desc,rows,opt={})=>{const VB=opt.crop?crop(rows):world.VB,meta={id,t:"c",name,ph:["Digite uma capital…","Type a capital…"],lim:opt.lim||capLim(opt.rand||rows.length),reg:CONT,zoom:1,rand:opt.rand||0,flatReg:opt.flat?1:0};
 out(id,"const D="+JSON.stringify(rows)+";const CTX="+JSON.stringify(wctx)+";const VB="+JSON.stringify(VB)+";const META="+JSON.stringify(meta)+";");
 games.push({id,sec:"capitais",slug:[opt.slug[0],opt.slug[1]],name,n:opt.rand||rows.length,lim:meta.lim,type:"c",feat:!!opt.feat,desc});};
capGame("cap-world",["Capitais do mundo","World capitals"],["Digite as "+caps.length+" capitais do mundo e veja os pontos surgirem no mapa.","Type all "+caps.length+" world capitals and watch the dots appear on the map."],caps.map(c=>c.row),{slug:["capitais-do-mundo","world-capitals"],feat:1,lim:900});
FC.forEach(([slug,pt,en,dePt,deEn],c)=>{const rows=caps.filter(x=>x.cont===c).map(x=>x.row);capGame("cap-"+slug,["Capitais "+dePt,"Capitals "+deEn],["Digite as "+rows.length+" capitais "+dePt+".","Type the "+rows.length+" capitals "+deEn+"."],rows,{crop:1,flat:1,slug:["capitais-"+slug,"capitals-"+slug],feat:c===4});});
capGame("cap-rand20",["20 capitais aleatórias","20 random capitals"],["Vinte capitais sorteadas a cada partida: quantas você acha no mapa?","Twenty random capitals every game: how many can you place on the map?"],caps.map(c=>c.row),{rand:20,slug:["20-capitais-aleatorias","20-random-capitals"],feat:1,lim:180});
const byPop=caps.slice().sort((a,b)=>b.pop-a.pop);
capGame("cap-top20",["20 capitais mais populosas","20 most populous capitals"],["As 20 capitais com mais habitantes do mundo.","The 20 most populous capital cities in the world."],byPop.slice(0,20).map(c=>c.row),{slug:["20-capitais-mais-populosas","20-most-populous-capitals"],feat:1,lim:180});
capGame("cap-top50",["50 capitais mais populosas","50 most populous capitals"],["As 50 capitais com mais habitantes do mundo.","The 50 most populous capital cities in the world."],byPop.slice(0,50).map(c=>c.row),{slug:["50-capitais-mais-populosas","50-most-populous-capitals"],lim:390});

// ---------- 4) adivinhe a forma (jogos "s": dados só META; o motor é src/client/shapeq.js)
{const DEUS="nr tv ki mh pw fm sc km st mv kn ag dm to vu sb bn sz ls dj bh mt li ad sm mc va mu cv gd vc lc bb ws gq gm gw tl".split(" ");
 const sq=(id,slug,name,desc,o)=>{const meta={id,sq:1,m:o.m,lim:o.lim,n:o.n||0,pool:o.pool,lives:3,deus:o.pool==="deus"?DEUS:DEUS,name,ph:["Digite o país…","Type the country…"]};
  out(id,"const META="+JSON.stringify(meta)+";");games.push({id,sec:"formas",slug,name,n:o.n||0,lim:o.lim,type:"s",feat:false,desc,cc:"",lvl:o.lvl||""})};
 sq("sq-3erros",["adivinhe-a-forma-3-erros","guess-the-shape-3-mistakes"],["Adivinhe a forma: 3 erros","Guess the shape: 3 mistakes"],["Uma silhueta, quatro opções. Morte súbita: o jogo acaba no terceiro erro.","One silhouette, four options. Sudden death: the game ends on your third mistake."],{m:"c",lim:120});
 sq("sq-facil",["escreva-a-forma-facil","type-the-shape-easy"],["Escreva a forma: Fácil","Type the shape: Easy"],["20 países bem conhecidos: veja a silhueta e digite o nome.","20 well-known countries: see the silhouette and type the name."],{m:"t",lim:200,n:20,pool:0});
 sq("sq-medio",["escreva-a-forma-medio","type-the-shape-medium"],["Escreva a forma: Médio","Type the shape: Medium"],["25 países de dificuldade média: veja a silhueta e digite o nome.","25 countries of medium difficulty: see the silhouette and type the name."],{m:"t",lim:250,n:25,pool:1});
 sq("sq-dificil",["escreva-a-forma-dificil","type-the-shape-hard"],["Escreva a forma: Difícil","Type the shape: Hard"],["15 países difíceis de reconhecer: veja a silhueta e digite o nome.","15 hard-to-recognise countries: see the silhouette and type the name."],{m:"t",lim:150,n:15,pool:2});
 sq("sq-deus",["escreva-a-forma-deus","type-the-shape-god"],["Escreva a forma: DEUS","Type the shape: GOD"],["10 países e ilhas quase desconhecidos. Só para quem conhece o mundo todo.","10 little-known countries and islands. Only for true geography gods."],{m:"t",lim:100,n:10,pool:"deus"});}
fs.writeFileSync(R("data/gx.json"),JSON.stringify(games));
console.log(rep.join("\n"));console.log("jogos",games.length,"tamanho KB",Math.round(fs.readdirSync(R("data/gx")).reduce((s,f)=>s+fs.statSync(R("data/gx/"+f)).size,0)/1024));
