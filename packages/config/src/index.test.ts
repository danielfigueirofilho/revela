import { describe, expect, it } from 'vitest';
import { adsProviderVazio, flags, purchaseProviderVazio } from './index';

describe('@revela/config', () => {
  it('nasce com anúncios e modo pago desligados', () => {
    expect(flags).toEqual({ anuncios: false, modoPago: false });
  });

  it('o provider de anúncios vazio não faz nada', async () => {
    await expect(adsProviderVazio.exibirAnuncio()).resolves.toBeUndefined();
  });

  it('o provider de compras vazio não conclui compras nem lista produtos', async () => {
    await expect(purchaseProviderVazio.comprar('pacote-1')).resolves.toBe(false);
    await expect(purchaseProviderVazio.produtosComprados()).resolves.toEqual([]);
  });
});
