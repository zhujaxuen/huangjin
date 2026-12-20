// Prévia do link (aba, Google, WhatsApp): último passo do build, depois do espanhol, do chinês e da busca.
// Pedido do usuário: sem travessão (" — " vira ": ") e com um emoji no começo do título, escolhido pela seção da página.
const fs=require("fs"),path=require("path");
const RULES=[
 [/^(aprender\/idiomas|learn\/languages)(\/|$)/,"🗣️"],[/^(aprender\/blog|learn\/blog)(\/|$)/,"📰"],[/^(aprender|learn)(\/|$)/,"📚"],
 [/(^|\/)(bandeiras|flags)(\/|$)/,"🚩"],[/(^|\/)(capitais|capitals)(\/|$)/,"📍"],[/(^|\/)(quizzes|quiz)(\/|$)/,"❓"],[/^(formas|shapes)$/,"🗺️"],[/(^|\/)(formas|shapes)(\/|$)/,"🧩"],
 [/^(passaportes|passports)(\/|$)/,"🛂"],[/^(visitados|visited)(\/|$)/,"✈️"],[/^(meus-erros|my-mistakes)(\/|$)/,"🎯"],[/^(paises|countries)(\/|$)/,"🌍"],[/^(selos|badges)(\/|$)/,"🏅"],
 [/^(jogo-do-dia|game-of-the-day)(\/|$)/,"📅"],[/^(maior-ou-menor|higher-or-lower)(\/|$)/,"⚖️"],[/^(sete-cumes|seven-summits)(\/|$)/,"🏔️"],
 [/^(mapa-do-site|site-map|sobre|about|privacidade|privacy|novidades|news|contato|contact)(\/|$)/,"🌐"],[/^$/,"🌍"]];
const emo=rel=>{const p=rel.replace(/\\/g,"/").replace(/index\.html$/,"").replace(/^(en|es|zh)\/?/,"").replace(/\/$/,"");for(const[re,e]of RULES)if(re.test(p))return e;return"🗺️"};
const fix=t=>t.replace(/ — /g,": ").replace(/ —/g,":").replace(/— /g,"");
module.exports=OUT=>{let n=0;const walk=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory()){if(!(d===OUT&&(f.name==="assets"||f.name==="flags")))walk(p);continue}
  if(f.name!=="index.html")continue;let h=fs.readFileSync(p,"utf8");const e=emo(path.relative(OUT,p)),o=h;
  h=h.replace(/<title>([^<]*)<\/title>/,(m,t)=>"<title>"+e+" "+fix(t)+"</title>")
   .replace(/(<meta property="og:title" content=")([^"]*)"/,(m,a,t)=>a+e+" "+fix(t)+'"')
   .replace(/(<meta (?:name="description"|property="og:description") content=")([^"]*)"/g,(m,a,t)=>a+fix(t)+'"');
  if(h!==o){fs.writeFileSync(p,h);n++}}};walk(OUT);console.log("prévia do link (emoji, sem travessão):",n,"páginas")};
