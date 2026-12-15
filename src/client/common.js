(()=>{const en=/^(en|es|zh)/.test(document.documentElement.lang);
const tt=document.getElementById("totop");if(tt)tt.onclick=()=>window.scrollTo({top:0,behavior:(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)?"auto":"smooth"});
const f=document.getElementById("cform");if(!f)return;
const m=f.elements.msg,c=document.getElementById("ccount"),st=document.getElementById("cstat");
const upd=()=>{c.textContent=m.value.length+"/500"};m.addEventListener("input",upd);upd();
f.addEventListener("submit",e=>{e.preventDefault();
  if(f.elements.site.value)return;
  const n=f.elements.nome.value.trim(),em=f.elements.email.value.trim(),tx=m.value.trim();
  if(!n||!/^\S+@\S+\.\S+$/.test(em)||!tx){st.textContent=en?"Please fill in your name, a valid e-mail and a comment.":"Preencha o nome, um e-mail válido e o comentário.";return}
  const ep=f.dataset.endpoint,to=f.dataset.mail;
  if(ep){st.textContent=en?"Sending…":"Enviando…";
    fetch(ep,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({name:n,email:em,message:tx})})
      .then(r=>{if(!r.ok)throw 0;f.reset();upd();st.textContent=en?"Thank you! Your message was sent.":"Obrigado! Sua mensagem foi enviada."})
      .catch(()=>{st.textContent=en?"Could not send. Please try again later.":"Não foi possível enviar. Tente novamente mais tarde."})
  }else{
    location.href="mailto:"+to+"?subject="+encodeURIComponent((en?"Site feedback from ":"Contato pelo site: ")+n)+"&body="+encodeURIComponent(tx+"\n\n— "+n+" <"+em+">");
    st.textContent=en?"Your e-mail app should open with the message ready to send.":"Seu aplicativo de e-mail deve abrir com a mensagem pronta para enviar."}
})})();
