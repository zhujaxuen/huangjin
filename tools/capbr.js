// Nomes das capitais em português do Brasil (o nome de Portugal continua aceito como variante)
// e corrige capitais desatualizadas: África do Sul = Pretória, Burundi = Gitega (desde 2019; Bujumbura continua aceita). Uso: node tools/capbr.js (idempotente)
const fs=require("fs"),path=require("path");
const BR={"Lusaca":"Lusaka","Sana":"Sanaa","Tasquente":"Tashkent","Tunes":"Túnis","Banguecoque":"Bangkok","Duchambe":"Dushanbe",
"Mebabane":"Mbabane","Moscovo":"Moscou","Melequeoque":"Ngerulmud","Amesterdão":"Amsterdã","Chișinău":"Chisinau","Mónaco":"Mônaco",
"Vienciana":"Vientiane","Bisqueque":"Bishkek","Kuwait":"Cidade do Kuwait","Nur-Sultã":"Astana","Teerão":"Teerã","Bagdade":"Bagdá",
"Nova Deli":"Nova Délhi","Tiblíssi":"Tbilisi","Copenhaga":"Copenhague","Brazavile":"Brazzaville","Jamena":"N'Djamena",
"Yaoundé":"Iaundé","Thimbu":"Thimphu","Erevan":"Ierevan","Andorra-a-Velha":"Andorra la Vella","Djibouti":"Djibuti",
"Helsínquia":"Helsinque","Ouagadougou":"Uagadugu","Cidade do Cabo":"Pretória","Bujumbura":"Gitega"};
// países com mais de uma capital: todas valem (a do mapa continua a mesma); e nomes tradicionais em português e espanhol
const ALIAS={"cap-tz":["Dodoma"],"cap-bj":["Porto-Novo","Porto Novo"],"cap-sz":["Lobamba"],"cap-za":["Bloemfontein"],
"cap-do":["São Domingos"],"cap-mm":["Nepiedó"],"cap-in":["Délhi"],"cap-mu":["Puerto Luis"],"cap-ci":["Yamusukro"]};
const EN={"Nur-Sultan":"Astana","Cape Town":"Pretoria","Bujumbura":"Gitega","Melekeok":"Ngerulmud"};
// lon/lat para ajustar a posição de Pretória e de Gitega pelas capitais vizinhas em cada arquivo
const LL={"cap-ls":[27.48,-29.31],"cap-bw":[25.91,-24.65],"cap-mz":[32.57,-25.97],"cap-sz":[31.13,-26.32],"cap-na":[17.08,-22.56],"cap-zw":[31.05,-17.83],"cap-zm":[28.28,-15.42],"cap-mg":[47.52,-18.88]},PRE=[28.19,-25.75],
LLB={"cap-rw":[30.06,-1.95],"cap-ug":[32.58,0.32],"cap-ke":[36.82,-1.29],"cap-tz":[39.28,-6.8],"cap-cd":[15.31,-4.33]},GIT=[29.92,-3.43];
function fit(D,LL,PRE){const P=D.filter(d=>LL[d[6]]&&d[7]);if(P.length<3)return null;
 // mínimos quadrados: x=a*lon+b*lat+c (idem y)
 const sol=k=>{let A=[[0,0,0],[0,0,0],[0,0,0]],B=[0,0,0];P.forEach(d=>{const v=[...LL[d[6]],1];for(let i=0;i<3;i++){B[i]+=v[i]*d[7][k];for(let j=0;j<3;j++)A[i][j]+=v[i]*v[j]}});
  for(let i=0;i<3;i++){let p=i;for(let r=i+1;r<3;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[B[i],B[p]]=[B[p],B[i]];for(let r=0;r<3;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let j=i;j<3;j++)A[r][j]-=f*A[i][j];B[r]-=f*B[i]}}
  return B.map((b,i)=>b/A[i][i])};
 const X=sol(0),Y=sol(1);return[+(X[0]*PRE[0]+X[1]*PRE[1]+X[2]).toFixed(1),+(Y[0]*PRE[0]+Y[1]*PRE[1]+Y[2]).toFixed(1)]}
const dir=path.join(__dirname,"../data/gx");let n=0;
for(const f of fs.readdirSync(dir)){const p=path.join(dir,f);let s=fs.readFileSync(p,"utf8");const m=s.match(/const D=(\[[\s\S]*?\]);/);if(!m||!/"cap-[a-z]{2}"/.test(m[1]))continue;
 const D=JSON.parse(m[1]);let ch=0;
 D.forEach(d=>{if(typeof d[6]!=="string"||!d[6].startsWith("cap-"))return;const nw=BR[d[0]];if(nw){const al=new Set(d[1]);al.add(d[0]);al.delete(nw);d[1]=[...al];d[0]=nw;ch++}
  if(ALIAS[d[6]]){const al=new Set(d[1]);ALIAS[d[6]].forEach(x=>{if(!al.has(x)){al.add(x);ch++}});d[1]=[...al]}
  if(EN[d[5]]){d[1]=[...new Set([...d[1],d[5]])].filter(x=>x!==EN[d[5]]);d[5]=EN[d[5]];ch++}
  if(d[6]==="cap-za"&&d[0]==="Pretória"&&!d.pre){const xy=fit(D,LL,PRE);if(xy)d[7]=xy;else console.log(f,": sem vizinhos para Pretória");}
  if(d[6]==="cap-bi"&&nw){const xy=fit(D,LLB,GIT);if(xy)d[7]=xy;else console.log(f,": sem vizinhos para Gitega")}});
 if(ch){s=s.replace(m[0],"const D="+JSON.stringify(D)+";");fs.writeFileSync(p,s);n++;console.log(f,ch)}}
// Visitados: regiões com nome de Portugal
const vp=path.join(__dirname,"../data/visit.js");let v=fs.readFileSync(vp,"utf8");v=v.replace(/"Moscovo"/g,'"Moscou"');fs.writeFileSync(vp,v);
console.log("arquivos:",n);
