// História de cada país (/paises/<país>/): data/historia/*.txt. Um país = linha "<código> <data>" (AAAA-MM-DD ou só o ano; a idade é calculada no build)
// e 3 linhas, P (português), E (inglês) e S (espanhol), cada uma com 4 partes separadas por " | ": marco do país atual | origens | história | curiosidade.
const fs=require("fs"),path=require("path"),DIR=path.join(__dirname,"..","data","historia"),H={},ES={};
const cap=s=>s.replace(/^(["“(]*)(.)/,(m,a,b)=>a+b.toUpperCase());
fs.readdirSync(DIR).filter(f=>/\.txt$/.test(f)).forEach(f=>{let c=null;fs.readFileSync(path.join(DIR,f),"utf8").split(/\r?\n/).forEach((x,n)=>{if(!x.trim()||x[0]==="#")return;const er=t=>{throw new Error("data/historia/"+f+":"+(n+1)+": "+t)};let m;
 if(m=x.match(/^([a-z]{2}) (\d{3,4})(-\d\d-\d\d)?$/)){if(H[m[1]])er("país repetido "+m[1]);c=H[m[1]]={y:+m[2],d:m[3]?m[2]+m[3]:""};return}
 m=x.match(/^([PES]) (.+)$/);if(!m||!c)er("linha fora do formato");const p=m[2].split(" | ").map(t=>cap(t.trim()));if(p.length!==4||p.some(t=>!t))er("precisa de 4 partes, tem "+p.length);c[m[1]]=p})});
Object.values(H).forEach(h=>h.E&&h.S&&h.E.forEach((t,i)=>{if(ES[t]&&ES[t]!==h.S[i])throw new Error("data/historia: o mesmo texto em inglês tem duas traduções em espanhol: "+t+" => "+ES[t]+" / "+h.S[i]);ES[t]=h.S[i]}));
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const age=(h,now=new Date())=>{let a=now.getUTCFullYear()-h.y;if(h.d&&now.toISOString().slice(5,10)<h.d.slice(5))a--;return a};
const html=(l,cc)=>{const h=H[cc];if(!h)return"";const en=l==="en",p=en?h.E:h.P,a=new Intl.NumberFormat(en?"en-US":"pt-BR").format(age(h)),d=h.d?new Intl.DateTimeFormat(en?"en-US":"pt-BR",{dateStyle:"long",timeZone:"UTC"}).format(new Date(h.d+"T00:00:00Z")).replace(/^1 de /,"1º de "):h.y;
 return`<h2>${en?"History and age":"História e idade"}</h2><dl class="facts"><dt>${en?"Current country since":"País atual desde"}</dt><dd><span>${d}</span> <small>(${en?a+" years ago":"há "+a+" anos"})</small><br><small>${esc(p[0])}</small></dd><dt>${en?"Origins":"Origens"}</dt><dd>${esc(p[1])}</dd></dl><p class="hist">${esc(p[2])}</p><p class="hist curio"><b>${en?"Did you know?":"Você sabia?"}</b> <span>${esc(p[3])}</span></p>`};
module.exports={H,ES,age,html};
