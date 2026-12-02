import type { Categoria, Cor } from '@revela/core';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { cor as paleta } from './tema';

interface Props {
  tamanho?: number;
  cor?: string;
}

/** Os traços dos ícones: arredondados, como no protótipo. */
const traco = {
  fill: 'none',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Seta para a direita (gire a peça para apontar para outro lado). */
export function Seta({ tamanho = 24, cor = paleta.superficie }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M4 12h15M13 5.5 19.5 12 13 18.5" stroke={cor} strokeWidth={3.2} {...traco} />
    </Svg>
  );
}

/** Seta para cima, para subir uma equipe na ordem. */
export function SetaParaCima({ tamanho = 20, cor = paleta.textoDesabilitado }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M12 20V5M5.5 11 12 4.5 18.5 11" stroke={cor} strokeWidth={3} {...traco} />
    </Svg>
  );
}

/** Pausa (perder a vez): dois traços inclinados. */
export function Pausa({ tamanho = 24, cor = paleta.superficie }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M9 6 8 18M16 6l-1 12" stroke={cor} strokeWidth={3.4} {...traco} />
    </Svg>
  );
}

/** Livro aberto, da referência bíblica. */
export function Livro({ tamanho = 18, cor = paleta.texto }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path
        d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5M12 6.5C14 5 17 4.5 20.5 5v13c-3.5-.5-6.5 0-8.5 1.5M12 6.5v13"
        stroke={cor}
        strokeWidth={2.2}
        {...traco}
      />
    </Svg>
  );
}

/** Mapa dobrado, do botão que abre o tabuleiro. */
export function Mapa({ tamanho = 22, cor = paleta.marrom }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path
        d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20zM9 4v13.5M15 6.5V20"
        stroke={cor}
        strokeWidth={2.2}
        {...traco}
      />
    </Svg>
  );
}

export function Mais({ tamanho = 22, cor = paleta.marrom }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M12 4v16M4 12h16" stroke={cor} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

export function Menos({ tamanho = 22, cor = paleta.marrom }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M4 12h16" stroke={cor} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

/** Xis, para remover uma equipe. */
export function Fechar({ tamanho = 18, cor = paleta.textoDesabilitado }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M6 6l12 12M18 6 6 18" stroke={cor} strokeWidth={3} {...traco} />
    </Svg>
  );
}

/** Visto, do acerto. */
export function Visto({ tamanho = 22, cor = paleta.superficie }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path d="M4.5 12.5 9.5 17.5 19.5 6.5" stroke={cor} strokeWidth={3.4} {...traco} />
    </Svg>
  );
}

/** Olho riscado: a resposta está escondida. */
export function OlhoFechado({ tamanho = 22, cor = paleta.superficie }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path
        d="M3 12s3.3-6 9-6 9 6 9 6-3.3 6-9 6-9-6-9-6zM9.5 12a2.5 2.5 0 0 0 5 0M4 4l16 16"
        stroke={cor}
        strokeWidth={2.2}
        {...traco}
      />
    </Svg>
  );
}

/** Olho aberto: a resposta está à mostra. */
export function OlhoAberto({ tamanho = 22, cor = paleta.superficie }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path
        d="M3 12s3.3-6 9-6 9 6 9 6-3.3 6-9 6-9-6-9-6z"
        stroke={cor}
        strokeWidth={2.2}
        {...traco}
      />
      <Circle cx={12} cy={12} r={2.6} fill={cor} />
    </Svg>
  );
}

export function Cadeado({ tamanho = 18, cor = paleta.textoApagado }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Rect
        x={5}
        y={10.5}
        width={14}
        height={10}
        rx={2.5}
        stroke={cor}
        strokeWidth={2.2}
        fill="none"
      />
      <Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke={cor} strokeWidth={2.2} {...traco} />
    </Svg>
  );
}

export function Estrela({ tamanho = 18, cor = paleta.texto }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Path
        d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.5l-5.4 2.9 1.2-5.9-4.4-4.1 6-.7z"
        fill={cor}
        stroke={cor}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** A silhueta do peão. */
export function SilhuetaDoPeao({ tamanho = 18, cor = paleta.superficie }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      <Circle cx={12} cy={6.5} r={4} fill={cor} />
      <Path d="M8.5 11.5h7L18 19H6z" fill={cor} />
      <Path d="M5 19.5h14v2.5H5z" fill={cor} />
    </Svg>
  );
}

/** O ícone de cada categoria de carta, na etiqueta da dica e da revelação. */
export function IconeDaCategoria({
  categoria,
  tamanho = 16,
  cor = paleta.superficie,
}: Props & { categoria: Categoria }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      {categoria === 'pessoa' && (
        <>
          <Circle cx={12} cy={7.5} r={4} fill={cor} />
          <Path d="M4.5 20.5c0-4.2 3.4-7 7.5-7s7.5 2.8 7.5 7z" fill={cor} />
        </>
      )}
      {categoria === 'lugar' && (
        <>
          <Path d="M12 21.5s-7-6.4-7-12a7 7 0 0 1 14 0c0 5.6-7 12-7 12z" fill={cor} />
        </>
      )}
      {categoria === 'coisa' && (
        <Path
          d="M3.5 8 12 3.5 20.5 8v8.5L12 21l-8.5-4.5zM3.5 8 12 12.5 20.5 8M12 12.5V21"
          stroke={cor}
          strokeWidth={2.2}
          {...traco}
        />
      )}
      {categoria === 'evento' && (
        <>
          <Rect x={3.5} y={5.5} width={17} height={15} rx={3} fill={cor} />
          <Path d="M8 3v4M16 3v4" stroke={cor} strokeWidth={2.4} strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}

/**
 * O ícone de cada equipe (protótipo: 01 e 05): a roxa tem um rosto, a azul uma coluna,
 * a laranja uma tocha e a amarela um ramo.
 */
export function IconeDaEquipe({
  equipe,
  tamanho = 22,
  cor = paleta.superficie,
}: Props & { equipe: Cor }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      {equipe === 'roxa' && (
        <>
          <Circle cx={12} cy={12} r={8.4} stroke={cor} strokeWidth={2.4} fill="none" />
          <Circle cx={9.4} cy={10.6} r={1.6} fill={cor} />
          <Circle cx={14.6} cy={10.6} r={1.6} fill={cor} />
          <Path
            d="M9.6 13.6h4.8L12 16.6z"
            fill={cor}
            stroke={cor}
            strokeWidth={1}
            strokeLinejoin="round"
          />
        </>
      )}
      {equipe === 'azul' && (
        <>
          <Rect x={5} y={4.2} width={14} height={2.2} rx={1.1} fill={cor} />
          <Path
            d="M8.6 8.6v8.2M12 8.6v8.2M15.4 8.6v8.2"
            stroke={cor}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Rect x={7} y={6.6} width={10} height={1.6} rx={0.8} fill={cor} />
          <Rect x={5} y={17.6} width={14} height={2.2} rx={1.1} fill={cor} />
        </>
      )}
      {equipe === 'laranja' && (
        <>
          <Path
            d="M12 2.8c0 0-2.9 3.5-2.9 5.9a2.9 2.9 0 0 0 5.8 0c0-2.4-2.9-5.9-2.9-5.9z"
            fill={cor}
          />
          <Path d="M9.4 12.6h5.2l-1.2 8.6h-2.8z" fill={cor} strokeLinejoin="round" />
        </>
      )}
      {equipe === 'amarela' && (
        <Path
          d="M12 21V10.5M8.6 17h6.8M12 11 7.8 6.2M12 11l-1.6-7M12 11l1.6-7M12 11l4.2-4.8"
          stroke={cor}
          strokeWidth={2.2}
          {...traco}
        />
      )}
    </Svg>
  );
}

/** A coroa da equipe que venceu, por cima do ícone. */
export function Coroa({ tamanho = 40, cor = paleta.texto }: Props) {
  return (
    <Svg width={tamanho} height={tamanho * 0.4} viewBox="0 0 24 9.6">
      <Path d="M3 2.5 7.5 7 12 2 16.5 7 21 2.5" stroke={cor} strokeWidth={2.6} {...traco} />
    </Svg>
  );
}

/** A alça de arrastar: seis pontos. */
export function Alca({ tamanho = 18, cor = paleta.textoDesabilitado }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24">
      {[6, 12, 18].map((y) =>
        [9, 15].map((x) => <Circle key={`${x}${y}`} cx={x} cy={y} r={1.9} fill={cor} />),
      )}
    </Svg>
  );
}
