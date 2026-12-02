import { CASA_FINAL, destinoDoEfeito } from '@revela/core';
import { describe, expect, it } from 'vitest';
import { casasEspeciais, validarCasasEspeciais } from './index';

const valida = {
  id: 'mar-vermelho',
  casa: 12,
  efeito: { tipo: 'ande', casas: 4 },
  frase: 'O mar se abre e o povo atravessa a pé enxuto.',
  referencia: 'Êx 14.21-22',
  lugar: 'Mar Vermelho',
};

describe('casas especiais do conteúdo', () => {
  it('são as 12 casas da jornada do Êxodo, em ordem e sem repetir casa', () => {
    expect(casasEspeciais).toHaveLength(12);
    const casas = casasEspeciais.map((especial) => especial.casa);
    expect(casas).toEqual([...casas].sort((a, b) => a - b));
    expect(new Set(casas).size).toBe(casas.length);
  });

  it('nenhuma fica antes da casa 4 nem na casa 50', () => {
    for (const especial of casasEspeciais) {
      expect(especial.casa).toBeGreaterThanOrEqual(4);
      expect(especial.casa).toBeLessThan(CASA_FINAL);
    }
  });

  it('nenhum efeito leva a outra casa especial', () => {
    const casas = new Set(casasEspeciais.map((especial) => especial.casa));
    for (const { casa, efeito } of casasEspeciais) {
      if (efeito.tipo === 'percaAVez') continue;
      expect(casas.has(destinoDoEfeito(casa, efeito))).toBe(false);
    }
  });

  it('toda casa tem frase, referência e o lugar do evento', () => {
    for (const especial of casasEspeciais) {
      expect(especial.frase.trim()).not.toBe('');
      expect(especial.referencia.trim()).not.toBe('');
      expect(especial.lugar.trim()).not.toBe('');
    }
  });
});

describe('validação das casas especiais', () => {
  it('aceita uma casa válida', () => {
    expect(validarCasasEspeciais([valida])).toEqual([valida]);
  });

  it.each([
    ['antes da casa 4', [{ ...valida, casa: 3 }]],
    ['na casa 50', [{ ...valida, casa: 50 }]],
    ['com efeito de 0 casas', [{ ...valida, efeito: { tipo: 'volte', casas: 0 } }]],
    ['com efeito desconhecido', [{ ...valida, efeito: { tipo: 'pule' } }]],
    ['sem referência', [{ ...valida, referencia: ' ' }]],
    ['sem lugar', [{ ...valida, lugar: '' }]],
    ['repetindo a casa', [valida, { ...valida, id: 'outra' }]],
    ['repetindo o id', [valida, { ...valida, casa: 20 }]],
    [
      'com efeito que leva a outra casa especial',
      [valida, { ...valida, id: 'destino', casa: 16, efeito: { tipo: 'percaAVez' } }],
    ],
    [
      'com efeito que volta até outra casa especial',
      [
        { ...valida, id: 'origem', casa: 4, efeito: { tipo: 'percaAVez' } },
        { ...valida, casa: 9, efeito: { tipo: 'volte', casas: 5 } },
      ],
    ],
  ])('quebra com uma casa %s', (_, casas) => {
    expect(() => validarCasasEspeciais(casas)).toThrow();
  });
});
