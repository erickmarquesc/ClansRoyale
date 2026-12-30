import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TEMPO_SURGIR } from '../../game/config.ts';
import { emJogo } from '../../game/partida.ts';
import { seuHeroi } from '../../game/herois.ts';
import { mundo } from '../../game/mundo.ts';
import type { Combatente, Lado, TipoCombatente } from '../../game/tipos.ts';
import { vetorNaCena } from './coords.ts';

// Desenha num canvas 2D por cima da cena: barras de vida, relógio de quem está surgindo e avisos.
// Cada item tem uma posição no mundo (x, altura, y) que é projetada na tela a cada quadro.
type Projetor = (x: number, altura: number, y: number) => { x: number; y: number } | null;
const v = new THREE.Vector3();
const COR: Record<Lado, string> = { azul: '#4f9cff', vermelho: '#f2554a' };
const FONTE = "'Lilita One', system-ui, sans-serif";
const ALTURA_DA_BARRA: Partial<Record<TipoCombatente, number>> = {
  gigante: 60,
  dragao: 68,
  torreGuarda: 70,
  torreRei: 84,
  esqueleto: 25,
  ogro: 44,
  canhao: 30,
};

function escrever(ctx: CanvasRenderingContext2D, msg: string, x: number, y: number, tam: number, cor: string): void {
  ctx.font = `${tam}px ${FONTE}`;
  ctx.textAlign = 'center';
  ctx.lineWidth = Math.max(2.5, tam / 5);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(25,15,10,0.9)';
  ctx.strokeText(msg, x, y);
  ctx.fillStyle = cor;
  ctx.fillText(msg, x, y);
}
function barra(ctx: CanvasRenderingContext2D, x: number, y: number, larg: number, alt: number, parte: number, cor: string): void {
  ctx.fillStyle = 'rgba(25,15,10,0.85)';
  ctx.beginPath();
  ctx.roundRect(x - larg / 2 - 1.5, y - 1.5, larg + 3, alt + 3, 3);
  ctx.fill();
  ctx.fillStyle = cor;
  ctx.fillRect(x - larg / 2, y, larg * Math.max(0, Math.min(1, parte)), alt);
}
function relogio(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, parte: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#fff8e6';
  ctx.fill();
  ctx.lineWidth = r / 4;
  ctx.strokeStyle = '#c98a34';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, r * 0.8, -Math.PI / 2, -Math.PI / 2 + parte * Math.PI * 2);
  ctx.fillStyle = '#e8483f';
  ctx.fill();
}

function vidaDe(ctx: CanvasRenderingContext2D, proj: Projetor, c: Combatente, escala: number): void {
  const p = proj(c.x, ALTURA_DA_BARRA[c.tipo] ?? 40, c.y);
  if (!p) return;
  const torre = c.ficha.classe === 'torre';
  if (c.surgindo > 0) {
    relogio(ctx, p.x, p.y, 8 * escala, 1 - c.surgindo / TEMPO_SURGIR);
    return;
  }
  const inteira = c.vida >= c.ficha.vida;
  if (inteira && !c.heroi && (c.tipo === 'esqueleto' || c.tipo === 'torreRei')) return; // menos poluição na tela
  const larg = (torre ? 52 : Math.max(18, c.ficha.raio * 2.4)) * escala;
  barra(ctx, p.x, p.y, larg, (torre ? 6 : 4) * escala, c.vida / c.ficha.vida, COR[c.lado]);
  if (c.heroi) escrever(ctx, c.heroi, p.x, p.y - 4, Math.max(9, 10 * escala), seuHeroi()?.combatente === c ? '#ffe45c' : '#ffffff');
  if (torre) escrever(ctx, String(Math.ceil(c.vida)), p.x, p.y - 3, Math.max(10, 12 * escala), '#ffffff');
}

function desenhar(ctx: CanvasRenderingContext2D, proj: Projetor): void {
  // tamanho dos rótulos acompanha o tamanho da arena na tela
  const a = proj(0, 0, 320),
    b = proj(360, 0, 320);
  const escala = a && b ? Math.max(0.75, Math.min(1.5, (b.x - a.x) / 360)) : 1;
  if (emJogo()) for (const c of mundo.combatentes) vidaDe(ctx, proj, c, escala);
  for (const t of mundo.textos) {
    const p = proj(t.x, 20, t.y);
    if (!p) continue;
    ctx.globalAlpha = Math.min(1, t.vida * 2);
    escrever(ctx, t.msg, p.x, p.y, 18, t.cor);
  }
  ctx.globalAlpha = 1;
}

export default function Rotulos({ canvasRef }: { canvasRef: RefObject<HTMLCanvasElement | null> }) {
  useFrame(({ camera, size, viewport }) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { dpr } = viewport;
    const w = Math.round(size.width * dpr),
      h = Math.round(size.height * dpr);
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    desenhar(ctx, (x, altura, y) => {
      vetorNaCena(v, x, y, altura).project(camera);
      return v.z > 1 ? null : { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height };
    });
  });
  return null;
}
