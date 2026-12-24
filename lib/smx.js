module.exports=(SM,U,LB)=>{
const link=(l,i)=>{const u=U[l];return i[0]?`<li><a href="${u[i[0]]}">${i[1]}</a></li>`:`<li class="soon">${i[1]} · ${l==="en"?"soon":"em breve"}</li>`};
const gridHtml=(l,full)=>`<div class="smap${full?" full":""}">`+SM[l].filter(g=>full||g[2]!==1).map(g=>{const items=full?g[1]:g[1].slice(0,5);return `<div><h3>${g[0]}</h3><ul>${items.map(i=>link(l,i)).join("")}</ul></div>`}).join("")+`</div>`;
const DOA=require("./ads.js").DOA;
const footer=(l,noMap)=>{const u=U[l],b=LB[l];return `<footer class="sitemap">${noMap?"":gridHtml(l,false)}<nav class="flinks"><a href="${u.about}">${b.about}</a><a href="${u.privacy}">${b.privacy}</a><a href="${u.contact}">${b.suggest}</a><a href="${u.news}">${b.news}</a><a href="${u.sitemap}">${b.smap}</a>${DOA?`<a href="${u.about}#apoie">${l==="en"?"Support the site":"Apoie o site"}</a>`:""}</nav><div class="foot"><p>${b.brand} · ${b.ftxt} · <a href="${u.sitemap}">${b.smap}</a></p><button id="totop" type="button">↑ ${b.totop}</button></div></footer>`};
const smPage=l=>l==="en"
 ?["Site map | Meridian","Every game, quiz and page on Meridian in one place.",`<article class="page"><h1>Site map</h1><p>Everything on the site, by group. Items marked “soon” are on the way.</p>${gridHtml("en",true)}</article>`]
 :["Mapa do site | Meridiano","Todos os jogos, quizzes e páginas do Meridiano em um só lugar.",`<article class="page"><h1>Mapa do site</h1><p>Tudo o que existe no site, por grupo. Os itens marcados com “em breve” estão a caminho.</p>${gridHtml("pt",true)}</article>`];
return{gridHtml,footer,smPage}};
