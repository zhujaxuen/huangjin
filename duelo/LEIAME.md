# Divisa (protótipo do duelo de estados)

Nome provisório. Roda só neste computador e **não faz parte do site** (o `build.js` ignora esta pasta).

- Ligar: `node duelo/servidor.js` e abrir http://localhost:8100. Segundo jogador no mesmo navegador: http://localhost:8100/?j=2
- Testar: `node duelo/teste.js` (regras + duelo ao vivo entre duas conexões, ~10 s)
- Refazer os dados: `node duelo/gerar.js` (IBGE: municípios e Censo 2022; Wikidata, CC0: coordenadas)
- Zerar o placar: apagar `duelo/placar.json` (fora do git; volta com dados de exemplo)

| Arquivo | O que faz |
|---|---|
| `motor.js` | Regras: perguntas, pontos, robô, rating, guerra. Sem rede |
| `servidor.js` | Fila, salas, WebSocket, placar em arquivo. É o que muda na hora de ir para a Cloudflare |
| `decide.js` | O Brasil decide: as 52 perguntas e a conta da semana. `node duelo/decide.js` refaz `BRASIL-DECIDE.md` |
| `publico/` | Telas |

## Regras
- 5 perguntas, 8 s cada. Acerto vale 200 na hora e cai até 100 no fim do tempo.
- **Mapa só no Brasil** (cidades). Capitais do mundo, silhuetas e bandeiras têm 4 opções: o mapa-múndi não funciona no celular (decisão do usuário).
- No mapa, os pontos são multiplicados pela pontaria: cheia até 30 km, zero a partir de 1.000 km.
- Rating começa em 1200. Estados: parte dos duelos vencidos, com freio para quem jogou pouco.
- A fila **não** separa por rating de propósito: se todos jogassem só com iguais, todo estado tenderia a 50% e o ranking não diria nada.
- Guerra: às 21h, em cada divisa, o estado com melhor aproveitamento no dia avança. Mínimo de 10 duelos no dia, no máximo 8% do território perdido por noite, capital não cai, mapa novo todo mês.

- Robô: nunca entra sozinho, só no botão "Treinar com um robô". `ROBO_VALE` em `servidor.js` faz o treino contar no ranking (só no protótipo). Ele sabe a resposta e erra de propósito, por sorteio (`robo` em `motor.js`).

## O Brasil decide
- Abre segunda à 0h e fecha domingo às 23h59 (Brasília). Voto, palpite sobre o próprio estado e só então o mapa. Um voto por jogador, sem troca. Menos de 20 votos ou empate = cinza.
- Os votos do protótipo são sorteados (`urna` em `servidor.js`): **apagar isso antes de ir ao ar**.

## Anúncio
- Um banner no fim da página (início, resultado, guerra, ranking, votação), longe dos botões. Nenhum durante o duelo. O AdSense proíbe recarregar anúncio sozinho e obrigar a ver anúncio antes do jogo.

## Falta para ir ao ar
Servidor na Cloudflare, reconexão de quem perde o sinal, barrar robôs e abas duplicadas, treino com robô fora do ranking, impedir voto repetido (hoje basta limpar o navegador), textos em EN e ES (se for o caso), página de Privacidade atualizada, nome definitivo.
