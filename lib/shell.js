const DUE=require("./ads.js").DUE;
module.exports=(LB,U)=>(l,act,dyn)=>{const b=LB[l],u=U[l],c=k=>act===k?' class="on"':"",lg=x=>x===l?' class="on"':"";
return `<div class="app"><div class="scrim" id="scrim"></div><aside id="side"><a class="brand" id="brand" href="${u.home}">${b.brand}</a>
<div class="xpw" id="xpw"></div><div class="srch"><input id="q" type="search" placeholder="${b.search}" aria-label="${b.search}" autocomplete="off"><div id="qres"></div></div>
<h4 id="s1">${b.play}</h4><a id="nHome" href="${u.games}"${c("games")}>${b.home}</a><a class="nav" href="${u.shape}"${c("shape")}>${l==="en"?"World countries":"Países do mundo"}</a><a class="nav" href="${u["gxs:estados"]}">${l==="en"?"States and provinces":"Estados e províncias"}</a>${l==="pt"&&DUE?`<a class="nav" href="${DUE}">Duelo de estados</a>`:""}<a href="${u.badges}">${b.badges} <b id="nBadges"></b></a>
<h4>${b.pod}</h4><div id="pod"></div>
<h4>${b.learn}</h4><a class="nav" href="${u.idiomas}">${b.idiomas}</a><a class="nav" href="${u.blogh}">Blog</a><a class="nav" href="${u.passports}">${b.passports}</a><a class="nav" href="${u.visited}">${b.visited}</a><a class="nav" href="${u.errs}">${b.errs}</a><a id="nCountries" href="${u.countries}"${c("countries")}>${b.countries}</a>
${dyn?'<h4 id="s3"></h4><div id="sq"></div><h4 id="s4"></h4><div id="stats"></div><h4 id="s5"></h4><div id="recs"></div>':""}
<h4 id="s2">${b.create}</h4><a id="nQuiz" href="${u.quiz}"${c("quiz")}>${b.quiz}</a>
<div id="contw" hidden><h4 id="contH"></h4><div id="cont"></div></div><div class="sfoot"><div class="lang" id="lang"><button data-l="pt"${lg("pt")}>PT</button><button data-l="en"${lg("en")}>EN</button><button data-l="es">ES</button></div><button class="sm" id="theme">${b.theme}</button><button class="sm" id="shareSite" hidden>${b.share}</button><p id="sfoot">${b.foot}</p></div></aside>
<main><div class="mtop"><button class="sm" id="burger" aria-label="Menu">☰</button><a class="mbrand" id="mbrand" href="${u.home}">${b.brand}</a></div>`};
