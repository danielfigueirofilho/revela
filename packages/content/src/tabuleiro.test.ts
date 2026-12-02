import { CASA_FINAL } from '@revela/core';
import { describe, expect, it } from 'vitest';
import { tabuleiro, validarTabuleiro } from './index';

describe('tabuleiro do conteúdo', () => {
  it('tem uma coordenada para cada casa, do Egito (0) a Canaã (50), dentro do mapa', () => {
    expect(tabuleiro.casas).toHaveLength(CASA_FINAL + 1);
    for (const { x, y } of tabuleiro.casas) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(tabuleiro.largura);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(tabuleiro.altura);
    }
  });
});

/** Um caminho reto, com as casas a 40 unidades uma da outra. */
function caminhoReto(passo = 40) {
  return Array.from({ length: CASA_FINAL + 1 }, (_, casa) => ({ x: 20 + casa * passo, y: 100 }));
}

const valido = {
  largura: 2100,
  altura: 200,
  casas: caminhoReto(),
  terreno: [],
  rotulos: [],
  enfeites: [],
};

describe('validação do tabuleiro', () => {
  it('aceita um mapa com as 51 casas dentro dele', () => {
    expect(validarTabuleiro(valido)).toEqual(valido);
  });

  it.each([
    ['com 50 casas', { ...valido, casas: caminhoReto().slice(1) }],
    ['com uma casa fora do mapa', { ...valido, largura: 1000 }],
    ['com coordenada negativa', { ...valido, casas: [{ x: -1, y: 0 }, ...caminhoReto().slice(1)] }],
  ])('recusa um mapa %s', (_, mapa) => {
    expect(() => validarTabuleiro(mapa)).toThrow();
  });

  it('aceita a arte do mapa: terreno, rótulos e enfeites', () => {
    const comArte = {
      ...valido,
      terreno: [
        { tipo: 'agua', caminho: 'M0,0 L100,0 L0,100 Z' },
        { tipo: 'rio', caminho: 'M10,0 L10,200', largura: 6 },
      ],
      rotulos: [{ texto: 'EGITO', x: 50, y: 50, cor: 'terra', tamanho: 18 }],
      enfeites: [{ tipo: 'piramides', x: 60, y: 80 }],
    };
    expect(validarTabuleiro(comArte)).toEqual(comArte);
  });

  it.each([
    ['terreno desconhecido', { terreno: [{ tipo: 'lava', caminho: 'M0,0 L1,1' }] }],
    ['terreno sem caminho', { terreno: [{ tipo: 'agua', caminho: ' ' }] }],
    [
      'rótulo de cor desconhecida',
      { rotulos: [{ texto: 'X', x: 1, y: 1, cor: 'rosa', tamanho: 9 }] },
    ],
    ['enfeite desconhecido', { enfeites: [{ tipo: 'dragao', x: 1, y: 1 }] }],
  ])('recusa arte com %s', (_, arte) => {
    expect(() => validarTabuleiro({ ...valido, ...arte })).toThrow();
  });

  it('recusa casas vizinhas grudadas, que se cobririam no mapa', () => {
    const casas = caminhoReto();
    casas[10] = { x: casas[9]!.x + 5, y: 100 };
    expect(() => validarTabuleiro({ ...valido, casas })).toThrow(/casas 9 e 10/);
  });

  it('recusa casas vizinhas longe demais, que quebrariam o caminho', () => {
    const casas = caminhoReto();
    casas[30] = { x: casas[30]!.x, y: 190 };
    expect(() => validarTabuleiro({ ...valido, casas })).toThrow(/casas 29 e 30/);
  });
});
