import { embaralhar, escolher } from './aleatorio.ts';
import { TODOS_OS_PERSONAGENS } from './cartas.ts';
import { TAMANHO_DO_NOME, VAGAS_NA_SALA } from './config.ts';
import { mundo, notificar } from './mundo.ts';
import type { Membro, Sala, TipoTropa } from './tipos.ts';

// ===================== Sala =====================
// O dono cria a sala e é o rei. Até 8 membros entram e escolhem um personagem, sem repetir.
// Por enquanto todos entram pelo mesmo navegador; as ações já recebem o id de quem age e
// devolvem o motivo de não dar (ou null), que é o que um servidor vai precisar.
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem I, O, 0 e 1, que confundem
const TAMANHO_DO_CODIGO = 5;

export function criarSala(): Sala {
  const codigo = Array.from({ length: TAMANHO_DO_CODIGO }, () => escolher([...LETRAS])).join('');
  const sala: Sala = { codigo, nome: 'Sua sala', dono: null, membros: [], voce: 'rei', proximoId: 1 };
  mundo.salas.push(sala);
  mundo.sala = sala;
  return sala;
}

function membroPorId(id: number): Membro | undefined {
  return mundo.sala?.membros.find(m => m.id === id);
}
export function donoDoPersonagem(personagem: TipoTropa): Membro | undefined {
  return mundo.sala?.membros.find(m => m.personagem === personagem);
}

export function entrarNaSala(nome: string): string | null {
  const { sala } = mundo;
  if (!sala) return 'A sala não existe';
  const limpo = nome.trim().slice(0, TAMANHO_DO_NOME);
  if (!limpo) return 'Escreva um nome';
  if (sala.membros.length >= VAGAS_NA_SALA) return 'A sala está cheia';
  if (sala.membros.some(m => m.nome.toLowerCase() === limpo.toLowerCase())) return 'Já tem alguém com esse nome';
  sala.membros.push({ id: sala.proximoId++, nome: limpo, personagem: null });
  notificar();
  return null;
}
// Você entra na sala de outra pessoa
export function entrarComoMembro(nome: string): string | null {
  const motivo = entrarNaSala(nome);
  if (!motivo) jogarComo(mundo.sala!.membros.at(-1)!.id);
  return motivo;
}
export function seuMembro(): Membro | undefined {
  const voce = mundo.sala?.voce;
  return typeof voce === 'number' ? membroPorId(voce) : undefined;
}
export function sairDaSala(id: number): void {
  const { sala } = mundo;
  if (!sala) return;
  sala.membros = sala.membros.filter(m => m.id !== id);
  if (sala.voce === id) sala.voce = sala.dono === null ? 'rei' : null;
  notificar();
}

// Tocar de novo no próprio personagem o libera para os outros
export function escolherPersonagem(id: number, personagem: TipoTropa): string | null {
  const membro = membroPorId(id);
  if (!membro) return 'Você não está na sala';
  const dono = donoDoPersonagem(personagem);
  if (dono && dono !== membro) return `${dono.nome} já escolheu`;
  membro.personagem = dono ? null : personagem;
  notificar();
  return null;
}

// Quem este navegador controla na partida
export function jogarComo(quem: Sala['voce']): void {
  if (!mundo.sala || quem === null) return;
  if (quem === 'rei' ? mundo.sala.dono !== null : !membroPorId(quem)) return; // só o dono é o rei
  mundo.sala.voce = quem;
  notificar();
}
export function voceEORei(): boolean {
  return !mundo.sala || mundo.sala.voce === 'rei';
}

// Quem não escolheu a tempo recebe um personagem livre
export function sortearQuemFalta(): void {
  if (!mundo.sala) return;
  const livres = embaralhar(TODOS_OS_PERSONAGENS.filter(p => !donoDoPersonagem(p)));
  for (const m of mundo.sala.membros) m.personagem ??= livres.pop()!;
}
