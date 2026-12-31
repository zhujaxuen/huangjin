// Páginas novas: Maior ou menor, Desafios prontos, Selos. Recebe utilidades do build.js.
const fs=require("fs"),KQ=JSON.parse(fs.readFileSync(__dirname+"/../data/kq.json","utf8")),S=require("../src/client/shared.js");
module.exports=({emit,w,rd,U,LB,esc})=>{
let done=false;
const assets=()=>{if(done)return;done=true;
  w("assets/hl-data.js","const HL="+fs.readFileSync(__dirname+"/../data/hl.json","utf8")+";");
  w("assets/hl.js",rd("src/client/hl.js"));w("assets/shared.js",rd("src/client/shared.js"));w("assets/badges.js",rd("src/client/shared.js")+"\n"+rd("src/client/badges.js"))};
const X={
pt:{hl:["Maior ou menor — qual país tem mais? | Meridiano","Jogo de maior ou menor com países: área, população e PIB. Quanto você consegue acertar em sequência? Grátis.",
 `<h1>Maior ou menor</h1><p>Dois países, um valor escondido. O da direita tem mais ou menos que o da esquerda? Acertou, ele vira o novo ponto de comparação. Errou, acabou.</p>`,
 `<h2>Como funciona</h2><p>Escolha uma métrica: área em km², população ou PIB. A sequência só termina no primeiro erro, e o recorde de cada métrica fica salvo no seu navegador. Pares com valores quase iguais não aparecem, para a resposta nunca depender de sorte.</p><p>Dados: Banco Mundial (população e PIB de 2025 ou do ano mais recente) e world-countries (área). São números aproximados, de anos diferentes.</p>`,
 "Ative o JavaScript para jogar."],
 ch:["Desafios prontos — quizzes fixos de mapas | Meridiano","Quizzes fixos para comparar seu desempenho: todos os países, todas as províncias da China, um continente inteiro e mais. Com recorde e selos.",
 `<h1>Desafios prontos</h1><p>Quizzes fixos, sem configuração: escolha um, jogue e tente bater seu recorde. Alguns valem selos, que exigem acertos e velocidade.</p>`,
 "Seu melhor resultado aparece em cada desafio. Quer jogar do seu jeito, escolhendo continente, nível e modo? Use o treino livre em cada jogo."],
 bd:["Selos e conquistas | Meridiano","Selos difíceis de conquistar: dominar a China, o mundo todo, bandeiras difíceis e mais.",
 `<h1>Selos e conquistas</h1><p>Poucos selos, e nenhum é fácil: cada um reúne vários desafios prontos, e só vale com o cronômetro ligado. Marque todos os itens para conquistar. Você conquistou <b id="bcount">0/${S.BADGES.length}</b>.</p>`,
 "Os selos ficam salvos apenas no seu navegador."],
 more:"Treino livre",gl:"Jogos",desc:"Descrição"},
en:{hl:["Higher or lower — which country has more? | Meridian","Higher or lower with countries: area, population and GDP. How long a streak can you build? Free.",
 `<h1>Higher or lower</h1><p>Two countries, one hidden value. Is the one on the right higher or lower than the one on the left? Get it right and it becomes the new reference. Get it wrong and it is over.</p>`,
 `<h2>How it works</h2><p>Pick a metric: area in km², population or GDP. The streak ends at your first mistake, and your best for each metric is saved in your browser. Pairs with almost equal values never appear, so the answer never comes down to luck.</p><p>Data: World Bank (population and GDP for 2025 or the latest year) and world-countries (area). Figures are approximate and from different years.</p>`,
 "Enable JavaScript to play."],
 ch:["Ready-made challenges — fixed map quizzes | Meridian","Fixed quizzes to compare your performance: every country, every province of China, a whole continent and more. With records and badges.",
 `<h1>Ready-made challenges</h1><p>Fixed quizzes with no setup: pick one, play and try to beat your record. Some earn badges, which demand accuracy and speed.</p>`,
 "Your best result shows on each challenge. Want to play your own way, picking continent, level and mode? Use free practice in each game."],
 bd:["Badges and achievements | Meridian","Hard-to-earn badges: master China, the whole world, hard flags and more.",
 `<h1>Badges and achievements</h1><p>A few badges, none of them easy: each one bundles several ready-made challenges, and only counts with the timer on. Tick every item to earn it. You earned <b id="bcount">0/${S.BADGES.length}</b>.</p>`,
 "Badges are saved only in your browser."],
 more:"Free practice",gl:"Games",desc:"Description"}};
const run=l=>{assets();const x=X[l],u=U[l],en=l==="en",i=en?1:0,B=LB[l].brand;
 const scripts='<script src="/assets/hl-data.js"></script><script src="/assets/hl.js"></script>';
 emit(l,"hl",0,"page","shape",x.hl[0],x.hl[1],`<article class="page">${x.hl[2]}<div id="hlroot"><noscript>${x.hl[4]}</noscript></div>${x.hl[3]}</article>${scripts}`,false,null);
 const lists=`<h2>${en?"Maps to complete":"Mapas para completar"}</h2><ul class="chg">`+S.FILL.map(z=>`<li><a class="chal" href="${u[z.g]||u["gx:"+z.g]}"><b>${esc(z.t[i])}</b><span>${en?"Type every name before time runs out":"Digite todos os nomes antes do tempo acabar"} · ${z.lim/60} min</span><em data-f="${z.g}"></em></a></li>`).join("")+"</ul>"+`<h2>${en?"Knowledge quizzes":"Quizzes de conhecimento"}</h2><ul class="chg">`+S.QUIZ.map(z=>`<li><a class="chal" href="${u.quiz}?play=k:${z.id}"><b>${esc(z.t[i])}</b><span>${KQ[z.id].length} ${en?"questions":"perguntas"} · ${en?"multiple choice":"múltipla escolha"}</span><em data-k="${z.id}"></em></a></li>`).join("")+"</ul>";
 // "Desafios prontos" repetia a lista de jogos (/jogos/) e os quizzes (/jogos/quizzes/): virou só um redirecionamento
 // para os links antigos, fora do sitemap e dos menus
 {const to=u.games;w(u.challenges+"index.html",`<!DOCTYPE html><html lang="${en?"en":"pt-BR"}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0;url=${to}"><title>${esc(x.ch[0])}</title></head><body><a href="${to}">${en?"All games":"Todos os jogos"}</a></body></html>`)}
 // o Jogo do dia virou Tema da semana (dez/2026): o endereço antigo redireciona
 {const to=u.week;w(en?"/en/game-of-the-day/index.html":"/jogo-do-dia/index.html",`<!DOCTYPE html><html lang="${en?"en":"pt-BR"}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0;url=${to}"><title>${en?"Theme of the week":"Tema da semana"}</title></head><body><a href="${to}">${en?"Theme of the week":"Tema da semana"}</a></body></html>`)}
 const bl=`<div class="bgrid" id="badgeList">`+S.BADGES.map(b=>`<div class="badge" data-id="${b.id}"><span class="bi" aria-hidden="true">${b.ic}</span><div><h3>${esc(b.n[i])}</h3><ul>${b.items.map((it,k)=>`<li data-k="${k}"><span>${esc(S.idesc(it,en))}</span> <a class="go" href="${S.iurl(it,u)}">${en?"Play →":"Jogar →"}</a></li>`).join("")}</ul><small class="bd"></small></div></div>`).join("")+"</div>";
 emit(l,"badges",0,"page","shape",x.bd[0],x.bd[1],`<article class="page">${x.bd[2]}${bl}<p>${x.bd[3]}</p></article>`,false,null)}
return run};
