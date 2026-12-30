import type { HTMLAttributes, ReactNode } from 'react';

// Moldura de madeira com borda e cantoneiras de ouro, no estilo dos menus de jogo.
//
// <Moldura>
//   <Moldura.Placa>Seu baralho</Moldura.Placa>
//   ...
// </Moldura>
function Moldura({ children, className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      {...props}
      className={`madeira relative rounded-xl border-[3px] border-[#3b2210] shadow-[inset_0_0_0_2px_#e3ad45,inset_0_0_0_4px_#4a2a12,0_6px_14px_rgb(0_0_0/0.45)] ${className}`}
    >
      <Cantoneiras />
      {children}
    </section>
  );
}

// Cantoneiras douradas com rebite nos quatro cantos
const CANTOS = [
  'top-[-3px] left-[-3px] rounded-tl-xl border-t-[5px] border-l-[5px]',
  'top-[-3px] right-[-3px] rounded-tr-xl border-t-[5px] border-r-[5px]',
  'bottom-[-3px] left-[-3px] rounded-bl-xl border-b-[5px] border-l-[5px]',
  'bottom-[-3px] right-[-3px] rounded-br-xl border-b-[5px] border-r-[5px]',
];
const REBITES = ['top-1 left-1', 'top-1 right-1', 'bottom-1 left-1', 'bottom-1 right-1'];
function Cantoneiras() {
  return (
    <>
      {CANTOS.map(c => (
        <span key={c} className={`pointer-events-none absolute h-5 w-5 border-[#f0bd4e] drop-shadow-[0_1px_0_#5a2e0c] ${c}`} />
      ))}
      {REBITES.map(r => (
        <span key={r} className={`ouro pointer-events-none absolute h-1.5 w-1.5 rounded-full border ${r}`} />
      ))}
    </>
  );
}

// Placa de ouro com o título, presa no alto da moldura
function Placa({ children }: { children: ReactNode }) {
  return (
    <div className="absolute -top-4 left-1/2 z-10 -translate-x-1/2">
      <h2 className="ouro texto-gravado m-0 rounded-md border-2 px-5 py-0.5 text-lg leading-tight tracking-wide whitespace-nowrap shadow-[0_2px_0_#5a2e0c,0_3px_6px_rgb(0_0_0/0.4)]">
        {children}
      </h2>
    </div>
  );
}

Moldura.Placa = Placa;

export default Moldura;
