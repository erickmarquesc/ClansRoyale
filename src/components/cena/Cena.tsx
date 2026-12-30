import { useRef, type PointerEvent } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { clicar, moverPonteiro, passo } from '../../game/jogo.ts';
import Camera from './Camera.tsx';
import Castelos from './Castelos.tsx';
import Combatentes from './Combatentes.tsx';
import Disparos from './Disparos.tsx';
import { arraste, pontoNaArena } from './gestos.ts';
import Previas from './Previas.tsx';
import Rotulos from './Rotulos.tsx';
import Terreno from './Terreno.tsx';

// Avança o jogo a cada quadro (antes de qualquer outra coisa ler o mundo)
function Loop() {
  useFrame((_, dt) => passo(Math.min(dt, 0.05)));
  return null;
}

function aoMover(e: PointerEvent): void {
  if (!arraste.atual) moverPonteiro(pontoNaArena(e.clientX, e.clientY));
}
function aoTocar(e: PointerEvent): void {
  const p = e.button === 0 && !arraste.atual ? pontoNaArena(e.clientX, e.clientY) : null;
  if (p) clicar(p);
}

// Cena 3D do jogo + camada 2D de rótulos por cima
export default function Cena() {
  const rotulos = useRef<HTMLCanvasElement>(null);
  return (
    <div className="fixed inset-0" onPointerMove={aoMover} onPointerUp={aoTocar} onPointerLeave={() => !arraste.atual && moverPonteiro(null)}>
      <Canvas shadows="percentage" flat dpr={[1, 1.5]} camera={{ fov: 30, near: 50, far: 6000 }}>
        <Loop />
        <color attach="background" args={['#86ab45']} />
        <Camera />
        <Terreno />
        <Castelos />
        <Combatentes />
        <Disparos />
        <Previas />
        <Rotulos canvasRef={rotulos} />
      </Canvas>
      <canvas ref={rotulos} className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
