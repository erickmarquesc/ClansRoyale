import { embaralhar } from './aleatorio.ts';
import { CARTAS } from './cartas.ts';
import { CARTAS_NA_MAO, ELIXIR_MAX, TEMPO_ELIXIR_EM_DOBRO, TEMPO_POR_ELIXIR } from './config.ts';
import { mundo } from './mundo.ts';
import type { IdCarta, Lado } from './tipos.ts';

// ===================== Mão e elixir =====================
export function distribuir(lado: Lado, baralho: IdCarta[]): void {
  const cartas = embaralhar(baralho);
  mundo.jogadores[lado].mao = cartas.slice(0, CARTAS_NA_MAO);
  mundo.jogadores[lado].fila = cartas.slice(CARTAS_NA_MAO);
}

export function elixirEmDobro(): boolean {
  const { fase, tempo } = mundo.partida;
  return fase === 'prorrogacao' || (fase === 'jogando' && tempo <= TEMPO_ELIXIR_EM_DOBRO);
}
export function atualizarElixir(dt: number): void {
  const ganho = (dt / TEMPO_POR_ELIXIR) * (elixirEmDobro() ? 2 : 1);
  for (const j of Object.values(mundo.jogadores)) j.elixir = Math.min(ELIXIR_MAX, j.elixir + ganho);
  if (mundo.dev.elixirInfinito) mundo.jogadores.azul.elixir = ELIXIR_MAX;
}

export function podePagar(lado: Lado, id: IdCarta): boolean {
  return mundo.jogadores[lado].elixir >= CARTAS[id].custo;
}
// Paga a carta; ela vai para o fim da fila e a próxima ocupa o lugar dela na mão
export function gastarCarta(lado: Lado, indice: number): void {
  const j = mundo.jogadores[lado];
  const usada = j.mao[indice];
  j.elixir -= CARTAS[usada].custo;
  j.fila.push(usada);
  j.mao[indice] = j.fila.shift()!;
}
