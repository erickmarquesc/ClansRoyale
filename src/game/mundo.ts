import { BARALHO_INICIAL } from './cartas.ts';
import { ELIXIR_INICIAL, SALA_PRIME, TEMPO_PARTIDA } from './config.ts';
import type { Jogador, Mundo } from './tipos.ts';

// ===================== Estado do mundo =====================
// Todo o estado mutável do jogo fica neste objeto. A engine altera direto
// e avisa a interface (React) chamando notificar().
function jogadorNovo(): Jogador {
  return { elixir: ELIXIR_INICIAL, mao: [], fila: [], coroas: 0 };
}

// O que recomeça a cada partida
function campoLimpo() {
  return {
    semente: 0,
    partida: { fase: 'menu', tempo: TEMPO_PARTIDA, vencedor: null },
    jogadores: { azul: jogadorNovo(), vermelho: jogadorNovo() },
    pilotos: {},
    herois: [],
    comando: { destino: null, alvo: null },
    teclas: {},
    combatentes: [],
    ruinas: [],
    projeteis: [],
    feiticos: [],
    efeitos: [],
    textos: [],
    aviso: null,
    ponteiro: null,
    proximoId: 1,
    relogioUI: 0,
  } satisfies Partial<Mundo>;
}

export const mundo: Mundo = {
  ...campoLimpo(),
  // Continuam de uma partida para a outra: a sala, o baralho, a dificuldade e o modo dev
  salas: [{ ...SALA_PRIME, membros: [], voce: null, proximoId: 1 }],
  sala: null,
  dev: { elixirInfinito: false, colisao: false },
  ui: { selecionada: null, baralho: [...BARALHO_INICIAL], dificuldade: 'normal', pausado: false, semElixir: 0 },
};

export function limparMundo(): void {
  Object.assign(mundo, campoLimpo());
  Object.assign(mundo.ui, { selecionada: null, pausado: false, semElixir: 0 });
}

// ===================== Store (ponte com o React) =====================
let versao = 0;
const ouvintes = new Set<() => void>();

export function notificar(): void {
  versao++;
  for (const f of ouvintes) f();
}
export function assinar(f: () => void): () => void {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}
export function obterVersao(): number {
  return versao;
}
