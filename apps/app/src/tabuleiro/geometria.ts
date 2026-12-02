import type { Efeito } from '@revela/core';
import type { Tabuleiro } from '@revela/content';
import { cor } from '../tema';

type Ponto = Tabuleiro['casas'][number];

/** O ângulo, em graus, da reta de `de` até `para` (0 = para a direita, sentido horário). */
export function angulo(de: Ponto, para: Ponto): number {
  return (Math.atan2(para.y - de.y, para.x - de.x) * 180) / Math.PI;
}

/** Para onde o caminho segue na casa: a média das direções de chegada e de saída. */
export function direcaoDoCaminho(casas: readonly Ponto[], casa: number): number {
  const anterior = casas[Math.max(0, casa - 1)]!;
  const seguinte = casas[Math.min(casas.length - 1, casa + 1)]!;
  return angulo(anterior, seguinte);
}

/**
 * Para onde a seta de uma casa especial aponta: para a frente do caminho nas que
 * mandam andar, para trás nas que mandam voltar.
 */
export function direcaoDaSeta(casas: readonly Ponto[], casa: number, efeito: Efeito): number {
  const frente = direcaoDoCaminho(casas, casa);
  return efeito.tipo === 'volte' ? frente + 180 : frente;
}

export const CORES_DO_EFEITO: Record<Efeito['tipo'], { fundo: string; base: string }> = {
  ande: { fundo: cor.verde, base: cor.verdeEscuro },
  volte: { fundo: cor.vermelho, base: cor.vermelhoEscuro },
  percaAVez: { fundo: cor.cinza, base: cor.cinzaEscuro },
};

/** Escurece uma cor hexadecimal (#rrggbb), para a base sólida das peças. */
export function escurecer(hex: string, quanto = 0.3): string {
  const canal = (inicio: number) =>
    Math.round(parseInt(hex.slice(inicio, inicio + 2), 16) * (1 - quanto))
      .toString(16)
      .padStart(2, '0');
  return `#${canal(1)}${canal(3)}${canal(5)}`;
}

/**
 * Onde cada peão fica dentro da casa, para que peões na mesma casa não se cubram.
 * Devolve o deslocamento, em unidades do mapa, do peão de índice `posicao` entre `total`.
 */
export function deslocamentoNaCasa(posicao: number, total: number): { dx: number; dy: number } {
  if (total <= 1) return { dx: 0, dy: 0 };
  const passo = 14;
  return { dx: (posicao - (total - 1) / 2) * passo, dy: posicao % 2 === 0 ? -3 : 3 };
}
