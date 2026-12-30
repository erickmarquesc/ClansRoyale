import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { GEO, type NomeGeo } from './geometrias.ts';
import { material } from './materiais.ts';

const auxiliar = new THREE.Object3D();
const cor = new THREE.Color();

// Várias cópias da mesma geometria desenhadas numa chamada só (InstancedMesh), para o que não se mexe.
export interface Item {
  p: [number, number, number];
  s: number | [number, number, number];
  r?: [number, number, number];
  cor: string;
}
export default function Instancias({ geo, itens, sombra = true }: { geo: NomeGeo; itens: Item[]; sombra?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    itens.forEach((it, i) => {
      auxiliar.position.set(...it.p);
      if (Array.isArray(it.s)) auxiliar.scale.set(...it.s);
      else auxiliar.scale.setScalar(it.s);
      auxiliar.rotation.set(...(it.r ?? [0, 0, 0]));
      auxiliar.updateMatrix();
      mesh.setMatrixAt(i, auxiliar.matrix);
      mesh.setColorAt(i, cor.set(it.cor));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [itens]);
  return <instancedMesh ref={ref} args={[GEO[geo], material('#ffffff'), itens.length]} castShadow={sombra} receiveShadow />;
}
