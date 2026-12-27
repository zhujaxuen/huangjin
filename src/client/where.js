// Mapa "Onde fica" da página do país: o continente inteiro, com o país pintado; clicar em outro abre a página dele. Carrega só quando chega perto da tela.
(()=>{const box=document.querySelector(".where");if(!box)return;const NS="http://www.w3.org/2000/svg",en=/^(en|es)/.test(document.documentElement.lang),cc=box.dataset.c,cap=document.querySelector(".wname"),txt=cap?cap.textContent:"";
const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const go=()=>fetch(box.dataset.src).then(r=>r.json()).then(m=>{const A=typeof ATLAS!=="undefined"?ATLAS:[],U=window.U||{},v=m.v,s=mk("svg",{viewBox:v.join(" "),role:"img","aria-label":document.querySelector("h1").textContent});box.style.aspectRatio=v[2]+"/"+v[3];
 mk("path",{d:m.x,"class":"wx"},s);[].concat(m.n&&!Array.isArray(m.n[0])?[m.n]:m.n||[]).forEach(q=>mk("rect",{x:q[0],y:q[1],width:q[2],height:q[3],"class":"wi"},s));box.textContent="";box.appendChild(s);let me=null;
 m.c.forEach(r=>{const a=A.find(x=>x[0]===r[0]),me1=r[0]===cc,g=a&&!me1?mk("a",{href:U.countries+(en?a[4]:a[3])+"/",tabindex:-1},s):s,p=mk("path",{d:r[1],"class":me1?"wme":"wc"},g);if(me1)me=[p,r];
  if(a&&cap){p.onpointerenter=()=>cap.textContent=en?a[2]:a[1];p.onpointerleave=()=>cap.textContent=txt}});
 if(me){s.appendChild(me[0]);const b=me[0].getBBox(),d=Math.max(b.width,b.height),R=v[2]*.02,tiny=!(d>0)||b.x<v[0]-v[2]*5;if(d<R*2||tiny){const c=tiny?me[1][2]:[b.x+b.width/2,b.y+b.height/2];if(c){mk("circle",{cx:c[0],cy:c[1],r:R*1.3,"class":"wo"},s);if(d<R*.5||tiny)mk("circle",{cx:c[0],cy:c[1],r:R*.35,"class":"wme"},s)}}}
}).catch(()=>{box.hidden=true;if(cap)cap.hidden=true});
if("IntersectionObserver"in window){const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();go()}},{rootMargin:"300px"});o.observe(box)}else go()})();
