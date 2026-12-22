// Mescla data/kq-new.txt (DSL compacto) em data/kq.json. Formato: "#id" e linhas "pt?|en?|certa;errada[;errada;errada]" (2 a 4 opções) (opção "pt~en" quando muda entre idiomas). 4ª coluna opcional = imagens de src/quiz (nome sem extensão = .svg; foto = "petra.jpg", com crédito em data/quiz-fotos.json): uma só (em cima das opções) ou uma por opção, na mesma ordem ("a;b;c;d").
const fs=require("fs"),F=__dirname+"/../data/kq.json",K=JSON.parse(fs.readFileSync(F,"utf8"));
const h=s=>{let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x};
let id=null,n=0;
for(const ln of fs.readFileSync(__dirname+"/../data/kq-new.txt","utf8").split("\n")){if(!ln.trim())continue;
 if(ln[0]==="#"){id=ln.slice(1).trim();K[id]=[];continue}
 const [p,e,o,im]=ln.trim().split("|"),ops=o.split(";").map(x=>x.includes("~")?x.split("~"):x);
 if(ops.length<2||ops.length>4)throw new Error("2 a 4 opções: "+ln);
 const c=h(p)%ops.length,ord=ops.slice(1);ord.splice(c,0,ops[0]);const z={p:[p,e],o:ord,c};
 if(im){const g=im.split(";");if(g.length===1)z.i=im;else{if(g.length!==ops.length)throw new Error("uma imagem por opção: "+ln);z.oi=ord.map(x=>g[ops.indexOf(x)])}}
 K[id].push(z);n++}
fs.writeFileSync(F,JSON.stringify(K));console.log(Object.keys(K).length,"quizzes;",n,"perguntas novas");
