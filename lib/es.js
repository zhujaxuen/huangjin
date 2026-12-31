// Tradução EN→ES em tempo de build (e dicionário para o cliente). Ordem: dicionário manual > nomes (países, idiomas, moedas, capitais) > regras de modelo.
const fs=require("fs"),path=require("path");
const D=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/data2.json"),"utf8")),M=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/meta.json"),"utf8"));
let MAN={};try{MAN=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/es-dict.json"),"utf8"))}catch(e){}
Object.entries(require("./history.js").ES).forEach(([a,b])=>{MAN[a]=b});
const dn=(l,t)=>new Intl.DisplayNames([l],{type:t,fallback:"none"});
const C={},L={},CU={};
const rEn=dn("en","region"),rEs=dn("es","region"),lEn=dn("en","language"),lEs=dn("es","language"),cEn=dn("en","currency"),cEs=dn("es","currency");
D.forEach(d=>{const es=rEs.of(d[6].toUpperCase());if(es)C[d[5]]=es});
Object.values(M).forEach(m=>{(m.l||[]).forEach(c=>{try{const a=lEn.of(c),b=lEs.of(c);if(a&&b&&a!==b)L[a]=b}catch(e){}});(m.u||[]).forEach(c=>{try{const a=cEn.of(c),b=cEs.of(c);if(a&&b)CU[a]=b}catch(e){}})});
Object.assign(L,require("./idiomas.js").ES);
const CAP=MAN._cap||{};
// ajustes: ICU às vezes devolve o nome diferente do usado no site em EN; alias manuais em MAN._c
Object.assign(C,MAN._c||{});
const CNn={Africa:"África","North America":"América del Norte","South America":"América del Sur",Asia:"Asia",Europe:"Europa",Oceania:"Oceanía",Antarctica:"Antártida"};
const name=s=>MAN[s]||C[s]||CNn[s]||L[s]||CU[s]||CAP[s]||null;
const list=s=>{if(!/, /.test(s))return null;const dot=/\.$/.test(s)?".":"",b=s.replace(/\.$/,"");const q=b.split(", ").map(x=>name(x));return q.some(Boolean)&&q.filter(Boolean).length>=q.length/2?b.split(", ").map((x,i)=>q[i]||x).join(", ")+dot:null};
const RULES=(MAN._rules||[]).map(([a,b])=>[new RegExp(a),b]);
function tr(s){const t=s.trim();if(!t)return s;const lead=s.slice(0,s.indexOf(t)),tail=s.slice(s.indexOf(t)+t.length);
 let r=name(t)||list(t);
 if(!r)r=tmpl(t);
 if(!r){for(const[re,rep]of RULES){const m=t.match(re);if(m){r=t.replace(re,(...a)=>rep.replace(/\$(\d)/g,(_,n)=>{const x=a[+n];return name(x)||x}));break}}}
 return r?lead+r+tail:null}
// ---- modelos (regras programáticas) ----
const UN={States:"Estados",Provinces:"Provincias",Regions:"Regiones",Departments:"Departamentos",Prefectures:"Prefecturas",Cantons:"Cantones",Counties:"Condados",Districts:"Distritos",Governorates:"Gobernaciones",Voivodeships:"Voivodatos","States and territories":"Estados y territorios","Provinces and territories":"Provincias y territorios",
 states:"estados",provinces:"provincias",regions:"regiones",departments:"departamentos",prefectures:"prefecturas",cantons:"cantones",counties:"condados",districts:"distritos",governorates:"gobernaciones",voivodeships:"voivodatos","states and territories":"estados y territorios","provinces and territories":"provincias y territorios",region:"región",capitals:"capitales"};
const CN={"North America and the Caribbean":"América del Norte y el Caribe","the world":"el mundo",Africa:"África","North America":"América del Norte","South America":"América del Sur",Asia:"Asia",Europe:"Europa",Oceania:"Oceanía",Antarctica:"Antártida"};
const nc=c=>c==="the Netherlands"?"los Países Bajos":c==="the United States"?"Estados Unidos":(name(c)||CN[c]||c);
const de=c=>"de "+nc(c);
const esn=x=>x.replace(/,/g,"§").replace(/\./g,",").replace(/§/g,".");
const TM=/(\d+ min(?: \d+ s)?|\d+ s)/.source;
const tmpl=t=>{let m;
 // sufixos
 if(m=t.match(new RegExp("^(.*) · "+TM+"$"))){const h=tr(m[1]);return h?h+" · "+m[2]:null}
 if(m=t.match(new RegExp("^(.*?) ?"+TM+" countdown\\. Free, no sign-up\\.$"))){const h=m[1]?tr(m[1]):"";return h!==null?(h?h+" ":"")+"Cuenta atrás de "+m[2]+". Gratis, sin registro.":null}
 if(m=t.match(/^(.*) (\d+) games to play free in your browser, no sign-up\.$/)){const h=tr(m[1]);return h?h+" "+m[2]+" juegos para jugar gratis en tu navegador, sin registro.":null}
 if(m=t.match(new RegExp("^The clock counts down: "+TM+"(, with 20 random capitals every game)?\\. Accent-free names and variants also count\\.$")))return"La cuenta atrás es de "+m[1]+(m[2]?", con 20 capitales aleatorias en cada partida":"")+". También valen los nombres sin tildes y las variantes.";
 if(m=t.match(new RegExp("^The clock counts down: "+TM+"\\. Each item gets a single try: miss it and the game moves on to the next\\.$")))return"La cuenta atrás es de "+m[1]+". Cada elemento tiene un solo intento: si fallas, el juego pasa al siguiente.";
 if(m=t.match(/^(.*) — click on the map — click where it is \| Meridian$/)){const h=tr(m[1]);return h?h+" — clic en el mapa | Meridiano":null}
 if(m=t.match(/^Quiz · (\d+) questions$/))return"Quiz · "+m[1]+" preguntas";
 if(m=t.match(/^Find the (\d+) (world )?capitals(?: of (.+))? on the map\.$/))return"Encuentra las "+m[1]+" capitales de"+(m[2]?"l mundo":" "+CN[m[3]])+" en el mapa.";
 if(m=t.match(/^Find (.+) on the map\.$/)){const h=tr("Type "+m[1]+" and watch the map fill in.");const x=h&&h.replace(/^Escribe (.+) y mira cómo se (?:completa|llena) el mapa\.$/,"Encuentra $1 en el mapa.");return x&&x!==h?x:null}
 if(m=t.match(/^(.*) — click the flag$/)){const h=tr(m[1]);return h?h+" — clic en la bandera":null}
 if(m=t.match(/^(.*) — click on the map$/)){const h=tr(m[1]);return h?h+" — clic en el mapa":null}
 if(m=t.match(/^(.*) — fill in the map \| Meridian$/)){const h=tr(m[1]);return h?h+" — completa el mapa | Meridiano":null}
 if(m=t.match(/^(.*) — where is the city\? \| Meridian$/)){const h=tr(m[1]);return h?h+" — ¿dónde está la ciudad? | Meridiano":null}
 if(m=t.match(/^(.*) — interactive map \| Meridian$/)){const h=tr(m[1]);return h?h+" — mapa interactivo | Meridiano":null}
 if(m=t.match(/^(.*) — where is the capital\? \| Meridian$/)){const h=tr(m[1]);return h?h+" — ¿dónde está la capital? | Meridiano":null}
 if(m=t.match(/^(.*) — type the country of every flag \| Meridian$/)){const h=tr(m[1]);return h?h+" — escribe el país de cada bandera | Meridiano":null}
 if(m=t.match(/^(.*) — guess the country by its shape \| Meridian$/)){const h=tr(m[1]);return h?h+" — adivina el país por su forma | Meridiano":null}
 if(m=t.match(/^(.*) — geography games \| Meridian$/)){const h=tr(m[1]);return h?h+" — juegos de geografía | Meridiano":null}
 if(m=t.match(/^(.*) \| Meridian$/)){const h=tr(m[1]);return h?h+" | Meridiano":null}
 // nomes de jogos
 if(m=t.match(/^(States and territories|Provinces and territories|States|Provinces|Regions|Departments|Prefectures|Cantons|Counties|Districts|Governorates|Voivodeships) of (.+)$/))return UN[m[1]]+" "+de(m[2]);
 if(m=t.match(/^Capitals of (.+)$/)){return"Capitales de "+(CN[m[1]]||nc(m[1]))}
 if(m=t.match(/^Flags of (.+)$/))return"Banderas de "+(CN[m[1]]||nc(m[1]));
 if(m=t.match(/^Type all (\d+) (states and territories|provinces and territories|states|provinces|regions|departments|prefectures|cantons|counties|districts|governorates|voivodeships) of (.+) and watch the map fill in\.$/))return"Escribe "+(/^(prov|reg|pref|gob)/i.test(UN[m[2]])?"las ":"los ")+m[1]+" "+UN[m[2]]+" "+de(m[3])+" y mira cómo se completa el mapa.";
 if(m=t.match(/^Type all (\d+) countries of (.+) and watch the flags appear\.$/))return"Escribe los "+m[1]+" países de "+CN[m[2]]+" y mira cómo aparecen las banderas.";
 if(m=t.match(/^Find the (\d+) flags of (.+) by the country name\.$/))return"Encuentra las "+m[1]+" banderas de "+CN[m[2]]+" por el nombre del país.";
 if(m=t.match(/^See the (\d+) flags of (.+) and type the country of each one\.$/))return"Mira las "+m[1]+" banderas de "+CN[m[2]]+" y escribe el país de cada una.";
 if(m=t.match(/^Type the (\d+) capitals of (.+)\.$/))return"Escribe las "+m[1]+" capitales de "+CN[m[2]]+".";
 if(m=t.match(/^All (\d+) Meridian games: (.*)$/))return"Los "+m[1]+" juegos de Meridiano: países, banderas, capitales, estados y regiones de varios países. Gratis, sin registro.";
 if(m=t.match(/^Streak of (\d+) in Higher or lower \((.*)\)$/))return"Racha de "+m[1]+" en Mayor o menor ("+({area:"superficie",population:"población",GDP:"PIB"}[m[2]]||m[2])+")";
 if(m=t.match(/^(.+) — ([\d.,]+) km²$/)){const n=name(m[1]);return n?n+" — "+esn(m[2])+" km²":null}
 if(m=t.match(/^(Africa|Asia|Europe|North America|South America|Oceania|Antarctica) \((\d+)\):$/))return CNn[m[1]]+" ("+m[2]+"):";
 if(m=t.match(/^(Africa|Asia|Europe|North America|South America|Oceania|Antarctica): about ([\d.,]+) million km²$/))return CNn[m[1]]+": unos "+esn(m[2])+" millones de km²";
 if(m=t.match(/^Updated (\d+)\/(\d+)\/(\d+)$/))return"Actualizado el "+m[2]+"/"+m[1]+"/"+m[3];
 if(m=t.match(/^Last updated: (\d+)\/(\d+)\/(\d+)\.$/))return"Última actualización: "+m[2]+"/"+m[1]+"/"+m[3]+".";
 if(m=t.match(/^Play (.+)$/)){const h=tr(m[1]);if(h)return"Jugar: "+h}
 // página do país (lib/country.js, lib/history.js)
 if(m=t.match(/^(January|February|March|April|May|June|July|August|September|October|November|December) (\d+), (\d+)$/))return m[2]+" de "+["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][["January","February","March","April","May","June","July","August","September","October","November","December"].indexOf(m[1])]+" de "+m[3];
 if(m=t.match(/^\(([\d,]+) years ago\)$/))return"(hace "+esn(m[1])+" años)";
 if(/^(\d+ min( \d+ s)?|\d+ s)$/.test(t))return t;
 if(m=t.match(/^([\d.,]+) people\/km²$/))return esn(m[1])+" hab./km²";
 if(m=t.match(/^\((?:(\d+)(?:st|nd|rd|th) )?(largest|smallest) in the world\)$/))return"(el "+(m[1]?m[1]+".º ":"")+"más "+(m[2]==="largest"?"grande":"pequeño")+" del mundo)";
 if(m=t.match(/^(\d+) destinations without a visa in advance$/))return m[1]+" destinos sin visado previo";
 if(m=t.match(/^([\d.,]+) km²$/))return esn(m[1])+" km²";
 if(m=t.match(/^([\d.,]+)( million| billion)? people$/)){const b=m[2]===" billion",x=b?String(+m[1]*1000):esn(m[1]);return x+(m[2]?x==="1"?" millón de":" millones de":"")+" habitantes"}
 return null};

module.exports={tr,C,L,CU,name,MAN};
