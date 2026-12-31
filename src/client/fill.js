// Jogo "preencher o mapa": o mapa inteiro aparece e o jogador digita os nomes; cada acerto pinta a região (ou revela o ponto).
// Usado por brp, brc, cnp, cnc (KIND vem de app.js). Sem personalização: um jogo, um mapa.
(()=>{if(typeof KIND==="undefined"||!/^((cn|br)[pc]|shape|flag|mt|gx)$/.test(KIND)||typeof D==="undefined"||document.body.dataset.v!=="shape")return;
const en=/^(en|es)/.test(document.documentElement.lang),i=en?1:0,$=id=>document.getElementById(id),U=window.U||{};
const NS="http://www.w3.org/2000/svg",M=typeof META!=="undefined"?META:null,GID=M?M.id:KIND,isC=M?M.t==="c":KIND[2]==="c",isF=M?M.t==="f":KIND==="flag",W=typeof VB!=="undefined"?VB:[0,0,1000,1000],isW=KIND==="shape",isM=KIND==="mt",ZM=isW||!!(M&&M.zoom);
// mapa-múndi inteiro: emenda em 169°O, para a Oceania ficar toda à direita (anéis a oeste dela vão para o fim do mapa)
const WSEAM=61.1,WHOLE=W[0]===0&&W[2]===2000&&W[3]===789,wsh=d=>!WHOLE||typeof d!=="string"?d:d.replace(/M(-?[\d.]+)[ ,](-?[\d.]+)([^M]*)/g,(s,x,y,r)=>{const n=(r.match(/-?\d*\.?\d+/g)||[]).map(Number);let cx=+x,sx=cx,k=1;for(let i=0;i+1<n.length;i+=2){cx+=n[i];sx+=cx;k++}return sx/k<WSEAM?"M"+(Math.round((+x+2000)*10)/10)+" "+y+r:s});
if(WHOLE){W[0]=WSEAM;D.forEach(d=>{d[4]=wsh(d[4]);if(d[7]&&d[7][0]<WSEAM)d[7]=[d[7][0]+2000,d[7][1]]})}
const T={brp:["Estados do Brasil","Brazilian states"],brc:["Capitais do Brasil","Brazilian capitals"],cnp:["Províncias da China","Provinces of China"],cnc:["Capitais da China","Capitals of China"],shape:["Países do mundo","Countries of the world"],flag:["Bandeiras do mundo","Flags of the world"],mt:["Sete Cumes","Seven Summits"]};
const PH={brp:["Digite um estado…","Type a state…"],brc:["Digite uma capital…","Type a capital…"],cnp:["Digite uma província…","Type a province…"],cnc:["Digite uma capital…","Type a capital…"],shape:["Digite um país…","Type a country…"],flag:["Digite um país…","Type a country…"],mt:["Digite uma montanha…","Type a mountain…"]};
const CONT=[["África","América do Norte","América do Sul","Ásia","Europa","Oceania","Antártida"],["Africa","North America","South America","Asia","Europe","Oceania","Antarctica"]];
const REG=M?M.reg:(isW||isF||isM)?CONT:KIND[0]==="b"?[["Norte","Nordeste","Centro-Oeste","Sudeste","Sul"],["North","Northeast","Center-West","Southeast","South"]]:[["Norte","Nordeste","Leste","Centro-Sul","Sudoeste","Noroeste"],["North","Northeast","East","South-Central","Southwest","Northwest"]];
const S={back:["← Voltar","← Back"],give:["Desistir","Give up"],again:["Jogar de novo","Play again"],best:["Melhor","Best"],done:["Completo!","Complete!"],over:["Fim de jogo.","Game over."],rec:["Novo recorde!","New record!"],badge:["Novo selo: ","New badge: "],hint:["Comece a digitar: o mapa vai sendo preenchido.","Start typing: the map fills in as you go."],hintf:["Digite o país de cada bandeira.","Type the country of each flag."]};
const LIM=M?M.lim:((window.MVSH&&MVSH.FILL.find(q=>q.g===KIND))||{}).lim||300;if(M){T[GID]=M.name;PH[GID]=M.ph}
S.mo=[["Digitar","Mapa vazio","Clicar no mapa"],["Type","Blank map","Click on the map"]];S.mh=["Só os que você digitar vão aparecer no mapa.","Only the ones you type will show up on the map."];S.up=["Tempo esgotado!","Time is up!"];S.ckh=["Clique no mapa onde fica o lugar pedido. Você tem uma chance para cada um.","Click where the named place is on the map. You get one try for each."];S.ckf=["Clique na bandeira do país pedido. Você tem uma chance para cada um.","Click the flag of the named country. You get one try for each."];S.ckp=["Clique em:","Click on:"];S.sdx=["“%” não vale. Morte súbita!","“%” is wrong. Sudden death!"];S.sdk=["Clique errado. Morte súbita!","Wrong click. Sudden death!"];
/* em tela de toque: "toque", não "clique" (o espanhol traduz a partir do texto em inglês) */if(matchMedia("(hover:none)").matches&&document.documentElement.lang.slice(0,2)!=="es"){const q=x=>x.replace(/Clique/g,"Toque").replace(/Clicar/g,"Tocar").replace(/Click/g,"Tap");["ckh","ckf"].forEach(k=>S[k]=S[k].map(q));S.mo=S.mo.map(a=>a.map(q));S.fm=["Tocar na bandeira","Tap the flag"]}
const s=k=>S[k][i],fmt=x=>Math.floor(x/60)+":"+String(x%60).padStart(2,"0");
const keyS=x=>String(x).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/\b(de|del|la|las|el|los|le|les|da|do|das|dos|di|the|of)\b/g," ").replace(/[^a-z0-9]+/g,"");
const key=x=>String(x).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
const osa=(a,b)=>{const n=a.length,m=b.length,d=[];for(let i=0;i<=n;i++){d[i]=[i];for(let j=1;j<=m;j++)d[i][j]=i?0:j}for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){let c=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c=Math.min(c,d[i-2][j-2]+1);d[i][j]=c}return d[n][m]};
// Nome cortado não vale: apelido que é só o começo do nome oficial ("Saudi", "Trinidad", "Bosnia") sai da lista.
const ksp=x=>String(x||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(),CUTOK=["vatican","macedonia"];
const cut=(x,d)=>{const a=ksp(x);return !CUTOK.includes(a)&&[d[0],d[5]].some(m=>ksp(m).startsWith(a+" "))};
const fuzzy=(v,cs)=>{let b=null,bd=9,tie=false;cs.forEach(r=>{let m=9;r.keys.forEach(k=>{const al=k.length>=10?2:k.length>=5?1:0;if(al&&Math.abs(k.length-v.length)<=al&&!k.startsWith(v)){const x=osa(v,k);if(x<=al&&x<m)m=x}});if(m<bd){bd=m;b=r;tie=false}else if(m===bd&&m<9)tie=true});return tie?null:b};
const col=r=>{const h=[330,38,95,170,215,280,195][r%7];return "hsl("+h+" 48% 56%)"};
const TG=M&&M.tg?new Set(M.tg):null,SS=!!TG,CK=!!(M&&M.ck);// SS = morte súbita (agora de digitar)
// P2: basta digitar as 2 primeiras letras do nome (pinta todos os que começam com elas). NB: o país digitado pinta também os vizinhos de fronteira.
// AZ: um país por letra. RT: ligar dois países pelos vizinhos (rotas sorteadas de META.rt).
const SD=!!(M&&M.sd),P2=!!(M&&M.p2),AZ=!!(M&&M.az),RT=M&&M.rt||null,ADJ=M&&M.nb||null,NB=RT?null:ADJ;let typed=new Set();
const HASMODE=!CK&&!isF&&!isM&&!P2&&!NB&&!AZ&&!RT&&!SD;/* jogos de mapa: o padrão é clicar; digitar e mapa vazio são opcionais (mesmos botões nas duas páginas) */const TID=GID.replace(/^ck-/,""),UC=U["gx:ck-"+TID],UT=U["gx:"+TID]||U[TID],HASCK=!isM&&!!UC&&!!UT;let sdw=null,sdk=false;let blank=false;if(HASMODE)try{blank=localStorage.getItem("fmode:"+GID)==="1"}catch(e){}
const RK=()=>"fill:"+GID+(blank?":v":"")+(M&&M.tg?":t":"");// morte súbita de digitar tem recorde novo (o de clicar era fácil)
const SRC=M&&M.rand?D.slice().sort(()=>Math.random()-.5).slice(0,M.rand):D;
const rows=SRC.map((d,n)=>({n:n,pt:d[0],en:d[5]||d[0],name:i?d[5]:d[0],keys:(()=>{const a=[d[0],d[5]].concat((d[1]||[]).filter(x=>!cut(x,d))),k=a.map(key).filter(Boolean);a.map(keyS).forEach(x=>{if(x.length>=4&&!k.includes(x))k.push(x)});return k.filter(x=>x.length>=3||x==="uk"||(M&&M.short&&x.length>=2))})(),reg:d[2],xy:d[7],small:!!d[8],d:d[4],cc:d[6],alt:d[9],info:d[10]}));
const POOL=()=>TG?rows.filter(r=>TG.has(r.n)):rows;const LT=r=>key(r.name)[0],LETS=AZ?[...new Set(rows.map(LT))].sort():null,NRT=6,TOT=AZ?LETS.length:RT?NRT:TG?TG.size:rows.length;let used=new Map(),RQ=[],ri=0,rdone=0,rA=-1,rB=-1,rset=new Set(),DA,DB,rlog=[],busy=false;
// UI
const sec=document.createElement("section");sec.id="fill";
sec.innerHTML='<div class="top"><a class="link" id="fback"></a><div class="rec"><span id="fbl"></span> <b id="fbest">–</b></div></div><h1 id="ftitle"></h1>'+
 '<div class="fmodes" id="fmodes" hidden><button type="button" id="fmc"></button><button type="button" id="fm0"></button><button type="button" id="fm1"></button></div><p class="fhint" id="fhint"></p>'+
 /* placar: gruda no alto da tela; em cima os números, embaixo o nome pedido (clicar) ou o campo (digitar) */
 '<div class="fbar" id="fbar"><div class="fask" id="fask"><input id="fin" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="done" spellcheck="false"><b id="fdone" hidden></b></div><div class="fst"><span class="ftoast" id="ftoast" role="status"></span><span class="fcount"><b id="fn">0</b>/<span id="ft"></span></span><span class="ftime" id="ftime"></span><button class="sm" id="fgive" type="button"></button><button class="sm" id="fagain" type="button" hidden></button></div><i class="fpg"><i id="fpg"></i></i></div><div class="fillwrap"><div class="map" id="fmap"><svg viewBox="'+W.join(' ')+'" aria-hidden="true"></svg></div><div class="fend" id="fend" hidden></div><div id="flist"></div></div>';
const host=$("sh");if(host)host.prepend(sec);else document.querySelector("main").prepend(sec);
/* voltar: volta para a página anterior do site; sem ela, vai para Todos os jogos */{const a=$("fback");let r="";try{const x=new URL(document.referrer);if(x.origin===location.origin&&x.pathname!==location.pathname)r=x.href}catch(e){}a.href=r||U.games||U.home||"/";a.onclick=e=>{if(r&&history.length>1){e.preventDefault();history.back()}}}$("fback").textContent=s("back");$("ftitle").textContent=CK?T[GID][i].replace(/ (\(|— )cli[ck][^)]*\)?$/i,""):T[GID][i];$("fin").placeholder=PH[GID][i];$("fgive").textContent=s("give");$("fagain").textContent=s("again");$("fm0").textContent=S.mo[i][0];$("fm1").textContent=S.mo[i][1];$("fmc").textContent=isF?(S.fm?S.fm[i]:i?"Click the flag":"Clicar na bandeira"):S.mo[i][2];$("fbl").textContent=s("best")+":";$("ft").textContent=TOT;$("fhint").textContent=M&&M.hint?M.hint[i]:s(CK?(isF?"ckf":"ckh"):isF?"hintf":"hint");if(P2)$("fin").maxLength=2;
// morte súbita: o mapa mostra só o país central (ou a terra sem fronteiras) e cada acerto aparece
if(SS){$("fmap").classList.add("sdmap");if(M.home!=null){$("fmap").classList.add("sdh");requestAnimationFrame(()=>els[M.home]&&els[M.home].classList.add("rta"))}}
if(RT){$("fmap").classList.add("rtmap");const pr=document.createElement("p");pr.id="fpr";pr.className="frt";$("fbar").prepend(pr);$("fbar").classList.add("hasrt");const sk=document.createElement("button");sk.className="sm";sk.id="fskip";sk.type="button";sk.textContent=en?"Skip":"Pular";$("fgive").before(sk)}
if(CK){$("fin").hidden=true;$("fbar").classList.add("ck");const lb=document.createElement("small");lb.id="flb";lb.textContent=(isF?["Ache a bandeira","Find the flag"]:isC?(/cn-/.test(GID)?["Ache a cidade","Find the city"]:["Ache a capital","Find the capital"]):["Ache no mapa","Find on the map"])[i];const pr=document.createElement("b");pr.id="fpr";$("fask").prepend(lb,pr);$("fmap").after($("fhint"))}
// aviso rápido dentro do placar: diz qual era a resposta sem cobrir o jogo
let tto;const toast=(txt,cc)=>{const e=$("ftoast");e.innerHTML="";if(cc){const im=document.createElement("img");im.alt="";im.src="/flags/"+cc+".svg";e.appendChild(im)}const b=document.createElement("span");b.textContent=txt;e.appendChild(b);clearTimeout(tto);tto=setTimeout(()=>{e.innerHTML=""},2600)};
const blip=c=>{const e=$("fbar");e.classList.remove("yes","no");void e.offsetWidth;e.classList.add(c)};
/* com a partida correndo, a instrução ocupa o lugar dos botões de modo (nada muda de lugar) */const lock=()=>{const f=$("fmodes");if(!f.classList.contains("lock")){f.dataset.h=$("fhint").textContent;f.classList.add("lock")}};
/* celular: tela estreita */const PHONE=innerWidth<=700;if(!(M&&M.hint))$("fhint").classList.add("gen");
// teclado aberto no celular: o placar sobe para o alto e o mapa fica visível embaixo dele
if(PHONE)$("fin").addEventListener("click",()=>setTimeout(()=>{if(document.activeElement===$("fin"))scrollTo({top:scrollY+$("fbar").parentNode.getBoundingClientRect().top+$("fbar").offsetTop-$("fbar").parentNode.offsetTop-4,behavior:"smooth"})},280));
/* o título da aba vem pronto do build (com emoji e sem travessão) */
const svg=document.querySelector("#fmap svg"),mapEl=$("fmap");
const ctr=n=>{const r=rows[n];if(r.xy)return r.xy;try{const b=els[n].getBBox();return[b.x+b.width/2,b.y+b.height/2]}catch(e){return null}};let els,see=()=>{},fitMap=()=>{},markEl=()=>null,zoomBox=()=>{};
if(isF){mapEl.className="fgrid";mapEl.innerHTML="";let last=-1;els=[];
 /* as bandeiras aparecem desde o início, em ordem sorteada (por continente no mundo): a ordem alfabética entregava a resposta */const rk=rows.map(()=>Math.random());rows.slice().sort((a,b)=>a.reg-b.reg||rk[a.n]-rk[b.n]).forEach(r=>{if(r.reg!==last){last=r.reg;if(rows.some(x=>x.reg!==r.reg)){const h=document.createElement("h3");h.textContent=REG[i][r.reg];mapEl.appendChild(h)}}
  const c=document.createElement(CK?"button":"figure");if(CK){c.type="button";c.setAttribute("aria-label",i?"Flag":"Bandeira");c.onclick=()=>guess(r.n)}c.className="fcell";c.innerHTML='<img alt="" loading="lazy" src="/flags/'+r.cc+'.svg"><span class="fcap"></span>';/* cada bandeira na proporção oficial (FR, posto pelo build; sem entrada = 2:3); as mais quadradas ficam mais estreitas, para a linha ter a mesma altura */const a=FR[r.cc]||1.5;c.style.aspectRatio=a;if(a<1.5)c.style.width=(a/1.5*100).toFixed(1)+"%";mapEl.appendChild(c);els[r.n]=c});$("flist").hidden=true}
else{
 // mapa largo sem zoom (EUA): a caixa segue o formato do mapa, sem sobrar mar embaixo
 if(!ZM&&W[2]/W[3]>1.2){mapEl.style.aspectRatio=W[2]+"/"+W[3];mapEl.style.width="100%"}
 let HH=W[3];mapEl.classList.add("zmap");if(ZM){mapEl.style.aspectRatio=W[2]+"/"+HH;mapEl.classList.add("wmap");if(isC||(typeof META!=="undefined"&&META.ctx)){const cx=document.createElementNS(NS,"path");cx.setAttribute("class","fctx");cx.setAttribute("d",wsh(CTX));if(isC)svg.appendChild(cx);else svg.prepend(cx)}if(typeof XL==="string"){const xl=document.createElementNS(NS,"path");xl.setAttribute("class","fxl");xl.setAttribute("d",wsh(XL));svg.prepend(xl)}}
 // quadrinho de um país deslocado para dentro do mapa (Islândia na Europa)
 if(typeof META!=="undefined"&&META.inset)(typeof META.inset[0]==="number"?[META.inset]:META.inset).forEach(([x,y,w,h])=>{const q=document.createElementNS(NS,"rect");q.setAttribute("x",x);q.setAttribute("y",y);q.setAttribute("width",w);q.setAttribute("height",h);q.setAttribute("class","finset");svg.insertBefore(q,svg.querySelector(".fctx")||svg.querySelector(".freg"))/* atrás da terra do fundo: nas capitais a Islândia do quadrinho vem do fundo */})
 else if(isM){mapEl.style.aspectRatio=W[2]+"/"+W[3];mapEl.classList.add("mmap");
  svg.insertAdjacentHTML("afterbegin",'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3b57"/><stop offset=".45" stop-color="#6d88a6"/><stop offset=".75" stop-color="#e9a98b"/><stop offset="1" stop-color="#f8cf7a"/></linearGradient><radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient><linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".97"/><stop offset=".22" stop-color="#fff" stop-opacity=".88"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#0b1a33" stop-opacity="0"/><stop offset="1" stop-color="#0b1a33" stop-opacity=".42"/></linearGradient><linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a8" stop-opacity="0"/><stop offset="1" stop-color="#ffd9a8" stop-opacity=".55"/></linearGradient></defs><rect width="'+W[2]+'" height="'+W[3]+'" fill="url(#sky)"/>'+
   (typeof STARS!=="undefined"?STARS.map(s=>'<circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+s[2]+'" fill="#fff" opacity=".7"/>').join(""):"")+
   '<circle cx="880" cy="330" r="190" fill="url(#sun)"/>'+
   (typeof DEC!=="undefined"?'<path d="'+DEC[0]+'" fill="#7f93aa" opacity=".55"/><path d="'+DEC[1]+'" fill="#657c95" opacity=".7"/>':""))}
 else{const ctx=document.createElementNS(NS,"path");ctx.setAttribute("class","fctx");ctx.setAttribute("d",typeof CTX==="string"?wsh(CTX):"");svg.appendChild(ctx)}
 svg.insertAdjacentHTML("afterbegin",'<defs><pattern id="badp" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#c23a1e"/><rect width="3.5" height="7" fill="#1b0b07"/></pattern></defs>');
 const mk=[],dots=[];
 const dot=(r,px,cls)=>{const c=document.createElementNS(NS,"circle");c.setAttribute("cx",r.xy[0]);c.setAttribute("cy",r.xy[1]);c.setAttribute("class",cls);dots.push([c,px]);return c};
 els=rows.map((r,n)=>{let e;if(isC){e=dot(r,6,"fdot");/* capitais de clicar: as bolinhas aparecem desde o início, para saber onde clicar */if(CK)e.classList.add("fdc");else e.setAttribute("hidden","")}
  else{e=document.createElementNS(NS,"path");e.setAttribute("d",r.d);e.setAttribute("class","freg")}
  svg.appendChild(e);return e});
 if(!isC)rows.forEach((r,n)=>{if(r.small){const m=dot(r,4.5,"fmk");svg.appendChild(m);mk[n]=m}});
 // arquipélagos do Pacífico pequenos demais para ver: elipse (nos de clicar, clarinha desde o início). Ilhas do Caribe,
 // da África etc. (ISL2): só um anel DEPOIS do acerto (o usuário vetou elipses antes do acerto nelas): elipse em volta, pintada no acerto;
 // nos jogos de clicar ela aparece clarinha desde o início e também vale como alvo do clique
 if(!isC&&!isM){const ISL=new Set("fj fm ki mh pw sb to vu ws".split(" ")),ISL2=new Set("ag bb bh bs cv cy dm gd jm km kn lc mt mu mv sc st tt vc".split(" ")),A=W[2]*W[3],hs=[];
  rows.forEach((r,n)=>{const p2=ISL2.has(r.cc);if(r.small||!(ISL.has(r.cc)||p2)||!r.d)return;const rs=[];const re=/([Mlz])([^Mlz]*)/g;let m,x=0,y=0,q=null;
   while((m=re.exec(r.d))){const v=(m[2].match(/-?\d*\.?\d+/g)||[]).map(Number);if(m[1]==="M"){x=v[0];y=v[1];q=[[x,y]];rs.push(q);for(let i=2;i+1<v.length;i+=2){x+=v[i];y+=v[i+1];q.push([x,y])}}else if(m[1]==="l")for(let i=0;i+1<v.length;i+=2){x+=v[i];y+=v[i+1];q.push([x,y])}}
   let ok=rs.filter(q=>q[0][0]>-9e3);if(!ok.length)return;const ar=q=>Math.abs(q.reduce((s,p,i)=>{const o=q[(i+1)%q.length];return s+p[0]*o[1]-o[0]*p[1]},0)/2);
   // mapa-múndi inteiro: países que cruzam a linha de data (Quiribati, Fiji) ficam só com o grupo do pedaço maior
   if(W[2]>=1900){const mc=q=>[q.reduce((s,p)=>s+p[0],0)/q.length,q.reduce((s,p)=>s+p[1],0)/q.length],cs=ok.map(mc),near=(a,b)=>Math.abs(a[0]-b[0])<W[2]*.12&&Math.abs(a[1]-b[1])<W[2]*.12,b=cs.reduce((a,c)=>cs.filter(o=>near(o,c)).length>cs.filter(o=>near(o,a)).length?c:a);ok=ok.filter((q,i)=>near(cs[i],b))}
   if(Math.max(...ok.map(ar))/A>=1.5e-4)return;const P=ok.flat(),N=P.length,mx=P.reduce((s,p)=>s+p[0],0)/N,my=P.reduce((s,p)=>s+p[1],0)/N;
   let xx=0,yy=0,xy=0;P.forEach(p=>{const a=p[0]-mx,b=p[1]-my;xx+=a*a;yy+=b*b;xy+=a*b});const t=.5*Math.atan2(2*xy,xx-yy),c=Math.cos(t),si=Math.sin(t);
   let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;P.forEach(p=>{const a=p[0]-mx,b=p[1]-my,u=a*c+b*si,v=-a*si+b*c;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)});
   const um=(u0+u1)/2,vm=(v0+v1)/2,cx=mx+um*c-vm*si,cy=my+um*si+vm*c,pad=W[2]*(p2?(WHOLE?.004:.008):WHOLE?.007:.012),e=document.createElementNS(NS,"ellipse");
   e.setAttribute("cx",cx.toFixed(1));e.setAttribute("cy",cy.toFixed(1));e.setAttribute("rx",((u1-u0)/2*1.1+pad).toFixed(1));e.setAttribute("ry",((v1-v0)/2*1.1+pad).toFixed(1));
   e.setAttribute("transform","rotate("+(t*180/Math.PI).toFixed(1)+" "+cx.toFixed(1)+" "+cy.toFixed(1)+")");e.setAttribute("class",p2?"fhalo fh2":"fhalo");e.hx=n;hs.push([e,(u1-u0+pad)*(v1-v0+pad)]);mk[n]=e});
  hs.sort((a,b)=>b[1]-a[1]).forEach(([e])=>svg.insertBefore(e,els[0]));if(CK)svg.classList.add("ckm")}
 const vb=W.slice();
 const fit=()=>{const w=mapEl.clientWidth||W[2],sc=vb[2]/w,k=Math.max(.55,Math.min(1,w/800)),z=W[2]/vb[2];svg.classList.toggle("zin",z>=3);dots.forEach(([c,px])=>{c.setAttribute("r",(ZM?.8:1)*px*k*Math.pow(z,.3)*sc);c.style.strokeWidth=1.4*k*sc})};
 fitMap=fit;markEl=n=>mk[n];addEventListener("resize",fit);fit();
 if(isM)see=n=>{const xy=ctr(n);if(xy)mapEl.scrollTo({left:xy[0]/W[2]*mapEl.scrollWidth-mapEl.clientWidth/2,behavior:"smooth"})};
 if(!isM){// zoom, arraste e pinça
  // celular, mapa-múndi: a caixa é quase quadrada; ao clicar ele já abre ampliado (senão fica com 140 px de altura)
  const TALL=PHONE&&WHOLE;if(TALL){HH=W[2]*(CK?.95:.62);mapEl.style.aspectRatio=W[2]+"/"+HH}
  const MAXZ=14,clamp=()=>{vb[2]=Math.max(W[2]/MAXZ,Math.min(W[2],vb[2]));vb[3]=vb[2]*HH/W[2];vb[0]=Math.max(W[0],Math.min(W[0]+W[2]-vb[2],vb[0]));{const lo=W[1],hi=W[1]+W[3]-vb[3];vb[1]=hi<lo?(lo+hi)/2:Math.max(lo,Math.min(hi,vb[1]))}svg.setAttribute("viewBox",vb.map(x=>+x.toFixed(2)).join(" "));/* sem ampliar, o dedo rola a página; ampliado, arrasta o mapa */mapEl.style.touchAction=vb[2]<BASE-.5?"none":"pan-y";fit()};
  let BASE=W[2];
  const zoom=(f,cx,cy)=>{const px=vb[0]+vb[2]*cx,py=vb[1]+vb[3]*cy,nw=Math.max(W[2]/MAXZ,Math.min(W[2],vb[2]/f));vb[2]=nw;vb[3]=nw*HH/W[2];vb[0]=px-nw*cx;vb[1]=py-vb[3]*cy;clamp()};
  const rel=e=>{const b=mapEl.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]};
  mapEl.addEventListener("wheel",e=>{const f=vb[2]>=W[2]-.5&&e.deltaY>0;if(f)return;/* mapa inteiro: a roda para baixo rola a página */e.preventDefault();const[x,y]=rel(e);zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0012),x,y)},{passive:false});
  mapEl.addEventListener("dblclick",e=>{if(CK||e.target.closest(".fzoom"))return;const[x,y]=rel(e);zoom(2,x,y)});
  const P=new Map();let g=null;
  mapEl.addEventListener("pointerdown",e=>{if(e.target.closest(".fzoom"))return;P.set(e.pointerId,e);try{mapEl.setPointerCapture(e.pointerId)}catch(_){}g={v:vb.slice(),p:[...P.values()].map(q=>({x:q.clientX,y:q.clientY})),sp:null}});
  const up=e=>{P.delete(e.pointerId);g=P.size?{v:vb.slice(),p:[...P.values()].map(q=>({x:q.clientX,y:q.clientY}))}:null};
  mapEl.addEventListener("pointerup",up);mapEl.addEventListener("pointercancel",up);
  mapEl.addEventListener("pointermove",e=>{if(!P.has(e.pointerId)||!g)return;P.set(e.pointerId,e);const b=mapEl.getBoundingClientRect(),q=[...P.values()];
   if(q.length>=2&&g.p.length>=2){const d0=Math.hypot(g.p[0].x-g.p[1].x,g.p[0].y-g.p[1].y),d1=Math.hypot(q[0].clientX-q[1].clientX,q[0].clientY-q[1].clientY),mx=((q[0].clientX+q[1].clientX)/2-b.left)/b.width,my=((q[0].clientY+q[1].clientY)/2-b.top)/b.height;
    vb[0]=g.v[0];vb[1]=g.v[1];vb[2]=g.v[2];vb[3]=g.v[3];zoom(d1/(d0||1),mx,my);return}
   if(vb[2]>=W[2]-.5&&vb[3]>=W[3]-.5)return;const s0=g.p[0];vb[0]=g.v[0]-(e.clientX-s0.x)*g.v[2]/b.width;vb[1]=g.v[1]-(e.clientY-s0.y)*g.v[3]/b.height;vb[2]=g.v[2];vb[3]=g.v[3];clamp()});
  const zb=document.createElement("div");zb.className="fzoom";zb.innerHTML='<button type="button" aria-label="Zoom +">+</button><button type="button" aria-label="Zoom −">−</button><button type="button" aria-label="Reset">⟲</button>';mapEl.appendChild(zb);
  zb.children[0].onclick=()=>zoom(1.4,.5,.5);zb.children[1].onclick=()=>zoom(1/1.4,.5,.5);const whole=()=>{vb[0]=W[0];vb[1]=W[1];vb[2]=W[2];vb[3]=HH;clamp()},home=()=>{if(!(TALL&&CK))return whole();/* centro no Atlântico, altura cheia */vb[2]=W[3]*W[2]/HH;vb[0]=930-vb[2]/2;vb[1]=W[1];BASE=vb[2];clamp()};zb.children[2].onclick=whole;home();if(PHONE)mapEl.after(zb);
  // o país da resposta ficou fora da parte visível: leva o mapa até ele
  see=n=>{const xy=ctr(n);if(!xy)return;const[x,y]=xy,m=vb[2]*.06;if(x>vb[0]+m&&x<vb[0]+vb[2]-m&&y>vb[1]+m*.6&&y<vb[1]+vb[3]-m*.6)return;vb[0]=x-vb[2]/2;vb[1]=y-vb[3]/2;clamp()};
  zoomBox=(x0,y0,x1,y1)=>{const m=Math.max(x1-x0,(y1-y0)*W[2]/HH)*.25+30;x0-=m;x1+=m;y0-=m;y1+=m;const w=Math.max(x1-x0,(y1-y0)*W[2]/HH);vb[2]=w;vb[3]=w*HH/W[2];vb[0]=(x0+x1)/2-w/2;vb[1]=(y0+y1)/2-vb[3]/2;clamp()};
  const eb=document.createElement("button");eb.type="button";eb.textContent="⤢";eb.setAttribute("aria-label",S.big||"Ampliar");eb.title=S.big||"Ampliar";zb.appendChild(eb);
  if(PHONE||!ZM)eb.hidden=true;eb.onclick=()=>{const on=mapEl.classList.toggle("big");HH=on?Math.round(W[3]*1.7):W[3];mapEl.style.aspectRatio=W[2]+"/"+HH;eb.textContent=on?"⤡":"⤢";const cy=vb[1]+vb[3]/2;vb[3]=vb[2]*HH/W[2];vb[1]=cy-vb[3]/2;clamp()};
 }
}
// estado
let found,order,t0,tm,over,pend,Q=[],qi=0,cur=null;
const rec=()=>{try{return JSON.parse(localStorage.getItem(RK())||"null")}catch(e){return null}};
function showBest(){const r=rec();$("fbest").textContent=r&&r.s?r.s+"/"+r.n+(r.t?" · "+fmt(r.t):""):"–"}
function mlist(){const box=$("flist");box.innerHTML="";const L=order.map(n=>rows[n]);if(over)rows.forEach(r=>{if(!found.has(r.n))L.push(r)});L.sort((a,b)=>b.alt-a.alt);
  L.forEach(r=>{const x=r.info||[],o=en?3:0,c=document.createElement("article");c.className="mcard"+(found.has(r.n)?"":" miss");c.style.borderColor=col(r.reg);
   c.innerHTML="<h3>"+r.name+" <small>"+r.alt.toLocaleString((document.documentElement.lang.slice(0,2)==="es"?"es-ES":en?"en-US":"pt-BR"))+" m</small></h3><p class=\"mp\">"+(x[o]||"")+"</p><p><b>"+(en?"First ascent":"Primeira subida")+":</b> "+(x[o+1]||"")+"</p><p>"+(x[o+2]||"")+"</p>";box.appendChild(c)})}
function list(){const pool=POOL();if(isM)return mlist();if(AZ)return azlist();if(RT)return rtlist();if(isF)return;const box=$("flist");box.innerHTML="";REG[i].forEach((nm,ri)=>{const all=pool.filter(r=>r.reg===ri);if(!all.length)return;
  const f=order.filter(n=>rows[n].reg===ri);if(!over&&!f.length)return;const h=document.createElement("h3");h.textContent=nm+" ";if(over){const c=document.createElement("small");c.textContent=f.length+"/"+all.length;h.appendChild(c)}box.appendChild(h);
  const ul=document.createElement("ul");f.forEach(n=>{const li=document.createElement("li");li.textContent=rows[n].name;li.style.borderColor=col(ri);ul.appendChild(li)});
  if(over)all.filter(r=>!found.has(r.n)).forEach(r=>{const li=document.createElement("li");li.className="miss";li.textContent=r.name;ul.appendChild(li)});box.appendChild(ul)})}
// cor por linha (META.cbn) quando cada item é uma região grande (ex.: línguas da China)
// jogos de clicar: acerto verde, erro vermelho (pedido do usuário); os de digitar usam a cor da região
const okc=r=>CK&&!SS&&!SD?"#2f9e44":rc(r);
const rc=r=>M&&M.cbn?["#d1495b","#edae49","#3a86ff","#2a9d8f","#8f5bd6","#e07a5f","#66a182","#e9c46a","#30638e","#c86bb0","#a3b84a","#b5651d","#5fa8d3","#6d597a","#43aa8b","#f28482"][r.n%16]:col(r.reg);
function mark(n,bad){const r=rows[n],e=els[n];e.classList.remove(bad?"hit":"miss");if(isF){e.classList.add(bad?"miss":"hit");e.querySelector(".fcap").textContent=r.name;if(CK)e.setAttribute("aria-label",r.name);return}if(isC){e.removeAttribute("hidden");e.style.fill=bad?"var(--bad)":okc(r)}else e.style.fill=bad?"var(--bad)":okc(r);e.classList.add(bad?"miss":"hit");if(!isC&&!isM&&e.parentNode&&e.tagName==="path")e.parentNode.appendChild(e);const m=markEl(n);if(m){m.style.fill=bad?"var(--bad)":okc(r);if(m.tagName==="ellipse")m.style.stroke=m.style.fill;m.classList.add("on")}if(isM&&!e.lab){["snow","shade"].forEach(g=>{const o=document.createElementNS(NS,"path");o.setAttribute("d",r.d);o.setAttribute("fill","url(#"+g+")");o.setAttribute("pointer-events","none");svg.appendChild(o);(e.ov=e.ov||[]).push(o)});const t=document.createElementNS(NS,"text");t.setAttribute("class","mlab");t.setAttribute("x",r.xy[0]);t.setAttribute("y",r.xy[1]);t.setAttribute("text-anchor","middle");t.innerHTML='<tspan x="'+r.xy[0]+'">'+r.name+'</tspan><tspan x="'+r.xy[0]+'" dy="19">'+r.alt.toLocaleString((document.documentElement.lang.slice(0,2)==="es"?"es-ES":en?"en-US":"pt-BR"))+" m</tspan>";svg.appendChild(t);e.lab=t}}
function prog(x){$("fpg").style.width=Math.min(100,x*100).toFixed(1)+"%"}
function left(){return Math.max(0,LIM-Math.floor((Date.now()-t0)/1000))}
function tick(){const l=left();$("ftime").textContent=fmt(l);$("ftime").classList.toggle("low",l<=30);if(l<=0)finish(true)}
let booted=false;function reset(){if(M&&M.rand&&booted){location.reload();return}const first=!booted;booted=true;clearInterval(tm);found=new Set();typed=new Set();order=[];t0=0;over=false;els.forEach((e,n)=>{e.classList.remove("hit","miss","nbr","rta","rtb");if(isF){e.querySelector(".fcap").textContent="";if(CK)e.setAttribute("aria-label",i?"Flag":"Bandeira");return}e.style.fill="";if(isC&&!CK)e.setAttribute("hidden","");const m=markEl(n);if(m){m.style.fill="";m.style.stroke="";m.classList.remove("on")}if(e.lab){e.lab.remove();e.lab=null;(e.ov||[]).forEach(o=>o.remove());e.ov=null}});
  sdw=null;sdk=false;used=new Map();rdone=0;rlog=[];busy=false;if(RT)$("fskip").hidden=false;$("fn").textContent=0;$("ftime").textContent=fmt(LIM);$("ftime").classList.remove("low");$("fend").hidden=true;$("fin").value="";$("fin").disabled=false;$("fgive").hidden=false;$("fagain").hidden=true;$("fmodes").classList.remove("lock");$("fdone").hidden=true;$("fbar").classList.remove("over");if(CK){$("fpr").hidden=$("flb").hidden=false}else $("fin").hidden=false;prog(0);showBest();if(RT){rtPick();rtShow()}if(SS&&M.home!=null&&els[M.home])els[M.home].classList.add("rta");list();if(CK){Q=POOL().map(r=>r.n).sort(()=>Math.random()-.5);qi=0;ask()}else if(!PHONE||!first)$("fin").focus({preventScroll:true})/* no celular o teclado só abre quando a pessoa toca no campo */}
function add(n){if(over)return;if(SS&&!TG.has(n)){mark(n,true);sdw=rows[n].name;finish();return}if(RT)return rtAdd(n);if(AZ){const L=LT(rows[n]);if(used.has(L)){nope();return}used.set(L,n)}if(NB){if(typed.has(n))return;typed.add(n);if(els[n])els[n].classList.remove("nbr");addAll([n].concat(NB[n]||[]),n);return}if(found.has(n))return;addAll([n])}
// pinta vários de uma vez (2 letras, vizinhos); src = o que foi digitado (os outros ficam mais claros)
function addAll(ns,src){if(over)return;if(!t0){t0=Date.now();tm=setInterval(tick,250);tick()}lock();
  ns.forEach(n=>{if(found.has(n))return;found.add(n);order.push(n);mark(n,false);if(NB&&n!==src)els[n].classList.add("nbr")});
  $("fn").textContent=found.size;$("fin").value="";if(!CK){blip("yes");prog(found.size/TOT);if(PHONE&&!isF&&ns.length===1)see(ns[0])}list();if(found.size===TOT)finish()}
const open=r=>RT?(r.n!==rA&&r.n!==rB&&!rset.has(r.n)):NB?!typed.has(r.n):!found.has(r.n)&&!(SS&&r.n===M.home);
const nope=()=>{const fi=$("fin");fi.classList.remove("nope");void fi.offsetWidth;fi.classList.add("nope");fi.select()};
function finish(up){if(over)return;over=true;clearInterval(tm);if(CK&&(found.size===TOT||qi>=Q.length))prog(1);const sec=t0?Math.min(LIM,Math.round((Date.now()-t0)/1000)):0,n=RT?rdone:found.size,tot=TOT;
  if(RT){if(rA>=0&&!rlog.some(x=>x[0]===rA&&x[1]===rB))rtMiss()}else if(!AZ)POOL().forEach(r=>{if(!found.has(r.n))mark(r.n,true)});if(RT)$("fskip").hidden=true;$("ftime").textContent=fmt(Math.max(0,LIM-sec));$("fin").disabled=true;$("fgive").hidden=true;$("fagain").hidden=false;list();
  // o placar vira o resultado, para não precisar procurar lá embaixo
  $("fbar").classList.add("over");$("fin").hidden=true;$("fin").blur();if(CK)$("fpr").hidden=$("flb").hidden=true;{const d=$("fdone");d.textContent=(sdk?s("sdk"):sdw!=null?s("sdx").replace("%",sdw):n===tot?s("done"):up===true?s("up"):s("over"))+" "+n+"/"+tot;d.hidden=false}
  const old=rec(),isRec=n>0&&(!old||n>old.s||(n===old.s&&(!old.t||sec<old.t)));if(isRec){try{localStorage.setItem(RK(),JSON.stringify({s:n,t:sec,n:tot}))}catch(e){}}
  if(typeof touch==="function")try{touch()}catch(e){}
  let nb=[];if(!blank&&window.MVBADGES&&typeof ST!=="undefined")nb=MVBADGES.onGame({preset:"fill-"+GID,score:n,total:tot,sec:sec,timed:true,days:ST.days});
  const e=$("fend");e.innerHTML="";const h=document.createElement("h2");h.textContent=(sdk?s("sdk"):sdw!=null?s("sdx").replace("%",sdw):n===tot?s("done"):up===true?s("up"):s("over"))+" "+n+"/"+tot+" · "+fmt(sec);e.appendChild(h);
  if(isRec){const p=document.createElement("p");p.textContent=s("rec");e.appendChild(p)}
  if(nb.length){const p=document.createElement("p");p.className="bdg";p.textContent="🏅 "+s("badge")+MVBADGES.text(nb);e.appendChild(p)}
  if(window.MVXP&&t0){const p=document.createElement("p");p.className="xpline";p.textContent=MVXP.line(MVXP.play("fill-"+GID,n,tot));e.appendChild(p)}
  if(window.MVEND&&t0)MVEND.end(e,GID+(blank?"-v":""),n,tot,sec,T[GID][i],RT?rlog.map(x=>[rows[x[0]].cc+"-"+rows[x[1]].cc,rows[x[0]].pt+" → "+rows[x[1]].pt,rows[x[0]].en+" → "+rows[x[1]].en,x[2]]):AZ?LETS.map(L=>{const r=rows[used.has(L)?used.get(L):rows.findIndex(q=>LT(q)===L)];return[L,L.toUpperCase()+" · "+r.pt,L.toUpperCase()+" · "+r.en,used.has(L)?1:0]}):POOL().map(r=>[String(r.cc||r.keys[0]),r.pt,r.en,found.has(r.n)?1:0]));e.hidden=false;showBest()}

// ----- A a Z
function azlist(){const box=$("flist");box.innerHTML="";const ul=document.createElement("ul");ul.className="azl";LETS.forEach(L=>{const li=document.createElement("li");const n=used.has(L)?used.get(L):(over?rows.findIndex(q=>LT(q)===L):-1);li.innerHTML="<b>"+L.toUpperCase()+"</b> ";if(n>=0)li.appendChild(document.createTextNode(rows[n].name));if(!used.has(L))li.className=over?"miss":"todo";else li.style.borderColor=col(rows[n].reg);ul.appendChild(li)});box.appendChild(ul)}
// ----- De um país ao outro
function bfs(s,ok){const d=new Array(rows.length).fill(-1);d[s]=0;const q=[s];while(q.length){const a=q.shift();(ADJ[a]||[]).forEach(b=>{if(d[b]<0&&(!ok||ok(b))){d[b]=d[a]+1;q.push(b)}})}return d}
function rpath(a,b,o){const ok=o?(x=>x===a||o(x)):null,d=bfs(b,ok);if(d[a]<0)return null;const p=[a];let c=a;while(c!==b){c=ADJ[c].find(x=>d[x]===d[c]-1&&(!ok||ok(x)));p.push(c)}return p}
function rtPick(){const by=k=>RT.filter(p=>p[2]===k).sort(()=>Math.random()-.5).slice(0,2);RQ=by(3).concat(by(4),by(5)).slice(0,NRT);ri=0}
function rtShow(){const p=RQ[ri];rA=p[0];rB=p[1];rset=new Set();DA=bfs(rA);DB=bfs(rB);busy=false;
  els.forEach(e=>{e.style.fill="";e.classList.remove("hit","miss","rta","rtb")});els[rA].classList.add("rta");els[rB].classList.add("rtb");[rA,rB].forEach(n=>els[n].parentNode.appendChild(els[n]));
  const nm=n=>"<b>"+rows[n].name+"</b>";$("fpr").innerHTML="<small>"+(en?"Route ":"Rota ")+(ri+1)+"/"+RQ.length+"</small> "+nm(rA)+" → "+nm(rB)+" <small>"+(en?"min. "+(DA[rB]-1)+" in between":"mín. "+(DA[rB]-1)+" no meio")+"</small>";
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;rows.forEach(r=>{if(DA[r.n]>=0&&DA[r.n]+DB[r.n]===DA[rB]&&r.xy){x0=Math.min(x0,r.xy[0]);x1=Math.max(x1,r.xy[0]);y0=Math.min(y0,r.xy[1]);y1=Math.max(y1,r.xy[1])}});if(x0<1e9)zoomBox(x0,y0,x1,y1);if(t0)$("fin").focus({preventScroll:true})}
function rtAdd(n){if(busy||n===rA||n===rB||rset.has(n))return;if(!t0){t0=Date.now();tm=setInterval(tick,250);tick()}rset.add(n);const on=DA[n]>=0&&DA[n]+DB[n]===DA[rB];els[n].style.fill=on?"hsl(140 45% 46%)":"hsl(24 85% 58%)";els[n].classList.add("hit");$("fin").value="";
  const ok=x=>x===rB||rset.has(x);if(rpath(rA,rB,ok)){busy=true;rdone++;$("fn").textContent=rdone;rlog.push([rA,rB,1,rpath(rA,rB,ok)]);list();setTimeout(rtNext,900)}}
function rtMiss(){const p=rpath(rA,rB)||[rA,rB];rlog.push([rA,rB,0,p]);p.slice(1,-1).forEach(n=>{if(!rset.has(n)){els[n].style.fill="url(#badp)";els[n].classList.add("miss")}});list()}
function rtNext(){if(over)return;ri++;if(ri>=RQ.length)finish();else{rtShow();list()}}
function rtlist(){const box=$("flist");box.innerHTML="";if(!rlog.length)return;const ul=document.createElement("ul");rlog.forEach(x=>{const li=document.createElement("li");li.textContent=x[3].map(n=>rows[n].name).join(" → ");if(!x[2])li.className="miss";else li.style.borderColor="hsl(140 45% 46%)";ul.appendChild(li)});box.appendChild(ul)}
function ask(){cur=rows[Q[qi]];const e=$("fpr"),l=cur.name.length;e.textContent=cur.name;e.className=l>30?"xl":l>19?"lg":"";e.classList.remove("in");void e.offsetWidth;e.classList.add("in");prog(qi/Q.length)}
function nextQ(){qi++;if(qi>=Q.length)finish();else ask()}
let lastG=0;function guess(n){if(over||!cur||Date.now()-lastG<180)return;/* bandeira já respondida não conta como erro */if(isF&&n>=0&&/ (hit|miss)/.test(els[n].className))return;lastG=Date.now();if(!t0){t0=Date.now();tm=setInterval(tick,250);tick()}lock();
 if(n===cur.n){blip("yes");add(n);if(!over)nextQ()}else{blip("no");if(SD){mark(cur.n,true);if(n>=0&&n!==cur.n)mark(n,true);sdk=true;finish();return}
  // erro: o país clicado fica vermelho (até ser achado depois) e o pedido pisca para mostrar onde fica
  // bandeiras: a clicada só treme, SEM mostrar o nome (ele entregaria uma resposta futura); a pedida pisca e ganha o nome
  if(isF){const w=n>=0&&els[n];if(w){w.classList.add("wrong");setTimeout(()=>w.classList.remove("wrong"),650)}mark(cur.n,true);toast(cur.name,cur.cc)}
  else{if(n>=0&&!found.has(n))mark(n,true);toast("◉ "+cur.name);see(cur.n)}
  flash(cur.n);list();nextQ()}}
function flash(n){const e=els[n];if(!e)return;const hid=e.hasAttribute("hidden"),m=markEl(n);
 // país minúsculo (ilha): um anel amarelo piscando em volta, senão a piscada nem aparece
 if(!isF&&rows[n].xy&&e.getBoundingClientRect().width<14){const c=document.createElementNS(NS,"circle"),w=svg.viewBox.baseVal.width;c.setAttribute("cx",rows[n].xy[0]);c.setAttribute("cy",rows[n].xy[1]);c.setAttribute("r",(w*.025).toFixed(1));c.setAttribute("class","fpulse");svg.appendChild(c);setTimeout(()=>c.remove(),1900)}if(hid)e.removeAttribute("hidden");e.classList.add("fflash");if(m)m.classList.add("fflash");
 setTimeout(()=>{e.classList.remove("fflash");if(m)m.classList.remove("fflash");if(hid&&!found.has(n)&&!e.classList.contains("miss")&&!e.classList.contains("fdc"))e.setAttribute("hidden","")},1900)}
if(CK&&!isF){let dn=null;const tol=()=>{const v=svg.viewBox.baseVal;return v.width*(isC?.022:.016)};
 mapEl.addEventListener("pointerdown",e=>{dn=[e.clientX,e.clientY]});
 mapEl.addEventListener("pointerup",e=>{if(!dn||over||!cur||e.target.closest(".fzoom"))return;const d=Math.hypot(e.clientX-dn[0],e.clientY-dn[1]);dn=null;if(d>6)return;
  const m=svg.getScreenCTM();if(!m)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(m.inverse());
  const pick=()=>{for(const x of document.elementsFromPoint(e.clientX,e.clientY)){const i=els.indexOf(x);if(i>=0)return i;if(x.hx!=null)return x.hx}return -1};
  const near=cur.xy&&Math.hypot(q.x-cur.xy[0],q.y-cur.xy[1])<=tol();
  if(near){guess(cur.n);return}
  if(isC){guess(-1);return}
  const h=pick();if(h>=0)guess(h)})}
function check(){if(over||busy)return;const v=key($("fin").value);$("fin").classList.remove("nope");
  if(P2){const fi=$("fin");fi.classList.remove("nope");if(v.length<2)return;const m=rows.filter(r=>!found.has(r.n)&&key(r.name).startsWith(v.slice(0,2)));if(m.length)addAll(m.map(r=>r.n));else{fi.classList.add("nope");fi.select()}return}
  if(v.length<3&&v!=="uk"&&!(M&&M.short&&v.length===2))return;
  const vs=keyS($("fin").value),cand=rows.filter(r=>open(r)&&(r.keys.includes(v)||(vs.length>=4&&r.keys.includes(vs))));if(!cand.length)return;const px=r=>{const x=r.keys.indexOf(v);return x<0?99:x};cand.sort((a,b)=>px(a)-px(b));
  const longer=rows.some(r=>open(r)&&!cand.includes(r)&&r.keys.some(k=>k.length>v.length&&k.startsWith(v)));
  if(!longer){add(cand[0].n);return}
  clearTimeout(pend);pend=setTimeout(()=>{if(key($("fin").value)===v)add(cand[0].n)},SS?1600:900)}
$("fin").addEventListener("input",()=>{if(!t0&&$("fin").value&&!over){t0=Date.now();tm=setInterval(tick,250);tick()}check()});
let idle;const tryFuzzy=()=>{if(over||P2)return false;const v=key($("fin").value);if(v.length<5)return false;const f=fuzzy(v,rows.filter(r=>open(r)&&(!SS||TG.has(r.n))));if(f){add(f.n);return true}return false};
$("fin").addEventListener("keydown",e=>{if(e.key==="Enter"&&!P2){const v=key($("fin").value),c=rows.filter(r=>open(r)&&r.keys.includes(v));if(c.length)add(c[0].n);else tryFuzzy()}});
$("fin").addEventListener("input",()=>{clearTimeout(idle);idle=setTimeout(tryFuzzy,1600)});
$("fgive").onclick=()=>finish();if(RT)$("fskip").onclick=()=>{if(over||busy)return;if(!t0){t0=Date.now();tm=setInterval(tick,250);tick()}busy=true;rtMiss();setTimeout(rtNext,1400)};$("fagain").onclick=()=>reset();
function setMode(b){blank=b;try{localStorage.setItem("fmode:"+GID,b?"1":"0")}catch(e){}mapEl.classList.toggle("blank",b);$("fm0").setAttribute("aria-pressed",String(!b));$("fm1").setAttribute("aria-pressed",String(b));$("fhint").textContent=b?s("mh"):s("hint");reset()}
if(HASMODE){$("fmodes").hidden=false;$("fm0").onclick=()=>{if(blank&&!(t0&&!over))setMode(false)};$("fm1").onclick=()=>{if(!blank&&!(t0&&!over))setMode(true)};mapEl.classList.toggle("blank",blank);$("fm0").setAttribute("aria-pressed",String(!blank));$("fm1").setAttribute("aria-pressed",String(blank));if(blank)$("fhint").textContent=s("mh")}
$("fmc").hidden=!HASCK;if(HASCK&&!CK&&!HASMODE){$("fmodes").hidden=false;$("fm1").hidden=true;$("fm0").setAttribute("aria-pressed","true")}if(HASCK&&isF)$("fm1").hidden=true;if(HASCK&&!CK)$("fmc").onclick=()=>{if(!(t0&&!over))location.href=UC};$("fmc").setAttribute("aria-pressed",String(!!CK));
if(CK&&HASCK){$("fmodes").hidden=false;const go=b=>()=>{if(t0&&!over)return;try{localStorage.setItem("fmode:"+TID,b)}catch(e){}location.href=UT};$("fm0").onclick=go("0");$("fm1").onclick=go("1");$("fm0").setAttribute("aria-pressed","false");$("fm1").setAttribute("aria-pressed","false")}
reset();
})();
