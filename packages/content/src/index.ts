import type { Carta, CasaEspecial } from '@revela/core';
import { validarCasasEspeciais } from './casas';
import casasJson from './casas-especiais.json';
import cartasJson from './cartas.json';
import { validarBaralho } from './schema';

export { CATEGORIAS, baralhoSchema, cartaSchema, validarBaralho } from './schema';
export type { CartaDoConteudo } from './schema';
export { PRIMEIRA_CASA_ESPECIAL, casaEspecialSchema, validarCasasEspeciais } from './casas';

/**
 * As cartas do jogo, validadas e revisadas pelo autor.
 * Dicas escritas com palavras próprias, sem texto bíblico (ADR 0001).
 */
export const cartas: readonly Carta[] = validarBaralho(cartasJson);

/**
 * As 12 casas especiais da jornada do Êxodo, em posições provisórias até o desenho do mapa.
 * Frases com palavras próprias, sem texto bíblico (ADR 0001).
 */
export const casasEspeciais: readonly CasaEspecial[] = validarCasasEspeciais(casasJson);
