import type { Cor } from '@revela/core';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { cor } from '../tema';

type Tipo = 'casa' | 'ande' | 'volte' | 'perca';

/** As casas do desenho, entre a largada e Canaã: algumas especiais, como no tabuleiro. */
const CASAS: readonly { x: number; y: number; tipo: Tipo }[] = [
  { x: 112, y: 50, tipo: 'casa' },
  { x: 142, y: 44, tipo: 'ande' },
  { x: 172, y: 48, tipo: 'casa' },
  { x: 202, y: 54, tipo: 'volte' },
  { x: 232, y: 52, tipo: 'casa' },
  { x: 262, y: 46, tipo: 'perca' },
  { x: 292, y: 40, tipo: 'casa' },
];

const CORES: Record<Tipo, { fundo: string; base: string }> = {
  casa: { fundo: cor.mapa.casa, base: cor.mapa.casaBase },
  ande: { fundo: cor.verde, base: cor.verdeEscuro },
  volte: { fundo: cor.vermelho, base: cor.vermelhoEscuro },
  perca: { fundo: cor.cinza, base: cor.cinzaEscuro },
};

const LADO = 22;

/**
 * A jornada em miniatura, do Egito a Canaã, com os peões das equipes na casa 0
 * (protótipo: "01 · Equipes").
 */
export function Jornada({ equipes }: { equipes: readonly Cor[] }) {
  return (
    <Svg width="100%" height={88} viewBox="0 0 360 80">
      {/* Pirâmide do Egito */}
      <Path d="M8 66 34 34 60 66z" fill={cor.mapa.pedra} />
      <Path d="M34 34 60 66H44z" fill={cor.mapa.pedraSombra} />

      {/* A largada, com os peões */}
      <Rect x={70} y={57} width={26} height={16} rx={5} fill={cor.mapa.largadaBase} />
      <Rect x={70} y={52} width={26} height={17} rx={5} fill={cor.mapa.largada} />
      {equipes.map((equipe, i) => (
        <Peao key={equipe} x={83 + (i - (equipes.length - 1) / 2) * 8} y={28} cor={equipe} />
      ))}

      {CASAS.map(({ x, y, tipo }) => (
        <G key={x}>
          <Rect x={x} y={y + 4} width={LADO} height={LADO} rx={5} fill={CORES[tipo].base} />
          <Rect x={x} y={y} width={LADO} height={LADO} rx={5} fill={CORES[tipo].fundo} />
        </G>
      ))}

      {/* Canaã */}
      <Path d="M324 6v20" stroke={cor.marrom} strokeWidth={1.6} />
      <Path d="M324.8 6h11l-4 4 4 4h-11z" fill={cor.ouro} />
      <Rect
        x={316}
        y={30}
        width={40}
        height={36}
        rx={4}
        fill={cor.mapa.castelo}
        stroke={cor.mapa.montanha}
        strokeWidth={2.4}
      />
      <Path
        d="M314 24h7v6h5v-6h6v6h5v-6h6v6h5v-6h6v8h-40z"
        fill={cor.mapa.castelo}
        stroke={cor.mapa.montanha}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path d="M330 66V54a6 6 0 0 1 12 0v12z" fill={cor.mapa.montanhaSombra} />
    </Svg>
  );
}

function Peao({ x, y, cor: equipe }: { x: number; y: number; cor: Cor }) {
  const fundo = cor.equipe[equipe];
  return (
    <G>
      <Circle cx={x} cy={y + 5} r={5.6} fill={fundo} />
      <Path d={`M${x - 4.6} ${y + 10}h9.2l3.4 12.5h-16z`} fill={fundo} />
    </G>
  );
}
