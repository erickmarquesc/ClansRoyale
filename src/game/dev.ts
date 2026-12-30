import { escolher } from './aleatorio.ts';
import { TODOS_OS_PERSONAGENS } from './cartas.ts';
import { NOMES_DE_BOTS } from './config.ts';
import { mundo, notificar } from './mundo.ts';
import { ligarPiloto } from './piloto.ts';
import { donoDoPersonagem, entrarNaSala, escolherPersonagem, jogarComo } from './sala.ts';

// ===================== Modo dev (só no npm run dev) =====================
export function alternarElixirInfinito(): void {
  mundo.dev.elixirInfinito = !mundo.dev.elixirInfinito;
  notificar();
}
export function alternarColisao(): void {
  mundo.dev.colisao = !mundo.dev.colisao;
  notificar();
}
// O computador joga também pelo azul
export function alternarPilotoAzul(): void {
  if (mundo.pilotos.azul) delete mundo.pilotos.azul;
  else ligarPiloto('azul', 'dificil');
  notificar();
}
export function pularTempo(segundos: number): void {
  if (mundo.partida.fase !== 'jogando') return;
  mundo.partida.tempo = Math.max(1, mundo.partida.tempo - segundos);
  notificar();
}

// Enquanto não há entrada online: um membro de mentira entra e escolhe um personagem livre
export function simularMembro(): void {
  const { sala } = mundo;
  const nome = escolher(NOMES_DE_BOTS.filter(n => !sala?.membros.some(m => m.nome === n)));
  const personagem = escolher(TODOS_OS_PERSONAGENS.filter(p => !donoDoPersonagem(p)));
  if (!sala || !nome || !personagem || entrarNaSala(nome)) return;
  escolherPersonagem(sala.membros.at(-1)!.id, personagem);
}
// Testar a partida na pele do primeiro membro, em vez do rei
export function alternarControlarMembro(): void {
  const { sala } = mundo;
  if (sala?.membros.length) jogarComo(sala.voce === 'rei' ? sala.membros[0].id : 'rei');
}
