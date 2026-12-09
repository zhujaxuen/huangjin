// Selos: guarda em localStorage "badges" {id: data}. Também preenche recordes na página de desafios e cards da home.
(()=>{const S=window.MVSH,en=/^(en|es)/.test(document.documentElement.lang),i=en?1:0,U=window.U||{};
const load=()=>{try{return JSON.parse(localStorage.getItem("badges")||"{}")}catch(e){return{}}};
const save=o=>{try{localStorage.setItem("badges",JSON.stringify(o))}catch(e){}};
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const loadP=()=>{try{return JSON.parse(localStorage.getItem("bprog")||"{}")}catch(e){return{}}};
function count(){const n=Object.keys(load()).filter(k=>S.BADGES.some(b=>b.id===k)).length,el=document.getElementById("nBadges");if(el)el.textContent=n+"/"+S.BADGES.length}
function proc(e){const pr=loadP(),o=load(),nw=[];
 S.BADGES.forEach(b=>{if(o[b.id])return;const d=new Set(pr[b.id]||[]);b.items.forEach((it,k)=>{if(S.test(it,e))d.add(k)});pr[b.id]=Array.from(d);
  if(d.size===b.items.length){o[b.id]=new Date().toLocaleDateString("sv");nw.push(b)}});
 try{localStorage.setItem("bprog",JSON.stringify(pr))}catch(x){}save(o);count();return nw}
window.MVBADGES={onGame:e=>proc(e),onHL:(s,m)=>proc({hl:s,m:m}),got:load,text:l=>l.map(b=>b.ic+" "+b.n[i]).join(", ")};
function page(){const o=load(),pr=loadP();document.querySelectorAll("#badgeList .badge").forEach(el=>{const id=el.dataset.id,d=o[id],done=d?null:new Set(pr[id]||[]);el.classList.toggle("got",!!d);
 let n=0;el.querySelectorAll("li").forEach(li=>{const ok=d||done.has(+li.dataset.k);li.classList.toggle("ok",!!ok);if(ok)n++});
 const s=el.querySelector(".bd");if(s)s.textContent=d?(en?"Earned on ":"Conquistado em ")+d:n+"/"+el.querySelectorAll("li").length});
 const t=document.getElementById("bcount");if(t)t.textContent=Object.keys(o).filter(k=>S.BADGES.some(b=>b.id===k)).length+"/"+S.BADGES.length}
function chal(){document.querySelectorAll("[data-p]").forEach(el=>{const p=S.PRESETS.find(x=>x.id===el.dataset.p);if(!p)return;let r=null;
 try{r=JSON.parse(localStorage.getItem(p.g+":"+p.scope+":"+p.diff+":"+p.len+":T")||"null")}catch(e){}
 if(r&&typeof r==="object"&&r.s){el.textContent=(en?"Best: ":"Melhor: ")+r.s+(r.n?"/"+r.n:"")+(r.t?" · "+fmt(r.t):"");el.classList.add("has")}})}
function kqrec(){document.querySelectorAll("[data-k]").forEach(el=>{let r=null;try{r=JSON.parse(localStorage.getItem("kq:"+el.dataset.k)||"null")}catch(e){}
 if(r&&r.s){el.textContent=(en?"Best: ":"Melhor: ")+r.s+"/"+r.n+(r.t?" · "+fmt(r.t):"");el.classList.add("has")}})}
function fillrec(){document.querySelectorAll("[data-f]").forEach(el=>{let r=null;try{r=JSON.parse(localStorage.getItem("fill:"+el.dataset.f)||"null")}catch(e){}
 if(r&&r.s){el.textContent=(en?"Best: ":"Melhor: ")+r.s+"/"+r.n+(r.t?" · "+fmt(r.t):"");el.classList.add("has")}})}
function home(){if(document.body.dataset.v!=="home")return;const c=document.getElementById("cards");if(!c||!U.hl)return;
 const mk=(href,ic,h,p)=>{const a=document.createElement("a");a.className="card play";a.href=href;a.innerHTML='<div class="th big">'+ic+'</div><div><h3></h3><p></p></div>';a.querySelector("h3").textContent=h;a.querySelector("p").textContent=p;return a};
 const first=c.querySelector(".card.soon"),
  a=mk(U.hl,"⚖️",en?"Higher or lower":"Maior ou menor",en?"Which country has more? Keep the streak going. Area, population and GDP.":"Qual país tem mais? Mantenha a sequência. Área, população e PIB."),
  b=mk(U.challenges,"🏆",en?"Ready-made challenges":"Desafios prontos",en?"Fixed quizzes with records and badges: every province, every flag, a whole continent.":"Quizzes fixos com recorde e selos: todas as províncias, todas as bandeiras, um continente inteiro.");
 if(first){c.insertBefore(a,first);c.insertBefore(b,first)}else{c.appendChild(a);c.appendChild(b)}}
// XP e sequência. Nível L exige 5·L·(L+1)/2 jogos/quizzes DIFERENTES concluídos (≥60% de acerto): 5, 15, 30, 50, 75… Cada nível pede novos.
const LN=[["Curioso","Explorador","Navegador","Cartógrafo","Geógrafo","Viajante do mundo","Mestre dos mapas","Sábio","Lenda","Meridiano"],["Curious","Explorer","Navigator","Cartographer","Geographer","World traveler","Map master","Sage","Legend","Meridian"]];
const need=L=>5*L*(L+1)/2,xl=()=>{try{return JSON.parse(localStorage.getItem("xp")||"{}")}catch(e){return{}}};
function xinfo(){const d=Object.keys(xl().done||{}).length;let L=0;while(need(L+1)<=d)L++;const nm=L?LN[i][Math.min(L,LN[i].length)-1]+(L>LN[i].length?" "+(L-LN[i].length+1):""):(en?"Newcomer":"Iniciante");return{d:d,L:L,cur:d-need(L),size:5*(L+1),name:nm}}
function streakTouch(){let st={last:"",days:0,played:0};try{st=Object.assign(st,JSON.parse(localStorage.getItem("stats")||"{}"))}catch(e){}
 const d=new Date().toLocaleDateString("sv"),y=new Date(Date.now()-864e5).toLocaleDateString("sv");if(st.last!==d){st.days=st.last===y?st.days+1:1;st.last=d;st.played=(st.played||0)+1;try{localStorage.setItem("stats",JSON.stringify(st))}catch(e){}}return st.days}
function xline(r){const f=r.info;return (r.up?"⬆ "+(en?"Level up! ":"Subiu de nível! "):"")+"🔥 "+r.days+(en?(r.days===1?" day":" days")+" in a row":(r.days===1?" dia seguido":" dias seguidos"))+" · "+(en?"Level ":"Nível ")+f.L+" "+f.name+" ("+f.cur+"/"+f.size+")"+(r.isNew?(en?" · new! +1":" · novo! +1"):"")}
function xrender(){const w=document.getElementById("xpw");if(!w)return;let st={};try{st=JSON.parse(localStorage.getItem("stats")||"{}")}catch(e){}const f=xinfo(),y=new Date(Date.now()-864e5).toLocaleDateString("sv"),t=new Date().toLocaleDateString("sv"),days=(st.last===t||st.last===y)?st.days||0:0;
 w.innerHTML="";const a=document.createElement("a");a.href=U.badges||"#";a.innerHTML='<span class="xl">'+(en?"Level ":"Nível ")+f.L+' · '+f.name+'</span><span class="xb"><i style="width:'+Math.round(100*f.cur/f.size)+'%"></i></span><span class="xs">'+f.cur+"/"+f.size+(en?" new games":" jogos novos")+" · 🔥 "+days+"</span>";w.appendChild(a)}
function xplay(id,sc,tot){const b=xinfo();let o=xl();o.done=o.done||{};let isNew=false;if(tot>0&&sc/tot>=.6&&!o.done[id]){o.done[id]=new Date().toLocaleDateString("sv");isNew=true;try{localStorage.setItem("xp",JSON.stringify(o))}catch(e){}}
 const days=streakTouch(),a=xinfo();xrender();return{up:a.L>b.L,info:a,days:days,isNew:isNew}}
window.MVXP={play:xplay,line:xline,info:xinfo,render:xrender};
xrender();count();page();chal();kqrec();fillrec();home();
})();
