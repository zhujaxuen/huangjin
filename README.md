# 🗺️ Meridiano

Jogos de mapas, bandeiras e quizzes de geografia, direto no navegador. Sem cadastro: o progresso fica salvo no seu navegador.

### 👉 Acesse o site: **[zhujaxuen.github.io/huangjin](https://zhujaxuen.github.io/huangjin/)**

> Versão de prévia, atualizada a cada push na `main`. "Meridiano" ainda é um nome provisório.

## O que tem no site

- 🌍 **Jogos de "preencher o mapa":** digite os nomes e veja o mapa ser pintado. Países do mundo e por continente, bandeiras, capitais e estados ou regiões de cerca de 40 países.
- 👆 **Clicar no mapa:** quase todo jogo tem uma versão em que aparece o nome e você clica no lugar certo.
- 🔷 **Formas dos países:** adivinhe o país pela silhueta, do fácil ao nível DEUS.
- 🎲 **Jogo do dia**, **Maior ou menor** (área, população e PIB) e 43 **quizzes de conhecimento**.
- 🏅 **Selos, níveis e sequência de dias**, com estatísticas por jogo no fim de cada partida.
- 📚 **Aprender:** idiomas (mandarim, japonês, coreano, árabe e russo), blog, passaportes e vistos, atlas de países.
- ✏️ **Crie seu Quiz:** monte um quiz próprio e jogue no navegador.
- 🌐 Em **português**, **inglês** (`/en/`) e **espanhol** (`/es/`).

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 18 ou mais e do Python (só para o servidor local).

```
npm install
npm run build                          # gera a pasta site/
npm test                               # build + verificação (links, SEO, tamanhos)
python -m http.server 8099 -d site     # abra http://localhost:8099
```

Abrir `site/index.html` com duplo clique não funciona: os endereços são absolutos.

Testes de navegador (opcional): `pip install playwright && playwright install chromium`, servidor na porta 8099 e `python tests/e2e.py` (também `gx.py`, `sq.py`, `fill2.py`).

## Estrutura

```
build.js   o gerador: lê src/, lib/ e data/ e escreve site/
src/       app.js, style.css, sections.html + client/ (scripts das páginas e dos jogos)
lib/       textos das páginas, menu lateral, mapa do site, jogos genéricos, idiomas, espanhol
data/      dados prontos (países, mapas, quizzes, idiomas, passaportes, traduções)
tools/     geradores dos dados (só rode para refazê-los) e base.js (subcaminho do Pages)
tests/     check.js (verificação estática) + testes de navegador em Python
site/      saída do build (não vai para o git)
```

Para trabalhar no projeto, leia **[PLANO.md](PLANO.md)** (estado, decisões e roteiro) e **[CLAUDE.md](CLAUDE.md)** (regras e convenções).

## Publicação

- **GitHub Pages (prévia):** `.github/workflows/pages.yml` gera o site, roda os testes, ajusta os endereços para `/huangjin/` (`tools/base.js`) e publica. As páginas saem com `noindex`, para não entrarem no Google.
- **Site definitivo (futuro):** Cloudflare Pages com domínio próprio (pasta `site/`, comando `npm run build`). O GitHub Pages não permite uso comercial, então não serve depois que os anúncios forem ligados.

Variáveis do build:
- `SITE_URL=https://seudominio.com`: endereço final (canonical, sitemap, prévia)
- `ADSENSE=ca-pub-XXXXXXXXXXXXXXXX`: ID do AdSense, quando houver

No PowerShell: `$env:SITE_URL="https://seudominio.com"; npm run build`

## Configuração (`data/site.json`)

- `giscus`: comentários no fim de jogo (repositório público com Discussions ativado)
- `adsense.slots`: IDs dos espaços de anúncio
- `quizSubmit.url`: endpoint para receber quizzes enviados (ex.: Formspree)
- `partner`: cartão "Leitura de fora" no blog

## Dados

Para regerar: `sh tools/fetch-data.sh` e a ordem descrita no CLAUDE.md (`aliases → world → gx → ck → passports`), depois `npm test`.

Fontes: Natural Earth (domínio público), world-countries (ODbL), flag-icons (MIT), passport-index-dataset (MIT).

## Espanhol (`/es/`)

Gerado no build a partir de `/en/` (`lib/es-site.js`, `lib/es.js`, `data/es-*.json`). As URLs mantêm slugs em inglês. Textos sem tradução caem para o inglês (lista em `data/es-missing.json`). A tradução foi feita por IA e precisa de revisão nativa.
