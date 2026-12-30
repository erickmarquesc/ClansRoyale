import { CARTAS_NO_BARALHO, LADRILHO } from './config.ts';
import type { Carta, Ficha, IdCarta, IdFeitico, CartaDeFeitico, TipoCombatente, TipoTropa } from './tipos.ts';

// ===================== Fichas =====================
// Os números de tudo que luta. Distâncias em ladrilhos (× LADRILHO).
const L = LADRILHO;
const LENTO = 1 * L,
  MEDIO = 1.4 * L,
  RAPIDO = 2.1 * L;
const CORPO_A_CORPO = 0.5 * L;

export const FICHAS: Record<TipoCombatente, Ficha> = {
  cavaleiro: { classe: 'tropa', vida: 1450, dano: 165, intervalo: 1.2, alcance: CORPO_A_CORPO, raio: 9, velocidade: MEDIO, massa: 6 },
  arqueira: {
    classe: 'tropa',
    vida: 260,
    dano: 90,
    intervalo: 1.1,
    alcance: 5 * L,
    raio: 7,
    velocidade: MEDIO,
    massa: 3,
    acertaAr: true,
    projetil: 'flecha',
  },
  gigante: {
    classe: 'tropa',
    vida: 3400,
    dano: 215,
    intervalo: 1.5,
    alcance: CORPO_A_CORPO,
    raio: 14,
    velocidade: LENTO,
    massa: 18,
    soConstrucoes: true,
  },
  esqueleto: { classe: 'tropa', vida: 70, dano: 70, intervalo: 1, alcance: CORPO_A_CORPO, raio: 5.5, velocidade: RAPIDO, massa: 1 },
  bombardeiro: {
    classe: 'tropa',
    vida: 310,
    dano: 185,
    intervalo: 1.8,
    alcance: 4.5 * L,
    raio: 7,
    velocidade: MEDIO,
    massa: 3,
    area: 1.5 * L,
    projetil: 'bomba',
  },
  ogro: { classe: 'tropa', vida: 1150, dano: 610, intervalo: 1.7, alcance: CORPO_A_CORPO, raio: 10, velocidade: RAPIDO, massa: 6 },
  dragao: {
    classe: 'tropa',
    vida: 1050,
    dano: 140,
    intervalo: 1.5,
    alcance: 3.5 * L,
    raio: 11,
    velocidade: RAPIDO,
    massa: 5,
    voa: true,
    acertaAr: true,
    area: 1.2 * L,
    projetil: 'bafo',
  },
  mago: {
    classe: 'tropa',
    vida: 640,
    dano: 240,
    intervalo: 1.4,
    alcance: 5.5 * L,
    raio: 8,
    velocidade: MEDIO,
    massa: 4,
    acertaAr: true,
    area: 1.5 * L,
    projetil: 'magia',
  },
  touro: {
    classe: 'tropa',
    vida: 1450,
    dano: 270,
    intervalo: 1.6,
    alcance: CORPO_A_CORPO,
    raio: 11,
    velocidade: 2.6 * L,
    massa: 8,
    soConstrucoes: true,
  },
  canhao: {
    classe: 'construcao',
    vida: 800,
    dano: 175,
    intervalo: 0.95,
    alcance: 5 * L,
    raio: 13,
    velocidade: 0,
    massa: Infinity,
    projetil: 'bala',
    duracao: 30,
  },
  torreGuarda: {
    classe: 'torre',
    vida: 2600,
    dano: 95,
    intervalo: 0.8,
    alcance: 6.5 * L,
    raio: 24,
    velocidade: 0,
    massa: Infinity,
    acertaAr: true,
    projetil: 'flecha',
  },
  torreRei: {
    classe: 'torre',
    vida: 4300,
    dano: 105,
    intervalo: 1,
    alcance: 6 * L,
    raio: 32,
    velocidade: 0,
    massa: Infinity,
    acertaAr: true,
    projetil: 'bala',
  },
};

// ===================== Personagens =====================
// As mesmas tropas, com números de quem luta sozinho e volta depois de morrer. Fazem pouco
// estrago nas torres: são oito de cada lado, e a torre não pode cair em segundos.
const HEROI = { fatorNaTorre: 0.7, soConstrucoes: false };
export const PERSONAGENS: Record<TipoTropa, { nome: string; descricao: string; ficha: Ficha }> = {
  cavaleiro: { nome: 'Cavaleiro', descricao: 'Aguenta muito e bate bem de perto.', ficha: { ...FICHAS.cavaleiro, ...HEROI, vida: 2300 } },
  arqueira: { nome: 'Arqueira', descricao: 'Atira de longe, até em quem voa.', ficha: { ...FICHAS.arqueira, ...HEROI, vida: 1250, dano: 120 } },
  gigante: { nome: 'Gigante', descricao: 'O mais resistente, e o mais lento.', ficha: { ...FICHAS.gigante, ...HEROI, vida: 3400 } },
  esqueleto: {
    nome: 'Esqueleto',
    descricao: 'O mais rápido, com golpes seguidos.',
    ficha: { ...FICHAS.esqueleto, ...HEROI, vida: 1300, dano: 110, intervalo: 0.6, raio: 7, massa: 3, velocidade: 2.5 * L },
  },
  bombardeiro: { nome: 'Bombardeiro', descricao: 'Bombas em área, só no chão.', ficha: { ...FICHAS.bombardeiro, ...HEROI, vida: 1300 } },
  ogro: { nome: 'Ogro', descricao: 'A pancada mais forte de todas.', ficha: { ...FICHAS.ogro, ...HEROI, vida: 1800, dano: 370 } },
  dragao: { nome: 'Dragão', descricao: 'Voa por cima do rio e cospe fogo.', ficha: { ...FICHAS.dragao, ...HEROI, vida: 1300 } },
  mago: { nome: 'Mago', descricao: 'Magia em área, no chão e no ar.', ficha: { ...FICHAS.mago, ...HEROI, vida: 1250, dano: 180 } },
  touro: { nome: 'Touro', descricao: 'Corre muito e chega primeiro.', ficha: { ...FICHAS.touro, ...HEROI, vida: 2000, dano: 230 } },
};
export const TODOS_OS_PERSONAGENS = Object.keys(PERSONAGENS) as TipoTropa[];

// ===================== Cartas =====================
export const CARTAS: Record<IdCarta, Carta> = {
  cavaleiro: { tipo: 'tropa', nome: 'Cavaleiro', custo: 3, combatente: 'cavaleiro', quantidade: 1, descricao: 'Resistente e barato. Bom em tudo.' },
  arqueiras: {
    tipo: 'tropa',
    nome: 'Arqueiras',
    custo: 3,
    combatente: 'arqueira',
    quantidade: 2,
    descricao: 'Dupla que acerta de longe, até quem voa.',
  },
  gigante: { tipo: 'tropa', nome: 'Gigante', custo: 5, combatente: 'gigante', quantidade: 1, descricao: 'Muita vida. Só quer saber das torres.' },
  esqueletos: {
    tipo: 'tropa',
    nome: 'Esqueletos',
    custo: 3,
    combatente: 'esqueleto',
    quantidade: 10,
    descricao: 'Dez de uma vez. Frágeis, mas cercam o alvo.',
  },
  bombardeiro: {
    tipo: 'tropa',
    nome: 'Bombardeiro',
    custo: 3,
    combatente: 'bombardeiro',
    quantidade: 1,
    descricao: 'Bombas em área contra quem anda no chão.',
  },
  ogro: { tipo: 'tropa', nome: 'Ogro', custo: 4, combatente: 'ogro', quantidade: 1, descricao: 'Uma pancada enorme de cada vez.' },
  dragao: { tipo: 'tropa', nome: 'Dragão', custo: 4, combatente: 'dragao', quantidade: 1, descricao: 'Voa por cima do rio e cospe fogo em área.' },
  mago: { tipo: 'tropa', nome: 'Mago', custo: 5, combatente: 'mago', quantidade: 1, descricao: 'Magia em área, no chão e no ar.' },
  touro: { tipo: 'tropa', nome: 'Touro', custo: 4, combatente: 'touro', quantidade: 1, descricao: 'Dispara direto para a torre mais próxima.' },
  canhao: { tipo: 'construcao', nome: 'Canhão', custo: 3, combatente: 'canhao', quantidade: 1, descricao: 'Defesa de chão. Dura 30 segundos.' },
  bolaDeFogo: {
    tipo: 'feitico',
    nome: 'Bola de Fogo',
    custo: 4,
    dano: 570,
    raio: 2.5 * L,
    velocidade: 380,
    empurrao: 18,
    descricao: 'Explode e empurra. Cai em qualquer lugar.',
  },
  chuvaDeFlechas: {
    tipo: 'feitico',
    nome: 'Flechas',
    custo: 3,
    dano: 260,
    raio: 3.8 * L,
    velocidade: 480,
    empurrao: 0,
    descricao: 'Cobre uma área grande. Acaba com os fracos.',
  },
};
export const TODAS_AS_CARTAS = Object.keys(CARTAS) as IdCarta[];
export const BARALHO_INICIAL: IdCarta[] = ['cavaleiro', 'arqueiras', 'gigante', 'esqueletos', 'dragao', 'mago', 'bolaDeFogo', 'canhao'];

export function feiticoDe(id: IdFeitico): CartaDeFeitico {
  return CARTAS[id] as CartaDeFeitico;
}
export function eFeitico(id: IdCarta): id is IdFeitico {
  return CARTAS[id].tipo === 'feitico';
}
export function baralhoValido(baralho: IdCarta[]): boolean {
  return baralho.length === CARTAS_NO_BARALHO && new Set(baralho).size === CARTAS_NO_BARALHO;
}
export function custoMedio(baralho: IdCarta[]): number {
  return baralho.length ? baralho.reduce((soma, id) => soma + CARTAS[id].custo, 0) / baralho.length : 0;
}
