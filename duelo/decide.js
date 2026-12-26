// "O Brasil decide": uma pergunta por semana (abre segunda 0h, fecha domingo 23h59, horário de Brasília).
// Uso: node duelo/decide.js  ->  refaz BRASIL-DECIDE.md com o calendário
const S=[ // [segunda-feira de 2027, pergunta, opções (2 a 8; o mapa tem 8 cores)]. Não mude as opções de uma pergunta com votação aberta no site
["01-04","Como você chama o suco congelado no saquinho?",["Geladinho","Sacolé","Dindim","Chup-chup","Gelinho","Flau"]],
["01-11","Férias de verdade são onde?",["Na praia","No rio ou na cachoeira","Na casa da vó","No sítio","Bem longe de casa","No sofá"]],
["01-18","O que você compra primeiro na praia?",["Milho","Queijo coalho","Camarão","Picolé","Mate","Açaí","Água de coco","Nada, levo de casa"]],
["01-25","A partir de quantos graus já é calor?",["25","30","35","40"]],
["02-01","Qual é a trilha do Carnaval?",["Samba","Axé","Frevo","Marchinha","Funk","Sertanejo","O silêncio"]],
["02-08","E o seu Carnaval, como é?",["Bloco","Trio elétrico","Desfile na avenida","Desfile pela TV","Viagem para fugir","Dormindo"]],
["02-15","Onde você guarda os lápis?",["Estojo","Penal","Bolsinha","Porta-lápis"]],
["02-22","Caneta azul ou preta?",["Azul","Preta","A que funcionar"]],
["03-01","Sopa é janta?",["Sim","Não","Só se tiver pão"]],
["03-08","Como é o café da sua casa?",["Coado no pano","Coado no papel","Cafeteira italiana","Cápsula","Solúvel","Ninguém toma"]],
["03-15","E o que vai no café?",["Açúcar","Muito açúcar","Adoçante","Leite","Nada"]],
["03-22","Qual ovo de Páscoa some primeiro?",["Ao leite","Meio amargo","Branco","De colher","O que vem com brinquedo","O dos outros"]],
["03-29","Domingo em família tem o quê?",["Macarronada","Lasanha","Frango assado","Churrasco","Feijoada","Peixe","Maionese","Discussão"]],
["04-05","Qual é o ponto da carne?",["Malpassada","Ao ponto","Bem passada","Quase carvão","Não como carne"]],
["04-12","Farofa combina com o quê?",["Com churrasco","Com feijoada","Com tudo, até macarrão","Pura, de colher","Com nada"]],
["04-19","Feriado bom é na estrada ou em casa?",["Na estrada","Em casa"]],
["04-26","Qual é o nome do pão de todo dia?",["Pão francês","Cacetinho","Pão de sal","Carioquinha","Pão careca","Pão jacó","Média"]],
["05-03","Como você chama a sua mãe?",["Mãe","Mainha","Mamãe","Manhê!","Véia","Pelo nome"]],
["05-10","Parou no vermelho. Parou onde?",["Semáforo","Sinal","Farol","Sinaleira","Sinaleiro"]],
["05-17","Como se chama aquela praça redonda que os carros contornam?",["Rotatória","Rótula","Balão","Girador","Queijinho","Bola"]],
["05-24","A partir de quantos graus já é frio?",["25","20","15","10"]],
["05-31","A festa é junina ou julina?",["Junina, sempre","Julina também vale"]],
["06-07","Qual é o melhor doce de festa junina?",["Paçoca","Pé de moleque","Cocada","Bolo de milho","Maçã do amor","Pamonha","Curau","Arroz-doce"]],
["06-14","Milho branco cozido com leite. Qual é o nome?",["Canjica","Mungunzá","Chá de burro","Mingau de milho"]],
["06-21","O que esquenta a noite de São João?",["Quentão","Vinho quente","Licor","Fogueira","Forró agarradinho","Cobertor"]],
["06-28","Você vai à festa junina para quê?",["Dançar forró","Ver a quadrilha","Comer","Ganhar no bingo","Mandar correio elegante"]],
["07-05","Qual é o petisco do inverno?",["Pinhão","Milho","Amendoim","Pipoca","Bolinho de chuva","Caldo","Fondue","Aqui não tem inverno"]],
["07-12","Que horas é o banho?",["De manhã","À noite","Os dois","Três ou mais por dia"]],
["07-19","O que você usa no pé dentro de casa?",["Chinelo","Meia","Chinelo com meia","Pantufa","Nada"]],
["07-26","Qual é o nome dela?",["Mandioca","Aipim","Macaxeira"]],
["08-02","A fruta que perfuma a sala inteira é a…",["Mexerica","Bergamota","Tangerina","Mimosa","Ponkan","Laranja-cravo"]],
["08-09","Abóbora ou jerimum?",["Abóbora","Jerimum"]],
["08-16","O carro pulou. Era uma…",["Lombada","Quebra-molas"]],
["08-23","O que você soltava no céu quando era criança?",["Pipa","Papagaio","Pandorga","Raia","Cafifa"]],
["08-30","E a bolinha de vidro, como se chama?",["Bolinha de gude","Bila","Peteca","Búrica","Ximbra","Biloca","Clica"]],
["09-06","Pular num pé só até o céu é…",["Amarelinha","Macaca","Academia","Avião","Sapata","Maré"]],
["09-13","Um corre, os outros fogem. É…",["Pega-pega","Pique-pega","Pira","Trisca"]],
["09-20","O docinho embrulhado é…",["Bala","Confeito","Queimado","Bombom"]],
["09-27","Cochilo bom é onde?",["Na rede","Na cama","No sofá, com a TV ligada","No ônibus","Não cochilo"]],
["10-04","Biscoito ou bolacha?",["Biscoito","Bolacha"]],
["10-11","Onde fica o feijão no prato?",["Por cima do arroz","Por baixo do arroz","Do lado","Tudo misturado"]],
["10-18","Qual é o feijão da sua casa?",["Preto","Carioca","De corda","Vermelho","Fradinho","Jalo","Manteiguinha"]],
["10-25","Cuscuz, para você, é qual?",["O de milho, no vapor","O paulista","O doce","Nunca comi"]],
["11-01","Quem não deixa você dormir?",["Pernilongo","Muriçoca","Carapanã","Mosquito"]],
["11-08","Longe é a partir de quantos quilômetros?",["10","50","200","500"]],
["11-15","Quantos beijos para cumprimentar?",["Um","Dois","Três","Só aperto de mão","Abraço","Um oi de longe"]],
["11-22","Cachorro-quente leva purê?",["Leva","Não leva"]],
["11-29","Como você sobrevive ao calor?",["Ventilador","Ar-condicionado","Os dois juntos","Janela aberta"]],
["12-06","Quando se monta a árvore de Natal?",["Em novembro","Em dezembro","Na véspera","Fica montada o ano todo","Não monto"]],
["12-13","Uva-passa no arroz?",["Sim","Não","Cato uma por uma"]],
["12-20","O que não pode faltar na ceia?",["Peru","Pernil","Bacalhau","Salpicão","Farofa","Rabanada","Arroz com passas","O tio do pavê"]],
["12-27","Com que roupa você vira o ano?",["De branco","De amarelo, por dinheiro","De vermelho, por amor","Colorido","De pijama","Com a primeira que achar"]]];
const RES=["Pizza com ketchup?","Pizza doce é pizza?","Açaí: com granola ou com farinha e peixe?","Tapioca: doce ou salgada?","Coxinha: começa pela ponta ou pela base?","Pão de queijo: puro ou recheado?","Brigadeiro: de colher ou enrolado?","Chimarrão, tereré ou nenhum?","Guri, piá, menino ou moleque?","Vira-lata, caramelo ou cusco?","Chinelo: tira na porta ou entra com ele?","\"Daqui a pouco\" são 5 minutos, 30 ou nunca?","Janela ou corredor no ônibus?","Meio-dia já é tarde?","Pastel de feira: carne, queijo ou palmito?","Refrigerante: no copo com gelo ou sem?","Dormir com barulho de chuva ou de ventilador?","Goiabada: com queijo ou sozinha?","Rapadura: come ou quebra o dente?","Fila: você guarda lugar para alguém?"];
const DIA=864e5,FUSO=3*36e5; // Brasília, sem horário de verão
// semana de um instante: {id:"2027-01-04", ini, fim} (fim = primeiro instante da segunda seguinte)
function semana(t){const d=new Date(t-FUSO),s=(d.getUTCDay()+6)%7,seg=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-s*DIA;return{id:new Date(seg).toISOString().slice(0,10),ini:seg+FUSO,fim:seg+7*DIA+FUSO}}
// a pergunta da semana: pela data em 2027; nos outros anos, a da mesma altura do ano
function pergunta(id){const a=S.find(q=>"2027-"+q[0]===id);if(a)return{p:a[1],o:a[2]};const y=+id.slice(0,4),n=Math.floor((Date.parse(id)-Date.UTC(y,0,1))/DIA/7),q=S[Math.min(n,S.length-1)];return{p:q[1],o:q[2]}}
const MINV=20; // menos votos que isso: estado em cinza, sem vencedor
module.exports={S,semana,pergunta,MINV,DIA};
if(require.main===module){const M=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];let md=`# O Brasil decide: um ano de perguntas

**Como funciona:** uma pergunta por semana. Abre na segunda à 0h e fecha no domingo às 23h59 (Brasília). A pessoa vota, tenta adivinhar o que o seu estado escolheu e só então vê o mapa parcial. No domingo o mapa vira final e fica guardado.

**Pergunta boa:** divide o país por região, qualquer um responde em 3 segundos e dá briga de bar, não briga de verdade. Fora: política, religião, sotaque como defeito, qual estado é melhor ou pior.

**Regra do mapa:** estado com menos de ${MINV} votos aparece em cinza ("poucos votos"), nunca com vencedor.

As datas são as segundas-feiras de 2027. Se o lançamento for no meio do ano, começa na pergunta daquela semana. Este arquivo sai de \`decide.js\`: para mudar uma pergunta, mude lá e rode \`node duelo/decide.js\`.
`;let m="";for(const[d,p,o]of S){const k=+d.slice(0,2)-1;if(k!==m){m=k;md+=`\n## ${M[k]}\n\n| Semana de | Pergunta | Opções |\n|---|---|---|\n`}md+=`| ${d.slice(3)}/${d.slice(0,2)} | ${p} | ${o.join(", ")} |\n`}
 md+=`\n## Reserva (para trocar as que não funcionarem)\n\n${RES.map((r,i)=>i+1+". "+r).join("\n")}\n\n## Testar antes\n\nAntes do lançamento, mostrar 10 delas a pessoas de vários estados. Os termos regionais precisam dessa conferência: alguém sempre usa uma palavra que faltou na lista.\n`;process.getBuiltinModule("fs").writeFileSync(__dirname+"/BRASIL-DECIDE.md",md);console.log(S.length+" perguntas")}
