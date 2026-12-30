import * as THREE from 'three';
import { createContext, useContext } from 'react';

// Materiais compartilhados, com sombreamento facetado (visual low-poly)
interface Opcoes {
  fantasma?: boolean; // translúcido: prévia de onde a tropa vai cair
  brilho?: number; // emissivo: fogo, ouro, magia
}
const cache = new Map<string, THREE.MeshStandardMaterial>();
export function material(cor: string, { fantasma = false, brilho = 0 }: Opcoes = {}): THREE.MeshStandardMaterial {
  const chave = `${cor}:${fantasma}:${brilho}`;
  let m = cache.get(chave);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: cor,
      flatShading: true,
      roughness: 0.9,
      metalness: 0,
      emissive: brilho ? cor : '#000000',
      emissiveIntensity: brilho,
      transparent: fantasma,
      opacity: fantasma ? 0.5 : 1,
      depthWrite: !fantasma,
    });
    cache.set(chave, m);
  }
  return m;
}

// Dentro de <FantasmaContext value> os modelos ficam translúcidos
export const FantasmaContext = createContext(false);
export function useFantasma(): boolean {
  return useContext(FantasmaContext);
}
