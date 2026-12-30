import type { ReactNode } from 'react';
import type { Lado, TipoTropa } from '../../../game/tipos.ts';
import Peca from '../Peca.tsx';

// ===================== Tropas =====================
// Cada modelo já tem o tamanho do raio da ficha dele. Frente virada para +Z.
const TIME: Record<Lado, { clara: string; escura: string }> = {
  azul: { clara: '#3f8cf0', escura: '#2257a8' },
  vermelho: { clara: '#e8483f', escura: '#a02822' },
};
const PELE = '#f2c08e',
  ACO = '#c9d2dc',
  FERRO = '#6d7683',
  MADEIRA = '#8a5a2e',
  COURO = '#5a3a20',
  OURO = '#f5c84c',
  PRETO = '#2a2026';
interface Props {
  lado: Lado;
}

function Olhos({ y, z, abre = 2, tam = 1 }: { y: number; z: number; abre?: number; tam?: number }) {
  return (
    <>
      <Peca cor={PRETO} p={[-abre, y, z]} s={[1.2 * tam, 1.8 * tam, 0.8]} sombra={false} />
      <Peca cor={PRETO} p={[abre, y, z]} s={[1.2 * tam, 1.8 * tam, 0.8]} sombra={false} />
    </>
  );
}
function Pernas({ cor = COURO, abre = 2.8, alt = 5 }: { cor?: string; abre?: number; alt?: number }) {
  return (
    <>
      <Peca geo="cilindro" cor={cor} p={[-abre, alt / 2, 0]} s={[1.9, alt, 2.2]} />
      <Peca geo="cilindro" cor={cor} p={[abre, alt / 2, 0]} s={[1.9, alt, 2.2]} />
    </>
  );
}
function Braco({ x, cor, mao = PELE, children }: { x: number; cor: string; mao?: string; children?: ReactNode }) {
  return (
    <group position={[x, 12, 1]}>
      <Peca geo="bola" cor={cor} s={2.6} />
      <Peca geo="bola" cor={mao} p={[0, -2.5, 3]} s={2.1} />
      <group position={[0, -2.5, 3.5]}>{children}</group>
    </group>
  );
}

function Cavaleiro({ lado }: Props) {
  const t = TIME[lado];
  return (
    <group>
      <Pernas cor={FERRO} />
      <Peca geo="vaso" cor={t.clara} p={[0, 9.5, 0]} s={[6.6, 9, 5.2]} />
      <Peca geo="cilindro" cor={COURO} p={[0, 6.6, 0]} s={[5.6, 1.6, 4.6]} />
      <Peca geo="bola" cor={PELE} p={[0, 18, 0.6]} s={5} />
      <Olhos y={18.6} z={5.2} />
      <Peca geo="bola" cor="#c98a34" p={[0, 16, 4.4]} s={[4, 1.4, 1.8]} />
      <Peca geo="meiaBola" cor={ACO} p={[0, 19.2, 0]} s={[5.7, 5.6, 5.7]} />
      <Peca cor={ACO} p={[0, 18.4, 5.6]} s={[1.3, 3.6, 0.8]} />
      <Peca geo="cone" cor={t.clara} p={[0, 26, -1]} s={[1.4, 5, 2.6]} />
      <Braco x={7} cor={ACO}>
        <Peca cor={OURO} p={[0, 1.4, 0]} s={[4.4, 1.2, 1.4]} />
        <Peca cor={ACO} p={[0, 8.5, 0]} s={[2.4, 13, 0.9]} />
      </Braco>
      <Braco x={-7} cor={ACO}>
        <Peca geo="cilindro" cor={t.escura} p={[-1, 1, 1]} s={[5.2, 1.4, 5.2]} r={[Math.PI / 2, 0, 0]} />
        <Peca geo="bola" cor={OURO} p={[-1, 1, 1.8]} s={1.6} />
      </Braco>
    </group>
  );
}

function Arqueira({ lado }: Props) {
  const t = TIME[lado];
  return (
    <group>
      <Pernas alt={4.5} abre={2} />
      <Peca geo="tronco" cor={t.clara} p={[0, 8.5, 0]} s={[4.8, 9, 4]} />
      <Peca geo="tronco" cor={t.escura} p={[0, 9.5, -2.4]} s={[4.6, 10, 2]} />
      <Peca geo="bola" cor="#f0628f" p={[0, 17.6, -1.2]} s={[5.4, 5.4, 5]} />
      <Peca geo="bola" cor={PELE} p={[0, 16.6, 0.9]} s={4.3} />
      <Olhos y={17} z={4.8} abre={1.7} />
      <Peca geo="bola" cor="#f0628f" p={[0, 14, -5.4]} s={[2, 4.4, 2]} />
      <Braco x={5} cor={t.clara}>
        <Peca geo="rosca" cor={MADEIRA} p={[0, 1, 0]} s={[3, 7, 3]} r={[0, Math.PI / 2, 0]} />
        <Peca cor={ACO} p={[0, 1, 2]} s={[0.6, 0.6, 9]} />
      </Braco>
      <Braco x={-5} cor={t.clara} />
    </group>
  );
}

function Gigante({ lado }: Props) {
  const t = TIME[lado];
  return (
    <group scale={1.5}>
      <Pernas alt={5} abre={3.6} />
      <Peca geo="tronco" cor={t.clara} p={[0, 11, 0]} s={[8.4, 12, 7]} />
      <Peca geo="cilindro" cor={COURO} p={[0, 9, 0]} s={[8, 2.2, 6.8]} />
      <Peca cor={OURO} p={[0, 9, 6.8]} s={[3, 2.6, 1]} />
      <Peca geo="bola" cor={PELE} p={[0, 21, 1]} s={5.4} />
      <Olhos y={22} z={6} />
      <Peca geo="bola" cor="#e08a34" p={[0, 18, 4]} s={[4.6, 3, 3]} />
      <Peca geo="bola" cor="#e08a34" p={[0, 24.4, -0.8]} s={[5, 3.2, 5]} />
      <Peca geo="bola" cor={PELE} p={[-9.4, 13, 1]} s={[3, 4.4, 3]} />
      <Peca geo="bola" cor={PELE} p={[9.4, 13, 1]} s={[3, 4.4, 3]} />
      <Peca geo="bola" cor={PELE} p={[-9.8, 8.5, 4]} s={3.4} />
      <Peca geo="bola" cor={PELE} p={[9.8, 8.5, 4]} s={3.4} />
    </group>
  );
}

function Esqueleto({ lado }: Props) {
  const osso = '#f1ede0';
  return (
    <group>
      <Pernas cor={osso} alt={4} abre={1.6} />
      <Peca geo="tronco" cor={osso} p={[0, 6.4, 0]} s={[2.6, 5, 2]} />
      <Peca cor={TIME[lado].clara} p={[0, 6, 0]} s={[5, 1.8, 4]} />
      <Peca geo="bola" cor={osso} p={[0, 12.4, 0]} s={[4.2, 3.9, 4]} />
      <Peca cor={osso} p={[0, 9.4, 1.4]} s={[3.6, 1.8, 3]} />
      <Olhos y={12.4} z={3.6} abre={1.6} tam={1.3} />
      <Peca cor={ACO} p={[4, 8, 3]} s={[1, 1.4, 7]} />
    </group>
  );
}

function Bombardeiro({ lado }: Props) {
  const t = TIME[lado],
    osso = '#f1ede0';
  return (
    <group>
      <Pernas cor={COURO} alt={4} abre={2} />
      <Peca geo="tronco" cor={t.clara} p={[0, 7.5, 0]} s={[4.6, 7.5, 4]} />
      <Peca geo="bola" cor={osso} p={[0, 14.6, 0]} s={[4.7, 4.4, 4.6]} />
      <Olhos y={14.6} z={4.2} abre={1.8} tam={1.3} />
      <Peca geo="meiaBola" cor={t.escura} p={[0, 15.8, -0.4]} s={[5.2, 4.8, 5.2]} />
      <Peca geo="rosca" cor={MADEIRA} p={[0, 17, 0]} s={[4.9, 4.9, 4.9]} r={[Math.PI / 2 - 0.1, 0, 0]} />
      <group position={[5, 17, 2]}>
        <Peca geo="bola" cor="#2b2f3a" s={4} />
        <Peca geo="cilindro" cor={COURO} p={[0, 4.2, 0]} s={[0.6, 2, 0.6]} />
        <Peca geo="bola" cor="#ffb52e" p={[0, 5.6, 0]} s={1.2} brilho={1} sombra={false} />
      </group>
    </group>
  );
}

function Ogro({ lado }: Props) {
  const t = TIME[lado],
    verde = '#7fae4a';
  return (
    <group scale={1.12}>
      <Pernas cor={verde} abre={3.2} />
      <Peca geo="vaso" cor={verde} p={[0, 10, 0]} s={[8, 10, 6]} />
      <Peca geo="cilindro" cor={t.clara} p={[0, 6, 0]} s={[6.6, 3.4, 5.4]} />
      <Peca cor={COURO} p={[0, 11, 0]} s={[2, 11, 12.4]} r={[0, 0, 0.7]} />
      <Peca geo="bola" cor={verde} p={[0, 17.5, 2.4]} s={[4.8, 4.4, 4.6]} />
      <Olhos y={18.4} z={6.6} />
      <Peca geo="cone" cor="#fff6dc" p={[-2, 16.6, 6.6]} s={[0.8, 2.4, 0.8]} />
      <Peca geo="cone" cor="#fff6dc" p={[2, 16.6, 6.6]} s={[0.8, 2.4, 0.8]} />
      <Peca geo="cone" cor={t.clara} p={[0, 23, 0.6]} s={[1.6, 5, 1.6]} />
      <Braco x={-8.4} cor={verde} mao={verde} />
      <Braco x={8.4} cor={verde} mao={verde}>
        <Peca geo="vaso" cor={MADEIRA} p={[0, 7, 1]} s={[3, 13, 3]} />
        <Peca geo="cilindro" cor={FERRO} p={[0, 11, 1]} s={[3.2, 1.6, 3.2]} />
      </Braco>
    </group>
  );
}

function Mago({ lado }: Props) {
  const t = TIME[lado];
  return (
    <group>
      <Peca geo="tronco" cor={t.escura} p={[0, 6, 0]} s={[6, 12, 5.4]} />
      <Peca geo="cilindro" cor={OURO} p={[0, 8, 0]} s={[5.2, 1.4, 4.8]} />
      <Peca geo="bola" cor={PELE} p={[0, 16, 0.6]} s={4.5} />
      <Olhos y={16.4} z={4.7} abre={1.8} />
      <Peca geo="cone" cor="#f2f2f2" p={[0, 11.4, 4]} s={[3, 6.5, 2]} r={[Math.PI, 0, 0]} />
      <Peca geo="cilindro" cor={t.clara} p={[0, 19, 0]} s={[7, 1, 7]} />
      <Peca geo="cone" cor={t.clara} p={[0, 24, -0.6]} s={[4.6, 10, 4.6]} r={[-0.15, 0, 0]} />
      <Braco x={-6} cor={t.escura} />
      <Braco x={6} cor={t.escura}>
        <Peca geo="cilindro" cor={MADEIRA} p={[0, 3, 0]} s={[0.8, 20, 0.8]} />
        <Peca geo="bola" cor="#d08bff" p={[0, 14, 0]} s={2.8} brilho={0.9} sombra={false} />
      </Braco>
    </group>
  );
}

function Dragao({ lado }: Props) {
  const t = TIME[lado],
    corpo = '#4fae7c',
    barriga = '#e9e0a4';
  return (
    <group>
      <Peca geo="bola" cor={corpo} p={[0, 9, -1]} s={[7, 7, 8]} />
      <Peca geo="bola" cor={barriga} p={[0, 7.6, 1.4]} s={[5.6, 6, 6.6]} />
      <Peca geo="cone" cor={corpo} p={[0, 8, -11]} s={[3, 9, 3]} r={[-Math.PI / 2, 0, 0]} />
      <Peca geo="bola" cor={corpo} p={[0, 17.5, 6]} s={[5.6, 5, 5.6]} />
      <Peca geo="bola" cor={barriga} p={[0, 15.8, 10]} s={[3.8, 2.8, 3.8]} />
      <Olhos y={19} z={10.4} abre={2.4} tam={1.2} />
      <Peca geo="cone" cor="#fff6dc" p={[-3, 23, 4]} s={[1.3, 5, 1.3]} r={[-0.4, 0, 0.3]} />
      <Peca geo="cone" cor="#fff6dc" p={[3, 23, 4]} s={[1.3, 5, 1.3]} r={[-0.4, 0, -0.3]} />
      <Peca geo="rosca" cor={t.clara} p={[0, 13, 2.6]} s={[5, 5, 9]} r={[1.1, 0, 0]} />
      <group name="asaEsquerda" position={[-5, 12, -1]}>
        <Peca cor={t.clara} p={[-7, 0, -1]} s={[14, 0.9, 9]} r={[0, 0.25, 0]} />
        <Peca cor={t.escura} p={[-7, 0.6, 3.4]} s={[15, 1.2, 1.2]} r={[0, 0.25, 0]} />
      </group>
      <group name="asaDireita" position={[5, 12, -1]}>
        <Peca cor={t.clara} p={[7, 0, -1]} s={[14, 0.9, 9]} r={[0, -0.25, 0]} />
        <Peca cor={t.escura} p={[7, 0.6, 3.4]} s={[15, 1.2, 1.2]} r={[0, -0.25, 0]} />
      </group>
    </group>
  );
}

function Touro({ lado }: Props) {
  const t = TIME[lado],
    pelo = '#7a4a2c';
  return (
    <group>
      {[-4, 4].flatMap(x => [-6, 6].map(z => <Peca key={`${x}${z}`} geo="cilindro" cor="#4a2c1a" p={[x, 3, z]} s={[1.8, 6, 1.8]} />))}
      <Peca geo="bola" cor={pelo} p={[0, 10, -1]} s={[7, 6.4, 11]} />
      <Peca cor={t.clara} p={[0, 13, -2]} s={[13, 7, 8]} />
      <Peca cor={OURO} p={[0, 13, 2.2]} s={[13.4, 7.2, 1]} />
      <Peca geo="bola" cor={pelo} p={[0, 12.5, 11]} s={[5, 5, 5]} />
      <Peca geo="bola" cor="#e8b896" p={[0, 10.6, 15]} s={[3.4, 2.8, 2.6]} />
      <Olhos y={14} z={15} abre={2.4} />
      <Peca geo="cone" cor="#fff6dc" p={[-6.4, 17, 12]} s={[1.6, 7, 1.6]} r={[0.5, 0, 0.7]} />
      <Peca geo="cone" cor="#fff6dc" p={[6.4, 17, 12]} s={[1.6, 7, 1.6]} r={[0.5, 0, -0.7]} />
      <Peca geo="rosca" cor={OURO} p={[0, 9, 17]} s={1.6} />
    </group>
  );
}

export const TROPAS: Record<TipoTropa, (p: Props) => ReactNode> = {
  cavaleiro: Cavaleiro,
  arqueira: Arqueira,
  gigante: Gigante,
  esqueleto: Esqueleto,
  bombardeiro: Bombardeiro,
  ogro: Ogro,
  dragao: Dragao,
  mago: Mago,
  touro: Touro,
};
