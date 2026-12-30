import { beforeEach, describe, expect, it } from 'vitest';
import { atualizarElixir } from '../baralho.ts';
import { TODAS_AS_CARTAS } from '../cartas.ts';
import { ELIXIR_MAX, TEMPO_ELIXIR_EM_DOBRO, TEMPO_POR_ELIXIR } from '../config.ts';
import { formacao, jogarCarta } from '../jogadas.ts';
import { clicar, comecarPartida } from '../jogo.ts';
import { mundo } from '../mundo.ts';
import type { IdCarta } from '../tipos.ts';
import { alternarNoBaralho, selecionarCarta } from '../ui.ts';
import { darMao, montarArena, rodarAte, torre } from './ajudantes.ts';

const MAO: IdCarta[] = ['cavaleiro', 'esqueletos', 'bolaDeFogo', 'canhao'];
const NO_MEU_CAMPO = { x: 180, y: 420 };
const NO_CAMPO_DELE = { x: 70, y: 250 };

describe('jogar uma carta', () => {
  beforeEach(() => {
    montarArena();
    darMao('azul', MAO);
  });

  it('cobra o elixir e gira a mão', () => {
    expect(jogarCarta('azul', 0, NO_MEU_CAMPO)).toBeNull();
    expect(mundo.jogadores.azul.elixir).toBe(7);
    expect(mundo.jogadores.azul.mao).toEqual(['cavaleiro', 'esqueletos', 'bolaDeFogo', 'canhao']); // a próxima da fila também era um cavaleiro
    expect(mundo.jogadores.azul.fila).toEqual(['mago', 'ogro', 'touro', 'cavaleiro']);
  });

  it('coloca o grupo inteiro', () => {
    jogarCarta('azul', 1, NO_MEU_CAMPO);
    expect(mundo.combatentes.filter(c => c.tipo === 'esqueleto')).toHaveLength(10);
  });

  it('sem elixir, não sai nem cobra', () => {
    darMao('azul', MAO, 2);
    expect(jogarCarta('azul', 0, NO_MEU_CAMPO)).toBe('Falta elixir');
    expect(mundo.jogadores.azul.elixir).toBe(2);
  });

  it('tropa só no próprio campo; feitiço em qualquer lugar', () => {
    expect(jogarCarta('azul', 0, NO_CAMPO_DELE)).toBe('Coloque no seu campo');
    expect(jogarCarta('azul', 2, NO_CAMPO_DELE)).toBeNull();
  });

  it('derrubar uma torre de guarda abre o campo daquele lado', () => {
    torre('vermelho', 'torreGuarda').vida = 0;
    rodarAte(() => mundo.ruinas.length > 0, 1);
    expect(jogarCarta('azul', 0, { x: 290, y: 250 })).toBe('Coloque no seu campo');
    expect(jogarCarta('azul', 0, NO_CAMPO_DELE)).toBeNull();
  });

  it('não coloca em cima de uma torre', () => {
    expect(jogarCarta('azul', 0, torre('azul', 'torreGuarda'))).toBe('Lugar ocupado');
  });

  it('o toque na arena joga a carta escolhida', () => {
    selecionarCarta(3);
    clicar(NO_MEU_CAMPO);
    expect(mundo.combatentes.some(c => c.tipo === 'canhao')).toBe(true);
    expect(mundo.ui.selecionada).toBeNull();
  });
});

describe('elixir e baralho', () => {
  beforeEach(() => montarArena());

  it('o elixir dobra no último minuto e para no máximo', () => {
    const { azul } = mundo.jogadores;
    azul.elixir = 0;
    atualizarElixir(TEMPO_POR_ELIXIR);
    expect(azul.elixir).toBeCloseTo(1);
    mundo.partida.tempo = TEMPO_ELIXIR_EM_DOBRO;
    atualizarElixir(TEMPO_POR_ELIXIR);
    expect(azul.elixir).toBeCloseTo(3);
    atualizarElixir(100);
    expect(azul.elixir).toBe(ELIXIR_MAX);
  });

  it('a partida não começa com o baralho incompleto', () => {
    const [tirada] = mundo.ui.baralho;
    alternarNoBaralho(tirada);
    expect(comecarPartida(1)).toBe(false);
    alternarNoBaralho(tirada);
    expect(comecarPartida(1)).toBe(true);
  });

  it('não cabe uma nona carta no baralho', () => {
    alternarNoBaralho(TODAS_AS_CARTAS.find(id => !mundo.ui.baralho.includes(id))!);
    expect(mundo.ui.baralho).toHaveLength(8);
  });

  it('a formação tem um lugar diferente para cada tropa', () => {
    const lugares = formacao(10, 5.5);
    expect(new Set(lugares.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)).size).toBe(10);
  });
});
