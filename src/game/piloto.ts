import { distancia, espelhar, limitar, noTerritorio, oposto } from './arena.ts';
import { entre, escolher, sortear } from './aleatorio.ts';
import { elixirEmDobro, podePagar } from './baralho.ts';
import { CARTAS, FICHAS, eFeitico, feiticoDe } from './cartas.ts';
import { torresDe } from './combatentes.ts';
import { ARENA, DIFICULDADES, FATOR_FEITICO_NA_TORRE, PONTES, RIO } from './config.ts';
import { jogarCarta } from './jogadas.ts';
import { mundo } from './mundo.ts';
import type { CartaDeTropa, Combatente, Ficha, IdCarta, Lado, PilotoAutomatico, Ponto } from './tipos.ts';

// ===================== Piloto automático (o computador) =====================
// Joga pelas mesmas regras de todo mundo: jogarCarta, com o elixir e a mão do lado dele.
// Raciocina sempre "de baixo para cima" (visão do azul) e espelha o ponto na hora de jogar.

const LINHA_DE_DEFESA = RIO.y - 70; // inimigo daqui para baixo (na visão de quem joga) é ameaça
const ELIXIR_ACERTADO_MINIMO = 3.5; // um feitiço só vale se pegar isto em tropas
const HORDA = 4;
const VIDA_DE_TANQUE = 1400;

interface Opcao {
  indice: number;
  id: IdCarta;
}
function opcoes(lado: Lado): Opcao[] {
  return mundo.jogadores[lado].mao.map((id, indice) => ({ indice, id })).filter(o => podePagar(lado, o.id));
}
function jogar(lado: Lado, { indice }: Opcao, p: Ponto): boolean {
  return jogarCarta(lado, indice, espelhar(p, lado)) === null;
}
function fichaDe(id: IdCarta): Ficha | null {
  return eFeitico(id) ? null : FICHAS[(CARTAS[id] as CartaDeTropa).combatente];
}
function tropasDe(lado: Lado): Combatente[] {
  return mundo.combatentes.filter(c => c.lado === lado && c.ficha.classe === 'tropa');
}
// Quanto elixir vale uma tropa (a carta dividida pelo tamanho do grupo)
const VALOR = new Map(Object.values(CARTAS).flatMap(c => (c.tipo === 'feitico' ? [] : [[c.combatente as string, c.custo / c.quantidade] as const])));

// ----- Feitiços -----
// Termina uma torre quase caída ou pega um grupo que valha a pena
function tentarFeitico(lado: Lado, mao: Opcao[]): boolean {
  const inimigo = oposto(lado);
  for (const o of mao) {
    if (!eFeitico(o.id)) continue;
    const { dano, raio } = feiticoDe(o.id);
    const torre = torresDe(inimigo).find(t => t.vida <= dano * FATOR_FEITICO_NA_TORRE);
    if (torre) return jogar(lado, o, espelhar(torre, lado));
    let melhor: Ponto | null = null,
      maior = ELIXIR_ACERTADO_MINIMO;
    const tropas = tropasDe(inimigo);
    for (const centro of tropas) {
      let valor = 0;
      for (const t of tropas) if (distancia(centro, t) <= raio) valor += (VALOR.get(t.tipo) ?? 0) * Math.min(1, dano / t.vida);
      if (valor >= maior) {
        maior = valor;
        melhor = centro;
      }
    }
    if (melhor) return jogar(lado, o, espelhar(melhor, lado));
  }
  return false;
}

// ----- Defesa -----
function notaDeDefesa(ficha: Ficha, custo: number, ameaca: Combatente, quantos: number, quantidade: number): number {
  if (ameaca.ficha.voa && !ficha.acertaAr) return -Infinity;
  if (ficha.soConstrucoes) return -Infinity; // não defende ninguém
  const horda = quantos >= HORDA,
    tanque = ameaca.ficha.vida >= VIDA_DE_TANQUE;
  let nota = ((ficha.dano * quantidade) / ficha.intervalo) * (tanque ? 0.02 : 0.008);
  if (horda) nota += ficha.area ? 6 : -1;
  if (ficha.classe === 'construcao' && ameaca.ficha.soConstrucoes) nota += 4; // puxa quem só ataca construções
  return nota - custo * 0.6;
}
function defender(lado: Lado, mao: Opcao[]): boolean {
  const invasores = tropasDe(oposto(lado))
    .map(c => ({ c, p: espelhar(c, lado) }))
    .filter(({ p }) => p.y > LINHA_DE_DEFESA)
    .sort((a, b) => b.p.y - a.p.y);
  if (!invasores.length) return false;
  const { c: ameaca, p } = invasores[0];
  // já tem defensores à altura por perto?
  const perto = (t: Combatente) => distancia(t, ameaca) < 130;
  const soma = (lista: Combatente[]) => lista.reduce((s, t) => s + (VALOR.get(t.tipo) ?? 0), 0);
  const ataque = invasores.map(i => i.c).filter(perto);
  if (soma(tropasDe(lado).filter(perto)) >= soma(ataque) * 1.1) return false;

  let melhor: Opcao | null = null,
    maior = -Infinity;
  for (const o of mao) {
    const ficha = fichaDe(o.id);
    if (!ficha) continue;
    const carta = CARTAS[o.id] as CartaDeTropa;
    const nota = notaDeDefesa(ficha, carta.custo, ameaca, ataque.length, carta.quantidade);
    if (nota > maior) {
      maior = nota;
      melhor = o;
    }
  }
  if (!melhor || maior === -Infinity) return false;
  const deLonge = fichaDe(melhor.id)!.alcance > 40;
  const paraOMeio = p.x < ARENA.w / 2 ? 1 : -1;
  const x = limitar(p.x + paraOMeio * (deLonge ? 45 : 12), 30, ARENA.w - 30);
  const y = limitar(p.y + (deLonge ? 70 : 30), RIO.y + RIO.meia + 12, ARENA.h - 100);
  return jogar(lado, melhor, { x, y }) || jogar(lado, melhor, { x: ARENA.w / 2, y: RIO.y + 110 });
}

// ----- Ataque -----
// Ataca pelo lado da torre de guarda mais fraca (a que caiu conta como aberta para o rei)
function pontePreferida(lado: Lado): number {
  const guardas = torresDe(oposto(lado)).filter(t => t.tipo === 'torreGuarda');
  if (!guardas.length) return escolher(PONTES)!;
  const alvo = guardas.reduce((a, b) => (b.vida < a.vida ? b : a));
  if (guardas.length === 2 && guardas[0].vida === guardas[1].vida) return escolher(PONTES)!;
  return espelhar(alvo, lado).x;
}
function atacar(lado: Lado, mao: Opcao[], guarda: number): boolean {
  const avanco = tropasDe(lado)
    .map(c => ({ c, p: espelhar(c, lado) }))
    .filter(({ c }) => c.ficha.vida >= 1000)
    .sort((a, b) => a.p.y - b.p.y)[0];
  const { elixir } = mundo.jogadores[lado];
  const limiar = elixirEmDobro() ? guarda - 1 : guarda;
  const atacantes = mao.filter(o => fichaDe(o.id)?.classe === 'tropa');
  if (!atacantes.length) return false;

  // Já tem alguém forte na frente: manda apoio atrás dele
  if (avanco && elixir >= limiar - 2.5) {
    const apoio = atacantes.filter(o => fichaDe(o.id)!.vida < VIDA_DE_TANQUE);
    const o = escolher(apoio.length ? apoio : atacantes)!;
    const y = limitar(avanco.p.y + 45, RIO.y + RIO.meia + 14, ARENA.h - 40);
    return jogar(lado, o, { x: limitar(avanco.p.x, 40, ARENA.w - 40), y });
  }
  if (elixir < limiar) return false;
  const x = pontePreferida(lado);
  const tanques = atacantes.filter(o => fichaDe(o.id)!.vida >= VIDA_DE_TANQUE);
  const o = escolher(tanques.length ? tanques : atacantes)!;
  // O lento sai lá de trás (dá tempo de juntar elixir); os outros, da cabeceira da ponte
  const lento = fichaDe(o.id)!.velocidade <= 20;
  return jogar(lado, o, { x: x + entre(-10, 10), y: lento ? ARENA.h - 75 : RIO.y + RIO.meia + 18 });
}

// Jogada sem pensar, para o computador fácil errar
function jogarQualquer(lado: Lado, mao: Opcao[]): boolean {
  const o = escolher(mao.filter(c => !eFeitico(c.id)));
  if (!o) return false;
  const p = { x: entre(30, ARENA.w - 30), y: entre(RIO.y + 40, ARENA.h - 120) };
  return noTerritorio(lado, espelhar(p, lado)) && jogar(lado, o, p);
}

function decidir(lado: Lado, { dificuldade }: PilotoAutomatico): void {
  const { erro, guarda } = DIFICULDADES[dificuldade];
  const mao = opcoes(lado);
  if (!mao.length) return;
  if (sortear() < erro) {
    if (mundo.jogadores[lado].elixir >= guarda - 2) jogarQualquer(lado, mao);
    return;
  }
  if (tentarFeitico(lado, mao)) return;
  if (defender(lado, mao)) return;
  atacar(lado, mao, guarda);
}

export function ligarPiloto(lado: Lado, dificuldade: PilotoAutomatico['dificuldade']): void {
  mundo.pilotos[lado] = { dificuldade, espera: entre(...DIFICULDADES[dificuldade].pensa) + 1 };
}
export function atualizarPilotos(dt: number): void {
  for (const lado of ['azul', 'vermelho'] as const) {
    const piloto = mundo.pilotos[lado];
    if (!piloto) continue;
    piloto.espera -= dt;
    if (piloto.espera > 0) continue;
    piloto.espera = entre(...DIFICULDADES[piloto.dificuldade].pensa);
    decidir(lado, piloto);
  }
}
