import type { Equipe, Estado } from '@revela/core';

export type FimDaRodada = Extract<Estado, { fase: 'fimDaRodada' }>;

/** Um peão que saiu de uma casa e foi para outra. */
export interface Movimento {
  /** Índice, em `equipes`, da equipe que andou. */
  equipe: number;
  de: number;
  para: number;
}

/** O peão que saiu de uma casa e foi para outra desde a última vez (no máximo um por vez). */
export function descobrirMovimento(
  equipes: readonly Equipe[],
  casasIniciais: readonly number[],
): Movimento | null {
  const equipe = equipes.findIndex((e, i) => e.casa !== casasIniciais[i]);
  if (equipe === -1) return null;
  return { equipe, de: casasIniciais[equipe]!, para: equipes[equipe]!.casa };
}
