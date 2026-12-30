import { describe, expect, it } from 'vitest';
import { naPonte, noRio } from '../arena.ts';
import { abrirMenu, abrirSala, atualizar, comecarPartida } from '../jogo.ts';
import { mundo } from '../mundo.ts';
import { ligarPiloto } from '../piloto.ts';
import { DT } from './ajudantes.ts';

const TIMEOUT = 30_000;
const LIMITE = 600;

describe('partida da sala com oito bots de cada lado', () => {
  it(
    'termina com um rei derrubado, sem ninguém na água',
    () => {
      abrirMenu();
      abrirSala();
      comecarPartida(1);
      ligarPiloto('azul', 'normal');
      for (let t = 0; mundo.partida.fase !== 'fim' && t < LIMITE; t += DT) {
        atualizar(DT);
        const molhado = mundo.combatentes.find(c => !c.ficha.voa && c.ficha.velocidade && noRio(c.y) && !naPonte(c.x, -0.01));
        if (molhado) throw new Error(`${t.toFixed(1)} s: ${molhado.tipo} na água`);
      }
      expect(mundo.partida.fase).toBe('fim');
      expect(mundo.ruinas.some(r => r.tipo === 'torreRei')).toBe(true);
    },
    TIMEOUT,
  );
});
