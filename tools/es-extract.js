// Extrai textos únicos do site EN (nós de texto + atributos) para tradução ES. Uso: node tools/es-extract.js > /tmp/en-strings.json
const fs=require("fs"),path=require("path");const S=new Map();
const add=t=>{t=t.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&quot;/g,'"').replace(/&#39;/g,"'").trim();if(t&&/[A-Za-z]{3}/.test(t))S.set(t,(S.get(t)||0)+1)};
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name==="index.html"){const h=fs.readFileSync(p,"utf8");
 const b=h.replace(/<script[\s\S]*?<\/script>/g,"").replace(/<style[\s\S]*?<\/style>/g,"");(b.match(/>[^<>]{2,}</g)||[]).forEach(t=>add(t.slice(1,-1)));
 (h.match(/<title>[^<]*/g)||[]).forEach(t=>add(t.slice(7)));(h.match(/(?:content|placeholder|aria-label|alt|title)="[^"]{3,}"/g)||[]).forEach(t=>{if(!/^content="(width|#|https?|website|summary|index)/.test(t))add(t.replace(/^[a-z-]+="/,"").slice(0,-1))})}});
walk(process.argv[2]||"site/en");
console.log(JSON.stringify([...S.keys()]));
