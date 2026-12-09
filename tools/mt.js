// Gera data/mt.js: ilustração própria dos Sete Cumes (um pico por continente; altura proporcional à altitude).
const fs=require("fs");
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const P=[ // nome PT, apelidos, continente(0 Áf,1 AmN,2 AmS,3 Ásia,4 Eur,5 Oce,6 Ant), nome EN, cx, altitude
["Monte Everest",["everest","chomolungma","sagarmatha","qomolangma","monte chomolungma"],3,"Mount Everest",150,8849],
["Aconcágua",["aconcagua","monte aconcagua","cerro aconcagua"],2,"Aconcagua",305,6961],
["Denali",["mckinley","monte mckinley","mount mckinley","monte denali","mount denali"],1,"Denali",450,6190],
["Kilimanjaro",["kilimandjaro","monte kilimanjaro","monte kilimandjaro","mount kilimanjaro"],0,"Kilimanjaro",590,5895],
["Elbrus",["monte elbrus","mount elbrus","elbruz"],4,"Elbrus",715,5642],
["Monte Vinson",["vinson","maciço vinson","macico vinson","mount vinson","vinson massif"],6,"Mount Vinson",830,4892],
["Puncak Jaya",["carstensz","pirâmide de carstensz","piramide de carstensz","carstensz pyramid","pico jaya","puncak jaya","cartensz"],5,"Puncak Jaya",930,4884]];

const INFO={
"Monte Everest":["Himalaia · Nepal e China (Tibete)","1953 — Edmund Hillary e Tenzing Norgay","Em 2020, Nepal e China anunciaram a medida oficial conjunta: 8.848,86 m.","Himalaya · Nepal and China (Tibet)","1953 — Edmund Hillary and Tenzing Norgay","In 2020 Nepal and China announced a joint official height: 8,848.86 m."],
"Aconcágua":["Andes · Argentina (Mendoza)","1897 — Matthias Zurbriggen","É a montanha mais alta fora da Ásia e a mais alta das Américas.","Andes · Argentina (Mendoza)","1897 — Matthias Zurbriggen","The highest mountain outside Asia and the highest in the Americas."],
"Denali":["Cordilheira do Alasca · Estados Unidos","1913 — Hudson Stuck, Harry Karstens, Walter Harper e Robert Tatum","O nome oficial voltou a ser Denali em 2015; antes era Monte McKinley. Sobe cerca de 5.500 m acima da base.","Alaska Range · United States","1913 — Hudson Stuck, Harry Karstens, Walter Harper and Robert Tatum","Officially renamed Denali in 2015; it was Mount McKinley before. It rises about 5,500 m above its base."],
"Kilimanjaro":["Tanzânia","1889 — Hans Meyer e Ludwig Purtscheller","É um vulcão adormecido e a montanha isolada mais alta do mundo.","Tanzania","1889 — Hans Meyer and Ludwig Purtscheller","A dormant volcano and the tallest free-standing mountain in the world."],
"Elbrus":["Cáucaso · Rússia","1829 — Killar Khashirov (cume leste)","É um vulcão adormecido com dois cumes e a montanha mais alta da Europa, segundo o limite do Cáucaso.","Caucasus · Russia","1829 — Killar Khashirov (east summit)","A dormant volcano with two summits, the highest mountain in Europe by the Caucasus boundary."],
"Monte Vinson":["Montes Ellsworth · Antártida","1966 — expedição americana liderada por Nicholas Clinch","Só foi descoberto em 1958, por aviões da Marinha dos EUA.","Ellsworth Mountains · Antarctica","1966 — American expedition led by Nicholas Clinch","It was only discovered in 1958, by US Navy aircraft."],
"Puncak Jaya":["Papua · Indonésia","1962 — expedição de Heinrich Harrer","Também chamada Pirâmide de Carstensz. É o ponto mais alto da Oceania (Australásia) e o mais alto entre o Himalaia e os Andes.","Papua · Indonesia","1962 — Heinrich Harrer's expedition","Also called Carstensz Pyramid. It is the highest point of Oceania (Australasia) and the highest island peak in the world."]};
const BASE=420,K=0.0312,out=[];
P.forEach(([n,al,c,en,cx,alt],idx)=>{const h=alt*K,hw=h*0.9,pts=[];
 const f=(t,ph)=>{const a=Math.abs(t);return Math.pow(1-a,1.25)+0.035*Math.sin(a*19+ph)*(a>0.04?1:a/0.04)+0.03*(rnd()-.5)*(a>0.04?1:0)};
 const ph=rnd()*6;
 for(let k=-24;k<=24;k++){const t=k/24,x=cx+t*hw,y=BASE-h*Math.max(0,f(t,ph));pts.push([Math.round(x),Math.round(Math.min(BASE,y))])}
 const d="M"+pts.map(p=>p.join(" ")).join("L")+"L"+(cx+hw|0)+" "+BASE+"L"+(cx-hw|0)+" "+BASE+"Z";
 out.push([n,al,c,idx,d,en,"mt"+idx,[cx,Math.round(BASE-h-30-(idx===6?44:0))],0,alt,INFO[n]]);});
// cordilheiras ao fundo (decoração)
const ridge=(base,amp,ph)=>{let d="M0 "+BASE;for(let x=0;x<=1000;x+=20){const y=base-amp*(Math.sin(x/70+ph)*.5+Math.sin(x/23+ph*2)*.25+.5*Math.sin(x/190+ph));d+="L"+x+" "+Math.round(y)}return d+"L1000 "+BASE+"Z"};
const DEC=[ridge(250,38,1.2),ridge(300,30,3.4)];
const STARS=Array.from({length:46},()=>[Math.round(rnd()*1000),Math.round(rnd()*150),+(0.5+rnd()*1.1).toFixed(1)]);
fs.writeFileSync(__dirname+"/../data/mt.js","const D="+JSON.stringify(out)+";const VB=[0,0,1000,420];const DEC="+JSON.stringify(DEC)+";const STARS="+JSON.stringify(STARS)+";");
console.log("ok",out.length);
