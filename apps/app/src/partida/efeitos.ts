import type { Efeito } from '@revela/core';

function casas(quantas: number): string {
  return quantas === 1 ? '1 casa' : `${quantas} casas`;
}

/** O efeito de uma casa especial como ele aparece para as equipes. */
export function descreverEfeito(efeito: Efeito): string {
  switch (efeito.tipo) {
    case 'ande':
      return `Ande ${casas(efeito.casas)}`;
    case 'volte':
      return `Volte ${casas(efeito.casas)}`;
    case 'percaAVez':
      return 'Perca a vez';
  }
}
