import { beforeEach, describe, expect, it } from 'vitest';
import { mundo } from '../mundo.ts';
import { atualizar } from '../jogo.ts';
import { DT, montarArena, torre } from './ajudantes.ts';

describe('partida', () => {
  beforeEach(() => montarArena());

  it('derrubar uma torre de guarda vale uma coroa e acorda o rei', () => {
    torre('vermelho', 'torreGuarda').vida = 0;
    atualizar(DT);
    expect(mundo.jogadores.azul.coroas).toBe(1);
    expect(torre('vermelho', 'torreRei').acordada).toBe(true);
    expect(mundo.partida.fase).toBe('jogando');
  });

  it('derrubar o rei acaba a partida com três coroas', () => {
    torre('azul', 'torreRei').vida = 0;
    atualizar(DT);
    expect(mundo.partida).toMatchObject({ fase: 'fim', vencedor: 'vermelho' });
    expect(mundo.jogadores.vermelho.coroas).toBe(3);
  });

  it('derrubar as duas torres de guarda não acaba a partida', () => {
    torre('vermelho', 'torreGuarda', true).vida = 0;
    torre('vermelho', 'torreGuarda', false).vida = 0;
    atualizar(DT);
    expect(mundo.jogadores.azul.coroas).toBe(2);
    expect(mundo.partida).toMatchObject({ fase: 'jogando', vencedor: null });
  });

  it('no fim do tempo, mesmo com mais coroas, vai para a prorrogação', () => {
    torre('vermelho', 'torreGuarda').vida = 0;
    mundo.partida.tempo = DT;
    atualizar(DT);
    expect(mundo.partida).toMatchObject({ fase: 'prorrogacao', vencedor: null });
  });

  it('na prorrogação, só a torre do rei decide', () => {
    Object.assign(mundo.partida, { fase: 'prorrogacao', tempo: 0 });
    torre('azul', 'torreGuarda').vida = 0;
    atualizar(DT);
    expect(mundo.partida.fase).toBe('prorrogacao');
    torre('vermelho', 'torreRei').vida = 0;
    atualizar(DT);
    expect(mundo.partida).toMatchObject({ fase: 'fim', vencedor: 'azul' });
  });
});
