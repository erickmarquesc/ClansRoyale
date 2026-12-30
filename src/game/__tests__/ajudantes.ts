import { criarCombatente } from '../combatentes.ts';
import { definirSemente } from '../aleatorio.ts';
import { atualizar } from '../jogo.ts';
import { limparMundo, mundo } from '../mundo.ts';
import { erguerTorres } from '../partida.ts';
import type { Combatente, IdCarta, Lado, Ponto, TipoCombatente } from '../tipos.ts';

export const DT = 1 / 30;

// Partida em andamento, só com as torres e sem computador
export function montarArena({ torres = true } = {}): void {
  definirSemente(1);
  limparMundo();
  mundo.partida.fase = 'jogando';
  if (torres) erguerTorres();
}
export function colocar(tipo: TipoCombatente, lado: Lado, p: Ponto): Combatente {
  return criarCombatente(tipo, lado, p, 0);
}
export function darMao(lado: Lado, mao: IdCarta[], elixir = 10): void {
  Object.assign(mundo.jogadores[lado], { mao: [...mao], fila: ['cavaleiro', 'mago', 'ogro', 'touro'] satisfies IdCarta[], elixir });
}
export function torre(lado: Lado, tipo: 'torreGuarda' | 'torreRei', naEsquerda = true): Combatente {
  const achada = mundo.combatentes.find(c => c.lado === lado && c.tipo === tipo && (tipo === 'torreRei' || c.x < 180 === naEsquerda));
  if (!achada) throw new Error(`sem ${tipo} do ${lado}`);
  return achada;
}
// Roda até a condição valer; devolve se ela valeu antes do limite (em segundos)
export function rodarAte(condicao: () => boolean, limite: number): boolean {
  for (let t = 0; t < limite; t += DT) {
    if (condicao()) return true;
    atualizar(DT);
  }
  return condicao();
}
