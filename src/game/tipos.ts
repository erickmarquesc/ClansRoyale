// Tipos da engine. Só tipos: nenhum valor sai daqui, então qualquer módulo pode importar.

export type Lado = 'azul' | 'vermelho'; // azul: o jogador (embaixo); vermelho: o rival (em cima)
export type Dificuldade = 'facil' | 'normal' | 'dificil';

export interface Ponto {
  x: number;
  y: number;
}
export interface Retangulo extends Ponto {
  w: number;
  h: number;
}

export type TipoTropa = 'cavaleiro' | 'arqueira' | 'gigante' | 'esqueleto' | 'bombardeiro' | 'ogro' | 'dragao' | 'mago' | 'touro';
export type TipoTorre = 'torreGuarda' | 'torreRei';
export type TipoCombatente = TipoTropa | TipoTorre | 'canhao';
export type TipoProjetil = 'flecha' | 'bomba' | 'magia' | 'bafo' | 'bala';
export type Classe = 'tropa' | 'construcao' | 'torre';

// Tudo que luta (tropa, construção ou torre) tem uma ficha com os números dele
export interface Ficha {
  classe: Classe;
  vida: number;
  dano: number;
  intervalo: number; // segundos entre golpes
  alcance: number; // da borda de um à borda do outro
  raio: number;
  velocidade: number; // por segundo; 0: não anda
  massa: number; // quem pesa mais empurra quem pesa menos
  voa?: boolean;
  acertaAr?: boolean;
  fatorNaTorre?: number; // parte do dano que vale contra torres (sem ele, o dano inteiro)
  soConstrucoes?: boolean; // ignora tropas e vai direto às torres e construções
  area?: number; // raio do dano em área
  projetil?: TipoProjetil; // sem projétil, o golpe é corpo a corpo
  duracao?: number; // construções se desmancham depois deste tempo
}

export interface Combatente extends Ponto {
  id: number;
  tipo: TipoCombatente;
  lado: Lado;
  ficha: Ficha;
  vida: number;
  surgindo: number; // segundos até entrar em ação
  alvo: Combatente | null;
  recarga: number; // segundos até o próximo golpe
  golpe: number; // segundos desde o último golpe (animação)
  andando: boolean;
  direcao: number; // para onde olha: ângulo em volta da vertical, 0 = para baixo da arena (+y)
  heroi: string | null; // nome de quem é este personagem; null nas tropas das cartas
  acordada: boolean; // a torre do rei só atira depois de provocada
}

export interface Projetil extends Ponto {
  tipo: TipoProjetil;
  lado: Lado;
  origem: Ponto & { altura: number };
  alvo: Combatente;
  destino: Ponto; // acompanha o alvo enquanto ele vive
  dano: number;
  area: number;
  acertaAr: boolean;
  fatorNaTorre: number;
  tempo: number;
  duracao: number;
}

export interface Ruina extends Ponto {
  id: number;
  tipo: TipoTorre;
  lado: Lado;
}

export type IdTropaCarta = 'cavaleiro' | 'arqueiras' | 'gigante' | 'esqueletos' | 'bombardeiro' | 'ogro' | 'dragao' | 'mago' | 'touro' | 'canhao';
export type IdFeitico = 'bolaDeFogo' | 'chuvaDeFlechas';
export type IdCarta = IdTropaCarta | IdFeitico;

interface CartaBase {
  nome: string;
  custo: number;
  descricao: string;
}
export interface CartaDeTropa extends CartaBase {
  tipo: 'tropa' | 'construcao';
  combatente: TipoTropa | 'canhao';
  quantidade: number;
}
export interface CartaDeFeitico extends CartaBase {
  tipo: 'feitico';
  dano: number;
  raio: number;
  velocidade: number;
  empurrao: number;
}
export type Carta = CartaDeTropa | CartaDeFeitico;

export interface Feitico extends Ponto {
  id: IdFeitico;
  lado: Lado;
  origem: Ponto;
  tempo: number;
  duracao: number;
}

export type TipoEfeito = 'explosao' | 'fogo' | 'magia' | 'poeira' | 'impacto';
export interface Efeito extends Ponto {
  tipo: TipoEfeito;
  altura: number;
  raio: number;
  tempo: number;
  duracao: number;
}
export interface TextoFlutuante extends Ponto {
  msg: string;
  cor: string;
  vida: number;
}

export interface Jogador {
  elixir: number;
  mao: IdCarta[]; // as 4 cartas à mostra
  fila: IdCarta[]; // as próximas; a primeira é a "Próxima"
  coroas: number;
}

export type Fase = 'menu' | 'sala' | 'jogando' | 'prorrogacao' | 'fim';
export interface Partida {
  fase: Fase;
  tempo: number; // segundos que faltam; na prorrogação, segundos que já passaram dela
  vencedor: Lado | 'empate' | null;
}

// ===================== Sala e personagens =====================
export interface Membro {
  id: number;
  nome: string;
  personagem: TipoTropa | null; // null: ainda escolhendo
}
export interface Sala {
  codigo: string;
  nome: string;
  dono: string | null; // nome do rei; null: a sala é sua
  membros: Membro[];
  voce: 'rei' | number | null; // quem este navegador controla: o rei, o id de um membro ou null (ainda não entrou)
  proximoId: number;
}
// Um personagem na partida. Ao morrer, espera e volta.
export interface Heroi {
  nome: string;
  lado: Lado;
  personagem: TipoTropa;
  vaga: number; // de 0 a 7: o lugar onde nasce
  seu: boolean; // controlado por este navegador; os outros são bots
  renascer: number; // segundos até voltar
  combatente: Combatente | null; // null: esperando para voltar
}
export interface Comando {
  destino: Ponto | null; // andar até aqui
  alvo: Combatente | null; // perseguir e atacar
}

export interface PilotoAutomatico {
  dificuldade: Dificuldade;
  espera: number; // segundos até pensar de novo
}

export interface EstadoDaUI {
  selecionada: number | null; // posição da carta na mão
  baralho: IdCarta[]; // o que o jogador montou no menu
  dificuldade: Dificuldade;
  pausado: boolean;
  semElixir: number; // conta as tentativas sem elixir (faz a barra piscar)
}

export interface Mundo {
  semente: number;
  partida: Partida;
  jogadores: Record<Lado, Jogador>;
  pilotos: Partial<Record<Lado, PilotoAutomatico>>; // lados jogados pelo computador
  salas: Sala[]; // todas as criadas
  sala: Sala | null; // a que está aberta
  herois: Heroi[];
  comando: Comando; // ordem dada ao seu personagem pelo toque
  teclas: Record<string, boolean>;
  combatentes: Combatente[];
  ruinas: Ruina[];
  projeteis: Projetil[];
  feiticos: Feitico[];
  efeitos: Efeito[];
  textos: TextoFlutuante[];
  aviso: { msg: string; vida: number } | null; // faixa grande no meio da tela
  ponteiro: Ponto | null; // onde o dedo/mouse está na arena
  proximoId: number;
  relogioUI: number;
  dev: { elixirInfinito: boolean; colisao: boolean };
  ui: EstadoDaUI;
}
