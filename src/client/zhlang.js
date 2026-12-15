// Mapa das línguas da China (dados em ZL, de tools/zhlang.js; topojson-client antes deste script)
(function(){
var box=document.getElementById("zlmap");if(!box||typeof ZL==="undefined"||!window.topojson)return;
var lg=document.documentElement.lang||"pt",I=/^en/.test(lg)?1:/^es/.test(lg)?2:/^zh/.test(lg)?3:0,X=ZL.X,Z=X.ZH,SC=ZL.SC,MF=ZL.MF,G=ZL.G,TP=ZL.topo,OBJ=TP.objects.raw;
var t3=function(o,pt,z){if(I===3)return z&&z[pt]||pt;return I&&o&&o[pt]?o[pt][I-1]:pt};
var gN=function(g){return I===3?Z.G[g]:t3(X.G,G[g].n)},scF=function(c,j){var v=SC[c],x=X.SC[c];if(I===3)return Z.SC[c][j===1?0:j===4?1:2];if(!I||!x)return v[j];var e=x[(I-1)*3+(j===1?0:j===4?1:2)];return e==null?v[j]:e};
var mfN=function(c){return I===3?Z.MF[c][0]:I?X.MF[c][(I-1)*2]:MF[c][0]},mfD=function(c){return I===3?Z.MF[c][1]:I?X.MF[c][(I-1)*2+1]:MF[c][3]};
var pv=function(v){return t3(X.V,v,Z.V)},cn=function(c){return t3(X.C,c)},ml=function(s){return t3(X.ML,s,Z.ML)},lkey=function(s){return t3(X.LK,s,Z.LK)},ui=function(k){return I===3?Z.UI[k]:X.UI[k][I]};
var W=900,H=720,NS="http://www.w3.org/2000/svg",view=1;
var el=function(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
var d1=function(g){var s="";(g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:g.type==="MultiLineString"?[g.coordinates]:[]).forEach(function(p){p.forEach(function(r){s+="M"+r.map(function(q){return q[0].toFixed(1)+","+q[1].toFixed(1)}).join("L")+(g.type==="MultiLineString"?"":"Z")})});return s};
var fc=topojson.feature(TP,OBJ).features;
var svg=el("svg",{viewBox:"0 0 900 720",role:"img","aria-label":box.getAttribute("aria-label")||""},box);
var defs=el("defs",{},svg),pat=el("pattern",{id:"zlh",patternUnits:"userSpaceOnUse",width:7,height:7,patternTransform:"rotate(45)"},defs);
el("rect",{width:7,height:7,fill:"#efefef"},pat);el("line",{x1:0,y1:0,x2:0,y2:7,stroke:"#c9c9c9","stroke-width":2},pat);
var gF=el("g",{},svg),gB=el("g",{},svg),gP=el("g",{},svg),gL=el("g",{},svg);
var P=fc.map(function(f,i){var e=el("path",{d:d1(f.geometry),"class":"zla"},gF);e._f=f;e._i=i;return e});
var pr=function(f){return f.properties};// [n,p,v,s,m,ml,z,c]
el("path",{d:d1(topojson.mesh(TP,OBJ,function(a,b){return a.properties[2]!==b.properties[2]})),"class":"zlpv"},gP);
el("path",{d:d1(topojson.mesh(TP,OBJ,function(a,b){return a===b})),"class":"zlol"},gP);
var gbd=d1(topojson.mesh(TP,OBJ,function(a,b){return a!==b&&SC[a.properties[3]][0]!==SC[b.properties[3]][0]}));
var fill=function(p){if(view===1)return SC[p[3]][3].indexOf("url")===0?"url(#zlh)":SC[p[3]][3];return p[4]?MF[p[4]][2]:"#efede8"};
// zoom por viewBox
var vb=[0,0,W,H],k=1;
function setVB(x,y,w){w=Math.max(W/12,Math.min(W,w));var h=w*H/W;x=Math.max(0,Math.min(W-w,x));y=Math.max(0,Math.min(H-h,y));vb=[x,y,w,h];k=W/w;svg.setAttribute("viewBox",vb.map(function(v){return v.toFixed(2)}).join(" "));labels()}
function pt(e){var r=svg.getBoundingClientRect();return[vb[0]+(e.clientX-r.left)/r.width*vb[2],vb[1]+(e.clientY-r.top)/r.height*vb[3]]}
function zoomAt(c,f){var w=vb[2]/f,h=w*H/W;setVB(c[0]-(c[0]-vb[0])*w/vb[2],c[1]-(c[1]-vb[1])*h/vb[3],w)}
// zoom suave: a roda/trackpad muda um alvo e o mapa desliza até ele (cada "clique" da roda ≈ 1,2×)
var tgt=null,raf=0,ani=0;
function clampV(x,y,w){w=Math.max(W/12,Math.min(W,w));var h=w*H/W;return[Math.max(0,Math.min(W-w,x)),Math.max(0,Math.min(H-h,y)),w]}
function step(){raf=0;if(!tgt)return;var n=[0,1,2].map(function(j){return vb[j]+(tgt[j]-vb[j])*0.2}),done=Math.abs(tgt[2]-vb[2])<vb[2]*0.002&&Math.abs(tgt[0]-vb[0])<0.3&&Math.abs(tgt[1]-vb[1])<0.3;
 if(done){setVB(tgt[0],tgt[1],tgt[2]);tgt=null;return}setVB(n[0],n[1],n[2]);raf=requestAnimationFrame(step)}
function zoomTo(c,f){var b=tgt||vb,fx=(c[0]-vb[0])/vb[2],fy=(c[1]-vb[1])/vb[3],w=Math.max(W/12,Math.min(W,b[2]/f)),h=w*H/W;tgt=clampV(b[0]+fx*b[2]-fx*w,b[1]+fy*b[2]*H/W-fy*h,w);ani++;if(!raf)raf=requestAnimationFrame(step)}
svg.addEventListener("wheel",function(e){e.preventDefault();var d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?600:1);d=Math.max(-150,Math.min(150,d));zoomTo(pt(e),Math.exp(-d*(e.ctrlKey?0.01:0.0018)))},{passive:false});
var ptr={},drag=null,pinch=null,moved=0;
svg.addEventListener("pointerdown",function(e){tgt=null;ptr[e.pointerId]=e;moved=0;var ks=Object.keys(ptr);if(ks.length===1)drag={x:e.clientX,y:e.clientY,vb:vb.slice()};if(ks.length===2){var a=ptr[ks[0]],b=ptr[ks[1]];pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),w:vb[2]};drag=null}});
svg.addEventListener("pointermove",function(e){if(!ptr[e.pointerId])return;ptr[e.pointerId]=e;var r=svg.getBoundingClientRect(),ks=Object.keys(ptr);
 if(pinch&&ks.length===2){var a=ptr[ks[0]],b=ptr[ks[1]],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);var c=pt({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2});zoomAt(c,d/pinch.d);pinch.d=d;moved=9;return}
 if(drag){var dx=(e.clientX-drag.x)/r.width*drag.vb[2],dy=(e.clientY-drag.y)/r.height*drag.vb[3];if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>4){moved=9;svg.classList.add("zldrag");if(!svg.hasPointerCapture(e.pointerId))svg.setPointerCapture(e.pointerId)}if(moved)setVB(drag.vb[0]-dx,drag.vb[1]-dy,drag.vb[2])}});
var up=function(e){delete ptr[e.pointerId];if(Object.keys(ptr).length<2)pinch=null;if(!Object.keys(ptr).length){drag=null;svg.classList.remove("zldrag")}};
svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",up);
var anim=function(to){tgt=null;var my=++ani,fr=vb.slice(),t0=performance.now();(function st(t){if(my!==ani)return;var q=Math.min(1,(t-t0)/450),e=q*(2-q);setVB(fr[0]+(to[0]-fr[0])*e,fr[1]+(to[1]-fr[1])*e,fr[2]+(to[2]-fr[2])*e);if(q<1)requestAnimationFrame(st)})(t0)};
var zb=document.getElementById("zlz");
zb.querySelector("[data-z='in']").onclick=function(){var b=tgt||vb;zoomTo([vb[0]+vb[2]/2,vb[1]+vb[3]/2],1.5)};
zb.querySelector("[data-z='out']").onclick=function(){var b=tgt||vb;zoomTo([vb[0]+vb[2]/2,vb[1]+vb[3]/2],1/1.5)};
zb.querySelector("[data-z='re']").onclick=function(){anim([0,0,W])};
// rótulos
// fonte: no mapa inteiro fica como estava; com zoom cresce devagar (raiz do zoom) e fica entre 11 e 15 px na tela
function labels(){gL.textContent="";var rs=(svg.getBoundingClientRect().width||W)/W;(ZL.L[view]||[]).forEach(function(l){var a=Math.sqrt(l[3]);if(a*k<=(view===1?14:26))return;var b=Math.max(8,Math.min(13,6+a/9)),px=b*rs;
 if(k>1.05)px=Math.min(15,Math.max(11,px*Math.sqrt(k)));var fs=px/rs/k;
 var t=el("text",{x:l[1],y:l[2],"text-anchor":"middle",dy:"0.35em","font-size":fs.toFixed(2),"stroke-width":(fs*0.22).toFixed(2)},gL);t.textContent=view===1?scF(l[0],5):lkey(l[0])})}
// dica
var tip=document.getElementById("zltip");
function show(e,f){var p=pr(f),s=SC[p[3]];var h="<b lang=\"zh\">"+p[0]+"</b> <span class=\"mut\">"+p[1]+" · "+pv(p[2])+"</span>";
 h+=s[0]!=="oth"?"<div class=\"g\"><b>"+gN(s[0])+"</b> › "+scF(p[3],1)+" <span class=\"mut\" lang=\"zh\">"+s[2]+"</span></div>":"<div class=\"g\"><b>"+scF(p[3],1)+"</b></div>";
 h+="<div class=\"mut\">"+scF(p[3],4)+"</div>";if(p[4])h+="<div class=\"g\"><b>"+mfN(p[4])+":</b> "+ml(p[5])+"</div>";
 tip.innerHTML=h;tip.hidden=false;var r=box.getBoundingClientRect(),x=e.clientX-r.left+14,y=e.clientY-r.top+14,tw=tip.offsetWidth,th=tip.offsetHeight;
 if(x+tw>r.width)x=e.clientX-r.left-tw-10;if(y+th>r.height)y=e.clientY-r.top-th-10;tip.style.left=Math.max(4,x)+"px";tip.style.top=Math.max(4,y)+"px"}
var hov=null;
gF.addEventListener("pointermove",function(e){if(drag&&moved)return;var t=e.target;if(!t._f)return;if(hov!==t){if(hov)hov.classList.remove("on");hov=t;t.classList.add("on");gF.appendChild(t)}show(e,t._f)});
gF.addEventListener("pointerleave",function(){tip.hidden=true;if(hov)hov.classList.remove("on");hov=null});
gF.addEventListener("click",function(e){if(moved)return;var t=e.target;if(t._f)show(e,t._f)});
// legenda
var leg=document.getElementById("zlleg"),hint=document.getElementById("zlhint"),sw=function(c){return c.indexOf("url")===0?"background:repeating-linear-gradient(45deg,#efefef 0 3px,#c9c9c9 3px 5px)":"background:"+c};
var ORD=["man","jin","wu","hui","gan","xiang","hakka","yue","min","oth"];
function legend(){var h="";if(view===1){ORD.forEach(function(g){h+="<h3>"+gN(g)+" <span lang=\"zh\">"+G[g].z+"</span></h3>";for(var c in SC)if(SC[c][0]===g)h+="<div class=\"it\" data-c=\""+c+"\"><span class=\"sw\" style=\""+sw(SC[c][3])+"\"></span>"+scF(c,1)+"<span class=\"zh\" lang=\"zh\">"+SC[c][2]+"</span></div>"})}
 else{h+="<h3>"+ui("fam")+"</h3>";for(var c in MF)h+="<div class=\"it\" data-c=\""+c+"\"><span class=\"sw\" style=\"background:"+MF[c][2]+"\"></span>"+mfN(c)+"<span class=\"zh\" lang=\"zh\">"+MF[c][1]+"</span></div>";h+="<div class=\"it\"><span class=\"sw\" style=\"background:#efede8\"></span>"+ui("none")+"</div>"}
 leg.innerHTML=h;leg.querySelectorAll(".it[data-c]").forEach(function(it){var c=it.dataset.c;it.onmouseenter=function(){P.forEach(function(e){var p=pr(e._f);e.style.opacity=((view===1?p[3]:p[4])===c)?1:.25})};it.onmouseleave=function(){P.forEach(function(e){e.style.opacity=""})}})}
var bd=el("path",{"class":"zlgb"});
function render(){P.forEach(function(e){e.setAttribute("fill",fill(pr(e._f)))});gB.textContent="";if(view===1){bd.setAttribute("d",gbd);gB.appendChild(bd)}labels();legend();hint.textContent=ui(view===1?"h1":"h2")}
var b1=document.getElementById("zlv1"),b2=document.getElementById("zlv2");
var setV=function(v){view=v;b1.setAttribute("aria-pressed",v===1);b2.setAttribute("aria-pressed",v===2);render()};
b1.onclick=function(){setV(1)};b2.onclick=function(){setV(2)};
render();
// cidades por grupo e subgrupo
var MUNI={"Pequim":"北京","Tianjin":"天津","Xangai":"上海","Chongqing":"重庆","Hong Kong":"香港","Macau":"澳门"},GC={man:"#3f7fcf",jin:"#9b8ae6",wu:"#3fbf9c",hui:"#b49a7a",gan:"#7fbf6a",xiang:"#e88ab2",hakka:"#f2c14e",yue:"#f47a3c",min:"#e04848",oth:"#999"};
var by={};fc.forEach(function(f){var p=pr(f),s=p[3],v=p[2];by[s]=by[s]||{};var L=by[s][v]=by[s][v]||[],c=MUNI[v]?v:p[7];if(!L.some(function(x){return x.c===c}))L.push({c:c,z:MUNI[v]||p[6],n:MUNI[v]?"":p[0],v:v})});
var h="",esc=function(s){return String(s).replace(/"/g,"&quot;")};
ORD.forEach(function(g){var cs=Object.keys(SC).filter(function(c){return SC[c][0]===g&&by[c]});if(!cs.length)return;
 h+="<div class=\"cg\" style=\"--gc:"+GC[g]+"\"><h3>"+gN(g)+(G[g].z?"<span lang=\"zh\">"+G[g].z+"</span>":"")+"</h3><div class=\"cgrid\">";
 cs.forEach(function(c){var pvs=Object.keys(by[c]).sort(function(a,b){return pv(a).localeCompare(pv(b),lg)}),n=pvs.reduce(function(s,q){return s+by[c][q].length},0);
  h+="<div class=\"cc\"><h4><span class=\"sw\" style=\""+sw(SC[c][3])+"\"></span>"+scF(c,1)+" <span class=\"zh\" lang=\"zh\">"+SC[c][2]+"</span><small>"+n+" "+ui(n===1?"area":"areas")+"</small></h4><p class=\"ds\">"+scF(c,4)+"</p>";
  pvs.forEach(function(v){var L=by[c][v];h+="<div class=\"pv\"><b>"+pv(v)+(MUNI[v]?"":I===3?"：":":")+"</b>"+(MUNI[v]?"<button type=\"button\" data-v=\""+esc(v)+"\"><span lang=\"zh\">"+MUNI[v]+"</span></button>":L.map(function(x){return "<button type=\"button\" data-n=\""+esc(x.n)+"\" data-v=\""+esc(x.v)+"\">"+(I===3?x.z+"<span>"+x.c+"</span>":cn(x.c)+"<span lang=\"zh\">"+x.z+"</span>")+"</button>"}).join(""))+"</div>"});h+="</div>"});
 h+="</div></div>"});
var cities=document.getElementById("zlcities");cities.innerHTML=h;
cities.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(view!==1)setV(1);
 var sel=P.filter(function(q){var p=pr(q._f);return b.dataset.n?p[0]===b.dataset.n&&p[2]===b.dataset.v:p[2]===b.dataset.v});if(!sel.length)return;
 var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;sel.forEach(function(q){var r=q.getBBox();x0=Math.min(x0,r.x);y0=Math.min(y0,r.y);x1=Math.max(x1,r.x+r.width);y1=Math.max(y1,r.y+r.height)});
 var w=Math.min(W,Math.max(W/8,Math.max(x1-x0,(y1-y0)*W/H)/0.35));box.scrollIntoView({behavior:"smooth",block:"center"});
 anim([(x0+x1)/2-w/2,(y0+y1)/2-w*H/W/2,w]);P.forEach(function(q){q.style.opacity=sel.indexOf(q)>=0?1:.35});setTimeout(function(){P.forEach(function(q){q.style.opacity=""})},2600)});
})();
