import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { cor } from '../tema';

const QUANTOS = 22;
const LARGURA = 390;
const ALTURA = 844;
const ALCANCE = 1400;

interface Props {
  /** Altura do centro dos raios, de 0 (topo) a 1 (pé da tela). */
  centro?: number;
}

/** Os raios de sol atrás da equipe, no passe do celular e na vitória. */
export function Raios({ centro = 0.36 }: Props) {
  const cx = LARGURA / 2;
  const cy = ALTURA * centro;
  const fatia = (2 * Math.PI) / QUANTOS;
  const caminhos = Array.from({ length: QUANTOS / 2 }, (_, i) => {
    const a = i * 2 * fatia;
    const b = a + fatia;
    const ponto = (angulo: number) =>
      `${(cx + Math.cos(angulo) * ALCANCE).toFixed(1)} ${(cy + Math.sin(angulo) * ALCANCE).toFixed(1)}`;
    return `M${cx} ${cy}L${ponto(a)}L${ponto(b)}Z`;
  });

  return (
    <Svg
      style={StyleSheet.absoluteFill}
      viewBox={`0 0 ${LARGURA} ${ALTURA}`}
      preserveAspectRatio="xMidYMid slice"
      pointerEvents="none"
    >
      {caminhos.map((d) => (
        <Path key={d} d={d} fill={cor.brilho} />
      ))}
    </Svg>
  );
}
