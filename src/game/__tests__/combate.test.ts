import { beforeEach, describe, expect, it } from 'vitest';
import { feiticoDe } from '../cartas.ts';
import { ferir } from '../combate.ts';
import { escolherAlvo } from '../combatentes.ts';
import { FATOR_FEITICO_NA_TORRE, TEMPO_PARA_RACHAR } from '../config.ts';
import { lancarFeitico } from '../feiticos.ts';
import { mundo } from '../mundo.ts';
import { colocar, montarArena, rodarAte, torre } from './ajudantes.ts';

describe('alvos', () => {
  beforeEach(() => montarArena());

  it('a tropa prefere o inimigo à vista à torre', () => {
    const c = colocar('cavaleiro', 'azul', { x: 70, y: 280 });
    const inimigo = colocar('cavaleiro', 'vermelho', { x: 70, y: 240 });
    expect(escolherAlvo(c)).toBe(inimigo);
  });

  it('o gigante ignora tropas e vai para a torre', () => {
    const c = colocar('gigante', 'azul', { x: 70, y: 280 });
    colocar('cavaleiro', 'vermelho', { x: 70, y: 250 });
    expect(escolherAlvo(c)).toBe(torre('vermelho', 'torreGuarda'));
  });

  it('o canhão atrai quem só ataca construções', () => {
    const c = colocar('touro', 'azul', { x: 100, y: 280 });
    const canhao = colocar('canhao', 'vermelho', { x: 150, y: 250 });
    expect(escolherAlvo(c)).toBe(canhao);
  });

  it('quem não acerta o ar ignora o dragão', () => {
    const c = colocar('cavaleiro', 'azul', { x: 70, y: 400 });
    const dragao = colocar('dragao', 'vermelho', { x: 70, y: 390 });
    expect(escolherAlvo(c)).not.toBe(dragao);
    expect(escolherAlvo(colocar('arqueira', 'azul', { x: 80, y: 400 }))).toBe(dragao);
  });

  it('a torre do rei só atira depois de provocada', () => {
    const rei = torre('vermelho', 'torreRei');
    colocar('gigante', 'azul', { x: rei.x, y: rei.y + 90 });
    expect(rei.acordada).toBe(false);
    expect(rodarAte(() => rei.acordada, 5)).toBe(true); // a pancada acorda
    expect(rodarAte(() => mundo.projeteis.some(p => p.tipo === 'bala'), 2)).toBe(true);
  });
});

describe('dano', () => {
  beforeEach(() => montarArena());

  it('a bomba do bombardeiro pega o grupo inteiro', () => {
    montarArena({ torres: false });
    colocar('bombardeiro', 'azul', { x: 180, y: 450 });
    for (const dx of [-8, 0, 8]) colocar('esqueleto', 'vermelho', { x: 180 + dx, y: 400 });
    expect(rodarAte(() => !mundo.combatentes.some(c => c.lado === 'vermelho'), 2)).toBe(true);
  });

  it('o feitiço faz pouco estrago na torre', () => {
    const alvo = torre('vermelho', 'torreGuarda');
    lancarFeitico('bolaDeFogo', 'azul', alvo);
    rodarAte(() => !mundo.feiticos.length, 3);
    expect(alvo.ficha.vida - alvo.vida).toBeCloseTo(feiticoDe('bolaDeFogo').dano * FATOR_FEITICO_NA_TORRE);
  });

  it('na prorrogação as torres ficam mais frágeis, as tropas não', () => {
    const alvo = torre('vermelho', 'torreRei'),
      tropa = colocar('gigante', 'vermelho', { x: 180, y: 200 });
    Object.assign(mundo.partida, { fase: 'prorrogacao', tempo: TEMPO_PARA_RACHAR });
    ferir(alvo, 100);
    ferir(tropa, 100);
    expect(alvo.ficha.vida - alvo.vida).toBe(200);
    expect(tropa.ficha.vida - tropa.vida).toBe(100);
  });

  it('o feitiço não machuca quem é do mesmo lado', () => {
    const amigo = colocar('cavaleiro', 'azul', { x: 180, y: 400 });
    lancarFeitico('bolaDeFogo', 'azul', amigo);
    const { x, y } = amigo;
    rodarAte(() => !mundo.feiticos.length, 3);
    expect(amigo.vida).toBe(amigo.ficha.vida);
    expect({ x, y }).toEqual({ x: 180, y: 400 });
  });

  it('o canhão se desmancha sozinho com o tempo', () => {
    const canhao = colocar('canhao', 'azul', { x: 180, y: 420 });
    expect(rodarAte(() => !mundo.combatentes.includes(canhao), canhao.ficha.duracao! + 1)).toBe(true);
  });
});
