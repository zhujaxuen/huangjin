// Regras do duelo, sem nada de rede: perguntas, pontos, rating, robô e a guerra das divisas.
// Fila, salas e placar ficam em nucleo.js; a rede, em servidor.js (aqui) e worker.mjs (Cloudflare).
const D=require("./dados.json");
const T=8000,N=5; // 8 s por pergunta, 5 perguntas
const MODOS={
 cidades:{n:"Cidades do Brasil",s:"As 319 com 100 mil habitantes ou mais",tipo:"br"},
 todas:{n:"Todas as cidades",s:"Os 5.568 municípios, com a sigla do estado",tipo:"br"},
 capitais:{n:"Capitais do mundo",s:"O país aparece, você acha a capital",tipo:"op"},
 silhuetas:{n:"Silhuetas",s:"Reconheça o país pela forma",tipo:"op"},
 bandeiras:{n:"Bandeiras",s:"De que país é a bandeira?",tipo:"op"},
 mistura:{n:"Mistura",s:"Uma pergunta de cada modalidade",tipo:"mx"}};
MODOS.todas.s="Os "+D.cidades.length.toLocaleString("pt-BR")+" municípios, com a sigla do estado";
const sorte=a=>a[Math.floor(Math.random()*a.length)];
const baralha=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const GRANDES=D.cidades.filter(c=>c[2]>=100000);
const xy=(m,lon,lat)=>{const p=D.proj[m];return[p[0]*lon+p[1],p[2]*lat+p[3]]};
const ll=(m,x,y)=>{const p=D.proj[m];return[(x-p[1])/p[0],(y-p[3])/p[2]]};
const km=(a,b)=>{const r=Math.PI/180,dl=(b[1]-a[1])*r,dn=(b[0]-a[0])*r,h=Math.sin(dl/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dn/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(h)))};
// ---- perguntas. "pub" vai para o navegador; o resto (a resposta) fica no servidor.
const cid=(c,uf)=>({tipo:"br",tam:c[2],alvo:[c[3],c[4]],nome:c[0]+" ("+c[1]+")",pub:{tipo:"br",tit:c[0],sub:uf?D.ufs[c[1]].n:""}});
const opc=(c,lista,extra)=>{const o=baralha(baralha(lista.filter(x=>x.r===c.r&&x.cc!==c.cc)).slice(0,3).concat([c]));return{tipo:"op",dif:c.dif,certa:o.indexOf(c),nome:c.n,rot:c.pais?c.n+" ("+c.pais+")":c.n,pais:c.pais||c.n,cc:c.cc,pub:{tipo:"op",op:o.map(x=>x.n),...extra}}};
const GERA={
 cidades:n=>baralha(GRANDES).slice(0,n).map(c=>cid(c)).sort((a,b)=>b.tam-a.tam),
 todas:n=>baralha(D.cidades).slice(0,n).map(c=>cid(c,1)).sort((a,b)=>b.tam-a.tam),
 capitais:n=>baralha(D.capitais).slice(0,n).sort((a,b)=>a.dif-b.dif).map(c=>opc(c,D.capitais,{o:"capital",pais:c.pais})),
 silhuetas:n=>baralha(D.sil).slice(0,n).sort((a,b)=>a.dif-b.dif).map(c=>opc(c,D.sil,{o:"silhueta",d:c.d})),
 bandeiras:n=>baralha(D.paises).slice(0,n).sort((a,b)=>a.dif-b.dif).map(c=>opc(c,D.paises,{o:"bandeira"})),
 mistura:()=>baralha(["cidades","todas","capitais","silhuetas","bandeiras"]).map(m=>GERA[m](1)[0])};
const pais=q=>q.pais||q.nome;
const perguntas=m=>{let l;do l=GERA[m](N);while(new Set(l.map(pais)).size<N);return l};
// ---- pontos: 200 na hora, caindo até 100 no fim do tempo; no mapa, multiplica pela pontaria.
const PONT={br:[30,1000]}; // km: até 30 vale tudo; de 1.000 em diante, zero
const tempo=ms=>200-100*Math.min(1,Math.max(0,ms/T));
const mira=(t,d)=>{const[a,b]=PONT[t];return d<=a?1:Math.max(0,1-(d-a)/(b-a))**1.5};
function corrige(q,r){ // r={ms,x,y} ou {ms,o}
 if(!r)return{pts:0};
 if(q.tipo==="op"){const ok=r.o===q.certa;return{pts:ok?Math.round(tempo(r.ms)):0,ok,o:r.o,ms:r.ms}}
 const d=km(ll(q.tipo,r.x,r.y),q.alvo);return{pts:Math.round(tempo(r.ms)*mira(q.tipo,d)),km:Math.round(d),x:r.x,y:r.y,ms:r.ms}}
const gabarito=q=>q.tipo==="op"?{certa:q.certa,nome:q.nome}:{xy:xy(q.tipo,...q.alvo).map(v=>+v.toFixed(1)),nome:q.nome};
// ---- robô: quatro níveis; sabe a resposta e erra por sorteio
const normal=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
const BOTS=["Caju","Pequi","Umbu","Jabuticaba","Açaí","Cupuaçu","Pitanga","Graviola","Bacuri","Cajá","Goiaba","Mangaba"];
// níveis (decisão do usuário): erra = parte das perguntas que ele erra, em média; ms = tempo típico de resposta; km = mira no mapa quando acerta; longe = distância quando erra.
// peso = quanto o erro se concentra nas difíceis (fáceis, médias, difíceis). O "deus" só erra nas difíceis, e nem sempre.
const NIVEIS={
 facil:{n:"Fácil",erra:.40,ms:4700,km:110,longe:[350,1000],peso:[.6,1,1.5],r:900},
 medio:{n:"Médio",erra:.25,ms:3800,km:70,longe:[300,900],peso:[.4,1,1.7],r:1150},
 dificil:{n:"Difícil",erra:.10,ms:2900,km:35,longe:[250,700],peso:[.2,.8,2],r:1450},
 deus:{n:"Deus",erra:.05,ms:2100,km:15,longe:[200,500],peso:[0,0,1],r:1800}};
const difi=q=>q.tipo==="op"?q.dif||0:q.pub.sub?(q.tam>=100000?0:q.tam>=25000?1:2):q.tam>=500000?0:q.tam>=200000?1:2;
// quanto de cada dificuldade existe em cada tipo de pergunta: é o que faz a média bater com "erra"
const parte=l=>[0,1,2].map(d=>l.filter(x=>difi(x)===d).length/l.length),PARTE={cidades:parte(GRANDES.map(c=>cid(c))),todas:parte(D.cidades.map(c=>cid(c,1)))};
for(const[k,l]of[["capital",D.capitais],["silhueta",D.sil],["bandeira",D.paises]])PARTE[k]=[0,1,2].map(d=>l.filter(x=>(x.dif||0)===d).length/l.length);
const chance=(q,nv)=>{const N=NIVEIS[nv],p=PARTE[q.tipo==="op"?q.pub.o:q.pub.sub?"todas":"cidades"];return Math.min(.95,N.erra*N.peso[difi(q)]/p.reduce((a,x,d)=>a+x*N.peso[d],0))};
function robo(q,nv="medio"){const N=NIVEIS[nv],errou=Math.random()<chance(q,nv),ms=Math.min(7600,Math.max(1000,N.ms*(.9+.12*difi(q))*(errou?1.2:1)*Math.exp(normal()*.2)));
 if(q.tipo==="op")return{ms,errou,o:errou?(q.certa+1+Math.floor(Math.random()*3))%4:q.certa};
 const d=errou?N.longe[0]+Math.random()*(N.longe[1]-N.longe[0]):Math.min(N.longe[0]*.8,N.km*Math.exp(normal()*.5)),a=Math.random()*6.2832;
 const lat=q.alvo[1]+d*Math.sin(a)/111.3,lon=q.alvo[0]+d*Math.cos(a)/(111.3*Math.max(.3,Math.cos(q.alvo[1]*Math.PI/180)));
 const p=xy(q.tipo,lon,lat);return{ms,errou,x:+p[0].toFixed(1),y:+p[1].toFixed(1)}}
// ---- apelidos sorteados (sem texto livre: nada para moderar)
const BICHO=["Capivara","Onça","Tucano","Arara","Quati","Tatu","Jacaré","Boto","Sagui","Tamanduá","Calango","Bem-te-vi","Jabuti","Ariranha","Siriema","Lobo-guará","Preguiça","Carcará","Muriqui","Paca"];
const JEITO=["Veloz","Feliz","Valente","Errante","Elegante","Gentil","Feroz","Audaz","Sagaz","Tenaz","Radiante","Imbatível","Confiante","Persistente","Genial","Fenomenal"];
const apelido=()=>sorte(BICHO)+" "+sorte(JEITO);
const apelidoOk=s=>{if(typeof s!=="string")return false;const i=s.lastIndexOf(" ");return BICHO.includes(s.slice(0,i))&&JEITO.includes(s.slice(i+1))};
// ---- rating: começa em 1200, mexe mais nos 20 primeiros duelos
const elo=(a,b,res,j)=>{const g=Math.round((j<20?40:16)*(res-1/(1+10**((b-a)/400))));return res===1?Math.max(1,g):g};
// aproveitamento com freio: 10 duelos "de mentira" a 50%, para 1 vitória em 1 duelo não virar 100%
const aprov=([j,v])=>(v+5)/(j+10);
const MIN=10; // duelos para o estado entrar no ranking e na guerra do dia
// ---- a guerra: cada hexágono tem um dono; toda noite, quem jogou melhor avança sobre o vizinho
const DE={AC:"do",AL:"de",AM:"do",AP:"do",BA:"da",CE:"do",DF:"do",ES:"do",GO:"de",MA:"do",MG:"de",MS:"do",MT:"do",PA:"do",PB:"da",PE:"de",PI:"do",PR:"do",RJ:"do",RN:"do",RO:"de",RR:"de",RS:"do",SC:"de",SE:"de",SP:"de",TO:"do"};
const inicio=()=>D.hex.map(h=>h[2]);
function virada(dono,dia){dono=dono.slice();const ap={};for(const u in dia)if(dia[u][0]>=MIN)ap[u]=aprov(dia[u]);
 const pares=new Set();D.hex.forEach((h,i)=>h[3].forEach(j=>{const a=dono[i],b=dono[j];if(ap[a]!=null&&ap[b]!=null&&ap[a]>ap[b])pares.add(a+">"+b)}));
 const lista=[...pares].map(p=>{const[g,q]=p.split(">");return{g,q,dif:ap[g]-ap[q]}}).filter(p=>p.dif>=.02).sort((a,b)=>b.dif-a.dif);
 const mudou=new Set(),tomadas=[],resta={}; // ninguém perde mais de 8% do território numa noite: estado pequeno não some
 dono.forEach(u=>resta[u]=(resta[u]||0)+1);for(const u in resta)resta[u]=Math.max(1,Math.round(resta[u]*.08));
 for(const p of lista){let n=Math.min(6,1+Math.floor(p.dif*25));
  while(n-->0&&resta[p.q]>0){let best=-1,bv=0;D.hex.forEach((h,i)=>{if(dono[i]!==p.q||h[5]||mudou.has(i))return;const viz=h[3].filter(j=>dono[j]===p.g).length;if(!viz)return;
    const v=viz*2+Math.min(3,h[6]/150000)+Math.random()*.5;if(v>bv){bv=v;best=i}});
   if(best<0)break;dono[best]=p.g;mudou.add(best);resta[p.q]--;tomadas.push({i:best,g:p.g,q:p.q})}}
 const manchetes=tomadas.filter(t=>D.hex[t.i][4]).sort((a,b)=>D.hex[b.i][6]-D.hex[a.i][6]).slice(0,5).map(t=>({g:t.g,q:t.q,cid:D.hex[t.i][4],txt:D.ufs[t.g].n+(D.hex[t.i][2]===t.g?" retoma ":" toma ")+D.hex[t.i][4]+" "+DE[t.q]+" "+D.ufs[t.q].n}));
 return{dono,tomadas,manchetes}}
// ---- dados de exemplo (só no protótipo): um dia de duelos entre estados
const PESO={SP:9,MG:6,RJ:5,BA:4,PR:4,RS:4,PE:3,CE:3,SC:3,GO:3,PA:2,DF:2,AM:2,ES:2,PB:2,RN:2,MA:2};
function diaExemplo(){const r={};for(const u in D.ufs){const j=Math.round((8+Math.random()*22)*(PESO[u]||1)),f=.5+normal()*.09;r[u]=[j,Math.round(j*Math.min(.8,Math.max(.2,f)))]}return r}
module.exports={NIVEIS,chance,D,T,N,MODOS,DE,BOTS,MIN,perguntas,corrige,gabarito,robo,apelido,apelidoOk,elo,aprov,inicio,virada,diaExemplo,sorte,normal,km,ll,xy,tempo,mira,BICHO,JEITO};
