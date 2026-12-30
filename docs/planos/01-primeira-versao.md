# 01. Primeira versão jogável

**Status:** concluído

## Objetivo

Um duelo de cartas em arena, com o cenário das imagens de referência, na mesma estrutura do `jogoIlhaPirata` e em TypeScript.

## Decisões

- **Arena** de 18 × 32 ladrilhos, com rio, duas pontes, três torres por lado e castelos em volta.
- **Arte própria:** modelos low-poly feitos em código. A ilustração das cartas sai do próprio modelo 3D.
- **Contra o computador**, com três dificuldades que mudam o ritmo e os erros, nunca as regras.
- **TypeScript `strict`** com imports com extensão (`./mundo.ts`), como no projeto anterior.

## Balanceamento medido

Computador contra computador, 80 partidas por par: Normal ganha do Fácil em 80%; Difícil ganha do Normal em 57%.
Com baralhos iguais, 300 partidas deram 154 a 146: a arena não favorece um lado.

## Ideias para depois

Sons, mais cartas, salvar o baralho e as vitórias, níveis de carta, partida entre duas pessoas.
