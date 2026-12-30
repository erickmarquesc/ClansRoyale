import { CARTAS_NO_BARALHO } from './config.ts';
import { mundo, notificar } from './mundo.ts';
import { emJogo } from './partida.ts';
import { voceEORei } from './sala.ts';
import type { Dificuldade, IdCarta } from './tipos.ts';

// ===================== Estado da interface =====================
// O React só lê mundo.ui; quem muda é sempre a engine, por estas funções.
export function selecionarCarta(indice: number | null): void {
  if (indice !== null && (!voceEORei() || !emJogo() || mundo.ui.pausado || !mundo.jogadores.azul.mao[indice])) return;
  mundo.ui.selecionada = indice;
  notificar();
}
export function alternarCarta(indice: number): void {
  selecionarCarta(mundo.ui.selecionada === indice ? null : indice);
}
export function alternarPausa(): void {
  if (!emJogo()) return;
  mundo.ui.pausado = !mundo.ui.pausado;
  mundo.ui.selecionada = null;
  notificar();
}

// ----- Menu -----
export function definirDificuldade(d: Dificuldade): void {
  mundo.ui.dificuldade = d;
  notificar();
}
// Tira a carta do baralho ou, se houver lugar, coloca
export function alternarNoBaralho(id: IdCarta): void {
  const { ui } = mundo;
  if (ui.baralho.includes(id)) ui.baralho = ui.baralho.filter(c => c !== id);
  else if (ui.baralho.length < CARTAS_NO_BARALHO) ui.baralho = [...ui.baralho, id];
  notificar();
}
