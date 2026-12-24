// Gera duelo/dados.json (cidades, capitais, silhuetas, bandeiras e o mapa em hexágonos). Uso: node duelo/gerar.js
// Fontes: IBGE (nomes dos municípios e população do Censo 2022) e Wikidata (coordenadas da sede, CC0). O resto sai de data/.
const fs=require("fs"),path=require("path"),R=path.join(__dirname,".."),vm=require("vm");
const UA={headers:{"User-Agent":"Mozilla/5.0 (compatible; script de dados)",Accept:"application/json"}};
const pega=async u=>{const r=await fetch(u,UA);if(!r.ok)throw new Error(r.status+" "+u);return r.json()};
const le=(f,k)=>vm.runInNewContext(fs.readFileSync(path.join(R,f),"utf8").replace(/\bconst /g,"var ")+";("+k+")",{window:{}});
const UF={11:"RO",12:"AC",13:"AM",14:"RR",15:"PA",16:"AP",17:"TO",21:"MA",22:"PI",23:"CE",24:"RN",25:"PB",26:"PE",27:"AL",28:"SE",29:"BA",31:"MG",32:"ES",33:"RJ",35:"SP",41:"PR",42:"SC",43:"RS",50:"MS",51:"MT",52:"GO",53:"DF"};
// polígonos dos estados (path com "M x y l dx dy ... z")
const aneis=d=>d.split("M").slice(1).map(s=>{const n=s.match(/-?\d+(\.\d+)?/g).map(Number);const r=[[n[0],n[1]]];for(let i=2;i<n.length;i+=2)r.push([r[r.length-1][0]+n[i],r[r.length-1][1]+n[i+1]]);return r});
const dentro=(rs,x,y)=>{let k=false;for(const r of rs)for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[c,e]=r[j];if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)k=!k}return k};
const reta=ps=>{const n=ps.length,mx=ps.reduce((s,p)=>s+p[0],0)/n,my=ps.reduce((s,p)=>s+p[1],0)/n;const a=ps.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/ps.reduce((s,p)=>s+(p[0]-mx)**2,0);return[a,my-a*mx]};
(async()=>{
 const[mun,pop,wd]=await Promise.all([
  pega("https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado"),
  pega("https://apisidra.ibge.gov.br/values/t/4709/n6/all/v/93/p/2022?formato=json"),
  pega("https://query.wikidata.org/sparql?format=json&query="+encodeURIComponent("SELECT ?c ?p WHERE { ?m wdt:P1585 ?c; wdt:P625 ?p. }"))]);
 const hab={};pop.slice(1).forEach(r=>hab[r.D1C]=+r.V);
 const coo={};wd.results.bindings.forEach(b=>{const m=b.p.value.match(/Point\((-?[\d.]+) (-?[\d.]+)\)/);if(m&&!coo[b.c.value])coo[b.c.value]=[+m[1],+m[2]]});
 const P=le("data/brp.js","D"),est={};P.forEach(r=>est[r[6].slice(-2)]={n:r[0],d:r[4],r:aneis(r[4])});
 // lugar da sigla: o ponto de dentro do estado mais longe das bordas
 for(const u in est){const e=est[u],pts=e.r.flat(),X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);let m=-1;
  for(let i=1;i<40;i++)for(let j=1;j<40;j++){const x=x0+(x1-x0)*i/40,y=y0+(y1-y0)*j/40;if(!dentro(e.r,x,y))continue;let d=1e9;for(const r of e.r)for(let a=0,b=r.length-1;a<r.length;b=a++){const ax=r[a][0]/1.5,ay=r[a][1],bx=r[b][0]/1.5,by=r[b][1],px=x/1.5,l=(bx-ax)**2+(by-ay)**2,k=l?Math.max(0,Math.min(1,((px-ax)*(bx-ax)+(y-ay)*(by-ay))/l)):0;d=Math.min(d,Math.hypot(ax+k*(bx-ax)-px,ay+k*(by-ay)-y))}if(d>m){m=d;e.c=[Math.round(x),Math.round(y)]}}}
 // projeção linear do mapa do Brasil, achada pelas capitais
 const CAP={};le("data/brc.js","D").forEach(r=>CAP[r[6].slice(-2)]=[r[0],r[7]]);
 const cidades=mun.map(m=>{const id=String(m["municipio-id"]),q=coo[id];return{id,n:m["municipio-nome"],uf:UF[id.slice(0,2)],p:hab[id]||0,lon:q&&q[0],lat:q&&q[1]}});
 const sem=cidades.filter(c=>c.lon==null||!c.p);
 const caps=Object.entries(CAP).map(([u,[n,xy]])=>[cidades.find(c=>c.uf===u&&c.n===n),xy]);
 const A=reta(caps.map(([c,p])=>[c.lon,p[0]])),B=reta(caps.map(([c,p])=>[c.lat,p[1]]));
 const pj=c=>[A[0]*c.lon+A[1],B[0]*c.lat+B[1]];
 console.log("projeção",A,B,"erro máx. capitais px",Math.max(...caps.map(([c,p])=>Math.hypot(pj(c)[0]-p[0],pj(c)[1]-p[1]))).toFixed(1));
 // confere: a cidade cai dentro (ou a até 4 px) do próprio estado
 const perto=(rs,x,y)=>{for(let r=0;r<=5;r++)for(let k=0;k<12;k++)if(dentro(rs,x+r*Math.cos(k/12*6.283),y+r*Math.sin(k/12*6.283)))return true;return false};
 const ruins=[],boas=[];cidades.forEach(c=>{if(c.lon==null||!c.p)return;const[x,y]=pj(c);(perto(est[c.uf].r,x,y)?boas:ruins).push(c)});
 console.log("municípios",cidades.length,"sem dado",sem.map(c=>c.n+"/"+c.uf).join(", ")||0,"fora do estado",ruins.map(c=>c.n+"/"+c.uf+" "+c.lon+","+c.lat).join("; ")||0);
 const gr=boas.filter(c=>c.p>=100000);console.log("com 100 mil ou mais",gr.length,"no Censo:",cidades.filter(c=>c.p>=100000).length);
 const dup=new Set(gr.map(c=>c.n).filter((n,i,a)=>a.indexOf(n)!==i));console.log("nomes repetidos entre as grandes",[...dup]);
 // hexágonos (~75 km de largura)
 const kmpx=111.32/Math.abs(B[0]),W=75/kmpx,H=W*2/Math.sqrt(3),hx=[],chave={};
 for(let l=0;l*H*.75<1010;l++)for(let k=0;k*W<1010;k++){const x=k*W+(l%2?W/2:0),y=l*H*.75;const v={};
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const px=x+i*W/7,py=y+j*H/8;for(const u in est)if(dentro(est[u].r,px,py)){v[u]=(v[u]||0)+1;break}}
  const t=Object.entries(v).sort((a,b)=>b[1]-a[1]),tot=t.reduce((s,q)=>s+q[1],0);if(tot<20&&!v.DF)continue;chave[k+","+l]=hx.length;hx.push({k,l,x:+x.toFixed(1),y:+y.toFixed(1),u:v.DF>=12?"DF":t[0][0]==="DF"&&t[1]?t[1][0]:t[0][0],df:v.DF||0})}
 if(!hx.some(h=>h.u==="DF"))hx.reduce((a,h)=>h.df>a.df?h:a).u="DF";
 hx.forEach(h=>{const o=h.l%2?1:0;h.v=[[-1,0],[1,0],[o-1,-1],[o,-1],[o-1,1],[o,1]].map(([a,b])=>chave[(h.k+a)+","+(h.l+b)]).filter(z=>z!=null)});
 const perthx=(c,u)=>{const[x,y]=pj(c);let m=1e9,r=-1;hx.forEach((h,i)=>{if(u&&h.u!==u)return;const d=Math.hypot(h.x-x,h.y-y);if(d<m){m=d;r=i}});return r};
 boas.slice().sort((a,b)=>b.p-a.p).forEach(c=>{const i=perthx(c,c.uf);if(!hx[i].n){hx[i].n=c.n;hx[i].p=c.p}});
 Object.entries(CAP).forEach(([u,[n]])=>{const c=boas.find(q=>q.uf===u&&q.n===n);const i=perthx(c,u);hx[i].cap=1;hx[i].n=n});
 const cont={};hx.forEach(h=>cont[h.u]=(cont[h.u]||0)+1);console.log("hexágonos",hx.length,JSON.stringify(cont),"sem nome",hx.filter(h=>!h.n).length);
 // mundo
 const pm=new Map(le("data/world.js","D").map(r=>[r[6],r]));
 const capm=le("data/gx/cap-world.js","D").map(r=>{const w=pm.get(r[6].slice(4));return w&&{n:r[0],pais:w[0],cc:r[6].slice(4),r:w[2],dif:w[3]}}).filter(Boolean);
 // capitais oficiais e grafia do Brasil onde o jogo do site usa outra cidade ou outro nome
 const CERTA={ci:"Yamoussoukro",bj:"Porto-Novo",tz:"Dodoma",sc:"Vitória",do:"São Domingos",es:"Madri"};
 capm.forEach(c=>{if(CERTA[c.cc])c.n=CERTA[c.cc]});
 // fora as que entregam a resposta no nome (Cidade do México, Brasília…)
 const limpo=s=>s.normalize("NFD").replace(/[^a-zA-Z]/g,"").toLowerCase(),capq=capm.filter(c=>!limpo(c.n).includes(limpo(c.pais))&&!limpo(c.pais).includes(limpo(c.n)));console.log("fora:",capm.filter(c=>!capq.includes(c)).map(c=>c.n).join(", "));
 const D2=JSON.parse(fs.readFileSync(path.join(R,"data/data2.json"),"utf8"));
 const paises=[...pm.values()].map(w=>({n:w[0],cc:w[6],r:w[2],dif:w[3]}));
 const sil=D2.filter(r=>pm.has(r[6])).map(r=>({n:pm.get(r[6])[0],cc:r[6],r:pm.get(r[6])[2],dif:r[3],d:r[4]}));
 console.log("capitais",capq.length,"silhuetas",sil.length,"bandeiras",paises.length);
 const o={proj:{br:[...A,...B]},hexL:+W.toFixed(2),
  ufs:Object.fromEntries(Object.entries(est).map(([u,e])=>[u,{n:e.n,d:e.d,c:e.c}])),
  cidades:boas.map(c=>[c.n,c.uf,c.p,+c.lon.toFixed(3),+c.lat.toFixed(3)]),repetidas:[...dup],hex:hx.map(h=>[h.x,h.y,h.u,h.v,h.n||"",h.cap?1:0,h.p||0]),
  capitais:capq,paises,sil};
 fs.writeFileSync(path.join(__dirname,"dados.json"),JSON.stringify(o));console.log("dados.json",Math.round(fs.statSync(path.join(__dirname,"dados.json")).size/1024)+" KB");
})().catch(e=>{console.error(e);process.exit(1)});
