import type { Dificuldade, Lado, Ponto, TipoTorre } from './tipos.ts';

// ===================== Arena =====================
// Vista de cima: x para a direita, y para baixo. O azul (jogador) fica embaixo.
export const LADRILHO = 20;
export const ARENA = { w: 18 * LADRILHO, h: 32 * LADRILHO };
export const RIO = { y: ARENA.h / 2, meia: LADRILHO }; // faixa de água: y ± meia
export const PONTES = [3.5 * LADRILHO, ARENA.w - 3.5 * LADRILHO]; // x do meio de cada ponte
export const MEIA_PONTE = 24;
// Depois de derrubar uma torre de guarda, dá para colocar tropas no campo inimigo até aqui (na visão do azul)
export const LIMITE_DA_INVASAO = 10.5 * LADRILHO;

// Torres na visão do azul; as do vermelho são o reflexo (ver espelhar em arena.ts)
export const TORRES: (Ponto & { tipo: TipoTorre })[] = [
  { tipo: 'torreRei', x: ARENA.w / 2, y: 29 * LADRILHO },
  { tipo: 'torreGuarda', x: PONTES[0], y: 25.5 * LADRILHO },
  { tipo: 'torreGuarda', x: PONTES[1], y: 25.5 * LADRILHO },
];
export const COROAS_DO_REI = 3; // derrubar o rei vale a partida

// ===================== Partida =====================
export const TEMPO_PARTIDA = 180;
export const TEMPO_ELIXIR_EM_DOBRO = 60; // último minuto
// Na prorrogação as torres racham: a cada tantos segundos, o dano nelas aumenta em 100%.
// Só a torre do rei decide a partida; sem isto, dois lados iguais lutariam por 15 minutos.
export const TEMPO_PARA_RACHAR = 30;

// ===================== Elixir e baralho =====================
export const ELIXIR_MAX = 10;
export const ELIXIR_INICIAL = 5;
export const TEMPO_POR_ELIXIR = 2.8;
export const CARTAS_NO_BARALHO = 8;
export const CARTAS_NA_MAO = 4;

// ===================== Combate =====================
export const TEMPO_SURGIR = 1; // relógio em cima da tropa recém-colocada
export const VISAO = 5.5 * LADRILHO; // distância em que uma tropa nota um inimigo
export const FATOR_FEITICO_NA_TORRE = 0.35; // feitiço faz pouco estrago em torre
export const VELOCIDADE_PROJETIL = 260;

// ===================== Sala e personagens =====================
export const VAGAS_NA_SALA = 8; // membros, além do rei (o dono)
// Sala fixa do jogo, com um bot de rei: dá para jogar sem ser o dono
export const SALA_PRIME = { codigo: 'PRIME', nome: 'Royale Prime', dono: 'Rei Prime' };
export const TAMANHO_DO_NOME = 14;
// A espera para renascer cresce: no começo a luta não para, no fim perder a briga custa a torre
export const RENASCER = { inicio: 8, fim: 18, porSegundoDeProrrogacao: 0.25 };
export const NOMES_DE_BOTS = [
  'Bento',
  'Cacau',
  'Duda',
  'Faísca',
  'Gaia',
  'Horácio',
  'Iara',
  'Juca',
  'Kiko',
  'Lola',
  'Moa',
  'Nina',
  'Otto',
  'Pipa',
  'Quim',
  'Rita',
];

// ===================== Computador =====================
// pensa: intervalo entre decisões (s); guarda: elixir com que ele ataca; erro: chance de jogar qualquer coisa
export const DIFICULDADES: Record<Dificuldade, { nome: string; pensa: [number, number]; guarda: number; erro: number }> = {
  facil: { nome: 'Fácil', pensa: [3.5, 6], guarda: 9.5, erro: 0.6 },
  normal: { nome: 'Normal', pensa: [2, 3.5], guarda: 8.5, erro: 0.25 },
  dificil: { nome: 'Difícil', pensa: [0.4, 0.8], guarda: 9, erro: 0 },
};

export const NOMES_DOS_LADOS: Record<Lado, string> = { azul: 'Você', vermelho: 'Rei Rubro' };
