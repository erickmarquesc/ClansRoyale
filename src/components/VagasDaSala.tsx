import { PERSONAGENS } from '../game/cartas.ts';
import { VAGAS_NA_SALA } from '../game/config.ts';
import type { Membro, Sala, TipoTropa } from '../game/tipos.ts';
import { useMiniatura } from './cena/Miniaturas.tsx';

export function Retrato({ personagem }: { personagem: TipoTropa }) {
  const imagem = useMiniatura(`personagem:${personagem}`);
  return imagem && <img src={imagem} alt="" draggable={false} className="h-full w-full object-contain" />;
}

// Uma das 8 vagas: o membro com o personagem que escolheu, ou livre (um bot joga nela)
function Vaga({ membro, seu }: { membro: Membro | undefined; seu: boolean }) {
  const personagem = membro?.personagem;
  return (
    <li
      className={`flex flex-col items-center rounded-lg border-[3px] p-1 text-center ${seu ? 'border-white bg-[#7a4a22]' : membro ? 'border-[#f0bd4e] bg-[#3d2210]' : 'border-dashed border-[#9a7040] bg-black/20'}`}
    >
      <span
        className={`flex aspect-square w-full items-center justify-center overflow-hidden rounded-md ${personagem ? 'bg-gradient-to-b from-[#7fb6e8] to-[#2f5f9c]' : 'bg-black/25'}`}
      >
        {personagem ? <Retrato personagem={personagem} /> : <span className="texto-jogo text-4xl opacity-60">{membro && '?'}</span>}
      </span>
      <span className="texto-jogo mt-1 block max-w-full truncate text-[15px] leading-tight max-sm:text-[13px]">{membro?.nome ?? 'Vaga livre'}</span>
      <span className="block max-w-full truncate text-xs text-[#f3dcae]">
        {personagem ? PERSONAGENS[personagem].nome : membro ? 'Escolhendo...' : 'Bot'}
      </span>
    </li>
  );
}

// As 8 vagas, na visão do rei e na do membro
export default function VagasDaSala({ sala }: { sala: Sala }) {
  return (
    <>
      <h3 className="texto-ouro mt-4 mb-2 text-lg">
        Membros {sala.membros.length}/{VAGAS_NA_SALA}
      </h3>
      <ul className="m-0 grid list-none grid-cols-4 gap-2 p-0">
        {Array.from({ length: VAGAS_NA_SALA }, (_, i) => {
          const membro = sala.membros[i];
          return <Vaga key={membro?.id ?? `livre${i}`} membro={membro} seu={!!membro && membro.id === sala.voce} />;
        })}
      </ul>
    </>
  );
}
