import type { Efeito } from '@revela/core';

/** Quantas casas, por extenso no singular ou no plural: "1 casa", "3 casas". */
export function quantasCasas(quantas: number): string {
  return quantas === 1 ? '1 casa' : `${quantas} casas`;
}

/** O efeito de uma casa especial como ele aparece para as equipes. */
export function descreverEfeito(efeito: Efeito): string {
  switch (efeito.tipo) {
    case 'ande':
      return `Ande ${quantasCasas(efeito.casas)}`;
    case 'volte':
      return `Volte ${quantasCasas(efeito.casas)}`;
    case 'percaAVez':
      return 'Perca a vez';
  }
}
