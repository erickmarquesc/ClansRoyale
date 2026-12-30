import { definirSemente, embaralhar, novaSemente } from './aleatorio.ts';
import { atualizarElixir, distribuir } from './baralho.ts';
import { TODAS_AS_CARTAS, baralhoValido } from './cartas.ts';
import { atualizarCombatente } from './combatentes.ts';
import { atualizarProjeteis } from './combate.ts';
import { CARTAS_NO_BARALHO } from './config.ts';
import { TOM, atualizarEfeitos, avisar, textoFlutuante } from './efeitos.ts';
import { atualizarFeiticos } from './feiticos.ts';
import { atualizarHerois, controlarHeroi, criarHerois, ordenar, seuHeroi } from './herois.ts';
import { jogarCarta } from './jogadas.ts';
import { resolverColisoes } from './movimento.ts';
import { limparMundo, mundo, notificar } from './mundo.ts';
import { atualizarPartida, emJogo, erguerTorres, recolherMortos } from './partida.ts';
import { atualizarPilotos, ligarPiloto } from './piloto.ts';
import { criarSala, sortearQuemFalta, voceEORei } from './sala.ts';
import type { Ponto } from './tipos.ts';
import { alternarCarta, alternarPausa, selecionarCarta } from './ui.ts';

// ===================== Início =====================
// A lista de salas aparece sobre a arena parada, com as torres de pé. A sala aberta continua na lista.
export function abrirMenu(): void {
  limparMundo();
  mundo.sala = null;
  erguerTorres();
  notificar();
}

// O dono cria a sala com o baralho dele e espera os membros
export function abrirSala(): boolean {
  if (!baralhoValido(mundo.ui.baralho)) return false;
  criarSala();
  mundo.partida.fase = 'sala';
  notificar();
  return true;
}
// Sua ou de outra pessoa: a tela mostra a visão do rei ou a do membro
export function abrirSalaDaLista(codigo: string): void {
  const sala = mundo.salas.find(s => s.codigo === codigo);
  if (!sala) return;
  mundo.sala = sala;
  mundo.partida.fase = 'sala';
  notificar();
}
export function fecharSala(): void {
  if (mundo.sala?.dono !== null) return; // só o dono fecha
  mundo.salas = mundo.salas.filter(s => s !== mundo.sala);
  abrirMenu();
}
// Depois da partida: a mesma sala, com os mesmos membros
export function voltarParaSala(): void {
  limparMundo();
  erguerTorres();
  mundo.partida.fase = 'sala';
  notificar();
}

// A mesma semente, com as mesmas jogadas, repete a mesma partida
export function comecarPartida(semente = novaSemente()): boolean {
  if (!baralhoValido(mundo.ui.baralho)) return false;
  definirSemente(semente);
  limparMundo();
  mundo.semente = semente;
  mundo.partida.fase = 'jogando';
  erguerTorres();
  distribuir('azul', mundo.ui.baralho);
  distribuir('vermelho', embaralhar(TODAS_AS_CARTAS).slice(0, CARTAS_NO_BARALHO));
  ligarPiloto('vermelho', mundo.ui.dificuldade);
  if (!voceEORei()) ligarPiloto('azul', mundo.ui.dificuldade); // você é um personagem: um bot joga as cartas
  sortearQuemFalta();
  criarHerois();
  avisar('Batalha!');
  notificar();
  return true;
}

// ===================== Atualização =====================
export function atualizar(dt: number): void {
  if (emJogo()) {
    atualizarElixir(dt);
    atualizarPilotos(dt);
    atualizarHerois(dt);
    const seu = seuHeroi()?.combatente;
    for (const c of mundo.combatentes) (c === seu ? controlarHeroi : atualizarCombatente)(c, dt);
    resolverColisoes();
    atualizarProjeteis(dt);
    atualizarFeiticos(dt);
    recolherMortos();
    atualizarPartida(dt);
  }
  atualizarEfeitos(dt);
}

// A interface é atualizada 10x por segundo (elixir e relógio)
const INTERVALO_UI = 0.1;
export function passo(dt: number): void {
  if (!mundo.ui.pausado) atualizar(dt);
  mundo.relogioUI += dt;
  if (mundo.relogioUI > INTERVALO_UI) {
    mundo.relogioUI = 0;
    notificar();
  }
}

// ===================== Entrada =====================
const ATALHOS: Record<string, () => void> = {
  1: () => alternarCarta(0),
  2: () => alternarCarta(1),
  3: () => alternarCarta(2),
  4: () => alternarCarta(3),
  p: alternarPausa,
  escape: () => selecionarCarta(null),
};
export function teclaPressionada(tecla: string): void {
  const k = tecla.toLowerCase();
  if (Object.hasOwn(ATALHOS, k)) ATALHOS[k]();
  else mundo.teclas[k] = true;
}
export function teclaSolta(tecla: string): void {
  mundo.teclas[tecla.toLowerCase()] = false;
}
export function soltarTeclas(): void {
  mundo.teclas = {};
}

export function moverPonteiro(p: Ponto | null): void {
  mundo.ponteiro = p;
}

// Toque na arena: dá uma ordem ao seu personagem ou, se você é o rei, coloca a carta escolhida ali
export function clicar(p: Ponto): void {
  moverPonteiro(p);
  const { ui } = mundo;
  if (!voceEORei()) {
    if (emJogo() && !ui.pausado) ordenar(p);
    return;
  }
  if (ui.selecionada === null || ui.pausado || !emJogo()) return;
  const motivo = jogarCarta('azul', ui.selecionada, p);
  if (!motivo) {
    moverPonteiro(null); // no toque o dedo saiu da tela: a próxima prévia não nasce no lugar antigo
    selecionarCarta(null);
    return;
  }
  if (motivo === 'Falta elixir') ui.semElixir++;
  textoFlutuante(p.x, p.y - 10, motivo, motivo === 'Falta elixir' ? TOM.elixir : TOM.erro);
  notificar();
}
