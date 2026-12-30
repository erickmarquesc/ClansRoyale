import { useEffect } from 'react';
import { elixirEmDobro } from '../game/baralho.ts';
import { CARTAS, PERSONAGENS } from '../game/cartas.ts';
import { ELIXIR_MAX, NOMES_DOS_LADOS } from '../game/config.ts';
import { clicar, moverPonteiro, teclaPressionada, teclaSolta } from '../game/jogo.ts';
import { emJogo } from '../game/partida.ts';
import { seuHeroi } from '../game/herois.ts';
import { voceEORei } from '../game/sala.ts';
import type { Lado } from '../game/tipos.ts';
import { alternarCarta, alternarPausa, selecionarCarta } from '../game/ui.ts';
import { useMundo } from '../hooks/useMundo.ts';
import { usePiscar } from '../hooks/usePiscar.ts';
import { arraste, pontoNaArena } from './cena/gestos.ts';
import { useMiniatura } from './cena/Miniaturas.tsx';
import { Botao, Carta, Coroa, Gota, Moldura } from './ui/index.ts';

// ===================== Relógio e placar =====================
function formatarTempo(segundos: number): string {
  const s = Math.ceil(segundos);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function Relogio() {
  const { partida } = useMundo();
  const prorrogacao = partida.fase === 'prorrogacao';
  const urgente = prorrogacao || partida.tempo <= 10;
  return (
    <div className="rounded-lg bg-black/55 px-3 py-1 text-center">
      <div className="texto-jogo text-xs text-[#ffe9b0]">{prorrogacao ? 'Prorrogação' : 'Tempo'}</div>
      <div className={`texto-jogo text-2xl leading-none ${urgente ? 'text-[#ff9a8a]' : ''}`} role="timer">
        {prorrogacao && '+'}
        {formatarTempo(partida.tempo)}
      </div>
      {elixirEmDobro() && <div className="texto-jogo mt-1 text-xs text-[#f8b0ff]">Elixir 2×</div>}
    </div>
  );
}
function Coroas({ lado }: { lado: Lado }) {
  const { jogadores } = useMundo();
  return (
    <div className="flex flex-col items-center rounded-lg bg-black/45 px-2 py-1" aria-label={`Coroas: ${NOMES_DOS_LADOS[lado]}`}>
      <Coroa lado={lado} tamanho={32} />
      <span className="texto-jogo text-2xl leading-none">{jogadores[lado].coroas}</span>
    </div>
  );
}

// ===================== Mão =====================
// Duas formas de jogar: tocar na carta e depois na arena, ou arrastar a carta até a arena.
const ARRASTE_MINIMO = 12; // pixels: menos que isto é só um toque

function pegarCarta(e: React.PointerEvent, indice: number): void {
  if (e.button > 0) return;
  arraste.atual = { indice, x: e.clientX, y: e.clientY, andou: false };
}
function useArraste(): void {
  useEffect(() => {
    const aoMover = (e: PointerEvent) => {
      const a = arraste.atual;
      if (!a) return;
      if (!a.andou && Math.hypot(e.clientX - a.x, e.clientY - a.y) > ARRASTE_MINIMO) {
        a.andou = true;
        selecionarCarta(a.indice);
      }
      if (a.andou) moverPonteiro(pontoNaArena(e.clientX, e.clientY));
    };
    const aoSoltar = (e: PointerEvent) => {
      const a = arraste.atual;
      arraste.atual = null;
      if (!a?.andou) return;
      // soltou em cima da mão: desistiu
      const naMao = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-mao]');
      const p = naMao ? null : pontoNaArena(e.clientX, e.clientY);
      if (p) clicar(p);
      else moverPonteiro(null);
      selecionarCarta(null);
    };
    const aoCancelar = () => {
      if (arraste.atual?.andou) selecionarCarta(null);
      arraste.atual = null;
    };
    window.addEventListener('pointermove', aoMover);
    window.addEventListener('pointerup', aoSoltar);
    window.addEventListener('pointercancel', aoCancelar);
    return () => {
      window.removeEventListener('pointermove', aoMover);
      window.removeEventListener('pointerup', aoSoltar);
      window.removeEventListener('pointercancel', aoCancelar);
    };
  }, []);
}

function Mao() {
  const { jogadores, ui } = useMundo();
  const { mao, fila, elixir } = jogadores.azul;
  useArraste();
  return (
    <div className="flex items-end gap-2.5">
      <div className="flex flex-col items-center gap-0.5 self-center">
        <span className="texto-jogo text-xs">Próxima</span>
        <Carta id={fila[0]} semNome disabled tabIndex={-1} className="w-11" />
      </div>
      {mao.map((id, i) => {
        const carga = Math.min(1, elixir / CARTAS[id].custo);
        return (
          <Carta
            key={id}
            id={id}
            carga={carga}
            estado={ui.selecionada === i ? 'ativa' : carga < 1 ? 'apagada' : 'pronta'}
            className="w-[clamp(3.7rem,17vw,5.2rem)] touch-none"
            title={`${CARTAS[id].descricao} (tecla ${i + 1})`}
            onPointerDown={e => pegarCarta(e, i)}
            onClick={() => alternarCarta(i)}
          />
        );
      })}
    </div>
  );
}

function BarraDeElixir() {
  const { jogadores, ui } = useMundo();
  const { elixir } = jogadores.azul;
  const faltou = usePiscar(ui.semElixir);
  return (
    <div
      className={`mt-3.5 flex items-center ${faltou ? 'tremer' : ''}`}
      role="meter"
      aria-label="Elixir"
      aria-valuemin={0}
      aria-valuemax={ELIXIR_MAX}
      aria-valuenow={Math.floor(elixir)}
    >
      <div className="z-10 -mr-3">
        <Gota tamanho={34}>{Math.floor(elixir)}</Gota>
      </div>
      <div className="relative h-5 flex-1 overflow-hidden rounded-md border-2 border-[#2a1608] bg-[#2b1236]">
        <div
          className="barra-elixir h-full origin-left transition-transform duration-100 ease-linear"
          style={{ transform: `scaleX(${elixir / ELIXIR_MAX})` }}
        />
        <div className="absolute inset-0 flex">
          {Array.from({ length: ELIXIR_MAX }, (_, i) => (
            <span key={i} className="flex-1 border-r border-black/35 last:border-0" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ===================== Seu personagem =====================
// Quem joga como membro vê a própria vida no lugar das cartas
function PainelDoPersonagem() {
  useMundo();
  const heroi = seuHeroi();
  const imagem = useMiniatura(`personagem:${heroi?.personagem ?? 'cavaleiro'}`);
  if (!heroi) return null;
  const { nome, ficha } = PERSONAGENS[heroi.personagem];
  const vida = heroi.combatente?.vida ?? 0;
  return (
    <div className="flex w-[min(24rem,86vw)] items-center gap-3 py-1">
      <span
        className={`relative h-20 w-[4.2rem] shrink-0 overflow-hidden rounded-lg border-[3px] border-[#f0bd4e] bg-gradient-to-b from-[#7fb6e8] to-[#2f5f9c] ${heroi.combatente ? '' : 'grayscale'}`}
      >
        {imagem && <img src={imagem} alt="" className="h-full w-full object-contain" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="texto-jogo truncate text-lg leading-tight">{heroi.nome}</div>
        <div className="text-sm text-[#f3dcae]">{nome}</div>
        {heroi.combatente ? (
          <div
            className="relative mt-1 h-5 overflow-hidden rounded-md border-2 border-[#2a1608] bg-[#3a1512]"
            role="meter"
            aria-label="Vida"
            aria-valuemin={0}
            aria-valuemax={ficha.vida}
            aria-valuenow={Math.ceil(vida)}
          >
            <div className="h-full origin-left bg-[#6fc244]" style={{ transform: `scaleX(${vida / ficha.vida})` }} />
            <span className="texto-jogo absolute inset-0 text-center text-xs leading-4">{Math.ceil(vida)}</span>
          </div>
        ) : (
          <div className="texto-jogo mt-1 text-base text-[#ffb0a0]">Volta em {Math.ceil(heroi.renascer)} s</div>
        )}
      </div>
      <Botao
        className="touch-none px-3! py-4! text-lg"
        disabled={!heroi.combatente}
        title="Atacar (Espaço)"
        onPointerDown={() => teclaPressionada(' ')}
        onPointerUp={() => teclaSolta(' ')}
        onPointerLeave={() => teclaSolta(' ')}
        onPointerCancel={() => teclaSolta(' ')}
      >
        Atacar
      </Botao>
    </div>
  );
}

// ===================== Montagem =====================
export function HudPadrao() {
  const { ui, aviso } = useMundo();
  if (!emJogo()) return null;
  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 flex items-start justify-between p-2">
        <div>
          <div className="texto-jogo text-lg text-[#ff9a90]">{NOMES_DOS_LADOS.vermelho}</div>
          <Botao variante="madeira" className="pointer-events-auto mt-1 px-2.5! py-0.5! text-sm" onClick={alternarPausa} title="Pausar (P)">
            Pausa
          </Botao>
        </div>
        <Relogio />
      </div>
      <div className="pointer-events-none fixed top-[36%] right-2 flex flex-col gap-2">
        <Coroas lado="vermelho" />
        <Coroas lado="azul" />
      </div>
      {aviso && (
        <div className="pointer-events-none fixed inset-x-0 top-[34%] text-center" role="status">
          <span key={aviso.msg} className="aviso texto-ouro inline-block text-5xl">
            {aviso.msg}
          </span>
        </div>
      )}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center">
        <Moldura data-mao className="pointer-events-auto rounded-b-none px-4 pt-3 pb-2.5">
          {voceEORei() ? (
            <>
              <Mao />
              <BarraDeElixir />
            </>
          ) : (
            <PainelDoPersonagem />
          )}
        </Moldura>
      </div>
      {ui.pausado && <Pausa />}
    </>
  );
}

function Pausa() {
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/55">
      <Moldura className="placa-entrada px-8 pt-8 pb-6 text-center" role="dialog" aria-label="Jogo pausado">
        <Moldura.Placa>Pausado</Moldura.Placa>
        <Botao className="text-xl" onClick={alternarPausa} autoFocus>
          Continuar
        </Botao>
      </Moldura>
    </div>
  );
}
