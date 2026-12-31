// Espaços de anúncio reservados (altura fixa, sem "pulo" de layout). Sem AdSense configurado, o espaço não aparece (pedido do usuário: nada de quadro vazio).
// Para ativar: ADSENSE=ca-pub-XXXX no build + ids dos blocos em data/site.json (adsense.slots).
const fs=require("fs");
const SITE=JSON.parse(fs.readFileSync(__dirname+"/../data/site.json","utf8"));
const CLIENT=process.env.ADSENSE||"";
// kind: h (horizontal 728x90), v (vertical 300x600), r (retângulo 300x250); name: chave em adsense.slots
const slot=(kind,name,l)=>{const id=(SITE.adsense.slots||{})[name]||"";
 if(!CLIENT||!id)return "";
 const inner=`<ins class="adsbygoogle" style="display:block" data-ad-client="${CLIENT}" data-ad-slot="${id}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script>`;
 return `<div class="ad ad-${kind}" data-slot="${name}" role="complementary" aria-label="${l==="en"?"Advertisement":"Publicidade"}">${inner}</div>`};
// Doação: link em data/site.json (donate.url). Vazio = nada aparece no site.
const DOA=process.env.DOACAO||(SITE.donate||{}).url||"";if(DOA&&!/^https:\/\/[^"<>\s]+$/.test(DOA))throw new Error("donate.url precisa ser um link https");
const doa=l=>!DOA?"":l==="en"?`<section id="apoie"><h2>Support the site</h2><p>The site is free and has no sign-up. If you like it, you can help pay for its costs with any amount.</p><p><a class="btn" href="${DOA}" target="_blank" rel="noopener">Make a donation</a></p></section>`:`<section id="apoie"><h2>Apoie o site</h2><p>O site é grátis e sem cadastro. Se você gosta dele, pode ajudar a pagar os custos com qualquer valor.</p><p><a class="btn" href="${DOA}" target="_blank" rel="noopener">Fazer uma doação</a></p></section>`;
// Duelo de estados: endereço do servidor em data/site.json (duelo.url). Vazio = nada aparece. Só nas páginas em português. No computador do dono, data/local.json (fora do git, nunca vai para o site publicado) liga o duelo local: {"duelo":"http://localhost:8100"}. DUELO=0 desliga, para testar como fica publicado.
let LOCAL={};try{LOCAL=JSON.parse(fs.readFileSync(__dirname+"/../data/local.json","utf8"))}catch(e){}
const DUE=process.env.DUELO==="0"?"":process.env.DUELO||(SITE.duelo||{}).url||LOCAL.duelo||"";if(DUE&&!/^(https:\/\/[^"<>\s]+|http:\/\/localhost:\d+\/?)$/.test(DUE))throw new Error("duelo.url precisa ser um link https");
module.exports={on:!!CLIENT,slot,SITE,DOA,doa,DUE};
