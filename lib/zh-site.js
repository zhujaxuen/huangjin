// Versão em chinês simplificado SÓ do mapa das línguas da China (/zh/learn/languages/languages-of-china/).
// Pós-processamento do build (depois do es-site): parte da página em inglês, troca o artigo pelo texto em chinês
// (lib/zhpage.js), traduz o menu com o dicionário abaixo e acrescenta "中文" (hreflang="zh") nas versões PT/EN/ES.
const fs=require("fs"),path=require("path"),ZP=require("./zhpage.js");
const D={"Play":"玩","Games":"游戏","World countries":"世界各国","States and provinces":"州和省","Badges":"徽章","Badges ":"徽章 ","Country of the day":"今日国家","Learn":"学习","Languages":"语言","Blog":"博客","Passports and visas":"护照和签证","Countries I have visited":"我去过的国家","Country atlas":"国家地图集","Create":"创建","Make a Quiz":"创建测验","Theme: Clean":"主题：简洁","Share":"分享","No sign-up. Everything stays in your browser.":"无需注册，所有数据都保存在你的浏览器里。","Advertisement":"广告","All games":"所有游戏","World":"世界","Quick games":"快速游戏","China":"中国","Quizzes":"测验","Quizzes and challenges":"测验和挑战","Theme of the week":"每周主题","Higher or lower":"更大还是更小","Badges and achievements":"徽章和成就","HSK 1 flashcards":"HSK 1 闪卡","Mandarin":"普通话","Essential phrases":"必备短语","Explore":"探索","What’s new":"更新","The site":"本站","Suggest a game":"推荐游戏","About":"关于","Privacy":"隐私","Site map":"网站地图","Meridian · Data: Natural Earth, World Bank and world-countries. ·":"Meridian · 数据：Natural Earth、世界银行和 world-countries。 ·","↑ Go to top":"↑ 回到顶部","Meridian":"Meridian","Search country":"搜索国家","Menu":"菜单"};
const dec=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&amp;/g,"&"),enc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;"),encA=s=>enc(s).replace(/"/g,"&quot;");
module.exports=(OUT,SITE,U)=>{
 const en=U.en.zhlang,pt=U.pt.zhlang,es=en.replace(/^\/en\//,"/es/"),zh=en.replace(/^\/en\//,"/zh/"),f=u=>path.join(OUT,u,"index.html");
 const src=f(en);if(!fs.existsSync(src))return;
 const zlink=`<link rel="alternate" hreflang="zh" href="${SITE}${zh}">`,zbtn='<button data-l="zh">中文</button>';
 const addZh=h=>h.replace(/(<link rel="alternate" hreflang="es" href="[^"]*">)/,"$1"+zlink).replace(/(<button data-l="es"[^>]*>ES<\/button>)/,"$1"+zbtn);
 for(const u of[pt,en,es])fs.writeFileSync(f(u),addZh(fs.readFileSync(f(u),"utf8")));
 let h=fs.readFileSync(f(en),"utf8");const A=ZP.zh(U.en);
 h=h.replace('<html lang="en" data-theme="clean">','<html lang="zh-Hans" data-theme="clean">');
 h=h.replace(/<title>[^<]*<\/title>/,`<title>${A.title}</title>`).replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${encA(A.desc)}">`)
  .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${encA(A.title)}">`).replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${encA(A.desc)}">`)
  .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${SITE}${zh}">`).replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${SITE}${zh}">`);
 const a0=h.indexOf('<article class="page zlpage">'),a1=h.indexOf("</article>",a0)+10;h=h.slice(0,a0)+A.html+h.slice(a1);
 // menu e rodapé: traduz os textos fora de scripts/estilos e fora do artigo
 const parts=h.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<article class="page zlpage">[\s\S]*?<\/article>)/);
 h=parts.map((p,i)=>i%2?p:p.replace(/>([^<>]+)</g,(m,t)=>{const d=dec(t),k=d.trim(),r=D[k];if(!r)return m;const a=d.indexOf(k);return">"+enc(d.slice(0,a))+enc(r)+enc(d.slice(a+k.length))+"<"})
  .replace(/\b(placeholder|aria-label)="([^"]*)"/g,(m,a,v)=>D[dec(v)]?a+'="'+encA(D[dec(v)])+'"':m)).join("");
 h=h.replace('<button data-l="en" class="on">','<button data-l="en">').replace('<button data-l="zh">中文</button>','<button data-l="zh" class="on">中文</button>');
 fs.mkdirSync(path.join(OUT,zh),{recursive:true});fs.writeFileSync(f(zh),h);
 // sitemap: a versão zh entra como alternativa das outras três e ganha a própria linha
 const sm=path.join(OUT,"sitemap.xml");let x=fs.readFileSync(sm,"utf8");const xl=`<xhtml:link rel="alternate" hreflang="zh" href="${SITE}${zh}"/>`;
 x=x.replace(new RegExp(`(<xhtml:link rel="alternate" hreflang="es" href="${SITE.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}${es}"/>)`,"g"),"$1"+xl);
 const row=x.match(new RegExp(`<url><loc>${SITE.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}${pt}</loc>.*?</url>`));if(row)x=x.replace("</urlset>",row[0].replace(`<loc>${SITE}${pt}</loc>`,`<loc>${SITE}${zh}</loc>`)+"\n</urlset>");
 fs.writeFileSync(sm,x);console.log("zh: 1 página",zh)};
