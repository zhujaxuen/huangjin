// Testa as regras e um duelo ao vivo entre dois jogadores de verdade (2 conexões), 25x mais rápido. Uso: node duelo/teste.js
const{spawn}=require("child_process"),fs=require("fs"),os=require("os"),path=require("path"),M=require("./motor.js"),D=M.D;let falhas=0;
const ok=(c,t)=>{console.log((c?"ok   ":"FALHA ")+t);if(!c)falhas++};const esp=ms=>new Promise(r=>setTimeout(r,ms));
// regras
const cid=n=>D.cidades.find(c=>c[0]===n),pet=cid("Petrolina"),jua=D.cidades.find(c=>c[0]==="Juazeiro"&&c[1]==="BA");
const dd=M.km([pet[3],pet[4]],[jua[3],jua[4]]);ok(dd<8,"Petrolina e Juazeiro são vizinhas ("+dd.toFixed(1)+" km)");
const sp=cid("São Paulo"),rj=cid("Rio de Janeiro"),dr=M.km([sp[3],sp[4]],[rj[3],rj[4]]);ok(Math.abs(dr-360)<15,"São Paulo a Rio: "+dr.toFixed(0)+" km (real: cerca de 360)");
const q={tipo:"br",alvo:[pet[3],pet[4]]},p=M.xy("br",...q.alvo);
ok(M.corrige(q,{ms:0,x:p[0],y:p[1]}).pts===200,"na mosca e na hora = 200");ok(M.corrige(q,{ms:8000,x:p[0],y:p[1]}).pts===100,"na mosca no último segundo = 100");
ok(M.corrige(q,{ms:1000,x:p[0],y:p[1]}).pts>M.corrige(q,{ms:2000,x:p[0],y:p[1]}).pts,"mesma pontaria: o mais rápido ganha");ok(M.corrige(q,{ms:0,x:p[0]+400,y:p[1]}).pts===0,"muito longe = 0");ok(M.corrige(q,null).pts===0,"sem resposta = 0");
for(const m in M.MODOS){let bom=true;for(let i=0;i<300;i++){const l=M.perguntas(m);if(l.length!==5||new Set(l.map(x=>x.pais||x.nome)).size!==5)bom=false;for(const x of l){if(JSON.stringify(x.pub).includes('"alvo"')||x.pub.certa!=null||x.pub.cc)bom=false;if(x.tipo==="op"&&(new Set(x.pub.op).size!==4||x.pub.op[x.certa]!==x.nome))bom=false}}ok(bom,"300 sorteios de "+m+": 5 perguntas diferentes, sem entregar a resposta")}
ok(M.perguntas("cidades").every(x=>x.tam>=1e5),"Cidades do Brasil só tem 100 mil ou mais");
{let d=M.inicio(),capOk=true,tot=0;for(let k=0;k<30;k++){const v=M.virada(d,M.diaExemplo());d=v.dono;tot+=v.tomadas.length}D.hex.forEach((h,i)=>{if(h[5]&&d[i]!==h[2])capOk=false});ok(capOk,"30 noites de guerra: nenhuma capital caiu ("+tot+" regiões mudaram de mão)");
 const so={BA:[50,40],MG:[50,10]},v=M.virada(M.inicio(),so);ok(v.tomadas.length>0&&v.tomadas.every(t=>t.g==="BA"&&t.q==="MG"),"só quem jogou bastante ataca ou é atacado: "+(v.manchetes[0]||{}).txt)}
{const n=2000;let s={};for(const m of["cidades","todas","capitais","silhuetas","bandeiras"]){let t=0;for(let i=0;i<n;i++)for(const x of M.perguntas(m))t+=M.corrige(x,M.robo(x)).pts;s[m]=Math.round(t/n)}console.log("     robô faz em média (de 1000):",JSON.stringify(s))}
{const Q=require("./decide.js"),s=x=>Q.semana(Date.parse(x)).id;ok(s("2027-01-10T23:59:59-03:00")==="2027-01-04"&&s("2027-01-11T00:00:00-03:00")==="2027-01-11","domingo 23h59 ainda é a semana; segunda 0h já é outra");ok(Q.S.length===52&&Q.S.every(q=>new Date("2027-"+q[0]+"T00:00Z").getUTCDay()===1&&q[2].length>=2&&q[2].length<=8),"52 perguntas, todas em segundas-feiras")}
// ao vivo
const arq=path.join(os.tmpdir(),"divisa-teste-"+process.pid+".db"),porta=8199,sv=spawn(process.execPath,[path.join(__dirname,"servidor.js")],{env:{...process.env,PORT:porta,PLACAR:arq,RAPIDO:25},stdio:["ignore","pipe","inherit"]});
const liga=(id,uf)=>new Promise(r=>{const w=new WebSocket("ws://localhost:"+porta),j={w,m:[],on:{}};w.onopen=()=>{j.manda({t:"entrar",id,uf});r(j)};j.manda=o=>w.send(JSON.stringify(o));w.onmessage=e=>{const o=JSON.parse(e.data);j.m.push(o);if(o.t==="p")return j.manda({t:"p"});if(j.on[o.t])j.on[o.t](o)};j.espera=async(t,ms=6000)=>{const i=Date.now();while(Date.now()-i<ms){const k=j.m.findIndex(x=>x.t===t);if(k>=0)return j.m.splice(k,1)[0];await esp(5)}throw new Error("não chegou: "+t)}});
(async()=>{await new Promise(r=>sv.stdout.once("data",r));
 const a=await liga("teste-aaaa","PR"),b=await liga("teste-bbbb","BA");await a.espera("oi");await b.espera("oi");let vaza=false;
 // A responde sempre no centro certo? Não sabe a resposta: responde rápido; B responde errado de propósito
 for(const j of[a,b])j.on.q=o=>{if("certa"in o||"xy"in o||"cc"in o||/\/[a-z]{2}\.svg/.test(o.img||""))vaza=true;setTimeout(()=>j.manda(o.tipo==="op"?{t:"resp",i:o.i,o:0}:{t:"resp",i:o.i,x:j===a?600:-900,y:500}),j===a?20:40)};
 a.manda({t:"fila",modo:"cidades"});b.manda({t:"fila",modo:"cidades"});const va=await a.espera("vs"),vb=await b.espera("vs");ok(va.ele.uf==="BA"&&vb.ele.uf==="PR"&&!va.ele.robo,"os dois se acharam na fila (PR x BA)");
 const fa=await a.espera("fim"),fb=await b.espera("fim");ok(fa.s[0]===fb.s[1]&&fa.s[1]===fb.s[0],"o placar é o mesmo dos dois lados: "+fa.s.join(" x "));ok(fa.res+fb.res===1&&fa.rating.g===-fb.rating.g,"um ganha, outro perde: rating "+fa.rating.novo+" e "+fb.rating.novo);ok(!vaza,"nenhuma pergunta levou a resposta junto");
 a.manda({t:"ranking",modo:"cidades",quem:"jogadores"});const rk=await a.espera("ranking");ok(rk.ok.some(x=>x.eu),"o jogador aparece no ranking");
 a.manda({t:"revanche"});await b.espera("quer-revanche");b.manda({t:"revanche"});await a.espera("vs");const f2=await a.espera("fim");ok(f2.vale===false&&!f2.rating,"revanche acontece e não vale rating");
 a.manda({t:"criar",modo:"mistura"});const s=await a.espera("sala");b.m.length=0;b.manda({t:"sala",cod:s.cod});ok((await b.espera("vs")).modo==="mistura","amigo entra com o código da sala");
 b.w.close();const wo=await a.espera("fim");ok(wo.wo&&wo.res===1,"se o outro sai no meio, quem ficou vence");
 a.m.length=0;a.manda({t:"fila",modo:"capitais"});await a.espera("ninguem");ok(!a.m.some(x=>x.t==="vs"),"fila vazia: avisa, e nenhum robô entra sozinho");a.manda({t:"fila",modo:"capitais",robo:1});ok((await a.espera("vs")).ele.robo===1,"treino pedido: entra o robô, identificado");await a.espera("fim");
 // O Brasil decide
 a.m.length=0;a.manda({t:"decide"});let d=await a.espera("decide");ok(d.passo==="voto"&&!d.ufs,"antes de votar, o mapa não aparece");const ag=Date.now();ok(d.falta>0&&d.falta<=7*864e5&&new Date(d.fim-108e5).getUTCDay()===1,"a semana fecha na virada de domingo para segunda");
 a.manda({t:"votar",sem:d.sem,op:9});ok((await a.espera("decide")).passo==="voto","opção que não existe é recusada");a.manda({t:"votar",sem:d.antes[0].sem,op:0});ok((await a.espera("decide")).passo==="voto","semana encerrada não recebe voto");
 a.manda({t:"votar",sem:d.sem,op:1});d=await a.espera("decide");ok(d.passo==="palpite"&&!d.ufs,"depois do voto vem o palpite");a.manda({t:"palpite",sem:d.sem,op:0});d=await a.espera("decide");const n1=d.tot.reduce((x,y)=>x+y);ok(d.passo==="mapa"&&d.meu===1&&d.palpite===0,"depois do palpite, o mapa");
 a.manda({t:"votar",sem:d.sem,op:0});d=await a.espera("decide");ok(d.meu===1&&d.tot.reduce((x,y)=>x+y)===n1,"segundo voto não conta");a.manda({t:"decide",sem:d.antes[0].sem});d=await a.espera("decide");ok(!d.aberta&&!!d.ufs,"semana anterior mostra o mapa final");
 a.w.send("lixo{");a.manda({t:"constructor"});a.manda({t:"resp",i:0,x:"abc"});a.manda({t:"guerra"});const g=await a.espera("guerra");ok(g.dono.length===D.hex.length,"mensagem estranha não derruba o servidor");
 a.w.close();sv.kill();await esp(200);for(const x of["","-wal","-shm"])fs.rmSync(arq+x,{force:true});console.log(falhas?falhas+" falha(s)":"Tudo certo");process.exit(falhas?1:0)})().catch(e=>{console.error("FALHA",e);sv.kill();process.exit(1)});
