import type * as THREE from 'three';
import { ARENA } from '../../game/config.ts';
import type { Ponto } from '../../game/tipos.ts';

// Mundo do jogo (x, y) → cena 3D (X, altura, Z). O centro da arena fica na origem.
// Só este arquivo conhece a origem (docs/padroes.md §1).
const CENTRO = { x: ARENA.w / 2, y: ARENA.h / 2 };
export const ALTURA_DE_VOO = 26;

export function paraCena(x: number, y: number, h = 0): [number, number, number] {
  return [x - CENTRO.x, h, y - CENTRO.y];
}
export function doMundo(X: number, Z: number): Ponto {
  return { x: X + CENTRO.x, y: Z + CENTRO.y };
}
// Escreve no objeto que já existe, sem criar array: para o useFrame, que roda a cada quadro
export function vetorNaCena(v: THREE.Vector3, x: number, y: number, h = 0): THREE.Vector3 {
  return v.set(x - CENTRO.x, h, y - CENTRO.y);
}
