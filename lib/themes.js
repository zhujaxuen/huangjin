// Agrupa palavras do HSK por tema (pela glosa em inglês) para estudar em blocos coerentes. Ordem = ordem de ensino.
const W=s=>new RegExp("\\b(?:"+s.trim().split(/\s+/).join("|")+")(?:s|es)?\\b");
const TH=[
 ["Cumprimentos e cortesia","Greetings and courtesy",W("hello goodbye thanks thank sorry welcome please excuse pardon matter congratulation polite")],
 ["Pronomes e gramática","Pronouns and grammar",new RegExp("^(?:i|you|he|she|it|we|they|me|who|what|which|where|why|how|this|that|these|those|here|there|not|and|or|but|if|because|so|very|too|also|only|again|still|than|with|can|will|should|must|may)\\b|particle|measure word|classifier|possessive|interrogative|modal|auxiliary|question|conjunction|preposition|to be\\b|to have\\b|to not have")],
 ["Números e quantidade","Numbers and quantity",W("one two three four five six seven eight nine ten zero hundred thousand half all both every each many much few little some number how many")],
 ["Tempo e datas","Time and dates",W("day week month year o'clock minute hour today tomorrow yesterday morning afternoon evening night noon now time spring summer autumn winter season birthday already always often sometimes soon early late before after then when moment ago date old years")],
 ["Família e pessoas","Family and people",W("dad mom father mother parent son daughter brother sister grandfather grandmother husband wife child baby boy girl man woman person people friend teacher student classmate doctor nurse worker driver customer guest boss neighbor family name mr miss sir lady uncle aunt colleague police actor singer chinese language")],
 ["Comida e bebida","Food and drink",W("eat drink tea coffee rice noodle dish vegetable fruit apple banana bread cake egg meat beef pork chicken fish milk water juice beer wine soup sugar salt meal breakfast lunch dinner hungry thirsty delicious restaurant cook cup bowl food bottle")],
 ["Lugares e viagens","Places and travel",W("hotel school store shop market supermarket home house room office hospital bank airport station train bus taxi car bike bicycle airplane plane ship boat subway road street city country china beijing shanghai world park library museum cinema company building floor door travel trip ticket map north south east west left right front behind inside outside above below near far place go come return arrive leave live stay")],
 ["Natureza e clima","Nature and weather",W("weather rain snow wind sun moon star sky cloud cold hot warm cool mountain river sea ocean lake tree flower grass forest animal dog cat bird horse cow sheep pig panda earth nature environment temperature fire stone air light")],
 ["Corpo e saúde","Body and health",W("body head face eye ear nose mouth tooth hand foot leg arm heart hair finger sick ill disease fever cough medicine pain hurt health healthy tired sleep rest skin blood voice tall short fat thin")],
 ["Casa, objetos e dinheiro","Home, things and money",W("computer phone television radio camera watch clock table desk chair bed lamp window book pen pencil paper bag clothes shirt dress skirt pants shoes hat coat gift money yuan price expensive cheap buy sell thing key box picture photo newspaper magazine letter email internet game toy")],
 ["Escola, trabalho e língua","School, work and language",W("study learn class lesson homework exam test read write word character sentence english speak say talk tell ask answer listen hear understand know think remember forget teach work job meeting business knowledge translate reason idea opinion problem result culture art music song sing dance movie film story news sport ball swim run exercise play hobby paint")],
 ["Verbos do dia a dia","Everyday verbs",/^to\b/],
 ["Descrição e qualidades","Descriptions and qualities",/./]
];
const cls=en=>{const g=String(en).toLowerCase();for(let k=0;k<TH.length;k++)if(TH[k][2].test(g))return k;return TH.length-1};
// devolve cópia ordenada por tema (estável) com [han,pin,pt,en,[temaPt,temaEn]]
const themed=a=>a.map((w,k)=>({w,k,t:cls(w[3])})).sort((x,y)=>x.t-y.t||x.k-y.k).map(o=>[o.w[0],o.w[1],o.w[2],o.w[3],[TH[o.t][0],TH[o.t][1]]]);
module.exports={themed,TH,cls};
