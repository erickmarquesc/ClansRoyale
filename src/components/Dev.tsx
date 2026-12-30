import { useState } from 'react';
import { alternarColisao, alternarElixirInfinito, alternarControlarMembro, alternarPilotoAzul, pularTempo, simularMembro } from '../game/dev.ts';
import { useMundo } from '../hooks/useMundo.ts';

// Botão "dev" no canto inferior direito (só no npm run dev)
export default function Dev() {
  const { dev, pilotos, semente, partida, sala } = useMundo();
  const [aberto, setAberto] = useState(false);
  if (!import.meta.env.DEV) return null;
  const naSala = partida.fase === 'sala';
  const opcoes: [string, boolean, () => void][] = naSala
    ? [
        ['Simular membro', false, simularMembro],
        ...(sala?.dono === null ? [['Controlar o 1º membro', sala.voce !== 'rei', alternarControlarMembro] as [string, boolean, () => void]] : []),
      ]
    : [
        ['Elixir infinito', dev.elixirInfinito, alternarElixirInfinito],
        ['Colisão', dev.colisao, alternarColisao],
        ['Computador no azul', !!pilotos.azul, alternarPilotoAzul],
        ['Pular 30 s', false, () => pularTempo(30)],
      ];
  return (
    <div className={`fixed left-2 z-30 flex items-start gap-1 text-xs ${naSala ? 'bottom-2 flex-col' : 'top-24 flex-col-reverse'}`}>
      {aberto && (
        <div className="flex flex-col gap-1 rounded-md bg-black/70 p-2">
          {opcoes.map(([nome, ligado, acao]) => (
            <button
              key={nome}
              type="button"
              className={`cursor-pointer rounded border border-white/40 px-2 py-1 text-left ${ligado ? 'bg-[#8fd16a] text-black' : ''}`}
              onClick={acao}
            >
              {nome}
            </button>
          ))}
          <span className="opacity-70">semente {semente}</span>
        </div>
      )}
      <button type="button" className="cursor-pointer rounded bg-black/60 px-2 py-1" onClick={() => setAberto(!aberto)}>
        dev
      </button>
    </div>
  );
}
