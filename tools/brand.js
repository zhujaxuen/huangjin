// Gera a identidade visual: src/brand/icon.svg (ícone/favicon) e src/brand/og.png (prévia de link, 1200×630).
// Uso: node tools/brand.js  — rode de novo só se mudar o desenho ou os textos.
// O og.png é gerado aqui (e não no build) para o texto sair com a mesma fonte em qualquer máquina.
// Tema: "huangjin" (黄金) = ouro. Globo dourado com meridianos, sem nenhum país específico.
const fs=require("fs"),path=require("path"),sharp=require("sharp");
const OUT=path.join(__dirname,"..","src","brand");fs.mkdirSync(OUT,{recursive:true});

// Globo dourado centrado em (cx,cy) com raio r.
const globe=(cx,cy,r,id)=>{const s=r/300,lw=(n)=>(n*s).toFixed(1);
  return `<defs><radialGradient id="${id}g" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#FBE6A2"/><stop offset=".45" stop-color="#E2AE45"/><stop offset="1" stop-color="#9A6418"/></radialGradient>
<clipPath id="${id}c"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}g)"/>
<g clip-path="url(#${id}c)" fill="none" stroke="#5E3B0C" stroke-opacity=".55" stroke-width="${lw(14)}">
<ellipse cx="${cx}" cy="${cy}" rx="${r*.36}" ry="${r}"/><ellipse cx="${cx}" cy="${cy}" rx="${r*.74}" ry="${r}"/><line x1="${cx}" y1="${cy-r}" x2="${cx}" y2="${cy+r}"/>
<line x1="${cx-r}" y1="${cy}" x2="${cx+r}" y2="${cy}"/><path d="M${cx-r} ${cy-r*.5}Q${cx} ${cy-r*.38} ${cx+r} ${cy-r*.5}M${cx-r} ${cy+r*.5}Q${cx} ${cy+r*.62} ${cx+r} ${cy+r*.5}"/></g>
<path d="M${cx-r*.62} ${cy-r*.52}A${r*.82} ${r*.82} 0 0 1 ${cx+r*.05} ${cy-r*.86}" fill="none" stroke="#FFF6D6" stroke-opacity=".7" stroke-width="${lw(22)}" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#5E3B0C" stroke-width="${lw(16)}"/>`};

const icon=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><rect width="1000" height="1000" rx="200" fill="#2A1F18"/>${globe(500,500,330,"i")}</svg>`;
fs.writeFileSync(path.join(OUT,"icon.svg"),icon);

// prévia do link no estilo "clean": fundo branco, texto escuro sem serifa, só o nome em serifa (como no menu)
const SANS="Segoe UI, Roboto, Helvetica, Arial, sans-serif";
const og=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#FFFFFF"/>
<rect x="36" y="36" width="1128" height="558" rx="24" fill="#FBFAF7" stroke="#E6E1D6" stroke-width="3"/>
${globe(945,315,180,"o")}
<text x="96" y="268" font-family="Georgia, serif" font-weight="bold" font-size="112" fill="#1F1B16">Meridiano</text>
<text x="100" y="350" font-family="${SANS}" font-weight="600" font-size="46" fill="#B07A1E">Jogos de mapas e quizzes</text>
<text x="100" y="410" font-family="${SANS}" font-size="30" fill="#5E5A52">Países, bandeiras, capitais e mais</text>
<text x="100" y="520" font-family="${SANS}" font-weight="600" font-size="24" letter-spacing="2" fill="#8A847A">GRÁTIS · SEM CADASTRO · PT · EN · ES</text></svg>`;
sharp(Buffer.from(og)).png({compressionLevel:9}).toFile(path.join(OUT,"og.png")).then(()=>console.log("src/brand: icon.svg e og.png gerados"));
