import type { Lado, TipoTorre } from '../../../game/tipos.ts';
import Instancias, { type Item } from '../Instancias.tsx';
import Peca from '../Peca.tsx';

// ===================== Torres, canhão e ruínas =====================
const TIME: Record<Lado, { clara: string; escura: string }> = {
  azul: { clara: '#3f8cf0', escura: '#2257a8' },
  vermelho: { clara: '#e8483f', escura: '#a02822' },
};
const PEDRA = '#d5d3cc',
  PEDRA_ESCURA = '#8d8f98',
  OURO = '#f5c84c',
  MADEIRA = '#8a5a2e',
  PELE = '#f2c08e';

// Ameias em volta de um topo quadrado
function ameias(lado: number, y: number, tam: number, cor: string): Item[] {
  const itens: Item[] = [];
  const n = 3;
  for (let i = 0; i <= n; i++) {
    const d = -lado + (2 * lado * i) / n;
    itens.push({ p: [d, y, -lado], s: tam, cor }, { p: [d, y, lado], s: tam, cor });
    if (i > 0 && i < n) itens.push({ p: [-lado, y, d], s: tam, cor }, { p: [lado, y, d], s: tam, cor });
  }
  return itens;
}
const AMEIAS_DA_GUARDA: Record<Lado, Item[]> = {
  azul: ameias(19, 42, 7.5, TIME.azul.clara),
  vermelho: ameias(19, 42, 7.5, TIME.vermelho.clara),
};
const AMEIAS_DO_REI: Record<Lado, Item[]> = {
  azul: ameias(26, 41, 10, TIME.azul.clara),
  vermelho: ameias(26, 41, 10, TIME.vermelho.clara),
};
const CANTOS = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

function Brasao({ y, z, cor, tam = 1 }: { y: number; z: number; cor: string; tam?: number }) {
  return (
    <group position={[0, y, z]} scale={tam}>
      <Peca cor={cor} s={[13, 13, 2]} />
      <Peca cor={OURO} p={[0, -2.5, 1]} s={[8, 3, 1.4]} />
      {[-3, 0, 3].map(x => (
        <Peca key={x} geo="cone" cor={OURO} p={[x, 1, 1]} s={[1.8, 5, 1]} />
      ))}
    </group>
  );
}

export function TorreGuarda({ lado }: { lado: Lado }) {
  const t = TIME[lado];
  return (
    <group>
      <Peca cor={PEDRA_ESCURA} p={[0, 4, 0]} s={[48, 8, 48]} />
      <Peca cor={PEDRA} p={[0, 21, 0]} s={[38, 30, 38]} />
      {CANTOS.map(([x, z]) => (
        <Peca key={`${x}${z}`} cor={PEDRA_ESCURA} p={[x * 18, 20, z * 18]} s={[7, 32, 7]} />
      ))}
      <Peca cor={t.escura} p={[0, 37, 0]} s={[45, 4, 45]} />
      <Peca cor={MADEIRA} p={[0, 39.4, 0]} s={[32, 1, 32]} />
      <Instancias geo="caixa" itens={AMEIAS_DA_GUARDA[lado]} />
      {/* o brasão fica nas duas faces: a câmera vê sempre a de baixo da arena */}
      <Brasao y={20} z={20} cor={t.clara} />
      <group rotation-y={Math.PI}>
        <Brasao y={20} z={20} cor={t.clara} />
      </group>
      <group name="topo" position={[0, 40, 0]}>
        <Peca geo="tronco" cor={t.clara} p={[0, 6, 0]} s={[6.4, 12, 5]} />
        <Peca geo="bola" cor={PELE} p={[0, 17, 0.6]} s={5.4} />
        <Peca geo="meiaBola" cor={t.escura} p={[0, 18, 0]} s={[6.2, 6, 6.2]} />
        <Peca geo="rosca" cor={MADEIRA} p={[4, 10, 8]} s={[4, 9, 4]} r={[0, Math.PI / 2, 0]} />
        <Peca cor="#c9d2dc" p={[4, 10, 9]} s={[0.9, 0.9, 13]} />
      </group>
    </group>
  );
}

export function TorreRei({ lado }: { lado: Lado }) {
  const t = TIME[lado];
  return (
    <group>
      <Peca cor={PEDRA_ESCURA} p={[0, 4, 0]} s={[66, 8, 66]} />
      <Peca cor={PEDRA} p={[0, 20, 0]} s={[54, 28, 54]} />
      {CANTOS.map(([x, z]) => (
        <Peca key={`${x}${z}`} cor={PEDRA_ESCURA} p={[x * 25, 20, z * 25]} s={[10, 32, 10]} />
      ))}
      <Peca cor={t.escura} p={[0, 35, 0]} s={[62, 4, 62]} />
      <Peca cor={MADEIRA} p={[0, 37.6, 0]} s={[46, 1.4, 46]} />
      <Instancias geo="caixa" itens={AMEIAS_DO_REI[lado]} />
      <Brasao y={19} z={28} cor={t.clara} tam={1.4} />
      <group rotation-y={Math.PI}>
        <Brasao y={19} z={28} cor={t.clara} tam={1.4} />
      </group>
      <group name="topo" position={[0, 38, 0]}>
        {/* o rei no trono, com o canhão na frente */}
        <Peca cor={OURO} p={[0, 11, -9]} s={[20, 22, 4]} />
        <Peca geo="vaso" cor={t.clara} p={[0, 9, -2]} s={[9, 13, 7.6]} />
        <Peca geo="bola" cor={PELE} p={[0, 21, -1]} s={7} />
        <Peca cor="#2a2026" p={[-2.6, 22, 5.4]} s={[1.6, 2.4, 1]} sombra={false} />
        <Peca cor="#2a2026" p={[2.6, 22, 5.4]} s={[1.6, 2.4, 1]} sombra={false} />
        <Peca geo="bola" cor="#8a4a1e" p={[0, 17, 4]} s={[6, 4.2, 3.4]} />
        <Peca geo="cilindro" cor={OURO} p={[0, 27, -1]} s={[6, 4, 6]} />
        {[0, 1, 2, 3, 4, 5].map(i => (
          <Peca key={i} geo="cone" cor={OURO} p={[Math.sin((i * Math.PI) / 3) * 5, 31, -1 + Math.cos((i * Math.PI) / 3) * 5]} s={[2, 5, 2]} />
        ))}
        <Peca geo="cilindro" cor="#3a3f4b" p={[0, 7, 16]} s={[5, 18, 5]} r={[Math.PI / 2, 0, 0]} />
        <Peca geo="rosca" cor={OURO} p={[0, 7, 25]} s={5} />
      </group>
    </group>
  );
}

export function Canhao({ lado }: { lado: Lado }) {
  const t = TIME[lado];
  return (
    <group>
      <Peca geo="octogono" cor={MADEIRA} p={[0, 3, 0]} s={[13, 6, 13]} />
      <Peca geo="octogono" cor={t.clara} p={[0, 6.6, 0]} s={[11, 1.6, 11]} />
      <group name="topo" position={[0, 12, 0]}>
        <Peca cor={t.escura} p={[-6.4, 0, 0]} s={[2.4, 9, 10]} />
        <Peca cor={t.escura} p={[6.4, 0, 0]} s={[2.4, 9, 10]} />
        <Peca geo="cilindro" cor="#3a3f4b" p={[0, 3, 4]} s={[5, 21, 5]} r={[Math.PI / 2 - 0.12, 0, 0]} />
        <Peca geo="rosca" cor={OURO} p={[0, 4.3, 14]} s={5} r={[-0.12, 0, 0]} />
      </group>
    </group>
  );
}

const ENTULHO: Item[] = Array.from({ length: 16 }, (_, i) => {
  const a = i * 2.4,
    d = 5 + ((i * 7) % 17);
  const s = 4 + ((i * 5) % 6);
  return { p: [Math.cos(a) * d, s * 0.5, Math.sin(a) * d], s: [s * 1.3, s, s], r: [i, a, i * 0.7], cor: i % 3 ? PEDRA : PEDRA_ESCURA };
});
export function Ruinas({ lado, tipo }: { lado: Lado; tipo: TipoTorre }) {
  const s = tipo === 'torreRei' ? 1.4 : 1;
  return (
    <group scale={s}>
      <Peca cor={PEDRA_ESCURA} p={[0, 1.5, 0]} s={[46, 3, 46]} />
      <Instancias geo="caixa" itens={ENTULHO} />
      <Peca cor={TIME[lado].escura} p={[-8, 6, 9]} s={[20, 3, 6]} r={[0.2, 0.6, 0.3]} />
      <Peca cor={MADEIRA} p={[10, 6, -4]} s={[24, 2.6, 3]} r={[0, -0.7, 0.3]} />
    </group>
  );
}
