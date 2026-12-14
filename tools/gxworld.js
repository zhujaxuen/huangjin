// Regera só os jogos do mapa-múndi de tools/gx.js (blocos 1 e 1b: ids q-* e w-*) e mescla em data/gx.json,
// sem precisar das fontes de estados (/tmp/ne1…). Ordem: node tools/gxworld.js && node tools/extra.js && node tools/ck.js
const fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");process.chdir(root);
let src=fs.readFileSync("tools/gx.js","utf8");src=src.slice(0,src.indexOf("// ---------- 2)"));
const rq=require("module").createRequire(path.join(root,"tools","gx.js"));const games=new Function("require","__dirname",src+";return games")(rq,path.join(root,"tools"));
const q=games.filter(g=>/^(q|w)-/.test(g.id)).map(g=>JSON.parse(JSON.stringify(g)));
let G=JSON.parse(fs.readFileSync("data/gx.json","utf8")).filter(g=>!/^(q|w)-/.test(g.id)&&!/^ck-(q|w)-/.test(g.id));
// os demais jogos do mapa-múndi (ct-*, top-*…) também são regerados: atualiza a entrada deles no índice (n, descrição)
const byId=Object.fromEntries(games.map(g=>[g.id,g]));G=G.map(g=>byId[g.id]&&!/^(q|w)-/.test(g.id)?Object.assign({},g,JSON.parse(JSON.stringify(byId[g.id]))):g);
const at=G.findIndex(g=>g.id==="top-area30")+1;G.splice(at,0,...q);fs.writeFileSync("data/gx.json",JSON.stringify(G));console.log(q.length,"jogos do mundo/rápidos");
