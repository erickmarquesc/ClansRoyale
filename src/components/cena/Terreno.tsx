import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { criarGerador } from '../../game/aleatorio.ts';
import { ARENA, LADRILHO, MEIA_PONTE, PONTES, RIO, TORRES } from '../../game/config.ts';
import { paraCena } from './coords.ts';
import { GEO } from './geometrias.ts';
import Instancias, { type Item } from './Instancias.tsx';
import Peca from './Peca.tsx';

// ===================== Chão da arena =====================
const L = ARENA.w / 2, // meia largura
  C = ARENA.h / 2; // meio comprimento
const AGUA = '#38a9d6';

// Grama xadrez, um tom por ladrilho
function texturaDaGrama(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const px = 8;
  canvas.width = (ARENA.w / LADRILHO) * px;
  canvas.height = ((C - RIO.meia) / LADRILHO) * px;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < canvas.width / px; i++)
    for (let j = 0; j < canvas.height / px; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#a5c750' : '#9abd47';
      ctx.fillRect(i * px, j * px, px, px);
    }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  t.anisotropy = 8;
  return t;
}
function Grama() {
  const mapa = useMemo(texturaDaGrama, []);
  const comprimento = C - RIO.meia;
  return [-1, 1].map(lado => (
    <group key={lado} position={[0, 0, lado * (RIO.meia + comprimento / 2)]}>
      <mesh geometry={GEO.quadrado} scale={[ARENA.w, 1, comprimento]} receiveShadow>
        <meshStandardMaterial map={mapa} roughness={1} />
      </mesh>
      <Peca cor="#7c8a4a" p={[0, -7, 0]} s={[ARENA.w, 13.8, comprimento]} sombra={false} />
    </group>
  ));
}

// Trilhas de terra batida: das pontes às torres de guarda e delas ao rei
const LARGURA_DA_TRILHA = 26;
const TRILHAS: Item[] = [-1, 1].flatMap((lado): Item[] => {
  const yRei = lado * (TORRES[0].y - C),
    yPonte = lado * RIO.meia;
  const meio = (yRei + yPonte) / 2,
    comp = Math.abs(yRei - yPonte) + LARGURA_DA_TRILHA / 2;
  return [
    ...PONTES.map((x): Item => ({ p: [x - L, 0.25, meio + (lado * LARGURA_DA_TRILHA) / 4], s: [LARGURA_DA_TRILHA, 0.5, comp], cor: '#d9ab62' })),
    { p: [0, 0.2, yRei], s: [PONTES[1] - PONTES[0], 0.5, LARGURA_DA_TRILHA], cor: '#d9ab62' },
  ];
});
// Lajotas soltas por cima das trilhas
const LAJOTAS: Item[] = (() => {
  const g = criarGerador(5);
  const itens: Item[] = [];
  for (const lado of [-1, 1])
    for (const x of PONTES)
      for (let y = RIO.meia + 8; y < TORRES[0].y - C; y += 9)
        for (const dx of [-7, 1, 8])
          if (g() < 0.45) itens.push({ p: [x - L + dx, 0.5, lado * y], s: [6.5, 0.5, 6.5], cor: g() < 0.5 ? '#c9954d' : '#e4bb78' });
  return itens;
})();

// ===================== Rio e pontes =====================
function Rio() {
  const ondas = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    // riscos de espuma descendo a correnteza (da cachoeira, à direita, para a esquerda)
    ondas.current?.children.forEach((o, i) => {
      const t = (clock.elapsedTime * 22 + i * 53) % 420;
      o.position.x = 210 - t;
    });
  });
  return (
    <group>
      <Peca cor={AGUA} p={[0, -8, 0]} s={[620, 4, RIO.meia * 2 + 6]} sombra={false} />
      <group ref={ondas}>
        {[-11, 4, 12, -3, 9, -13, 1, -7].map((z, i) => (
          <Peca key={i} cor="#9fe0f2" p={[0, -5.8, z]} s={[16 + (i % 3) * 7, 0.4, 1.6]} sombra={false} />
        ))}
      </group>
    </group>
  );
}
// Pedras da margem, fora das pontes
const MARGEM: Item[] = (() => {
  const g = criarGerador(11);
  const itens: Item[] = [];
  for (const lado of [-1, 1])
    for (let x = -L + 5; x < L; x += 10) {
      if (PONTES.some(p => Math.abs(p - L - x) < MEIA_PONTE + 4)) continue;
      const s = 5 + g() * 2.5;
      itens.push({ p: [x, -1.5, lado * (RIO.meia - 1)], s: [s, 4 + g() * 2, 5], r: [0, g() * 3, 0], cor: g() < 0.5 ? '#a9adb5' : '#8f949e' });
    }
  return itens;
})();
function Ponte({ x }: { x: number }) {
  const tabuas = useMemo(() => {
    const itens: Item[] = [];
    for (let z = -RIO.meia - 5; z <= RIO.meia + 5; z += 7.2)
      itens.push({ p: [0, 0.4, z], s: [MEIA_PONTE * 2, 2.6, 6.4], cor: Math.round(z) % 2 ? '#c98a48' : '#b97a3c' });
    return itens;
  }, []);
  return (
    <group position={paraCena(x, RIO.y)}>
      <Instancias geo="caixa" itens={tabuas} />
      {[-1, 1].map(l => (
        <group key={l} position={[l * (MEIA_PONTE + 2), 0, 0]}>
          <Peca cor="#9a5f2c" p={[0, 6, 0]} s={[4, 3, RIO.meia * 2 + 10]} />
          {[-1, 0, 1].map(z => (
            <Peca key={z} geo="cilindro" cor="#e0a04e" p={[0, 4, z * (RIO.meia + 5)]} s={[3.2, 12, 3.2]} />
          ))}
        </group>
      ))}
    </group>
  );
}

// ===================== Em volta da arena =====================
// Mureta de pedra, com o rio passando no meio
const MURETA: Item[] = (() => {
  const g = criarGerador(3);
  const itens: Item[] = [];
  const pedra = (x: number, z: number, comp: number, deitada: boolean) =>
    itens.push({
      p: [x, 3, z],
      s: deitada ? [comp - 1, 10 + g() * 2, 10] : [10, 10 + g() * 2, comp - 1],
      cor: ['#c4c4c8', '#aeb0b8', '#d3d1cc'][Math.floor(g() * 3)],
    });
  for (const l of [-1, 1]) {
    for (let z = RIO.meia + 10; z < C + 4; z += 18) for (const m of [-1, 1]) pedra(l * (L + 6), m * z, 18, false);
    for (let x = -L; x <= L; x += 20) pedra(x, l * (C + 7), 20, true);
  }
  return itens;
})();

const CORES_DE_COPA = ['#7cb52f', '#6ba327', '#8cc43c'];
const ARVORES = (() => {
  const g = criarGerador(21);
  const copas: Item[] = [],
    troncos: Item[] = [];
  const colocar = (x: number, z: number, r: number) => {
    const cor = CORES_DE_COPA[Math.floor(g() * 3)];
    troncos.push({ p: [x, r * 0.5, z], s: [r * 0.28, r * 1.1, r * 0.28], cor: '#7a4a28' });
    copas.push({ p: [x, r * 1.5, z], s: [r, r * 0.92, r], r: [g(), g() * 3, 0], cor });
  };
  for (let i = 0; i < 260; i++) {
    const x = (g() < 0.5 ? -1 : 1) * (330 + g() * 620),
      z = -760 + g() * 1300;
    colocar(x, z, g() < 0.3 ? 11 + g() * 4 : 19 + g() * 9);
  }
  for (let i = 0; i < 34; i++) colocar(-330 + g() * 660, -(C + 95 + g() * 260), 18 + g() * 9);
  return { copas, troncos };
})();

export default function Terreno() {
  return (
    <group>
      <Peca geo="quadrado" cor="#86ab45" p={[0, -10.5, 0]} s={[5000, 1, 5000]} sombra={false} />
      <Rio />
      <Grama />
      <Instancias geo="caixa" itens={TRILHAS} sombra={false} />
      <Instancias geo="caixa" itens={LAJOTAS} sombra={false} />
      <Instancias geo="rocha" itens={MARGEM} />
      {PONTES.map(x => (
        <Ponte key={x} x={x} />
      ))}
      <Instancias geo="caixa" itens={MURETA} />
      <Instancias geo="bola" itens={ARVORES.copas} />
      <Instancias geo="cilindro" itens={ARVORES.troncos} />
    </group>
  );
}
