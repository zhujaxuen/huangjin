// Servidor do protótipo "Divisa" (duelo ao vivo). Uso: node duelo/servidor.js  ->  http://localhost:8100
// Sem dependências. Só aceita conexões deste computador (127.0.0.1). Placar em duelo/placar.json (fora do git).
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto"),M=require("./motor.js"),Q=require("./decide.js");
const ROBO_VALE=true; // só no protótipo, para dar para ver o ranking mexer jogando sozinho. No site: false
const PORTA=+process.env.PORT||8100,ARQ=process.env.PLACAR||path.join(__dirname,"placar.json"),PUB=path.join(__dirname,"publico"),FLAGS=path.join(__dirname,"../node_modules/flag-icons/flags/4x3");
const RAPIDO=+process.env.RAPIDO||1; // testes: divide as esperas
const esp=ms=>ms/RAPIDO;
// ================= placar
let P;const MK=Object.keys(M.MODOS),UFS=Object.keys(M.D.ufs);
const zero=()=>Object.fromEntries(UFS.map(u=>[u,[0,0]]));
function exemplo(){P={jog:{},est:Object.fromEntries(["geral",...MK].map(m=>[m,zero()])),dia:zero(),dono:M.inicio(),noites:[],ult:""};
 for(const u of UFS)for(let k=0;k<6;k++){const f=M.normal(),el={},pts=[0,0];for(const m of MK){if(Math.random()<.35)continue;const j=5+Math.floor(Math.random()*60),v=Math.round(j*Math.min(.85,Math.max(.15,.5+f*.13)));el[m]=[Math.round(1200+f*110+M.normal()*30),j,v];pts[0]+=j;pts[1]+=v;P.est[m][u][0]+=j;P.est[m][u][1]+=v}
  el.geral=[Math.round(1200+f*120),...pts];P.est.geral[u][0]+=pts[0];P.est.geral[u][1]+=pts[1];P.jog["ex-"+u+k]={n:M.apelido(),uf:u,ex:1,el}}
 for(let k=0;k<5;k++){P.dia=M.diaExemplo();vira(true)}P.dia=M.diaExemplo()}
let tg;const salva=()=>{clearTimeout(tg);tg=setTimeout(()=>{fs.writeFileSync(ARQ+".tmp",JSON.stringify(P));fs.renameSync(ARQ+".tmp",ARQ)},300)};
const mesDe=()=>new Date(Date.now()-3*36e5).toISOString().slice(0,7);
function vira(ex){const v=M.virada(P.dono,P.dia),n=(P.noites[0]?P.noites[0].n:0)+1;P.dono=v.dono;P.noites.unshift({n,m:v.manchetes,qt:v.tomadas.length,t:v.tomadas.map(t=>t.i)});P.noites.length=Math.min(P.noites.length,30);P.dia=zero();if(!ex)salva()}
try{P=JSON.parse(fs.readFileSync(ARQ,"utf8"));if(P.dono.length!==M.D.hex.length)throw 0}catch(e){exemplo();P.mes=mesDe();salva()}
// virada automática às 21h de Brasília (se o servidor estiver ligado) e mapa novo todo mês
setInterval(()=>{const d=new Date(Date.now()-3*36e5),dia=d.toISOString().slice(0,10);if(P.mes!==mesDe()){P.mes=mesDe();P.dono=M.inicio();P.noites=[];salva()}
 if(d.getUTCHours()===21&&P.ult!==dia){P.ult=dia;vira();todos({t:"virou"})}},30000).unref();
function anota(j,modo,res,eloAdv,contra){const p=P.jog[j.id]=P.jog[j.id]||{el:{}};p.n=j.n;p.uf=j.uf;let g=0,novo=1200;
 for(const m of[modo,"geral"]){const e=p.el[m]=p.el[m]||[1200,0,0],d=M.elo(e[0],eloAdv[m],res,e[1]);e[0]+=d;e[1]++;e[2]+=res;if(m===modo){g=d;novo=e[0]}
  if(contra!==j.uf){P.est[m][j.uf][0]++;P.est[m][j.uf][1]+=res}}
 if(contra!==j.uf){P.dia[j.uf][0]++;P.dia[j.uf][1]+=res}return{g,novo}}
const eloDe=(id,m)=>((P.jog[id]||{el:{}}).el[m]||[1200])[0];
function ranking(modo,quem,eu){
 if(quem==="estados"){const e=P.est[modo];const l=UFS.map(u=>({uf:u,j:e[u][0],v:e[u][1],a:M.aprov(e[u])}));return{ok:l.filter(x=>x.j>=M.MIN).sort((a,b)=>b.a-a.a),fora:l.filter(x=>x.j<M.MIN)}}
 const l=Object.entries(P.jog).filter(([,p])=>p.el[modo]).map(([id,p])=>({n:p.n,uf:p.uf,r:p.el[modo][0],j:p.el[modo][1],v:p.el[modo][2],eu:id===eu?1:0,ex:p.ex})).sort((a,b)=>b.r-a.r).map((x,i)=>({...x,p:i+1}));
 const top=l.slice(0,20),me=l.find(x=>x.eu);if(me&&me.p>20)top.push(me);return{ok:top,tot:l.length}}
function guerra(){const c={},b={};P.dono.forEach((u,i)=>{c[u]=(c[u]||0)+1;const o=M.D.hex[i][2];b[o]=(b[o]||0)+1});
 return{dono:P.dono.map(u=>UFS.indexOf(u)),ufs:UFS,saldo:UFS.map(u=>({uf:u,q:c[u]||0,s:(c[u]||0)-b[u]})).sort((a,b)=>b.s-a.s),noites:P.noites.slice(0,6),dia:UFS.map(u=>({uf:u,j:P.dia[u][0],a:M.aprov(P.dia[u])})).filter(x=>x.j>=M.MIN).sort((a,b)=>b.a-a.a)}}
// ================= O Brasil decide (votação da semana)
const POP={SP:44,MG:21,RJ:16,BA:14,PR:11,RS:11,PE:9,CE:9,PA:8,SC:8,GO:7,MA:7,AM:4,ES:4,PB:4,RN:3,MT:4,AL:3,PI:3,DF:3,MS:3,SE:2,RO:2,TO:2,AC:1,AP:1,RR:1};
function urna(id){P.votos=P.votos||{};if(!P.votos[id]){const n=Q.pergunta(id).o.length,s=Q.semana(Date.now()),corre=s.id===id?Math.max(.15,(Date.now()-s.ini)/(7*Q.DIA)):1,v={};
  for(const u of UFS){const f=Array.from({length:n},()=>Math.random()**1.5+.08),t=f.reduce((a,b)=>a+b),q=POP[u]*14*corre*(.8+Math.random()*.4);v[u]=f.map(x=>Math.round(q*x/t))}P.votos[id]={v,quem:{}};salva()}return P.votos[id]} // votos de exemplo, sorteados
function decide(j,id){const ag=Date.now(),s=Q.semana(ag),pos=[0,1,2,3,4].map(k=>Q.semana(s.ini-k*7*Q.DIA+36e5));const w=pos.find(x=>x.id===id)||s,aberta=w.id===s.id,q=Q.pergunta(w.id),U=urna(w.id),e=U.quem[j.id];
 const soma=v=>v.SP.map((_,i)=>UFS.reduce((a,u)=>a+v[u][i],0)),passo=!aberta||(e&&e[1]!=null)?"mapa":e?"palpite":"voto";
 return{t:"decide",sem:w.id,p:q.p,o:q.o,falta:w.fim-ag,fim:w.fim,ini:w.ini,aberta,passo,meu:e?e[0]:null,palpite:e?e[1]:null,meuUf:e?e[2]:null,...(passo==="mapa"?{ufs:U.v,tot:soma(U.v),minv:Q.MINV}:{}),
  antes:pos.slice(1).map(x=>{const p=Q.pergunta(x.id),t=soma(urna(x.id).v);return{sem:x.id,fim:x.fim,p:p.p,l:p.o[t.indexOf(Math.max(...t))]}})}}
// ================= duelos
const online=new Set(),fila=[],salas={},figuras=new Map();
const manda=(j,o)=>{if(j&&j.ws)j.ws.envia(JSON.stringify(o))},todos=o=>online.forEach(j=>manda(j,o));
const ficha=(j,m)=>({n:j.n,uf:j.uf,robo:j.robo?1:0,r:j.robo?j.r:eloDe(j.id,m)});
function sai(j){const i=fila.indexOf(j);if(i>=0)fila.splice(i,1);if(j.cod&&salas[j.cod]===j){delete salas[j.cod]}j.cod=null}
function novoRobo(contra,modo){const uf=M.sorte(UFS.filter(u=>u!==contra.uf));return{robo:1,n:"Robô "+M.sorte(M.BOTS),uf,r:Math.max(1000,eloDe(contra.id,modo)-40+Math.floor(Math.random()*80))}}
class Duelo{
 constructor(a,b,modo,vale){this.j=[a,b];this.modo=modo;this.vale=vale;this.q=M.perguntas(modo);this.i=-1;this.pl=[[],[]];this.fim=false;this.rev=[0,0];
  [a,b].forEach((x,k)=>{if(!x.robo){x.duelo=this;x.lado=k;x.pronto=0}});
  this.cada((x,k)=>manda(x,{t:"vs",modo,vale,eu:ficha(this.j[k],modo),ele:ficha(this.j[1-k],modo)}));this.tm=setTimeout(()=>this.prox(),esp(2600))}
 cada(f){this.j.forEach((x,k)=>{if(!x.robo&&x.duelo===this)f(x,k)})}
 prox(){this.i++;if(this.i>=M.N)return this.acaba();const q=this.q[this.i];this.r=[null,null];this.aberta=true;this.t0=Date.now();const pub={...q.pub};
  if(q.pub.o!=="silhueta"&&q.cc){const k=crypto.randomBytes(9).toString("hex");figuras.set(k,q.cc);setTimeout(()=>figuras.delete(k),60000).unref();pub.img="/figura/"+k}
  this.cada(x=>{x.ws.ping();manda(x,{t:"q",i:this.i,ms:M.T,...pub})});
  this.j.forEach((x,k)=>{if(x.robo){const r=M.robo(q);this["b"+k]=setTimeout(()=>this.responde(k,r),esp(r.ms))}});
  this.tm=setTimeout(()=>this.mostra(),esp(M.T+450))}
 chega(j,m){if(!this.aberta||m.i!==this.i||this.r[j.lado])return;const q=this.q[this.i],ms=Math.min(M.T,Math.max(0,(Date.now()-this.t0)*RAPIDO-Math.min(250,j.ws.rtt||0)));
  if(q.tipo==="op"){if(![0,1,2,3].includes(m.o))return;this.responde(j.lado,{ms,o:m.o})}
  else{const x=+m.x,y=+m.y;if(!isFinite(x)||!isFinite(y)||Math.abs(x)>5000||Math.abs(y)>5000)return;this.responde(j.lado,{ms,x,y})}}
 responde(k,r){if(!this.aberta||this.r[k])return;this.r[k]=r;if(this.r[0]&&this.r[1])return this.mostra();const o=this.j[1-k];if(!o.robo)manda(o,{t:"ele-foi"})}
 mostra(){if(!this.aberta)return;this.aberta=false;clearTimeout(this.tm);clearTimeout(this.b0);clearTimeout(this.b1);const q=this.q[this.i],c=this.r.map(r=>M.corrige(q,r));c.forEach((x,k)=>this.pl[k].push(x));
  const s=this.pl.map(l=>l.reduce((a,x)=>a+x.pts,0));
  this.cada((x,k)=>manda(x,{t:"r",i:this.i,...M.gabarito(q),eu:c[k],ele:c[1-k],s:[s[k],s[1-k]]}));
  this.tm=setTimeout(()=>this.prox(),esp(q.tipo==="op"?1900:2600))}
 acaba(wo){if(this.fim)return;this.fim=true;[this.tm,this.b0,this.b1].forEach(clearTimeout);this.aberta=false;const s=this.pl.map(l=>l.reduce((a,x)=>a+x.pts,0));
  const res=wo!=null?(wo===0?[0,1]:[1,0]):s[0]===s[1]?[.5,.5]:s[0]>s[1]?[1,0]:[0,1];
  const el=this.j.map(x=>x.robo?{[this.modo]:x.r,geral:x.r}:{[this.modo]:eloDe(x.id,this.modo),geral:eloDe(x.id,"geral")});
  const dl=this.j.map((x,k)=>this.vale&&!x.robo?anota(x,this.modo,res[k],el[1-k],this.j[1-k].uf):null);if(this.vale)salva();
  this.cada((x,k)=>manda(x,{t:"fim",modo:this.modo,vale:this.vale,wo:wo!=null?1:0,res:res[k],s:[s[k],s[1-k]],eu:this.pl[k],ele:this.pl[1-k],nomes:this.q.map(q=>q.rot||q.nome),rating:dl[k],adv:ficha(this.j[1-k],this.modo),
   uf:(()=>{const l=ranking(this.modo,"estados").ok,p=l.findIndex(e=>e.uf===x.uf);return p<0?null:{p:p+1,de:l.length}})(),dia:P.dia[x.uf]}))}
 largou(j){if(!this.fim){j.duelo=null;this.acaba(j.lado)}else this.cada(x=>{if(x!==j)manda(x,{t:"sem-revanche"})});j.duelo=null}
 revanche(j){if(!this.fim)return;const o=this.j[1-j.lado];this.rev[j.lado]=1;if(o.robo||this.rev[1-j.lado])return void new Duelo(this.j[0],this.j[1],this.modo,false);if(o.duelo!==this)return manda(j,{t:"sem-revanche"});manda(o,{t:"quer-revanche"})}
}
const solta=j=>{sai(j);if(j.duelo)j.duelo.largou(j)};
setInterval(()=>{const t=Date.now();for(const a of fila.slice()){if(!fila.includes(a))continue;const esperou=(t-a.desde)*RAPIDO;
  const b=fila.find(x=>x!==a&&x.id!==a.id&&x.modo===a.modo&&(x.uf!==a.uf||esperou>4000));
  if(b){sai(a);sai(b);new Duelo(a,b,a.modo,true)}else if(esperou>10000&&!a.avisado){a.avisado=1;manda(a,{t:"ninguem"})}}},Math.max(40,esp(400))).unref();
const ACAO={
 entrar(j,m){if(typeof m.id!=="string"||!/^[\w-]{8,60}$/.test(m.id))return;j.id=m.id.startsWith("ex-")?"_"+m.id:m.id;j.uf=UFS.includes(m.uf)?m.uf:"SP";const p=P.jog[j.id];j.n=M.apelidoOk(m.n)?m.n:p?p.n:M.apelido();if(p){p.n=j.n;p.uf=j.uf;salva()}online.add(j);
  manda(j,{t:"oi",n:j.n,uf:j.uf,on:online.size,r:Object.fromEntries(Object.entries(p?p.el:{}).map(([k,e])=>[k,e[0]]))})},
 fila(j,m){if(!M.MODOS[m.modo])return;solta(j);j.modo=m.modo;j.desde=Date.now();j.avisado=0;if(m.robo)return void new Duelo(j,novoRobo(j,m.modo),m.modo,ROBO_VALE);fila.push(j)},
 sair(j){solta(j)},
 criar(j,m){if(!M.MODOS[m.modo])return;solta(j);let c;do c=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ"[crypto.randomInt(24)]).join("");while(salas[c]);j.cod=c;j.modo=m.modo;salas[c]=j;manda(j,{t:"sala",cod:c})},
 sala(j,m){const o=salas[String(m.cod).toUpperCase()];if(!o||o===j)return manda(j,{t:"sala-nao"});solta(j);sai(o);new Duelo(o,j,o.modo,false)},
 resp(j,m){if(j.duelo)j.duelo.chega(j,m)},
 revanche(j){if(j.duelo)j.duelo.revanche(j)},
 ranking(j,m){const modo=m.modo==="geral"||M.MODOS[m.modo]?m.modo:"geral";manda(j,{t:"ranking",modo,quem:m.quem==="estados"?"estados":"jogadores",...ranking(modo,m.quem,j.id)})},
 decide(j,m){manda(j,decide(j,m.sem))},
 votar(j,m){const s=Q.semana(Date.now()),n=Q.pergunta(s.id).o.length;if(m.sem===s.id&&Number.isInteger(m.op)&&m.op>=0&&m.op<n){const U=urna(s.id);if(!Object.hasOwn(U.quem,j.id)){U.quem[j.id]=[m.op,null,j.uf];U.v[j.uf][m.op]++;salva()}}manda(j,decide(j))},
 palpite(j,m){const s=Q.semana(Date.now()),n=Q.pergunta(s.id).o.length,U=urna(s.id),e=U.quem[j.id];if(m.sem===s.id&&e&&e[1]==null&&Number.isInteger(m.op)&&m.op>=0&&m.op<n){e[1]=m.op;salva()}manda(j,decide(j))},
 guerra(j){manda(j,{t:"guerra",...guerra()})},
 virar(j){const ex=M.diaExemplo();for(const u of UFS){const e=ex[u];P.dia[u][0]+=e[0];P.dia[u][1]+=e[1]}vira();manda(j,{t:"guerra",nova:1,...guerra()})},
 zerar(j){P.dono=M.inicio();P.noites=[];P.dia=zero();salva();manda(j,{t:"guerra",...guerra()})}};
// ================= páginas e WebSocket
const TIPO={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml"};
const base=JSON.stringify({ufs:M.D.ufs,modos:M.MODOS,de:M.DE,hex:M.D.hex.map(h=>[h[0],h[1],h[2],h[3],h[4]]),hexL:M.D.hexL,bicho:M.BICHO,jeito:M.JEITO,T:M.T,N:M.N});
const srv=http.createServer((q,r)=>{const u=new URL(q.url,"http://x").pathname;const ok=(b,t)=>{r.writeHead(200,{"Content-Type":t,"Cache-Control":"no-store"});r.end(b)};
 if(u==="/base.js")return ok("window.B="+base,TIPO[".js"]);
 if(u.startsWith("/figura/")){const c=figuras.get(u.slice(8));if(c)return ok(fs.readFileSync(path.join(FLAGS,c+".svg")),TIPO[".svg"])}
 const f={"/":"index.html","/app.js":"app.js","/estilo.css":"estilo.css"}[u];if(f)return ok(fs.readFileSync(path.join(PUB,f)),TIPO[path.extname(f)]);
 r.writeHead(404);r.end("nada aqui")});
srv.on("upgrade",(q,s)=>{const k=q.headers["sec-websocket-key"],o=q.headers.origin;if(!k||(o&&new URL(o).host!==q.headers.host))return s.destroy();
 s.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "+crypto.createHash("sha1").update(k+"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64")+"\r\n\r\n");s.setNoDelay(true);
 const quadro=(op,b)=>{b=Buffer.from(b||"");const h=b.length<126?Buffer.from([128|op,b.length]):b.length<65536?Buffer.from([128|op,126,b.length>>8,b.length&255]):(()=>{const x=Buffer.alloc(10);x[0]=128|op;x[1]=127;x.writeBigUInt64BE(BigInt(b.length),2);return x})();if(!s.destroyed)s.write(Buffer.concat([h,b]))};
 const ws={envia:t=>quadro(1,t),ping(){this.tp=Date.now();quadro(9)},rtt:0},j={ws};let buf=Buffer.alloc(0),saiu=false;
 const tchau=()=>{if(saiu)return;saiu=true;online.delete(j);j.ws=null;solta(j);s.destroy()};
 s.on("data",d=>{buf=Buffer.concat([buf,d]);while(buf.length>=6){const op=buf[0]&15;let n=buf[1]&127,p=2;if(!(buf[1]&128)||!(buf[0]&128)||n===127)return tchau();if(n===126){n=buf.readUInt16BE(2);p=4}if(n>4096)return tchau();if(buf.length<p+4+n)return;
   const mk=buf.subarray(p,p+4),b=Buffer.from(buf.subarray(p+4,p+4+n));for(let i=0;i<n;i++)b[i]^=mk[i&3];buf=buf.subarray(p+4+n);
   if(op===8)return tchau();if(op===10){if(ws.tp)ws.rtt=Date.now()-ws.tp;continue}if(op===9){quadro(10,b);continue}if(op!==1)continue;
   let m;try{m=JSON.parse(b.toString())}catch(e){continue}if(!m||typeof m!=="object"||!Object.hasOwn(ACAO,m.t)||(!j.id&&m.t!=="entrar"))continue;try{ACAO[m.t](j,m)}catch(e){console.error(m.t,e)}}});
 s.on("close",tchau);s.on("error",tchau)});
srv.listen(PORTA,"127.0.0.1",()=>console.log("Divisa em http://localhost:"+PORTA));
