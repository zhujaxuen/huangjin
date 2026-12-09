// Maior ou menor: duas bandeiras, um valor escondido. Sequência até errar.
(()=>{const en=/^(en|es)/.test(document.documentElement.lang),i=en?1:0,U=window.U||{},root=document.getElementById("hlroot");if(!root||typeof HL==="undefined")return;
const base=typeof U.base==="string"?U.base:"/",loc=(document.documentElement.lang.slice(0,2)==="es"?"es-ES":en?"en-US":"pt-BR");
const nf=new Intl.NumberFormat(loc),cf=new Intl.NumberFormat(loc,{notation:"compact",maximumFractionDigits:1});
const MET={area:{k:3,n:["Área","Area"],f:v=>nf.format(v)+" km²",q:["tem mais área que","have more area than"]},
 pop:{k:4,n:["População","Population"],f:v=>nf.format(v),q:["tem mais gente que","have more people than"]},
 gdp:{k:5,n:["PIB","GDP"],f:v=>"US$ "+cf.format(v*1e6),q:["tem PIB maior que","have a larger GDP than"]}};
const T={up:["Tempo esgotado!","Time is up!"],hi:["Maior","Higher"],lo:["Menor","Lower"],streak:["Sequência","Streak"],best:["Recorde","Best"],again:["Jogar de novo","Play again"],
 over:["Fim de jogo. Sequência:","Game over. Streak:"],rec:["Novo recorde!","New record!"],q:["Em relação a ","Compared with "],
 hint:["O país da direita tem um valor maior ou menor que o da esquerda?","Is the country on the right higher or lower than the one on the left?"]};
const t=k=>T[k][i],$=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
let m="area",L,R,streak=0,locked=false,recent=[],b0=0,t0=0,tm=0,dead=false;const LIM=90,mmss=x=>Math.floor(x/60)+":"+String(x%60).padStart(2,"0");
const left=()=>t0?Math.max(0,LIM-Math.floor((Date.now()-t0)/1000)):LIM;
function tick(){const e=document.getElementById("hlt");if(e){const l=left();e.textContent="⏱ "+mmss(l);e.className=l<=15?"low":""}if(t0&&left()<=0)endGame()}
const best=()=>{try{return +localStorage.getItem("hl:"+m)||0}catch(e){return 0}},setBest=v=>{try{localStorage.setItem("hl:"+m,String(v))}catch(e){}};
const val=(r)=>r[MET[m].k],pool=()=>HL.filter(r=>val(r)>0);
function pick(not){const p=pool();for(let n=0;n<80;n++){const r=p[Math.floor(Math.random()*p.length)];if(r===not||recent.includes(r[0]))continue;if(not){const a=val(r),b=val(not),q=a>b?a/b:b/a;if(q<1.04)continue}return r}return p[Math.floor(Math.random()*p.length)]}
function card(r,show,side){const c=$("div","hlc "+side),im=$("img");im.src=base+"flags/"+r[0]+".svg";im.alt="";c.append(im,$("h3",null,r[1+i]),$("p","v",show?MET[m].f(val(r)):"?"));return c}
function render(over,ok){root.innerHTML="";
 const bar=$("div","hlbar");Object.keys(MET).forEach(k=>{const b=$("button",k===m?"on":"",MET[k].n[i]);b.type="button";b.onclick=()=>{if(k!==m){m=k;newGame()}};bar.appendChild(b)});root.appendChild(bar);
 const st=$("p","hlst");st.append(t("streak")+": ",$("b",null,String(streak)),"  ·  "+t("best")+": ",$("b",null,String(best())),"  ·  ",$("b","hlt","⏱ "+mmss(left())));st.lastChild.id="hlt";root.appendChild(st);
 root.appendChild($("p","hlq",en?"Does "+R[2]+" "+MET[m].q[1]+" "+L[2]+"?":R[1]+" "+MET[m].q[0]+" "+L[1]+"?"));
 const g=$("div","hlgrid");g.append(card(L,true,"l"),card(R,!!over,"r"+(over?(ok?" ok":" bad"):"")));root.appendChild(g);
 if(!over){const bs=$("div","hlbtn"),h=$("button",null,"▲ "+t("hi")),l=$("button",null,"▼ "+t("lo"));h.type=l.type="button";h.onclick=()=>guess(1);l.onclick=()=>guess(-1);bs.append(h,l);root.appendChild(bs)}
 return}
function guess(d){if(locked||dead)return;locked=true;if(!t0){t0=Date.now();tm=setInterval(tick,250)}const ok=(val(R)>val(L)?1:-1)===d;
 if(ok){streak++;if(streak>best())setBest(streak);if(window.MVBADGES)MVBADGES.onHL(streak,m);render(true,true);setTimeout(()=>{if(dead)return;recent.push(L[0]);recent=recent.slice(-6);L=R;R=pick(L);locked=false;render(false)},1100)}
 else endGame()}
function endGame(up){if(dead)return;dead=true;clearInterval(tm);const nb=streak>b0;const got=window.MVBADGES?MVBADGES.onHL(streak,m):[];render(true,false);if(window.MVEND)MVEND.end(root,"hl-"+m,streak,0,t0?Math.min(LIM,Math.round((Date.now()-t0)/1000)):0,document.title.split(" — ")[0]);
  const e=$("div","hlend");e.append($("h2",null,(left()<=0?t("up")+" ":"")+t("over")+" "+streak));if(nb&&streak>0)e.append($("p",null,t("rec")));
  if(got.length)e.append($("p","bdg","🏅 "+(en?"New badge: ":"Novo selo: ")+MVBADGES.text(got)));
  const b=$("button","again",t("again"));b.type="button";b.onclick=newGame;e.appendChild(b);root.appendChild(e);locked=false}
function newGame(){clearInterval(tm);t0=0;dead=false;b0=best();streak=0;recent=[];locked=false;L=pick(null);R=pick(L);render(false)}
newGame();
})();
