import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { territorio } from '../../game/arena.ts';
import { CARTAS, FICHAS } from '../../game/cartas.ts';
import { ARENA } from '../../game/config.ts';
import { formacao, motivoNaoColocar } from '../../game/jogadas.ts';
import { mundo } from '../../game/mundo.ts';
import { useMundo } from '../../hooks/useMundo.ts';
import { Modelo } from './Combatentes.tsx';
import { paraCena, vetorNaCena } from './coords.ts';
import { GEO } from './geometrias.ts';
import { FantasmaContext } from './materiais.ts';

// ===================== Prévia da carta escolhida =====================
const PODE = new THREE.Color('#ffffff'),
  NAO_PODE = new THREE.Color('#ff5040');

// Escurece de vermelho a parte da arena onde a tropa não pode cair
function CampoProibido() {
  const { ruinas } = useMundo();
  const forma = new THREE.Shape([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(ARENA.w, 0),
    new THREE.Vector2(ARENA.w, ARENA.h),
    new THREE.Vector2(0, ARENA.h),
  ]);
  for (const { x, y, w, h } of territorio('azul')) {
    // encostado na borda, o buraco recua um pouco para não cruzar o contorno
    const x1 = Math.max(x, 0.1),
      x2 = Math.min(x + w, ARENA.w - 0.1),
      y2 = Math.min(y + h, ARENA.h - 0.1);
    forma.holes.push(new THREE.Path([new THREE.Vector2(x1, y), new THREE.Vector2(x1, y2), new THREE.Vector2(x2, y2), new THREE.Vector2(x2, y)]));
  }
  return (
    <mesh key={ruinas.length} rotation-x={Math.PI / 2} position={paraCena(0, 0, 1.2)}>
      <shapeGeometry args={[forma]} />
      <meshBasicMaterial color="#e03a2c" transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function PreviaDaCarta({ indice }: { indice: number }) {
  const id = mundo.jogadores.azul.mao[indice];
  const carta = CARTAS[id];
  const grupo = useRef<THREE.Group>(null),
    alcance = useRef<THREE.MeshBasicMaterial>(null),
    borda = useRef<THREE.MeshBasicMaterial>(null);
  const raio =
    carta.tipo === 'feitico' ? carta.raio : carta.tipo === 'construcao' ? FICHAS[carta.combatente].alcance : FICHAS[carta.combatente].raio * 1.8;

  useFrame(() => {
    const p = mundo.ponteiro;
    if (!grupo.current || !alcance.current || !borda.current) return;
    grupo.current.visible = !!p;
    if (!p) return;
    vetorNaCena(grupo.current.position, p.x, p.y);
    const cor = motivoNaoColocar('azul', id, p) ? NAO_PODE : PODE;
    alcance.current.color.copy(cor);
    borda.current.color.copy(cor);
  });
  return (
    <>
      {carta.tipo !== 'feitico' && <CampoProibido />}
      <group ref={grupo} visible={false}>
        <mesh geometry={GEO.disco} scale={raio} position-y={1.6}>
          <meshBasicMaterial ref={alcance} transparent opacity={0.3} depthWrite={false} />
        </mesh>
        <mesh geometry={GEO.anel} scale={raio} position-y={1.8}>
          <meshBasicMaterial ref={borda} transparent opacity={0.9} depthWrite={false} />
        </mesh>
        {carta.tipo !== 'feitico' && (
          <FantasmaContext.Provider value>
            {formacao(carta.quantidade, FICHAS[carta.combatente].raio).map((d, i) => (
              <group key={i} position={[d.x, 0, d.y]} rotation-y={Math.PI}>
                <Modelo tipo={carta.combatente} lado="azul" />
              </group>
            ))}
          </FantasmaContext.Provider>
        )}
      </group>
    </>
  );
}

// Modo dev: círculos de colisão
function Colisao() {
  const { combatentes } = useMundo();
  return combatentes.map(c => (
    <mesh key={c.id} geometry={GEO.anel} scale={c.ficha.raio} position={paraCena(c.x, c.y, 2)}>
      <meshBasicMaterial color={c.ficha.velocidade ? '#ffffff' : '#ff4030'} depthTest={false} transparent />
    </mesh>
  ));
}

export default function Previas() {
  const { ui, dev } = useMundo();
  return (
    <>
      {ui.selecionada !== null && <PreviaDaCarta key={ui.selecionada} indice={ui.selecionada} />}
      {dev.colisao && <Colisao />}
    </>
  );
}
