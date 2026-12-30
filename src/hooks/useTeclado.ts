import { useEffect } from 'react';
import { soltarTeclas, teclaPressionada, teclaSolta } from '../game/jogo.ts';
import { emJogo } from '../game/partida.ts';

export function useTeclado(): void {
  useEffect(() => {
    const aoPressionar = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return;
      teclaPressionada(e.key);
    };
    // Na partida, Espaço e setas são do personagem: não rolam a página nem apertam o botão em foco
    const segurar = (e: KeyboardEvent) => {
      const noDialogo = e.target instanceof Element && e.target.closest('[role="dialog"]');
      if (emJogo() && !noDialogo && (e.key === ' ' || e.key.startsWith('Arrow'))) e.preventDefault();
    };
    const aoSoltar = (e: KeyboardEvent) => {
      segurar(e);
      teclaSolta(e.key);
    };
    window.addEventListener('keydown', segurar);
    window.addEventListener('keydown', aoPressionar);
    window.addEventListener('keyup', aoSoltar);
    window.addEventListener('blur', soltarTeclas); // saiu da janela com a tecla apertada
    return () => {
      window.removeEventListener('keydown', segurar);
      window.removeEventListener('keydown', aoPressionar);
      window.removeEventListener('keyup', aoSoltar);
      window.removeEventListener('blur', soltarTeclas);
    };
  }, []);
}
