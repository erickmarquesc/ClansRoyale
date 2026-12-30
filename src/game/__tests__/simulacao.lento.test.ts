import { describe, expect, it } from 'vitest';
import { dentroDaArena, naPonte, noRio } from '../arena.ts';
import { ELIXIR_MAX } from '../config.ts';
import { atualizar, comecarPartida } from '../jogo.ts';
import { mundo } from '../mundo.ts';
import { ligarPiloto } from '../piloto.ts';
import { DT } from './ajudantes.ts';

// ===================== Simulação headless =====================
// Partidas inteiras de computador contra computador, conferindo as invariantes a cada quadro.
// A falha diz a semente e o segundo, para repetir.
const SEMENTES = [1, 7, 42, 2026];
const TIMEOUT = 30_000; // partidas inteiras: mais que o padrão do Vitest
const LIMITE = 600; // a prorrogação não tem limite, mas tem que acabar bem antes disto

function violacao(): string | null {
  for (const c of mundo.combatentes) {
    if (!Number.isFinite(c.x + c.y + c.vida)) return `${c.tipo} com número inválido`;
    if (!dentroDaArena(c)) return `${c.tipo} fora da arena`;
    if (!c.ficha.voa && c.ficha.velocidade && noRio(c.y) && !naPonte(c.x, -0.01)) return `${c.tipo} na água em (${c.x}, ${c.y})`;
  }
  for (const [lado, j] of Object.entries(mundo.jogadores)) {
    if (j.elixir < 0 || j.elixir > ELIXIR_MAX) return `elixir do ${lado} = ${j.elixir}`;
    if (new Set([...j.mao, ...j.fila]).size !== 8) return `baralho do ${lado} com carta repetida ou faltando`;
  }
  return null;
}
function jogarPartida(semente: number) {
  comecarPartida(semente);
  ligarPiloto('azul', 'normal');
  let t = 0,
    maiorTropa = 0;
  // ninguém pode ficar parado longe do alvo
  const parados = new Map<number, { x: number; y: number; desde: number }>();
  for (; mundo.partida.fase !== 'fim' && t < LIMITE; t += DT) {
    atualizar(DT);
    maiorTropa = Math.max(maiorTropa, mundo.combatentes.length - 6);
    const erro = violacao();
    if (erro) throw new Error(`semente ${semente}, ${t.toFixed(2)} s: ${erro}`);
    for (const c of mundo.combatentes) {
      if (!c.andando) {
        parados.delete(c.id);
        continue;
      }
      const p = parados.get(c.id);
      if (!p || Math.hypot(p.x - c.x, p.y - c.y) > 8) parados.set(c.id, { x: c.x, y: c.y, desde: t });
      else if (t - p.desde > 6)
        throw new Error(`semente ${semente}, ${t.toFixed(2)} s: ${c.tipo} ${c.lado} preso em (${c.x.toFixed(0)}, ${c.y.toFixed(0)})`);
    }
  }
  const { azul, vermelho } = mundo.jogadores;
  return { t: Math.round(t), vencedor: mundo.partida.vencedor, coroas: `${azul.coroas}x${vermelho.coroas}`, maiorTropa };
}

describe('partidas de computador contra computador', () => {
  it.each(SEMENTES)(
    'semente %i: termina, com tropas em campo',
    semente => {
      const r = jogarPartida(semente);
      expect(mundo.partida.fase).toBe('fim');
      expect(r.maiorTropa).toBeGreaterThan(3);
    },
    TIMEOUT,
  );

  it(
    'a mesma semente repete a mesma partida',
    () => {
      expect(jogarPartida(99)).toEqual(jogarPartida(99));
    },
    TIMEOUT,
  );
});
