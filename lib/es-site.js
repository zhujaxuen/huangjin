// Gera /es/ a partir de /en/ (pós-processamento do build): traduz textos com lib/es.js e troca os dados (nomes) por espanhol.
const fs=require("fs"),path=require("path"),E=require("./es.js");
const CL=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/es-client.json"),"utf8"));
const KQ=(()=>{try{return JSON.parse(fs.readFileSync(path.join(__dirname,"../data/es-kq.json"),"utf8"))}catch(e){return{}}})();
const CNn={Africa:"África","North America":"América del Norte","South America":"América del Sur",Asia:"Asia",Europe:"Europa",Oceania:"Oceanía",Antarctica:"Antártida"};
// rótulos dos grupos na lista dos jogos de estados/regiões
const RGn={States:"Estados",Provinces:"Provincias",Regions:"Regiones",Departments:"Departamentos",Prefectures:"Prefecturas",Cantons:"Cantones",Counties:"Condados",Districts:"Distritos",Governorates:"Gobernaciones",Voivodeships:"Voivodatos","States and territories":"Estados y territorios","Eastern Canada":"Este","Western Canada":"Oeste","Northern Canada":"Norte",West:"Oeste",Midwest:"Medio Oeste",Siberian:"Siberia",Northwestern:"Noroeste",Volga:"Volga",Central:"Central","Far Eastern":"Lejano Oriente",Urals:"Urales"};
const miss=new Map();
const T=(s,log)=>{const r=E.tr(s)||CL.E[s]||CNn[s]||null;if(!r&&log&&/[A-Za-z]{3}/.test(s))miss.set(s,(miss.get(s)||0)+1);return r};
const dec=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&amp;/g,"&"),enc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const encA=s=>enc(s).replace(/"/g,"&quot;");
module.exports=(OUT,SITE)=>{
 const toEs=u=>u.replace(/^\/en\//,"/es/"),A=path.join(OUT,"assets");
 // ---- dados com nomes em espanhol
 fs.mkdirSync(path.join(A,"es"),{recursive:true});
 const names=n=>E.C[n]||(E.MAN._cap||{})[n]||T(n)||n;
 const jend=(s,i)=>{let d=0,q=false;for(;i<s.length;i++){const c=s[i];if(q){if(c==="\\")i++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==="["||c==="{")d++;else if(c==="]"||c==="}"){d--;if(!d)return i+1}}return -1};
 const mapSrc=(src,fn)=>{let out="",i=0;const re=/const ([A-Za-z_]+)=/g;let m;while((m=re.exec(src))){const st=m.index+m[0].length,c=src[st];if(c!=="["&&c!=="{")continue;const en=jend(src,st);if(en<0)continue;let v;try{v=JSON.parse(src.slice(st,en))}catch(e){continue}
  out+=src.slice(i,st)+JSON.stringify(fn(m[1],v));i=en;re.lastIndex=en}return out+src.slice(i)};
 const fnD=(k,v)=>{if(k==="D"&&Array.isArray(v))v.forEach(r=>{if(typeof r[5]==="string")r[5]=names(r[5])});
  if(k==="META"&&v){if(v.name)v.name[1]=T(v.name[1])||v.name[1];if(v.ph)v.ph[1]=CL.E[v.ph[1]]||v.ph[1];if(v.reg)v.reg[1]=v.reg[1].map(x=>CNn[x]||RGn[x]||T(x)||x)}
  if(k==="ATLAS")v.forEach(r=>{r[2]=names(r[2])});if(k==="HL")v.forEach(r=>{r[2]=names(r[2])});if(k==="PASS")v.n.forEach(r=>{r[1]=names(r[1])});return v};
 const DATA=fs.readdirSync(A).filter(f=>/^(data|world-data|flags-data|cnp-data|cnc-data|brp-data|brc-data|mt-data|hl-data|side|pass)\.js$|^gx-.*\.js$/.test(f));
 DATA.forEach(f=>fs.writeFileSync(path.join(A,"es",f),mapSrc(fs.readFileSync(path.join(A,f),"utf8"),fnD)));
 // quizzes de conhecimento (enunciados)
 if(fs.existsSync(path.join(A,"kq.js"))){let s=fs.readFileSync(path.join(A,"kq.js"),"utf8");fs.writeFileSync(path.join(A,"es","kq.js"),mapSrc(s,(k,v)=>{if(k==="KQ")for(const id in v){const t=x=>KQ[id+":"+x]||KQ[x]||x,tr=x=>Array.isArray(x)?[x[0],t(x[1])]:t(x);v[id].forEach(q=>{q.p=tr(q.p);q.o=q.o.map(tr)})}return v}));DATA.push("kq.js")}
 // dicionário do cliente
 fs.writeFileSync(path.join(A,"es.js"),"window.ESD="+JSON.stringify(CL)+";\n"+fs.readFileSync(path.join(__dirname,"../src/client/es.js"),"utf8"));
 if(fs.existsSync(path.join(A,"hsk1.js"))){const HS=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/es-hsk.json"),"utf8"));fs.writeFileSync(path.join(A,"es","hsk1.js"),mapSrc(fs.readFileSync(path.join(A,"hsk1.js"),"utf8"),(k,v)=>{if(k==="HSK")v.forEach(r=>{if(HS[r[0]])r[3]=HS[r[0]]});return v}));DATA.push("hsk1.js")}
 // ---- páginas
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name==="index.html"?[path.join(d,e.name)]:[]);
 const files=walk(path.join(OUT,"en"));let n=0;
 files.forEach(f=>{let h=fs.readFileSync(f,"utf8");const rel="/"+path.relative(OUT,path.dirname(f)).replace(/\\/g,"/")+"/",enUrl=rel,esUrl=toEs(rel);
  const pt=(h.match(/<link rel="alternate" hreflang="pt" href="([^"]*)"/)||[])[1]||"";
  // 1) scripts: HM e U
  h=h.replace(/<script>window\.HM=([\s\S]*?)<\/script>/,(m,j)=>{try{const o=JSON.parse(j),w=x=>typeof x==="string"?(T(x,1)||x):Array.isArray(x)?x.map(w):x&&typeof x==="object"?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,/^(u|url|c|s|id|t|f|h|m|k)$/.test(k)?v:w(v)])):x;return"<script>window.HM="+JSON.stringify(w(o))+"</script>"}catch(e){return m}});
  // 2) separa scripts/estilos do resto
  const parts=h.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);
  h=parts.map((p,i)=>{if(i%2)return p;
   p=p.replace(/( translate="no")?>([^<>]+)</g,(m,no,t)=>{if(no)return m;const d=dec(t);if(!/[A-Za-z]{2}/.test(d))return m;const r=T(d.trim(),1);if(!r)return m;const a=d.indexOf(d.trim());return">"+enc(d.slice(0,a))+enc(r)+enc(d.slice(a+d.trim().length))+"<"});
   p=p.replace(/\b(content|placeholder|aria-label|alt|title)="([^"]*)"/g,(m,a,v)=>{const r=T(dec(v),a==="content"?0:1);return r?a+'="'+encA(r)+'"':m});
   return p}).join("");
  // nome local igual ao nome em espanhol (España, México) não precisa aparecer
  h=h.replace(/<dt>Nombre local<\/dt><dd>(.*?)<\/dd>/,(m,x)=>{const n=(h.match(/<h1>([^<]*)<\/h1>/)||[])[1],k=x.split(" · ").filter(b=>b.replace(/<[^>]+>/g,"")!==n);return k.length?"<dt>Nombre local</dt><dd>"+k.join(" · ")+"</dd>":""});
  h=h.replace(/(<dt>Idiomas<\/dt><dd>)([^<]*)/,(m,x,y)=>x+y.toLowerCase().replace("zambia","Zambia").replace("zimbabue","Zimbabue").replace("nueva zelanda","Nueva Zelanda").replace("guinea-bisáu","Guinea-Bisáu").replace("fiyi","Fiyi"));
  // 3) idioma, links e dados
  h=h.replace('<html lang="en" data-theme="clean">','<html lang="es" data-theme="clean">').replace(/\/en\//g,"/es/");
  h=h.replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g,"").replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${SITE}${esUrl}">`+(pt?`<link rel="alternate" hreflang="pt" href="${pt}"><link rel="alternate" hreflang="en" href="${SITE}${enUrl}"><link rel="alternate" hreflang="es" href="${SITE}${esUrl}"><link rel="alternate" hreflang="x-default" href="${pt}">`:""));
  h=h.replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${SITE}${esUrl}">`);
  DATA.forEach(d=>{h=h.split('src="/assets/'+d+'"').join('src="/assets/es/'+d+'"')});
  h=h.replace("</head>",'<script src="/assets/es.js"></script></head>');
  h=h.replace('<button data-l="en" class="on">','<button data-l="en">').replace('<button data-l="es">','<button data-l="es" class="on">');
  fs.mkdirSync(path.join(OUT,esUrl),{recursive:true});fs.writeFileSync(path.join(OUT,esUrl,"index.html"),h);n++});
 // ---- pt/en: alternate es já vem do head(); ES do botão
 const rep=[...miss.entries()].sort((a,b)=>b[1]-a[1]);fs.writeFileSync(path.join(__dirname,"../data/es-missing.json"),JSON.stringify(rep.map(x=>x[0]),null,0));
 console.log("es: páginas",n,"textos sem tradução",rep.length);
};
