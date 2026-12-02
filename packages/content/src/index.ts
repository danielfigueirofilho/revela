import type { Carta } from '@revela/core';

/**
 * A única carta do esqueleto jogável. Ainda não passou pela revisão do autor:
 * as cartas reais, validadas e revisadas, chegam com o sorteio.
 * Dicas escritas com palavras próprias, sem texto bíblico (ADR 0001).
 */
export const cartaFixa: Carta = {
  id: 'sansao',
  categoria: 'pessoa',
  resposta: 'Sansão',
  referencia: 'Jz 13–16',
  dicas: [
    'Antes de eu nascer, um anjo visitou minha mãe.',
    'Fui separado para Deus por um voto que começou antes do meu nascimento.',
    'Julguei Israel por vinte anos.',
    'Propus um enigma num banquete de casamento.',
    'Soltei raposas com tochas nas plantações dos filisteus.',
    'Derrotei mil homens com uma queixada de jumento.',
    'Arranquei as portas da cidade de Gaza.',
    'Fui traído por Dalila.',
    'Minha força estava ligada ao meu cabelo.',
    'Derrubei as colunas do templo de Dagom.',
  ],
};
export * from './casas';
