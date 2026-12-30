import { useState, type FormEvent } from 'react';
import { PERSONAGENS, TODOS_OS_PERSONAGENS } from '../game/cartas.ts';
import { TAMANHO_DO_NOME } from '../game/config.ts';
import { abrirMenu, comecarPartida } from '../game/jogo.ts';
import { donoDoPersonagem, entrarComoMembro, escolherPersonagem, sairDaSala, seuMembro } from '../game/sala.ts';
import type { Membro, Sala, TipoTropa } from '../game/tipos.ts';
import { Botao, Coroa, Moldura } from './ui/index.ts';
import VagasDaSala, { Retrato } from './VagasDaSala.tsx';

function Entrar() {
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setErro(entrarComoMembro(nome));
  };
  return (
    <form onSubmit={enviar} className="mt-4">
      <div className="flex gap-2">
        <input
          value={nome}
          maxLength={TAMANHO_DO_NOME}
          onChange={e => setNome(e.target.value)}
          placeholder="Seu nome"
          aria-label="Seu nome"
          autoFocus
          className="min-w-0 flex-1 rounded-lg border-2 border-[#9a7040] bg-[#2a1608] px-3 text-base text-white placeholder:text-[#b99a72] focus:outline-2 focus:outline-white"
        />
        <Botao type="submit" className="text-lg">
          Entrar na sala
        </Botao>
      </div>
      {erro && (
        <p className="mt-1 mb-0 text-sm text-falta" role="alert">
          {erro}
        </p>
      )}
    </form>
  );
}

function Opcao({ personagem, membro }: { personagem: TipoTropa; membro: Membro }) {
  const { nome, descricao } = PERSONAGENS[personagem];
  const dono = donoDoPersonagem(personagem);
  const meu = dono === membro;
  const ocupado = !!dono && !meu;
  return (
    <button
      type="button"
      disabled={ocupado}
      aria-pressed={meu}
      title={ocupado ? `${dono.nome} já escolheu` : descricao}
      onClick={() => escolherPersonagem(membro.id, personagem)}
      className={[
        'flex cursor-pointer flex-col items-center rounded-lg border-[3px] bg-[#3d2210] p-1 transition disabled:cursor-not-allowed',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
        meu
          ? 'border-white shadow-[0_0_14px_rgb(255_240_160/0.9)]'
          : ocupado
            ? 'border-[#7a5c38]'
            : 'border-[#f0bd4e] enabled:hover:-translate-y-0.5',
      ].join(' ')}
    >
      <span
        className={`block aspect-square w-full overflow-hidden rounded-md bg-gradient-to-b from-[#7fb6e8] to-[#2f5f9c] ${ocupado ? 'brightness-50 grayscale' : ''}`}
      >
        <Retrato personagem={personagem} />
      </span>
      <span className="texto-jogo mt-0.5 text-[12px] leading-tight max-sm:text-[10px]">{nome}</span>
    </button>
  );
}

// ===================== Sala, na visão de um membro =====================
// Entra com um nome, escolhe um personagem livre e espera o rei iniciar.
export default function SalaDoMembro({ sala }: { sala: Sala }) {
  const membro = seuMembro();
  const sair = () => {
    if (membro) sairDaSala(membro.id);
    abrirMenu();
  };
  return (
    <div className="sem-barra fixed inset-0 z-10 flex touch-pan-y overflow-y-auto bg-black/35 p-3 pt-7">
      <Moldura className="placa-entrada m-auto w-full max-w-[600px] px-4 pt-7 pb-5" aria-label={sala.nome}>
        <Moldura.Placa>{sala.nome}</Moldura.Placa>
        <div className="flex items-center gap-3 rounded-lg border-2 border-[#9a7040] bg-[#4a2a14] px-3 py-2">
          <Coroa lado="azul" tamanho={40} />
          <div className="min-w-0 flex-1">
            <div className="texto-jogo truncate text-xl leading-tight">{sala.dono}</div>
            <div className="text-sm text-[#f3dcae]">Dono da sala e rei</div>
          </div>
        </div>
        {membro ? (
          <>
            <h3 className="texto-ouro mt-4 mb-2 text-lg">{membro.nome}, escolha seu personagem</h3>
            <div className="grid grid-cols-9 gap-1.5 max-sm:grid-cols-5">
              {TODOS_OS_PERSONAGENS.map(p => (
                <Opcao key={p} personagem={p} membro={membro} />
              ))}
            </div>
          </>
        ) : (
          <Entrar />
        )}
        <VagasDaSala sala={sala} />
        {membro && (
          <p className="mt-3 mb-0 text-center text-sm text-[#f3dcae]" role="status">
            Esperando o rei iniciar a partida...
          </p>
        )}
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Botao variante="madeira" className="text-lg" onClick={sair}>
            {membro ? 'Sair da sala' : 'Voltar'}
          </Botao>
          {import.meta.env.DEV && membro && (
            <Botao className="px-6 text-lg" title="Só no npm run dev: inicia no lugar do rei" onClick={() => comecarPartida()}>
              Iniciar (dev)
            </Botao>
          )}
        </div>
      </Moldura>
    </div>
  );
}
