// Espaços de anúncio reservados (altura fixa, sem "pulo" de layout). Sem AdSense configurado, mostra só um quadro tracejado.
// Para ativar: ADSENSE=ca-pub-XXXX no build + ids dos blocos em data/site.json (adsense.slots).
const fs=require("fs");
const SITE=JSON.parse(fs.readFileSync(__dirname+"/../data/site.json","utf8"));
const CLIENT=process.env.ADSENSE||"";
// kind: h (horizontal 728x90), v (vertical 300x600), r (retângulo 300x250); name: chave em adsense.slots
const slot=(kind,name,l)=>{const id=(SITE.adsense.slots||{})[name]||"";
 const inner=CLIENT&&id?`<ins class="adsbygoogle" style="display:block" data-ad-client="${CLIENT}" data-ad-slot="${id}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script>`:`<span>${l==="en"?"Advertisement":"Publicidade"}</span>`;
 return `<div class="ad ad-${kind}" data-slot="${name}" role="complementary" aria-label="${l==="en"?"Advertisement":"Publicidade"}">${inner}</div>`};
module.exports={slot,SITE};
