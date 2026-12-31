# Divisa (protótipo do duelo de estados)

Nome provisório. Roda só neste computador e **não faz parte do site** (o `build.js` ignora esta pasta).

- Ligar: `node duelo/servidor.js` e abrir http://localhost:8100. Segundo jogador no mesmo navegador: http://localhost:8100/?j=2
- Ver como ficaria no site (sem exemplos, com as travas): no PowerShell, `$env:SITE=1; node duelo/servidor.js`
- Testar: `node duelo/teste.js` (regras + duelo ao vivo) e `node duelo/teste-site.mjs` (modo do site, quedas de internet, travas e a versão da Cloudflare com um imitador). Uns 15 s cada; podem rodar juntos
- Testar no motor real da Cloudflare, sem conta e sem enviar nada: `node duelo/montar.js`, depois `npx wrangler@4.177.0 dev --port 8110` dentro de `duelo/` (baixa uns 190 MB) e, em outro terminal, `node duelo/teste-nuvem.mjs` (uns 35 s). Passou em 25/12/2026
- Refazer os dados: `node duelo/gerar.js` (IBGE: municípios e Censo 2022; Wikidata, CC0: coordenadas)
- Placar: `duelo/placar.db` (fora do git). O `placar.json` antigo foi lido na primeira vez e não é mais usado

| Arquivo | O que faz |
|---|---|
| `motor.js` | Regras: perguntas, pontos, robô, rating, guerra. Sem rede |
| `nucleo.js` | Fila, salas, duelos, reconexão, travas, ranking, guerra, votação. O mesmo código aqui e na Cloudflare |
| `servidor.js` | A rede neste computador: páginas, WebSocket e banco (SQLite do próprio Node) |
| `worker.mjs`, `wrangler.jsonc` | A rede na Cloudflare e a configuração de lá |
| `montar.js` | Monta `nuvem/` (telas + bandeiras sem o nome do país), que vai para a Cloudflare |
| `decide.js` | O Brasil decide: as 52 perguntas e a conta da semana. `node duelo/decide.js` refaz `BRASIL-DECIDE.md` |
| `publico/` | Telas |

## Regras
- 5 perguntas, 8 s cada. Acerto vale 200 na hora e cai até 100 no fim do tempo.
- **Mapa só no Brasil** (cidades). Capitais do mundo, silhuetas e bandeiras têm 4 opções: o mapa-múndi não funciona no celular (decisão do usuário).
- No mapa, os pontos são multiplicados pela pontaria: cheia até 30 km, zero a partir de 1.000 km.
- Rating começa em 1200. Estados: parte dos duelos vencidos, com freio para quem jogou pouco.
- A fila **não** separa por rating de propósito: se todos jogassem só com iguais, todo estado tenderia a 50% e o ranking não diria nada.
- Guerra: às 21h, em cada divisa, o estado com melhor aproveitamento no dia avança. Mínimo de 10 duelos no dia, no máximo 8% do território perdido por noite, capital não cai, mapa novo todo mês.

- Robô: quatro níveis (decisão do usuário): Fácil erra 40% das perguntas, Médio 25%, Difícil 10%, Deus 5% (`NIVEIS` em `motor.js`). O Deus só erra nas difíceis, e nem sempre. Cada nível também responde mais rápido que o anterior, porque os pontos caem com o tempo. No mapa, "errar" é tocar longe.
- O robô nunca entra sozinho nem se passa por gente: a pessoa escolhe em "Jogar contra o robô" ou na fila de espera, e o nome dele começa com "Robô". Nunca mexe no ranking nem na guerra (nem no protótipo). O placar da pessoa contra cada nível fica só no aparelho dela.

## O Brasil decide
- Abre segunda à 0h e fecha domingo às 23h59 (Brasília). Voto, palpite sobre o próprio estado e só então o mapa. Um voto por jogador, sem troca. Menos de 20 votos ou empate = cinza.
- No protótipo os votos são sorteados; no modo do site a votação começa do zero.

## Internet que cai
- Quem cai tem 15 s para voltar ao mesmo duelo. A pergunta continua correndo, para ninguém ganhar tempo desligando a internet. Se os dois caem, o duelo não conta.
- A sala de amigo espera 5 min pelo dono (ele costuma sair para mandar o link no WhatsApp).
- Uma aba por jogador: abrir a segunda fecha a primeira.

## Travas do modo do site
- Não mexem no ranking: treino com robô, duelo de amigo, dois na mesma rede, a mesma dupla depois de 3 duelos no dia, e quem acerta 3 ou mais rápido demais para uma pessoa.
- Voto: um por jogador, e no máximo 8 por casa (IPv6) ou 30 por endereço IPv4 (operadora de celular põe muita gente no mesmo). Dificulta, mas não impede: sem cadastro, quem trocar de rede e limpar o navegador consegue votar de novo.
- As respostas nunca vão para o navegador antes da hora, e o arquivo da bandeira não diz o país. Um programa que reconheça imagens ainda poderia jogar.

## Privacidade (rascunho para a página do site, quando o duelo for ao ar)
> Para o duelo e a votação, guardamos no nosso servidor: um código aleatório criado no seu navegador, o apelido sorteado, o estado que você escolheu, seus resultados e seu voto da semana. Não pedimos nome, e-mail nem localização. Para evitar votos repetidos, transformamos o endereço da sua conexão em um código embaralhado, que muda toda semana; o endereço em si não é gravado por nós. O voto individual é apagado depois de cerca de 4 semanas; fica só a soma por estado. O servidor é da Cloudflare e pode ficar fora do Brasil.

## Cloudflare
- Um objeto só cuida de tudo. Ligado o dia inteiro, gasta 10.800 GB-s; o plano grátis dá 13.000 por dia. O limite que chega primeiro é o de gravações (100 mil linhas por dia), estimado em uns 8 mil duelos por dia.
- Eles ainda não têm esse serviço na América do Sul: o servidor fica no leste dos EUA. A demora da internet de cada jogador é medida e descontada (até 300 ms).

## Dinheiro
- Sem anúncios (decisão do usuário, dez/2026). O site vai ao ar só com o link de doação.

## Falta para ir ao ar
Conta na Cloudflare (do usuário), endereço (vai em `duelo.url`, no `data/site.json`: liga o cartão da home e o item do menu), nome definitivo, página de Privacidade, teste em celular de verdade com duas casas, decidir EN e ES.
