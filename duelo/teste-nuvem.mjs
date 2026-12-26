// Testa o duelo no motor de verdade da Cloudflare (workerd), aqui no computador, sem conta e sem enviar nada.
// Antes: node duelo/montar.js e, em outro terminal, na pasta duelo/: wrangler dev --port 8110. Uso: node duelo/teste-nuvem.mjs [endereço]
const H=process.argv[2]||"http://127.0.0.1:8110",esp=ms=>new Promise(r=>setTimeout(r,ms)),z=Date.now().toString(36);let falhas=0;const ok=(c,t)=>{console.log((c?"ok   ":"FALHA ")+t);if(!c)falhas++};
if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(H))throw new Error("só neste computador: os duelos de teste sujariam o ranking de verdade");
const lista=[];const liga=(id,uf,ip,jogo)=>new Promise((r,x)=>{const w=new WebSocket(H.replace("http","ws")+"/ws",{headers:{Origin:H,"CF-Connecting-IP":ip}}),j={w,m:[],on:{},atraso:[],manda:o=>w.readyState===1&&w.send(JSON.stringify(o)),async espera(t,ms=9000){const i=Date.now();while(Date.now()-i<ms){const k=j.m.findIndex(o=>o.t===t);if(k>=0)return j.m.splice(k,1)[0];await esp(5)}throw new Error("não chegou: "+t+" ("+id+")")}};
 w.onmessage=e=>{const o=JSON.parse(e.data);if(o.t==="p")return j.manda({t:"p"});j.m.push(o);if(j.on[o.t])j.on[o.t](o)};w.onclose=()=>j.fim=true;w.onerror=()=>x(new Error("não ligou: "+id));w.onopen=()=>{lista.push(j);j.manda({t:"entrar",id:"nuvem-"+z+"-"+id,uf,jogo});r(j)}});
const joga=(j,d)=>{j.on.q=o=>{if(o.img)j.img=o.img;setTimeout(()=>j.manda(o.tipo==="op"?{t:"resp",i:o.i,o:0}:{t:"resp",i:o.i,x:500,y:500}),d)};return j};
try{
 const pg=await fetch(H+"/"),tx=await pg.text();ok(pg.status===200&&tx.includes("Divisa"),"a página abre");ok((await fetch(H+"/base.js")).status===200&&(await fetch(H+"/app.js")).status===200,"os scripts abrem");
 ok((await fetch(H+"/bandeiras/br.svg")).status===404,"a pasta de bandeiras é fechada");ok((await fetch(H+"/ws")).status===403,"/ws só aceita jogador vindo do próprio site");ok((await fetch(H+"/figura/nada")).status===404,"figura que não existe: 404");
 await new Promise(r=>{const w=new WebSocket(H.replace("http","ws")+"/ws",{headers:{Origin:"https://outro.test"}});w.onopen=()=>{ok(false,"outro site é recusado");r()};w.onerror=()=>{ok(true,"outro site é recusado");r()}});
 const a=joga(await liga("aaaa","PR","1.1.1.1"),700),b=joga(await liga("bbbb","BA","2.2.2.2"),900);await a.espera("oi");await b.espera("oi");
 // três duelos ao mesmo tempo no mesmo servidor, um deles com queda
 const c=joga(await liga("cccc","SP","3.3.3.3"),800),d=joga(await liga("dddd","MG","4.4.4.4"),800),e=joga(await liga("eeee","CE","5.5.5.5"),800),g=joga(await liga("gggg","PE","6.6.6.6"),800);
 const par=(x,y,modo)=>{x.manda({t:"fila",modo});y.manda({t:"fila",modo})};par(a,b,"bandeiras");par(c,d,"cidades");par(e,g,"capitais");
 const p1=(async()=>{await a.espera("r",20000);const r=await fetch(H+a.img),t=await r.text();ok(r.status===200&&r.headers.get("content-type")==="image/svg+xml"&&t.includes("<svg")&&!t.includes("flag-icons"),"a bandeira chega, sem o nome do país");const[f,h]=[await a.espera("fim",80000),await b.espera("fim")];ok(f.eu.length===5&&f.s[0]===h.s[1]&&f.s[1]===h.s[0],"duelo inteiro, com o mesmo placar dos dois lados");ok(f.vale&&!!f.rating,"e conta no ranking"+(f.vale?"":" (motivo: "+f.motivo+")"))})();
 const p2=(async()=>{const f=await c.espera("fim",80000);await d.espera("fim");ok(f.eu.length===5,"duelo de clicar no mapa, ao mesmo tempo")})();
 const p3=(async()=>{await e.espera("r",20000);e.w.close();await g.espera("ele-caiu");await esp(1500);const e2=joga(await liga("eeee","CE","5.5.5.5",1),800);const v=await e2.espera("volta");ok(v.ele.uf==="PE"&&v.s.length===2,"quem caiu volta ao mesmo duelo");await g.espera("ele-voltou");const f=await e2.espera("fim",80000);ok(!f.wo&&f.eu.length===5,"e termina o duelo")})();
 await Promise.all([p1,p2,p3]);
 // votação
 const v=await liga("voto","RJ","7.7.7.7");v.manda({t:"decide"});const q=await v.espera("decide");ok(q.o.length>=2&&q.falta>0,"a pergunta da semana chega: "+q.p);v.manda({t:"votar",sem:q.sem,op:0});let r=await v.espera("decide");ok(r.passo==="palpite","o voto entra");v.manda({t:"palpite",sem:q.sem,op:0});r=await v.espera("decide");ok(r.ufs.RJ[0]>=1,"o voto aparece no mapa");
 // o servidor dorme sem ninguém e acorda com tudo guardado
 const total=r.tot[0];for(const j of lista)j.w.close();await esp(13000);
 const n=await liga("voto","RJ","7.7.7.7");n.manda({t:"decide"});r=await n.espera("decide");ok(r.tot[0]===total&&r.passo!=="voto","depois de dormir, o voto continua lá");n.manda({t:"ranking",modo:"bandeiras",quem:"jogadores"});const k=(await n.espera("ranking")).ok;ok(k.length>=2&&!JSON.stringify(k).includes("nuvem-"),"e o ranking também, sem mostrar a chave de ninguém");
}catch(x){falhas++;console.error("FALHA",x)}
for(const j of lista)j.w.close();console.log(falhas?falhas+" falha(s)":"Tudo certo");process.exit(falhas?1:0);
