# CLAUDE.md — instruções para trabalhar neste projeto

Site estático de jogos de mapas e quizzes (PT + EN), gerado por Node. **Leia PLANO.md antes de qualquer tarefa grande**: ele tem o contexto, as decisões, o que já foi feito e o roteiro.

## Comandos
- `npm install` (uma vez) · `npm run build` (gera `site/`) · `npm test` (build + `tests/check.js`)
- Teste de navegador (opcional): `python3 -m http.server 8099 -d site` e, em outro terminal, `python3 tests/e2e.py` (precisa de `pip install playwright && playwright install chromium`)
- Rode `npm test` antes de dizer que terminou qualquer mudança.
- **Varredura de navegador:** `npm run sweep` (depois do build) abre todas as páginas do menu/jogos num Chrome, falha com erro de JavaScript, confere que palavra errada não conta e nome certo conta nos 75 jogos de digitar, que os de clicar mostram o nome e que os 43 quizzes abrem. Roda também no GitHub a cada envio, antes de publicar (~1 min). Rode depois de mexer em `fill.js`, `shapeq.js`, `app.js` ou dados de jogos.
- **Prévia pública:** https://zhujaxuen.github.io/huangjin/ (GitHub Pages). `.github/workflows/pages.yml` roda `npm test` com `SITE_URL` do Pages e depois `node tools/base.js /huangjin`, que prefixa os endereços absolutos e marca as páginas como `noindex`. Endereço novo no código continua absoluto (`/assets/...`); o `base.js` só reconhece caminhos que começam por uma pasta/arquivo do primeiro nível de `site/` logo depois de aspas, crase, `(` ou `=`.

## Ao terminar qualquer tarefa (obrigatório)
1. **Teste a funcionalidade nova** no navegador (servidor `site` na porta 8099): use de verdade o que mudou, incluindo casos de erro (resposta errada, campo vazio, tela de celular, PT/EN/ES quando houver texto novo).
2. **Teste geral contra regressões:** `npm test` + `npm run sweep`, com atenção às partes vizinhas do que mudou (mesmo arquivo, mesmos dados, jogos do mesmo tipo). Se mexeu em algo compartilhado (`fill.js`, `shapeq.js`, `app.js`, `home.js`, `style.css`, `lib/gx.js`), confira também uma página de cada tipo afetado.
3. **Diga ao usuário o que foi testado** e o resultado, sem omitir falhas.
4. **Sugira de 1 a 3 ideias novas** no fim da resposta (features, UI/UX, conteúdo ou correções), curtas e alinhadas à REGRA DE OURO.

## Mapa do projeto
- `build.js` gera todas as páginas (PT/EN), sitemap, manifest, ícones. Textos de páginas e rótulos ainda moram aqui e em `lib/`.
- `src/app.js` (rotas, barra lateral, tema, idioma, quizzes de conhecimento e "Crie seu Quiz"), `src/style.css`, `src/sections.html`: **são a fonte da verdade** (não são gerados). Os jogos ficam em `src/client/fill.js` e `shapeq.js`, montados dentro de `#sh`.
- `src/client/*.js`: scripts por página (`shared.js` = desafios, selos e jogos de preencher, usado no navegador e no Node; `fill.js` = modo preencher o mapa; `badges.js`; `hl.js`; `side.js`; `common.js`).
- `lib/`: `feat.js` (Maior ou menor, Desafios, Selos), `cnx.js` (textos China/Brasil/contato), `shell.js` (menu lateral), `smx.js` (mapa do site).
- `data/`: dados prontos. `tools/`: geradores desses dados (só rode para refazê-los).
- `src/brand/`: ícone (`icon.svg`) e prévia de link (`og.png`, 1200×630), gerados por `node tools/brand.js` e commitados (o PNG tem texto e sai igual em qualquer máquina). Tema: "huangjin" (黄金) = ouro, globo dourado com meridianos; nada de silhueta de país.

## REGRA DE OURO (não quebre)
**Cada jogo é uma coisa só.** Sem filtros, categorias, níveis, tamanhos ou qualquer personalização dentro de um jogo, e sem menu de "desafios" na página do jogo. Jogos de mapa seguem o modelo **"preencher o mapa"**: o mapa inteiro aparece, o jogador digita os nomes e cada acerto pinta a região (ou revela o ponto da capital); contador, cronômetro, lista por região, "Desistir". Já feito em TODOS os jogos de mapa: `shape` (mapa-múndi, `data/world.js`), `flag` (grade de bandeiras, `data/flags.js`), `brp`, `brc`, `cnp`, `cnc` (`src/client/fill.js`). **O tempo é SEMPRE regressivo**: cada jogo tem um limite (`lim` em `FILL`, `shared.js`: Brasil 4–5 min, China 5 min, mundo 15 min; quizzes de conhecimento 15 s/pergunta; Maior ou menor 90 s) e o jogo termina quando zera. O usuário já pediu "um jogo só, preencher o mapa" várias vezes: não proponha variações personalizáveis.

## Jogos genéricos (a forma de criar jogos novos)
`tools/gx.js` gera `data/gx/<id>.js` + `data/gx.json` (bandeiras por continente, estados/regiões de ~40 países, capitais: mundo, continentes, 20 aleatórias, 20/50 mais populosas). `lib/gx.js` cria as páginas (`/jogos/<seção>/<jogo>/`, `/en/games/...`), as seções (hubs `/jogos/`, `/jogos/bandeiras/` etc.), o mapa do site e os cartões da home (`feat:true`, máx. 12). `src/client/fill.js` lê `META` do arquivo de dados (nome, limite de tempo, tipo `p`=pintar regiões, `c`=pontos de capitais, `f`=grade de bandeiras). **Novo país de estados = uma linha na tabela `CFG` de `tools/gx.js`.** `python3 tests/gx.py` abre e joga os ~54 jogos (rodar com `http.server` na porta 8099). Bolinhas só aparecem DEPOIS do acerto e só em cidades-estado/regiões minúsculas. Não é app: sem manifest, sem service worker, sem botão de instalar.

## Convenções e armadilhas
- Responda ao usuário em português do Brasil, de forma curta, sem muitas perguntas; ele quer progresso incremental e usa poucos tokens.
- Todo texto visível existe em PT e EN. Novo jogo = texto nos dois idiomas.
- Elementos SVG: `element.hidden` NÃO funciona; use `setAttribute("hidden","")` / `removeAttribute("hidden")`.
- Tipos de jogo (`KIND`): `shape`, `flag`, `cnp`, `cnc`, `brp`, `brc` (todos em modo preencher; o motor antigo de perguntas e os `PRESETS` foram removidos em dez/2026). `p` = regiões pintadas, `c` = ponto de capital. Novos mapas regionais: gerar dados com um molde de `tools/br.js`, registrar em `FILL` (`shared.js`), em `build.js` (lista dos 4 kinds com `fill.js`), `U`, `SM`, textos em `lib/cnx.js` e em `HM`/`lib/gx.js` (cartão da home).
- Selos e quizzes: edite `src/client/shared.js` (FILL, QUIZ, BADGES) e `data/kq.json`. Cada selo junta quizzes **diferentes** (nunca o mesmo quiz com escopo menor) e cada item mostra um botão "Jogar →" (função `iurl`).
- localStorage: `fill:<kind>` (recordes dos jogos de preencher), `kq:<id>` (quizzes de conhecimento), `hl:<métrica>`, `badges`, `bprog`, `stats`, `gn` (nome e endereço de cada jogo jogado, para "Seus recordes" na barra lateral), `quizzes`, `theme`, `ck`.
- Não há backend. Não adicione dependência de servidor sem combinar com o usuário.
- Contato está desligado de propósito (sem e-mail/formulário) até haver o que lançar.
- Taiwan fica fora dos jogos da China por enquanto. Não use fotos de pessoas nem material com direitos autorais.
- `tools/preview.js` só serve para o preview do Claude.ai (artifact); ignore no Claude Code.

## Formas dos países (adivinhe a forma)
Seção `formas`: 5 jogos tipo `s` em `tools/gx.js` (bloco 4): `sq-3erros` (4 opções, morte súbita em 3 erros) e `sq-facil` (20), `sq-medio` (25), `sq-dificil` (15), `sq-deus` (10; lista DEUS de países/ilhas obscuros). Motor: `src/client/shapeq.js` (lê `META` de `data/gx/sq-*.js` e `D` do data.js). Teste: `python3 tests/sq.py`.
- `data/sqp.js` (tools/sqp.js): silhuetas 10m dos países pequenos; tempo dos jogos de forma = 10 s por país. Home tem "Jogo do dia" (sorteio pela data, `GXALL`).

## Home em painel, fim de jogo, Aprender (dez/2026)
- **Home** (`src/client/home.js`, dados em `window.HM` de `lib/gx.js`): Jogo do dia (sorteio pela data, também em `/jogo-do-dia/`), progresso local, temas, destaques, rapidinhos, desafio, aprender e coluna lateral. Espaços de anúncio: `lib/ads.js` (`slot(kind,name)`; tamanhos h/v/r; ativar com `ADSENSE=ca-pub-…` + ids em `data/site.json`).
- **Avaliar e comentar quizzes**: no fim de cada quiz do site, `MVEND.cm("quiz <id>")` (endx.js) abre o Giscus com `mapping:"specific"` (um tópico por quiz); a "nota" são as reações 👍/👎 do tópico. Sem `giscus.repo` em `data/site.json`, o botão avisa que não está ativo.
- **Fim de jogo** (`src/client/endx.js`, vai dentro de `assets/common.js`): estatísticas pessoais (`hist:<jogo>` no localStorage), compartilhar, anúncio e comentários via **Giscus** (GitHub Discussions): preencha `giscus` em `data/site.json` (repo, repoId, categoryId) depois de criar o repositório e ativar Discussions. Sem backend. Estatísticas globais (de todos os jogadores) exigiriam servidor.
- **Aprender** (`lib/learn.js`): 3 guias, 3 posts (dados reais calculados de world-countries), flashcards HSK 1 (`data/hsk1.js`, `src/client/flash.js`), passaportes. Para novo artigo, acrescente em `POSTS`.
- Mapa do site: grupos Jogos / Quizzes e desafios / Aprender / Explorar / O site; versão completa lista cada seção. Não há mais itens "em breve" no site.
- Removidos: "Desafio do dia" legado (`?d=1`) e "Revisar meus erros" (`?r=1`), que só abriam o mapa comum.

## Atualização: estatísticas por item, clicar no mapa, idiomas, passaportes, espanhol

**Ordem do pipeline de dados** (o `npm test` NÃO regenera dados): `node tools/aliases.js && node tools/world.js && node tools/gx.js && node tools/ck.js && node tools/passports.js /caminho/passport-index-tidy-iso2.csv` e depois `npm test`. `tools/ck.js` precisa rodar DEPOIS de `gx.js` (ele relê `data/gx.json` e acrescenta os gêmeos).

- **Estatísticas pessoais por item**: `MVEND.end(box,gid,score,total,sec,name,items)`; `items=[[id,namePt,nameEn,acertou 0/1],...]`. Guarda `items:<gid>` = `{id:[tentativas,acertos,pt,en]}` no localStorage; mostra acerto total, "itens mais difíceis" e tabela por item. A coluna "% de todos os jogadores" NÃO existe (exige backend) — há só um aviso.
- **Jogos "clicar no mapa"**: gêmeos `ck-<id>` gerados por `tools/ck.js` (META.ck=1). Mesmo `fill.js`: aparece o nome, clica-se no mapa (regiões por `elementsFromPoint`, capitais/pequenos por distância ≈2,2%/1,6% da largura visível); bandeiras = grade com todas as imagens. Uma tentativa por item. Cartão único com botão extra "Clicar no mapa" (`.gxc`). `lib/gx.js` separa `GM` (jogos "de digitar") de `GA` (todos).
- **Aprender › Idiomas › Mandarim** (`lib/learn.js`): hubs `idiomas`, `mandarim`, `hsk` (flashcards) e `frases` (24 frases com áudio via speechSynthesis). HSK 1 continua direto no menu, home e hub Aprender.
- **Blog**: post do mapa-múndi removido. `data/site.json › partner` ({name,url,title,summary}) mostra um cartão "Leitura de fora" no blog quando `url` está preenchida (CAOZ ATELIER: o blog não foi achado na web; preencher).
- **Passaportes** (`/passaportes/`): `data/pass.js` vem de passport-index-dataset (MIT, passportindex.org, 2025-01-12). `src/client/pass.js` = ranking (top 10 em destaque, "ver todos") + explorador por passaporte (sem visto, eTA, visto na chegada, e-visa, visto prévio, não admitido). Ranking = livre de visto + eTA + visto na chegada.
- **Espanhol (`/es/`)**: gerado em pós-processamento por `lib/es-site.js` (chamado no fim do `build.js`) a partir de `/en/`. Textos: `lib/es.js` (países/idiomas/moedas/capitais por ICU + modelos programáticos) + `data/es-dict.json` (dicionário manual EN→ES, `_cap` capitais, `_rules`) + `data/es-client.json` (textos gerados pelo JS: `E` exato, `P` prefixos, `R` regex) usado por `src/client/es.js` (MutationObserver) + `data/es-hsk.json` + `data/es-kq.json`. Nomes de países nos jogos vêm de cópias dos dados em `assets/es/*`. `lang="es"` usa os textos "en" do cliente (`/^(en|es)/`). URLs mantêm slugs em inglês (`/es/games/...`). Textos novos em EN que faltarem no dicionário ficam em inglês: `data/es-missing.json` lista o que faltou no último build. Ao criar texto novo: escreva PT, EN e adicione EN→ES no dicionário.

## Rodada: oficiais, cursor, idiomas, selos, quizzes
- Países "oficiais" apenas: removidos Porto Rico, Taiwan, Palestina, Saara Ocidental (tools/world.js EX). world.js agora com 1 casa decimal (tolerância 0.32) para o zoom do clicar-no-mapa não ficar serrilhado.
- Mapas de preencher: cursor padrão (não "grab"); botão ⤢ no .fzoom amplia a altura (HH=W[3]*1.7) sem tela cheia.
- Pinyin/romanização usam fonte sans (var PY em .hp/.phrow span) para os acentos ficarem sobre a letra.
- Idiomas: data/langs.js + lib/lang.js (ja, ko, ar, ru; mandarim ganhou radicais e tons). Baralhos viram assets/deck-<id>.js (const DECK) lidos por src/client/flash.js (HSK continua com const HSK). Frases usam os mesmos 24 conceitos (PHR) em todos os idiomas.
- Quizzes: edite data/kq-new.txt e rode `node tools/kqnew.js` (mescla em data/kq.json; primeira opção = certa, "pt~en" quando muda). Registre o id em QUIZ (src/client/shared.js).
- Selos novos: EUA, Ásia, América do Sul, África, Europa, Oceania, América do Norte+Caribe, Enciclopédia Ambulante (antes "Sabichão"). Itens `{fill:"<gx id>"}` usam FILL com gx:1 (URL por u["gx:"+id]).
- tests/gx.py trata jogos ck (só confere o prompt #fpr).
- Pendente: traduções ES dos novos quizzes/idiomas (caem para inglês; ver data/es-missing.json).

## Rodada: Crie seu Quiz
- Sem "copiar código". Rascunhos em localStorage (`quizzes`); perguntas `{p,o,c}` (múltipla) ou `{p,a:[...]}` (digitada).
- Envio: `data/site.json` → `quizSubmit.url` (ex.: endpoint Formspree). Vazio = botão avisa que o envio não está ativo.
- Pendente: quizzes de mapa (clicar), bandeiras antigas, bandeira→nome, bandeiras dos estados BR, tradução ES completa.

## Rodada: home/menus/idiomas/jogos novos
- Guias removidos (POSTS filtra kind "guide"). Rodapé voltou a ter mapa compacto + links (Sobre, Privacidade, Sugerir, Novidades, Mapa do site); o menu lateral não tem mais esses links.
- /jogos/ mostra 4 por seção + "Ver todos"; anúncios: horizontal entre seções e `.adrail` fixo à direita (≥1300px) em todas as páginas.
- Jogos novos (tools/gx.js, seção 1b): `ct-<continente>` (países por continente, recortados), `ct-caribe` (13 países-ilha; `META.ctx=1` desenha o continente em volta como fundo) e `top-pop50/pib50/area30`. Quizzes novos `nat-*`, `mar-*`, `rel-*` (data/kq-new.txt) aparecem na seção Mundo e natureza.
- Flashcards: lib/themes.js agrupa HSK por tema; flash.js monta rodadas por tema (≤12), trava rodadas em sequência na 1ª vez (`<id>:cleared`).
- Mapa de símbolos por idioma: páginas `lang:<id>:map` (lib/lang.js).
- Mar escuro: --sea #3E6E8F.

## Rodada: correções de jogo, XP e sequência (dez/2026)
- Jogos de clicar (pedido do usuário): acerto VERDE (`okc`), o país clicado errado fica VERMELHO sólido (até ser achado depois) e o pedido pisca em amarelo (`flash`; anel `.fpulse` se for minúsculo). Sem listras (o `#badp` ficou só para a solução do jogo de rotas). "Desistir" pinta os faltantes de `--bad`. Cor da África agora hue 330.
- Zoom: `clamp()` respeita a origem do viewBox (mapas recortados dos continentes). Tema: script no `<head>` aplica `localStorage.theme` antes do desenho.
- Respostas de 2 letras (ISO/siglas) removidas em tools/aliases.js e filtradas em fill.js (≥3, exceto "UK"). "Congo" = República do Congo; vira RDC se a outra já foi achada.
- Dois modos nos jogos de digitar (não em bandeiras/clicar/Sete Cumes): "Com contornos" e "Mapa vazio" (`fmode:<jogo>`; recorde separado `fill:<jogo>:v`; selos só no modo normal). Botão "Jogar de novo" fica na barra, no lugar de Desistir.
- Groenlândia vira parte da Dinamarca (path unido em tools/world.js; bb() de tools/gx.js ignora a parte x<950 do dk); Macau removido; Hong Kong fica → 195 países no mapa-múndi.
- XP/nível/sequência: `MVXP` em src/client/badges.js (chave `xp` = jogos/quizzes DIFERENTES com ≥60%; nível L pede 5·L·(L+1)/2 no total: 5, 15, 30, 50…; sequência usa a chave `stats`). Widget `#xpw` no topo do menu, linha no fim de jogo/quiz, caixa "nível" na home.
- Quizzes novos `mun-*` (idiomas, escritas, moedas ×2, capitais, bandeiras, recordes, fronteiras); aparecem em Mundo e natureza. Pendente: tradução ES deles.
- tests/fill2.py cobre 2 letras, Congo, zoom, modos, tema e XP.

## Rodada: textos naturais, fim de jogo, espanhol (dez/2026)
- Fim de jogo: `MVEND.vd(s,n,rec)` (endx.js) sorteia uma frase por faixa de acerto (100%, ≥80, ≥50, ≥25, menos) ou "novo recorde" no Maior ou menor; vai logo após o placar (`h2`) ou acima das estatísticas. Quizzes usam a mesma função.
- Espanhol: `data/es-missing.json` estava zerado nesta rodada. No cliente, `src/client/es.js` traduz frases com " · " ou " + " parte por parte e trata "Level N · Nome". Romanizações (pinyin etc.) entram no dicionário como elas mesmas.

## Rodada: jogos rápidos, compartilhar, continue jogando (dez/2026)
- Seção `rapidos` (`/jogos/rapidos/`, bloco "Jogos rápidos" em tools/gx.js 1b): `q-2letras` (META.p2: digita só as 2 primeiras letras do nome no idioma da página e pinta todos os que começam com elas; 3 min), `q-vizinhos` (META.nb = vizinhos por índice, de world-countries `borders`, simétricos, Guiana Francesa = França; o país digitado pinta os vizinhos em tom claro `.nbr`; 4 min), `q-sem-litoral`, `q-lusofonos`, `q-hispanos`, `q-francofonos`, `q-arabes` (6 s por país). `nock:1` = sem gêmeo de clicar. META.hint sobrescreve a dica.
- Sem as fontes de estados (/tmp/ne1…), dá para regerar só o bloco do mundo rodando o começo de tools/gx.js (até "// ---------- 2)") e mesclando em data/gx.json; depois SEMPRE `node tools/ck.js` (senão os gêmeos ck somem do índice).
- Fim de jogo: `MVEND.share(get)` = botão Compartilhar (celular: menu nativo; PC: copia) + "Enviar no WhatsApp" (wa.me); `MVEND.stext` monta nome, 🟩⬜ ×10, placar, tempo, frase e link. Quizzes usam o mesmo.
- Menu lateral "Continue jogando" (`#contw`, side.js `sideCont`): chave `recent` (últimos 8, gravada por `MVEND.recent` no fim de jogos e quizzes do site); sem ela, usa `gn`+`hist:`.

## Rodada: rotas, A a Z, mais rápidos e quizzes da China (dez/2026)
- `q-rota` ("De um país ao outro", META.rt + META.nb): 6 rotas sorteadas por partida (2 de cada distância 3/4/5 arestas) de um banco de pares próximos no mapa (≤11% da largura) entre os 120 países mais populosos. Adjacência sem a ponte França–Brasil/Suriname. Verde = no caminho mais curto, laranja = fora dele; botão Pular mostra a solução listrada. Mapa ganha `.rtmap` (terra visível).
- `q-az` (META.az): um país por letra (letra do nome no idioma da página); letra repetida faz o campo piscar; total = letras que têm país (PT 23).
- Rápidos de lista: `q-ilhas` (45), `q-ue` (27), `q-china-viz` (14), com gêmeos de clicar.
- Quizzes novos da China (inspirados nos temas mais jogados do JetPunk, conteúdo próprio): `china-dinastias`, `china-cidades`, `china-natureza`, `china-zodiaco`, `china-invencoes`. ES em data/es-kq.json (o build não acusa quiz sem tradução: conferir à mão) e títulos em es-client E.
- Dicas `META.hint` são texto do cliente: a tradução ES vai em `data/es-client.json` (E), não em es-dict.
- `cn-cidades` (Maiores cidades da China, 30 pontos, seção capitais) vem de `tools/cncity.js`: ajusta a projeção linear de tools/cn.js pelas capitais de data/cnc.js (erro ≤1 px) e grava data/gx/cn-cidades.js + entrada em gx.json; depois `node tools/ck.js`. Textos da página dizem "cidade" (lib/gx.js testa o id).

## Rodada: seção China, morte súbita, 2 letras e muitos jogos de Mundo (dez/2026)
- **Regerar dados de jogos sem as fontes de estados:** `node tools/gxworld.js && node tools/extra.js && node tools/ck.js` (nessa ordem: o gxworld apaga q-*/w-* do gx.json, inclusive os q-2l-* que o extra.js grava).
- `tools/extra.js` (antes cncity.js): pontos na China (cn-cidades, cn-zhou, cn-antigas, cn-subprov), `cn-linguas` (cada linha concatena os contornos das províncias; META.short aceita nomes de 2 letras como "Wu"; META.cbn = uma cor por linha) e versões 2 letras (`q-2l-china/brasil/eua/capitais`, copiam os dados de cnp/brp/adm-us/cap-world com META.p2).
- **Morte súbita agora é de DIGITAR** (dez/2026: o usuário achou a de clicar fácil demais e pediu o mapa só com o país central): META.sd + META.tg (índices dos alvos; D = mundo inteiro) + META.home (país central, amarelo; digitá-lo é ignorado) + META.ph (placeholder "Digite os 14 vizinhos da China"). Classe `.sdmap` (só o central e os acertos aparecem; sem país central, a terra aparece sem fronteiras). Digitar um país fora dos alvos = fim ("“X” não vale. Morte súbita!"); o corretor (fuzzy) só aceita alvos e a espera por nome mais longo é 1,6 s. Recorde em `fill:<id>:t`. Jogos `q-sd-china/brasil/russia/ue`; recorte por `vbRows` em wgame (sem ru/fr).
- Seção nova `china` (lib/gx.js SEC): jogos cn-*, vizinhos, 2 fronteiras, Mar do Sul da China, comunidades chinesas; o hub também lista cnp, cnc e os quizzes com g:"china".
- Mundo (tools/gx.js, ids `w-*`): sub-regiões (recorte + mapa em volta), mares/rios/Equador, blocos (OTAN, G20, G7, BRICS, ASEAN, OPEP) e rankings (menores, menos populosos, mais/menos densos).
- Quizzes podem ter 2 a 4 opções (tools/kqnew.js): `china-ou-india`, `china-ou-japao`, `china-japao-coreia`, `china-tem` (Sim/Não), `china-etnias`, `china-famosos`.
- Inspiração: lista de quizzes de China do JetPunk (o site bloqueia acesso automático; usar busca ou o que o usuário colar).

## Rodada: tema claro, home clean (teste), quizzes menos óbvios (dez/2026)
- O site SEMPRE começa no tema claro, mesmo com o sistema em escuro (sem `prefers-color-scheme`); escuro só se a pessoa escolher (`localStorage.theme`).
- TESTE de visual clean: a home continua no visual antigo; o build copia a home para `/novo/`, `/en/new/` e `/es/new/` com `data-skin="clean"` e noindex (fora do sitemap). O usuário pede opiniões comparando as duas. Bloco no fim de `src/style.css` com seletor `[data-skin=clean]` (fonte sem serifa, cartões brancos com borda fina e sombra suave). Para levar ao site todo, generalizar o seletor. O CSS está no limite de 10 KB gz (tests/check.js).
- Quizzes "China ou…" devem ter perguntas pouco óbvias (o usuário achou as primeiras fáceis demais).
- **Línguas e dialetos da China (`cn-linguas`, 16 grupos por condado)**: `tools/dial.js <geoBoundaries-CHN-ADM2_simplified.geojson>` (domínio público, PDDL; baixar do GitHub wmgeolab/geoBoundaries) acha a província de cada condado, aplica regras de lon/lat por província (função `rule`), junta os condados de cada grupo (remove arestas internas) e grava `data/cn-dial.json`, que o `tools/extra.js` usa. Taiwan fora. O Digital Language Atlas of China (Crissman) é CC BY-NC-SA: não usar. META.cbn agora tem 16 cores.

## Rodada: tema Clean principal, terra creme, visitados (dez/2026)
- **Temas:** `<html data-theme="clean">` em todas as páginas (padrão). Opcionais: "Pergaminho" (as variáveis antigas de `:root`) e "Café" (`:root[data-theme=cafe]`, o antigo escuro). Botão "Tema: X" alterna clean → pergaminho → cafe (`TH`/`thl()` em build.js e app.js); `localStorage.theme` antigo "dark" vira "cafe". Regras do clean = bloco `[data-theme=clean]` no fim de `src/style.css`. `/novo/` foi removido. Orçamento do CSS em tests/check.js: 13 KB gz.
- Mapas dos jogos: terra em `--land` (creme) com contorno `--lst`; o mar continua `--sea`.
- tools/gx.js: o recorte de Europa ignora ru/fr (antes mostrava o mundo todo). Oceania ainda sai larga.
- Jogos novos: `ck-cn-linguas` (clicar, sem `nock`), `q-sd-africa/europa/asia/america-do-sul` (morte súbita de clicar por continente; `n` = nº de alvos `META.tg`). Quizzes `china-abreviacoes`, `china-culinaria`, `china-festas`.
- **Países que visitei** (mapa largo ≥1300px; marcar um estado pinta só o estado; nomes chineses corrigidos em `NMO` de tools/visit.js, Shanxi logo após Shaanxi) (`/visitados/`, `/en/visited/`, `/es/visited/`, em Explorar): `tools/visit.js <ne_50m_admin_1_states_provinces.geojson>` (Natural Earth, domínio público) gera `data/visit.js` = 195 países do world.js + estados dos 9 países que o NE 50m divide (EUA, Canadá, Brasil, Rússia, China, Austrália, Índia, Indonésia, África do Sul; Crimeia fica com a Ucrânia). Script `src/client/visit.js`, salvo em `localStorage.visited`. Para mais países com estados (Argentina, México…) seria preciso o arquivo 10m (41 MB): pedir antes.

## Rodada: mapas recortados reprojetados, terra neutra, chunks (dez/2026)
- **Pipeline de dados do mundo agora:** `node tools/gxworld.js && node tools/extra.js && node tools/reproj.js && node tools/ck.js` (reproj ANTES do ck).
- `tools/reproj.js`: os mapas recortados (ct-*, cap-<continente>, w-*, q-sd-*) usam projeção CILÍNDRICA centrada no recorte (Mercator; Miller quando o recorte passa de 72°N: Ásia, Rússia, América do Norte). Meridianos na vertical, como no JetPunk: o usuário vetou a azimutal porque girava a Arábia. Marca `META.pj=2` (não reprojeta 2×) e liga `META.ctx=1`. Enquadramento = pontos das linhas-alvo dentro do recorte antigo (Ásia/Rússia/Oceania usam tudo). Nos recortes da Europa some a Groenlândia e as ilhas árticas (>74°N); Svalbard sai de todos. cap-<continente> não são regerados pelo gxworld: antes de reprojetar de novo, `git checkout HEAD -- data/gx/cap-*.js` das versões sem `pj` (o reproj troca o CTX delas pelo data/world.js atual). O mapa-múndi inteiro continua na projeção antiga.
- **Territórios entram no país que os administra** (regra do usuário: "não é país independente, tem que incluir"): `tools/xland.js` → `data/xland.json`. `replace` = vizinhos unidos num contorno só (Saara Ocidental → Marrocos, Somalilândia → Somália, norte de Chipre → Chipre, Siachen → Índia); `merge` = ilhas acrescentadas ao caminho do país (Porto Rico/Guam/Ilhas Virgens → EUA, Malvinas/Geórgia do Sul/Ilha de Man → Reino Unido, Polinésia/Nova Caledônia/St-Pierre/Terras Austrais → França, Curaçao → Holanda, Faroé → Dinamarca, Åland → Finlândia, Heard → Austrália). O enquadramento dos recortes (`bb` em tools/gx.js e reproj.js) ignora os pedaços de `merge`. Só Taiwan e Palestina continuam como terra neutra (`XL`, classe `.fxl`). Silhuetas do jogo Formas: `node tools/sil.js` (data2.json) e tools/sqp.js (Chipre inteiro). Ordem: xland → gxworld → extra → (checkout cap-*) → reproj → ck → visit → build.
- **Elipse nos arquipélagos do Pacífico** (fill.js, `.fhalo`): só fj fm ki mh pw sb to vu ws (lista `ISL`; o usuário vetou no Caribe e nas ilhas da África), quando o maior pedaço ocupa < 0,015% do mapa. Elipse orientada (PCA dos pontos), pintada no acerto; nos jogos de clicar aparece clarinha desde o início e vale como alvo (`e.hx`, função `pick`). Cidades-estado continuam com a bolinha (`small`). Ilhas pequenas fora do Pacífico (`ISL2`: Cabo Verde, Comores, Maurício, Seychelles, São Tomé, Caribe, Malta, Maldivas…) ganham só um anel menor (`.fh2`) DEPOIS do acerto. Recortes cortam o norte (`CUT` em tools/reproj.js: América do Norte 61°N, Ásia 60°N; mapas largos sem zoom (EUA) ganham caixa no formato do mapa). Europa: Islândia num quadrinho no canto (`INSET` em reproj.js → META.inset, `.finset` em fill.js; a Islândia do fundo sai) e Açores/Madeira/Canárias fora do enquadramento. Jogo rápido `q-centro-caribe` (recortado; o reproj trata esse id). Visitados: lista em 3 colunas; Hong Kong também aparece entre as províncias da China (mesma caixa).
- **Mapa-múndi inteiro com emenda em 169°O** (Oceania toda à direita, como pediu o usuário): feito na hora de desenhar, em fill.js e visit.js (`WSEAM`, `wsh`): anéis cujo centro fica a oeste de x=61,1 vão +2000 e o viewBox começa em 61,1. Os dados continuam em coordenadas −180…180.
- **Chunks do mandarim** (`/aprender/idiomas/mandarim/chunks/`, `/en/learn/languages/mandarin/chunks/`, ES): `data/chunks.json` (o primeiro = "Chunk da semana"; campos pt/en/es; exemplos com áudio). Para um chunk novo, acrescente no TOPO do JSON e adicione EN→ES no es-dict (o script de criação está descrito no histórico; pinyin entra como ele mesmo). Conteúdo próprio, não copiar textos de newsletters.

## Rodada: busca, desafios, mandarim (dez/2026)
- **Busca lateral** (side.js): países do ATLAS + índice `assets/search-<pt|en|es>.json` gerado por `lib/search.js` no fim do build (título, endereço, tipo jogo/quiz/aprender/página, códigos dos países de cada jogo, palavras extras como Mandarim→China). Carrega no primeiro foco. "China" acha a ficha, os jogos e quizzes com China no nome, Mandarim e os jogos em que a China aparece.
- **"Desafios prontos" removido** (repetia /jogos/ e /jogos/quizzes/): `/desafios/` é só um redirecionamento para /jogos/ (noindex, fora do sitemap e dos menus).
- Selo da China: "Guardião da Grande Muralha" 🐉 (antes "Rei Macaco"). Hub do mandarim na ordem: HSK 1, tons, frases, radicais, HSK 2, HSK 3, chunks, mapa (`cardsZh` devolve as partes). Mapas de símbolos: palavras longas ganham `.lg`/`.xl` (fonte menor).
- Visitados: Macau (`cn-mo`, ponto) só na lista da China, não como país.
- **Kosovo entrou** (196 países no mapa-múndi; `EX` em tools/world.js, forma do world-atlas pelo nome, sem código numérico). Os jogos de capitais (cap-*, sem gerador) ainda não têm Pristina. **Crimeia vai para a Ucrânia** (tools/xland.js, `replace.ua`: polígono da Rússia no world-atlas, que o filtro de área descartava). Recorte da Europa corta em 66,5°N.
- `META.inset` pode ser um retângulo ou uma lista (EUA: Alasca e Havaí, posto pelo reproj.js em adm-us e q-2l-eua); ck.js copia `inset` para os gêmeos.
- Visitados: um país com estados aberto (ou achado pela busca) ocupa a largura toda e lista os estados em 3 colunas.

## Mapa das línguas da China (dez/2026)
- Página `/aprender/idiomas/linguas-da-china/` (EN/ES `/…/learn/languages/languages-of-china/`), feita a partir do mapa que o usuário montou por fora (pasta `C:\Users\andre\VSCode\mapas-china`, com `fonte/build.py` + `template.html` + `map.topo.json`; o .zip foi extraído em `mapas-china/src/fonte`).
- `node tools/zhlang.js [pasta fonte]` projeta o TopoJSON (cônica equivalente, igual ao d3 do original), calcula os rótulos e grava `data/zhlang.js` (sem d3/CDN). Textos PT vêm do template; EN/ES em `lib/zhlang-text.js` (ZL.X, juntado no build). Página: `lib/zhpage.js` (CSS próprio inline; textos [pt,en,es], o ES estático foi acrescentado ao es-dict). Cliente: `src/client/zhlang.js` + `assets/topojson.js` (topojson-client).
- Ligações: último card do hub do Mandarim (não fica em Idiomas), o mapa inteiro embutido no fim da ficha da China (/paises/china/, bloco "Idiomas da China", `zhpage.country`), link no hub China (`/jogos/china/`), mapa do site, link para o jogo `cn-linguas`. Aqui Taiwan aparece (é o mapa do usuário, não um jogo).
- **Versão em chinês (só desta página):** `/zh/learn/languages/languages-of-china/`, gerada por `lib/zh-site.js` (depois do es-site) a partir da página em inglês: artigo em chinês (`SZ`/`NZ` em lib/zhpage.js), menu traduzido pelo dicionário `D` do zh-site (o resto do menu fica em inglês), botão "中文" (hreflang="zh") só nas 4 versões dessa página, linha no sitemap. Textos do mapa em chinês: `lib/zhlang-zh.js` (ZL.X.ZH). side/badges/common tratam `zh` como inglês.
- **Capitais da Europa (`cap-europa`)** também tem a Islândia num quadrinho, que fica no Atlântico, a oeste da Escócia (`INSETPOS`), e não no canto. O mapa ganhou mar extra à esquerda (`PADL`) e corte em 66,5°N, tudo em tools/reproj.js. Nos jogos de capitais, a terra da Islândia vem do fundo (CTX) e é levada junto para o quadrinho. O `.finset` fica atrás da terra do fundo (fill.js). Para reprojetar de novo, parta do `cap-europa.js` em coordenadas do mundo (sem `pj`), como já vale para os outros cap-*.
- **Bandeiras de digitar (dez/2026):** todas as bandeiras aparecem desde o início, em ordem sorteada a cada partida (no mundo, sorteadas dentro de cada continente). Digitar o país faz o nome aparecer embaixo da bandeira (fill.js, `isF`). Bandeiras por continente têm no máximo 4 min (`flLim` em tools/gx.js; os dados e o gx.json foram ajustados direto). No celular a grade mostra 3 por linha.
- **Prévia do link (dez/2026):** `lib/titles.js` é o último passo do build. Ele põe um emoji no começo do `<title>` e do `og:title`, escolhido pela seção da página (`RULES`: 🗺️ jogos de mapa, 🚩 bandeiras, 📍 capitais, ❓ quizzes, 🧩 formas, 🗣️ idiomas…). Também troca " — " por ": " no título e nas descrições, porque o usuário não gosta do travessão. Os scripts dos jogos não mudam mais o título da aba. Ao escrever títulos novos, pode usar o travessão no código: o build troca.
- A Ásia tem contagens diferentes de propósito (Países 48 com Rússia e Hong Kong, morte súbita 47, capitais e bandeiras 46); o usuário decidiu manter.
- **O que mais erro** (`/meus-erros/`, `/en/my-mistakes/`, `/es/my-mistakes/`, menu lateral e mapa do site em Explorar): `src/client/errs.js` junta todos os `items:<jogo>` do localStorage (itens com erro; mais erros primeiro) e liga para os jogos via `gn`. O fim de jogo (endx.js) tem o link "Ver seus erros em todos os jogos →".
