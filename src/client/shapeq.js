// Jogos "adivinhe a forma": uma silhueta por vez. m:"c" = múltipla escolha (morte súbita, 3 erros); m:"t" = digitar o país.
// Usa D (países, paths já normalizados) e META (id, m, lim, n, lives, pool). Sem personalização: um jogo, uma regra.
(()=>{if(typeof META==="undefined"||!META.sq||typeof D==="undefined"||document.body.dataset.v!=="shape")return;
const en=/^(en|es)/.test(document.documentElement.lang),i=en?1:0,$=id=>document.getElementById(id),U=window.U||{},M=META,NS="http://www.w3.org/2000/svg";
const S={back:["← Voltar","← Back"],give:["Desistir","Give up"],skip:["Pular","Skip"],again:["Jogar de novo","Play again"],best:["Melhor","Best"],done:["Completo!","Complete!"],over:["Fim de jogo.","Game over."],up:["Tempo esgotado!","Time is up!"],out:["3 erros! Fim de jogo.","3 mistakes! Game over."],rec:["Novo recorde!","New record!"],badge:["Novo selo: ","New badge: "],
 hintC:["Qual é este país? Você pode errar até 3 vezes.","Which country is this? You can miss up to 3 times."],hintT:["Que país tem esta forma? Digite o nome.","Which country has this shape? Type its name."],ok:["Acertou","Correct"],miss:["Errou","Missed"],lives:["Erros","Mistakes"]};
const s=k=>S[k][i],fmt=x=>Math.floor(x/60)+":"+String(x%60).padStart(2,"0");
const key=x=>String(x).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
const osa=(a,b)=>{const n=a.length,m=b.length,d=[];for(let i=0;i<=n;i++){d[i]=[i];for(let j=1;j<=m;j++)d[i][j]=i?0:j}for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){let c=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c=Math.min(c,d[i-2][j-2]+1);d[i][j]=c}return d[n][m]};
// Mesmas regras do fill.js: apelido que é só o começo do nome oficial não vale.
const ksp=x=>String(x||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(),CUTOK=["vatican","macedonia"];
const cut=(x,d)=>{const a=ksp(x);return !CUTOK.includes(a)&&[d[0],d[5]].some(m=>ksp(m).startsWith(a+" "))};
const fuzzy=(v,cs)=>{let b=null,bd=9,tie=false;cs.forEach(r=>{let m=9;r.keys.forEach(k=>{const al=k.length>=10?2:k.length>=5?1:0;if(al&&Math.abs(k.length-v.length)<=al&&!k.startsWith(v)){const x=osa(v,k);if(x<=al&&x<m)m=x}});if(m<bd){bd=m;b=r;tie=false}else if(m===bd&&m<9)tie=true});return tie?null:b};
const shuf=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
const all=D.map(d=>({pt:d[0],en:d[5],name:i?d[5]:d[0],keys:[d[0],d[5]].concat((d[1]||[]).filter(x=>!cut(x,d))).map(key).filter(x=>x&&(x.length>=3||x==="uk")),cont:d[2],diff:d[3],d:(typeof SQP!=="undefined"&&SQP[d[6]])||d[4],sm:typeof SQP!=="undefined"&&!!SQP[d[6]],cc:d[6]}));
const DEUS=new Set(M.deus||[]);
const LIM=M.lim,CH=M.m==="c",LV=M.lives||3;
const pool=()=>{if(CH)return shuf(all);const p=M.pool==="deus"?all.filter(r=>DEUS.has(r.cc)):all.filter(r=>r.diff===M.pool&&!DEUS.has(r.cc));return shuf(p).slice(0,M.n)};
const sec=document.createElement("section");sec.id="fill";sec.className="sqgame";
sec.innerHTML='<div class="top"><a class="link" id="fback"></a><div class="rec"><span id="fbl"></span> <b id="fbest">–</b></div></div><h1 id="ftitle"></h1>'+
 '<p class="fhint" id="fhint"></p><div class="fbar" id="fbar"><div class="fask">'+(CH?'<small id="sqlv"></small><b id="fqs"></b>':'<input id="fin" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="done" spellcheck="false">')+'</div><div class="fst"><span class="fcount"><b id="fn">0</b><span id="ft"></span></span><span class="ftime" id="ftime"></span>'+(CH?'':'<button class="sm" id="fskip" type="button"></button>')+'<button class="sm" id="fgive" type="button"></button></div></div><div class="sqbox" id="sqbox"><svg viewBox="0 0 1000 1000" aria-hidden="true"><path id="sqp"/></svg></div>'+
 (CH?'<div class="sqopts" id="sqopts"></div>':'')+'<div class="fend" id="fend" hidden></div>';
const host=$("sh");if(host)host.prepend(sec);else document.querySelector("main").prepend(sec);
/* voltar: volta para a página anterior do site; sem ela, vai para Todos os jogos */{const a=$("fback");let r="";try{const x=new URL(document.referrer);if(x.origin===location.origin&&x.pathname!==location.pathname)r=x.href}catch(e){}a.href=r||U.games||U.home||"/";a.onclick=e=>{if(r&&history.length>1){e.preventDefault();history.back()}}}$("fback").textContent=s("back");$("ftitle").textContent=M.name[i];$("fgive").textContent=s("give");$("fbl").textContent=s("best")+":";$("fhint").textContent=s(CH?"hintC":"hintT");
if(!CH){$("fin").placeholder=M.ph[i];$("fskip").textContent=s("skip")}

const p=$("sqp"),svg=p.ownerSVGElement;
let Q,qi,score,miss,tm,t0,over,res,lives;
const rec=()=>{try{return JSON.parse(localStorage.getItem("fill:"+M.id)||"null")}catch(e){return null}};
const showBest=()=>{const r=rec();$("fbest").textContent=r?r.s+"/"+r.n+(r.t?" · "+fmt(r.t):""):"–"};
const left=()=>t0?Math.max(0,LIM-Math.round((Date.now()-t0)/1000)):LIM;
function tick(){const l=left();$("ftime").textContent=fmt(l);$("ftime").classList.toggle("low",l<=30);if(l<=0)finish("up")}
function show(){const r=Q[qi];p.setAttribute("d",r.d);p.removeAttribute("transform");
 const b=p.getBBox(),pad=Math.max(b.width,b.height)*.08,w=Math.max(b.width,b.height)+pad*2;
 svg.setAttribute("viewBox",[b.x+b.width/2-w/2,b.y+b.height/2-w/2,w,w].map(v=>v.toFixed(1)).join(" "));p.style.strokeWidth=(w/(r.sm?150:260)).toFixed(2);
 if(CH){const near=shuf(all.filter(x=>x!==r&&x.cont===r.cont&&Math.abs(x.diff-r.diff)<2)),far=shuf(all.filter(x=>x!==r&&x.cont!==r.cont));
  const o=shuf([r].concat(near.slice(0,3)).concat(far).slice(0,4)),box=$("sqopts");box.innerHTML="";
  o.forEach(x=>{const e=document.createElement("button");e.type="button";e.className="sqopt";e.textContent=x.name;e.onclick=()=>pick(x,e);box.appendChild(e)})}
 else{$("fin").value="";if(innerWidth>700||t0)$("fin").focus({preventScroll:true})}}
function start(){if(!t0){t0=Date.now();tm=setInterval(tick,250);tick()}}
function next(){qi++;if(qi>=Q.length)return finish("done");show()}
function pick(x,btn){if(over)return;start();const r=Q[qi];const bs=[...document.querySelectorAll(".sqopt")];
 if(x===r){score++;res.push([r,1]);$("fn").textContent=score;btn.classList.add("hit");bs.forEach(b=>b.disabled=true);setTimeout(()=>{if(!over)next()},350)}
 else{miss++;btn.classList.add("miss");btn.disabled=true;res.push([r,0]);bs.forEach(b=>{if(b.textContent===r.name)b.classList.add("hit");b.disabled=true});lv();
  if(miss>=LV)return finish("out");setTimeout(()=>{if(!over)next()},900)}}
function lv(){const e=$("sqlv");if(e)e.textContent=s("lives")+": "+"✕".repeat(miss)+"·".repeat(LV-miss)}
function typed(force){if(over)return;const v=key($("fin").value);if(!v)return;start();const r=Q[qi];
 if(force||r.keys.includes(v)){score++;res.push([r,1]);$("fn").textContent=score;const f=$("sqbox");f.classList.add("ok");setTimeout(()=>f.classList.remove("ok"),250);next()}}
function skip(){if(over)return;start();res.push([Q[qi],0]);next()}
function finish(why){if(over)return;over=true;clearInterval(tm);const sec=t0?Math.min(LIM,Math.round((Date.now()-t0)/1000)):0,tot=CH?all.length:Q.length;
 if(!CH)for(let k=qi+(why==="done"?1:0);k<Q.length;k++)if(!res.some(x=>x[0]===Q[k]))res.push([Q[k],0]);
 const old=rec(),isRec=score>0&&(!old||score>old.s||(score===old.s&&(!old.t||sec<old.t)));if(isRec){try{localStorage.setItem("fill:"+M.id,JSON.stringify({s:score,t:sec,n:tot}))}catch(e){}}
 const e=$("fend");e.innerHTML="";const h=document.createElement("h2");h.textContent=(why==="done"&&!CH&&score===tot?s("done"):why==="up"?s("up"):why==="out"?s("out"):s("over"))+" "+score+"/"+tot+" · "+fmt(sec);e.appendChild(h);
 if(isRec){const q=document.createElement("p");q.textContent=s("rec");e.appendChild(q)}
 const g=document.createElement("div");g.className="sqres";res.forEach(([r,ok])=>{const c=document.createElement("figure");c.className=ok?"hit":"miss";c.innerHTML='<svg viewBox="0 0 1000 1000"><path d="'+r.d+'"/></svg><figcaption></figcaption>';c.querySelector("figcaption").textContent=r.name;g.appendChild(c);const sv=c.querySelector("svg"),pp=sv.firstChild,b=(()=>{svg.appendChild(pp);const bb=pp.getBBox();sv.appendChild(pp);return bb})(),w=Math.max(b.width,b.height)*1.1;sv.setAttribute("viewBox",[b.x+b.width/2-w/2,b.y+b.height/2-w/2,w,w].join(" "))});
 e.appendChild(g);
 const o=$("sqopts");if(o)o.hidden=true;const f=$("fin");if(f)f.hidden=true;$("sqbox").hidden=true;$("fgive").hidden=true;$("fbar").classList.add("over");{const a=document.querySelector(".fask"),d=document.createElement("b");a.innerHTML="";d.textContent=h.textContent.split(" · ")[0];a.appendChild(d)}const sk=$("fskip");if(sk)sk.hidden=true;
 if(window.MVXP&&t0){const p=document.createElement("p");p.className="xpline";p.textContent=MVXP.line(MVXP.play("sq-"+M.id,score,tot));e.insertBefore(p,g)}const b=document.createElement("button");b.className="sm";b.id="fagain";b.type="button";b.textContent=s("again");b.onclick=()=>location.reload();$("fgive").after(b);if(window.MVEND&&t0)MVEND.end(e,M.id,score,CH?0:tot,sec,M.name[i],res.map(x=>[x[0].cc,x[0].pt,x[0].en,x[1]]));e.hidden=false;showBest()}
$("fgive").onclick=()=>finish();if(!CH){$("fskip").onclick=skip;$("fin").addEventListener("input",()=>typed(false));$("fin").addEventListener("keydown",e=>{if(e.key!=="Enter")return;const v=key($("fin").value);if(v&&!over){const f=fuzzy(v,[Q[qi]]);if(f){typed(true);return}}if(!v)skip()})}
Q=pool();qi=0;score=0;miss=0;over=false;res=[];t0=0;$("ft").textContent=CH?"":"/"+Q.length;if(CH)$("fqs").textContent=i?"Which country is this?":"Que país é este?";$("ftime").textContent=fmt(LIM);lv();showBest();show();
})();
