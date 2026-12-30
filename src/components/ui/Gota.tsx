import { useId } from 'react';

// Gota de elixir com um número dentro.
//
// <Gota tamanho={28}>4</Gota>
export default function Gota({ tamanho = 26, children }: { tamanho?: number; children?: number | string }) {
  const id = useId();
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: tamanho, height: tamanho * 1.15 }}>
      <svg viewBox="0 0 40 46" className="absolute inset-0 h-full w-full drop-shadow-[0_1px_1px_rgb(0_0_0/0.5)]" aria-hidden="true">
        <radialGradient id={id} cx="0.38" cy="0.5" r="0.7">
          <stop offset="0" stopColor="#ffa8ff" />
          <stop offset="0.45" stopColor="#e040f0" />
          <stop offset="1" stopColor="#8d12a5" />
        </radialGradient>
        <path d="M20 2C24 11 37 18 37 29a17 15 0 0 1-34 0C3 18 16 11 20 2Z" fill={`url(#${id})`} stroke="#4c0a5c" strokeWidth="2.5" />
        <ellipse cx="13" cy="26" rx="3.5" ry="5.5" fill="#fff" opacity="0.55" transform="rotate(20 13 26)" />
      </svg>
      <span className="texto-jogo relative leading-none" style={{ fontSize: tamanho * 0.62, paddingTop: tamanho * 0.22 }}>
        {children}
      </span>
    </span>
  );
}
