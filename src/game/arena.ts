import { ARENA, LIMITE_DA_INVASAO, MEIA_PONTE, PONTES, RIO } from './config.ts';
import { mundo } from './mundo.ts';
import type { Combatente, Lado, Ponto, Retangulo } from './tipos.ts';

// ===================== Geometria da arena =====================
export function limitar(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
export function distancia(a: Ponto, b: Ponto): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
// Quanto falta de borda a borda (negativo: encostados)
export function distanciaDeBorda(a: Combatente, b: Combatente): number {
  return distancia(a, b) - a.ficha.raio - b.ficha.raio;
}
export function oposto(lado: Lado): Lado {
  return lado === 'azul' ? 'vermelho' : 'azul';
}
// As regras são escritas na visão do azul (embaixo). Para o vermelho, gira o ponto 180°.
// Serve para ir e para voltar.
export function espelhar(p: Ponto, lado: Lado): Ponto {
  return lado === 'azul' ? { x: p.x, y: p.y } : { x: ARENA.w - p.x, y: ARENA.h - p.y };
}

export function dentroDaArena(p: Ponto, margem = 0): boolean {
  return p.x >= margem && p.x <= ARENA.w - margem && p.y >= margem && p.y <= ARENA.h - margem;
}
export function noRio(y: number): boolean {
  return Math.abs(y - RIO.y) < RIO.meia;
}
export function ponteMaisPerto(x: number): number {
  return Math.abs(x - PONTES[0]) <= Math.abs(x - PONTES[1]) ? PONTES[0] : PONTES[1];
}
export function naPonte(x: number, folga = 0): boolean {
  return Math.abs(x - ponteMaisPerto(x)) <= MEIA_PONTE - folga;
}

// ===================== Território =====================
// Onde o lado pode colocar tropas (na arena, já espelhado): o próprio campo e, de cada lado
// em que a torre de guarda inimiga caiu, um pedaço do campo dela.
export function territorio(lado: Lado): Retangulo[] {
  const margem = RIO.y + RIO.meia;
  const areas: Retangulo[] = [{ x: 0, y: margem, w: ARENA.w, h: ARENA.h - margem }];
  for (const ruina of mundo.ruinas) {
    if (ruina.lado === lado || ruina.tipo !== 'torreGuarda') continue;
    const naEsquerda = espelhar(ruina, lado).x < ARENA.w / 2;
    areas.push({ x: naEsquerda ? 0 : ARENA.w / 2, y: LIMITE_DA_INVASAO, w: ARENA.w / 2, h: RIO.y - RIO.meia - LIMITE_DA_INVASAO });
  }
  if (lado === 'azul') return areas;
  return areas.map(r => ({ x: ARENA.w - r.x - r.w, y: ARENA.h - r.y - r.h, w: r.w, h: r.h }));
}
export function noTerritorio(lado: Lado, p: Ponto): boolean {
  return territorio(lado).some(r => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
}
