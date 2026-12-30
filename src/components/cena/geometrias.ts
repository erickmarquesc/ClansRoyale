import * as THREE from 'three';

// Geometrias unitárias compartilhadas; o tamanho vem do scale
export const GEO = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  cilindro: new THREE.CylinderGeometry(1, 1, 1, 10),
  octogono: new THREE.CylinderGeometry(1, 1, 1, 8).rotateY(Math.PI / 8), // face reta virada para +Z
  tronco: new THREE.CylinderGeometry(0.8, 1, 1, 8),
  vaso: new THREE.CylinderGeometry(1, 0.7, 1, 8),
  cone: new THREE.ConeGeometry(1, 1, 8),
  piramide: new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4),
  bola: new THREE.IcosahedronGeometry(1, 1),
  bolaLisa: new THREE.IcosahedronGeometry(1, 2),
  meiaBola: new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2),
  rocha: new THREE.DodecahedronGeometry(1, 0),
  rosca: new THREE.TorusGeometry(1, 0.18, 6, 20),
  anel: new THREE.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2),
  disco: new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2),
  quadrado: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
};
export type NomeGeo = keyof typeof GEO;
