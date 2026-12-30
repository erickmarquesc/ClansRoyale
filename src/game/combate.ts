import { distancia } from './arena.ts';
import { TEMPO_PARA_RACHAR, VELOCIDADE_PROJETIL } from './config.ts';
import { criarEfeito } from './efeitos.ts';
import { manterNaArena } from './movimento.ts';
import { mundo } from './mundo.ts';
import type { Combatente, Lado, Ponto, Projetil, TipoCombatente, TipoEfeito, TipoProjetil } from './tipos.ts';

export function vivo(c: Combatente): boolean {
  return c.vida > 0;
}
export function eConstrucao(c: Combatente): boolean {
  return c.ficha.classe !== 'tropa';
}
// Pode ser atacado por "c"? (lado, ar/chão e quem só ataca construções)
export function podeAtacar(c: Combatente, o: Combatente): boolean {
  if (o.lado === c.lado || !vivo(o)) return false;
  if (o.ficha.voa && !c.ficha.acertaAr) return false;
  return !c.ficha.soConstrucoes || eConstrucao(o);
}

// ===================== Dano =====================
// Só tira a vida: quem recolhe os mortos e conta as coroas é a partida.ts
function fragilidade(c: Combatente): number {
  const { fase, tempo } = mundo.partida;
  return fase === 'prorrogacao' && c.ficha.classe === 'torre' ? 1 + tempo / TEMPO_PARA_RACHAR : 1;
}
export function ferir(c: Combatente, dano: number): void {
  c.vida = Math.max(0, c.vida - dano * fragilidade(c));
  if (c.tipo === 'torreRei') c.acordada = true;
}

function danoEm(c: Combatente, dano: number, fatorNaTorre: number): number {
  return c.ficha.classe === 'torre' ? dano * fatorNaTorre : dano;
}

interface DanoEmArea {
  lado: Lado; // de quem atacou
  raio: number;
  dano: number;
  acertaAr: boolean;
  fatorNaTorre?: number;
  empurrao?: number;
}
const MASSA_QUE_NAO_VOA_LONGE = 10;

export function ferirArea(p: Ponto, { lado, raio, dano, acertaAr, fatorNaTorre = 1, empurrao = 0 }: DanoEmArea): void {
  for (const c of mundo.combatentes) {
    if (c.lado === lado || !vivo(c) || (c.ficha.voa && !acertaAr)) continue;
    const d = distancia(p, c);
    if (d - c.ficha.raio > raio) continue;
    ferir(c, danoEm(c, dano, fatorNaTorre));
    if (empurrao && c.ficha.massa < MASSA_QUE_NAO_VOA_LONGE && d > 0.01) {
      c.x += ((c.x - p.x) / d) * empurrao;
      c.y += ((c.y - p.y) / d) * empurrao;
      manterNaArena(c);
    }
  }
}

// ===================== Golpes e projéteis =====================
// Altura de onde sai o tiro
const ALTURA_DO_TIRO: Partial<Record<TipoCombatente, number>> = { torreGuarda: 56, torreRei: 62, dragao: 38, canhao: 14 };
const EFEITO_DO_IMPACTO: Record<TipoProjetil, TipoEfeito> = { flecha: 'impacto', bala: 'impacto', bomba: 'explosao', magia: 'magia', bafo: 'fogo' };

export function golpear(c: Combatente, alvo: Combatente): void {
  const { ficha } = c;
  c.golpe = 0;
  c.recarga = ficha.intervalo;
  if (!ficha.projetil) {
    ferir(alvo, danoEm(alvo, ficha.dano, ficha.fatorNaTorre ?? 1));
    criarEfeito('impacto', alvo.x + (c.x - alvo.x) * 0.4, alvo.y + (c.y - alvo.y) * 0.4, 7, { altura: 14, duracao: 0.2 });
    return;
  }
  mundo.projeteis.push({
    tipo: ficha.projetil,
    lado: c.lado,
    x: c.x,
    y: c.y,
    origem: { x: c.x, y: c.y, altura: ALTURA_DO_TIRO[c.tipo] ?? 16 },
    alvo,
    destino: { x: alvo.x, y: alvo.y },
    dano: ficha.dano,
    area: ficha.area ?? 0,
    acertaAr: !!ficha.acertaAr,
    fatorNaTorre: ficha.fatorNaTorre ?? 1,
    tempo: 0,
    duracao: Math.max(0.12, distancia(c, alvo) / VELOCIDADE_PROJETIL),
  });
}

function acertar(p: Projetil): void {
  criarEfeito(EFEITO_DO_IMPACTO[p.tipo], p.destino.x, p.destino.y, p.area || 6, {
    altura: vivo(p.alvo) && p.alvo.ficha.voa ? 34 : 8,
    duracao: p.area ? 0.4 : 0.2,
  });
  if (p.area) ferirArea(p.destino, { lado: p.lado, raio: p.area, dano: p.dano, acertaAr: p.acertaAr, fatorNaTorre: p.fatorNaTorre });
  else if (vivo(p.alvo)) ferir(p.alvo, danoEm(p.alvo, p.dano, p.fatorNaTorre));
}

export function atualizarProjeteis(dt: number): void {
  for (const p of mundo.projeteis) {
    p.tempo += dt;
    if (vivo(p.alvo)) p.destino = { x: p.alvo.x, y: p.alvo.y };
    const t = Math.min(1, p.tempo / p.duracao);
    p.x = p.origem.x + (p.destino.x - p.origem.x) * t;
    p.y = p.origem.y + (p.destino.y - p.origem.y) * t;
    if (t >= 1) acertar(p);
  }
  mundo.projeteis = mundo.projeteis.filter(p => p.tempo < p.duracao);
}
