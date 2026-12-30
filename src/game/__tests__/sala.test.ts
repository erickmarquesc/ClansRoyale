import { beforeEach, describe, expect, it } from 'vitest';
import { RENASCER, SALA_PRIME, VAGAS_NA_SALA } from '../config.ts';
import { seuHeroi, tempoParaRenascer } from '../herois.ts';
import { abrirMenu, abrirSala, clicar, comecarPartida, abrirSalaDaLista, fecharSala, teclaPressionada } from '../jogo.ts';
import { mundo } from '../mundo.ts';
import { donoDoPersonagem, entrarComoMembro, entrarNaSala, escolherPersonagem, jogarComo, sairDaSala } from '../sala.ts';
import type { Lado, TipoTropa } from '../tipos.ts';
import { selecionarCarta } from '../ui.ts';
import { rodarAte } from './ajudantes.ts';

function membro(nome: string, personagem?: TipoTropa): number {
  expect(entrarNaSala(nome)).toBeNull();
  const { id } = mundo.sala!.membros.at(-1)!;
  if (personagem) expect(escolherPersonagem(id, personagem)).toBeNull();
  return id;
}
const personagensDo = (lado: Lado) => mundo.herois.filter(h => h.lado === lado).map(h => h.personagem);

beforeEach(() => {
  mundo.salas = [];
  abrirMenu();
  abrirSala();
});

describe('lista de salas', () => {
  it('a sala criada continua na lista ao voltar, com os membros', () => {
    membro('Ana', 'mago');
    const { codigo } = mundo.sala!;
    abrirMenu();
    expect(mundo.partida.fase).toBe('menu');
    expect(mundo.salas).toHaveLength(1);
    abrirSalaDaLista(codigo);
    expect(mundo.partida.fase).toBe('sala');
    expect(mundo.sala!.membros[0].nome).toBe('Ana');
  });

  it('fechar a sala tira só ela da lista', () => {
    const { codigo } = mundo.sala!;
    abrirMenu();
    abrirSala();
    fecharSala();
    expect(mundo.salas.map(s => s.codigo)).toEqual([codigo]);
  });
});

describe('sala', () => {
  it('cabem oito membros além do rei', () => {
    for (let i = 0; i < VAGAS_NA_SALA; i++) membro(`M${i}`);
    expect(entrarNaSala('Nono')).toBe('A sala está cheia');
  });

  it('dois membros não escolhem o mesmo personagem', () => {
    membro('Ana', 'mago');
    const bia = membro('Bia');
    expect(escolherPersonagem(bia, 'mago')).toBe('Ana já escolheu');
    expect(mundo.sala!.membros[1].personagem).toBeNull();
  });

  it('trocar de personagem ou sair libera o antigo', () => {
    const ana = membro('Ana', 'mago');
    escolherPersonagem(ana, 'ogro');
    expect(donoDoPersonagem('mago')).toBeUndefined();
    sairDaSala(ana);
    expect(donoDoPersonagem('ogro')).toBeUndefined();
  });

  it('não entra com nome vazio nem repetido', () => {
    membro('Ana');
    expect(entrarNaSala('  ')).toBe('Escreva um nome');
    expect(entrarNaSala('ana')).toBe('Já tem alguém com esse nome');
  });
});

describe('sala de outra pessoa', () => {
  beforeEach(() => {
    abrirMenu();
    mundo.salas = [{ ...SALA_PRIME, membros: [], voce: null, proximoId: 1 }];
    abrirSalaDaLista(SALA_PRIME.codigo);
  });

  it('você entra como membro e não vira o rei nem fecha a sala', () => {
    expect(entrarComoMembro('Ana')).toBeNull();
    const { id } = mundo.sala!.membros[0];
    jogarComo('rei');
    expect(mundo.sala!.voce).toBe(id);
    fecharSala();
    expect(mundo.salas).toHaveLength(1);
  });

  it('na partida, um bot joga as cartas do rei e você controla o personagem', () => {
    entrarComoMembro('Ana');
    escolherPersonagem(mundo.sala!.membros[0].id, 'mago');
    comecarPartida(1);
    expect(mundo.pilotos.azul).toBeDefined();
    expect(seuHeroi()).toMatchObject({ nome: 'Ana', personagem: 'mago' });
  });

  it('ao sair, o personagem fica livre e dá para entrar de novo', () => {
    entrarComoMembro('Ana');
    const { id } = mundo.sala!.membros[0];
    escolherPersonagem(id, 'mago');
    sairDaSala(id);
    expect(mundo.sala!.voce).toBeNull();
    expect(donoDoPersonagem('mago')).toBeUndefined();
    expect(entrarComoMembro('Ana')).toBeNull();
  });
});

describe('partida da sala', () => {
  it('bots completam as vagas, sem repetir personagem no time', () => {
    membro('Ana', 'mago');
    membro('Bia'); // não escolheu: recebe um livre
    comecarPartida(1);
    for (const lado of ['azul', 'vermelho'] as const) {
      expect(personagensDo(lado)).toHaveLength(VAGAS_NA_SALA);
      expect(new Set(personagensDo(lado)).size).toBe(VAGAS_NA_SALA);
    }
    expect(mundo.herois.find(h => h.nome === 'Ana')!.personagem).toBe('mago');
  });

  it('o rei joga as cartas; um membro, não', () => {
    comecarPartida(1);
    selecionarCarta(0);
    expect(mundo.ui.selecionada).toBe(0);
    expect(mundo.pilotos.azul).toBeUndefined();
    jogarComo(membro('Ana', 'mago'));
    comecarPartida(1);
    selecionarCarta(0);
    expect(mundo.ui.selecionada).toBeNull();
    expect(mundo.pilotos.azul).toBeDefined();
  });
});

describe('seu personagem', () => {
  // Só o seu personagem e as torres, para nada atrapalhar
  function comecarSozinho(personagem: TipoTropa) {
    jogarComo(membro('Ana', personagem));
    comecarPartida(1);
    const heroi = seuHeroi()!;
    mundo.pilotos = {};
    mundo.herois = [heroi];
    mundo.combatentes = mundo.combatentes.filter(c => c.ficha.classe === 'torre' || c === heroi.combatente);
    rodarAte(() => heroi.combatente!.surgindo <= 0, 2);
    return { heroi, c: heroi.combatente! };
  }

  it('sem ordem, fica parado', () => {
    const { c } = comecarSozinho('mago');
    const { x, y } = c;
    rodarAte(() => false, 1);
    expect(c.x).toBeCloseTo(x);
    expect(c.y).toBeCloseTo(y);
  });

  it('anda pelas teclas', () => {
    const { c } = comecarSozinho('cavaleiro');
    const { y } = c;
    teclaPressionada('w');
    expect(rodarAte(() => c.y < y - 30, 3)).toBe(true);
  });

  it('o toque no chão leva até lá, pela ponte', () => {
    const { c } = comecarSozinho('cavaleiro');
    clicar({ x: 180, y: 270 });
    expect(rodarAte(() => Math.hypot(c.x - 180, c.y - 270) < 5, 25)).toBe(true);
  });

  it('o toque no inimigo persegue e ataca', () => {
    comecarSozinho('gigante');
    const alvo = mundo.combatentes.find(o => o.lado === 'vermelho' && o.tipo === 'torreGuarda')!;
    clicar(alvo);
    expect(rodarAte(() => alvo.vida < alvo.ficha.vida, 40)).toBe(true);
  });

  it('a espera para renascer cresce com a partida', () => {
    comecarSozinho('mago');
    const noComeco = tempoParaRenascer();
    mundo.partida.tempo = 10;
    const noFim = tempoParaRenascer();
    Object.assign(mundo.partida, { fase: 'prorrogacao', tempo: 60 });
    expect(noFim).toBeGreaterThan(noComeco);
    expect(tempoParaRenascer()).toBeGreaterThan(noFim);
  });

  it('morre e volta depois da espera', () => {
    const { heroi, c } = comecarSozinho('mago');
    c.vida = 0;
    rodarAte(() => heroi.combatente === null, 1);
    expect(rodarAte(() => heroi.combatente !== null, RENASCER.inicio - 0.5)).toBe(false);
    expect(rodarAte(() => heroi.combatente !== null, 1)).toBe(true);
  });
});
