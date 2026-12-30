import { distancia, distanciaDeBorda, oposto } from './arena.ts';
import { FICHAS, PERSONAGENS } from './cartas.ts';
import { TEMPO_SURGIR, VISAO } from './config.ts';
import { golpear, podeAtacar, vivo } from './combate.ts';
import { andarAte, olharPara } from './movimento.ts';
import { mundo } from './mundo.ts';
import type { Combatente, Lado, Ponto, TipoCombatente, TipoTropa } from './tipos.ts';

const SEM_GOLPE = 99; // "último golpe" de quem ainda não bateu
const PREPARO = 0.35; // parte do intervalo entre chegar no alvo e o primeiro golpe

export function criarCombatente(tipo: TipoCombatente, lado: Lado, { x, y }: Ponto, surgindo = TEMPO_SURGIR, heroi: string | null = null): Combatente {
  const ficha = heroi ? PERSONAGENS[tipo as TipoTropa].ficha : FICHAS[tipo];
  const c: Combatente = {
    id: mundo.proximoId++,
    tipo,
    lado,
    ficha,
    x,
    y,
    vida: ficha.vida,
    surgindo,
    alvo: null,
    recarga: ficha.intervalo * PREPARO,
    golpe: SEM_GOLPE,
    andando: false,
    direcao: lado === 'azul' ? Math.PI : 0, // de frente para o inimigo
    heroi,
    acordada: tipo !== 'torreRei',
  };
  mundo.combatentes.push(c);
  return c;
}

export function torresDe(lado: Lado): Combatente[] {
  return mundo.combatentes.filter(c => c.lado === lado && c.ficha.classe === 'torre');
}

// ===================== Alvo =====================
// O inimigo mais perto que "c" pode atacar, até a distância "limite" (de borda a borda).
// Roda para todos a cada quadro: um laço só, sem criar listas.
function inimigoMaisPerto(c: Combatente, limite: number): Combatente | null {
  let melhor: Combatente | null = null,
    menor = limite;
  for (const o of mundo.combatentes) {
    if (o.lado === c.lado) continue;
    const d = distanciaDeBorda(c, o);
    if (d > menor || (melhor && d === menor) || !podeAtacar(c, o)) continue;
    menor = d;
    melhor = o;
  }
  return melhor;
}
export function noAlcance(c: Combatente, alvo: Combatente): boolean {
  return distanciaDeBorda(c, alvo) <= c.ficha.alcance;
}
export function inimigoNoAlcance(c: Combatente): Combatente | null {
  return inimigoMaisPerto(c, c.ficha.alcance);
}
// Quem já está batendo não larga o alvo. Andando, prefere o inimigo mais perto que estiver à
// vista; sem ninguém à vista, vai para a torre mais próxima. Quem não anda só vê até onde alcança.
export function escolherAlvo(c: Combatente): Combatente | null {
  if (c.alvo && podeAtacar(c, c.alvo) && noAlcance(c, c.alvo)) return c.alvo;
  const visao = c.ficha.velocidade ? Math.max(VISAO, c.ficha.alcance) : c.ficha.alcance;
  const aVista = inimigoMaisPerto(c, visao);
  if (aVista || !c.ficha.velocidade) return aVista;
  const torres = torresDe(oposto(c.lado)).filter(vivo);
  return torres.length ? torres.reduce((a, b) => (distancia(c, b) < distancia(c, a) ? b : a)) : null;
}

// ===================== Atualização =====================
export function atualizarCombatente(c: Combatente, dt: number): void {
  c.andando = false;
  c.golpe += dt;
  if (!vivo(c)) return;
  if (c.surgindo > 0) {
    c.surgindo -= dt;
    return;
  }
  if (c.ficha.duracao) c.vida = Math.max(0, c.vida - (c.ficha.vida / c.ficha.duracao) * dt);
  if (!c.acordada) return;

  c.alvo = escolherAlvo(c);
  const pronto = c.ficha.intervalo * PREPARO;
  if (!c.alvo) {
    c.recarga = Math.max(pronto, c.recarga - dt);
    return;
  }
  if (noAlcance(c, c.alvo)) {
    olharPara(c, c.alvo);
    c.recarga -= dt;
    if (c.recarga <= 0) golpear(c, c.alvo);
    return;
  }
  // longe do alvo a arma recarrega, mas o golpe ainda precisa do preparo quando chegar
  c.recarga = Math.max(pronto, c.recarga - dt);
  andarAte(c, c.alvo, dt);
}
