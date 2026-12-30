import { dentroDaArena, distancia, limitar, naPonte, noRio, ponteMaisPerto } from './arena.ts';
import { ARENA, MEIA_PONTE, PONTES, RIO } from './config.ts';
import { mundo } from './mundo.ts';
import type { Combatente, Ponto } from './tipos.ts';

const FOLGA_NA_PONTE = 8; // anda pelo meio das tábuas, sem raspar no corrimão
const OLHAR_ADIANTE = 34; // distância em que começa a desviar de uma torre no caminho

// ===================== Rota =====================
function margem(ladoDoRio: number): number {
  return RIO.y + ladoDoRio * (RIO.meia + 4);
}
function ladoDoRio(y: number): number {
  return y >= RIO.y ? 1 : -1;
}
// A ponte com o caminho mais curto até o destino
function melhorPonte(c: Ponto, destino: Ponto): number {
  const custo = (x: number) => distancia(c, { x, y: RIO.y }) + distancia({ x, y: RIO.y }, destino);
  return custo(PONTES[0]) <= custo(PONTES[1]) ? PONTES[0] : PONTES[1];
}

// Próximo ponto para onde andar. Quem anda no chão só atravessa o rio pelas pontes.
export function proximoPonto(c: Combatente, destino: Ponto): Ponto {
  if (c.ficha.voa) return destino;
  const meu = ladoDoRio(c.y),
    dele = ladoDoRio(destino.y);
  // Em cima da ponte: primeiro sai dela, do lado do destino
  if (noRio(c.y)) return noRio(destino.y) && naPonte(destino.x) ? destino : { x: c.x, y: margem(dele) };
  if (meu === dele && !noRio(destino.y)) return destino;
  const ponte = noRio(destino.y) ? ponteMaisPerto(destino.x) : melhorPonte(c, destino);
  const meia = MEIA_PONTE - FOLGA_NA_PONTE;
  // De frente para a ponte: atravessa. Senão, vai até a cabeceira.
  if (Math.abs(c.x - ponte) <= meia) return { x: c.x, y: margem(noRio(destino.y) ? -meu : dele) };
  return { x: limitar(c.x, ponte - meia + 1, ponte + meia - 1), y: margem(meu) };
}

// Entorta a direção para contornar as construções que estão no caminho
function desviar(c: Combatente, dx: number, dy: number): [number, number] {
  if (c.ficha.voa) return [dx, dy];
  for (const o of mundo.combatentes) {
    if (o === c || o === c.alvo || o.ficha.velocidade > 0) continue;
    const ox = o.x - c.x,
      oy = o.y - c.y;
    const soma = o.ficha.raio + c.ficha.raio + 2;
    const frente = ox * dx + oy * dy;
    const lateral = ox * dy - oy * dx; // de que lado do caminho está o centro dela
    if (frente <= 0 || frente > soma + OLHAR_ADIANTE || Math.abs(lateral) >= soma) continue;
    const forca = 1.6 * (1 - Math.abs(lateral) / soma) + 0.3;
    const sinal = lateral >= 0 ? -1 : 1;
    const nx = dx + dy * sinal * forca,
      ny = dy - dx * sinal * forca;
    const n = Math.hypot(nx, ny) || 1;
    return [nx / n, ny / n];
  }
  return [dx, dy];
}

export function olharPara(c: Combatente, p: Ponto): void {
  if (p.x !== c.x || p.y !== c.y) c.direcao = Math.atan2(p.x - c.x, p.y - c.y);
}

export function andarAte(c: Combatente, destino: Ponto, dt: number): void {
  const p = proximoPonto(c, destino);
  const d = distancia(c, p);
  if (d < 0.01) return;
  const [dx, dy] = desviar(c, (p.x - c.x) / d, (p.y - c.y) / d);
  const passo = Math.min(c.ficha.velocidade * dt, d);
  c.x += dx * passo;
  c.y += dy * passo;
  c.direcao = Math.atan2(dx, dy);
  c.andando = true;
}

// ===================== Colisões =====================
function separar(a: Combatente, b: Combatente): void {
  if (!!a.ficha.voa !== !!b.ficha.voa) return; // quem voa passa por cima
  const soma = a.ficha.raio + b.ficha.raio;
  let dx = b.x - a.x,
    dy = b.y - a.y;
  let d = Math.hypot(dx, dy);
  if (d >= soma) return;
  if (d < 0.001) {
    // exatamente no mesmo lugar: separa para um lado fixo, pelo id (sem sorteio)
    dx = a.id % 2 ? 1 : -1;
    dy = 0.3;
    d = Math.hypot(dx, dy);
  }
  const fixoA = a.ficha.velocidade === 0,
    fixoB = b.ficha.velocidade === 0;
  if (fixoA && fixoB) return;
  const sobra = soma - d;
  const parteA = fixoA ? 0 : fixoB ? 1 : b.ficha.massa / (a.ficha.massa + b.ficha.massa);
  a.x -= (dx / d) * sobra * parteA;
  a.y -= (dy / d) * sobra * parteA;
  b.x += (dx / d) * sobra * (1 - parteA);
  b.y += (dy / d) * sobra * (1 - parteA);
}

// Ninguém sai da arena nem entra na água
export function manterNaArena(c: Combatente): void {
  const { raio, voa } = c.ficha;
  if (!dentroDaArena(c, raio)) {
    c.x = limitar(c.x, raio, ARENA.w - raio);
    c.y = limitar(c.y, raio, ARENA.h - raio);
  }
  if (voa || !noRio(c.y) || naPonte(c.x)) return;
  const ponte = ponteMaisPerto(c.x);
  const praFora = RIO.meia - Math.abs(c.y - RIO.y),
    praPonte = Math.abs(c.x - ponte) - MEIA_PONTE;
  if (praPonte < praFora) c.x = limitar(c.x, ponte - MEIA_PONTE, ponte + MEIA_PONTE);
  else c.y = RIO.y + ladoDoRio(c.y) * RIO.meia;
}

export function resolverColisoes(): void {
  const { combatentes } = mundo;
  for (let i = 0; i < combatentes.length; i++) for (let j = i + 1; j < combatentes.length; j++) separar(combatentes[i], combatentes[j]);
  for (const c of combatentes) if (c.ficha.velocidade > 0) manterNaArena(c);
}
