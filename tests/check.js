// Verificação estática do site gerado: links, arquivos, SEO, orçamentos de tamanho e consistência dos dados.
// Uso: node tests/check.js [pasta-do-site]
const fs=require("fs"),path=require("path"),zlib=require("zlib"),vm=require("vm");
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,"..","site"));
const LIMITS={maxFiles:20000,maxFileBytes:25*1024*1024,gz:{"assets/app.js":20e3,"assets/data.js":150e3,"assets/style.css":13e3,"assets/side.js":8e3}};
let fail=0,warn=0;const bad=m=>{fail++;console.log("✗ "+m)},ok=m=>console.log("✓ "+m);
const files=[];(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);fs.statSync(p).isDirectory()?walk(p):files.push(p)}})(ROOT);
const rel=p=>path.relative(ROOT,p).split(path.sep).join("/"),set=new Set(files.map(rel));
// 1 limites do Cloudflare Pages
files.length<=LIMITS.maxFiles?ok(files.length+" arquivos (limite grátis 20.000)"):bad("arquivos demais: "+files.length);
const big=files.filter(f=>fs.statSync(f).size>LIMITS.maxFileBytes);big.length?bad("arquivo acima de 25 MiB: "+big.map(rel)):ok("nenhum arquivo acima de 25 MiB");
for(const[f,max]of Object.entries(LIMITS.gz)){const n=zlib.gzipSync(fs.readFileSync(path.join(ROOT,f))).length;n<=max?ok(f+" "+(n/1024).toFixed(1)+" KB gz (orçamento "+max/1000+" KB)"):bad(f+" estourou o orçamento: "+n+" B gz")}
// 2 sintaxe dos scripts
for(const f of files.filter(f=>/assets\/.*\.js$/.test(f)))try{new vm.Script(fs.readFileSync(f,"utf8"),{filename:rel(f)})}catch(e){bad("sintaxe "+rel(f)+": "+e.message)}
ok("sintaxe dos scripts verificada");
// 3 páginas
// SITE_URL pode ter subcaminho (ex.: GitHub Pages em /huangjin): as URLs absolutas do sitemap e do hreflang vêm com ele.
const PFX=(()=>{try{return new URL(process.env.SITE_URL||"http://x").pathname.replace(/\/$/,"")}catch(e){return ""}})();
const html=files.filter(f=>f.endsWith(".html")),exists=u=>{u=u.split("#")[0].split("?")[0];if(PFX&&u.startsWith(PFX+"/"))u=u.slice(PFX.length);if(!u)return true;if(u.endsWith("/"))u+="index.html";return set.has(u.replace(/^\//,""))};
let links=0;const alt={};
for(const f of html){const h=fs.readFileSync(f,"utf8"),r=rel(f);
  if(/http-equiv="refresh"/.test(h))continue;// só redirecionamento (ex.: /desafios/ → /jogos/)
  if(!/<title>[^<]{5,}<\/title>/.test(h))bad(r+": sem <title>");
  if(!/<meta name="description" content="[^"]{20,}"/.test(h))bad(r+": sem meta description");
  if(!/rel="canonical"/.test(h))bad(r+": sem canonical");
  if(!/hreflang="pt"/.test(h)||!/hreflang="en"/.test(h))bad(r+": sem hreflang pt/en");
  for(const m of h.matchAll(/(?:href|src)="(\/[^"\/][^"]*|\/)"/g)){links++;if(!exists(m[1]))bad(r+": link quebrado "+m[1])}
  for(const m of h.matchAll(/hreflang="(pt|en)" href="https?:\/\/[^\/"]+([^"]*)"/g))if(!exists(m[2]))bad(r+": hreflang aponta para página inexistente "+m[2])}
ok(html.length+" páginas e "+links+" links internos checados");
// 4 sitemap
const sm=fs.readFileSync(path.join(ROOT,"sitemap.xml"),"utf8");let n=0;for(const m of sm.matchAll(/<loc>https?:\/\/[^\/<]+([^<]*)<\/loc>/g)){n++;if(!exists(m[1]))bad("sitemap: "+m[1]+" não existe")}
// páginas com noindex (ex.: /novo/, teste de visual) ficam fora do sitemap de propósito
const idx=html.filter(f=>!/name="robots" content="noindex"/.test(fs.readFileSync(f,"utf8"))).length;
n===idx?ok("sitemap cobre as "+n+" páginas"):bad("sitemap tem "+n+" URLs, mas há "+idx+" páginas");
// 5 dados e desafios
const S=require("../src/client/shared.js");
for(const f of html){const h=fs.readFileSync(f,"utf8");if(/[?&]q=[a-z0-9-]+"/.test(h)||/id="(menu|game|end)"/.test(h))bad(rel(f)+": resto do motor antigo (?q= ou painel #menu/#game/#end)")}
for(const b of S.BADGES)for(const it of b.items){if(!(it.fill||it.kq||it.hl||it.days))bad("selo "+b.id+" tem item de tipo desconhecido");if(it.fill&&!S.FILL.some(z=>z.g===it.fill))bad("selo "+b.id+" usa jogo inexistente "+it.fill)}
{const U=new Function(fs.readFileSync(path.join(ROOT,"index.html"),"utf8").match(/window\.U=(\{[^}]*\})/)[1].replace(/^/,"return "))();
 for(const b of S.BADGES)for(const it of b.items)if(!S.iurl(it,U))bad("selo "+b.id+": botão Jogar sem endereço ("+JSON.stringify(it)+")")}
ok(S.BADGES.length+" selos com itens válidos");
const FOTOS=JSON.parse(fs.readFileSync(path.join(__dirname,"..","data","quiz-fotos.json"),"utf8"));
// todo texto em inglês dos quizzes precisa de tradução em data/es-kq.json (nome igual nos dois idiomas = ele mesmo)
{const E=JSON.parse(fs.readFileSync(path.join(__dirname,"..","data","es-kq.json"),"utf8")),K=JSON.parse(fs.readFileSync(path.join(__dirname,"..","data","kq.json"),"utf8")),en=x=>Array.isArray(x)?x[1]:x;
 for(const id in K){const f=new Set();for(const q of K[id])for(const x of[q.p,...q.o]){const t=en(x);if(/[a-z]/i.test(t)&&!E[t]&&!E[id+":"+t])f.add(t)}if(f.size)bad("quiz "+id+" sem espanhol em data/es-kq.json: "+[...f].join(" | "))}}
const KQ=JSON.parse(fs.readFileSync(path.join(__dirname,"..","data","kq.json"),"utf8"));
for(const z of S.QUIZ){const qs=KQ[z.id];if(!qs){bad("quiz sem perguntas: "+z.id);continue}
  qs.forEach((q,k)=>{if(!(q.o.length>=2&&q.o.length<=4&&q.c>=0&&q.c<q.o.length))bad("quiz "+z.id+" pergunta "+(k+1)+" inválida");[].concat(q.i||[],q.oi||[]).forEach(n=>{if(!fs.existsSync(path.join(__dirname,"..","src","quiz",n.includes(".")?n:n+".svg")))bad("quiz "+z.id+": imagem inexistente "+n);if(n.includes(".")&&!(FOTOS[n]||[])[2])bad("foto sem crédito em data/quiz-fotos.json: "+n)})})}
for(const b of S.BADGES)for(const it of b.items)if(it.kq&&!KQ[it.kq])bad("selo "+b.id+" usa quiz inexistente "+it.kq);
ok(S.QUIZ.length+" quizzes de conhecimento validados");
for(const g of Object.keys(S.GN))if(!fs.existsSync(path.join(__dirname,"..","site","assets",({shape:"data",flag:"data"})[g]?"data.js":g+"-data.js")))bad("faltam dados do jogo "+g);
const hl=JSON.parse(fs.readFileSync(path.join(__dirname,"..","data","hl.json"),"utf8"));
hl.length>=190&&hl.filter(r=>!(r[4]>0&&r[5]>0)).length<=2?ok("Maior ou menor: "+hl.length+" países com população e PIB"):bad("hl.json incompleto");
// 6 número da descrição ("Digite os 54…") = META.n / gx.json, nos dados e nas páginas PT/EN/ES
{const GXJ=require("../data/gx.json"),{gUrl}=require("../lib/gx.js"),DD=path.join(__dirname,"..","data");
 const load=f=>{const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(f,"utf8")+";this.D=typeof D!=='undefined'?D:null;this.META=typeof META!=='undefined'?META:{};",c);return c};
 const num=s=>{const m=String(s||"").match(/\d+/);return m?+m[0]:null},desc=u=>{const f=path.join(ROOT,u.replace(/^\//,""),"index.html");if(!fs.existsSync(f))return undefined;const m=fs.readFileSync(f,"utf8").match(/<meta name="description" content="([^"]*)"/);return m?m[1]:""};
 let k=0;
 for(const g of GXJ){const f=path.join(DD,"gx",g.id+".js");if(!fs.existsSync(f)){bad("jogo "+g.id+": falta data/gx/"+g.id+".js");continue}
  const{D,META:M}=load(f),items=M.rand||(M.sq?M.n:M.tg?M.tg.length:D?D.length:null);
  if(items!==g.n)bad("jogo "+g.id+": gx.json diz n="+g.n+", mas os dados têm "+items+" itens");
  if(M.n!=null&&M.n!==g.n)bad("jogo "+g.id+": META.n="+M.n+" ≠ gx.json n="+g.n);
  if(M.p2||M.rt)continue;// "2 primeiras letras", "6 rotas": o número não é a contagem
  (g.desc||[]).forEach((s,i)=>{const x=num(s);if(x!=null&&x!==g.n)bad("jogo "+g.id+": descrição "+(i?"EN":"PT")+" diz "+x+", mas n="+g.n)});
  if(num(g.desc&&g.desc[0])==null)continue;
  for(const u of[gUrl("pt",g),gUrl("en",g),"/es"+gUrl("en",g).replace(/^\/en/,"")]){const s=desc(u);k++;
   if(s===undefined)bad("jogo "+g.id+": página "+u+" não existe");else if(num(s)!==g.n)bad(u+": a descrição diz "+num(s)+", mas o jogo tem "+g.n)}}
 for(const[kind,file,pt,en]of[["shape","world","/formas/","/shapes/"],["flag","flags","/bandeiras/","/flags/"]]){const n=load(path.join(DD,file+".js")).D.length;
  for(const u of[pt,"/en"+en,"/es"+en]){const s=desc(u);k++;if(num(s)!==n)bad(u+": a descrição diz "+num(s)+", mas o jogo tem "+n)}}
 {const g=GXJ.find(x=>x.id==="q-sem-litoral");// post do blog = mesma contagem do jogo
  if(g)for(const u of["/aprender/blog/paises-sem-litoral/","/en/learn/blog/landlocked-countries/","/es/learn/blog/landlocked-countries/"]){const s=desc(u);k++;if(num(s)!==g.n)bad(u+": o post diz "+num(s)+" países sem litoral, mas o jogo tem "+g.n)}}
 ok(GXJ.length+" jogos: contagem dos dados = n; "+k+" descrições PT/EN/ES com o número certo")}
// 6b fichas do Atlas: capital e população nos 3 idiomas
{const nt=(p,lb)=>{let k=0;const base=path.join(ROOT,p);for(const d of fs.readdirSync(base)){const f=path.join(base,d,"index.html");if(!fs.existsSync(f))continue;k++;const h=fs.readFileSync(f,"utf8");
   if(!/<dt>Capital<\/dt><dd><span>[^<]+<\/span>/.test(h))bad("/"+p+"/"+d+"/: ficha sem capital");if(!new RegExp("<dt>"+lb+"</dt><dd><span>[\\d.,]+ [^<]+</span>").test(h))bad("/"+p+"/"+d+"/: ficha sem população")}return k};
 const a=nt("paises","População"),b=nt("en/countries","Population"),c=nt("es/countries","Población");
 a>=190&&a===b&&b===c?ok(a+" fichas de países com capital e população (PT, EN e ES)"):bad("fichas de países: "+[a,b,c].join("/"))}
// 6d bandeiras: proporção oficial (src/flags), sem voltar ao pacote que redesenha tudo em 4:3
{const r=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/flag-ratio.json"),"utf8")),cs=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/data2.json"),"utf8")).map(d=>d[6]);let k=0;
 for(const c of cs){const f=path.join(ROOT,"flags",c+".svg");if(!r[c]||!fs.existsSync(f)){bad("bandeira faltando: "+c);continue}const s=fs.readFileSync(f,"utf8"),m=s.match(/<svg width="([\d.]+)" height="([\d.]+)"/);if(!m||Math.abs(m[1]/m[2]-r[c])>.01||/<title|<!--/.test(s))bad("bandeira fora do padrão (rode node tools/flags.js): "+c);k++}
 if(r.br!==1.429||r.ch!==1||r.ec!==1.5)bad("proporção das bandeiras não é a oficial");ok(k+" bandeiras na proporção oficial")}
// 6c idiomas: oficiais e falados (lib/idiomas.js) nas páginas dos 3 idiomas
{const I=require("../lib/idiomas.js"),pg=u=>fs.readFileSync(path.join(ROOT,u,"index.html"),"utf8"),tem=(u,...x)=>{const h=pg(u);x.forEach(t=>{if(!h.includes(t))bad("/"+u+"/: faltou no quadro de idiomas: "+t)})};
 const falta=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/data2.json"),"utf8")).filter(d=>!I.L[d[6]]).map(d=>d[6]);if(falta.length)bad("países sem idioma em lib/idiomas.js: "+falta.join(", "));
 if(I.L.br.of.join()!=="por"||I.L.br.tb.length)bad("Brasil: só português (decisão do usuário)");
 tem("paises/zambia","<dt>Idioma oficial</dt><dd><span>inglês</span>","<dt>Também se fala</dt><dd><span>bemba, ");tem("en/countries/bolivia","<dt>Official languages</dt>","and 33 more");tem("es/countries/zambia","<dt>También se habla</dt><dd><span>bemba, ");
 ok(Object.keys(I.L).length+" países com idiomas oficiais e falados")}
// 7 capitais: a capital oficial (world-countries) tem de ser aceita nos jogos de capitais, e nenhuma capital antiga aparece no mapa
{const WC={};require("world-countries").forEach(c=>WC["cap-"+c.cca2.toLowerCase()]=c.capital);const key=x=>String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
 const SKIP=["City of San Marino"],OLD={"cap-bi":"Bujumbura","cap-za":"Cape Town","cap-kz":"Nur-Sultan"},dir=path.join(__dirname,"..","data","gx");let k=0;
 for(const f of fs.readdirSync(dir)){const m=fs.readFileSync(path.join(dir,f),"utf8").match(/const D=(\[[\s\S]*?\]);/);if(!m||!/"cap-[a-z]{2}"/.test(m[1]))continue;
  for(const d of JSON.parse(m[1])){const c=WC[d[6]];if(!c)continue;k++;const has=[d[0],d[5],...d[1]].map(key);
   c.forEach(x=>{if(!SKIP.includes(x)&&!has.includes(key(x)))bad(f+": "+d[0]+" ("+d[6]+") não aceita a capital "+x)});
   if(OLD[d[6]]&&d[5]===OLD[d[6]])bad(f+": "+d[6]+" ainda mostra a capital antiga "+d[5])}}
 ok(k+" capitais dos jogos aceitam a capital oficial")}
// 8 toda região/capital/bandeira dos jogos tem nome (PT e EN), sem repetição e sem artigo solto ("da Kalmar"); sem nome, o jogo não dá para completar
{const DD=path.join(__dirname,"..","data","gx");let k=0;
 for(const f of fs.readdirSync(DD)){const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(DD,f),"utf8")+";this.D=typeof D!=='undefined'?D:null",c);if(!c.D)continue;const seen=[new Set(),new Set()];
  c.D.forEach((d,n)=>{k++;[d[0],d[5]].forEach((x,i)=>{if(!String(x||"").trim())bad(f+": item "+(n+1)+" ("+d[6]+") sem nome em "+(i?"EN":"PT"));else if(seen[i].has(x))bad(f+": nome repetido: "+x);seen[i].add(x)});
   if(/^(da|do|das|dos) /.test(d[0]))bad(f+": nome começa com artigo: "+d[0])})}
 const A=path.join(ROOT,"assets","es");for(const f of fs.readdirSync(A).filter(f=>/^gx-/.test(f))){const m=fs.readFileSync(path.join(A,f),"utf8").match(/"ph":\["[^"]*","(Type [^"]*)"/);const g=fs.readFileSync(path.join(A,f),"utf8").match(/"reg":\[\[[^\]]*\],\[[^\]]*"((?:States|Provinces|Regions|Departments|Prefectures|Cantons|Counties|Districts|Governorates|Voivodeships)[^"]*)"/);if(g)bad("es/"+f+": grupo sem espanhol (RGn em lib/es-site.js): "+g[1]);if(m)bad("es/"+f+": campo sem espanhol (data/es-client.json): "+m[1])}
 ok(k+" itens dos jogos com nome em PT e EN")}
// 9 "Países que visitei": estados com nome inteiro e sem repetição dentro do país (PT/EN/ES), e em PT iguais aos dos jogos de estados
{const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,"..","data","visit.js"),"utf8")+";this.V=V",c);const LN=["PT","EN","ES"],seen=new Set();
 c.V.forEach(r=>[1,2,3].forEach(i=>{const n=String(r[i]||"").trim(),k=i+"|"+r[5]+"|"+n;if(!n)bad("visitados: "+r[0]+" sem nome em "+LN[i-1]);else if(seen.has(k))bad("visitados: nome repetido em "+(r[5]||"países")+" ("+LN[i-1]+"): "+n);seen.add(k);
  if(/^(Federal|Judaico|Jewish)$|^Estado de (?!l)|^(da|do|das|dos) /.test(n)&&r[5])bad("visitados: "+r[0]+" com nome cortado ou com prefixo ("+LN[i-1]+"): "+n)}));
 let k=0;for(const cc of new Set(c.V.map(r=>r[5]).filter(Boolean))){const f=path.join(__dirname,"..","data","gx","adm-"+cc+".js");if(!fs.existsSync(f))continue;const g={};vm.createContext(g);vm.runInContext(fs.readFileSync(f,"utf8")+";this.D=D",g);
  const pt={};g.D.forEach(d=>pt[d[5]]=d[0]);c.V.filter(r=>r[5]===cc&&pt[r[2]]).forEach(r=>{k++;if(pt[r[2]]!==r[1])bad("visitados: "+r[0]+" é “"+r[1]+"”, mas no jogo de estados é “"+pt[r[2]]+"”")})}
 ok(c.V.length+" nomes em Países que visitei, "+k+" iguais aos dos jogos de estados")}
// 10 duelo de estados: só aparece com endereço em data/site.json, e nunca em EN e ES (o servidor é só em português)
{const due=require("../lib/ads.js").DUE,tem=p=>/"duel":|Duelo de estados/.test(fs.readFileSync(path.join(ROOT,p,"index.html"),"utf8"));
 if(tem("")!==!!due||tem("en")||tem("es"))bad("entrada do duelo fora do lugar");else ok("entrada do duelo "+(due?"ligada só em português":"desligada"))}
// 11 página de cada país: mapa "Onde fica", jogos com link que existe, nenhum idioma ou moeda só com o código
{let k=0,g=0;const loc={};for(const p of["paises","en/countries","es/countries"])for(const d of fs.readdirSync(path.join(ROOT,p))){const f=path.join(ROOT,p,d,"index.html");if(!fs.existsSync(f))continue;const h=fs.readFileSync(f,"utf8"),w="/"+p+"/"+d+"/",m=h.match(/class="where" data-src="([^"]+)" data-c="(\w+)"/);k++;
  if(!m)bad(w+": sem o mapa Onde fica");else{const j=loc[m[1]]=loc[m[1]]||JSON.parse(fs.readFileSync(path.join(ROOT,m[1]),"utf8"));if(!j.c.some(r=>r[0]===m[2]))bad(w+": o país não está no mapa "+m[1])}
  const dl=(h.match(/<dl class="facts">[\s\S]*?<\/dl>/)||[""])[0];(dl.match(/<dt>(?:Idiomas|Languages|Moneda|Moeda|Currency)<\/dt><dd>[^<]*/g)||[]).forEach(x=>x.replace(/.*<dd>/,"").split(", ").forEach(q=>{if(!q||/^[a-z]{3}$/.test(q)&&q!=="lao"||/^[A-Z]{3}$/.test(q))bad(w+": código sem nome: "+q)}));
  if(!/<p class="hist">[^<]{60,}<\/p><p class="hist curio"><b>[^<]+<\/b> <span>[^<]{20,}</.test(h))bad(w+": sem história ou curiosidade");const ps=h.slice(h.indexOf('<dl class="facts">'),h.indexOf("</article>")),u=[...ps.matchAll(/href="(\/[^"?#]*)/g)].map(x=>x[1]);const q=(ps.match(/class="qc"/g)||[]).length;g+=q;if(q<6)bad(w+": só "+q+" jogos");u.forEach(x=>{if(!fs.existsSync(path.join(ROOT,x,"index.html")))bad(w+": link quebrado "+x)})}
 {const D2=require("../data/data2.json").length,HI=Object.keys(require("../lib/history.js").H).length;if(k!==D2*3||HI!==D2)bad("países: "+D2+" nos dados, "+HI+" com história, "+k+" páginas")}
 ok(k+" páginas de países com história, mapa e jogos ("+g+" links de jogos)")}
console.log(fail?"\n"+fail+" problema(s)":"\nTudo certo.");process.exit(fail?1:0);
