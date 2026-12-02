import type { Cor, Equipe } from '@revela/core';

/**
 * As casas dos peões logo antes do último movimento, para o tabuleiro animar os peões
 * a partir delas. O core só guarda onde os peões estão; quem despacha uma ação que
 * move peões (`moverPeao`, `aplicarCasa`) lembra as casas antes de despachar.
 * Fica só na memória: ao continuar uma partida salva, os peões aparecem já parados.
 */
let lembradas: Partial<Record<Cor, number>> = {};

export function lembrarCasas(equipes: readonly Equipe[]) {
  lembradas = Object.fromEntries(equipes.map((equipe) => [equipe.cor, equipe.casa]));
}

/** Esquece o último movimento (ex.: ao continuar uma partida salva). */
export function esquecerCasas() {
  lembradas = {};
}

/** A casa de onde o peão da equipe saiu no último movimento (ou a atual, se não houve). */
export function casaDeOnde(equipe: Equipe): number {
  return lembradas[equipe.cor] ?? equipe.casa;
}
