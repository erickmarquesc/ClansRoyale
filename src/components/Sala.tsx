import { DIFICULDADES, VAGAS_NA_SALA } from '../game/config.ts';
import { abrirMenu, comecarPartida, fecharSala } from '../game/jogo.ts';
import type { Dificuldade } from '../game/tipos.ts';
import { definirDificuldade } from '../game/ui.ts';
import { useMundo } from '../hooks/useMundo.ts';
import SalaDoMembro from './SalaDoMembro.tsx';
import { Botao, Coroa, Moldura } from './ui/index.ts';
import VagasDaSala from './VagasDaSala.tsx';

// ===================== Sala, na visão do dono =====================
// O dono é o rei: não escolhe personagem. Só acompanha quem entrou e o que cada um escolheu.
export default function Sala() {
  const { partida, sala, ui } = useMundo();
  if (partida.fase !== 'sala' || !sala) return null;
  if (sala.dono !== null) return <SalaDoMembro sala={sala} />;
  const livres = VAGAS_NA_SALA - sala.membros.length;
  return (
    <div className="sem-barra fixed inset-0 z-10 flex touch-pan-y overflow-y-auto bg-black/35 p-3 pt-7">
      <Moldura className="placa-entrada m-auto w-full max-w-[600px] px-4 pt-7 pb-5" aria-label="Sua sala">
        <Moldura.Placa>Sua sala</Moldura.Placa>
        <div className="flex items-center gap-3 rounded-lg border-2 border-[#f0bd4e] bg-[#4a2a14] px-3 py-2">
          <Coroa lado="azul" tamanho={52} />
          <div className="min-w-0 flex-1">
            <div className="texto-ouro text-2xl leading-tight max-sm:text-xl">Você é o rei</div>
            <div className="text-sm text-[#f3dcae]">Dono da sala</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#f3dcae]">Código</div>
            <div className="texto-jogo text-2xl leading-tight tracking-wider max-sm:text-xl">{sala.codigo}</div>
          </div>
        </div>
        <VagasDaSala sala={sala} />
        <p className="mt-3 mb-0 text-center text-sm text-[#f3dcae]" role="status">
          {livres > 0 ? 'Se você iniciar agora, bots jogam nas vagas livres.' : 'Sala completa!'}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Dificuldade do rival">
          <span className="text-sm text-[#f3dcae]">Rival:</span>
          {(Object.keys(DIFICULDADES) as Dificuldade[]).map(d => (
            <Botao
              key={d}
              variante="madeira"
              ativo={ui.dificuldade === d}
              aria-pressed={ui.dificuldade === d}
              className="px-3! py-1! text-sm"
              onClick={() => definirDificuldade(d)}
            >
              {DIFICULDADES[d].nome}
            </Botao>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Botao variante="madeira" className="text-lg" onClick={abrirMenu}>
            Voltar
          </Botao>
          <Botao variante="madeira" className="text-lg" onClick={fecharSala}>
            Fechar sala
          </Botao>
          <Botao className="px-8 text-xl" onClick={() => comecarPartida()}>
            Iniciar partida
          </Botao>
        </div>
      </Moldura>
    </div>
  );
}
