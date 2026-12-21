// Prévia do link (aba, Google, WhatsApp): último passo do build, depois do espanhol, do chinês e da busca.
// Pedido do usuário: sem travessão (" — " vira ": ") e com um emoji no começo do título, escolhido pela seção da página.
const fs=require("fs"),path=require("path");
const RULES=[
 [/^(aprender\/idiomas|learn\/languages)(\/|$)/,"🗣️"],[/^(aprender\/blog|learn\/blog)(\/|$)/,"📰"],[/^(aprender|learn)(\/|$)/,"📚"],
 [/(^|\/)(bandeiras|flags)(\/|$)/,"🚩"],[/(^|\/)(capitais|capitals)(\/|$)/,"📍"],[/(^|\/)(quizzes|quiz)(\/|$)/,"❓"],[/^(formas|shapes)$/,"🗺️"],[/(^|\/)(formas|shapes)(\/|$)/,"🧩"],
 [/^(passaportes|passports)(\/|$)/,"🛂"],[/^(visitados|visited)(\/|$)/,"✈️"],[/^(meus-erros|my-mistakes)(\/|$)/,"🎯"],[/^(paises|countries)(\/|$)/,"🌍"],[/^(selos|badges)(\/|$)/,"🏅"],
 [/^(tema-da-semana|theme-of-the-week)(\/|$)/,"📅"],[/^(maior-ou-menor|higher-or-lower)(\/|$)/,"⚖️"],[/^(sete-cumes|seven-summits)(\/|$)/,"🏔️"],
 [/^(mapa-do-site|site-map|sobre|about|privacidade|privacy|novidades|news|contato|contact)(\/|$)/,"🌐"],[/^$/,"🌍"]];
const emo=rel=>{const p=rel.replace(/\\/g,"/").replace(/index\.html$/,"").replace(/^(en|es|zh)\/?/,"").replace(/\/$/,"");for(const[re,e]of RULES)if(re.test(p))return e;return"🗺️"};
const fix=t=>t.replace(/ — /g,": ").replace(/ —/g,":").replace(/— /g,"");
// Travessão no site todo (pedido do usuário: "fica com cara de IA"). O "——" do chinês fica.
const CK="(click on the map|clicar no mapa|haz clic en el mapa|clic en el mapa|clicar na bandeira|click the flag|clic en la bandera)",SOLO=/(^|[^—])—(?!—)/g;
const dd=s=>s.indexOf("—")<0?s:s
 .replace(/(\d)\s*—\s*(\d)/g,"$1-$2")                                     // 1964—2022
 .replace(new RegExp("\\. — "+CK,"g"),(m,a)=>". "+a[0].toUpperCase()+a.slice(1)+".") // "…erro. — clicar no mapa"
 .replace(new RegExp(" — "+CK,"g")," ($1)")                                   // "Bandeiras da Europa (clicar no mapa)"
 .replace(/ — (?=[A-Z]{2,}\b)/g," · ")                                        // "… — CAOZ ATELIER"
 .replace(/(^|[^—]) — (?!—)/g,"$1: ")                                          // frase — explicação
 .replace(SOLO,"$1-");                                                         // "—" sozinho (célula vazia, sinal de nada)
module.exports=OUT=>{let n=0,m=0;
 // 1) o travessão sai de todos os textos do site (páginas, scripts e dados), antes de montar a prévia
 const all=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory()){if(!(d===OUT&&f.name==="flags"))all(p);continue}
  if(!/\.(html|js|json|xml)$/.test(f.name))continue;const h=fs.readFileSync(p,"utf8"),x=dd(h);if(x!==h){fs.writeFileSync(p,x);m++}}};all(OUT);console.log("sem travessão:",m,"arquivos");const walk=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory()){if(!(d===OUT&&(f.name==="assets"||f.name==="flags")))walk(p);continue}
  if(f.name!=="index.html")continue;let h=fs.readFileSync(p,"utf8");const e=emo(path.relative(OUT,p)),o=h;
  h=h.replace(/<title>([^<]*)<\/title>/,(m,t)=>"<title>"+e+" "+fix(t)+"</title>")
   .replace(/(<meta property="og:title" content=")([^"]*)"/,(m,a,t)=>a+e+" "+fix(t)+'"')
   .replace(/(<meta (?:name="description"|property="og:description") content=")([^"]*)"/g,(m,a,t)=>a+fix(t)+'"');
  if(h!==o){fs.writeFileSync(p,h);n++}}};walk(OUT);console.log("prévia do link (emoji, sem travessão):",n,"páginas")};
