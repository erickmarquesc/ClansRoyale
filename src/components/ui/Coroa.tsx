import type { Lado } from '../../game/tipos.ts';

// Coroa da cor do lado; "apagada" para as que ainda não foram conquistadas.
//
// <Coroa lado="azul" tamanho={32} />
const CORES: Record<Lado, [string, string]> = { azul: ['#6fb4ff', '#1f56b8'], vermelho: ['#ff7a70', '#a8201c'] };

export default function Coroa({ lado, tamanho = 28, apagada = false }: { lado: Lado; tamanho?: number; apagada?: boolean }) {
  const [clara, escura] = apagada ? ['#6b5a4a', '#3a2d22'] : CORES[lado];
  return (
    <svg viewBox="0 0 48 38" width={tamanho} height={tamanho * 0.8} className="shrink-0 drop-shadow-[0_2px_1px_rgb(0_0_0/0.5)]" aria-hidden="true">
      <path
        d="M5 30 2 9l12 9L24 3l10 15 12-9-3 21Z"
        fill={apagada ? '#8a7763' : '#ffd75e'}
        stroke="#4a2a12"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M5 28h38v7H5Z" fill={clara} stroke="#4a2a12" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="24" cy="21" r="4" fill={escura} />
    </svg>
  );
}
