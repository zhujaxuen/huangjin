# Meridiano (nome provisório)

Site estático de jogos de mapas e quizzes (PT, EN e ES), gerado por Node. Sem backend, sem cadastro: o progresso fica no navegador.

Leia **PLANO.md** (estado, decisões e roteiro) e **CLAUDE.md** (regras para trabalhar no projeto com o Claude Code).

## Estrutura
```
build.js   o gerador: lê src/, lib/ e data/ e escreve site/
src/       app.js, style.css, sections.html + client/ (scripts das páginas)
lib/       textos das páginas, menu lateral, mapa do site, jogos genéricos, idiomas, espanhol
data/      dados prontos (países, mapas, quizzes, idiomas, passaportes, traduções)
tools/     geradores dos dados (só rode para refazê-los)
tests/     check.js (verificação estática) + testes de navegador em Python
site/      saída do build (não vai para o git)
```

## Rodar
Precisa do Node.js 18 ou mais.
```
npm install
npm run build      # gera site/
npm test           # build + verificação (links, SEO, tamanhos, limites do Cloudflare)
python -m http.server 8099 -d site   # abrir http://localhost:8099
```
Abrir `site/index.html` com duplo clique não funciona (os endereços são absolutos).

Testes de navegador (opcional): `pip install playwright && playwright install chromium`, servidor na porta 8099 e `python tests/e2e.py` (também `gx.py`, `sq.py`, `fill2.py`).

## Variáveis do build (para publicar)
- `SITE_URL=https://seudominio.com`: endereço final (canonical, sitemap, prévia)
- `ADSENSE=ca-pub-XXXXXXXXXXXXXXXX`: ID do AdSense, quando houver

No PowerShell: `$env:SITE_URL="https://seudominio.com"; npm run build`

Hospedagem sugerida: Cloudflare Pages (pasta `site/`, comando `npm run build`).

## Configuração (`data/site.json`)
- `giscus`: comentários no fim de jogo (repo público com Discussions ativado)
- `adsense.slots`: IDs dos espaços de anúncio
- `quizSubmit.url`: endpoint para receber quizzes enviados (ex.: Formspree)
- `partner`: cartão "Leitura de fora" no blog

## Dados
Para regerar: `sh tools/fetch-data.sh` e a ordem descrita no CLAUDE.md (`aliases → world → gx → ck → passports`), depois `npm test`.

Fontes: Natural Earth (domínio público), world-countries (ODbL), flag-icons (MIT), passport-index-dataset (MIT).

## Espanhol (`/es/`)
Gerado no build a partir de `/en/` (`lib/es-site.js`, `lib/es.js`, `data/es-*.json`). URLs mantêm slugs em inglês. Textos sem tradução caem para o inglês (lista em `data/es-missing.json`). Tradução feita por IA: precisa de revisão nativa.
