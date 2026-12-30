# Padrões do código

Vêm do `jogoIlhaPirata`, adaptados para TypeScript.

## 1. Duas metades: engine e interface

- **`src/game/` é a engine**: TypeScript puro, sem React, `window` ou `document`. Roda inteira no Node. O ESLint barra o contrário.
- **`src/components/` é a interface**: lê o estado com `useMundo()` e muda o jogo **só** chamando funções da engine.
- **Só o [coords.ts](../src/components/cena/coords.ts) conhece a origem da cena.** Na prop `position`, `paraCena`; no `useFrame`, `vetorNaCena`, que não cria array.

## 2. Estado

- Todo o estado mutável fica em `mundo` ([mundo.ts](../src/game/mundo.ts)). Nada de `let` no topo do módulo, fora o store e o gerador de sorteios.
- Sorteios só por [aleatorio.ts](../src/game/aleatorio.ts). `Math.random` é erro de lint na engine: a mesma semente repete a partida.

## 3. Camadas da engine

Cada módulo só importa da própria camada ou das de baixo, sem ciclo (`import/no-cycle` é erro).

| Camada | Módulos |
|---|---|
| 1. Base | `tipos`, `config`, `cartas`, `aleatorio`, `mundo` |
| 2. Geometria e efeitos | `efeitos`, `arena`, `movimento` |
| 3. Regras | `combate`, `combatentes`, `baralho`, `feiticos`, `jogadas`, `partida` |
| 4. Quem joga | `piloto`, `sala`, `herois`, `ui`, `dev` |
| 5. Topo | `jogo` |

- `combate` só tira a vida. Quem recolhe os mortos e conta coroas é `partida`.
- As regras são escritas na **visão do azul** (embaixo); o vermelho usa `espelhar`.
- O computador joga por `jogarCarta`, com o elixir e a mão dele. Sem trapaça.

## 4. Escrita

- Nomes em português, com as palavras do jogo. Ações são verbos; perguntas começam com `pode`, `tem`, `no`.
- Número com sentido vira constante: em `config.ts`/`cartas.ts` se for regra, no topo do módulo se for só dele.
- Tabela em vez de `if`/`switch` longo sobre um tipo. Com `Record<Tipo, ...>`, o TypeScript avisa o que faltou.
- Nada de `any`. Cores de texto na engine só por `TOM`.
- Comentário explica o porquê. Formatação é do Prettier.

**Carta nova:** o id em `tipos.ts`, a ficha e a carta em `cartas.ts` e o modelo em `modelos/Tropas.tsx`. O `npm run tipos` aponta o que faltar.

## 5. Interface e a pasta `ui/`

- `ui/` guarda peças visuais usadas em dois lugares ou mais. A ação chega por prop.
- De fora, importe pelo barrel (`./ui/index.ts`); de dentro, pelo arquivo.
- O comentário do topo de cada peça mostra o uso em JSX. Partes ficam penduradas no pai (`Moldura.Placa`).

## 6. Desempenho da cena

- Muitas cópias paradas: `<Instancias>`. Coisas que duram pouco (tiros, efeitos): malhas reaproveitadas, em `Disparos.tsx`.
- Geometrias e materiais são compartilhados (`GEO`, `material`).

## 7. Testes

- `*.test.ts` são de unidade (`npm test`); `*.lento.test.ts` simulam partidas inteiras (`npm run test:tudo`).
- Um `it` por regra, com a regra no nome. Monte a situação com [ajudantes.ts](../src/game/__tests__/ajudantes.ts) e use `rodarAte(condicao, limite)`.
- A simulação confere, a cada quadro, que ninguém entra na água, sai da arena ou fica preso.
