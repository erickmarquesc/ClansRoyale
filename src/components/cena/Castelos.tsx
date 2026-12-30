import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { ARENA } from '../../game/config.ts';
import Instancias, { type Item } from './Instancias.tsx';
import Peca from './Peca.tsx';

// ===================== Castelos em volta da arena =====================
// Dos dois lados do campo: telhados vermelhos no campo do rival, azuis no do jogador,
// torres nos cantos e o barril que despeja a água do rio.
const L = ARENA.w / 2,
  C = ARENA.h / 2;
const PAREDE = '#efe6d2',
  PEDRA = '#b9bcc6',
  MADEIRA = '#8a5a2e',
  OURO = '#f0b93a';
const TELHA = { vermelho: ['#d2382f', '#bd2f28', '#e04a3e'], azul: ['#2f72e0', '#2763c8', '#4184f0'] };
type Cor = keyof typeof TELHA;

const LARGURA = 92,
  COMPRIMENTO = 215,
  INCLINA = 0.42;
// Telhas em fileiras, com tons alternados
function telhas(cor: Cor): Item[] {
  const itens: Item[] = [];
  const linhas = 5,
    colunas = 9;
  const passoX = LARGURA / linhas,
    passoZ = COMPRIMENTO / colunas;
  for (let i = 0; i < linhas; i++)
    for (let j = 0; j < colunas; j++) {
      const x = -LARGURA / 2 + passoX * (i + 0.5);
      itens.push({
        p: [x, -x * Math.tan(INCLINA) + (i % 2) * 0.8, -COMPRIMENTO / 2 + passoZ * (j + 0.5)],
        s: [passoX * 1.22, 5, passoZ - 1],
        r: [0, 0, -INCLINA],
        cor: TELHA[cor][(i * 2 + j) % 3],
      });
    }
  return itens;
}
const TELHAS = { vermelho: telhas('vermelho'), azul: telhas('azul') };
const VIGAS: Item[] = Array.from({ length: 8 }, (_, i) => ({
  p: [-LARGURA / 2 - 2, 14, -COMPRIMENTO / 2 + 14 + i * 27],
  s: [5, 44, 5],
  cor: MADEIRA,
}));

// Galpão comprido ao lado do campo; o lado baixo do telhado é o de fora (+x)
function Galpao({ cor, x, z }: { cor: Cor; x: number; z: number }) {
  return (
    <group position={[Math.sign(x) * (L + 78), 0, z]} rotation-y={x > 0 ? 0 : Math.PI}>
      <Peca cor={PAREDE} p={[-4, 14, 0]} s={[LARGURA - 14, 46, COMPRIMENTO - 8]} />
      <Instancias geo="caixa" itens={VIGAS} />
      <group position={[0, 48, 0]}>
        <Instancias geo="caixa" itens={TELHAS[cor]} />
      </group>
      {[-1, 1].map(l => (
        <Bandeira key={l} cor={TELHA[cor][0]} p={[-LARGURA / 2, 66, l * (COMPRIMENTO / 2 - 8)]} />
      ))}
    </group>
  );
}

function Bandeira({ cor, p, alt = 46 }: { cor: string; p: [number, number, number]; alt?: number }) {
  const pano = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (pano.current) pano.current.rotation.y = -0.5 + Math.sin(clock.elapsedTime * 2.4 + p[0] + p[2]) * 0.3;
  });
  return (
    <group position={p}>
      <Peca geo="cilindro" cor={MADEIRA} p={[0, alt / 2, 0]} s={[1.6, alt, 1.6]} />
      <group ref={pano} position={[0, alt - 6, 0]}>
        <Peca cor={cor} p={[10, 0, 0]} s={[20, 11, 1.4]} />
      </group>
    </group>
  );
}

function coroaDeAmeias(raio: number, y: number, n: number, cor: string): Item[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { p: [Math.cos(a) * raio, y, Math.sin(a) * raio], s: [11, 12, 9], r: [0, -a + Math.PI / 2, 0], cor };
  });
}
const AMEIAS = coroaDeAmeias(42, 78, 14, OURO);
function TorreAberta({ x, z, bandeira }: { x: number; z: number; bandeira: string }) {
  return (
    <group position={[x, 0, z]}>
      <Peca geo="octogono" cor={PAREDE} p={[0, 30, 0]} s={[42, 84, 42]} />
      <Peca geo="octogono" cor={OURO} p={[0, 70, 0]} s={[47, 8, 47]} />
      <Peca geo="octogono" cor="#a9adba" p={[0, 74.4, 0]} s={[37, 1, 37]} />
      <Instancias geo="caixa" itens={AMEIAS} />
      <Bandeira cor={bandeira} p={[0, 74, 0]} />
    </group>
  );
}
function TorreComTelhado({ x, z, telhado, bandeira }: { x: number; z: number; telhado: string; bandeira: string }) {
  return (
    <group position={[x, 0, z]}>
      <Peca geo="octogono" cor={PAREDE} p={[0, 28, 0]} s={[40, 78, 40]} />
      <Peca geo="octogono" cor={PEDRA} p={[0, 66, 0]} s={[44, 6, 44]} />
      <Peca geo="octogono" cor={telhado} p={[0, 72, 0]} s={[54, 7, 54]} />
      <Peca geo="cone" cor={telhado} p={[0, 98, 0]} s={[52, 46, 52]} />
      <Peca geo="bola" cor={OURO} p={[0, 122, 0]} s={7} />
      <Bandeira cor={bandeira} p={[0, 122, 0]} alt={34} />
    </group>
  );
}

// Barril deitado que enche o rio
function Barril() {
  const jorro = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (jorro.current) jorro.current.scale.z = 1 + Math.sin(clock.elapsedTime * 9) * 0.05;
  });
  return (
    <group position={[L + 74, 0, 0]}>
      <group position={[0, 38, 0]} rotation-z={Math.PI / 2 + 0.12}>
        <Peca geo="cilindro" cor="#c98436" s={[36, 88, 36]} />
        {[-34, -12, 12, 34].map(y => (
          <Peca key={y} geo="cilindro" cor={OURO} p={[0, y, 0]} s={[37.6, 6, 37.6]} />
        ))}
        <Peca geo="cilindro" cor="#2f93c0" p={[0, 44, 0]} s={[30, 2, 30]} sombra={false} />
      </group>
      <group ref={jorro}>
        <Peca cor="#5cc3e6" p={[-54, 12, 0]} s={[12, 46, 34]} r={[0, 0, -0.35]} sombra={false} />
        <Peca cor="#c9f0fa" p={[-61, 12, 5]} s={[2, 40, 5]} r={[0, 0, -0.35]} sombra={false} />
        <Peca cor="#c9f0fa" p={[-61, 12, -9]} s={[2, 40, 4]} r={[0, 0, -0.35]} sombra={false} />
      </group>
      <Peca geo="bola" cor="#dff6fc" p={[-66, -5, 0]} s={[13, 4, 17]} sombra={false} />
    </group>
  );
}

export default function Castelos() {
  const zTelhado = 40 + COMPRIMENTO / 2;
  return (
    <group>
      {[-1, 1].map(lado => (
        <group key={lado}>
          <Galpao cor="vermelho" x={lado} z={-zTelhado} />
          <Galpao cor="azul" x={lado} z={zTelhado} />
        </group>
      ))}
      <TorreComTelhado x={-(L + 78)} z={-(C - 18)} telhado={TELHA.vermelho[1]} bandeira={TELHA.vermelho[0]} />
      <TorreAberta x={L + 78} z={-(C - 18)} bandeira={TELHA.vermelho[0]} />
      <TorreAberta x={-(L + 78)} z={C - 18} bandeira={TELHA.azul[0]} />
      <TorreComTelhado x={L + 78} z={C - 18} telhado={TELHA.azul[1]} bandeira={TELHA.azul[0]} />
      <Barril />
    </group>
  );
}
