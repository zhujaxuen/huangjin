// Comum às páginas dinâmicas (home, jogos, quiz): rótulos, rotas, barra lateral, tema e "Crie seu Quiz".
// Os jogos em si ficam em src/client/fill.js e shapeq.js; o motor antigo de perguntas foi removido em dez/2026.
const $=id=>document.getElementById(id);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const lang=/^(en|es)/.test(document.documentElement.lang)?"en":"pt",KIND=document.body.dataset.kind||"shape",VIEW=document.body.dataset.v;
const TX={newb:["Novo selo: ","New badge: "],brand:["Meridiano","Meridian"],tag:["Jogos de mapas para jogar a qualquer hora.","Map games you can play anytime."],pick:["Escolha um jogo","Pick a game"]};
const t=k=>TX[k][lang==="en"?1:0];
function apply(){
  if(document.documentElement.lang!=="es")document.documentElement.lang=lang==="en"?"en":"pt-BR";
  $("hh").textContent=t("pick");$("hp").textContent=t("tag");
  document.querySelectorAll("#lang button").forEach(b=>b.classList.toggle("on",b.dataset.l===document.documentElement.lang.slice(0,2)));
  qapply();sideApply();
}
function route(){
  const s=VIEW==="shape",z=VIEW==="quiz";
  $("home").hidden=s||z;$("sh").hidden=!s;$("qz").hidden=!z;
  $("nHome").classList.toggle("on",!z);$("nQuiz").classList.toggle("on",z);
  if(z){qshow("qhub");const m=location.search.match(/[?&]play=([^&]+)/),f=m&&[...KZ,...QS].find(x=>x.id===decodeURIComponent(m[1]));if(f)qplay(f)}
}
document.querySelectorAll("#lang button").forEach(b=>b.onclick=()=>{const l=document.querySelector('link[hreflang="'+b.dataset.l+'"]');if(l)location.href=l.href});
const Q={name:["Crie seu Quiz","Make a Quiz"],desc:["Crie um quiz para outras pessoas jogarem. Nós revisamos antes de publicar.","Create a quiz for others to play. We review it before publishing."],
sub:["Monte o seu próprio quiz, teste aqui e envie para o site.","Build your own quiz, test it here and send it to the site."],
qs:["perguntas","questions"],play:["Jogar","Play"],h2a:["Quizzes do site","Site quizzes"],h2b:["Crie o seu","Create yours"],how:["1) Monte as perguntas (múltipla escolha ou resposta digitada). 2) Teste aqui mesmo. 3) Envie para avaliação: se estiver bom, entra no site para todo mundo jogar. Rascunhos ficam só neste navegador.","1) Write questions (multiple choice or typed answer). 2) Test it here. 3) Send it for review: if it’s good, it goes on the site for everyone. Drafts stay in this browser only."],send:["Enviar para avaliação","Send for review"],sent:["Enviado ✔","Sent ✔"],nosend:["O envio ainda não está ativo neste site.","Submitting isn’t enabled on this site yet."],sending:["Enviando…","Sending…"],senderr:["Não deu para enviar. Tente de novo.","Couldn’t send. Try again."],sentok:["Enviado! Vamos avaliar.","Sent! We’ll review it."],typed:["Resposta digitada","Typed answer"],mc:["Múltipla escolha","Multiple choice"],aph:["Respostas aceitas (separe por ;)","Accepted answers (separate with ;)"],tph2:["Digite a resposta","Type the answer"],chk:["Responder","Answer"],edit:["Editar","Edit"],del:["Excluir","Delete"],
new:["+ Criar quiz","+ Create quiz"],
hub:["← Jogos","← Games"],quit:["← Quizzes","← Quizzes"],eh:["Novo quiz","New quiz"],tph:["Título do quiz","Quiz title"],qph:["Pergunta","Question"],oph:["Opção","Option"],
corr:["Resposta correta","Correct answer"],rm:["Remover pergunta","Remove question"],add:["+ Pergunta","+ Question"],save:["Salvar","Save"],cancel:["Cancelar","Cancel"],
inv:["Preencha o título e as perguntas. Múltipla escolha: ao menos 2 opções e a correta marcada. Digitada: ao menos 1 resposta.","Fill in the title and questions. Multiple choice: at least 2 options and the correct one marked. Typed: at least 1 answer."],
next:["Próxima","Next"],fin:["Ver resultado","See result"],again:["Jogar de novo","Play again"],back:["Voltar aos quizzes","Back to quizzes"],
v:["Mandou bem!","Nailed it!","Nada mal.","Not bad.","Dá pra melhorar.","Room to improve."]};
const q=k=>Q[k][lang==="en"?1:0];
const sample=()=>({id:"s",t:lang==="en"?"World capitals":"Capitais do mundo",q:[
{p:lang==="en"?"Capital of Brazil?":"Capital do Brasil?",o:["Rio de Janeiro","São Paulo","Brasília","Salvador"],c:2},
{p:lang==="en"?"Capital of Canada?":"Capital do Canadá?",o:["Toronto","Ottawa","Montreal","Vancouver"],c:1},
{p:lang==="en"?"Capital of Australia?":"Capital da Austrália?",o:["Sydney","Melbourne","Canberra","Perth"],c:2}]});
let QS=[];try{QS=JSON.parse(localStorage.getItem("quizzes")||"[]")}catch(e){}
const kloc=x=>Array.isArray(x)?x[lang==="en"?1:0]:x;
const KZ=typeof KQ==="undefined"?[]:MVSH.QUIZ.filter(m=>KQ[m.id]).map(m=>({id:"k:"+m.id,k:1,t:m.t[lang==="en"?1:0],q:KQ[m.id].map(x=>({p:kloc(x.p),o:x.o.map(kloc),c:x.c,i:x.i,oi:x.oi}))}));
const qsave=()=>{try{localStorage.setItem("quizzes",JSON.stringify(QS))}catch(e){}side()};
function btn(par,label,fn,cls){const b=document.createElement("button");b.className="sm "+(cls||"");b.textContent=label;b.onclick=fn;par.appendChild(b);return b}
function qshow(n){["qhub","qedit","qplay","qend"].forEach(x=>$(x).hidden=x!==n);$("lang").hidden=n!=="qhub";if(n==="qhub"){hub();const a=document.querySelector("article.seo");if(a)a.hidden=false}if(n!=="qend")document.title="❓ "+q("name")+" | "+t("brand")}
function item(z,box,mine){
  const d=document.createElement("div");d.className="qitem";
  const l=document.createElement("div"),h=document.createElement("h3"),p=document.createElement("p"),a=document.createElement("div");a.className="acts";
  h.textContent=z.t;p.textContent=z.q.length+" "+q("qs")+(z.sent?" · "+q("sent"):"");l.append(h,p);d.append(l,a);
  btn(a,q("play"),()=>qplay(z),"pri");
  if(mine){
    if(!z.sent)btn(a,q("edit"),()=>qedit(z));
    if(!z.sent)btn(a,q("send"),()=>qsend(z));
    btn(a,q("del"),()=>{QS=QS.filter(x=>x!==z);qsave();hub()});
  }
  box.appendChild(d);
}
function hub(){
  $("qmine").innerHTML="";
  QS.forEach(z=>item(z,$("qmine"),true));
}
async function qsend(z){
  const u=(window.SITE&&SITE.quizSubmit&&SITE.quizSubmit.url)||"";
  if(!u){$("qmsg").textContent=q("nosend");return}
  $("qmsg").textContent=q("sending");
  try{
    const r=await fetch(u,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({title:z.t,lang:lang,questions:z.q})});
    if(!r.ok)throw 1;
    z.sent=1;qsave();hub();$("qmsg").textContent=q("sentok");
  }catch(e){$("qmsg").textContent=q("senderr")}
}
let ed=null;
const blank=()=>({p:"",o:["","","",""],c:0,ty:"mc",a:""});
function qedit(z){
  ed=z?{id:z.id,t:z.t,q:z.q.map(x=>x.a?{p:x.p,o:["","","",""],c:0,ty:"tx",a:x.a.join("; ")}:{p:x.p,o:[...x.o,"","","",""].slice(0,4),c:x.c,ty:"mc",a:""})}:{id:"u"+Date.now(),t:"",q:[blank()],isNew:true};
  qshow("qedit");$("emsg").textContent="";$("etitle").value=ed.t;drawEd();
}
function drawEd(){
  const box=$("eqs");box.innerHTML="";
  ed.q.forEach((x,i)=>{
    const c=document.createElement("div");c.className="qcard";
    const sel=document.createElement("select");[["mc",q("mc")],["tx",q("typed")]].forEach(a=>{const o=document.createElement("option");o.value=a[0];o.textContent=a[1];sel.appendChild(o)});
    sel.value=x.ty;sel.onchange=()=>{x.ty=sel.value;drawEd()};c.appendChild(sel);
    const p=document.createElement("input");p.placeholder=q("qph")+" "+(i+1);p.value=x.p;p.maxLength=300;p.oninput=()=>{x.p=p.value};c.appendChild(p);
    if(x.ty==="tx"){
      const inp=document.createElement("input");inp.placeholder=q("aph");inp.value=x.a;inp.maxLength=200;inp.oninput=()=>{x.a=inp.value};c.appendChild(inp);
    }else x.o.forEach((o,j)=>{
      const r=document.createElement("div");r.className="qrow";
      const rad=document.createElement("input");rad.type="radio";rad.name="c"+i;rad.checked=x.c===j;rad.title=q("corr");rad.setAttribute("aria-label",q("corr"));rad.onchange=()=>{x.c=j};
      const inp=document.createElement("input");inp.placeholder=q("oph")+" "+(j+1);inp.value=o;inp.maxLength=120;inp.oninput=()=>{x.o[j]=inp.value};
      r.append(rad,inp);c.appendChild(r);
    });
    if(ed.q.length>1)btn(c,q("rm"),()=>{ed.q.splice(i,1);drawEd()});
    box.appendChild(c);
  });
}
function esave(){
  const title=ed.t.trim();let bad=!title;const out=[];
  ed.q.forEach(x=>{
    if(!x.p.trim()){bad=true;return}
    if(x.ty==="tx"){const a=x.a.split(";").map(v=>v.trim()).filter(Boolean);if(!a.length){bad=true;return}out.push({p:x.p.trim(),a:a});return}
    const keep=x.o.map((o,j)=>[o.trim(),j]).filter(a=>a[0]),c=keep.findIndex(a=>a[1]===x.c);
    if(keep.length<2||c<0){bad=true;return}
    out.push({p:x.p.trim(),o:keep.map(a=>a[0]),c});
  });
  if(bad){$("emsg").textContent=q("inv");return}
  const z={id:ed.id,t:title,q:out};
  const k=QS.findIndex(x=>x.id===z.id);if(k>=0)QS[k]=z;else QS.push(z);
  qsave();qshow("qhub");
}
let pz=null;
function qplay(z){
  pz={z:z,t0:Date.now(),i:0,s:0,k:false,q:z.q.map(x=>x.a?{p:x.p,a:x.a}:{p:x.p,i:x.i,oi:x.oi,o:shuffle(x.o.map((s,j)=>[s,j===x.c,x.oi&&x.oi[j]]))})};
  pz.lim=15*pz.q.length;clearInterval(pz.tm);pz.tm=setInterval(qtick,250);
  qshow("qplay");{const a=document.querySelector("article.seo");if(a)a.hidden=!!z.k;if(z.k&&z.t)document.title=(window.ESTR&&ESTR(z.t)||z.t)+" | Meridiano"}qq();qtick();
}
function qtick(){if(!pz||pz.done)return;if($("qplay").hidden){clearInterval(pz.tm);return}const l=Math.max(0,pz.lim-Math.floor((Date.now()-pz.t0)/1000));
  $("qprog").textContent=(pz.i+1)+"/"+pz.q.length+" · ⏱ "+Math.floor(l/60)+":"+String(l%60).padStart(2,"0");if(l<=0)qfinish()}
// imagens dos quizzes (src/quiz): desenho .svg ou foto .jpg; a foto leva crédito (data/quiz-fotos.json) e o link do original só depois da resposta, porque o nome do arquivo entrega o lugar
const qsrc=n=>"/quiz-img/"+n+(n.includes(".")?"":".svg");
function qcred(n,done){const p=$("qcr"),f=n&&typeof KQF!=="undefined"&&KQF[n];p.hidden=!f;p.textContent="";if(!f)return;
  const L=document.documentElement.lang.slice(0,2),w=(a,b,c)=>L==="es"?c:L==="en"?b:a,ln=(h,x)=>{const a=document.createElement("a");a.href=h;a.target="_blank";a.rel="noopener";a.textContent=x;return a},m=f[1].match(/^CC (BY[-A-Z]*) ([\d.]+)$/);
  p.append(w("Foto","Photo","Foto")+": "+f[0]+", ",f[1]==="PD"?w("domínio público","public domain","dominio público"):ln(m?"https://creativecommons.org/licenses/"+m[1].toLowerCase()+"/"+m[2]+"/":"https://creativecommons.org/publicdomain/zero/1.0/",f[1]),w(" (recortada)"," (cropped)"," (recortada)"));
  if(done)p.append(" · ",ln("https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(f[2].replace(/ /g,"_")),"Wikimedia Commons"))}
function qq(){
  const x=pz.q[pz.i];pz.k=false;
  $("qpt").textContent=pz.z.t;$("qprog").textContent=(pz.i+1)+"/"+pz.q.length;$("qpq").textContent=x.p;$("qnext").hidden=true;
  $("qch").innerHTML="";$("qch").classList.toggle("pics",!!x.oi);
  {const im=$("qimg");im.hidden=!x.i;if(x.i)im.src=qsrc(x.i);else im.removeAttribute("src");qcred(x.i)}
  {const y=pz.q[pz.i+1];if(y)[].concat(y.i||[],y.oi||[]).forEach(n=>{new Image().src=qsrc(n)})}
  if(x.a){
    const inp=document.createElement("input");inp.placeholder=q("tph2");inp.autocomplete="off";inp.maxLength=120;
    const go=document.createElement("button");go.textContent=q("chk");
    const nz=v=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
    const fin=()=>{if(pz.k)return;pz.k=true;inp.disabled=go.disabled=true;
      const ok=x.a.some(a=>nz(a)===nz(inp.value));
      if(ok){pz.s++;inp.classList.add("ok")}else{inp.classList.add("bad");const m=document.createElement("p");m.className="tag";m.textContent="✔ "+x.a[0];$("qch").appendChild(m)}
      $("qnext").textContent=pz.i===pz.q.length-1?q("fin"):q("next");$("qnext").hidden=false;$("qnext").focus()};
    go.onclick=fin;inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();fin()}};
    $("qch").append(inp,go);inp.focus();return;
  }
  x.o.forEach(o=>{const b=document.createElement("button");b.textContent=o[0];if(o[2]){const m=document.createElement("img");m.src=qsrc(o[2]);m.alt="";m.width=320;m.height=200;b.prepend(m)}b.onclick=()=>{
    if(pz.k)return;pz.k=true;
    document.querySelectorAll("#qch button").forEach((e,n)=>{e.disabled=true;if(x.o[n][1])e.classList.add("ok")});
    if(o[1])pz.s++;else b.classList.add("bad");qcred(x.i,true);
    $("qnext").textContent=pz.i===pz.q.length-1?q("fin"):q("next");$("qnext").hidden=false;$("qnext").focus();
  };$("qch").appendChild(b)});
}
function qfinish(){
  if(pz.done)return;pz.done=true;clearInterval(pz.tm);
  qshow("qend");$("lang").hidden=true;
  const n=pz.q.length,r=pz.s/n;
  $("qsc").textContent=pz.s+"/"+n;
  {const e=lang==="en"?1:0;$("qverd").textContent=window.MVEND&&MVEND.vd?MVEND.vd(pz.s,n):Q.v[(r>=.8?0:r>=.5?2:4)+e]}
  $("qcp").textContent="";touch();
  {const c=$("qcm");c.innerHTML="";if(window.MVEND&&MVEND.share){const sec=Math.round((Date.now()-pz.t0)/1000),u=pz.z.k?location.pathname+"?play="+encodeURIComponent(pz.z.id):location.pathname,nm=document.title.replace(/^[^\p{L}\p{N}]+/u,"").split(" | ")[0];c.appendChild(MVEND.share(()=>MVEND.stext(pz.s,n,sec,document.title.replace(/^[^\p{L}\p{N}]+/u,"").split(" | ")[0],$("qverd").textContent.split(" · ")[0].split(" 🏅")[0],location.origin+u)));if(pz.z.k)MVEND.recent(u,nm,pz.s,n)}if(pz.z.k&&window.MVEND&&MVEND.cm)c.appendChild(MVEND.cm("quiz "+pz.z.id.slice(2)))}
  if(pz.z.k){const id=pz.z.id.slice(2),sec=Math.min(pz.lim,Math.round((Date.now()-pz.t0)/1000)),key="kq:"+id;let o={s:0,t:0};try{o=JSON.parse(localStorage.getItem(key)||"null")||o}catch(e){}
    if(pz.s>0&&(pz.s>o.s||(pz.s===o.s&&(!o.t||sec<o.t))))try{localStorage.setItem(key,JSON.stringify({s:pz.s,t:sec,n:n}))}catch(e){}
    if(window.MVBADGES){const nb=MVBADGES.onGame({preset:"kq-"+id,score:pz.s,total:n,sec:sec,days:ST.days});if(nb.length)$("qverd").textContent+=" 🏅 "+t("newb")+MVBADGES.text(nb)}if(window.MVXP)$("qverd").textContent+=" · "+MVXP.line(MVXP.play("kq-"+id,pz.s,n))}
}
function qapply(){
  $("qh1").textContent=q("name");$("qsub").textContent=q("sub");$("qhome").textContent=q("hub");$("qnew").textContent=q("new");
  $("qh2b").textContent=q("h2b");$("qhow").textContent=q("how");
  $("eh1").textContent=q("eh");$("etitle").placeholder=q("tph");$("eadd").textContent=q("add");$("esave").textContent=q("save");$("ecancel").textContent=q("cancel");
  $("qquit").textContent=q("quit");$("qagain").textContent=q("again");$("qback").textContent=q("back");
  if(!$("qhub").hidden)hub();
}
$("qhome").onclick=()=>{location.href=U.home};
$("qnew").onclick=()=>qedit(null);
$("etitle").oninput=()=>{ed.t=$("etitle").value};
$("eadd").onclick=()=>{ed.q.push(blank());drawEd()};
$("esave").onclick=esave;$("ecancel").onclick=()=>qshow("qhub");
$("qquit").onclick=()=>qshow("qhub");$("qback").onclick=()=>qshow("qhub");
$("qnext").onclick=()=>{if(pz.i===pz.q.length-1)qfinish();else{pz.i++;qq()}};
$("qagain").onclick=()=>qplay(pz.z);
const S={s1:["Jogar","Play"],s2:["Criar","Create"],s3:["Meus quizzes","My quizzes"],s4:["Seus números","Your numbers"],home:["Jogos","Games"],rec:["Seus recordes","Your records"],
days:["Dias seguidos","Day streak"],played:["Partidas","Games played"],made:["Quizzes criados","Quizzes made"],
none:["Nenhum ainda","None yet"],theme:["Tema: Clean","Theme: Clean"],foot:["Sem cadastro. Tudo fica no seu navegador.","No sign-up. Everything stays in your browser."]};
const sx=k=>S[k][lang==="en"?1:0];
const day=()=>new Date().toLocaleDateString("sv");
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
let ST={last:"",days:0,played:0};
try{ST=Object.assign(ST,JSON.parse(localStorage.getItem("stats")||"{}"))}catch(e){}
const closeNav=()=>document.body.classList.remove("open");
// Conta uma partida e a sequência de dias (chamado no fim de cada jogo e quiz).
function touch(){const d=day(),y=new Date(Date.now()-864e5).toLocaleDateString("sv");if(ST.last!==d){ST.days=ST.last===y?ST.days+1:1;ST.last=d}ST.played++;try{localStorage.setItem("stats",JSON.stringify(ST))}catch(e){}side()}
function side(){
  $("stats").innerHTML="";
  [[sx("days"),ST.days],[sx("played"),ST.played],[sx("made"),QS.length]].forEach(r=>{const d=document.createElement("div");d.className="stat";const a=document.createElement("span"),b=document.createElement("b");a.textContent=r[0];b.textContent=r[1];d.append(a,b);$("stats").appendChild(d)});
  recs();$("sq").innerHTML="";
  if(!QS.length){const p=document.createElement("p");p.className="tag";p.textContent=sx("none");$("sq").appendChild(p)}
  QS.slice(-4).reverse().forEach(z=>{const b=document.createElement("button");b.className="nav";b.textContent=z.t;b.onclick=()=>{location.href=U.quiz+"?play="+encodeURIComponent(z.id)};$("sq").appendChild(b)});
}
// Melhores recordes dos jogos de preencher (fill:<jogo>[:v]); nome e endereço vêm de "gn", gravado no fim de cada jogo (endx.js).
function recs(){
  let N={};try{N=JSON.parse(localStorage.getItem("gn")||"{}")}catch(e){}
  const r=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),m=k.match(/^fill:(.+?)(:v)?$/);if(!m)continue;const g=m[1]+(m[2]?"-v":"");if(!N[g])continue;let v;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}if(v&&v.s&&v.n)r.push([N[g],v])}}catch(e){}
  r.sort((a,b)=>b[1].s/b[1].n-a[1].s/a[1].n||b[1].n-a[1].n);
  const box=$("recs");box.innerHTML="";
  if(!r.length){const p=document.createElement("p");p.className="tag";p.textContent=sx("none");box.appendChild(p);return}
  r.slice(0,3).forEach(([g,v])=>{const d=document.createElement("a");d.className="stat";d.href=g.u;const a=document.createElement("span"),b=document.createElement("b");
    a.textContent=g.n;a.title=g.n;b.textContent=v.s+"/"+v.n+(v.t?" · "+fmt(v.t):"");d.append(a,b);box.appendChild(d)});
}
function sideApply(){
  $("brand").textContent=t("brand");$("mbrand").textContent=t("brand");
  $("s1").textContent=sx("s1");$("s2").textContent=sx("s2");$("s3").textContent=sx("s3");$("s4").textContent=sx("s4");$("s5").textContent=sx("rec");
  $("nHome").textContent=sx("home");$("nQuiz").textContent=q("name");
  if(typeof thl==="function")thl();$("sfoot").textContent=sx("foot");side();
}

$("burger").onclick=()=>document.body.classList.toggle("open");$("scrim").onclick=closeNav;
document.querySelectorAll("#side a").forEach(a=>a.addEventListener("click",closeNav));
const TH=["clean","pergaminho","cafe"],TN={pt:["Clean","Pergaminho","Café"],en:["Clean","Parchment","Coffee"],es:["Clean","Pergamino","Café"]},thl=()=>{const r=document.documentElement,l=(r.lang||"pt").slice(0,2),k=TN[l]||TN.en;$("theme").textContent=(l==="en"?"Theme: ":"Tema: ")+k[Math.max(0,TH.indexOf(r.dataset.theme))]};$("theme").onclick=()=>{const r=document.documentElement,n=TH[(TH.indexOf(r.dataset.theme)+1)%3];r.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}thl()};thl();
apply();route();
