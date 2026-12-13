// Varredura de navegador: abre o site gerado (site/) num Chromium e confere, em todo envio, que
//  1) nenhuma página do menu/jogos dá erro de JavaScript;
//  2) nos jogos de digitar, palavra errada NÃO conta e o nome certo conta;
//  3) os jogos de clicar no mapa mostram o nome a clicar;
//  4) cada quiz do site abre com a primeira pergunta.
// Uso: npm run build && npm run sweep  (no computador usa o Chrome instalado; no GitHub, o Chromium do Playwright)
const http=require("http"),fs=require("fs"),path=require("path");
const {chromium}=require("playwright");
const ROOT=path.join(__dirname,"..","site");
const TYPES={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".json":"application/json",".xml":"application/xml",".webmanifest":"application/manifest+json"};

function serve(){return new Promise(res=>{const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split("?")[0]);if(p.endsWith("/"))p+="index.html";const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end("404");return}
  r.writeHead(200,{"content-type":TYPES[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(r)});
 srv.listen(0,"127.0.0.1",()=>res(srv))})}

(async()=>{
 if(!fs.existsSync(path.join(ROOT,"index.html"))){console.error("Rode npm run build antes.");process.exit(1)}
 const U=JSON.parse(fs.readFileSync(path.join(ROOT,"index.html"),"utf8").match(/window\.U=(\{[^}]*\})/)[1]);
 const QUIZ=require("../src/client/shared.js").QUIZ.map(z=>z.id);
 const srv=await serve(),BASE="http://127.0.0.1:"+srv.address().port;
 const browser=await chromium.launch(process.env.CI?{}:{channel:"chrome"});
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 let errs=[];page.on("pageerror",e=>errs.push(String(e.message||e)));
 const fail=[],open=async u=>{errs=[];await page.goto(BASE+u,{waitUntil:"load"});await page.waitForTimeout(120);return errs};
 const pages=[...new Set(Object.values(U).filter(v=>typeof v==="string"&&v.startsWith("/")&&!v.includes("?")))];
 const typing=Object.entries(U).filter(([k])=>(k.startsWith("gx:")&&!k.startsWith("gx:ck-")&&k!=="gx:sq-3erros")||["shape","flags","brp","brc","cnp","cnc","mt"].includes(k)).map(([,v])=>v);
 const click=Object.entries(U).filter(([k])=>k.startsWith("gx:ck-")).map(([,v])=>v);
 let n=0;
 for(const u of pages){const e=await open(u);n++;if(e.length)fail.push(u+": erro de JavaScript: "+e[0]);
  if(typing.includes(u)){
   const r=await page.evaluate(()=>{const fin=document.getElementById("fin"),fn=document.getElementById("fn");if(!fin||!fn)return{miss:1};
    let sd=false;try{sd=!!eval("META").sd}catch(e){}
    // morte súbita: Enter com palavra errada encerra o jogo de propósito; aqui só digitamos
    const put=t=>{fin.value=t;fin.dispatchEvent(new Event("input",{bubbles:true}));if(!sd)fin.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}))};
    let p2=false;try{p2=!!eval("META").p2}catch(e){}
    (p2?["q","zx","wq","yy"]:["a","qzx","sau","ger","bra"]).forEach(put);const wrong=fn.textContent;
    let rows=null;try{rows=eval("D")}catch(e){}
    // morte súbita (de digitar): só os alvos, senão o primeiro país que não vale encerra o jogo
    let tg=null;try{tg=eval("META").tg||null}catch(e){}if(rows&&tg)rows=tg.map(k=>rows[k]);
    if(rows)for(let k=0;k<2;k++)rows.forEach(row=>{fin.value=p2?String(row[0]).slice(0,2):String(row[0]);fin.dispatchEvent(new Event("input",{bubbles:true}))});
    return{wrong,right:fn.textContent}});
   if(r.miss)fail.push(u+": jogo de digitar sem campo ou contador");
   else{if(r.wrong!=="0")fail.push(u+": palavra errada contou ("+r.wrong+")");if(!(+r.right>0))fail.push(u+": nome certo não contou")}}
  if(click.includes(u)){const t=await page.evaluate(()=>(document.getElementById("fpr")||{}).textContent||"");if(!t.trim())fail.push(u+": clicar no mapa sem o nome a clicar")}}
 for(const id of QUIZ){const u=U.quiz+"?play=k:"+id,e=await open(u);n++;if(e.length)fail.push(u+": erro de JavaScript: "+e[0]);
  const ok=await page.evaluate(()=>{const s=document.getElementById("qplay")||document.querySelector("#qz section:not([hidden])");return !!s&&s.innerText.trim().length>20});
  if(!ok)fail.push(u+": quiz não abriu a pergunta")}
 await browser.close();srv.close();
 console.log("Varredura: "+n+" páginas, "+typing.length+" jogos de digitar, "+click.length+" de clicar, "+QUIZ.length+" quizzes.");
 if(fail.length){console.error("\n✗ "+fail.length+" problema(s):\n"+fail.map(f=>"  - "+f).join("\n"));process.exit(1)}
 console.log("✓ Tudo certo.");
})().catch(e=>{console.error(e);process.exit(1)});
