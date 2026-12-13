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
const KQ=JSON.parse(fs.readFileSync(path.join(__dirname,"..","data","kq.json"),"utf8"));
for(const z of S.QUIZ){const qs=KQ[z.id];if(!qs){bad("quiz sem perguntas: "+z.id);continue}
  qs.forEach((q,k)=>{if(!(q.o.length>=2&&q.o.length<=4&&q.c>=0&&q.c<q.o.length))bad("quiz "+z.id+" pergunta "+(k+1)+" inválida")})}
for(const b of S.BADGES)for(const it of b.items)if(it.kq&&!KQ[it.kq])bad("selo "+b.id+" usa quiz inexistente "+it.kq);
ok(S.QUIZ.length+" quizzes de conhecimento validados");
for(const g of Object.keys(S.GN))if(!fs.existsSync(path.join(__dirname,"..","site","assets",({shape:"data",flag:"data"})[g]?"data.js":g+"-data.js")))bad("faltam dados do jogo "+g);
const hl=JSON.parse(fs.readFileSync(path.join(__dirname,"..","data","hl.json"),"utf8"));
hl.length>=190&&hl.filter(r=>!(r[4]>0&&r[5]>0)).length<=2?ok("Maior ou menor: "+hl.length+" países com população e PIB"):bad("hl.json incompleto");
console.log(fail?"\n"+fail+" problema(s)":"\nTudo certo.");process.exit(fail?1:0);
