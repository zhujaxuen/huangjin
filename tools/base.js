// Prepara site/ para ser servido num subcaminho (ex.: GitHub Pages em /huangjin/).
// Uso: node build.js && node tools/base.js /huangjin [pasta, padrão site/]
// O site é gerado com endereços absolutos ("/assets/...", "/jogos/..."); aqui eles ganham o prefixo.
// Também marca as páginas como noindex: a versão no Pages é só para ver o site, não para o Google.
const fs=require("fs"),path=require("path");
const BASE=(process.argv[2]||"").replace(/\/$/,"");
if(!/^\/[a-z0-9._-]+(\/[a-z0-9._-]+)*$/i.test(BASE)){console.error("uso: node tools/base.js /subcaminho");process.exit(1)}
const ROOT=path.resolve(process.argv[3]||path.join(__dirname,"..","site"));
// Nomes do primeiro nível do site (pastas e arquivos): só eles recebem o prefixo.
const top=fs.readdirSync(ROOT).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|");
// Caminho absoluto logo depois de aspas, crase, "(" ou "=": "/assets/x", '/flags/', `/en/...`, url(/icon.svg).
const RX=new RegExp("([\"'`(=])/(?=(?:"+top+")(?:[/\"'`?#)]|$))","g");
let n=0;
(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);
  if(fs.statSync(p).isDirectory()){walk(p);continue}
  if(!/\.(html|js|css|json|webmanifest|xml)$/.test(f))continue;
  let s=fs.readFileSync(p,"utf8");const o=s;
  s=s.replace(RX,"$1"+BASE+"/");
  // "/" sozinho = página inicial: só em links e no mapa de endereços (window.U), nunca em JS ("2"+"/"+"27").
  if(f.endsWith(".html"))s=s.replace(/href="\/"/g,'href="'+BASE+'/"').replace(/("home":)"\/"/g,'$1"'+BASE+'/"');
  if(f.endsWith(".html")&&!s.includes('name="robots"'))s=s.replace("<head>",'<head><meta name="robots" content="noindex">');
  if(s!==o){fs.writeFileSync(p,s);n++}}})(ROOT);
console.log("base "+BASE+": "+n+" arquivos ajustados");
