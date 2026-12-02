import Svg, { Circle, Path } from 'react-native-svg';

interface Props {
  tamanho?: number;
  cor?: string;
}

/** Seta para a direita (gire a peça para apontar para outro lado). */
export function Seta({ tamanho = 24, cor = '#fff' }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path
        d="M4 12h15M13 5.5 19.5 12 13 18.5"
        stroke={cor}
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

/** Pausa (perder a vez): dois traços inclinados. */
export function Pausa({ tamanho = 24, cor = '#fff' }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path
        d="M9 6 8 18M16 6l-1 12"
        stroke={cor}
        strokeWidth={3.4}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** Livro aberto, da referência bíblica. */
export function Livro({ tamanho = 18, cor = '#1e1611' }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path
        d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5M12 6.5C14 5 17 4.5 20.5 5v13c-3.5-.5-6.5 0-8.5 1.5M12 6.5v13"
        stroke={cor}
        strokeWidth={2.2}
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function Mais({ tamanho = 22, cor = '#734d2f' }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M12 4v16M4 12h16" stroke={cor} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

export function Menos({ tamanho = 22, cor = '#734d2f' }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M4 12h16" stroke={cor} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

/** A silhueta do peão, para os círculos das equipes no placar. */
export function SilhuetaDoPeao({ tamanho = 18, cor = '#fff' }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Circle cx={12} cy={6.5} r={4} fill={cor} />
      <Path d="M8.5 11.5h7L18 19H6z" fill={cor} />
      <Path d="M5 19.5h14v2.5H5z" fill={cor} />
    </Svg>
  );
}
