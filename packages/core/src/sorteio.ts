import type { Carta, Categoria } from './reduzir';

/**
 * O que o sorteio precisa saber para escolher a próxima carta. É um objeto
 * para que novas entradas (como o histórico de aparições) entrem sem mudar
 * quem já chama o sorteio.
 */
export interface EntradaDoSorteio {
  /** Todas as cartas da partida. */
  cartas: readonly Carta[];
  /**
   * Ids das cartas que já saíram na partida, na ordem em que saíram, desde a
   * última vez que todas se esgotaram.
   */
  jogadas: readonly string[];
  /** Estado do gerador de números pseudoaleatórios. */
  semente: number;
  /** O histórico de aparições do dispositivo. Sem ele, todas as cartas contam como novas. */
  historico?: Historico;
}

/** Quantas vezes uma carta já foi revelada neste dispositivo, e quando foi a última. */
export interface Aparicoes {
  vezes: number;
  /** Momento da última revelação, em milissegundos desde 1970 (Date.now()). */
  ultimaVez: number;
}

/**
 * O histórico de aparições, por id da carta. Cartas ausentes nunca foram
 * reveladas (0 aparições). O core só lê: quem guarda é o app.
 */
export type Historico = Readonly<Record<string, Aparicoes>>;

export interface ResultadoDoSorteio {
  carta: Carta;
  /** As jogadas depois deste sorteio, já com a carta sorteada (recomeça quando o baralho se esgota). */
  jogadas: string[];
  /** A semente para o próximo sorteio. */
  semente: number;
}

/**
 * Sorteia a próxima carta da partida: primeiro uma categoria, entre as que
 * ainda têm cartas que não saíram, e depois uma carta dessa categoria.
 * Se todas as cartas já saíram, elas voltam ao sorteio.
 * Função pura: a mesma entrada dá a mesma saída.
 */
export function sortearCarta({
  cartas,
  jogadas,
  semente,
  historico = {},
}: EntradaDoSorteio): ResultadoDoSorteio {
  const naoJogadas = cartas.filter((carta) => !jogadas.includes(carta.id));
  // Todas já saíram: as jogadas voltam ao sorteio e a contagem recomeça.
  const esgotou = naoJogadas.length === 0;
  const disponiveis = esgotou ? cartas : naoJogadas;
  const jogadasAntes = esgotou ? [] : jogadas;

  const categorias = categoriasDe(disponiveis);
  const [indiceDaCategoria, sementeDaCarta] = sortearIndice(semente, categorias.length);
  const candidatas = menosVistas(
    disponiveis.filter((carta) => carta.categoria === categorias[indiceDaCategoria]),
    historico,
  );

  const [indiceDaCarta, proximaSemente] = sortearIndice(sementeDaCarta, candidatas.length);
  const carta = candidatas[indiceDaCarta];
  if (!carta) throw new Error('O baralho da partida está vazio.');
  return { carta, jogadas: [...jogadasAntes, carta.id], semente: proximaSemente };
}

/**
 * Só as cartas com o menor número de aparições e, entre elas, só as de
 * última vez mais antiga. Uma carta que nunca apareceu conta 0 vezes.
 */
function menosVistas(cartas: readonly Carta[], historico: Historico): Carta[] {
  const vezes = (carta: Carta) => historico[carta.id]?.vezes ?? 0;
  const ultimaVez = (carta: Carta) => historico[carta.id]?.ultimaVez ?? 0;
  return comMenor(comMenor(cartas, vezes), ultimaVez);
}

function comMenor(cartas: readonly Carta[], valor: (carta: Carta) => number): Carta[] {
  const menor = Math.min(...cartas.map(valor));
  return cartas.filter((carta) => valor(carta) === menor);
}

/** As categorias presentes nas cartas, sem repetir, na ordem em que aparecem. */
function categoriasDe(cartas: readonly Carta[]): Categoria[] {
  return [...new Set(cartas.map((carta) => carta.categoria))];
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
