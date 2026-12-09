(()=>{const A=ATLAS,en=/^(en|es)/.test(document.documentElement.lang),u=window.U||{},$=id=>document.getElementById(id);
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const nm=a=>en?a[2]:a[1],href=a=>u.countries+(en?a[4]:a[3])+"/";
function pod(){const el=$("pod");if(!el)return;let h=0;for(const ch of new Date().toLocaleDateString("sv"))h=(h*31+ch.charCodeAt(0))>>>0;
const a=A[h%A.length],l=document.createElement("a"),im=document.createElement("img"),sp=document.createElement("span");
l.href=href(a);im.src="/flags/"+a[0]+".svg";im.alt="";sp.textContent=nm(a);l.append(im,sp);el.innerHTML="";el.appendChild(l)}
window.sideRefresh=()=>{const r=$("review");if(!r)return;let m=[];try{m=JSON.parse(localStorage.getItem("missed")||"[]")}catch(e){}r.hidden=!m.length;const b=r.querySelector("b");if(b)b.textContent=m.length};
function search(){const i=$("q"),o=$("qres");if(!i)return;i.oninput=()=>{const v=norm(i.value);o.innerHTML="";if(v.length<2)return;
A.filter(a=>norm(a[1]).includes(v)||norm(a[2]).includes(v)).slice(0,6).forEach(a=>{const l=document.createElement("a");l.href=href(a);l.textContent=nm(a);o.appendChild(l)})}}
pod();search();sideRefresh()})();
