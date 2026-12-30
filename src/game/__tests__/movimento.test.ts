import { beforeEach, describe, expect, it } from 'vitest';
import { naPonte, noRio } from '../arena.ts';
import { mundo } from '../mundo.ts';
import { colocar, montarArena, rodarAte, torre } from './ajudantes.ts';

describe('movimento', () => {
  beforeEach(() => montarArena());

  it('quem anda no chão só atravessa o rio pela ponte', () => {
    const c = colocar('gigante', 'azul', { x: 180, y: 420 });
    let naAgua = false;
    const chegou = rodarAte(() => {
      if (noRio(c.y) && !naPonte(c.x)) naAgua = true;
      return c.y < 290;
    }, 20);
    expect(chegou).toBe(true);
    expect(naAgua).toBe(false);
  });

  it('quem voa atravessa o rio em linha reta', () => {
    const c = colocar('dragao', 'azul', { x: 180, y: 400 });
    expect(rodarAte(() => noRio(c.y) && !naPonte(c.x), 10)).toBe(true);
  });

  it('contorna a própria torre em vez de ficar preso atrás dela', () => {
    const c = colocar('gigante', 'azul', { x: 70, y: 580 });
    expect(rodarAte(() => c.y < torre('azul', 'torreGuarda').y - 40, 15)).toBe(true);
  });

  it('tropas no mesmo ponto se separam', () => {
    montarArena({ torres: false });
    const a = colocar('cavaleiro', 'azul', { x: 180, y: 450 }),
      b = colocar('cavaleiro', 'azul', { x: 180, y: 450 });
    expect(rodarAte(() => Math.hypot(a.x - b.x, a.y - b.y) > 16, 1)).toBe(true);
    expect(mundo.combatentes).toHaveLength(2);
  });
});
