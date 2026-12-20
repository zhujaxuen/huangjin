// O que mais erro: junta os itens com erro de todos os "items:<jogo>" do localStorage (gravados por MVEND.end no fim de cada partida)
// e liga para os jogos onde treinar (endereço e nome em "gn"). Nada sai do navegador.
(function(){
const box=document.getElementById("errs");if(!box)return;
const L=(document.documentElement.lang||"pt").slice(0,2),i=L==="pt"?0:1;
const T={pt:{it:"Item",g:"Jogo",ac:"Acertos",hd:"Os itens que você mais erra",gm:"Onde treinar",pl:"Jogar →",n:"%a itens com erro em %b jogos",n1:"%a itens com erro em 1 jogo",e:"Ainda não há erros guardados. Jogue um mapa ou quiz até o fim e volte aqui.",eg:"Ir para os jogos",mi:"%a erros",more:"Mostrar todos (%a)"},
 en:{it:"Item",g:"Game",ac:"Correct",hd:"The items you miss most",gm:"Where to practice",pl:"Play →",n:"%a items missed in %b games",n1:"%a items missed in 1 game",e:"No mistakes saved yet. Finish a map game or quiz and come back here.",eg:"Go to the games",mi:"%a misses",more:"Show all (%a)"},
 es:{it:"Elemento",g:"Juego",ac:"Aciertos",hd:"Los elementos que más fallas",gm:"Dónde practicar",pl:"Jugar →",n:"%a elementos fallados en %b juegos",n1:"%a elementos fallados en 1 juego",e:"Todavía no hay errores guardados. Termina un juego de mapa o un quiz y vuelve aquí.",eg:"Ir a los juegos",mi:"%a fallos",more:"Mostrar todos (%a)"}}[L==="es"?"es":L==="pt"?"pt":"en"];
const f=(s,a,b)=>s.replace("%a",a).replace("%b",b),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const clean=s=>String(s||"").replace(/\s*\|\s*Meridi[a-z]+\s*$/i,"").replace(/^[^\p{L}\p{N}]+/u,"").trim();
let G={};try{G=JSON.parse(localStorage.getItem("gn")||"{}")}catch(e){}
const rows=[],games={};
for(let k=0;k<localStorage.length;k++){const key=localStorage.key(k);if(!key||key.indexOf("items:")!==0)continue;const gid=key.slice(6);let st;try{st=JSON.parse(localStorage.getItem(key)||"{}")}catch(e){continue}
 for(const id in st){const o=st[id];if(!Array.isArray(o)||!(o[0]>0)||o[1]>=o[0])continue;const miss=o[0]-o[1];rows.push({gid,nm:o[2+i]||o[2]||id,a:o[0],ok:o[1],miss});
  const g=games[gid]||(games[gid]={gid,n:0,miss:0});g.n++;g.miss+=miss}}
if(!rows.length){const p=el("p","fhint",T.e);box.appendChild(p);const a=el("a","btn",T.eg);a.href=i?(L==="es"?"/es/games/":"/en/games/"):"/jogos/";box.appendChild(a);return}
const gname=gid=>clean((G[gid]||{}).n)||gid,gurl=gid=>(G[gid]||{}).u||"";
// mais erros primeiro; empate: menor taxa de acerto
rows.sort((x,y)=>y.miss-x.miss||x.ok/x.a-y.ok/y.a||x.nm.localeCompare(y.nm));
const gl=Object.keys(games).map(k=>games[k]).sort((x,y)=>y.miss-x.miss||y.n-x.n);
box.appendChild(el("p","tag",f(gl.length>1?T.n:T.n1,rows.length,gl.length)));
box.appendChild(el("h2","",T.gm));const gx=el("div","gxl");
gl.slice(0,8).forEach(g=>{const u=gurl(g.gid),c=el(u?"a":"div","card play");if(u)c.href=u;const d=el("div");d.appendChild(el("h3","",gname(g.gid)));d.appendChild(el("p","",f(T.mi,g.miss,"")+(u?" · "+T.pl:"")));c.appendChild(d);gx.appendChild(c)});box.appendChild(gx);
box.appendChild(el("h2","",T.hd));const tb=el("table","itt"),hr=el("tr");[T.it,T.g,T.ac].forEach(x=>hr.appendChild(el("th","",x)));tb.appendChild(hr);
const MAX=30,add=r=>{const tr=el("tr","bad");tr.appendChild(el("td","",r.nm));const td=el("td"),u=gurl(r.gid);if(u){const a=el("a","",gname(r.gid));a.href=u;td.appendChild(a)}else td.textContent=gname(r.gid);tr.appendChild(td);
 tr.appendChild(el("td","",r.ok+"/"+r.a+" ("+Math.round(100*r.ok/r.a)+"%)"));tb.appendChild(tr)};
rows.slice(0,MAX).forEach(add);box.appendChild(tb);
if(rows.length>MAX){const b=el("button","btn",f(T.more,rows.length,""));b.type="button";b.onclick=()=>{rows.slice(MAX).forEach(add);b.remove()};box.appendChild(b)}
})();
