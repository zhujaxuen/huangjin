// Bandeiras do site e do duelo: src/flags/<iso2>.svg, na proporção e nas cores oficiais. Uso: node tools/flags.js
// Origem: world-countries (desenhos da Wikimedia, domínio público). O pacote flag-icons redesenha tudo em 4:3 (brasão do Equador gigante, cores vivas demais):
// só entra nas poucas bandeiras que o world-countries tem desatualizadas. Tira nomes, comentários e casas decimais e confere, ponto a ponto, que o desenho não mudou.
const fs=require("fs"),path=require("path"),sharp=require("sharp"),R=path.join(__dirname,".."),OUT=path.join(R,"src/flags"),wc=require("world-countries");
const A3={};wc.forEach(c=>A3[c.cca2.toLowerCase()]=c.cca3.toLowerCase());A3.xk=A3.xk||"unk";
const W=c=>fs.readFileSync(path.join(R,"node_modules/world-countries/data",A3[c]+".svg"),"utf8"),F=c=>fs.readFileSync(path.join(R,"node_modules/flag-icons/flags/4x3",c+".svg"),"utf8");
const troca=(s,...p)=>{for(const[a,b]of p){if(!s.includes(a))throw new Error("não achei "+a);s=s.split(a).join(b)}return s};
const FIX={
 // Síria: a de três estrelas vermelhas, em uso desde 2025
 sy:()=>`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600"><path d="M0 0h900v600H0z"/><path fill="#fff" d="M0 0h900v400H0z"/><path fill="#007a3d" d="M0 0h900v200H0z"/>${[225,450,675].map(x=>`<path fill="#ce1126" transform="translate(${x} 305)" d="M0-75 44.100 60.700-71.300-23.200H71.300L-44.100 60.700z"/>`).join("")}</svg>`,
 // Peru: a bandeira nacional, sem o brasão (que é só do governo)
 pe:()=>`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600"><path fill="#d91023" d="M0 0h900v600H0z"/><path fill="#fff" d="M300 0h300v600H300z"/></svg>`,
 // Afeganistão: a tricolor, que a ONU continua usando
 af:()=>troca(F("af"),['viewBox="0 0 640 480"','width="720" height="480" viewBox="0 0 720 480"'],["M0 0h640v480H0z","M0 0h720v480H0z"],["M426.7 0H640v480H426.7z","M480 0h240v480H480z"],["M213.3 0h213.4v480H213.3z","M240 0h240v480H240z"],["translate(1 27.3)","translate(41 27.3)"]),
 // Omã: 4 por 7
 om:()=>troca(W("om"),['width="600" height="300" viewBox="0 0 1200 600"','width="1050" height="600" viewBox="0 0 1050 600"']),
 // Quirguistão: raios retos, desde o fim de 2023
 kg:()=>troca(W("kg"),["m-8.4,108c8.4,22 -9.6,56 8.4,72c-6,-24 14-50 8.4,-72s-25.2,-22 -16.8,0z","M-8.400 106L0 182L8.400 106z"]),
 by:()=>troca(W("by"),["#C8313E","#ce1720"],["#4AA657","#007c30"]),
 tv:()=>troca(W("tv"),["#5b97b1","#009cde"])};
const limpa=(s,n)=>{s=s.replace(/<\?xml[^]*?\?>/,"").replace(/<!--[^]*?-->/g,"");
 for(const m of[...s.matchAll(/<!ENTITY\s+(\S+)\s+"([^"]*)"\s*>/g)])s=s.split("&"+m[1]+";").join(m[2]);
 s=s.replace(/<!DOCTYPE[^>[]*(\[[^\]]*\])?\s*>/,"").replace(/<(title|desc|metadata|sodipodi:namedview)\b[^>]*?\/>/g,"").replace(/<(title|desc|metadata|sodipodi:namedview)\b[^]*?<\/\1>/g,"")
  .replace(/<(inkscape|sodipodi):[^>]*\/>/g,"").replace(/\s(?:inkscape|sodipodi|serif|xmlns:(?!xlink))[\w:-]*="[^"]*"/g,"").replace(/\s(?:xml:space|enable-background|aria-label|data-name|version|baseProfile)="[^"]*"/g,"");
 const t={};let k=0;for(const m of s.matchAll(/\sid=(["'])([^"']+)\1/g))t[m[2]]=t[m[2]]||"i"+k++;const usa=new Set([...s.matchAll(/(?:href=["']|url\(["']?)#([^"')]+)/g)].map(m=>m[1]));
 const css=/<style/.test(s);s=s.replace(/\sid=(["'])([^"']+)\1/g,(_,q,i)=>usa.has(i)||css?` id="${t[i]}"`:"").replace(/((?:href=["']|url\(["']?)#)([^"')]+)/g,(a,p,i)=>t[i]?p+t[i]:a);
 if(n!=null)s=s.replace(/\s(d|points|transform|x|y|cx|cy|r|rx|ry|x1|x2|y1|y2|width|height|stroke-width|gradientTransform)="([^"]*)"/g,(a,k2,v)=>/transform/i.test(k2)?a:` ${k2}="${v.replace(/-?\d*\.\d+(?:e-?\d+)?/g,(x,p)=>{const y=String(+(+x).toFixed(n)||0).replace(/^(-?)0\./,"$1.");return(/[\d.]/.test(v[p-1]||"")&&y[0]!=="-"||/\d/.test(v[p-1]||"")===false&&x[0]==="-"&&y[0]!=="-"&&p>0?" ":"")+y})}"`);
 return s.replace(/>\s+</g,"><").replace(/\s{2,}/g," ").replace(/\n/g," ").trim()};
const px=s=>sharp(Buffer.from(s),{limitInputPixels:false}).resize(480,320,{fit:"inside"}).flatten({background:"#888"}).removeAlpha().raw().toBuffer({resolveWithObject:true});
const dif=(a,b)=>{if(a.info.width!==b.info.width||a.info.height!==b.info.height)return 1;let n=0;for(let i=0;i<a.data.length;i+=3)if(Math.max(Math.abs(a.data[i]-b.data[i]),Math.abs(a.data[i+1]-b.data[i+1]),Math.abs(a.data[i+2]-b.data[i+2]))>40)n++;return n*3/a.data.length};
(async()=>{fs.mkdirSync(OUT,{recursive:true});const L=[...new Set([...JSON.parse(fs.readFileSync(path.join(R,"data/data2.json"),"utf8")).map(d=>d[6]),"tw","hk","mo","ps","xk"])].sort(),razao={};let antes=0,tot=0,pesadas=[];
 for(const c of L){const o=(FIX[c]||(()=>W(c)))(),m=await sharp(Buffer.from(o),{limitInputPixels:false}).metadata(),a=await px(o);antes+=o.length;let fim=null;
  for(const n of[0,1,2,3,null]){let s=limpa(o,n);if(!/<svg[^>]*\sviewBox=/.test(s))s=s.replace("<svg",`<svg viewBox="0 0 ${m.width} ${m.height}"`);
   s=s.replace(/<svg[^>]*>/,t=>t.replace(/\s(width|height)="[^"]*"/g,"").replace("<svg",`<svg width="${m.width}" height="${m.height}"`));
   let b;try{b=await px(s)}catch(e){continue}if(dif(a,b)<=.0004){fim=[s,n];break}}
  if(!fim)throw new Error(c+": a limpeza mudou o desenho");fs.writeFileSync(path.join(OUT,c+".svg"),fim[0]);razao[c]=+(m.width/m.height).toFixed(3);tot+=fim[0].length;if(fim[0].length>40000)pesadas.push(c+" "+Math.round(fim[0].length/1024)+" KB")}
 fs.writeFileSync(path.join(R,"data/flag-ratio.json"),JSON.stringify(razao));console.log(L.length+" bandeiras: "+Math.round(antes/1024)+" KB viraram "+Math.round(tot/1024)+" KB. Pesadas: "+pesadas.join(", "))})().catch(e=>{console.error(e);process.exit(1)});
