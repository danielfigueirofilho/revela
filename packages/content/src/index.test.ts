import { TOTAL_DE_DICAS } from '@revela/core';
import { describe, expect, it } from 'vitest';
import { cartaFixa } from './index';

describe('carta fixa', () => {
  it('tem exatamente 10 dicas, nenhuma vazia', () => {
    expect(cartaFixa.dicas).toHaveLength(TOTAL_DE_DICAS);
    for (const dica of cartaFixa.dicas) expect(dica.trim()).not.toBe('');
  });

  it('tem resposta e referência', () => {
    expect(cartaFixa.resposta.trim()).not.toBe('');
    expect(cartaFixa.referencia.trim()).not.toBe('');
  });
});
