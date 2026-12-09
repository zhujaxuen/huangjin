const fs=require("fs"),path=require("path");
const S="site",O="prev";fs.rmSync(O,{recursive:true,force:true});
const pages=[];(function walk(d){for(const f of fs.readdirSync(path.join(S,d))){const r=d?d+"/"+f:f,st=fs.statSync(path.join(S,r));if(st.isDirectory()){if(["flags","assets"].includes(r))continue;if(/^(paises|en\/countries)\/./.test(r))continue;walk(r)}else if(f==="index.html")pages.push(r)}})("");
const w=(f,c)=>{const p=path.join(O,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c)};
const fix=(v,p)=>{if(!v.startsWith("/")||v.startsWith("//"))return v;let[a,q]=v.split("?");if(a==="/")a="/index.html";else if(a.endsWith("/"))a+="index.html";return p+a.slice(1)+(q!==undefined?"?"+q:"")};
for(const pg of pages){
  let h=fs.readFileSync(path.join(S,pg),"utf8");const depth=pg.split("/").length-1,p="../".repeat(depth);
  h=h.replace(/window\.U=(\{.*?\})<\/script>/,(m,j)=>{const u=JSON.parse(j);for(const k in u)u[k]=fix(u[k],p);u.base=p;return "window.U="+JSON.stringify(u)+"</script>"});
  h=h.replace(/(href|src)="(\/[^"]*)"/g,(m,a,v)=>`${a}="${fix(v,p)}"`);
  h=h.replace(/href="https:\/\/SEU-DOMINIO\.com([^"]*)"/g,(m,v)=>`href="${fix(v||"/",p)}"`);
  h=h.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g,"");
  if(pg==="index.html"){
    const t=h.match(/<title>.*?<\/title>/)[0],u=h.match(/<script>[^<]*?window\.U=.*?<\/script>/)[0],css=`<link rel="stylesheet" href="assets/style.css">`,font=h.match(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/)[0];
    let b=h.slice(h.indexOf("<body"));b=b.slice(b.indexOf(">")+1).replace("</body></html>","");
    h=t+font+css+u+`<script>document.documentElement.lang="pt-BR"</script>`+b;
  }
  w(pg,h);
}
const AW=d=>{for(const f of fs.readdirSync(path.join(S,"assets",d))){const rf=d?d+"/"+f:f;if(fs.statSync(path.join(S,"assets",rf)).isDirectory()){AW(rf);continue}let c=fs.readFileSync(path.join(S,"assets",rf),"utf8");
  if(/(^|\/)(app|side)\.js$/.test(rf)){c=c.replace(/"\/flags\/"/g,'U.base+"flags/"').replace(/src="\/flags\//g,'src="${U.base}flags/').replace(/(?<![\w.])\/flags\//g,"flags/");}
  c=c.split('if(navigator.serviceWorker)navigator.serviceWorker.register("/sw.js").catch(()=>{});').join("");c=c.split('if(navigator.serviceWorker)navigator.serviceWorker.register("/sw.js").catch(()=>{})').join("");
  w("assets/"+rf,c)}};AW("");
fs.mkdirSync(O+"/flags",{recursive:true});for(const f of fs.readdirSync(S+"/flags"))fs.copyFileSync(path.join(S,"flags",f),path.join(O,"flags",f)) ;
