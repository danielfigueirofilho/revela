/**
 * Flags de recursos futuros. Ficam desligadas no MVP: ligar uma delas
 * não deve exigir mexer nas telas, só trocar a implementação do provider.
 */
export const flags = {
  anuncios: false,
  modoPago: false,
} as const;

export interface AdsProvider {
  /** Mostra um anúncio entre rodadas, se houver um disponível. */
  exibirAnuncio(): Promise<void>;
}

export interface PurchaseProvider {
  /** Tenta comprar um produto. Resolve `true` se a compra foi concluída. */
  comprar(produtoId: string): Promise<boolean>;
  /** Ids dos produtos que o dispositivo já comprou. */
  produtosComprados(): Promise<string[]>;
}

/** Implementação vazia: não mostra nada. */
export const adsProviderVazio: AdsProvider = {
  async exibirAnuncio() {},
};

/** Implementação vazia: nenhuma compra acontece e nada foi comprado. */
export const purchaseProviderVazio: PurchaseProvider = {
  async comprar() {
    return false;
  },
  async produtosComprados() {
    return [];
  },
};
