import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { TEMPO_SURGIR } from '../../game/config.ts';
import { seuHeroi } from '../../game/herois.ts';
import type { Combatente, Lado, TipoCombatente } from '../../game/tipos.ts';
import { useMundo } from '../../hooks/useMundo.ts';
import { ALTURA_DE_VOO, paraCena, vetorNaCena } from './coords.ts';
import { GEO } from './geometrias.ts';
import { Canhao, Ruinas, TorreGuarda, TorreRei } from './modelos/Torres.tsx';
import { TROPAS } from './modelos/Tropas.tsx';

export function Modelo({ tipo, lado }: { tipo: TipoCombatente; lado: Lado }) {
  if (tipo === 'torreGuarda') return <TorreGuarda lado={lado} />;
  if (tipo === 'torreRei') return <TorreRei lado={lado} />;
  if (tipo === 'canhao') return <Canhao lado={lado} />;
  const Tropa = TROPAS[tipo];
  return <Tropa lado={lado} />;
}

const ESCALA_DA_TROPA = 1.3; // só no desenho: lido melhor de longe; a colisão usa o raio da ficha
const ESCALA_DO_PERSONAGEM = 1.5;
const COR_DO_ANEL: Record<Lado, string> = { azul: '#4f9cff', vermelho: '#f2554a' };
const DURACAO_DO_GOLPE = 0.25;
// Vai e volta: 0 → 1 → 0 durante o golpe
function balancoDoGolpe(c: Combatente): number {
  return c.golpe < DURACAO_DO_GOLPE ? Math.sin((c.golpe / DURACAO_DO_GOLPE) * Math.PI) : 0;
}
// Gira pelo caminho mais curto
function girarAte(obj: THREE.Object3D, alvo: number, dt: number): void {
  const dif = Math.atan2(Math.sin(alvo - obj.rotation.y), Math.cos(alvo - obj.rotation.y));
  obj.rotation.y += dif * Math.min(1, dt * 12);
}

const Tropa = memo(function Tropa({ c }: { c: Combatente }) {
  const seu = !!c.heroi && seuHeroi()?.combatente === c;
  const grupo = useRef<THREE.Group>(null),
    corpo = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    if (!grupo.current || !corpo.current) return;
    const t = clock.elapsedTime * (6 + c.ficha.velocidade * 0.14) + c.id;
    const surgiu = 1 - Math.max(0, c.surgindo) / TEMPO_SURGIR;
    const voo = c.ficha.voa ? ALTURA_DE_VOO + Math.sin(t * 0.4) * 2 : 0;
    const queda = (1 - Math.min(1, surgiu * 4)) * 60; // cai do céu ao ser colocada
    vetorNaCena(grupo.current.position, c.x, c.y, voo + queda);
    girarAte(grupo.current, c.direcao, dt);
    // andando, pula e balança; batendo, se joga para a frente
    const anda = c.andando && !c.ficha.voa ? 1 : 0;
    corpo.current.position.y = Math.abs(Math.sin(t)) * 2.4 * anda;
    corpo.current.rotation.z = Math.sin(t) * 0.1 * anda;
    corpo.current.rotation.x = balancoDoGolpe(c) * (c.ficha.projetil ? -0.25 : 0.55);
    if (c.ficha.voa) {
      const bate = Math.sin(clock.elapsedTime * 11 + c.id) * 0.5;
      const esquerda = corpo.current.getObjectByName('asaEsquerda'),
        direita = corpo.current.getObjectByName('asaDireita');
      if (esquerda && direita) {
        esquerda.rotation.z = -bate;
        direita.rotation.z = bate;
      }
    }
  });
  return (
    <group ref={grupo} position={paraCena(c.x, c.y)} rotation-y={c.direcao}>
      {c.heroi && (
        <mesh geometry={GEO.anel} scale={c.ficha.raio * (seu ? 2.1 : 1.6)} position-y={1.4 - (c.ficha.voa ? ALTURA_DE_VOO : 0)}>
          <meshBasicMaterial color={seu ? '#ffe45c' : COR_DO_ANEL[c.lado]} transparent opacity={0.95} depthWrite={false} />
        </mesh>
      )}
      <group ref={corpo} scale={c.heroi ? ESCALA_DO_PERSONAGEM : ESCALA_DA_TROPA}>
        <Modelo tipo={c.tipo} lado={c.lado} />
      </group>
    </group>
  );
});

// Torres e canhão: só o topo gira para o alvo
const Construcao = memo(function Construcao({ c }: { c: Combatente }) {
  const grupo = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const topo = grupo.current?.getObjectByName('topo');
    if (!grupo.current || !topo) return;
    girarAte(topo, c.direcao, dt);
    grupo.current.scale.y = 1 - balancoDoGolpe(c) * 0.04;
    if (c.ficha.duracao) grupo.current.scale.setScalar(1 - Math.max(0, c.surgindo) * 0.6);
  });
  return (
    <group ref={grupo} position={paraCena(c.x, c.y)}>
      <Modelo tipo={c.tipo} lado={c.lado} />
    </group>
  );
});

export default function Combatentes() {
  const { combatentes, ruinas } = useMundo();
  return (
    <>
      {combatentes.map(c => (c.ficha.classe === 'tropa' ? <Tropa key={c.id} c={c} /> : <Construcao key={c.id} c={c} />))}
      {ruinas.map(r => (
        <group key={r.id} position={paraCena(r.x, r.y)}>
          <Ruinas lado={r.lado} tipo={r.tipo} />
        </group>
      ))}
    </>
  );
}
