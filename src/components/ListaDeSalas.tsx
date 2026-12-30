import { VAGAS_NA_SALA } from '../game/config.ts';
import { abrirSala, abrirSalaDaLista } from '../game/jogo.ts';
import type { Sala } from '../game/tipos.ts';
import { useMundo } from '../hooks/useMundo.ts';
import { Botao, Coroa, Moldura } from './ui/index.ts';

function LinhaDaSala({ sala }: { sala: Sala }) {
  return (
    <li className="flex items-center gap-3 rounded-lg border-2 border-[#f0bd4e] bg-[#4a2a14] px-3 py-2">
      <Coroa lado="azul" tamanho={40} />
      <div className="min-w-0 flex-1">
        <div className="texto-jogo text-xl leading-tight ">{sala.nome}</div>
        <div className="text-sm text-[#f3dcae]">{sala.dono === null ? `Você é o rei · ${sala.codigo}` : `Rei: ${sala.dono}`}</div>
      </div>
      <div className="texto-jogo text-lg" aria-label={`${sala.membros.length} de ${VAGAS_NA_SALA} membros`}>
        {sala.membros.length}/{VAGAS_NA_SALA}
      </div>
      <Botao
        variante="madeira"
        aria-label={`${sala.dono === null ? 'Abrir' : 'Entrar em'} ${sala.nome} ${sala.codigo}`}
        onClick={() => abrirSalaDaLista(sala.codigo)}
      >
        {sala.dono === null ? 'Abrir' : 'Entrar'}
      </Botao>
    </li>
  );
}

// Tela inicial: as salas criadas e o botão de criar a sua
export default function ListaDeSalas() {
  const { partida, salas } = useMundo();
  if (partida.fase !== 'menu') return null;
  return (
    <div className="sem-barra fixed inset-0 z-10 flex touch-pan-y overflow-y-auto bg-black/35 p-3">
      <div className="placa-entrada m-auto w-full max-w-[520px]">
        <h1 className="texto-ouro m-0 mb-8 text-center text-6xl leading-none max-sm:text-5xl">Clans Royale</h1>
        <Moldura className="px-4 pt-8 pb-5">
          <Moldura.Placa>Salas</Moldura.Placa>
          {salas.length ? (
            <ul className="sem-barra m-0 flex max-h-[45vh] list-none flex-col gap-2 overflow-y-auto p-0">
              {salas.map(s => (
                <LinhaDaSala key={s.codigo} sala={s} />
              ))}
            </ul>
          ) : (
            <p className="m-0 rounded-lg border-2 border-dashed border-[#9a7040] bg-black/20 px-4 py-8 text-center text-[#f3dcae]">
              Nenhuma sala criada ainda. Crie a sua e seja o rei.
            </p>
          )}
          <div className="mt-5 text-center">
            <Botao className="px-10 text-2xl" onClick={abrirSala}>
              Criar sala
            </Botao>
          </div>
        </Moldura>
      </div>
    </div>
  );
}
