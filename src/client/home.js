// Página inicial (painel) e página "Tema da semana". Lê window.HM (jogos e seções) gerado no build.
(()=>{const en=/^(en|es)/.test(document.documentElement.lang),i=en?1:0,U=window.U||{},HM=window.HM;if(!HM)return;
const $=id=>document.getElementById(id),el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const T={week:["Tema da semana","Theme of the week"],see:["Ver os jogos →","See the games →"],
 prog:["Seu progresso","Your progress"],level:["nível","level"],games:["partidas","games played"],streak:["dias seguidos","day streak"],badges:["selos","badges"],records:["recordes","records"],cont:["Continuar:","Continue:"],
 themes:["Explore por tema","Explore by theme"],n:["jogos","games"],feat:["Em destaque","Featured"],quick:["Rapidinhos · até 3 minutos","Quick ones · up to 3 minutes"],hard:["Para quem quer desafio","For the brave"],
 learn:["Aprender","Learn"],learnd:["Idiomas, blog e flashcards para ir além do mapa.","Languages, blog and flashcards to go beyond the map."],
 g:["Guias","Guides"],gd:["Técnicas e referências para estudar geografia.","Techniques and references for studying geography."],b:["Blog","Blog"],bd:["Curiosidades com números reais dos países.","Curiosities with real country numbers."],f:["Flashcards HSK 1","HSK 1 flashcards"],fd:["Palavras básicas do mandarim, com pinyin e áudio.","Basic Mandarin words with pinyin and audio."],
 nw2:["Novidade","New"],ids:["Idiomas","Languages"],idd:["Mandarim (HSK 1–3), japonês, coreano, árabe e russo.","Mandarin (HSK 1–3), Japanese, Korean, Arabic and Russian."],
 pod:["País do dia","Country of the day"],atlas:["Ver no atlas →","See in the atlas →"],hl:["Maior ou menor","Higher or lower"],hld:["Qual país tem mais área, gente ou PIB? Faça a maior sequência.","Which country has more area, people or GDP? Build the longest streak."],
 quiz:["Crie seu quiz","Make your quiz"],quizd:["Crie um quiz para outras pessoas jogarem. Nós revisamos antes de publicar.","Create a quiz for others to play. We review it before publishing."],
 news:["Novidades","What's new"],nw:[["Países por continente e rankings (50 mais populosos, 50 maiores economias)","Countries by continent and rankings (50 most populous, 50 biggest economies)"],["15 quizzes: natureza, maravilhas do mundo e religiões","15 quizzes: nature, world wonders and religions"],["Idiomas: mapa de símbolos e flashcards em rodadas","Languages: symbol map and flashcards in rounds"]],all:["Ver todos os jogos →","See all games →"],ad:["Publicidade","Advertisement"],min:["min","min"],
 nextw:["Próximos temas","Coming up"],allw:["Todos os temas","All themes"]};
const t=k=>T[k][i];
const dayN=o=>{const n=new Date();n.setDate(n.getDate()-(o||0));return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)};
// HM.ws = dia da primeira segunda-feira (data/site.json, weekStart); sem ele as datas não valem e fica o primeiro tema
const WK=HM.weeks||[],LIVE=HM.ws!=null,wkN=LIVE?Math.max(0,Math.floor((dayN(0)-HM.ws)/7)):0,week=o=>WK[(((wkN+(o||0))%WK.length)+WK.length)%WK.length];
const loc=document.documentElement.lang.slice(0,2)==="es"?"es-ES":en?"en-US":"pt-BR";
const wkDay=(o,d)=>{const n=new Date(),m=(n.getDay()+6)%7;return new Date(n.getFullYear(),n.getMonth(),n.getDate()-m+7*o+(d||0))};
const dm=d=>d.toLocaleDateString(loc,{day:"numeric",month:"short"}).replace(/\./g,"");
const mm=m=>{const s=Math.round(m*60),a=Math.floor(s/60),r=s%60;return a?a+" min"+(r?" "+r+" s":""):r+" s"};
const rnd=(a,n)=>a.slice().sort(()=>Math.random()-.5).slice(0,n);
let D_=[];
const sil=()=>{const r=D_[Math.floor(Math.random()*D_.length)];const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 1000 1000");s.setAttribute("aria-hidden","true");const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",r?r[4]:"");s.appendChild(p);return s};
const flag=c=>{const m=el("img");m.alt="";m.src="/flags/"+c+".svg";m.loading="lazy";return m};
const FL=["br","jp","fr","au","in","eg","ca","mx","it","ar","za","kr"];
function thumb(g,one){if(g.t==="q")return el("div","th hz","❓");const d=el("div","th");if(g.p&&one){d.classList.add("fl");d.appendChild(flag(rnd(g.p.split(" "),1)[0]))}else if(g.p){d.classList.add("fl3");rnd(g.p.split(" "),3).forEach(c=>d.appendChild(flag(c)))}else if(g.c){d.classList.add("fl");d.appendChild(flag(g.c))}else if(g.t==="f"){d.classList.add("fl");d.appendChild(flag(FL[Math.floor(Math.random()*FL.length)]))}else if(g.t==="c"){d.classList.add("dots");for(let k=0;k<9;k++){const b=el("i");b.style.left=(8+Math.random()*80)+"%";b.style.top=(8+Math.random()*78)+"%";d.appendChild(b)}}else if(D_.length)d.appendChild(sil());else{d.classList.add("dots");for(let k=0;k<7;k++){const b=el("i");b.style.left=(8+Math.random()*80)+"%";b.style.top=(8+Math.random()*78)+"%";d.appendChild(b)}};return d}
function card(g,cls){const a=el("a","gc"+(cls?" "+cls:""));a.href=g.u;a.appendChild(thumb(g));const b=el("div","gb");b.appendChild(el("h3","",g.n));b.appendChild(el("p","",g.d));b.appendChild(el("span","chip",mm(g.m)));a.appendChild(b);return a}
const secH=(txt,link)=>{const h=el("div","sech");h.appendChild(el("h2","",txt));if(link){const a=el("a","more",link[0]);a.href=link[1];h.appendChild(a)}return h};
const ad=(kind,name)=>{const S=window.SITE||{},id=(S.adsense&&S.adsense.slots||{})[name];if(!S.client||!id)return document.createDocumentFragment(); /* sem anúncio configurado, nada aparece */
 const a=el("div","ad ad-"+kind),i=document.createElement("ins");a.dataset.slot=name;a.setAttribute("role","complementary");i.className="adsbygoogle";i.style.display="block";i.dataset.adClient=S.client;i.dataset.adSlot=id;i.dataset.adFormat="auto";a.appendChild(i);setTimeout(()=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}},0);return a};
function weekHero(tag,o){const w=week(o||0),d=el(tag,"hero"),l=el("div","dd"),r=el("div","dr");l.appendChild(el("b","",t("week")));if(LIVE)l.appendChild(el("span","",dm(wkDay(0))+" - "+dm(wkDay(0,6))));d.appendChild(l);
 r.appendChild(el("h3","",w.n));r.appendChild(el("p","",w.d));if(tag==="a"){d.href=U.week||"/";const row=el("div","drow");row.appendChild(el("span","go",t("see")));row.appendChild(el("span","chip",w.g.length+" "+t("n")));r.appendChild(row)}d.appendChild(r);return d}
// ---- estatísticas locais
function stats(){let plays=0,rec=0;try{for(let k=0;k<localStorage.length;k++){const n=localStorage.key(k);if(n.indexOf("hist:")===0){try{plays+=JSON.parse(localStorage.getItem(n)).length}catch(e){}}else if(n.indexOf("fill:")===0)rec++}}catch(e){}
 let bd=0,st=0,last=null;try{bd=Object.keys(JSON.parse(localStorage.getItem("badges")||"{}")).length}catch(e){}try{st=(JSON.parse(localStorage.getItem("stats")||"{}")).days||0}catch(e){}try{last=JSON.parse(localStorage.getItem("last")||"null")}catch(e){}
 return{plays,rec,bd,st,last}}
function home(){D_=typeof D!=="undefined"?D:[];const root=$("cards");if(!root)return;root.className="hm";root.innerHTML="";
 const main=el("div","hm-main"),rail=el("aside","hm-rail");root.appendChild(main);root.appendChild(rail);
 // tema da semana
 main.appendChild(weekHero("a"));
 // duelo de estados: só em português e só com o servidor no ar (data/site.json, duelo.url)
 if(HM.duel){const d=el("a","hero duel"),l=el("div","dd"),r=el("div","dr"),w=el("div","drow");d.href=HM.duel;l.appendChild(el("b","","Ao vivo"));l.appendChild(el("span","","Duelo"));r.appendChild(el("h3","","Seu estado contra o deles"));r.appendChild(el("p","","Você e alguém de outro estado respondem às mesmas 5 perguntas, com 8 segundos cada. Quem vence empurra a divisa no mapa do Brasil."));w.appendChild(el("span","go","Duelar →"));r.appendChild(w);d.appendChild(l);d.appendChild(r);main.appendChild(d)}
 const nws=HM.games.filter(x=>x.w);if(nws.length){main.appendChild(secH(t("nw2")));const ng=el("div","gcs");nws.slice(0,3).forEach(x=>ng.appendChild(card(x)));main.appendChild(ng)}
 // progresso
 const S=stats(),pg=el("div","prog");[[S.plays,"games"],[S.st,"streak"],[S.bd,"badges"],[S.rec,"records"],[(()=>{let d=0;try{d=Object.keys(JSON.parse(localStorage.getItem("xp")||"{}").done||{}).length}catch(e){}let L=0;while(5*(L+1)*(L+2)/2<=d)L++;return L})(),"level"]].forEach(x=>{const b=el("div","pb");b.appendChild(el("b","",x[0]));b.appendChild(el("span","",t(x[1])));pg.appendChild(b)});
 main.appendChild(pg);
 // temas
 main.appendChild(secH(t("themes"),[t("all"),U.games||"/"]));const tg=el("div","tiles");
 HM.secs.forEach(s=>{const a=el("a","tile");a.href=s.u;a.appendChild(el("h3","",s.n));a.appendChild(el("p","",s.d));const th=el("div","tth");
  const gs=HM.games.filter(x=>x.s===s.id);if(s.id==="quizzes")["❓","🏛️","🌿"].forEach(c=>th.appendChild(el("div","th hz",c)));else rnd(gs,3).forEach(x=>th.appendChild(thumb(x,1)));a.appendChild(th);a.appendChild(el("span","chip",s.k+" "+t("n")));tg.appendChild(a)});const lt=el("a","tile");lt.href=U.learn||"/";lt.appendChild(el("h3","",t("learn")));lt.appendChild(el("p","",t("learnd")));const lth=el("div","tth");["汉","字","学"].forEach(c=>{const b=el("div","th hz",c);lth.appendChild(b)});lt.appendChild(lth);lt.appendChild(el("span","chip",en?"languages · blog · flashcards":"idiomas · blog · flashcards"));tg.appendChild(lt);main.appendChild(tg);
 main.appendChild(ad("h","home_top"));
 // destaque
 main.appendChild(secH(t("feat")));const fg=el("div","gcs");rnd(HM.games.filter(x=>x.f),6).forEach(x=>fg.appendChild(card(x)));main.appendChild(fg);
 // rapidinhos
 main.appendChild(secH(t("quick")));const qk=el("div","qrow");rnd(HM.games.filter(x=>x.m<=3),10).forEach(x=>{const a=el("a","qc");a.href=x.u;a.appendChild(el("b","",x.n));a.appendChild(el("span","",mm(x.m)));qk.appendChild(a)});main.appendChild(qk);
 main.appendChild(ad("h","home_mid"));
 // desafio
 main.appendChild(secH(t("hard")));const hg=el("div","gcs hardg");rnd(HM.games.filter(x=>x.h),3).forEach(x=>hg.appendChild(card(x,"hard")));main.appendChild(hg);
 // aprender
 main.appendChild(secH(t("learn")));const lg=el("div","tiles learn");[["ids","idd",U.idiomas||U.learn],["b","bd",U.blogh||U.learn],["f","fd",U.mandarim||U.hsk||U.learn]].forEach(x=>{const a=el("a","tile lt");a.href=x[2]||"/";a.appendChild(el("h3","",t(x[0])));a.appendChild(el("p","",t(x[1])));lg.appendChild(a)});main.appendChild(lg);
 // lateral
 const row0=window.PODAY?D_.find(r=>r[6]===PODAY()[0]):null;
 if(row0){const p=el("div","rc pod");p.appendChild(el("h4","",t("pod")));const f=flag(row0[6]);p.appendChild(f);p.appendChild(el("h3","",en?row0[5]:row0[0]));const sl=typeof ATLAS!=="undefined"&&ATLAS.find(a=>a[0]===row0[6]);const a=el("a","more",t("atlas"));a.href=(U.countries||"/")+(sl?(en?sl[4]:sl[3])+"/":"");p.appendChild(a);rail.appendChild(p)}
 const hc=el("a","rc rl");hc.href=U.hl||"/";hc.appendChild(el("h3","",t("hl")));hc.appendChild(el("p","",t("hld")));rail.appendChild(hc);
 rail.appendChild(ad("v","rail"));
 const qc=el("a","rc rl");qc.href=U.quiz||"/";qc.appendChild(el("h3","",t("quiz")));qc.appendChild(el("p","",t("quizd")));rail.appendChild(qc);
 const nw=el("div","rc");nw.appendChild(el("h4","",t("news")));const ul=el("ul");T.nw.forEach(x=>ul.appendChild(el("li","",x[i])));nw.appendChild(ul);rail.appendChild(nw)}
// ---- página /tema-da-semana/
function weekPage(){const box=$("wpage");if(!box)return;D_=typeof D!=="undefined"?D:D_;const o=LIVE?0:Math.min(Math.max((parseInt(location.hash.slice(1),10)||1)-1,0),WK.length-1);box.innerHTML="";box.appendChild(weekHero("div",o));
 const gs=el("div","gcs");week(o).g.forEach(k=>gs.appendChild(card(typeof k==="number"?HM.games[k]:k)));box.appendChild(gs);box.appendChild(ad("h","hub"));
 if(!LIVE){box.appendChild(secH(t("allw")));const q=el("div","qrow");WK.forEach((w,k)=>{const a=el("a","qc");a.href="#"+(k+1);if(k===o)a.setAttribute("aria-current","true");a.appendChild(el("b","",w.n));a.appendChild(el("span","",w.g.length+" "+t("n")));q.appendChild(a)});box.appendChild(q);return}
 box.appendChild(secH(t("nextw")));const ul=el("ul","nextw");for(let k=1;k<=3;k++){const li=el("li");li.appendChild(el("span","",dm(wkDay(k))+" - "+dm(wkDay(k,6))));li.appendChild(el("b","",week(k).n));ul.appendChild(li)}box.appendChild(ul)}
if(!LIVE)addEventListener("hashchange",()=>{weekPage();scrollTo(0,0)});
const run=()=>{try{home();weekPage()}catch(e){console.error(e)}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
})();
