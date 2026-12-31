// Núcleo do duelo: fila, salas, duelos, placar, guerra e votação. Não sabe nada de rede nem de arquivo:
// quem chama entrega um banco (sql) e as conexões (ws). É o MESMO código no computador (servidor.js) e na Cloudflare (worker.mjs).
// site=true: sem dados de exemplo, robô fora do ranking e com as travas contra trapaça. site=false: protótipo.
const M=require("./motor.js"),Q=require("./decide.js");
const MK=Object.keys(M.MODOS),UFS=Object.keys(M.D.ufs),H=36e5,FUSO=3*H;
const VOLTA=15000,SALA=300000; // quem cai tem 15 s para voltar ao duelo; a sala do amigo espera 5 min
const MAXPAR=3;                // a mesma dupla mexe no ranking no máximo 3 vezes por dia
const MAXVOTO={4:30,6:8};      // votos por rede por semana. IPv4: operadora de celular põe muita gente no mesmo endereço, por isso a folga
const MAXCON=60,MAXMSG=60;     // conexões por rede; mensagens por conexão a cada 10 s
const zero=()=>Object.fromEntries(UFS.map(u=>[u,[0,0]]));
const letras=(n,abc)=>Array.from(crypto.getRandomValues(new Uint32Array(n)),x=>abc[x%abc.length]).join("");
const dia=t=>new Date(t-FUSO).toISOString().slice(0,10),noite=t=>dia(t-21*H); // noite: o último dia que já passou das 21h de Brasília
const BASE=site=>JSON.stringify({site:site?1:0,ufs:M.D.ufs,modos:M.MODOS,niveis:Object.fromEntries(Object.entries(M.NIVEIS).map(([k,x])=>[k,{n:x.n,erra:x.erra}])),de:M.DE,hex:M.D.hex.map(h=>h.slice(0,5)),hexL:M.D.hexL,bicho:M.BICHO,jeito:M.JEITO});
// troca os nomes internos do desenho da bandeira, que poderiam entregar a resposta (src/flags já vem sem título nem comentários)
function limpa(svg){let n=0;const t={};for(const m of svg.matchAll(/\bid="([^"]+)"/g))t[m[1]]=t[m[1]]||"a"+n++;return svg.replace(/\bid="([^"]+)"/g,(_,i)=>`id="${t[i]}"`).replace(/#([\w-]+)/g,(s,i)=>Object.hasOwn(t,i)?"#"+t[i]:s)}
// rede de onde vem a conexão, embaralhada com um sal que muda toda semana: o endereço (IP) nunca é guardado
async function redeDe(ip,sal){ip=String(ip||"").toLowerCase();const v4=ip.match(/^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/);let p=v4&&v4[1];
 if(!p){const[a,b]=ip.split("::"),x=a?a.split(":"):[],y=b?b.split(":"):[];if(b!==undefined)while(x.length+y.length<8)x.push("0");p=x.concat(y).slice(0,4).map(g=>parseInt(g,16)||0).join(":")} // IPv6: a casa inteira (/64)
 const h=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(sal+"|"+p)));return(v4?"4:":"6:")+Array.from(h.slice(0,9),b=>b.toString(16).padStart(2,"0")).join("")}

function cria({sql,site,rapido=1}){
 const esp=ms=>ms/rapido,agora=()=>Date.now();
 // ================= banco
 for(const t of["CREATE TABLE IF NOT EXISTS chave(k TEXT PRIMARY KEY,v TEXT NOT NULL)","CREATE TABLE IF NOT EXISTS jog(id TEXT PRIMARY KEY,n TEXT NOT NULL,uf TEXT NOT NULL,ex INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS rating(id TEXT NOT NULL,modo TEXT NOT NULL,r INTEGER NOT NULL,j INTEGER NOT NULL,v REAL NOT NULL,PRIMARY KEY(id,modo))","CREATE INDEX IF NOT EXISTS rating_r ON rating(modo,r)",
  "CREATE TABLE IF NOT EXISTS voto(sem TEXT NOT NULL,id TEXT NOT NULL,op INTEGER NOT NULL,palpite INTEGER,uf TEXT NOT NULL,PRIMARY KEY(sem,id))","CREATE TABLE IF NOT EXISTS limite(k TEXT PRIMARY KEY,q INTEGER NOT NULL,ate INTEGER NOT NULL)"])sql(t);
 const le=k=>{const r=sql("SELECT v FROM chave WHERE k=?",k)[0];return r?JSON.parse(r.v):null},grava=(k,v)=>{sql("INSERT INTO chave(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",k,JSON.stringify(v))};
 const usos=k=>(sql("SELECT q FROM limite WHERE k=?",k)[0]||{q:0}).q,usa=(k,ate)=>{sql("INSERT INTO limite(k,q,ate) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET q=q+1",k,ate)};
 const gravaR=(id,modo,e)=>{sql("INSERT INTO rating(id,modo,r,j,v) VALUES(?,?,?,?,?) ON CONFLICT(id,modo) DO UPDATE SET r=excluded.r,j=excluded.j,v=excluded.v",id,modo,...e)};
 const gravaJ=(id,n,uf,ex)=>{sql("INSERT INTO jog(id,n,uf,ex) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET n=excluded.n,uf=excluded.uf",id,n,uf,ex?1:0)};
 let C=le("conta"),G=le("mapa"); // C: vitórias dos estados (total e do dia). G: a guerra
 const novo=!C||!G||G.dono.length!==M.D.hex.length;
 const salvaC=()=>grava("conta",C),salvaG=()=>grava("mapa",G);
 function vira(){const v=M.virada(G.dono,C.dia),n=(G.noites[0]?G.noites[0].n:0)+1;G.dono=v.dono;G.noites.unshift({n,m:v.manchetes,qt:v.tomadas.length,t:v.tomadas.map(t=>t.i)});G.noites.length=Math.min(G.noites.length,30);C.dia=zero()}
 function importa(P){for(const t of["jog","rating","voto"])sql("DELETE FROM "+t);for(const id in P.jog){const p=P.jog[id];gravaJ(id,p.n,p.uf,p.ex);for(const m in p.el)gravaR(id,m,p.el[m])}C={est:P.est,dia:P.dia};G={dono:P.dono,noites:P.noites,ult:P.ult||noite(agora()),mes:P.mes};
  for(const s in P.votos||{}){grava("urna:"+s,P.votos[s].v);for(const id in P.votos[s].quem){const[o,p,u]=P.votos[s].quem[id];sql("INSERT OR REPLACE INTO voto(sem,id,op,palpite,uf) VALUES(?,?,?,?,?)",s,id,o,p,u)}}salvaC();salvaG()}
 function exemplo(){for(const u of UFS)for(let k=0;k<6;k++){const f=M.normal(),id="ex-"+u+k,pts=[0,0];gravaJ(id,M.apelido(),u,1);
   for(const m of MK){if(Math.random()<.35)continue;const j=5+Math.floor(Math.random()*60),v=Math.round(j*Math.min(.85,Math.max(.15,.5+f*.13)));gravaR(id,m,[Math.round(1200+f*110+M.normal()*30),j,v]);pts[0]+=j;pts[1]+=v;C.est[m][u][0]+=j;C.est[m][u][1]+=v}
   gravaR(id,"geral",[Math.round(1200+f*120),...pts]);C.est.geral[u][0]+=pts[0];C.est.geral[u][1]+=pts[1]}
  for(let k=0;k<5;k++){C.dia=M.diaExemplo();vira()}C.dia=M.diaExemplo()}
 if(novo){C={est:Object.fromEntries(["geral",...MK].map(m=>[m,zero()])),dia:zero()};G={dono:M.inicio(),noites:[],ult:noite(agora()),mes:dia(agora()).slice(0,7)};if(!site)exemplo();salvaC();salvaG()}
 // ================= relógio: a noite vira às 21h, o mapa recomeça todo mês, o que venceu é apagado. Pode ser chamado a qualquer hora.
 function relogio(){const t=agora();let mudou=0;if(G.ult<noite(t)){G.ult=noite(t);vira();mudou=1}const m=dia(t).slice(0,7);if(G.mes!==m){G.mes=m;G.dono=M.inicio();G.noites=[];mudou=1}
  if(mudou){salvaC();salvaG();todos({t:"virou"})}const s=Q.semana(t);if(le("sal-sem")!==s.id){grava("sal-sem",s.id);grava("sal",letras(24,"abcdefghijklmnopqrstuvwxyz0123456789"));sal=le("sal");sql("DELETE FROM voto WHERE sem<?",Q.semana(s.ini-4*7*Q.DIA+H).id)}
  sql("DELETE FROM limite WHERE ate<?",t)}
 const proxima=()=>{const t=agora(),h=n=>{let x=Date.parse(dia(t))+FUSO+n*H;return x>t?x:x+Q.DIA};return Math.min(h(21),h(24))+500}; // próxima vez que o relógio precisa tocar
 let sal=le("sal");
 // ================= rating, rankings e guerra
 const eloDe=(j,m)=>((j.el||{})[m]||[1200])[0];
 function anota(j,modo,res,eloAdv,contra){let g=0,nv=1200;gravaJ(j.id,j.n,j.uf);
  for(const m of[modo,"geral"]){const e=j.el[m]=j.el[m]||[1200,0,0],d=M.elo(e[0],eloAdv[m],res,e[1]);e[0]+=d;e[1]++;e[2]+=res;gravaR(j.id,m,e);if(m===modo){g=d;nv=e[0]}if(contra!==j.uf){C.est[m][j.uf][0]++;C.est[m][j.uf][1]+=res}}
  if(contra!==j.uf){C.dia[j.uf][0]++;C.dia[j.uf][1]+=res}return{g,novo:nv}}
 function estados(modo){const e=C.est[modo],l=UFS.map(u=>({uf:u,j:e[u][0],v:e[u][1],a:M.aprov(e[u])}));return{ok:l.filter(x=>x.j>=M.MIN).sort((a,b)=>b.a-a.a),fora:l.filter(x=>x.j<M.MIN).length}}
 function jogadores(modo,j){const l=sql("SELECT rating.id AS id,n,uf,ex,r,j,v FROM rating JOIN jog ON jog.id=rating.id WHERE modo=? ORDER BY r DESC,j DESC LIMIT 20",modo).map((x,i)=>({p:i+1,n:x.n,uf:x.uf,r:x.r,j:x.j,v:x.v,ex:x.ex,eu:x.id===j.id?1:0})),e=j.el[modo];
  if(e&&!l.some(x=>x.eu)){const q=sql("SELECT COUNT(*) AS q FROM (SELECT 1 FROM rating WHERE modo=? AND r>? LIMIT 5000)",modo,e[0])[0].q;l.push({p:q>=5000?"5.000+":Math.max(21,q+1),n:j.n,uf:j.uf,r:e[0],j:e[1],v:e[2],eu:1})}return{ok:l}}
 function guerra(){const c={},b={};G.dono.forEach((u,i)=>{c[u]=(c[u]||0)+1;const o=M.D.hex[i][2];b[o]=(b[o]||0)+1});return{dono:G.dono.map(u=>UFS.indexOf(u)),ufs:UFS,saldo:UFS.map(u=>({uf:u,q:c[u]||0,s:(c[u]||0)-b[u]})).sort((a,b)=>b.s-a.s),noites:G.noites.slice(0,6)}}
 // ================= O Brasil decide (votação da semana)
 const POP={SP:44,MG:21,RJ:16,BA:14,PR:11,RS:11,PE:9,CE:9,PA:8,SC:8,GO:7,MA:7,AM:4,ES:4,PB:4,RN:3,MT:4,AL:3,PI:3,DF:3,MS:3,SE:2,RO:2,TO:2,AC:1,AP:1,RR:1},urnas={};
 function urna(id){if(urnas[id])return urnas[id];const n=Q.pergunta(id).o.length;let v=le("urna:"+id);if(v&&!site&&v.SP.length!==n){v=null;sql("DELETE FROM voto WHERE sem=?",id)} /* protótipo: as opções mudaram, sorteia de novo */if(!v){v={};
   if(site)for(const u of UFS)v[u]=Array(n).fill(0);
   else{const s=Q.semana(agora()),corre=s.id===id?Math.max(.15,(agora()-s.ini)/(7*Q.DIA)):1;for(const u of UFS){const f=Array.from({length:n},()=>Math.random()**1.5+.08),t=f.reduce((a,b)=>a+b),q=POP[u]*14*corre*(.8+Math.random()*.4);v[u]=f.map(x=>Math.round(q*x/t))}grava("urna:"+id,v)}}return urnas[id]=v} // fora do site: votos de exemplo, sorteados
 const votoDe=(sem,j)=>sql("SELECT op,palpite,uf FROM voto WHERE sem=? AND id=?",sem,j.id)[0];
 function decide(j,id){const ag=agora(),s=Q.semana(ag),pos=[0,1,2,3,4].map(k=>Q.semana(s.ini-k*7*Q.DIA+H)).filter((x,k)=>!k||!site||le("urna:"+x.id)),w=pos.find(x=>x.id===id)||s,aberta=w.id===s.id,q=Q.pergunta(w.id),U=urna(w.id),e=votoDe(w.id,j);
  const soma=v=>v.SP.map((_,i)=>UFS.reduce((a,u)=>a+v[u][i],0)),passo=!aberta||(e&&e.palpite!=null)?"mapa":e?"palpite":"voto";
  return{t:"decide",sem:w.id,p:q.p,o:q.o,falta:w.fim-ag,fim:w.fim,ini:w.ini,aberta,passo,meu:e?e.op:null,palpite:e?e.palpite:null,meuUf:e?e.uf:null,...(passo==="mapa"?{ufs:U,tot:soma(U),minv:Q.MINV}:{}),
   antes:pos.slice(1).map(x=>{const p=Q.pergunta(x.id),t=soma(urna(x.id));return{sem:x.id,fim:x.fim,p:p.p,l:p.o[t.indexOf(Math.max(...t))]}})}}
 const vale1=(m,s)=>m.sem===s.id&&Number.isInteger(m.op)&&m.op>=0&&m.op<Q.pergunta(s.id).o.length;
 // ================= jogadores ligados
 const porId=new Map(),redes=new Map(),fila=[],salas=new Map(),figuras=new Map();
 const manda=(j,o)=>{if(j&&j.ws)j.ws.envia(JSON.stringify(o))},todos=o=>porId.forEach(j=>manda(j,o));
 const ficha=(j,m)=>({n:j.n,uf:j.uf,robo:j.robo?1:0,nv:j.nv,r:j.robo?j.r:eloDe(j,m)});
 function sai(j){const i=fila.indexOf(j);if(i>=0)fila.splice(i,1);if(j.cod){salas.delete(j.cod);j.cod=null}if(j.convite){j.convite.espera=null;j.convite=null}if(j.espera){const o=j.espera;j.espera=null;o.convite=null;manda(o,{t:"sala-nao"})}}
 const solta=j=>{sai(j);if(j.duelo)j.duelo.largou(j)},some=j=>{clearTimeout(j.some);solta(j);if(porId.get(j.id)===j)porId.delete(j.id)};
 const novoRobo=(contra,nv)=>({robo:1,nv,n:"Robô "+M.sorte(M.BOTS),uf:M.sorte(UFS.filter(u=>u!==contra.uf)),r:M.NIVEIS[nv].r});
 const par=(a,b)=>"par:"+dia(agora())+":"+[a.id,b.id].sort().join("|");
 // por que este duelo não mexe no ranking (null = mexe)
 const semValor=(a,b)=>a.robo||b.robo?"robo":!site?null:a.rede===b.rede?"rede":usos(par(a,b))>=MAXPAR?"par":null;
 // três ou mais acertos mais rápidos do que uma pessoa consegue ler e apertar
 const veloz=l=>l.filter(x=>x.ok?x.ms<450:x.km<=30&&x.ms<700).length>=3;
 // ================= duelos
 class Duelo{
  constructor(a,b,modo,motivo){this.j=[a,b];this.modo=modo;this.motivo=motivo||null;this.q=M.perguntas(modo);this.i=-1;this.pl=[[],[]];this.fim=false;this.rev=[0,0];this.ult=[];
   [a,b].forEach((x,k)=>{if(!x.robo){x.duelo=this;x.lado=k}});this.cada((x,k)=>manda(x,{t:"vs",...this.quem(k)}));this.tm=setTimeout(()=>this.prox(),esp(2600))}
  quem(k){return{modo:this.modo,vale:!this.motivo,eu:ficha(this.j[k],this.modo),ele:ficha(this.j[1-k],this.modo)}}
  cada(f){this.j.forEach((x,k)=>{if(!x.robo&&x.duelo===this)f(x,k)})}
  soma(){return this.pl.map(l=>l.reduce((a,x)=>a+x.pts,0))}
  prox(){this.i++;if(this.i>=M.N)return this.acaba();const q=this.q[this.i];this.r=[null,null];this.aberta=true;this.t0=agora();this.pub={...q.pub};
   if(q.pub.o!=="silhueta"&&q.cc){const k=letras(18,"abcdefghijkmnpqrstuvwxyz23456789");figuras.set(k,q.cc);setTimeout(()=>figuras.delete(k),30000);this.pub.img="/figura/"+k}
   this.cada(x=>{this.mede(x);manda(x,{t:"q",i:this.i,ms:M.T,tot:M.T,...this.pub})});
   this.j.forEach((x,k)=>{if(x.robo){const r=M.robo(q,x.nv);this["b"+k]=setTimeout(()=>this.responde(k,r),esp(r.ms))}});this.tm=setTimeout(()=>this.mostra(),esp(M.T+450))}
  mede(x){x.tp=agora();manda(x,{t:"p"})} // mede a demora da internet de cada um, descontada do tempo de resposta (até 300 ms)
  chega(j,m){if(!this.aberta||m.i!==this.i||this.r[j.lado])return;const q=this.q[this.i],ms=Math.min(M.T,Math.max(0,(agora()-this.t0)*rapido-Math.min(300,j.rtt||0)));
   if(q.tipo==="op"){if(![0,1,2,3].includes(m.o))return;this.responde(j.lado,{ms,o:m.o})}
   else{const x=+m.x,y=+m.y;if(!isFinite(x)||!isFinite(y)||Math.abs(x)>5000||Math.abs(y)>5000)return;this.responde(j.lado,{ms,x,y})}}
  responde(k,r){if(!this.aberta||this.r[k])return;this.r[k]=r;if(this.r[0]&&this.r[1])return this.mostra();const o=this.j[1-k];if(!o.robo)manda(o,{t:"ele-foi"})}
  mostra(){if(!this.aberta)return;this.aberta=false;[this.tm,this.b0,this.b1].forEach(clearTimeout);const q=this.q[this.i],c=this.r.map(r=>M.corrige(q,r));c.forEach((x,k)=>this.pl[k].push(x));const s=this.soma();
   this.cada((x,k)=>manda(x,{t:"r",i:this.i,...M.gabarito(q),eu:c[k],ele:c[1-k],s:[s[k],s[1-k]]}));this.tm=setTimeout(()=>this.prox(),esp(q.tipo==="op"?1900:2600))}
  acaba(wo){if(this.fim)return;this.fim=true;[this.tm,this.b0,this.b1].forEach(clearTimeout);this.aberta=false;const s=this.soma(),[a,b]=this.j;
   const res=wo!=null?(wo===0?[0,1]:[1,0]):s[0]===s[1]?[.5,.5]:s[0]>s[1]?[1,0]:[0,1];
   if(!this.motivo&&wo!=null&&!this.j[1-wo].robo&&!this.j[1-wo].ws)this.motivo="queda"; // os dois caíram
   if(site&&!this.motivo&&this.pl.some(veloz))this.motivo="rapido";
   const el=this.j.map(x=>({[this.modo]:x.robo?x.r:eloDe(x,this.modo),geral:x.robo?x.r:eloDe(x,"geral")})),vale=!this.motivo,dl=this.j.map((x,k)=>vale&&!x.robo?anota(x,this.modo,res[k],el[1-k],this.j[1-k].uf):null);
   if(vale){salvaC();if(site&&!a.robo&&!b.robo)usa(par(a,b),agora()+Q.DIA)}const l=estados(this.modo).ok;
   this.cada((x,k)=>{const p=l.findIndex(e=>e.uf===x.uf);this.ult[k]={t:"fim",modo:this.modo,vale,motivo:this.motivo,wo:wo!=null?1:0,res:res[k],s:[s[k],s[1-k]],eu:this.pl[k],ele:this.pl[1-k],nomes:this.q.map(q=>q.rot||q.nome),rating:dl[k],adv:ficha(this.j[1-k],this.modo),uf:p<0?null:{p:p+1,de:l.length},dia:C.dia[x.uf]};manda(x,this.ult[k])})}
  largou(j){if(!this.fim){j.duelo=null;this.acaba(j.lado)}else this.cada(x=>{if(x!==j)manda(x,{t:"sem-revanche"})});j.duelo=null}
  revanche(j){if(!this.fim)return;const o=this.j[1-j.lado];this.rev[j.lado]=1;if(!o.robo&&o.duelo!==this)return manda(j,{t:"sem-revanche"});if(o.robo||this.rev[1-j.lado])return void new Duelo(this.j[0],this.j[1],this.modo,o.robo?"robo":"amigo");manda(o,{t:"quer-revanche"})}
  // a pergunta continua correndo para quem caiu: desligar a internet não pode servir para ganhar tempo
  caiu(j){if(!this.fim)manda(this.j[1-j.lado],{t:"ele-caiu"})}
  voltou(j){const k=j.lado;if(this.fim)return manda(j,this.ult[k]);const s=this.soma(),r=M.T-(agora()-this.t0)*rapido;manda(this.j[1-k],{t:"ele-voltou"});
   manda(j,{t:"volta",...this.quem(k),s:[s[k],s[1-k]],q:this.aberta&&r>0?{t:"q",i:this.i,ms:r,tot:M.T,foi:this.r[k]?1:0,...this.pub}:null})}
 }
 let tf=null;function junta(){tf=null;const t=agora();for(const a of fila.slice()){if(!fila.includes(a))continue;const esperou=(t-a.desde)*rapido,b=fila.find(x=>x!==a&&x.modo===a.modo&&(x.uf!==a.uf||esperou>4000));
   if(b){sai(a);sai(b);new Duelo(a,b,a.modo,semValor(a,b))}else if(esperou>10000&&!a.avisado){a.avisado=1;manda(a,{t:"ninguem"})}}if(fila.length)tf=setTimeout(junta,Math.max(40,esp(400)))}
 // ================= o que o navegador pode pedir
 const ACAO={
  fila(j,m){if(!Object.hasOwn(M.MODOS,m.modo))return;solta(j);j.modo=m.modo;if(m.robo){const r=novoRobo(j,typeof m.nv==="string"&&Object.hasOwn(M.NIVEIS,m.nv)?m.nv:"medio");return void new Duelo(j,r,m.modo,semValor(j,r))}j.desde=agora();j.avisado=0;fila.push(j);if(!tf)tf=setTimeout(junta,40)},
  sair(j){solta(j)},
  criar(j,m){if(!Object.hasOwn(M.MODOS,m.modo))return;solta(j);let c;do c=letras(4,"ABCDEFGHJKLMNPQRSTUVWXYZ");while(salas.has(c));j.cod=c;j.modo=m.modo;salas.set(c,j);manda(j,{t:"sala",cod:c,modo:m.modo})},
  sala(j,m){const o=salas.get(String(m.cod).toUpperCase());if(!o||o===j||o.espera)return manda(j,{t:"sala-nao"});solta(j);if(!o.ws){o.espera=j;j.convite=o;return manda(j,{t:"espera"})}sai(o);new Duelo(o,j,o.modo,"amigo")},
  resp(j,m){if(j.duelo)j.duelo.chega(j,m)},
  revanche(j){if(j.duelo)j.duelo.revanche(j)},
  ranking(j,m){const modo=typeof m.modo==="string"&&Object.hasOwn(M.MODOS,m.modo)?m.modo:"geral",e=m.quem==="estados";manda(j,{t:"ranking",modo,quem:e?"estados":"jogadores",...(e?estados(modo):jogadores(modo,j))})},
  decide(j,m){manda(j,decide(j,m.sem))},
  votar(j,m){const s=Q.semana(agora());if(vale1(m,s)&&!votoDe(s.id,j)){const k="voto:"+s.id+":"+j.rede;if(site&&usos(k)>=MAXVOTO[j.rede[0]])manda(j,{t:"voto-nao"});
    else{const U=urna(s.id);U[j.uf][m.op]++;grava("urna:"+s.id,U);sql("INSERT INTO voto(sem,id,op,palpite,uf) VALUES(?,?,?,NULL,?)",s.id,j.id,m.op,j.uf);if(site)usa(k,s.fim)}}manda(j,decide(j))},
  palpite(j,m){const s=Q.semana(agora());if(vale1(m,s))sql("UPDATE voto SET palpite=? WHERE sem=? AND id=? AND palpite IS NULL",m.op,s.id,j.id);manda(j,decide(j))},
  guerra(j){manda(j,{t:"guerra",...guerra()})}};
 if(!site)Object.assign(ACAO,{ // botões de teste, só no protótipo
  virar(j){const ex=M.diaExemplo();for(const u of UFS){C.dia[u][0]+=ex[u][0];C.dia[u][1]+=ex[u][1]}vira();salvaC();salvaG();manda(j,{t:"guerra",nova:1,...guerra()})},
  zerar(j){G.dono=M.inicio();G.noites=[];C.dia=zero();salvaG();salvaC();manda(j,{t:"guerra",...guerra()})}});
 // ================= conexões
 function entrar(con,m){if(typeof m.id!=="string"||!/^[\w-]{8,60}$/.test(m.id))return;const id=m.id.startsWith("ex-")?"_"+m.id:m.id;if(con.j&&con.j.id!==id)return;let j=porId.get(id);
  if(!j){j={id,el:{}};for(const e of sql("SELECT modo,r,j,v FROM rating WHERE id=?",id))j.el[e.modo]=[e.r,e.j,e.v];const p=sql("SELECT n FROM jog WHERE id=?",id)[0];j.tem=!!p;j.n=p&&p.n;porId.set(id,j)}
  const nova=j.ws!==con.ws,velho=j.con;clearTimeout(j.some);if(nova&&velho&&j.ws){velho.j=null;manda(j,{t:"outra-aba"});velho.ws.fecha()}
  const luta=j.duelo&&!j.duelo.fim,tela=luta||(j.duelo&&m.jogo), // resultado de duelo acabado só vai para quem ainda estava na tela do duelo
   n=M.apelidoOk(m.n)?m.n:j.n||M.apelido(),uf=UFS.includes(m.uf)?m.uf:"SP";
  if(!luta){if(j.tem&&(n!==j.n||uf!==j.uf))gravaJ(id,n,uf);j.n=n;j.uf=uf}
  j.ws=con.ws;j.con=con;j.rede=con.rede;j.rtt=nova?0:j.rtt;con.j=j;manda(j,{t:"oi",n:j.n,uf:j.uf,r:Object.fromEntries(Object.entries(j.el).map(([k,e])=>[k,e[0]])),duelo:tela?1:0});
  if(!nova)return;if(tela)j.duelo.voltou(j);else if(j.espera){const o=j.espera;j.espera=null;o.convite=null;sai(j);new Duelo(j,o,j.modo,"amigo")}else if(j.cod)manda(j,{t:"sala",cod:j.cod,modo:j.modo})}
 // ws={envia(texto),fecha()}. Devolve null se a rede já tem conexões demais.
 function abre(ws,rede){const q=(redes.get(rede)||0)+1;if(site&&q>MAXCON)return null;redes.set(rede,q);const con={ws,rede,j:null};let foi=false,n=0,t0=0;
  return{recebe(txt){if(foi||typeof txt!=="string"||txt.length>2000)return;const t=agora();if(t-t0>1e4){t0=t;n=0}if(site&&++n>MAXMSG)return ws.fecha();let m;try{m=JSON.parse(txt)}catch(e){return}if(!m||typeof m!=="object")return;
    const j=con.j;if(m.t==="p"){if(j&&j.tp){j.rtt=t-j.tp;j.tp=0}return}if(m.t==="vivo")return ws.envia('{"t":"vivo"}');
    try{if(m.t==="entrar")entrar(con,m);else if(j&&typeof m.t==="string"&&Object.hasOwn(ACAO,m.t))ACAO[m.t](j,m)}catch(e){console.error(m.t,e)}},
   fechou(){if(foi)return;foi=true;const r=redes.get(rede)-1;r>0?redes.set(rede,r):redes.delete(rede);const j=con.j;if(!j||j.con!==con)return;j.ws=null;
    if(j.duelo&&!j.duelo.fim){j.duelo.caiu(j);j.some=setTimeout(()=>some(j),esp(VOLTA))}else if(j.cod)j.some=setTimeout(()=>some(j),esp(SALA));else if(j.duelo){j.some=setTimeout(()=>some(j),esp(VOLTA))}else some(j)}}}
 relogio();
 return{abre,relogio,proxima,importa,novo,figura:k=>figuras.get(k)||null,rede:ip=>redeDe(ip,sal)}}
module.exports={cria,BASE,limpa,redeDe};
