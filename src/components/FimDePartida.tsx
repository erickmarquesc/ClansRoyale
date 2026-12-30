import { COROAS_DO_REI, NOMES_DOS_LADOS } from '../game/config.ts';
import { comecarPartida, voltarParaSala } from '../game/jogo.ts';
import type { Lado } from '../game/tipos.ts';
import { useMundo } from '../hooks/useMundo.ts';
import { Botao, Coroa, Moldura } from './ui/index.ts';

const TITULO = { azul: 'Vitória!', vermelho: 'Derrota', empate: 'Empate' };

function LinhaDeCoroas({ lado, coroas }: { lado: Lado; coroas: number }) {
  return (
    <div className="flex items-center justify-between gap-6" aria-label={`${NOMES_DOS_LADOS[lado]}: ${coroas} coroas`}>
      <span className={`texto-jogo text-xl ${lado === 'azul' ? 'text-[#a8d0ff]' : 'text-[#ff9a90]'}`}>{NOMES_DOS_LADOS[lado]}</span>
      <span className="flex gap-1.5">
        {Array.from({ length: COROAS_DO_REI }, (_, i) => (
          <Coroa key={i} lado={lado} tamanho={44} apagada={i >= coroas} />
        ))}
      </span>
    </div>
  );
}

export default function FimDePartida() {
  const { partida, jogadores, sala } = useMundo();
  if (partida.fase !== 'fim' || !partida.vencedor) return null;
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/45 p-3">
      <Moldura className="placa-entrada px-7 pt-9 pb-6" role="dialog" aria-label="Fim da partida">
        <Moldura.Placa>
          <span className="text-3xl">{TITULO[partida.vencedor]}</span>
        </Moldura.Placa>
        <div className="flex flex-col gap-3">
          <LinhaDeCoroas lado="vermelho" coroas={jogadores.vermelho.coroas} />
          <LinhaDeCoroas lado="azul" coroas={jogadores.azul.coroas} />
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <Botao variante="madeira" className="text-lg" onClick={voltarParaSala}>
            Voltar à sala
          </Botao>
          {/* só o rei recomeça; no modo dev, você também */}
          {(sala?.dono === null || import.meta.env.DEV) && (
            <Botao className="text-lg" onClick={() => comecarPartida()} autoFocus>
              Jogar de novo
            </Botao>
          )}
        </div>
      </Moldura>
    </div>
  );
}
