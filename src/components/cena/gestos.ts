import * as THREE from 'three';
import type { Ponto } from '../../game/tipos.ts';
import { doMundo } from './coords.ts';

// Carta sendo arrastada da mão para a arena (ver Mao, no Hud.tsx)
export const arraste: { atual: { indice: number; x: number; y: number; andou: boolean } | null } = { atual: null };

// Ponto da tela → ponto da arena (null se o raio não toca o chão). A Camera.tsx registra a câmera.
const visao: { camera: THREE.Camera | null; tela: HTMLElement | null } = { camera: null, tela: null };
const raio = new THREE.Raycaster();
const chao = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const toque = new THREE.Vector2(),
  achado = new THREE.Vector3();

export function registrarVisao(camera: THREE.Camera | null, tela: HTMLElement | null): void {
  Object.assign(visao, { camera, tela });
}
export function pontoNaArena(telaX: number, telaY: number): Ponto | null {
  const { camera, tela } = visao;
  if (!camera || !tela) return null;
  const r = tela.getBoundingClientRect();
  toque.set(((telaX - r.left) / r.width) * 2 - 1, 1 - ((telaY - r.top) / r.height) * 2);
  raio.setFromCamera(toque, camera);
  return raio.ray.intersectPlane(chao, achado) ? doMundo(achado.x, achado.z) : null;
}
