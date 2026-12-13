// Países que visitei: clique no mapa (ou marque na lista) os países e, nos 9 países grandes, os estados/províncias.
// Fica salvo só neste navegador (localStorage "visited"). Dados: data/visit.js (VB, V=[id,pt,en,es,path,país-mãe,ponto]).
(function(){
const box=document.getElementById("visit");if(!box)return;
const L=(document.documentElement.lang||"pt").slice(0,2),li=L==="pt"?1:L==="es"?3:2;
const T={pt:{c:"Você visitou %a de %b países",s:"Buscar país ou estado…",z:"Clique no mapa ou marque na lista. Fica salvo só neste navegador.",sh:"Compartilhar",cp:"Copiado!",cl:"Limpar tudo",cq:"Apagar todos os países marcados?",st:"Visitei %a de %b países no Meridiano 🌍",reg:"estados/províncias",lst:"Escolha os países"},
 en:{c:"You have visited %a of %b countries",s:"Search a country or state…",z:"Click the map or tick the list. It is saved only in this browser.",sh:"Share",cp:"Copied!",cl:"Clear all",cq:"Remove all ticked countries?",st:"I have visited %a of %b countries on Meridian 🌍",reg:"states/provinces",lst:"Choose countries"},
 es:{c:"Has visitado %a de %b países",s:"Buscar país o estado…",z:"Haz clic en el mapa o marca en la lista. Se guarda solo en este navegador.",sh:"Compartir",cp:"¡Copiado!",cl:"Borrar todo",cq:"¿Borrar todos los países marcados?",st:"He visitado %a de %b países en Meridiano 🌍",reg:"estados/provincias",lst:"Elige los países"}}[L]||{};
const NS="http://www.w3.org/2000/svg",K="visited";
let on=new Set();try{on=new Set(JSON.parse(localStorage.getItem(K)||"[]"))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify([...on]))}catch(e){}};
// emenda em 169°O, como nos jogos (fill.js): a Oceania fica toda à direita
const WSEAM=61.1,wsh=d=>typeof d!=="string"?d:d.replace(/M(-?[\d.]+)[ ,](-?[\d.]+)([^M]*)/g,(s,x,y,r)=>{const n=(r.match(/-?\d*\.?\d+/g)||[]).map(Number);let cx=+x,sx=cx,k=1;for(let i=0;i+1<n.length;i+=2){cx+=n[i];sx+=cx;k++}return sx/k<WSEAM?"M"+(Math.round((+x+2000)*10)/10)+" "+y+r:s});
if(VB[0]===0&&VB[2]===2000){VB[0]=WSEAM;V.forEach(r=>{r[4]=wsh(r[4]);if(r[6]&&r[6][0]<WSEAM)r[6]=[r[6][0]+2000,r[6][1]]})}
const rows=V.map(r=>({id:r[0],nm:r[li],d:r[4],par:r[5],pt:r[6]})),byId={},kids={};
rows.forEach(r=>{byId[r.id]=r;if(r.par)(kids[r.par]=kids[r.par]||[]).push(r)});
const countries=rows.filter(r=>!r.par);
// Hong Kong também aparece na lista das províncias da China (é a mesma caixa: marcar num lugar marca no outro)
const sub=c=>kids[c.id].concat(c.id==="cn"&&byId.hk?[byId.hk]:[]);
const visitedC=c=>on.has(c.id)||(kids[c.id]||[]).some(k=>on.has(k.id));
// ---- interface
box.innerHTML='<div class="vtop"><b id="vcount"></b><span class="vbtns"><button type="button" class="sm" id="vshare"></button><button type="button" class="sm" id="vclear"></button></span></div><div class="vmap" id="vmap"><div class="fzoom"><button type="button" data-z="1.6" aria-label="Zoom +">+</button><button type="button" data-z="0.625" aria-label="Zoom −">−</button><button type="button" data-z="0" aria-label="Reset">⟲</button></div><div class="vname" id="vname"></div></div><p class="tag">'+T.z+'</p><h2>'+T.lst+'</h2><input type="search" id="vq" placeholder="'+T.s+'"><div id="vlist" class="vlist"></div>';
const $=id=>document.getElementById(id);$("vshare").textContent=T.sh;$("vclear").textContent=T.cl;
const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox",VB.join(" "));$("vmap").prepend(svg);
const sea=document.createElementNS(NS,"rect");sea.setAttribute("x",-5000);sea.setAttribute("y",-5000);sea.setAttribute("width",20000);sea.setAttribute("height",20000);sea.setAttribute("class","vsea");svg.appendChild(sea);if(typeof XL==="string"){const xl=document.createElementNS(NS,"path");xl.setAttribute("d",wsh(XL));xl.setAttribute("class","fxl");svg.appendChild(xl)}
const el={};rows.forEach(r=>{let e;if(r.d){e=document.createElementNS(NS,"path");e.setAttribute("d",r.d)}else if(r.pt){e=document.createElementNS(NS,"circle");e.setAttribute("cx",r.pt[0]);e.setAttribute("cy",r.pt[1]);e.setAttribute("r",3)}else return;
 e.setAttribute("class","vreg"+(r.pt&&!r.d?" vdot":""));/* bolinha só quando não há contorno; país pequeno não fica destacado de longe */e.dataset.id=r.id;svg.appendChild(e);el[r.id]=e});
// pontos por cima dos países grandes
rows.filter(r=>r.pt).forEach(r=>svg.appendChild(el[r.id]));
function paint(){rows.forEach(r=>{const e=el[r.id];if(!e)return;e.classList.toggle("von",on.has(r.id))});
 const n=countries.filter(visitedC).length;$("vcount").textContent=T.c.replace("%a",n).replace("%b",countries.length);
 document.querySelectorAll("#vlist input").forEach(i=>{const r=byId[i.value];i.checked=on.has(r.id)||(!r.par&&kids[r.id]&&visitedC(r)&&!kids[r.id].length)});
 document.querySelectorAll("#vlist details").forEach(d=>{const c=byId[d.dataset.c],k=sub(c),m=k.filter(x=>on.has(x.id)).length;d.querySelector("small").textContent=m?" ("+m+"/"+k.length+")":""})}
function toggle(id){const r=byId[id];if(!r)return;if(on.has(id))on.delete(id);else on.add(id);save();paint()}
// ---- lista com caixas (países; os grandes abrem a lista de estados)
const col=new Intl.Collator(L);countries.sort((a,b)=>col.compare(a.nm,b.nm));
// Shanxi logo depois de Shaanxi (nomes quase iguais)
const sk=r=>r.id==="cn-sx"&&byId["cn-sn"]?byId["cn-sn"].nm+"\u0001":r.nm;
const chk=r=>'<label><input type="checkbox" value="'+r.id+'"> '+r.nm+'</label>';
$("vlist").innerHTML=countries.map(c=>kids[c.id]?'<details data-c="'+c.id+'"><summary>'+c.nm+'<small></small></summary><div>'+sub(c).sort((a,b)=>col.compare(sk(a),sk(b))).map(chk).join("")+'</div></details>':chk(c)).join("");
$("vlist").addEventListener("change",e=>{if(e.target.matches("input"))toggle(e.target.value)});
$("vq").addEventListener("input",()=>{const q=$("vq").value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
 document.querySelectorAll("#vlist > label, #vlist details").forEach(n=>{const t=n.textContent.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");const hit=!q||t.includes(q);n.hidden=!hit;if(n.tagName==="DETAILS")n.open=!!q&&hit})});// pesquisou um país com estados: a lista abre (em 3 colunas, ver .vlist details[open])
// ---- zoom, arrastar e clique
let vb=VB.slice();const setVB=()=>svg.setAttribute("viewBox",vb.join(" "));
const clamp=()=>{vb[2]=Math.min(VB[2],Math.max(VB[2]/40,vb[2]));vb[3]=vb[2]*VB[3]/VB[2];vb[0]=Math.max(VB[0],Math.min(VB[0]+VB[2]-vb[2],vb[0]));vb[1]=Math.max(VB[1],Math.min(VB[1]+VB[3]-vb[3],vb[1]))};
const zoom=(f,cx,cy)=>{if(!f){vb=VB.slice();setVB();return}const nw=vb[2]/f;if(cx==null){cx=vb[0]+vb[2]/2;cy=vb[1]+vb[3]/2}vb=[cx-(cx-vb[0])/f,cy-(cy-vb[1])/f,nw,nw*VB[3]/VB[2]];clamp();setVB()};
const pt=e=>{const b=svg.getBoundingClientRect();return[vb[0]+(e.clientX-b.left)/b.width*vb[2],vb[1]+(e.clientY-b.top)/b.height*vb[3]]};
$("vmap").querySelectorAll(".fzoom button").forEach(b=>b.onclick=()=>zoom(+b.dataset.z));
svg.addEventListener("wheel",e=>{e.preventDefault();const p=pt(e);zoom(e.deltaY<0?1.25:0.8,p[0],p[1])},{passive:false});
let dn=null,moved=false;
svg.addEventListener("pointerdown",e=>{dn=[e.clientX,e.clientY,vb[0],vb[1]];moved=false});
svg.addEventListener("pointermove",e=>{const t=e.target.dataset&&e.target.dataset.id;$("vname").textContent=t?byId[t].nm+(byId[t].par?" · "+byId[byId[t].par].nm:""):"";
 if(!dn)return;const b=svg.getBoundingClientRect(),dx=e.clientX-dn[0],dy=e.clientY-dn[1];if(Math.abs(dx)+Math.abs(dy)>4)moved=true;if(moved&&vb[2]<VB[2]){vb[0]=dn[2]-dx/b.width*vb[2];vb[1]=dn[3]-dy/b.height*vb[3];clamp();setVB()}});
svg.addEventListener("pointerup",e=>{if(dn&&!moved){const t=e.target.dataset&&e.target.dataset.id;if(t){toggle(t);$("vname").textContent=byId[t].nm}}dn=null});
svg.addEventListener("pointerleave",()=>{dn=null;$("vname").textContent=""});
// ---- compartilhar e limpar
$("vshare").onclick=async()=>{const n=countries.filter(visitedC).length,txt=T.st.replace("%a",n).replace("%b",countries.length)+"\n"+location.href;
 try{if(navigator.share&&matchMedia("(pointer:coarse)").matches){await navigator.share({text:txt});return}await navigator.clipboard.writeText(txt);$("vshare").textContent=T.cp;setTimeout(()=>$("vshare").textContent=T.sh,1500)}catch(e){}};
$("vclear").onclick=()=>{if(on.size&&confirm(T.cq)){on.clear();save();paint()}};
paint();
})();
