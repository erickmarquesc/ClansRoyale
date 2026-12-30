import type { ButtonHTMLAttributes } from 'react';

// Botão grande de jogo. "ouro" é a ação principal; "madeira", as outras.
//
// <Botao onClick={...}>Batalhar!</Botao>
// <Botao variante="madeira" ativo={...} onClick={...}>Fácil</Botao>
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'ouro' | 'madeira';
  ativo?: boolean;
}

export default function Botao({ variante = 'ouro', ativo = false, className = '', ...props }: Props) {
  const deOuro = variante === 'ouro' || ativo;
  return (
    <button
      type="button"
      className={[
        'cursor-pointer rounded-lg border-2 px-4 py-1.5 shadow-[0_3px_0_#3b2210] transition enabled:hover:brightness-110',
        'enabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
        deOuro ? 'ouro texto-gravado' : 'carta-madeira texto-ouro border-[#9a7040]',
        className,
      ].join(' ')}
      {...props}
    />
  );
}
