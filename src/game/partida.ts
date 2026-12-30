import { espelhar, oposto } from './arena.ts';
import { criarCombatente, torresDe } from './combatentes.ts';
import { eConstrucao, vivo } from './combate.ts';
import { COROAS_DO_REI, TEMPO_ELIXIR_EM_DOBRO, TORRES } from './config.ts';
import { avisar, criarEfeito } from './efeitos.ts';
import { mundo, notificar } from './mundo.ts';
import type { Combatente, Partida, TipoTorre } from './tipos.ts';

// ===================== Partida =====================
export function emJogo(): boolean {
  return mundo.partida.fase === 'jogando' || mundo.partida.fase === 'prorrogacao';
}

export function erguerTorres(): void {
  for (const lado of ['azul', 'vermelho'] as const) for (const t of TORRES) criarCombatente(t.tipo, lado, espelhar(t, lado), 0);
}

function terminar(vencedor: Partida['vencedor']): void {
  Object.assign(mundo.partida, { fase: 'fim', vencedor });
  mundo.ui.selecionada = null;
  notificar();
}

// ----- Torres derrubadas e coroas -----
function derrubarTorre(torre: Combatente): void {
  mundo.ruinas.push({ id: torre.id, tipo: torre.tipo as TipoTorre, lado: torre.lado, x: torre.x, y: torre.y });
  criarEfeito('explosao', torre.x, torre.y, torre.ficha.raio * 2, { altura: 20, duracao: 0.9 });
  const autor = mundo.jogadores[oposto(torre.lado)];
  if (torre.tipo === 'torreRei') {
    autor.coroas = COROAS_DO_REI;
    return;
  }
  autor.coroas++;
  const rei = torresDe(torre.lado).find(t => t.tipo === 'torreRei');
  if (rei) rei.acordada = true;
}
export function recolherMortos(): void {
  const mortos = mundo.combatentes.filter(c => !vivo(c));
  if (!mortos.length) return;
  mundo.combatentes = mundo.combatentes.filter(vivo);
  for (const c of mortos) {
    if (c.ficha.classe === 'torre') derrubarTorre(c);
    else criarEfeito('poeira', c.x, c.y, c.ficha.raio * (eConstrucao(c) ? 2 : 1.4), { altura: c.ficha.voa ? 30 : 8 });
  }
  notificar();
}

// ----- Fim -----
// Só a torre do rei decide a partida. Os reis caindo no mesmo instante é o único empate.
function quemDerrubouORei(): Partida['vencedor'] {
  const azul = mundo.jogadores.azul.coroas >= COROAS_DO_REI,
    vermelho = mundo.jogadores.vermelho.coroas >= COROAS_DO_REI;
  if (azul && vermelho) return 'empate';
  if (azul) return 'azul';
  return vermelho ? 'vermelho' : null;
}

export function atualizarPartida(dt: number): void {
  const { partida } = mundo;
  const vencedor = quemDerrubouORei();
  if (vencedor) return terminar(vencedor);
  if (partida.fase === 'prorrogacao') {
    partida.tempo += dt; // sem limite: vai até um rei cair
    return;
  }
  const antes = partida.tempo;
  partida.tempo = Math.max(0, partida.tempo - dt);
  if (antes > TEMPO_ELIXIR_EM_DOBRO && partida.tempo <= TEMPO_ELIXIR_EM_DOBRO) avisar('Elixir em dobro!');
  if (partida.tempo > 0) return;
  Object.assign(partida, { fase: 'prorrogacao', tempo: 0 });
  avisar('Prorrogação!');
}
