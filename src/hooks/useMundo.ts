import { useSyncExternalStore } from 'react';
import { assinar, mundo, obterVersao } from '../game/mundo.ts';
import type { Mundo } from '../game/tipos.ts';

// Re-renderiza o componente sempre que a engine chamar notificar()
export function useMundo(): Mundo {
  useSyncExternalStore(assinar, obterVersao);
  return mundo;
}
