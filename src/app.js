

const $=id=>document.getElementById(id);
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const lang=/^(en|es)/.test(document.documentElement.lang)?"en":"pt",KIND=document.body.dataset.kind||"shape",VIEW=document.body.dataset.v;
const TX={
newb:["Novo selo: ","New badge: "],gnameBP:["Estados do Brasil","Brazilian states"],gdescBP:["Digite o nome de cada estado e preencha o mapa. 26 estados e o Distrito Federal.","Type each state’s name and fill the map. 26 states and the Federal District."],gnameBC:["Capitais do Brasil","Brazilian capitals"],gnameMT:["Sete Cumes","Seven Summits"],gdescMT:["Digite os picos mais altos de cada continente e veja a paisagem se revelar.","Type the highest peak of every continent and watch the landscape appear."],gdescBC:["Digite as 27 capitais e veja os pontos surgirem no mapa.","Type all 27 capitals and watch the dots appear on the map."],poolBP:[" estados no sorteio. "," states in the pool. "],poolBC:[" capitais no sorteio. "," capitals in the pool. "],gnameP:["Províncias da China","Provinces of China"],gdescP:["Digite o nome de cada província e preencha o mapa. 33 divisões, de Xinjiang a Hong Kong.","Type each province’s name and fill the map. 33 divisions, from Xinjiang to Hong Kong."],gnameC:["Capitais da China","Capitals of China"],gdescC:["Digite as capitais das províncias e veja os pontos surgirem no mapa.","Type the provincial capitals and watch the dots appear on the map."],poolP:[" províncias no sorteio. "," provinces in the pool. "],poolC:[" cidades no sorteio. "," cities in the pool. "],tlim:["Tempo por pergunta: {s}s.","Time per question: {s}s."],tout:["Tempo esgotado.","Time’s up."],time:["Tempo: ","Time: "],
gnameF:["Bandeiras","Flags"],gdescF:["Digite o país de cada uma das 194 bandeiras.","Type the country of each of the 194 flags."],fname:["Bandeiras","Flags"],
brand:["Meridiano","Meridian"],tag:["Jogos de mapas para jogar a qualquer hora.","Map games you can play anytime."],pick:["Escolha um jogo","Pick a game"],
gname:["Países do mundo","Countries of the world"],gdesc:["Preencha o mapa-múndi: digite os 201 países e territórios.","Fill in the world map: type all 201 countries and territories."],
soon:["Em breve","Coming soon"],games:["← Jogos","← Games"],menu:["← Menu","← Menu"],best:["Recorde","Best"],play:["Jogar","Play"],
ph:["Nome do país","Country name"],ans:["Responder","Answer"],next:["Próxima","Next"],res:["Ver resultado","See result"],
streak:["Acertos seguidos: ","Streak: "],yes:["Isso! É ","Yes! It’s "],was:["Era ","It was "],last:["Não é esse. Mais uma tentativa neste país.","Not that one. One more try."],
pool:[" países no sorteio. "," countries in the pool. "],only:["Essa combinação tem só "+"{n}"+" rodadas.","This combination only has {n} rounds."],
again:["Jogar de novo","Play again"],copy:["Copiar resultado","Copy result"],chg:["Mudar desafio","Change challenge"],
ok:["Resultado copiado.","Result copied."],nok:["Não deu pra copiar. Tire um print.","Couldn’t copy. Take a screenshot."],
until:["acertos até errar. ","correct until the first miss. "],rec:["Novo recorde!","New record!"],recd:["Recorde: ","Best: "],row:[" acertos seguidos"," in a row"],
v:[["Zerou o mapa inteiro!","Cleared the whole map!"],["Craque do mapa.","Map master."],["Já tem tarimba.","Getting the hang of it."],["Esquentando. Tenta de novo.","Warming up. Try again."],
["Perfeito. Craque do mapa.","Flawless. Map master."],["Quase sem erro.","Almost no mistakes."],["Já dá pra chamar de experiente.","Solid player."],["Ainda aprendendo. Joga de novo.","Still learning. Play again."],["Hora de olhar mais o mapa-múndi.","Time to study the world map."]],
desc:[["Só os países mais conhecidos.","Only the best-known countries."],["Fácil + países grandes e médios.","Easy + large and mid-sized countries."],["Todos, incluindo ilhas e países pequenos.","Everything, including islands and small countries."]],
soonG:[["🏙️","Capitais","Capitals"]]};
const KS={flag:"F",cnp:"P",cnc:"C",brp:"BP",brc:"BC"},t=k=>((KS[KIND]&&TX[k+KS[KIND]])||TX[k])[lang==="en"?1:0];
const OPT={scope:[["Região","Region"],[[["Mundo","World"],-1],[["África","Africa"],0],[["América do Norte","North America"],1],[["América do Sul","South America"],2],[["Ásia","Asia"],3],[["Europa","Europe"],4],[["Oceania","Oceania"],5]]],
diff:[["Dificuldade","Difficulty"],[[["Fácil","Easy"],0],[["Médio","Medium"],1],[["Difícil","Hard"],2]]],
len:[["Modo","Mode"],[[["10 países","10 countries"],10],[["20 países","20 countries"],20],[["Até errar","Sudden death"],0]]],
mode:[["Resposta","Answer"],[[["4 opções","4 choices"],"c"],[["Digitar","Type it"],"t"]]]};
const L=a=>a[lang==="en"?1:0];
const sel={scope:-1,diff:3,len:10,mode:"c",timed:true};
OPT.diff[1].push([["Misto","Mixed"],3]);OPT.len[1].splice(2,0,[["Todos","All"],-1]);OPT.len[1][3][0]=["Morte súbita","Sudden death"];if(KIND==="cnp"){OPT.len[1][0][0]=["10 províncias","10 provinces"];OPT.len[1][1][0]=["20 províncias","20 provinces"]}if(KIND==="brp"){OPT.len[1][0][0]=["10 estados","10 states"];OPT.len[1][1][0]=["20 estados","20 states"]}if(KIND==="brc"){OPT.len[1][0][0]=["10 capitais","10 capitals"];OPT.len[1][1][0]=["20 capitais","20 capitals"]}if(KIND==="cnc"){OPT.len[1][0][0]=["10 cidades","10 cities"];OPT.len[1][1][0]=["20 cidades","20 cities"]}
OPT.timed=[["Tempo","Time"],[[["Com limite","Timed"],true],[["Sem limite","Untimed"],false]]];
TX.desc[0]=["Os países mais conhecidos.","The best-known countries."];TX.desc[1]=["Países grandes e médios, menos famosos.","Large and mid-sized, less famous."];TX.desc[2]=["Países pequenos, ilhas e os menos conhecidos.","Small countries, islands and the lesser-known."];TX.desc[3]=["Todos os níveis misturados.","All levels mixed."];
if(KIND==="brp"||KIND==="brc")OPT.scope=[["Região","Region"],[[["Todo o Brasil","All Brazil"],-1],[["Norte","North"],0],[["Nordeste","Northeast"],1],[["Centro-Oeste","Center-West"],2],[["Sudeste","Southeast"],3],[["Sul","South"],4]]];
if(KIND==="cnp"||KIND==="cnc")OPT.scope=[["Região","Region"],[[["Toda a China","All China"],-1],[["Norte","North"],0],[["Nordeste","Northeast"],1],[["Leste","East"],2],[["Centro-Sul","South-Central"],3],[["Sudoeste","Southwest"],4],[["Noroeste","Northwest"],5]]];
let st=null;
const nameOf=d=>lang==="en"?d[5]:d[0];
const nm=(k,v)=>L(OPT[k][1].find(o=>o[1]===v)[0]);
const cfgTxt=()=>PRE?L(PRE.n):daily?sx("daily")+" · "+day():review?sx("rev"):nm("scope",sel.scope)+" · "+nm("diff",sel.diff)+" · "+nm("len",sel.len);
const pool=()=>D.filter(d=>(sel.scope<0||d[2]===sel.scope)&&(sel.diff===3||d[3]===sel.diff));
const key=()=>daily?"daily:"+day():review?"rv:":KIND+":"+sel.scope+":"+sel.diff+":"+sel.len+":"+(sel.timed?"T":"N");
const getBest=()=>{try{const x=JSON.parse(localStorage.getItem(key())||"0");return x&&typeof x==="object"?x:{s:+x||0,t:0,n:0}}catch(e){return{s:0,t:0,n:0}}};
const inGame=()=>!$("game").hidden||!$("end").hidden;
function refresh(){
  document.querySelectorAll(".chips button").forEach(b=>b.classList.toggle("on",sel[b.dataset.k]===OPT[b.dataset.k][1][b.dataset.i][1]));
  const n=pool().length;
  $("info").textContent=n+t("pool")+L(TX.desc[sel.diff])+(sel.len&&n<sel.len?" "+t("only").replace("{n}",n):"");
  const b=getBest();$("best").textContent=b?(sel.len?b+"/"+Math.min(sel.len,n):b):"–";
}
function chips(){
  $("opts").innerHTML="";
  for(const k in OPT){
    const h=document.createElement("h2");h.textContent=L(OPT[k][0]);const g=document.createElement("div");g.className="chips";
    OPT[k][1].forEach((o,i)=>{const b=document.createElement("button");b.textContent=L(o[0]);b.dataset.k=k;b.dataset.i=i;b.onclick=()=>{sel[k]=o[1];refresh()};g.appendChild(b)});
    $("opts").append(h,g);
  }
}
function home(){
  const r=D[Math.floor(Math.random()*D.length)];
  $("cards").innerHTML=`<a class="card play" href="${U.shape}"><div class="th"><svg viewBox="0 0 1000 1000" aria-hidden="true"><path d="${r[4]}"/></svg></div><div><h3>${L(TX.gname)}</h3><p>${L(TX.gdesc)}</p></div></a><a class="card play" href="${U.flags}"><div class="th" style="display:grid;place-items:center"><img src="/flags/${["br","jp","fr","au","in","eg","ca","mx"][(Math.random()*8)|0]}.svg" alt="" style="width:78%;border:2px solid var(--line)"></div><div><h3>${L(TX.fname)}</h3><p>${L(TX.gdescF)}</p></div></a><a class="card play" href="${U.cnp}"><div class="th" style="display:grid;place-items:center"><img src="/flags/cn.svg" alt="" style="width:78%;border:2px solid var(--line)"></div><div><h3>${L(TX.gnameP)}</h3><p>${L(TX.gdescP)}</p></div></a><a class="card play" href="${U.cnc}"><div class="th" style="display:grid;place-items:center"><img src="/flags/cn.svg" alt="" style="width:78%;border:2px solid var(--line)"></div><div><h3>${L(TX.gnameC)}</h3><p>${L(TX.gdescC)}</p></div></a><a class="card play" href="${U.brp}"><div class="th" style="display:grid;place-items:center"><img src="/flags/br.svg" alt="" style="width:78%;border:2px solid var(--line)"></div><div><h3>${L(TX.gnameBP)}</h3><p>${L(TX.gdescBP)}</p></div></a><a class="card play" href="${U.brc}"><div class="th" style="display:grid;place-items:center"><img src="/flags/br.svg" alt="" style="width:78%;border:2px solid var(--line)"></div><div><h3>${L(TX.gnameBC)}</h3><p>${L(TX.gdescBC)}</p></div></a><a class="card play" href="${U.mt}"><div class="th" style="display:grid;place-items:center"><svg viewBox="0 0 120 80" aria-hidden="true" style="width:86%"><rect width="120" height="80" fill="#e6a98a"/><path d="M0 80L35 12L60 50L80 28L120 80Z" fill="#55626d"/></svg></div><div><h3>${L(TX.gnameMT)}</h3><p>${L(TX.gdescMT)}</p></div></a>`+(window.GXF||[]).map(g=>`<a class="card play" href="${g.u}"><div class="th" style="display:grid;place-items:center">${g.c?`<img src="/flags/${g.c}.svg" alt="" style="width:78%;border:2px solid var(--line)">`:`<svg viewBox="0 0 120 80" aria-hidden="true" style="width:86%"><rect width="120" height="80" fill="#2f3b2b"/><path d="M10 50l25-30 30 10 30-12 15 25-30 25-35-5z" fill="#4a5c45"/><circle cx="48" cy="38" r="5" fill="#e6a98a"/><circle cx="78" cy="30" r="5" fill="#e6a98a"/></svg>`}</div><div><h3>${g.n}</h3><p>${g.d} · ${g.m} min</p></div></a>`).join("")+`<a class="card play" href="${U.games}"><div><h3>${lang==="en"?"All games →":"Todos os jogos →"}</h3><p>${lang==="en"?"Flags, capitals, states and regions of many countries.":"Bandeiras, capitais, estados e regiões de vários países."}</p></div></a>`+
  TX.soonG.map(g=>`<div class="card soon"><b aria-hidden="true">${g[0]}</b><h3>${g[lang==="en"?2:1]}</h3><p>${t("soon")}</p></div>`).join("");
}
function apply(){
  if(document.documentElement.lang!=="es")document.documentElement.lang=lang==="en"?"en":"pt-BR";
  $("brand").textContent=t("brand");$("hh").textContent=t("pick");$("hp").textContent=t("tag");
  $("gname").textContent=t("gname");$("toHome").textContent=t("games");$("rl").textContent=t("best");$("play").textContent=t("play");
  $("back").textContent=t("menu");$("inp").placeholder=t("ph");$("inp").setAttribute("aria-label",t("ph"));$("go").textContent=t("ans");
  $("again").textContent=t("again");$("share").textContent=t("copy");$("menu2").textContent=t("chg");
  document.querySelectorAll("#lang button").forEach(b=>b.classList.toggle("on",b.dataset.l===document.documentElement.lang.slice(0,2)));
  chips();refresh();home();qapply();sideApply();
  if(document.documentElement.lang!=="es")document.title=t("brand")+" — "+($("sh").hidden?t("tag"):t("gname"));
}
function route(){
  const s=VIEW==="shape",z=VIEW==="quiz";
  $("home").hidden=s||z;$("sh").hidden=!s;$("qz").hidden=!z;
  $("nHome").classList.toggle("on",!z);$("nQuiz").classList.toggle("on",z);
  if(s){toMenu();if(/[?&]d=1/.test(location.search))startDaily();else if(/[?&]r=1/.test(location.search))startReview();else if(/[?&]q=/.test(location.search))startPreset(decodeURIComponent(location.search.match(/[?&]q=([^&]+)/)[1]))}
  else if(z){qshow("qhub");const m=location.search.match(/[?&]play=([^&]+)/),f=m&&[...KZ,...QS].find(x=>x.id===decodeURIComponent(m[1]));if(f)qplay(f)}
}
function toMenu(){clearInterval(tm);if(PRE){location.href=U.challenges;return}if(daily||review){Object.assign(sel,prevSel);daily=false;review=false}$("game").hidden=true;$("end").hidden=true;$("menu").hidden=false;$("lang").hidden=false;refresh();document.title=t("brand")+" — "+t("gname")}
function start(fixed){
  const p=fixed||shuffle(pool()),total=sel.len?Math.min(sel.len,p.length):p.length;
  st={order:p.slice(0,total),total:total,i:0,score:0,res:[],tries:0,locked:false,over:false};
  $("menu").hidden=true;$("end").hidden=true;$("game").hidden=false;$("lang").hidden=true;
  $("cfg").textContent=cfgTxt();
  round();
}
const cur=()=>st.order[st.i];
function dots(){
  $("dots").innerHTML=sel.len?Array.from({length:st.total},(_,j)=>`<span class="${j<st.res.length?(st.res[j]==="🟩"?"ok":"bad"):j===st.i?"cur":""}"></span>`).join(""):`<b>${t("streak")}${st.score}</b>`;
}
function round(){
  const c=cur();st.tries=0;st.locked=false;
  if(KIND==="flag"){$("flag").src="/flags/"+c[6]+".svg";$("flag").hidden=false;$("shape").parentNode.style.display="none"}else{$("shape").setAttribute("d",c[4]);$("shape").removeAttribute("class")}
  $("msg").textContent="";$("next").hidden=true;dots();
  $("choices").hidden=sel.mode!=="c";$("typed").hidden=sel.mode!=="t";
  if(sel.mode==="c"){
    let o=shuffle(D.filter(d=>d!==c&&d[2]===c[2]));if(o.length<3)o=shuffle(D.filter(d=>d!==c));
    $("choices").innerHTML="";
    shuffle([c,...o.slice(0,3)]).forEach(d=>{const b=document.createElement("button");b.textContent=nameOf(d);b.dataset.n=d[0];b.onclick=()=>pick(b);$("choices").appendChild(b)});
  }else{$("inp").value="";$("inp").focus()}
}
function done(ok){
  const c=cur();st.locked=true;st.res.push(ok?"🟩":"🟥");miss(c[6],ok);
  if(ok)st.score++;
  const last=st.i===st.total-1||(!sel.len&&!ok);st.over=last;
  $("shape").className=ok?"ok":"bad";
  $("msg").textContent=(ok?t("yes"):t("was"))+nameOf(c)+(ok&&lang==="en"?".":".");
  dots();$("next").textContent=last?t("res"):t("next");$("next").hidden=false;$("next").focus();
}
function pick(btn){
  if(st.locked)return;const c=cur();
  document.querySelectorAll("#choices button").forEach(b=>{b.disabled=true;if(b.dataset.n===c[0])b.classList.add("ok")});
  const ok=btn.dataset.n===c[0];if(!ok)btn.classList.add("bad");done(ok);
}
function submit(){
  if(st.locked)return;const v=norm($("inp").value);if(!v)return;const c=cur();
  if([c[0],c[5],...c[1]].some(n=>norm(n)===v))return done(true);
  st.tries++;
  if(st.tries>=(sel.len?2:1))done(false);else{$("msg").textContent=t("last");$("inp").select()}
}
function finish(){
  $("game").hidden=true;$("end").hidden=false;
  const s=st.score,tt=st.total,r=s/tt;
  $("sc").textContent=sel.len?s+"/"+tt:String(s);
  const V=TX.v;let i;
  if(!sel.len)i=s===tt?0:s>=15?1:s>=6?2:3;else i=r===1?4:r>=.8?5:r>=.5?6:r>=.3?7:8;
  $("verdict").textContent=L(V[i]);
  const old=getBest(),rec=s>old;if(rec){try{localStorage.setItem(key(),s)}catch(e){}}
  $("sub").textContent=(!sel.len?t("until"):"")+(rec&&s>0?t("rec"):t("recd")+Math.max(old,s));
  $("cp").textContent="";touch();
}
$("next").onclick=()=>{if(st.over)finish();else{st.i++;round()}};
$("go").onclick=submit;
$("inp").addEventListener("keydown",e=>{if(e.key==="Enter")submit()});
$("play").onclick=()=>start();$("again").onclick=()=>daily?startDaily():review?startReview():start();$("back").onclick=toMenu;$("menu2").onclick=toMenu;
$("toHome").onclick=()=>{location.href=U.home};
document.querySelectorAll("#lang button").forEach(b=>b.onclick=()=>{const l=document.querySelector('link[hreflang="'+b.dataset.l+'"]');if(l)location.href=l.href});
$("share").onclick=async()=>{
  const body=sel.len?st.score+"/"+st.total+"\n"+st.res.join(""):"💀 "+st.score+t("row");
  try{await navigator.clipboard.writeText(t("brand")+" 🗺️ "+t("gname")+"\n"+cfgTxt()+"\n"+body+"\n"+location.href);$("cp").textContent=t("ok")}catch(e){$("cp").textContent=t("nok")}
};
const Q={name:["Crie seu Quiz","Make a Quiz"],desc:["Crie um quiz para outras pessoas jogarem. Nós revisamos antes de publicar.","Create a quiz for others to play. We review it before publishing."],
sub:["Quizzes do site: jogue à vontade.","Site quizzes: play away."],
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
const KZ=typeof KQ==="undefined"?[]:MVSH.QUIZ.filter(m=>KQ[m.id]).map(m=>({id:"k:"+m.id,k:1,t:m.t[lang==="en"?1:0],q:KQ[m.id].map(x=>({p:kloc(x.p),o:x.o.map(kloc),c:x.c}))}));
const qsave=()=>{try{localStorage.setItem("quizzes",JSON.stringify(QS))}catch(e){}side()};
function btn(par,label,fn,cls){const b=document.createElement("button");b.className="sm "+(cls||"");b.textContent=label;b.onclick=fn;par.appendChild(b);return b}
function qshow(n){["qhub","qedit","qplay","qend"].forEach(x=>$(x).hidden=x!==n);$("lang").hidden=n!=="qhub";if(n==="qhub")hub();document.title=t("brand")+" — "+q("name")}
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
  $("qlist").innerHTML="";$("qmine").innerHTML="";
  [...KZ,sample()].forEach(z=>item(z,$("qlist"),false));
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
  pz={z:z,t0:Date.now(),i:0,s:0,k:false,q:z.q.map(x=>x.a?{p:x.p,a:x.a}:{p:x.p,o:shuffle(x.o.map((s,j)=>[s,j===x.c]))})};
  pz.lim=15*pz.q.length;clearInterval(pz.tm);pz.tm=setInterval(qtick,250);
  qshow("qplay");qq();qtick();
}
function qtick(){if(!pz||pz.done)return;if($("qplay").hidden){clearInterval(pz.tm);return}const l=Math.max(0,pz.lim-Math.floor((Date.now()-pz.t0)/1000));
  $("qprog").textContent=(pz.i+1)+"/"+pz.q.length+" · ⏱ "+Math.floor(l/60)+":"+String(l%60).padStart(2,"0");if(l<=0)qfinish()}
function qq(){
  const x=pz.q[pz.i];pz.k=false;
  $("qpt").textContent=pz.z.t;$("qprog").textContent=(pz.i+1)+"/"+pz.q.length;$("qpq").textContent=x.p;$("qnext").hidden=true;
  $("qch").innerHTML="";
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
  x.o.forEach(o=>{const b=document.createElement("button");b.textContent=o[0];b.onclick=()=>{
    if(pz.k)return;pz.k=true;
    document.querySelectorAll("#qch button").forEach((e,n)=>{e.disabled=true;if(x.o[n][1])e.classList.add("ok")});
    if(o[1])pz.s++;else b.classList.add("bad");
    $("qnext").textContent=pz.i===pz.q.length-1?q("fin"):q("next");$("qnext").hidden=false;$("qnext").focus();
  };$("qch").appendChild(b)});
}
function qfinish(){
  if(pz.done)return;pz.done=true;clearInterval(pz.tm);
  qshow("qend");$("lang").hidden=true;
  const n=pz.q.length,r=pz.s/n;
  $("qsc").textContent=pz.s+"/"+n;
  {const e=lang==="en"?1:0;$("qverd").textContent=Q.v[(r>=.8?0:r>=.5?2:4)+e]}
  $("qcp").textContent="";touch();
  if(pz.z.k){const id=pz.z.id.slice(2),sec=Math.min(pz.lim,Math.round((Date.now()-pz.t0)/1000)),key="kq:"+id;let o={s:0,t:0};try{o=JSON.parse(localStorage.getItem(key)||"null")||o}catch(e){}
    if(pz.s>0&&(pz.s>o.s||(pz.s===o.s&&(!o.t||sec<o.t))))try{localStorage.setItem(key,JSON.stringify({s:pz.s,t:sec,n:n}))}catch(e){}
    if(window.MVBADGES){const nb=MVBADGES.onGame({preset:"kq-"+id,score:pz.s,total:n,sec:sec,days:ST.days});if(nb.length)$("qverd").textContent+=" 🏅 "+t("newb")+MVBADGES.text(nb)}if(window.MVXP)$("qverd").textContent+=" · "+MVXP.line(MVXP.play("kq-"+id,pz.s,n))}
}
function qapply(){
  $("qh1").textContent=q("name");$("qsub").textContent=q("sub");$("qhome").textContent=q("hub");$("qnew").textContent=q("new");
  $("qh2a").textContent=q("h2a");$("qh2b").textContent=q("h2b");$("qhow").textContent=q("how");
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
const S={s1:["Jogar","Play"],s2:["Criar","Create"],s3:["Meus quizzes","My quizzes"],s4:["Seus números","Your numbers"],home:["Jogos","Games"],rec:["Seus recordes","Your records"],rev:["Revisão de erros","Mistakes review"],revLeft:["Ainda restam {n} países para revisar.","{n} countries left to review."],revDone:["Lista de erros zerada! Parabéns.","Mistakes list cleared! Well done."],daily:["Jogo do dia","Game of the day"],
dd:["5 países, iguais para todo mundo hoje.","5 countries, the same for everyone today."],days:["Dias seguidos","Day streak"],played:["Partidas","Games played"],made:["Quizzes criados","Quizzes made"],
none:["Nenhum ainda","None yet"],theme:["Claro / escuro","Light / dark"],foot:["Sem cadastro. Tudo fica no seu navegador.","No sign-up. Everything stays in your browser."]};
const sx=k=>S[k][lang==="en"?1:0];
const day=()=>new Date().toLocaleDateString("sv");
let daily=false,review=false,prevSel=null,pend=null,ST={last:"",days:0,played:0};
try{ST=Object.assign(ST,JSON.parse(localStorage.getItem("stats")||"{}"))}catch(e){}
try{const th=localStorage.getItem("theme");if(th)document.documentElement.dataset.theme=th}catch(e){}
function go(h,fn){if(location.hash===h)fn();else{pend=fn;location.hash=h}}
const closeNav=()=>document.body.classList.remove("open");
function touch(){const d=day(),y=new Date(Date.now()-864e5).toLocaleDateString("sv");if(ST.last!==d){ST.days=ST.last===y?ST.days+1:1;ST.last=d}ST.played++;try{localStorage.setItem("stats",JSON.stringify(ST))}catch(e){}side()}
function rnd(seed){let a=0;for(const ch of seed)a=(a*31+ch.charCodeAt(0))>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let x=Math.imul(a^a>>>15,1|a);x^=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
function startDaily(){
  prevSel={...sel};Object.assign(sel,{scope:-1,diff:1,len:5,mode:"c"});daily=true;
  const r=rnd(day());start(D.filter(d=>d[3]<=1).map(d=>[r(),d]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(a=>a[1]));
}
function side(){
  $("stats").innerHTML="";
  [[sx("days"),ST.days],[sx("played"),ST.played],[sx("made"),QS.length]].forEach(r=>{const d=document.createElement("div");d.className="stat";const a=document.createElement("span"),b=document.createElement("b");a.textContent=r[0];b.textContent=r[1];d.append(a,b);$("stats").appendChild(d)});
  recs();$("sq").innerHTML="";
  if(!QS.length){const p=document.createElement("p");p.className="tag";p.textContent=sx("none");$("sq").appendChild(p)}
  QS.slice(-4).reverse().forEach(z=>{const b=document.createElement("button");b.className="nav";b.textContent=z.t;b.onclick=()=>{location.href=U.quiz+"?play="+encodeURIComponent(z.id)};$("sq").appendChild(b)});
}
function sideApply(){
  $("brand").textContent=t("brand");$("mbrand").textContent=t("brand");
  $("s1").textContent=sx("s1");$("s2").textContent=sx("s2");$("s3").textContent=sx("s3");$("s4").textContent=sx("s4");$("s5").textContent=sx("rec");
  $("nHome").textContent=sx("home");$("nQuiz").textContent=q("name");
  $("daily").textContent=sx("daily");$("daily").title=sx("dd");$("theme").textContent=sx("theme");$("sfoot").textContent=sx("foot");side();
}
$("daily").onclick=closeNav;
$("burger").onclick=()=>document.body.classList.toggle("open");$("scrim").onclick=closeNav;
document.querySelectorAll("#side a").forEach(a=>a.addEventListener("click",closeNav));
$("theme").onclick=()=>{const r=document.documentElement,c=r.dataset.theme||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"),n=c==="dark"?"light":"dark";r.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}};
apply();route();

var PRE;
function startPreset(id){const p=MVSH.PRESETS.find(x=>x.id===id&&x.g===KIND);if(!p){toMenu();return false}
  PRE=p;sel.scope=p.scope;sel.diff=p.diff;sel.len=p.len;sel.mode="c";sel.timed=true;start();return true}
if(/[?&]free=1/.test(location.search)&&$("plist")){$("plist").hidden=true;["opts","info","play"].forEach(i=>$(i).hidden=false);document.querySelector("#menu .rec").hidden=false}

function recs(){
  const r=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),m=k.match(/^(shape|flag|cnp|cnc|brp|brc):(-?\d+):(\d):(-?\d+):([TN])$/);if(m){let v;try{v=JSON.parse(localStorage.getItem(k))}catch(e){continue}if(v&&typeof v==="object")r.push([m,v])}}}catch(e){}
  const q=x=>x[1].n?x[1].s/x[1].n:x[1].s/20;r.sort((a,b)=>q(b)-q(a));
  const box=$("recs");box.innerHTML="";
  if(!r.length){const p=document.createElement("p");p.className="tag";p.textContent=sx("none");box.appendChild(p);return}
  r.slice(0,3).forEach(([m,v])=>{const d=document.createElement("div");d.className="stat";const a=document.createElement("span"),b=document.createElement("b"),cn=m[1][0]==="c",
    full=L({shape:TX.gname,flag:TX.fname,cnp:TX.gnameP,cnc:TX.gnameC,brp:TX.gnameBP,brc:TX.gnameBC}[m[1]])+" · "+(cn?"":nm("scope",+m[2])+" · ")+nm("diff",+m[3])+(cn?"":" · "+nm("len",+m[4]));
    a.textContent=full;a.title=full;b.textContent=(v.n?v.s+"/"+v.n:v.s)+(v.t?" · "+fmt(v.t):"");d.append(a,b);box.appendChild(d)});
}

function miss(a,ok){let m=[];try{m=JSON.parse(localStorage.getItem("missed")||"[]")}catch(e){}const i=m.indexOf(a);
  if(ok){if(i>=0&&review)m.splice(i,1)}else if(i<0)m.push(a);
  try{localStorage.setItem("missed",JSON.stringify(m.slice(-60)))}catch(e){}if(window.sideRefresh)sideRefresh()}
function startReview(){let m=[];try{m=JSON.parse(localStorage.getItem("missed")||"[]")}catch(e){}
  const p=D.filter(d=>m.includes(d[6]));if(!p.length)return;
  prevSel={...sel};Object.assign(sel,{scope:-1,diff:3,len:10});review=true;daily=false;start(shuffle(p))}

var tm;
function fmt(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function qLimit(){const lm=[20,15,10,15];return sel.timed?lm[sel.diff]+(sel.mode==="t"?10:0):0}
function showBest(){const b=getBest();$("best").textContent=b.s?(b.n>0?b.s+"/"+b.n:b.s)+(b.t?" · "+fmt(b.t):""):"–"}
function refresh(){
  const f=(sc,df)=>D.filter(d=>(sc<0||d[2]===sc)&&(df===3||d[3]===df)).length;
  if(f(sel.scope,sel.diff)===0)sel.diff=3;
  const n=pool().length;if(sel.len>0&&sel.len>n)sel.len=-1;
  document.querySelectorAll(".chips button").forEach(b=>{const k=b.dataset.k,v=OPT[k][1][b.dataset.i][1];
    b.hidden=(k==="diff"&&f(sel.scope,v)===0)||(k==="len"&&v>0&&v>n);b.classList.toggle("on",sel[k]===v)});
  $("info").textContent=n+t("pool")+L(TX.desc[sel.diff])+(sel.timed?" "+t("tlim").replace("{s}",qLimit()):"");
  showBest();
}
function start(fixed){
  const p=fixed||shuffle(pool()),total=sel.len>0?Math.min(sel.len,p.length):p.length;
  st={order:p.slice(0,total),total:total,i:0,score:0,res:[],tries:0,locked:false,over:false,ms:0,q0:0,k:0,top:0};
  $("menu").hidden=true;$("end").hidden=true;$("game").hidden=false;$("lang").hidden=true;
  $("cfg").textContent=cfgTxt();round();
}
function timer(){
  clearInterval(tm);const lim=qLimit();if(!lim)return;let left=lim;const f=$("tfill");f.style.width="100%";
  tm=setInterval(()=>{if($("game").hidden||st.locked){clearInterval(tm);return}left-=.1;f.style.width=Math.max(0,left/lim*100)+"%";if(left<=0){clearInterval(tm);timeout()}},100);
}
function timeout(){if(st.locked)return;const c=cur();if(sel.mode==="c")document.querySelectorAll("#choices button").forEach(b=>{b.disabled=true;if(b.dataset.n===c[0])b.classList.add("ok")});done(false,true)}
function round(){
  const c=cur(),cn=/^(cn|br)[pc]$/.test(KIND);st.tries=0;st.locked=false;st.q0=Date.now();
  $("flag").hidden=KIND!=="flag";$("shape").parentNode.style.display=KIND==="flag"?"none":"";
  if(KIND==="flag")$("flag").src="/flags/"+c[6]+".svg";
  else{
    $("shape").setAttribute("d",c[4]);$("shape").removeAttribute("class");$("ctx").setAttribute("d",cn?CTX:"");
    const dot=$("dot"),ring=$("ring"),sv=(el,on)=>on?el.removeAttribute("hidden"):el.setAttribute("hidden","");dot.removeAttribute("class");sv(dot,false);sv(ring,false);
    if(KIND==="cnc"||KIND==="brc"){dot.setAttribute("cx",c[7][0]);dot.setAttribute("cy",c[7][1]);sv(dot,true)}
    if((KIND==="cnp"||KIND==="brp")&&c[8]){ring.setAttribute("cx",c[7][0]);ring.setAttribute("cy",c[7][1]);sv(ring,true);dot.setAttribute("cx",c[7][0]);dot.setAttribute("cy",c[7][1]);sv(dot,true)}
  }
  $("msg").textContent="";$("next").hidden=true;dots();
  $("choices").hidden=sel.mode!=="c";$("typed").hidden=sel.mode!=="t";
  if(sel.mode==="c"){
    let o=shuffle(D.filter(d=>d!==c&&d[2]===c[2]));if(o.length<3)o=shuffle(D.filter(d=>d!==c));
    $("choices").innerHTML="";
    shuffle([c,...o.slice(0,3)]).forEach(d=>{const b=document.createElement("button");b.textContent=nameOf(d);b.dataset.n=d[0];b.onclick=()=>pick(b);$("choices").appendChild(b)});
  }else{$("inp").value="";$("inp").focus()}
  $("tbar").hidden=!qLimit();timer();
}
function done(ok,to){
  clearInterval(tm);const c=cur();st.locked=true;st.ms+=Date.now()-st.q0;st.res.push(ok?"🟩":"🟥");
  if(KIND==="shape"||KIND==="flag")miss(c[6],ok);
  if(ok){st.score++;st.k++;st.top=Math.max(st.top,st.k)}else st.k=0;
  const last=st.i===st.total-1||(!sel.len&&!ok);st.over=last;
  $("shape").className=ok?"ok":"bad";$("dot").setAttribute("class",ok?"ok":"bad");
  $("msg").textContent=(to?t("tout")+" ":"")+(ok?t("yes"):t("was"))+nameOf(c)+".";
  dots();$("next").textContent=last?t("res"):t("next");$("next").hidden=false;$("next").focus();
}
function finish(){
  $("game").hidden=true;$("end").hidden=false;$("tbar").hidden=true;
  const s=st.score,tt=st.total,r=s/tt,sec=Math.round(st.ms/1000);
  $("sc").textContent=sel.len?s+"/"+tt:String(s);
  const V=TX.v;let i;
  if(!sel.len)i=s===tt?0:s>=15?1:s>=6?2:3;else i=r===1?4:r>=.8?5:r>=.5?6:r>=.3?7:8;
  $("verdict").textContent=L(V[i]);
  const old=getBest(),rec=s>0&&(s>old.s||(s===old.s&&(!old.t||sec<old.t)));
  if(rec){try{localStorage.setItem(key(),JSON.stringify({s:s,t:sec,n:sel.len?tt:0}))}catch(e){}}
  const bs=rec?s:old.s,bt=rec?sec:old.t;
  $("sub").textContent=(!sel.len?t("until"):"")+t("time")+fmt(sec)+" · "+(rec?t("rec"):t("recd")+bs+(sel.len?"/"+tt:"")+(bt?" · "+fmt(bt):""));
  if(review){let m=[];try{m=JSON.parse(localStorage.getItem("missed")||"[]")}catch(e){}$("sub").textContent+=" · "+(m.length?sx("revLeft").replace("{n}",m.length):sx("revDone"))}
  $("cp").textContent="";touch();
  if(window.MVBADGES){const nb=MVBADGES.onGame({g:KIND,preset:PRE?PRE.id:null,len:sel.len,timed:!!sel.timed,score:s,total:tt,sec:sec,daily:daily,review:review,days:ST.days});if(nb.length)$("sub").textContent+=" · 🏅 "+t("newb")+MVBADGES.text(nb)}
}
