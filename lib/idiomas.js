// Idiomas de cada país: "oficiais | também falados". Conferido em dez/2026 com a Wikipédia em inglês (caixa de dados e seção de línguas de cada país).
// "Também falados" = língua materna ou de casa de uns 8% ou mais, ou a língua comum entre os povos do país (ex.: krio, wolof).
// Exceções: línguas oficiais em regiões da Espanha e as maiores línguas da Índia (mais de 60 milhões de falantes cada).
// Indígenas do Brasil ficam de fora de propósito (menos de 0,5%, decisão do usuário). "+12" = e mais 12 oficiais.
const T=`
zm eng|bem nya toi
zw sna nde eng +13|
za zul xho afr eng nso tsn sot tso ssw ven nbl zas|
na eng|wam naq kwn afr her
bw eng|tsn
ls sot eng|
sz ssw eng|
mz por|vmw tso ngl seh
mw eng|nya yao tum
tz swa eng|suk
ke swa eng|kik luy kln luo kam
ug eng swa|lug nyn xog
rw kin eng fra swa|
bi run fra eng|swa
et amh orm som tir aar|
er tir ara eng|tig
dj fra ara|som aar
so som|ara
ss eng|ara din nus
sd ara eng|
eg ara|
ly ara|
tn ara|fra
dz ara ber|fra
ma ara ber|fra
mr ara|ful fra
ml bam +12|ful fra
bf mos dyu ful bis_|fra
ne hau|dje fra ttq ful
ng eng|hau yor ibo pcm
gh eng|aka ewe
ci fra|dyu bci
sn fra|wol ful srr
gm eng|man ful wol snk
gw por|pov ful ble
gn fra|ful mnk sus
sl eng|kri men tem
lr eng|kpe bsq grb
tg fra|ewe kbp
bj fra|fon yor ajg bba
cm fra eng|ful wes
td ara fra|sba
cf sag fra|
cg fra|lin ktu
cd fra|lin swa kon lua
ga fra|fan
gq spa fra por|fan
st por|cri kea
cv por|kea
ao por|umb kmb
mg mlg fra|
mu eng fra|mfe
sc crs eng fra|
km zdj fra ara|
us eng|spa
ca eng fra|
mx spa|
gt spa|myn
bz eng|spa bjz myn
hn spa|
sv spa|
ni spa|
cr spa|
pa spa|
cu spa|
do spa|
ht hat fra|
jm eng|jam
tt eng|trf
bb eng|bjs
gy eng|gyn
ag eng|aig
kn eng|skc
vc eng|svc
gd eng|gcl
lc eng|acf
dm eng|acf
bs eng|bah hat
sr nld|srn hns
co spa|
ve spa|
ec spa|
pe spa que aym|
bo spa que aym grn +33|
py spa grn|por
ar spa|
uy spa|
cl spa|
br por|
gb eng|
ie gle eng|
fr fra|
es spa|cat glg eus
pt por|
it ita|
de deu|
at deu|
ch deu fra ita roh|
li deu|
lu ltz fra deu|por
be nld fra deu|
nl nld|
dk dan|
no nor smi|
se swe|
fi fin swe|
is isl|
ee est|rus
lv lav|rus
lt lit|
pl pol|
cz ces|
sk slk|hun
hu hun|
ro ron|
bg bul|tur
md ron|rus
ua ukr|rus
by bel rus|
ru rus|
gr ell|
cy ell tur|
mt mlt eng|
al sqi|
mk mkd sqi|
xk sqi srp|
rs srp|
ba bos hrv srp|
me cnr|srp
si slv|
hr hrv|
sm ita|
va ita lat|
mc fra|
ad cat|spa por fra
am hye|
ge kat|
az aze|
tr tur|kur
il heb|ara rus
lb ara|fra eng
sy ara|kur
jo ara|
iq ara kur|
ir fas|aze kur
sa ara|
kw ara|eng
qa ara|eng
bh ara|eng
ae ara|eng
om ara|
ye ara|
af prs pus|uzb
pk urd eng|pan pus snd skr
in hin eng|ben mar tel tam
np nep|mai
bt dzo|nep tsj
bd ben|
lk sin tam|
mv div|
mm mya|shn kar
th tha|tts nod sou
la lao|kjg hmn
kh khm|
vn vie|
my msa|eng zho tam
bn msa|eng zho
sg eng msa cmn tam|
id ind|jav sun
ph fil eng|ceb ilo
tl tet por|mgm mkz
cn cmn|
jp jpn|
kr kor|
kp kor|
mn mon|
kz kaz rus|
uz uzb|
tm tuk|rus uzb
kg kir rus|uzb
tj tgk|rus uzb
au eng|
nz eng mri nzs|
fj eng fij hif|
pg tpi eng hmo|
sb eng|pis
vu bis eng fra|
ws smo eng|
to ton eng|
tv tvl eng|
ki gil eng|
nr nau eng|
pw pau eng|
mh mah eng|
fm eng|chk pon`;
// sem língua oficial na lei do país inteiro (só na prática): o rótulo vira "Idioma principal"
const PRINC=new Set("au gb mx jp ar uy cl er mu ba".split(" "));
// nomes [pt, en, es] dos que o Node não conhece ou chama de um jeito estranho
const N={run:["kirundi","Kirundi","kirundi"],toi:["tonga da Zâmbia","Zambian Tonga","tonga de Zambia"],wam:["oshiwambo","Oshiwambo","oshiwambo"],naq:["khoekhoe","Khoekhoe","khoekhoe"],kwn:["kwangali","Kwangali","kwangali"],ngl:["lomwe","Lomwe","lomwe"],luo:["luo","Luo","luo"],ber:["berbere","Berber","bereber"],bci:["baulê","Baoulé","baulé"],mnk:["maninca","Maninka","maninka"],ble:["balanta","Balanta","balanta"],pov:["crioulo da Guiné-Bissau","Guinea-Bissau Creole","criollo de Guinea-Bisáu"],kri:["krio","Krio","krio"],bsq:["bassa","Bassa","bassa"],kbp:["kabiyé","Kabiye","kabiyé"],ajg:["aja","Aja","aja"],bba:["bariba","Bariba","bariba"],bis_:["bissa","Bissa","bissa"],wes:["pidgin camaronês","Cameroonian Pidgin","pidgin camerunés"],sba:["ngambay (sara)","Ngambay (Sara)","ngambay (sara)"],ktu:["quituba","Kituba","kituba"],kon:["quicongo","Kikongo","kikongo"],cri:["forro","Forro Creole","forro"],mfe:["crioulo mauriciano","Mauritian Creole","criollo mauriciano"],crs:["crioulo seichelense","Seychellois Creole","criollo seychelense"],zdj:["comoriano","Comorian","comorense"],
 myn:["línguas maias","Mayan languages","lenguas mayas"],bjz:["crioulo de Belize","Belizean Creole","criollo beliceño"],jam:["patoá jamaicano","Jamaican Patois","patois jamaicano"],trf:["crioulo de Trinidad","Trinidadian Creole","criollo trinitense"],bjs:["bajan (crioulo de Barbados)","Bajan Creole","bajan (criollo de Barbados)"],gyn:["crioulo guianês","Guyanese Creole","criollo guyanés"],aig:["crioulo antiguano","Antiguan Creole","criollo antiguano"],skc:["crioulo de São Cristóvão","Saint Kitts Creole","criollo de San Cristóbal"],svc:["crioulo vicentino","Vincentian Creole","criollo sanvicentino"],gcl:["crioulo granadino","Grenadian Creole","criollo granadino"],acf:["crioulo francês antilhano","Antillean French Creole","criollo francés antillano"],bah:["crioulo baamês","Bahamian Creole","criollo bahameño"],hat:["crioulo haitiano","Haitian Creole","criollo haitiano"],srn:["sranan tongo","Sranan Tongo","sranan tongo"],hns:["hindustâni do Caribe","Caribbean Hindustani","indostánico del Caribe"],
 skr:["saraiki","Saraiki","saraiki"],pan:["punjabi","Punjabi","panyabí"],ben:["bengali","Bengali","bengalí"],tsj:["tshangla","Tshangla","tshangla"],kar:["karen","Karen","karen"],tts:["isan","Isan","isan"],nod:["tailandês do norte","Northern Thai","tailandés del norte"],sou:["tailandês do sul","Southern Thai","tailandés del sur"],kjg:["khmu","Khmu","khmu"],mgm:["mambai","Mambai","mambai"],mkz:["makasae","Makasae","makasae"],cmn:["chinês (mandarim)","Chinese (Mandarin)","chino (mandarín)"],div:["maldivo (divehi)","Dhivehi (Maldivian)","maldivo (divehi)"],
 smi:["sámi","Sámi","sami"],cnr:["montenegrino","Montenegrin","montenegrino"],sot:["sesoto","Sesotho","sesotho"],nso:["sepedi","Sepedi","sepedi"],tsn:["setsuana","Setswana","setsuana"],zas:["língua de sinais sul-africana","South African Sign Language","lengua de señas sudafricana"],nzs:["língua de sinais neozelandesa","New Zealand Sign Language","lengua de señas neozelandesa"],hif:["hindi de Fiji","Fiji Hindi","hindi de Fiyi"],nau:["nauruano","Nauruan","nauruano"],tvl:["tuvaluano","Tuvaluan","tuvaluano"],wol:["wolof","Wolof","wólof"],snk:["soninke","Soninke","soninké"],fon:["fon","Fon","fon"],ttq:["tamaxeque (tuaregue)","Tamasheq (Tuareg)","tamashek (tuareg)"],lua:["luba (tshiluba)","Luba (Tshiluba)","luba (tshiluba)"],lug:["luganda","Luganda","luganda"],nya:["nianja (chichewa)","Nyanja (Chichewa)","nyanja (chichewa)"],sna:["xona","Shona","shona"]};
const IDX={pt:0,en:1,es:2},DN={};
const nome=(l,c)=>{if(N[c])return N[c][IDX[l]];const x=(DN[l]=DN[l]||new Intl.DisplayNames(l,{type:"language",fallback:"none"})).of(c);if(!x)throw new Error("idioma sem nome: "+c+" ("+l+")");return x};
const L={};T.trim().split("\n").forEach(r=>{const[a,b]=r.split("|"),[cc,...of]=a.split(" ");const m=of.find(x=>x[0]==="+");L[cc]={of:of.filter(x=>x[0]!=="+"),mais:m?+m.slice(1):0,tb:b?b.split(" "):[]}});
const usados=[...new Set(Object.values(L).flatMap(x=>[...x.of,...x.tb]))];
const ES={};usados.forEach(c=>{ES[nome("en",c)]=nome("es",c)});
// linhas da página do país
const linhas=(l,cc)=>{const x=L[cc],en=l==="en",um=x.of.length+x.mais===1,j=a=>"<span>"+a.map(c=>nome(l,c)).join(", ")+"</span>",p=PRINC.has(cc);
 return[[p?(um?(en?"Main language":"Idioma principal"):(en?"Main languages":"Idiomas principais")):(um?(en?"Official language":"Idioma oficial"):(en?"Official languages":"Idiomas oficiais")),j(x.of)+(x.mais?` <small>${en?"and "+x.mais+" more":"e mais "+x.mais}</small>`:"")],[en?"Also spoken":"Também se fala",x.tb.length?j(x.tb):""]]};
module.exports={L,ES,nome,linhas};
