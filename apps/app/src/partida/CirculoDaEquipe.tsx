import type { Cor } from '@revela/core';
import { View } from 'react-native';
import { IconeDaEquipe } from '../icones';
import { base, cor } from '../tema';

interface Props {
  equipe: Cor;
  tamanho: number;
  /** Claro com o ícone na cor da equipe, para ficar sobre um fundo da cor da equipe. */
  invertido?: boolean;
  /** Altura da base sólida embaixo do círculo. */
  altura?: number;
}

/** O círculo com o ícone da equipe, como nos cartões do protótipo. */
export function CirculoDaEquipe({ equipe, tamanho, invertido = false, altura = 3 }: Props) {
  return (
    <View
      style={{
        width: tamanho,
        height: tamanho,
        borderRadius: tamanho / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: invertido ? cor.superficie : cor.equipe[equipe],
        ...(altura > 0
          ? base(invertido ? cor.bordaForte : cor.equipeEscura[equipe], altura)
          : undefined),
      }}
    >
      <IconeDaEquipe
        equipe={equipe}
        tamanho={tamanho * 0.58}
        cor={invertido ? cor.equipe[equipe] : cor.superficie}
      />
    </View>
  );
}
