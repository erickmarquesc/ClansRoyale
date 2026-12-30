import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ARENA } from '../../game/config.ts';
import { registrarVisao } from './gestos.ts';

const INCLINACAO = THREE.MathUtils.degToRad(61); // ângulo da câmera em relação ao chão
// Espaço da tela que a arena não usa: a mão de cartas embaixo e o relógio em cima (pixels)
const BASE = 172,
  TOPO = 26;
const SOBRA_LATERAL = 6;
const FUNDO = -ARENA.h / 2 - 14,
  FRENTE = ARENA.h / 2 + 10;

const v = new THREE.Vector3();
function posicionar(camera: THREE.Camera, z: number, d: number): void {
  camera.position.set(0, d * Math.sin(INCLINACAO), z + d * Math.cos(INCLINACAO));
  camera.lookAt(0, 0, z);
  camera.updateMatrixWorld();
}
function projetar(camera: THREE.Camera, x: number, z: number): THREE.Vector3 {
  return v.set(x, 0, z).project(camera);
}

// Enquadra a arena inteira na parte livre da tela, em pé (celular) ou deitada:
// para cada distância, encosta a borda de baixo em cima da mão e confere se o resto cabe.
function enquadrar(camera: THREE.Camera, altura: number): void {
  const limiteBaixo = -1 + (2 * BASE) / altura,
    limiteCima = 1 - (2 * TOPO) / altura;
  const encostar = (d: number) => {
    let min = -900,
      max = 900;
    for (let i = 0; i < 24; i++) {
      const z = (min + max) / 2;
      posicionar(camera, z, d);
      // quanto maior o z do alvo, mais alta a borda de baixo aparece na tela
      if (projetar(camera, 0, FRENTE).y > limiteBaixo) max = z;
      else min = z;
    }
  };
  let perto = 300,
    longe = 5000;
  for (let i = 0; i < 24; i++) {
    const d = (perto + longe) / 2;
    encostar(d);
    const cabe = projetar(camera, 0, FUNDO).y <= limiteCima && Math.abs(projetar(camera, ARENA.w / 2 + SOBRA_LATERAL, FRENTE).x) <= 1;
    if (cabe) longe = d;
    else perto = d;
  }
  encostar(longe);
}

// Câmera fixa, luz e sombras
export default function Camera() {
  const { camera, gl, size } = useThree();

  useEffect(() => {
    registrarVisao(camera, gl.domElement);
    return () => registrarVisao(null, null);
  }, [camera, gl]);

  useEffect(() => {
    enquadrar(camera, size.height);
  }, [camera, size]);

  return (
    <>
      <hemisphereLight args={['#f2f8ff', '#7d9a55', 1.5]} />
      <directionalLight
        position={[-260, 620, 200]}
        color="#fff1d6"
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-420}
        shadow-camera-right={420}
        shadow-camera-top={480}
        shadow-camera-bottom={-480}
        shadow-camera-near={50}
        shadow-camera-far={1500}
        shadow-bias={-0.0004}
        shadow-normalBias={0.8}
      />
    </>
  );
}
