(()=>{const A=ATLAS,en=/^(en|es)/.test(document.documentElement.lang),u=window.U||{},$=id=>document.getElementById(id);
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const nm=a=>en?a[2]:a[1],href=a=>u.countries+(en?a[4]:a[3])+"/";
function pod(){const el=$("pod");if(!el)return;let h=0;for(const ch of new Date().toLocaleDateString("sv"))h=(h*31+ch.charCodeAt(0))>>>0;
const a=A[h%A.length],l=document.createElement("a"),im=document.createElement("img"),sp=document.createElement("span");
l.href=href(a);im.src="/flags/"+a[0]+".svg";im.alt="";sp.textContent=nm(a);l.append(im,sp);el.innerHTML="";el.appendChild(l)}
window.sideRefresh=()=>{const r=$("review");if(!r)return;let m=[];try{m=JSON.parse(localStorage.getItem("missed")||"[]")}catch(e){}r.hidden=!m.length;const b=r.querySelector("b");if(b)b.textContent=m.length};
function search(){const i=$("q"),o=$("qres");if(!i)return;const w=i.parentNode,op=()=>w.classList.toggle("open",!!o.children.length);i.oninput=()=>{const v=norm(i.value);o.innerHTML="";op();if(v.length<2)return;
A.filter(a=>norm(a[1]).includes(v)||norm(a[2]).includes(v)).slice(0,6).forEach(a=>{const l=document.createElement("a");l.href=href(a);l.textContent=nm(a);o.appendChild(l)});op()}}
// Continue jogando: últimos jogos e quizzes (chave "recent", gravada no fim de cada partida); sem ela, usa o histórico antigo ("gn" + "hist:<jogo>").
window.sideCont=()=>{const w=$("contw"),box=$("cont");if(!w||!box)return;let R=null;try{R=JSON.parse(localStorage.getItem("recent")||"null")}catch(e){}
 if(!R){R=[];try{const N=JSON.parse(localStorage.getItem("gn")||"{}");for(const g in N){const h=JSON.parse(localStorage.getItem("hist:"+g)||"[]"),x=h[h.length-1];if(x&&N[g].u)R.push({u:N[g].u,n:N[g].n,s:x.s,t:x.n,d:x.d||0})}}catch(e){}R.sort((a,b)=>b.d-a.d)}
 const seen=new Set();R=R.filter(x=>x&&x.u&&x.u!==location.pathname+location.search&&!seen.has(x.u)&&seen.add(x.u)).slice(0,4);
 w.hidden=!R.length;box.innerHTML="";$("contH").textContent=en?"Continue playing":"Continue jogando";
 R.forEach(x=>{const a=document.createElement("a");a.className="stat";a.href=x.u;const n=document.createElement("span"),b=document.createElement("b");n.textContent=String(x.n||"").split(/ — | \| /)[0];n.title=n.textContent;b.textContent=x.t?x.s+"/"+x.t:"🔥 "+x.s;a.append(n,b);box.appendChild(a)})};
pod();search();sideRefresh();sideCont()})();
