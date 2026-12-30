import { distancia, espelhar, naPonte, noRio } from './arena.ts';
import { embaralhar } from './aleatorio.ts';
import { TODOS_OS_PERSONAGENS } from './cartas.ts';
import { criarCombatente, inimigoNoAlcance, noAlcance } from './combatentes.ts';
import { eConstrucao, golpear, podeAtacar, vivo } from './combate.ts';
import { ARENA, NOMES_DE_BOTS, RIO, RENASCER, TEMPO_PARTIDA, TEMPO_SURGIR, VAGAS_NA_SALA } from './config.ts';
import { andarAte, olharPara } from './movimento.ts';
import { mundo, notificar } from './mundo.ts';
import type { Combatente, Heroi, Lado, Ponto, TipoTropa } from './tipos.ts';

// ===================== Personagens na partida =====================
// Oito de cada lado. No azul, os membros da sala; bots completam as vagas e todo o vermelho.
export function criarHerois(): void {
  if (!mundo.sala) return;
  const { membros, voce } = mundo.sala;
  const nomes = embaralhar(NOMES_DE_BOTS.filter(n => !membros.some(m => m.nome.toLowerCase() === n.toLowerCase())));
  const usados = membros.map(m => m.personagem);
  const livres = embaralhar(TODOS_OS_PERSONAGENS.filter(p => !usados.includes(p)));
  const rivais = embaralhar(TODOS_OS_PERSONAGENS);
  const novo = (lado: Lado, vaga: number, nome: string, personagem: TipoTropa, seu = false): Heroi => ({
    nome,
    lado,
    personagem,
    vaga,
    seu,
    renascer: 0,
    combatente: null,
  });
  for (let vaga = 0; vaga < VAGAS_NA_SALA; vaga++) {
    const m = membros[vaga];
    mundo.herois.push(m ? novo('azul', vaga, m.nome, m.personagem!, m.id === voce) : novo('azul', vaga, nomes.pop()!, livres.pop()!));
    mundo.herois.push(novo('vermelho', vaga, nomes.pop() ?? `Bot ${vaga + 1}`, rivais[vaga]));
  }
  for (const h of mundo.herois) nascer(h);
}

// Quatro de cada lado do campo, em duas fileiras atrás das torres de guarda: divide as pontes
function lugarDeNascer({ vaga, lado }: Heroi): Ponto {
  const naEsquerda = vaga % 2 === 0;
  const x = 24 + Math.floor(vaga / 2) * 28;
  return espelhar({ x: naEsquerda ? x : ARENA.w - x, y: ARENA.h - 84 + (Math.floor(vaga / 2) % 2) * 26 }, lado);
}
function nascer(h: Heroi): void {
  h.combatente = criarCombatente(h.personagem, h.lado, lugarDeNascer(h), TEMPO_SURGIR, h.nome);
}

export function seuHeroi(): Heroi | undefined {
  return mundo.herois.find(h => h.seu);
}

export function tempoParaRenascer(): number {
  const { fase, tempo } = mundo.partida;
  const { inicio, fim, porSegundoDeProrrogacao } = RENASCER;
  if (fase === 'prorrogacao') return fim + tempo * porSegundoDeProrrogacao;
  return inicio + (fim - inicio) * (1 - tempo / TEMPO_PARTIDA);
}
export function atualizarHerois(dt: number): void {
  for (const h of mundo.herois) {
    if (h.combatente) {
      if (vivo(h.combatente)) continue;
      h.combatente = null;
      h.renascer = tempoParaRenascer();
      if (h.seu) mundo.comando = { destino: null, alvo: null };
    }
    h.renascer -= dt;
    if (h.renascer > 0) continue;
    nascer(h);
    notificar();
  }
}

// ===================== Controle do seu personagem =====================
// Setas/WASD andam e Espaço ataca quem estiver ao alcance. No toque: no chão, anda até lá;
// num inimigo, persegue e ataca. Parado, ele se defende sozinho.
const FOLGA_DO_TOQUE = 12;
const CHEGOU = 3;

export function direcaoDasTeclas(): Ponto {
  const { teclas: t } = mundo;
  const x = Number(!!(t['arrowright'] || t['d'])) - Number(!!(t['arrowleft'] || t['a']));
  const y = Number(!!(t['arrowdown'] || t['s'])) - Number(!!(t['arrowup'] || t['w']));
  const n = Math.hypot(x, y) || 1;
  return { x: x / n, y: y / n };
}

// Tira o destino de dentro de uma construção ou da água, onde ele nunca chegaria
function destinoPossivel(c: Combatente, p: Ponto): Ponto {
  if (c.ficha.voa) return p;
  if (noRio(p.y) && !naPonte(p.x)) return { x: p.x, y: RIO.y + (p.y >= RIO.y ? 1 : -1) * (RIO.meia + 2) };
  for (const o of mundo.combatentes) {
    const minimo = o.ficha.raio + c.ficha.raio + 2,
      d = distancia(o, p);
    if (!eConstrucao(o) || d >= minimo) continue;
    if (d < 0.01) return { x: o.x, y: o.y + minimo };
    return { x: o.x + ((p.x - o.x) / d) * minimo, y: o.y + ((p.y - o.y) / d) * minimo };
  }
  return p;
}
export function ordenar(p: Ponto): void {
  const c = seuHeroi()?.combatente;
  if (!c) return;
  const alvos = mundo.combatentes.filter(o => podeAtacar(c, o) && distancia(o, p) <= o.ficha.raio + FOLGA_DO_TOQUE);
  const alvo = alvos.sort((a, b) => distancia(a, p) - distancia(b, p))[0] ?? null;
  mundo.comando = alvo ? { alvo, destino: null } : { alvo: null, destino: destinoPossivel(c, p) };
}

function atacarSePuder(c: Combatente, alvo: Combatente | null): void {
  if (!alvo) return;
  c.alvo = alvo;
  olharPara(c, alvo);
  if (c.recarga <= 0) golpear(c, alvo);
}
export function controlarHeroi(c: Combatente, dt: number): void {
  c.andando = false;
  c.golpe += dt;
  if (!vivo(c)) return;
  if (c.surgindo > 0) {
    c.surgindo -= dt;
    return;
  }
  c.recarga = Math.max(0, c.recarga - dt);
  c.alvo = null;
  const { comando } = mundo;
  const dir = direcaoDasTeclas();
  if (dir.x || dir.y) {
    mundo.comando = { destino: null, alvo: null }; // o teclado cancela a ordem do toque
    c.x += dir.x * c.ficha.velocidade * dt;
    c.y += dir.y * c.ficha.velocidade * dt;
    c.direcao = Math.atan2(dir.x, dir.y);
    c.andando = true;
  } else if (comando.alvo && podeAtacar(c, comando.alvo)) {
    c.alvo = comando.alvo;
    if (noAlcance(c, comando.alvo)) atacarSePuder(c, comando.alvo);
    else andarAte(c, comando.alvo, dt);
    return;
  } else if (comando.destino) {
    andarAte(c, comando.destino, dt);
    if (distancia(c, comando.destino) < CHEGOU) comando.destino = null;
  } else comando.alvo = null;
  if (mundo.teclas[' '] || !c.andando) atacarSePuder(c, inimigoNoAlcance(c));
}
