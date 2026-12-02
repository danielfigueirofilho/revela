import type { Carta } from '@revela/core';
import cartasJson from './cartas.json';
import { validarBaralho } from './schema';

export { CATEGORIAS, baralhoSchema, cartaSchema, validarBaralho } from './schema';
export type { CartaDoConteudo } from './schema';

/**
 * As cartas do jogo, validadas e revisadas pelo autor.
 * Dicas escritas com palavras próprias, sem texto bíblico (ADR 0001).
 */
export const cartas: readonly Carta[] = validarBaralho(cartasJson);
