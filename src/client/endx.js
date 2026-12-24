// Fim de jogo: estatísticas pessoais (localStorage), compartilhar resultado, anúncio reservado e comentários (Giscus / GitHub Discussions).
(()=>{const en=/^(en|es)/.test(document.documentElement.lang),i=en?1:0,SI=window.SITE||{},G=SI.giscus||{};
const T={st:["Suas estatísticas","Your stats"],pl:["Partidas","Games"],bs:["Melhor","Best"],av:["Média de acerto","Average score"],tm:["Tempo médio","Average time"],last:["Últimas partidas","Recent games"],
 up:["Acima da sua média","Above your average"],dn:["Abaixo da sua média","Below your average"],eq:["Na sua média","On your average"],first:["Sua primeira partida! Jogue de novo para ver sua evolução.","Your first game! Play again to see your progress."],
 tot:["Acerto total","Overall accuracy"],it:["Por item","By item"],now:["Nesta partida","This game"],hist:["Seu histórico","Your history"],hard:["Os que você mais erra","The ones you miss most"],errl:["Ver seus erros em todos os jogos →","See your mistakes across all games →"],hardn:["Jogue mais algumas vezes para descobrir quais você mais erra.","Play a few more times to find out which ones you miss most."],all:["Ver todos os itens","See all items"],glob:["Por enquanto, estas estatísticas são só suas e ficam guardadas neste navegador.","For now, these stats are just yours and stay saved in this browser."],sh:["Compartilhar resultado","Share result"],copied:["Copiado! É só colar.","Copied! Just paste it."],wa:["Enviar no WhatsApp","Send on WhatsApp"],cm:["Comentários","Comments"],show:["Mostrar comentários","Show comments"],
 off:["Os comentários ainda não estão ativos no site.","Comments are not active on the site yet."],
 rate:["⭐ Avaliar e comentar","⭐ Rate and comment"],rateh:["O que achou deste quiz?","What did you think of this quiz?"],
 rated:["Reaja com 👍 ou 👎 para avaliar e deixe seu comentário. É preciso entrar com uma conta do GitHub; ao abrir, você carrega um serviço externo (giscus.app).","React with 👍 or 👎 to rate it and leave a comment. You need a GitHub account; opening it loads an external service (giscus.app)."],
 rateoff:["A avaliação e os comentários ainda não estão ativos no site.","Rating and comments are not active on the site yet."],
 note:["Para comentar, entre com sua conta do GitHub. Os comentários vêm de um serviço externo (giscus.app).","To comment, sign in with your GitHub account. Comments come from an external service (giscus.app)."],ad:["Publicidade","Advertisement"]};
// Frase de fim de jogo conforme o resultado (sorteada entre algumas, para não repetir sempre a mesma).
const VD=[
 [["Perfeito! Não escapou nenhum.","Gabaritou! Impecável.","100%! Você é fera."],["Perfect! You didn't miss a single one.","Flawless! Every single one.","100%! You're a pro."]],
 [["Mandou muito bem!","Quase perfeito!","Que memória boa!"],["Great job!","Almost perfect!","What a memory!"]],
 [["Mandou bem!","Bom resultado!","Tá ficando craque."],["Well done!","Good result!","You're getting the hang of it."]],
 [["Quase lá! Mais uma e você passa da metade.","Bom começo, dá pra ir mais longe.","Nada mal! Mais uma rodada?"],["Almost there! One more and you'll pass halfway.","Good start, you can go further.","Not bad! One more round?"]],
 [["Todo mundo começa de algum lugar. Tenta de novo!","Esse é difícil mesmo. Bora de novo?","Cada partida ajuda a lembrar. Mais uma?"],["Everyone starts somewhere. Try again!","This one is tough. Go again?","Every game helps you remember. One more?"]]];
const VR=[["Novo recorde pessoal!","Você bateu seu recorde!"],["New personal best!","You beat your record!"]];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function verdict(s,n,rec){if(rec&&s>0)return pick(VR[i]);if(!n)return pick(VD[s>=20?1:s>=10?2:s>=5?3:4][i]);const r=s/n;return pick(VD[r>=1?0:r>=.8?1:r>=.5?2:r>=.25?3:4][i])}
const t=k=>T[k][i],fmt=x=>Math.floor(x/60)+":"+String(Math.round(x%60)).padStart(2,"0");
// Texto para compartilhar: nome, barra de 10 quadradinhos, placar, tempo, frase e link.
const LG=document.documentElement.lang.slice(0,2);
function stext(s,n,sec,name,vd,url){const r=n?s/n:0,g=Math.round(r*10);
 return "🌍 Meridiano · "+name+"\n"+(n?"🟩".repeat(g)+"⬜".repeat(10-g)+" "+s+"/"+n+" ("+Math.round(r*100)+"%)":"🔥 "+(LG==="es"?"Racha: ":en?"Streak: ":"Sequência: ")+s)+(sec?" · ⏱ "+fmt(sec):"")+(vd?"\n"+vd:"")+"\n"+(url||location.origin+location.pathname)}
function share(get){const d=el("div","shrow"),b=el("button","sm",t("sh")),a=el("a","sm wa",t("wa"));b.type="button";a.target="_blank";a.rel="noopener";
 b.onclick=()=>{const tx=get();if(navigator.share&&matchMedia("(pointer:coarse)").matches)navigator.share({text:tx}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(tx).then(()=>{b.textContent=t("copied")}).catch(()=>{})};
 a.onclick=()=>{a.href="https://wa.me/?text="+encodeURIComponent(get())};a.href="https://wa.me/";d.append(b,a);return d}
// Últimos jogos/quizzes jogados (menu lateral "Continue jogando").
function recent(u,name,s,n){try{let R=JSON.parse(localStorage.getItem("recent")||"[]").filter(x=>x&&x.u!==u);R.unshift({u:u,n:name,s:s,t:n||0,d:Date.now()});localStorage.setItem("recent",JSON.stringify(R.slice(0,8)))}catch(e){}if(window.sideCont)try{sideCont()}catch(e){}}
const load=g=>{try{return JSON.parse(localStorage.getItem("hist:"+g)||"[]")}catch(e){return[]}};
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function comments(term){const w=el("section","cm"+(term?" cmq":""));w.appendChild(el("h3","",t(term?"rateh":"cm")));
 const b=el("button",term?"cmbtn":"sm",t(term?"rate":"show"));b.type="button";
 if(!G.repo){if(!term){w.appendChild(el("p","fhint",t("off")));return w}w.appendChild(b);b.onclick=()=>{b.replaceWith(el("p","fhint",t("rateoff")))};return w}
 w.appendChild(el("p","fhint",t(term?"rated":"note")));w.appendChild(b);
 b.onclick=()=>{b.remove();const s=document.createElement("script");s.src="https://giscus.app/client.js";s.async=true;s.crossOrigin="anonymous";
  const a={repo:G.repo,"repo-id":G.repoId,category:G.category,"category-id":G.categoryId,mapping:term?"specific":"pathname",term:term||"",strict:"0","reactions-enabled":"1","emit-metadata":"0","input-position":"top",theme:"preferred_color_scheme",lang:en?"en":"pt","loading":"lazy"};
  Object.keys(a).forEach(k=>s.setAttribute("data-"+k,a[k]));w.appendChild(s)};return w}
function adSlot(){const sl=(SI.adsense&&SI.adsense.slots||{}).end;if(!SI.client||!sl)return document.createDocumentFragment(); /* sem anúncio configurado, nada aparece */
 const a=el("div","ad ad-h");a.setAttribute("role","complementary");{const ins=document.createElement("ins");ins.className="adsbygoogle";ins.style.display="block";ins.setAttribute("data-ad-client",SI.client);ins.setAttribute("data-ad-slot",sl);ins.setAttribute("data-ad-format","auto");a.appendChild(ins);setTimeout(()=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}},0)}return a}
// el: contêiner do fim de jogo; gid: id do jogo; s: acertos (ou sequência); n: total (0/null = sem total); sec: segundos; name: nome do jogo (para compartilhar)
/* nome do jogo a partir do título da aba (sem o emoji do começo e sem " | Meridiano") */const tn=()=>document.title.replace(/^[^\p{L}\p{N}]+/u,"").split(" | ")[0].split(": ")[0];window.MVEND={tn:tn,cm:comments,vd:verdict,stext:stext,share:share,recent:recent,end(box,gid,s,n,sec,name,items){if(!box||box.querySelector(".endx"))return;
 const h=load(gid).filter(x=>x&&typeof x.s==="number");const prev=h.slice();h.push({s:s,n:n||0,t:sec||0,d:Date.now()});while(h.length>40)h.shift();try{localStorage.setItem("hist:"+gid,JSON.stringify(h))}catch(e){}
 try{localStorage.setItem("last",JSON.stringify({u:location.pathname,n:name||tn()}))}catch(e){}recent(location.pathname,name||tn(),s,n);
 try{const N=JSON.parse(localStorage.getItem("gn")||"{}");N[gid]={n:name||tn(),u:location.pathname};localStorage.setItem("gn",JSON.stringify(N))}catch(e){}if(typeof side==="function")try{side()}catch(e){}
 const pct=x=>x.n?x.s/x.n:0,mx=Math.max.apply(null,h.map(x=>x.s))||1;
 const old=prev.length?Math.max.apply(null,prev.map(x=>x.s)):-1;if(box.querySelector(".vd")==null){const v=el("p","vd",verdict(s,n,!n&&prev.length&&s>old));const h2=box.querySelector("h2");if(h2)h2.after(v);else box.vdPend=v}
 const w=el("section","endx");w.appendChild(el("h3","",t("st")));
 const g=el("div","stg"),box1=(k,v)=>{const d=el("div","stb");d.appendChild(el("b","",v));d.appendChild(el("span","",t(k)));g.appendChild(d)};
 const sh=h.reduce((a,x)=>a+x.s,0),sn=h.reduce((a,x)=>a+x.n,0);box1("pl",h.length);box1("bs",n?Math.max.apply(null,h.map(x=>x.s))+"/"+n:Math.max.apply(null,h.map(x=>x.s)));
 if(n){box1("av",Math.round(100*h.reduce((a,x)=>a+pct(x),0)/h.length)+"%");box1("tot",Math.round(100*sh/Math.max(1,sn))+"%")}const tt=h.filter(x=>x.t>0);if(tt.length)box1("tm",fmt(tt.reduce((a,x)=>a+x.t,0)/tt.length));
 w.appendChild(g);
 if(prev.length&&n){const pa=prev.reduce((a,x)=>a+pct(x),0)/prev.length,c=s/n;w.appendChild(el("p","cmp "+(c>pa+.005?"up":c<pa-.005?"dn":"eq"),(c>pa+.005?"▲ ":c<pa-.005?"▼ ":"= ")+t(c>pa+.005?"up":c<pa-.005?"dn":"eq")+" ("+Math.round(pa*100)+"%)"))}else if(!prev.length)w.appendChild(el("p","cmp eq",t("first")));
 w.appendChild(el("h4","",t("last")));const bars=el("div","bars");h.slice(-12).forEach((x,k,a)=>{const b=el("i","");const v=n?pct(x):x.s/mx;b.style.height=Math.max(6,Math.round(v*100))+"%";b.title=(n?x.s+"/"+x.n:x.s);if(k===a.length-1)b.className="cur";bars.appendChild(b)});w.appendChild(bars);

 if(items&&items.length){let st={};try{st=JSON.parse(localStorage.getItem("items:"+gid)||"{}")}catch(e){}
  items.forEach(x=>{const o=st[x[0]]||[0,0,x[1],x[2]];o[0]++;if(x[3])o[1]++;o[2]=x[1];o[3]=x[2];st[x[0]]=o});try{localStorage.setItem("items:"+gid,JSON.stringify(st))}catch(e){}
  const nm=o=>o[2+i],pc=o=>Math.round(100*o[1]/o[0]);
  w.appendChild(el("h4","",t("hard")));const hd=Object.keys(st).map(k=>st[k]).filter(o=>o[0]>=2&&o[1]<o[0]).sort((a,b)=>a[1]/a[0]-b[1]/b[0]||b[0]-a[0]).slice(0,5);
  if(hd.length){const u=el("ul","itl");hd.forEach(o=>{u.appendChild(el("li","",nm(o)+" — "+o[1]+"/"+o[0]+" ("+pc(o)+"%)"))});w.appendChild(u)}else w.appendChild(el("p","fhint",t("hardn")));
  {const lk=el("a","errl",t("errl"));lk.href=/^es/.test(document.documentElement.lang)?"/es/my-mistakes/":i?"/en/my-mistakes/":"/meus-erros/";const pp=el("p","fhint");pp.appendChild(lk);w.appendChild(pp)}
  const dt=el("details","itd");dt.appendChild(el("summary","",t("all")+" ("+items.length+")"));const tb=el("table","itt"),hr=el("tr");[t("it"),t("now"),t("hist")].forEach(x=>hr.appendChild(el("th","",x)));tb.appendChild(hr);
  items.slice().sort((a,b)=>a[3]-b[3]).forEach(x=>{const o=st[x[0]],r=el("tr",x[3]?"ok":"bad");r.appendChild(el("td","",nm(o)));r.appendChild(el("td","",x[3]?"✓":"✗"));r.appendChild(el("td","",o[1]+"/"+o[0]+" ("+pc(o)+"%)"));tb.appendChild(r)});dt.appendChild(tb);w.appendChild(dt);w.appendChild(el("p","fhint",t("glob")))}
 w.appendChild(share(()=>{const h1=document.getElementById("ftitle"),v=box.querySelector(".vd");return stext(s,n,sec,(h1&&h1.textContent.trim())||name||tn(),v?v.textContent:"")}));
 box.appendChild(w);if(box.vdPend){w.before(box.vdPend);box.vdPend=null}box.appendChild(adSlot());box.appendChild(comments())}};
})();
