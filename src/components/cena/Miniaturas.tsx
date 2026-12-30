import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { advance, createRoot, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CARTAS, eFeitico } from '../../game/cartas.ts';
import type { CartaDeTropa, IdCarta, TipoTropa } from '../../game/tipos.ts';
import { Canhao } from './modelos/Torres.tsx';
import { FEITICOS } from './modelos/Feiticos.tsx';
import { TROPAS } from './modelos/Tropas.tsx';

// ===================== Miniaturas das cartas =====================
// Renderiza o modelo 3D de cada carta uma única vez num canvas invisível e guarda como imagem.
// useMiniatura(id) devolve a URL da imagem (ou null enquanto gera).
// Uma carta (com o grupo) ou um personagem sozinho
const PREFIXO = 'personagem:';
export type Retratado = IdCarta | `personagem:${TipoTropa}`;
function ePersonagem(id: Retratado): id is `personagem:${TipoTropa}` {
  return id.startsWith(PREFIXO);
}
const LARGURA = 200,
  ALTURA = 240;
const cache = new Map<Retratado, string>();
const fila: Retratado[] = [];
const pedidas = new Set<Retratado>(); // evita pedir duas vezes
const ouvintes = new Set<() => void>();
let versao = 0;
let ocupado = false;
let estudio: { canvas: HTMLCanvasElement; raiz: ReturnType<typeof createRoot> } | null = null;

function assinar(f: () => void): () => void {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}
const obterVersao = () => versao;

// Grupos aparecem com três figuras
const TRIO: [number, number, number][] = [
  [0, 0, 6],
  [-9, 0, -4],
  [9, 0, -4],
];
function Ilustracao({ id }: { id: Retratado }) {
  if (ePersonagem(id)) {
    const Tropa = TROPAS[id.slice(PREFIXO.length) as TipoTropa];
    return <Tropa lado="azul" />;
  }
  if (eFeitico(id)) {
    const Feitico = FEITICOS[id];
    return <Feitico />;
  }
  const { combatente, quantidade } = CARTAS[id] as CartaDeTropa;
  if (combatente === 'canhao') return <Canhao lado="azul" />;
  const Tropa = TROPAS[combatente];
  if (quantidade === 1) return <Tropa lado="azul" />;
  return TRIO.slice(0, Math.min(3, quantidade)).map((p, i) => (
    <group key={i} position={quantidade === 2 ? [i ? 7 : -7, 0, i ? -3 : 0] : p}>
      <Tropa lado="azul" />
    </group>
  ));
}

// Câmera de frente-direita-cima, com o modelo inteiro na imagem
function Enquadrar({ children }: { children: ReactNode }) {
  const grupo = useRef<THREE.Group>(null);
  const camera = useThree(e => e.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    if (!grupo.current) return;
    const esfera = new THREE.Box3().setFromObject(grupo.current).getBoundingSphere(new THREE.Sphere());
    const dir = new THREE.Vector3(0.4, 0.35, 1).normalize();
    const dist = (esfera.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * 0.95;
    camera.position.copy(esfera.center).addScaledVector(dir, dist);
    Object.assign(camera, { near: dist / 20, far: dist * 10 });
    camera.lookAt(esfera.center);
    camera.updateProjectionMatrix();
  });
  return <group ref={grupo}>{children}</group>;
}

async function abrirEstudio() {
  if (estudio) return estudio;
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: LARGURA, height: ALTURA });
  const raiz = createRoot(canvas);
  await raiz.configure({
    size: { width: LARGURA, height: ALTURA, top: 0, left: 0 },
    dpr: 1,
    flat: true,
    frameloop: 'never',
    gl: { alpha: true, antialias: true, preserveDrawingBuffer: true },
    camera: { fov: 30 },
  });
  return (estudio = { canvas, raiz });
}
const esperar = (ms: number) => new Promise(r => setTimeout(r, ms));

async function processarFila(): Promise<void> {
  if (ocupado) return;
  ocupado = true;
  try {
    const { canvas, raiz } = await abrirEstudio();
    for (let id = fila.shift(); id; id = fila.shift()) {
      const store = raiz.render(
        <group key={id}>
          <hemisphereLight args={['#fff6e6', '#6a5a40', 1.7]} />
          <directionalLight position={[60, 120, 80]} intensity={2.2} color="#fff1d6" />
          <Enquadrar>
            <Ilustracao id={id} />
          </Enquadrar>
        </group>,
      );
      await esperar(40); // deixa o React montar a cena
      // só o estúdio: sem o estado, o advance redesenharia também a arena
      for (let i = 0; i < 3; i++) advance(performance.now() + i * 16, true, store.getState());
      cache.set(id, canvas.toDataURL('image/png'));
      versao++;
      ouvintes.forEach(f => f());
    }
  } finally {
    ocupado = false;
  }
}

export function useMiniatura(id: Retratado): string | null {
  useSyncExternalStore(assinar, obterVersao);
  if (!pedidas.has(id)) {
    pedidas.add(id);
    fila.push(id);
    queueMicrotask(processarFila);
  }
  return cache.get(id) ?? null;
}
