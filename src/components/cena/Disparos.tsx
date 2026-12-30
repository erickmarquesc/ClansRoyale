import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mundo } from '../../game/mundo.ts';
import type { Efeito, Feitico, Projetil, TipoEfeito, TipoProjetil } from '../../game/tipos.ts';
import { ALTURA_DE_VOO, vetorNaCena } from './coords.ts';
import { GEO } from './geometrias.ts';
import { material } from './materiais.ts';

// ===================== Projéteis, feitiços e efeitos =====================
// São muitos e duram pouco: em vez de criar componentes, um número fixo de malhas
// é reaproveitado a cada quadro, sem renderizar o React.
const MAX_PROJETEIS = 90,
  MAX_EFEITOS = 70,
  FLECHAS_DA_CHUVA = 26;

const VISUAL: Record<TipoProjetil, { geo: THREE.BufferGeometry; mat: THREE.Material; s: [number, number, number]; arco: number }> = {
  flecha: { geo: GEO.caixa, mat: material('#fff3d0', { brilho: 0.3 }), s: [1.4, 1.4, 13], arco: 0.1 },
  bomba: { geo: GEO.bola, mat: material('#2b2f3a'), s: [4.5, 4.5, 4.5], arco: 0.45 },
  bala: { geo: GEO.bola, mat: material('#3a3f4b'), s: [4.2, 4.2, 4.2], arco: 0.06 },
  magia: { geo: GEO.bola, mat: material('#d08bff', { brilho: 1 }), s: [4.6, 4.6, 6], arco: 0.05 },
  bafo: { geo: GEO.bola, mat: material('#ff8a2a', { brilho: 1 }), s: [4.4, 4.4, 7], arco: 0 },
};
const COR_DO_EFEITO: Record<TipoEfeito, string> = {
  explosao: '#ffb43a',
  fogo: '#ff7a22',
  magia: '#c77bff',
  poeira: '#e8dcc0',
  impacto: '#fff6cf',
};

const adiante = new THREE.Vector3();
// Posição no arco da trajetória (t de 0 a 1)
function noArco(v: THREE.Vector3, p: Projetil, t: number): THREE.Vector3 {
  const distancia = Math.hypot(p.destino.x - p.origem.x, p.destino.y - p.origem.y);
  const chegada = p.alvo.ficha.voa ? ALTURA_DE_VOO + 10 : p.alvo.ficha.classe === 'torre' ? 26 : 10;
  const h = p.origem.altura + (chegada - p.origem.altura) * t + Math.sin(t * Math.PI) * distancia * VISUAL[p.tipo].arco;
  return vetorNaCena(v, p.origem.x + (p.destino.x - p.origem.x) * t, p.origem.y + (p.destino.y - p.origem.y) * t, h);
}
function mostrarProjetil(m: THREE.Mesh, p: Projetil): void {
  const { geo, mat, s } = VISUAL[p.tipo];
  const t = Math.min(1, p.tempo / p.duracao);
  m.geometry = geo;
  m.material = mat;
  m.scale.set(...s);
  noArco(m.position, p, t);
  m.lookAt(noArco(adiante, p, t + 0.05));
}

function mostrarEfeito(m: THREE.Mesh, e: Efeito): void {
  const t = e.tempo / e.duracao;
  const mat = m.material as THREE.MeshBasicMaterial;
  mat.color.set(COR_DO_EFEITO[e.tipo]);
  mat.opacity = 0.75 * (1 - t);
  const r = e.raio * (0.35 + 0.65 * Math.sqrt(t));
  vetorNaCena(m.position, e.x, e.y, e.altura);
  m.scale.set(r, r * (e.tipo === 'poeira' ? 0.3 : 0.6), r);
}

function mostrarFeiticos(grupo: THREE.Group, feiticos: Feitico[]): void {
  const [bola, ...flechas] = grupo.children;
  const fogo = feiticos.find(f => f.id === 'bolaDeFogo');
  bola.visible = !!fogo;
  if (fogo) {
    const t = fogo.tempo / fogo.duracao;
    const { origem } = fogo;
    vetorNaCena(
      bola.position,
      origem.x + (fogo.x - origem.x) * t,
      origem.y + (fogo.y - origem.y) * t,
      60 * (1 - t) + Math.sin(t * Math.PI) * 130 + 6,
    );
    bola.rotation.set(t * 9, t * 6, 0);
  }
  const chuva = feiticos.find(f => f.id === 'chuvaDeFlechas');
  flechas.forEach((f, i) => {
    f.visible = !!chuva;
    if (!chuva) return;
    // espalhadas em espiral dentro do círculo; caem quase na vertical
    const a = i * 2.4,
      r = 72 * Math.sqrt(i / FLECHAS_DA_CHUVA);
    const falta = 1 - chuva.tempo / chuva.duracao;
    const recuo = (chuva.lado === 'azul' ? 1 : -1) * falta * 190;
    vetorNaCena(f.position, chuva.x + Math.cos(a) * r, chuva.y + Math.sin(a) * r + recuo, 8 + falta * (260 + (i % 5) * 14));
    vetorNaCena(adiante, chuva.x + Math.cos(a) * r, chuva.y + Math.sin(a) * r, 0);
    f.lookAt(adiante);
  });
}

function atualizarReserva<T>(grupo: THREE.Group, itens: T[], mostrar: (m: THREE.Mesh, item: T) => void): void {
  grupo.children.forEach((m, i) => {
    m.visible = i < itens.length;
    if (m.visible) mostrar(m as THREE.Mesh, itens[i]);
  });
}

export default function Disparos() {
  const projeteis = useRef<THREE.Group>(null),
    efeitos = useRef<THREE.Group>(null),
    feiticos = useRef<THREE.Group>(null);
  // cada efeito some no seu ritmo, então cada malha tem o próprio material
  const materiais = useMemo(
    () => Array.from({ length: MAX_EFEITOS }, () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })),
    [],
  );
  useFrame(() => {
    if (projeteis.current) atualizarReserva(projeteis.current, mundo.projeteis, mostrarProjetil);
    if (efeitos.current) atualizarReserva(efeitos.current, mundo.efeitos, mostrarEfeito);
    if (feiticos.current) mostrarFeiticos(feiticos.current, mundo.feiticos);
  });
  return (
    <>
      <group ref={projeteis}>
        {Array.from({ length: MAX_PROJETEIS }, (_, i) => (
          <mesh key={i} visible={false} geometry={GEO.bola} castShadow />
        ))}
      </group>
      <group ref={efeitos}>
        {materiais.map((m, i) => (
          <mesh key={i} visible={false} geometry={GEO.bolaLisa} material={m} />
        ))}
      </group>
      <group ref={feiticos}>
        <mesh visible={false} geometry={GEO.bola} material={material('#ff7a22', { brilho: 1 })} scale={15} castShadow />
        {Array.from({ length: FLECHAS_DA_CHUVA }, (_, i) => (
          <mesh key={i} visible={false} geometry={GEO.caixa} material={material('#ffe7b0', { brilho: 0.3 })} scale={[1.8, 1.8, 20]} castShadow />
        ))}
      </group>
    </>
  );
}
