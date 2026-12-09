// Flashcards em rodadas (12 cartas por rodada): vira o cartão, "já sei" / "ainda não". Progresso em localStorage (<id>:known e <id>:round). Áudio via speechSynthesis.
(()=>{const root=document.getElementById("flash");const DK=typeof DECK!=="undefined"?DECK:typeof HSK!=="undefined"?{id:"hsk1",lang:"zh-CN",d:HSK}:null;if(!root||!DK)return;const WDS=DK.d,RS=12;
const en=/^(en|es)/.test(document.documentElement.lang),i=en?1:0,N=WDS.length;
// rodadas: por tema quando o baralho tem tema (w[4]); temas pequenos juntam-se ao seguinte; temas grandes dividem em rodadas de até 12
const RND=(()=>{const gs=[];WDS.forEach((w,k)=>{const key=w[4]?w[4][0]:"";const g=gs[gs.length-1];if(g&&g.key===key)g.idx.push(k);else gs.push({key,t:w[4]?[w[4][0],w[4][1]]:null,idx:[k]})});
 if(gs[0]&&!gs[0].t){const o=[];for(let a=0;a<N;a+=RS){const ix=[];for(let k=a;k<Math.min(N,a+RS);k++)ix.push(k);o.push({idx:ix,t:null})}return o}
 for(let k=0;k<gs.length-1;k++){if(gs[k].idx.length<6){const n=gs[k+1];n.idx=gs[k].idx.concat(n.idx);n.t=[gs[k].t[0]+" + "+n.t[0],gs[k].t[1]+" + "+n.t[1]];gs[k].idx=[]}}
 const last=gs[gs.length-1];if(last.idx.length<6){for(let k=gs.length-2;k>=0;k--)if(gs[k].idx.length){gs[k].idx=gs[k].idx.concat(last.idx);last.idx=[];break}}
 const o=[];gs.forEach(g=>{const n=g.idx.length;if(!n)return;const c=Math.ceil(n/RS),sz=Math.ceil(n/c);for(let a=0;a<n;a+=sz)o.push({idx:g.idx.slice(a,a+sz),t:g.t})});return o})();
const NR=RND.length;
const T={flip:["Toque no cartão para virar","Tap the card to flip"],know:["Já sei","I know it"],no:["Ainda não","Not yet"],left:["Faltam","Left"],known:["sabidas","known"],audio:["Ouvir","Listen"],round:["Rodada","Round"],locked:["Termine a rodada anterior para liberar","Finish the previous round to unlock"],of:["de","of"],done:["Rodada concluída! Você marcou todas as cartas desta rodada como sabidas.","Round complete! You marked every card in this round as known."],next:["Próxima rodada →","Next round →"],again:["Repetir esta rodada","Repeat this round"],all:["Você concluiu todas as rodadas!","You completed every round!"],keys:["Atalhos: Espaço vira · → já sei · ← ainda não","Shortcuts: Space flips · → know it · ← not yet"],total:["no total","overall"]};
const t=k=>T[k][i],el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
let known=new Set();try{known=new Set(JSON.parse(localStorage.getItem(DK.id+":known")||"[]"))}catch(e){}
const rdone=r=>RND[r].idx.every(k=>known.has(k));
let cleared=0;try{cleared=+localStorage.getItem(DK.id+":cleared")||0}catch(e){}
{let c=0;while(c<NR&&rdone(c))c++;cleared=Math.min(NR,Math.max(cleared,c))}
let rd=0;try{rd=Math.min(NR-1,Math.max(0,+localStorage.getItem(DK.id+":round")||0))}catch(e){}
const save=()=>{try{localStorage.setItem(DK.id+":known",JSON.stringify([...known]));localStorage.setItem(DK.id+":round",rd);localStorage.setItem(DK.id+":cleared",cleared)}catch(e){}};
rd=Math.min(rd,cleared);
const shuf=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
const ids=r=>RND[r].idx;
let q=[],cur=-1,flipped=false;
const build=()=>{q=shuf(ids(rd).filter(k=>!known.has(k)))};
function speak(h){if(!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(h);u.lang=DK.lang;u.rate=.8;speechSynthesis.speak(u)}catch(e){}}
function go(r){rd=r;save();build();flipped=false;draw()}
function draw(){root.innerHTML="";if(!q.length&&rdone(rd)&&rd===cleared&&cleared<NR){cleared++;save()}
 const bar=el("div","fbar");bar.appendChild(el("span","fcount",known.size+"/"+N+" "+t("known")));const pr=el("div","hbar"),fi=el("i");fi.style.width=Math.round(known.size/N*100)+"%";pr.appendChild(fi);bar.appendChild(pr);root.appendChild(bar);
 if(NR>1){const ch=el("div","rchips");ch.setAttribute("role","tablist");for(let r=0;r<NR;r++){const done=r<cleared,lock=r>cleared,b=el("button","rchip"+(r===rd?" on":"")+(done?" ok":"")+(lock?" lock":""),lock?"🔒":done?"✓"+(r+1):String(r+1));b.type="button";b.disabled=lock;b.title=lock?t("locked"):t("round")+" "+(r+1);b.setAttribute("aria-label",t("round")+" "+(r+1));if(!lock)b.onclick=()=>go(r);ch.appendChild(b)}root.appendChild(ch)}
 const mine=ids(rd),kn=mine.filter(k=>known.has(k)).length;
 {const th=RND[rd].t;if(NR>1)root.appendChild(el("p","rinfo",t("round")+" "+(rd+1)+" "+t("of")+" "+NR+(th?" · "+th[i]:"")+" · "+kn+"/"+mine.length))}
 if(!q.length){const all=known.size>=N;root.appendChild(el("p","cmp up",all?t("all"):t("done")));const r2=el("div","hrow");
  if(rd<NR-1){const b=el("button","main",t("next"));b.type="button";b.onclick=()=>go(rd+1);r2.appendChild(b)}
  const a=el("button","sm",t("again"));a.type="button";a.onclick=()=>{mine.forEach(k=>known.delete(k));go(rd)};r2.appendChild(a);root.appendChild(r2);return}
 cur=q[0];const w=WDS[cur],c=el("button","hcard"+(flipped?" fl":""));c.type="button";c.setAttribute("aria-label",t("flip"));
 const f=el("div","hf");{const z=el("div","hz",w[0]);z.lang=DK.lang.slice(0,2);if(DK.lang==="ar-SA")z.dir="rtl";f.appendChild(z)};if(!flipped)f.appendChild(el("small","",t("flip")));else{f.appendChild(el("div","hp",w[1]));f.appendChild(el("div","hm2",w[2+i]))}c.appendChild(f);c.onclick=()=>{flipped=!flipped;draw()};root.appendChild(c);
 const row=el("div","hrow"),a=el("button","sm","🔊 "+t("audio"));a.type="button";a.onclick=()=>speak(w[0]);row.appendChild(a);root.appendChild(row);
 if(flipped){const r2=el("div","hrow"),n=el("button","sm hno","← "+t("no")),y=el("button","main hyes",t("know")+" →");n.type=y.type="button";n.onclick=()=>ans(false);y.onclick=()=>ans(true);r2.appendChild(n);r2.appendChild(y);root.appendChild(r2)}
 root.appendChild(el("p","fhint",t("keys")+" · "+t("left")+": "+q.length))}
function ans(ok){if(!q.length)return;const k=q.shift();if(ok){known.add(k);save()}else q.push(k);flipped=false;draw()}
document.addEventListener("keydown",e=>{if(e.target&&/input|textarea/i.test(e.target.tagName))return;if(e.code==="Space"){e.preventDefault();flipped=!flipped;draw()}else if(e.key==="ArrowRight"&&flipped)ans(true);else if(e.key==="ArrowLeft"&&flipped)ans(false)});
build();draw();
})();
