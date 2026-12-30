import { mundo } from './mundo.ts';
import type { TipoEfeito } from './tipos.ts';

// ===================== Efeitos visuais =====================
// Cores dos textos, pelo sentido do aviso. Na engine não se escreve cor em hexadecimal:
// use (ou acrescente) um nome aqui (ver docs/padroes.md §4).
export const TOM = {
  padrao: '#ffe27a',
  erro: '#ffb0a0',
  elixir: '#f3a0ff',
} as const;

const VIDA_DO_TEXTO = 1.4;
const VIDA_DO_AVISO = 2.2;

export function textoFlutuante(x: number, y: number, msg: string, cor: string = TOM.padrao): void {
  mundo.textos.push({ x, y, msg, cor, vida: VIDA_DO_TEXTO });
}
export function avisar(msg: string): void {
  mundo.aviso = { msg, vida: VIDA_DO_AVISO };
}
export function criarEfeito(tipo: TipoEfeito, x: number, y: number, raio: number, { altura = 6, duracao = 0.45 } = {}): void {
  mundo.efeitos.push({ tipo, x, y, raio, altura, tempo: 0, duracao });
}

export function atualizarEfeitos(dt: number): void {
  for (const t of mundo.textos) {
    t.vida -= dt;
    t.y -= 24 * dt;
  }
  mundo.textos = mundo.textos.filter(t => t.vida > 0);
  for (const e of mundo.efeitos) e.tempo += dt;
  mundo.efeitos = mundo.efeitos.filter(e => e.tempo < e.duracao);
  if (mundo.aviso && (mundo.aviso.vida -= dt) <= 0) mundo.aviso = null;
}
