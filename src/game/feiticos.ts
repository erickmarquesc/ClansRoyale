import { distancia, espelhar } from './arena.ts';
import { feiticoDe } from './cartas.ts';
import { ferirArea } from './combate.ts';
import { FATOR_FEITICO_NA_TORRE, TORRES } from './config.ts';
import { criarEfeito } from './efeitos.ts';
import { mundo } from './mundo.ts';
import type { IdFeitico, Lado, Ponto } from './tipos.ts';

// ===================== Feitiços =====================
// Saem da torre do rei de quem jogou e fazem efeito quando caem
export function lancarFeitico(id: IdFeitico, lado: Lado, p: Ponto): void {
  const origem = espelhar(TORRES[0], lado);
  const duracao = Math.max(0.4, distancia(origem, p) / feiticoDe(id).velocidade);
  mundo.feiticos.push({ id, lado, x: p.x, y: p.y, origem, tempo: 0, duracao });
}

export function atualizarFeiticos(dt: number): void {
  for (const f of mundo.feiticos) {
    f.tempo += dt;
    if (f.tempo < f.duracao) continue;
    const { raio, dano, empurrao } = feiticoDe(f.id);
    ferirArea(f, { lado: f.lado, raio, dano, empurrao, acertaAr: true, fatorNaTorre: FATOR_FEITICO_NA_TORRE });
    criarEfeito(f.id === 'bolaDeFogo' ? 'fogo' : 'poeira', f.x, f.y, raio, { duracao: 0.6 });
  }
  mundo.feiticos = mundo.feiticos.filter(f => f.tempo < f.duracao);
}
