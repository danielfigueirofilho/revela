import { describe, expect, it } from 'vitest';
import { TOTAL_DE_DICAS } from '@revela/core';
import { cartas } from './index';
import cartasJson from './cartas.json';
import { CATEGORIAS, validarBaralho } from './schema';

const cartaValida = {
  id: 'sansao',
  categoria: 'pessoa',
  resposta: 'Sansão',
  referencia: 'Jz 13–16',
  dicas: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10'],
  revisada: true,
};

describe('validação do baralho', () => {
  it('aceita uma carta completa e revisada', () => {
    expect(validarBaralho([cartaValida])).toEqual([cartaValida]);
  });

  it('aceita outros nomes opcionais', () => {
    const carta = { ...cartaValida, outrosNomes: ['Sansom'] };

    expect(validarBaralho([carta])).toEqual([carta]);
  });

  it.each([
    ['menos de 10 dicas', { dicas: cartaValida.dicas.slice(0, 9) }],
    ['mais de 10 dicas', { dicas: [...cartaValida.dicas, 'd11'] }],
    ['uma dica vazia', { dicas: [...cartaValida.dicas.slice(0, 9), '  '] }],
    ['categoria desconhecida', { categoria: 'animal' }],
    ['resposta vazia', { resposta: '' }],
    ['referência vazia', { referencia: '' }],
    ['id fora do padrão', { id: 'Sansão' }],
    ['sem a marca de revisado', { revisada: undefined }],
  ])('recusa carta com %s', (_, mudanca) => {
    expect(() => validarBaralho([{ ...cartaValida, ...mudanca }])).toThrow();
  });

  it('recusa carta não revisada', () => {
    expect(() => validarBaralho([{ ...cartaValida, revisada: false }])).toThrow(/revisada/);
  });

  it('recusa ids repetidos', () => {
    expect(() => validarBaralho([cartaValida, cartaValida])).toThrow(/sansao/);
  });
});

describe('cartas do jogo', () => {
  it('passam no schema e estão todas revisadas', () => {
    expect(() => validarBaralho(cartasJson)).not.toThrow();
  });

  it('têm 2 cartas por categoria', () => {
    for (const categoria of CATEGORIAS) {
      expect(cartas.filter((carta) => carta.categoria === categoria)).toHaveLength(2);
    }
  });

  it('têm o mesmo número de dicas que o jogo usa', () => {
    for (const carta of cartas) expect(carta.dicas).toHaveLength(TOTAL_DE_DICAS);
  });
});
