import type { ButtonHTMLAttributes } from 'react';
import { CARTAS } from '../../game/cartas.ts';
import type { IdCarta } from '../../game/tipos.ts';
import { useMiniatura } from '../cena/Miniaturas.tsx';
import Gota from './Gota.tsx';

// Carta do jogo: ilustração (o modelo 3D), nome e custo em elixir.
// Estados:
// - "apagada": sem elixir ou fora do baralho, em cinza;
// - "pronta": dá para jogar;
// - "ativa": escolhida, sobe e brilha.
// "carga" (0 a 1) mostra quanto do elixir da carta já juntou. A largura vem do className de quem usa.
//
// <Carta id="cavaleiro" estado="pronta" className="w-20" onClick={...} />
interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'id' | 'children'> {
  id: IdCarta;
  estado?: 'apagada' | 'pronta' | 'ativa';
  carga?: number;
  semNome?: boolean;
}
const VISUAL = {
  apagada: 'border-[#7a5c38]',
  pronta: 'border-[#f0bd4e] enabled:hover:-translate-y-1',
  ativa: '-translate-y-3 border-white shadow-[0_0_18px_rgb(255_240_160/0.95)]',
};
const FUNDO = { tropa: 'from-[#7fb6e8] to-[#2f5f9c]', construcao: 'from-[#d8b98a] to-[#8a6236]', feitico: 'from-[#c58af0] to-[#5b2a94]' };

export default function Carta({ id, estado = 'pronta', carga = 1, semNome = false, className = '', ...props }: Props) {
  const carta = CARTAS[id];
  const imagem = useMiniatura(id);
  return (
    <button
      type="button"
      aria-label={`${carta.nome}, ${carta.custo} de elixir`}
      aria-pressed={estado === 'ativa'}
      className={[
        'relative block aspect-[5/6] cursor-pointer rounded-lg border-[3px] transition duration-150 disabled:cursor-default',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
        VISUAL[estado],
        className,
      ].join(' ')}
      {...props}
    >
      <span
        className={`absolute inset-0 overflow-hidden rounded-[5px] bg-gradient-to-b shadow-[inset_0_0_0_1px_#3b2210] ${FUNDO[carta.tipo]} ${estado === 'apagada' ? 'brightness-75 grayscale' : ''}`}
      >
        {imagem && <img src={imagem} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain" />}
      </span>
      {carga < 1 && (
        <span className="absolute inset-x-0 top-0 rounded-t-[5px] bg-black/35" style={{ height: `${(1 - carga) * 100}%` }} aria-hidden="true" />
      )}
      {!semNome && <span className="texto-jogo absolute inset-x-0 top-0.5 text-center text-[11px] leading-tight">{carta.nome}</span>}
      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2">
        <Gota tamanho={semNome ? 20 : 26}>{carta.custo}</Gota>
      </span>
    </button>
  );
}
