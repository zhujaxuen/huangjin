# PLANO — Meridiano (nome provisório)

Estado do projeto, decisões e roteiro. Leia junto com `CLAUDE.md` (convenções técnicas) e `README.md` (como rodar). Atualize este arquivo ao fim de cada rodada de trabalho.

---

## 1. Como trabalhar neste projeto
- Respostas em português do Brasil, curtas e diretas. Poucas perguntas, progresso incremental: faça, mostre, ajuste.
- Opinião honesta vale mais que concordância. Quando um problema de design é apontado, corrija a causa, não só o exemplo.
- Inspiração: JetPunk e Seterra, **sem copiar**. Estilo e conteúdo próprios, com mais variedade.
- Ainda não é hora de publicar nem comprar domínio: primeiro construir bastante conteúdo.

## 2. Visão do produto
Um site grande, **barato de manter, rápido e simples**, com **muitos jogos** de mapas e geografia, quizzes de outros assuntos e uma seção de aprendizado. Monetizado com anúncios (AdSense) quando houver conteúdo suficiente. PT, EN e ES, com URLs separadas para o Google.

### Regras de design (não negociáveis)
- **Cada jogo é uma coisa só.** Sem filtros, categorias, níveis, tamanhos ou menus de opções dentro de um jogo. Vale para os jogos novos e os existentes. (Exceção aceita: os modos "Com contornos" / "Mapa vazio" nos jogos de digitar.)
- **Jogos de mapa = "preencher o mapa":** o mapa inteiro aparece, o jogador digita os nomes, cada acerto pinta a região ou revela o ponto da capital. Contador, lista por região, "Desistir".
- **Tempo sempre regressivo**, começa na primeira resposta; zerou, acabou. Recorde = mais acertos, depois menos tempo.
- **Selos: poucos, difíceis, de assuntos diferentes.** Nunca o mesmo quiz com escopo menor.
- Quizzes de conhecimento são fixos (não personalizáveis). Só o "Crie seu Quiz" é ferramenta de criação.

### Estilo visual
"Rústico mas moderno": papel envelhecido e tons de terra, bordas escuras grossas com sombra dura, Fraunces (serifada) + IBM Plex Mono, cores por tokens CSS, tema claro/escuro, mar azul (`--sea`). Menu lateral à esquerda (gaveta no celular), anúncio fixo à direita em telas largas. **Aprovado: manter.**

## 3. O que o site tem hoje (dez/2026)
- **Jogos de mapa (preencher):** Países do mundo (195), Bandeiras do mundo, Sete Cumes, Estados e Capitais do Brasil, Províncias e Capitais da China, mais **68 jogos genéricos** (`tools/gx.js`): bandeiras e países por continente, rankings (população, PIB, área), capitais (mundo, continentes, aleatórias, mais populosas), estados/regiões de ~40 países e 5 jogos de formas. Quase todos têm um gêmeo **"clicar no mapa"** (`ck-*`).
- **Outros jogos:** Maior ou menor (área, população, PIB), Tema da semana, 43 quizzes de conhecimento (`data/kq.json`), Crie seu Quiz.
- **Progressão:** 13 selos (Rei Macaco, Mestre do mundo, Curupira, Rota 66, Rota da Seda, Condor dos Andes, Grande Safári, Grand Tour, Navegador Polinésio, Pirata do Caribe, Enciclopédia Ambulante, Constância, Olho clínico), XP/nível, sequência de dias, estatísticas pessoais por item.
- **Aprender:** idiomas (mandarim com HSK 1–3, radicais e tons; japonês, coreano, árabe, russo: escrita, palavras, frases com áudio, mapa de símbolos), blog (2 posts), passaportes e vistos, atlas com uma página por país.
- **Idiomas do site:** PT (raiz), EN (`/en/`), ES (`/es/`, gerado a partir do EN, tradução automática).
- **Código:** motor antigo de perguntas removido (dez/2026); `app.js` cuida só de rotas, barra lateral, tema e quizzes.
- **Infra no código:** espaços de anúncio prontos (`lib/ads.js`), comentários via Giscus (desligados), envio de quiz (desligado), aviso de cookies.

## 4. Decisões tomadas
- Site estático, sem backend; progresso no `localStorage`.
- Só países "oficiais" no mapa-múndi (sem Porto Rico, Taiwan, Palestina, Saara Ocidental). Groenlândia faz parte da Dinamarca; Hong Kong fica, Macau não.
- Taiwan fora dos jogos da China por enquanto.
- Contato desligado (sem e-mail/formulário) até haver o que lançar. Privacidade e Contato são modelos: revisar antes de ligar anúncios.
- Não é app: sem manifest, service worker ou botão de instalar.
- Sem fotos de pessoas nem material com direitos autorais (passaportes usam capas geradas por código).

## 5. Pendências (próximas rodadas)
1. **Espanhol:** 1.323 textos caem para o inglês (`data/es-missing.json`), principalmente quizzes e idiomas novos. Revisão por falante nativo; slugs em espanhol.
2. **Mais jogos:** bandeiras dos estados do Brasil (falta fonte de SVGs livres), capitais dos estados (EUA, Austrália, Canadá, México, Argentina…), "20 mais populosas" por continente, maiores cidades da China e do Brasil (`ne_10m_populated_places`), países com muitas unidades (França, Itália, Reino Unido: usar regiões).
3. **Mais quizzes de conhecimento**, sobretudo Brasil e China (meta ~5 por tema, 10–20 perguntas), com fonte em `data/kq.json`.
4. **Uma página por quiz** (`/quizzes/<slug>/`, PT/EN/ES) com texto de apoio para SEO; hoje abrem em `/quiz/?play=k:<id>`.
5. **Crie seu Quiz:** quizzes de mapa (clicar), bandeira → nome, endpoint de envio.
6. **Blog:** mais posts com texto próprio (importante para o AdSense).
7. **`fill.js`:** dica opcional (primeira letra), mostrar nome ao clicar depois de desistir, ajuste para telas pequenas, acessibilidade do campo.

## 6. Ideias guardadas
- Modo duelo local (2 jogadores no mesmo aparelho).
- Caixa de ideias pública; comunidade/fórum (exige backend e moderação); Discord (gerar com `DISCORD_URL` quando houver link).
- Ranking global e "% de todos os jogadores" (exige backend).
- Mais categorias além de mapas (calculadoras, ferramentas), mantendo pouca manutenção.
- Versão "sem anúncios" por doação, se o tráfego justificar.

## 7. Nome do site (em aberto)
"Meridiano" é provisório. Favoritos até agora: **Girassol** e **Borderline**. Rejeitados: nomes em pinyin, "Plotline". Outras sugestões: Rumo, Bússola, Lupa, Vereda, Latitude, Trilha, Pinpoint, Wayfind, Tiny Atlas.
Antes de decidir: checar domínio (.com.br e .com), redes sociais, INPI, pronúncia em PT/EN, concorrência no Google ("Borderline" é muito disputado). Ao trocar, centralizar o nome numa constante (textos de `build.js`/`lib/`, ícones, títulos, imagem de prévia).

## 8. Publicação, infraestrutura e custos
- **Hospedagem:** Cloudflare Pages, plano grátis (20.000 arquivos, 25 MiB por arquivo, 500 builds/mês). `npm test` confere esses limites e o orçamento de tamanho. GitHub Pages e Vercel Hobby não permitem uso comercial.
- **Para publicar:** domínio, `SITE_URL` no build, revisar Privacidade/Contato, sitemap no Google Search Console, pedir AdSense (exige conteúdo original). Visitantes da Europa exigem plataforma de consentimento (CMP) certificada.
- **Backend, só quando necessário** (ranking, contas, fórum): Cloudflare Workers + D1 (grátis com limites diários; pago a partir de US$ 5/mês). Alternativa: Supabase (pausa projetos parados no plano grátis). Guardar dados pessoais exige atualizar a Política de Privacidade (LGPD).
- **Custos previstos:** domínio (~R$ 40/ano .com.br); o resto grátis até haver tráfego.

### Notas técnicas (saíram do README, que agora é só de divulgação)
- Rodar: `npm install`, `npm run build` (gera `site/`), `npm test`, `python -m http.server 8099 -d site`. Abrir `site/index.html` direto não funciona (endereços absolutos).
- Variáveis do build: `SITE_URL=https://seudominio.com` (canonical, sitemap, prévia) e `ADSENSE=ca-pub-…`. No PowerShell: `$env:SITE_URL="https://seudominio.com"; npm run build`.
- `data/site.json`: `giscus` (comentários), `adsense.slots`, `quizSubmit.url` (ex.: Formspree), `partner` (cartão "Leitura de fora" no blog).
- GitHub Pages (prévia): `.github/workflows/pages.yml` roda os testes, ajusta endereços para `/huangjin/` (`tools/base.js`) e publica com `noindex`. Site definitivo: Cloudflare Pages com domínio próprio (o Pages do GitHub não permite uso comercial).
- Dados: `sh tools/fetch-data.sh` e a ordem do CLAUDE.md (`aliases → world → gx → ck → passports`). Fontes: Natural Earth (domínio público), world-countries (ODbL), bandeiras do world-countries (Wikimedia, domínio público; a do Afeganistão vem do flag-icons, MIT), passport-index-dataset (MIT).
- Espanhol: gerado de `/en/` (`lib/es-site.js`, `lib/es.js`, `data/es-*.json`); textos sem tradução caem para o inglês (`data/es-missing.json`); tradução por IA, precisa de revisão nativa.

## 9. Riscos e cuidados
- Fronteiras disputadas: explicar a política editorial na página "Sobre" antes de publicar.
- Conteúdo original: quizzes e textos próprios, nada copiado de JetPunk ou enciclopédias. Revisar fatos com fonte.
- Peso do site: quanto mais dados no cliente, mais pesado; respeitar o orçamento em `tests/check.js`.
