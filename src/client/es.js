// Tradutor em tempo de execução para as páginas em espanhol: textos de interface gerados pelo JavaScript (em inglês) viram espanhol.
(()=>{const X=window.ESD;if(!X)return;const E=X.E,P=X.P,R=X.R.map(r=>[new RegExp(r[0]),r[1]]);
const tr=s=>{const t=s.trim();if(!t||!/[A-Za-z]/.test(t))return null;const lead=s.slice(0,s.indexOf(t)),tail=s.slice(s.indexOf(t)+t.length);let r=E[t];
 // Nível: "Level 4 · Cartographer", "Level 0 Newcomer (1/5)"
 if(r==null){const m=t.match(/^Level (\d+)( · | )(.+?)( \(\d+\/\d+\))?$/);if(m){const nm=m[3].replace(/^Meridian( \d+)?$/,"Meridiano$1");r="Nivel "+m[1]+m[2]+(E[nm]!=null?E[nm]:nm)+(m[4]||"")}}
 if(r==null&&t.indexOf(" · ")>0){let ch=false;const ps=t.split(" · ").map(x=>{const y=tr(x);if(y!=null&&y!==x){ch=true;return y}return x});if(ch)return lead+ps.join(" · ")+tail}
 if(r==null){for(const p of P)if(t.startsWith(p[0].trim())&&s.indexOf(p[0].trim())===lead.length){r=p[1].trim()+t.slice(p[0].trim().length);return lead+r+tail}}
 if(r==null)for(const[re,rep]of R){if(re.test(t)){r=t.replace(re,rep);break}}
 if(r==null&&t.startsWith("⬆ Level up! ")){const x=tr(t.slice(12));r="⬆ ¡Subiste de nivel! "+(x==null?t.slice(12):x.trim())}
 // Frases compostas com " · ": traduz cada parte
 for(const sep of [" · "," + "])if(r==null&&t.indexOf(sep)>0){let ch=false;const ps=t.split(sep).map(x=>{const y=tr(x);if(y!=null&&y!==x){ch=true;return y}return x});if(ch)r=ps.join(sep)}
 return r==null?null:lead+r+tail};
const AT=["placeholder","aria-label","title","alt"];
function node(n){if(n.nodeType===3){const p=n.parentNode;if(p&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;const r=tr(n.nodeValue);if(r!=null&&r!==n.nodeValue)n.nodeValue=r}
 else if(n.nodeType===1){if(/^(SCRIPT|STYLE|SVG|PATH)$/i.test(n.nodeName))return;AT.forEach(a=>{if(n.hasAttribute&&n.hasAttribute(a)){const r=tr(n.getAttribute(a));if(r!=null&&r!==n.getAttribute(a))n.setAttribute(a,r)}});n.childNodes.forEach(node)}}
const mo=new MutationObserver(ms=>{mo.disconnect();ms.forEach(m=>{if(m.type==="characterData")node(m.target);else if(m.type==="attributes")node(m.target);else m.addedNodes.forEach(node)});go()});
const go=()=>mo.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
const init=()=>{node(document.body);go()};
if(document.body)init();else document.addEventListener("DOMContentLoaded",init);go();
window.ESTR=tr})();
