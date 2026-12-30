import type { ThreeElements } from '@react-three/fiber';
import { GEO, type NomeGeo } from './geometrias.ts';
import { material, useFantasma } from './materiais.ts';

type Vetor = [number, number, number];
interface Props extends Omit<ThreeElements['mesh'], 'geometry' | 'material' | 'position' | 'scale' | 'rotation'> {
  geo?: NomeGeo;
  cor: string;
  p?: Vetor;
  s?: number | Vetor;
  r?: Vetor;
  brilho?: number;
  sombra?: boolean;
}

// Uma peça low-poly: <Peca geo="caixa" cor="#a06a35" p={[x, y, z]} s={[w, h, d]} />
export default function Peca({ geo = 'caixa', cor, p = [0, 0, 0], s = 1, r = [0, 0, 0], brilho = 0, sombra = true, ...props }: Props) {
  const fantasma = useFantasma();
  return (
    <mesh
      geometry={GEO[geo]}
      material={material(cor, { fantasma, brilho })}
      position={p}
      scale={s}
      rotation={r}
      castShadow={sombra && !fantasma}
      receiveShadow={!fantasma}
      {...props}
    />
  );
}
