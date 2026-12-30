import type { ReactNode } from 'react';
import type { IdFeitico } from '../../../game/tipos.ts';
import Peca from '../Peca.tsx';

// Ilustrações das cartas de feitiço (na arena eles são desenhados em Disparos.tsx)
function BolaDeFogo() {
  return (
    <group>
      <Peca geo="bola" cor="#ff7a22" s={11} brilho={0.8} />
      <Peca geo="bola" cor="#ffd24a" p={[2, -1, 6]} s={7.5} brilho={0.9} />
      <Peca geo="cone" cor="#e8483f" p={[-9, 9, -6]} s={[8, 18, 8]} r={[-0.5, 0, 0.8]} brilho={0.5} />
      <Peca geo="cone" cor="#ffb43a" p={[-4, 12, -6]} s={[5, 14, 5]} r={[-0.5, 0, 0.5]} brilho={0.7} />
    </group>
  );
}
function ChuvaDeFlechas() {
  return (
    <group rotation-z={-0.35}>
      {[-9, 0, 9].map((x, i) => (
        <group key={x} position={[x, i === 1 ? -4 : 3, i === 1 ? 5 : 0]}>
          <Peca geo="cilindro" cor="#c98a48" s={[1, 24, 1]} />
          <Peca geo="cone" cor="#e4ebf2" p={[0, -14, 0]} s={[3, 6, 3]} r={[Math.PI, 0, 0]} />
          <Peca cor="#e8483f" p={[0, 11, 0]} s={[6, 6, 1]} />
          <Peca cor="#e8483f" p={[0, 11, 0]} s={[1, 6, 6]} />
        </group>
      ))}
    </group>
  );
}
export const FEITICOS: Record<IdFeitico, () => ReactNode> = { bolaDeFogo: BolaDeFogo, chuvaDeFlechas: ChuvaDeFlechas };
