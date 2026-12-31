(()=>{const A=ATLAS,en=/^(en|es|zh)/.test(document.documentElement.lang),u=window.U||{},$=id=>document.getElementById(id);
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const nm=a=>en?a[2]:a[1],href=a=>u.countries+(en?a[4]:a[3])+"/";
// País do dia: o mesmo no menu e na home (home.js usa window.PODAY)
window.PODAY=()=>{let h=0;for(const ch of new Date().toLocaleDateString("sv"))h=(h*31+ch.charCodeAt(0))>>>0;return A[h%A.length]};
function pod(){const el=$("pod");if(!el)return;
const a=PODAY(),l=document.createElement("a"),im=document.createElement("img"),sp=document.createElement("span");
l.href=href(a);im.src="/flags/"+a[0]+".svg";im.alt="";sp.textContent=nm(a);l.append(im,sp);el.innerHTML="";el.appendChild(l)}
window.sideRefresh=()=>{const r=$("review");if(!r)return;let m=[];try{m=JSON.parse(localStorage.getItem("missed")||"[]")}catch(e){}r.hidden=!m.length;const b=r.querySelector("b");if(b)b.textContent=m.length};
// Busca: países (ATLAS) + índice do site (assets/search-<lang>.json, de lib/search.js), carregado no primeiro uso.
// "China" acha a ficha do país, os jogos e quizzes com China no nome, Mandarim e os jogos em que a China aparece.
function search(){const i=$("q"),o=$("qres");if(!i)return;const w=i.parentNode,op=()=>w.classList.toggle("open",!!o.children.length);
 const L=document.documentElement.lang.slice(0,2),lg=L==="es"?"es":en?"en":"pt",TG={pt:{c:"país",j:"jogo",q:"quiz",a:"aprender",p:"página"},en:{c:"country",j:"game",q:"quiz",a:"learn",p:"page"},es:{c:"país",j:"juego",q:"quiz",a:"aprender",p:"página"}}[lg];
 let IX=null,ld=null;const load=()=>ld||(ld=fetch("/assets/search-"+lg+".json").then(r=>r.json()).then(j=>{IX=j.map(x=>x.concat([norm(x[0]),norm(x[4]||"")]));run()}).catch(()=>{}));
 const add=(href,t,tag)=>{const l=document.createElement("a");l.href=href;l.textContent=t;if(tag){const g=document.createElement("small");g.className="qt";g.textContent=tag;l.appendChild(g)}o.appendChild(l)};
 function run(){const v=norm(i.value.trim());o.innerHTML="";op();if(v.length<2)return;
  const C=A.filter(a=>norm(a[1]).includes(v)||norm(a[2]).includes(v)),cs=new Set(C.slice(0,2).map(a=>a[0]));C.slice(0,3).forEach(a=>add(href(a),nm(a),TG.c));
  if(IX){const seen=new Set(),tt=new Set(),R=[],cap={j:6,q:5,a:5,p:2},n={j:0,q:0,a:0,p:0};
   // um de cada título (o gêmeo "clicar no mapa" tem o mesmo nome), com limite por tipo para caber jogo, quiz e aprender
   const put=(x,lim)=>{if(seen.has(x[1])||tt.has(x[5])||n[x[2]]>=lim)return;seen.add(x[1]);tt.add(x[5]);n[x[2]]++;R.push(x)};
   const hit=IX.filter(x=>x[5].includes(v)||x[6].includes(v));"jqap".split("").forEach(k=>hit.filter(x=>x[2]===k).forEach(x=>put(x,cap[k])));
   // jogos em que o país aparece, dos mais específicos (menos países) aos mais gerais
   if(cs.size)IX.filter(x=>x[3]&&x[3].split(" ").some(c=>cs.has(c))).sort((a,b)=>a[3].length-b[3].length).forEach(x=>put(x,cap.j+5));
   R.forEach(x=>add(x[1],x[0],TG[x[2]]))}
  op()}
 i.oninput=()=>{load();run()};i.onfocus=load}
// Continue jogando: últimos jogos e quizzes (chave "recent", gravada no fim de cada partida); sem ela, usa o histórico antigo ("gn" + "hist:<jogo>").
window.sideCont=()=>{const w=$("contw"),box=$("cont");if(!w||!box)return;let R=null;try{R=JSON.parse(localStorage.getItem("recent")||"null")}catch(e){}
 if(!R){R=[];try{const N=JSON.parse(localStorage.getItem("gn")||"{}");for(const g in N){const h=JSON.parse(localStorage.getItem("hist:"+g)||"[]"),x=h[h.length-1];if(x&&N[g].u)R.push({u:N[g].u,n:N[g].n,s:x.s,t:x.n,d:x.d||0})}}catch(e){}R.sort((a,b)=>b.d-a.d)}
 const seen=new Set();R=R.filter(x=>x&&x.u&&x.u!==location.pathname+location.search&&!seen.has(x.u)&&seen.add(x.u)).slice(0,4);
 w.hidden=!R.length;box.innerHTML="";$("contH").textContent=en?"Continue playing":"Continue jogando";
 R.forEach(x=>{const a=document.createElement("a");a.className="stat";a.href=x.u;const n=document.createElement("span"),b=document.createElement("b");n.textContent=String(x.n||"").split(/ — | \| /)[0];n.title=n.textContent;b.textContent=x.t?x.s+"/"+x.t:"🔥 "+x.s;a.append(n,b);box.appendChild(a)})};
pod();search();sideRefresh();sideCont()})();

// celular: barra de navegação embaixo (marca a seção atual) e lupa, que abre o menu já na busca
(()=>{const b=document.querySelector(".bnav");if(!b)return;const p=location.pathname,L=[...b.querySelectorAll("a")].map(a=>[a,new URL(a.href).pathname]).filter(x=>p.startsWith(x[1])&&(p===x[1]||x[1].split("/").length>3||!/^\/(en\/|es\/|)$/.test(x[1]))).sort((x,y)=>y[1].length-x[1].length)[0];if(L){L[0].classList.add("on");L[0].setAttribute("aria-current","page")}
const open=f=>{document.body.classList.add("open");const q=document.getElementById("q");if(f&&q){q.focus();document.getElementById("side").scrollTop=0}},m=document.getElementById("bmenu"),s=document.getElementById("msrch");if(m)m.onclick=()=>open(0);if(s)s.onclick=()=>open(1)})();
