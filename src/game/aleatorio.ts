// ===================== Sorteios com semente =====================
// Todo sorteio da engine passa por aqui: a mesma semente, com o mesmo dt e as mesmas
// entradas, repete a mesma partida.

// Mulberry32: gerador pequeno de 32 bits
export function criarGerador(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let gerador = criarGerador(novaSemente());

export function novaSemente(): number {
  return Date.now() >>> 0;
}
export function definirSemente(n: number): void {
  gerador = criarGerador(n);
}

// Número em [0, 1)
export function sortear(): number {
  return gerador();
}
// Número em [min, max)
export function entre(min: number, max: number): number {
  return min + gerador() * (max - min);
}
// Um item da lista (undefined se vazia)
export function escolher<T>(lista: readonly T[]): T | undefined {
  return lista[Math.floor(gerador() * lista.length)];
}
export function embaralhar<T>(lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(gerador() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
