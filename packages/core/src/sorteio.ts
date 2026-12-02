import type { Carta } from './reduzir';

/**
 * O que o sorteio precisa saber para escolher a próxima carta. É um objeto
 * para que novas entradas (como o histórico de aparições) entrem sem mudar
 * quem já chama o sorteio.
 */
export interface EntradaDoSorteio {
  /** Todas as cartas da partida. */
  cartas: readonly Carta[];
  /** Ids das cartas que já saíram na partida, na ordem em que saíram. */
  jogadas: readonly string[];
  /** Estado do gerador de números pseudoaleatórios. */
  semente: number;
}

export interface ResultadoDoSorteio {
  carta: Carta;
  /** As jogadas depois deste sorteio, já com a carta sorteada. */
  jogadas: string[];
  /** A semente para o próximo sorteio. */
  semente: number;
}

/** Sorteia a próxima carta da partida. Função pura: a mesma entrada dá a mesma saída. */
export function sortearCarta({ cartas, jogadas, semente }: EntradaDoSorteio): ResultadoDoSorteio {
  const disponiveis = cartas.filter((carta) => !jogadas.includes(carta.id));
  const [indice, proximaSemente] = sortearIndice(semente, disponiveis.length);
  const carta = disponiveis[indice];
  if (!carta) throw new Error('O baralho da partida está vazio.');
  return { carta, jogadas: [...jogadas, carta.id], semente: proximaSemente };
}

/**
 * Gerador mulberry32: devolve um índice em [0, tamanho) e a semente seguinte.
 * A semente é um número simples, para caber no estado salvo da partida.
 */
function sortearIndice(semente: number, tamanho: number): [number, number] {
  const proximaSemente = (semente + 0x6d2b79f5) | 0;
  let t = proximaSemente;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const aleatorio = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [Math.floor(aleatorio * tamanho), proximaSemente];
}
