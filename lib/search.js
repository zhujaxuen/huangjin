// Índice da busca lateral (assets/search-<pt|en|es>.json): todas as páginas do site (menos as fichas de países,
// que a busca já acha pelo ATLAS) + os quizzes de conhecimento. Cada item: [título, endereço, tipo, códigos, palavras].
// tipo: j = jogo, q = quiz, a = aprender, p = página. códigos = países que aparecem no jogo (assim "China" acha
// "Países da Ásia", "BRICS"…). palavras = termos extras (ex.: Mandarim → China).
const fs=require("fs"),path=require("path");
module.exports=(OUT,sitemap)=>{
 const R=p=>path.join(__dirname,"..",p),toEs=u=>u.replace(/^\/en\//,"/es/");
 const src=fs.readFileSync(R("src/client/shared.js"),"utf8"),QUIZ=new Function(src.match(/const QUIZ=\[[^\n]*\];/)[0]+";return QUIZ")();
 const ES=JSON.parse(fs.readFileSync(R("data/es-client.json"),"utf8")).E;
 const codes={},cc=id=>{if(id in codes)return codes[id];let s="";try{const o=new Function(fs.readFileSync(R("data/gx/"+id+".js"),"utf8")+";return{D,META}")();
  const rows=o.META&&o.META.tg?o.META.tg.map(i=>o.D[i]):o.D;s=[...new Set(rows.map(r=>String(r[6]||"").replace(/^cap-/,"")).filter(c=>/^[a-z]{2}$/.test(c)))].join(" ")}catch(e){}return codes[id]=s};
 const KW=[[/mandarim|mandarin|hsk|chinese|chines/,"China chinês chinese chino Mandarim"],[/japones|japanese/,"Japão Japan Japón japonês"],[/coreano|korean/,"Coreia Korea Corea coreano"],
  [/russo|russian/,"Rússia Russia Rusia russo ruso"],[/arabe|arabic/,"árabe arabic Arábia"],[/brasil|brazil/,"Brasil Brazil"],[/china/,"China"]];
 const strip=s=>s.replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g," ").trim();
 const L={pt:sitemap.filter(s=>!s.url.startsWith("/en/")).map(s=>s.url),en:sitemap.filter(s=>s.url.startsWith("/en/")).map(s=>s.url)};L.es=L.en.map(toEs);
 const quizU={pt:"/quiz/",en:"/en/quiz/",es:"/es/quiz/"};
 for(const l of["pt","en","es"]){const out=[];
  for(const u of L[l]){if(/^\/(en\/|es\/)?(paises|countries)\/./.test(u))continue;let h;try{h=fs.readFileSync(path.join(OUT,u,"index.html"),"utf8")}catch(e){continue}
   if(/name="robots" content="noindex"/.test(h))continue;
   // título: o <h1> da página; nas páginas de jogo o <h1> é preenchido pelo JS, então vale o <title> (antes de " — " / " | ")
   const h1=[...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m=>strip(m[1])).find(Boolean),tt=strip((h.match(/<title>([^<|—]*)/)||["",""])[1]);
   const t=h.includes('<h1 id="hh"></h1>')||!h1?tt:h1;if(!t)continue;
   const g=h.match(/\/assets\/gx-([\w-]+)\.js/),tp=/\/(jogos|games)\//.test(u)||g||/\/assets\/(fill|shapeq)\.js/.test(h)?"j":/\/(aprender|learn)\//.test(u)?"a":"p";
   const kw=KW.filter(k=>k[0].test(u)).map(k=>k[1]).join(" ");out.push([t,u,tp,g?cc(g[1]):"",kw])}
  const qu=quizU[l];if(fs.existsSync(path.join(OUT,qu,"index.html")))QUIZ.forEach(q=>{const t=l==="pt"?q.t[0]:l==="en"?q.t[1]:(ES[q.t[1]]||q.t[1]);out.push([t,qu+"?play=k:"+q.id,"q",q.g==="china"?"cn":"",q.g==="china"?"China":""])});
  fs.writeFileSync(path.join(OUT,"assets","search-"+l+".json"),JSON.stringify(out))}
};
