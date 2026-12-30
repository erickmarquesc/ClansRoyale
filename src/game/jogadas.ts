import { dentroDaArena, distancia, noTerritorio } from './arena.ts';
import { gastarCarta, podePagar } from './baralho.ts';
import { CARTAS, FICHAS, eFeitico } from './cartas.ts';
import { criarCombatente } from './combatentes.ts';
import { eConstrucao } from './combate.ts';
import { criarEfeito } from './efeitos.ts';
import { lancarFeitico } from './feiticos.ts';
import { manterNaArena } from './movimento.ts';
import { mundo, notificar } from './mundo.ts';
import type { CartaDeTropa, IdCarta, Lado, Ponto } from './tipos.ts';

// ===================== Colocar cartas na arena =====================
export function motivoNaoColocar(lado: Lado, id: IdCarta, p: Ponto): string | null {
  if (!dentroDaArena(p)) return 'Fora da arena';
  if (eFeitico(id)) return null; // feitiço cai em qualquer lugar
  if (!noTerritorio(lado, p)) return 'Coloque no seu campo';
  const { raio } = FICHAS[(CARTAS[id] as CartaDeTropa).combatente];
  if (mundo.combatentes.some(c => eConstrucao(c) && distancia(c, p) < c.ficha.raio + raio * 0.5)) return 'Lugar ocupado';
  return null;
}

// Posições do grupo em volta do ponto tocado: uma no meio, duas lado a lado, ou anéis
export function formacao(quantidade: number, raio: number): Ponto[] {
  if (quantidade === 1) return [{ x: 0, y: 0 }];
  if (quantidade === 2)
    return [
      { x: -raio * 1.2, y: 0 },
      { x: raio * 1.2, y: 0 },
    ];
  const pontos: Ponto[] = [];
  for (let anel = 1; pontos.length < quantidade; anel++) {
    const cabem = Math.min(quantidade - pontos.length, anel === 1 ? 3 : 7 * (anel - 1));
    for (let i = 0; i < cabem; i++) {
      const a = (i / cabem) * Math.PI * 2 + anel;
      pontos.push({ x: Math.cos(a) * raio * (anel * 2.2 - 1), y: Math.sin(a) * raio * (anel * 2.2 - 1) });
    }
  }
  return pontos;
}

function colocarTropas(lado: Lado, carta: CartaDeTropa, p: Ponto): void {
  const { raio } = FICHAS[carta.combatente];
  for (const d of formacao(carta.quantidade, raio)) {
    const c = criarCombatente(carta.combatente, lado, { x: p.x + d.x, y: p.y + d.y });
    manterNaArena(c);
    criarEfeito('poeira', c.x, c.y, raio * 1.6, { altura: 2, duracao: 0.5 });
  }
}

// Joga a carta da mão. Devolve o motivo de não dar, ou null se deu certo.
export function jogarCarta(lado: Lado, indice: number, p: Ponto): string | null {
  const id = mundo.jogadores[lado].mao[indice];
  if (!id) return 'Sem carta';
  const motivo = motivoNaoColocar(lado, id, p);
  if (motivo) return motivo;
  if (!podePagar(lado, id)) return 'Falta elixir';
  gastarCarta(lado, indice);
  const carta = CARTAS[id];
  if (eFeitico(id)) lancarFeitico(id, lado, p);
  else colocarTropas(lado, carta as CartaDeTropa, p);
  notificar();
  return null;
}
