# Clans Royale

Duelo de cartas numa arena, em 3D low-poly, feito com **Vite + React + TypeScript + Tailwind CSS +
React Three Fiber (three.js)**. Mesma estrutura do `jogoIlhaPirata`, agora com tipos.

📐 **Padrões do código:** [docs/padroes.md](docs/padroes.md) · 📋 **Planos:** [docs/planos/](docs/planos/README.md)

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # confere os tipos e gera a dist
npm test           # testes de unidade da engine
npm run test:tudo  # também as partidas simuladas (*.lento.test.ts); é o que o CI roda
npm run lint && npm run tipos && npm run format:check
```

> O Tailwind 4 pede Node 20+. No Node 18 funciona no Linux (e no WSL) porque o binário nativo
> (`@tailwindcss/oxide-linux-x64-gnu`) está em `devDependencies`. Para instalar no Windows ou no
> Mac, use Node 20+ e tire essa linha.

## Como se joga

- A primeira tela lista as salas. **Crie a sua**: você é o dono, o rei, e escolhe a dificuldade do rival.
- O rei joga com um baralho fixo de 8 cartas (`BARALHO_INICIAL`, em `cartas.ts`).
- Até **8 membros** entram e escolhem um **personagem, sem repetir**. Bots ocupam as vagas livres e o time rival inteiro.
- O dono só acompanha quem entrou e o que escolheu; na partida, joga as cartas. Personagem anda com **setas/WASD** ou tocando no chão; **Espaço**, o botão Atacar ou tocar num inimigo ataca. Quem morre volta depois de alguns segundos, cada vez mais.
- **Royale Prime** é uma sala fixa, com um bot de rei: entre como membro e escolha um personagem. No `npm run dev`, o botão **Iniciar (dev)** começa a partida no lugar do rei.
- Ver e entrar em salas de outras pessoas ainda não existe (precisa de um servidor). No `npm run dev`, o botão **dev** da sala simula membros e deixa você controlar um.
- A partida tem **3 minutos** e a prorrogação.
- **Arraste** a carta até a arena, ou toque na carta (teclas **1 a 4**) e depois no lugar. **Esc** desiste, **P** pausa.
- Cada carta custa **elixir**, que enche sozinho (em dobro no último minuto).
- Tropas só caem no seu campo; feitiços, em qualquer lugar. Derrubar uma torre de guarda abre aquele lado do campo inimigo.
- **Só vence quem derruba a torre do rei.** Torre de guarda vale 1 coroa e abre caminho, mas não decide. Passados os 3 minutos com os dois reis de pé, começa a **prorrogação**: elixir em dobro e torres cada vez mais frágeis, sem limite, até um rei cair.

🛠️ **Modo dev:** no `npm run dev`, o botão **dev** liga elixir infinito, círculos de colisão e o computador
jogando pelos dois lados. No `npm run build` ele não existe.

## Estrutura

```
src/
├── game/                 # engine pura (sem React)
│   ├── tipos.ts          # todos os tipos da engine
│   ├── config.ts         # arena, tempos, elixir, dificuldades
│   ├── cartas.ts         # fichas de quem luta e catálogo das cartas  ← balanceamento
│   ├── mundo.ts          # estado único do jogo + store (notificar/assinar)
│   ├── aleatorio.ts      # sorteios com semente
│   ├── efeitos.ts        # textos, avisos e efeitos visuais
│   ├── arena.ts          # rio, pontes, território de cada lado
│   ├── movimento.ts      # rota pelas pontes, desvio e colisões
│   ├── combate.ts        # dano, área, golpes e projéteis
│   ├── combatentes.ts    # escolha de alvo e comportamento de tropas e torres
│   ├── baralho.ts        # mão, fila e elixir
│   ├── feiticos.ts, jogadas.ts # lançar feitiços; colocar cartas na arena
│   ├── partida.ts        # relógio, coroas, prorrogação e fim
│   ├── piloto.ts         # o computador (joga pelas mesmas regras)
│   ├── sala.ts           # sala do rei: membros, personagens sem repetir
│   ├── herois.ts         # personagens na partida: nascer, renascer e o seu controle
│   ├── ui.ts, dev.ts     # estado da interface; modo dev
│   └── jogo.ts           # raiz de composição: começar, passo (loop) e entrada
├── hooks/                # useMundo (store → React), useTeclado, usePiscar
└── components/
    ├── ui/               # Botao, Carta, Coroa, Gota, Moldura (barrel ui/index.ts)
    ├── ListaDeSalas.tsx, Sala.tsx (rei), SalaDoMembro.tsx, VagasDaSala.tsx, Hud.tsx, FimDePartida.tsx, Dev.tsx
    └── cena/             # tudo que é 3D
        ├── Cena.tsx      # <Canvas>, loop e toque na arena
        ├── Camera.tsx    # enquadra a arena em qualquer tela
        ├── Terreno.tsx, Castelos.tsx # gramado, rio, pontes; galpões, torres e barril em volta
        ├── Combatentes.tsx, Disparos.tsx, Previas.tsx, Rotulos.tsx
        ├── Miniaturas.tsx # ilustração das cartas, tirada do modelo 3D
        └── modelos/      # Tropas, Torres, Feiticos
```

**Fluxo:** a engine altera `mundo` e chama `notificar()`; os componentes leem com `useMundo()`. A cena 3D
lê as posições a cada quadro (`useFrame`), sem renderizar o React.
