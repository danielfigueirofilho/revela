import { tabuleiro } from '@revela/content';
import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { cor } from '../tema';

const { casas } = tabuleiro;

/** Quanto o peão espera antes de andar, para a tela aparecer primeiro. */
export const ESPERA_PARA_ANDAR = 500;
/** Quanto dura cada pulo de uma casa para a vizinha. */
export const DURACAO_DO_PASSO = 260;

const LARGURA = 30;
const ALTURA = 44;
const RAIO_DO_HALO = 32;

/** Quanto tempo o peão leva para ir da casa `de` até a casa `para`, casa a casa. */
export function duracaoDoMovimento(de: number, para: number): number {
  return de === para ? 0 : ESPERA_PARA_ANDAR + Math.abs(para - de) * DURACAO_DO_PASSO;
}

/** As casas por onde o peão passa, sem a de saída e com a de chegada. */
function caminho(de: number, para: number): number[] {
  const passo = para > de ? 1 : -1;
  return Array.from({ length: Math.abs(para - de) }, (_, i) => de + passo * (i + 1));
}

interface Props {
  corDaEquipe: string;
  /** Onde o peão está no estado do jogo. */
  casa: number;
  /** De onde o peão sai ao aparecer (a casa antes do último movimento). */
  casaInicial: number;
  /** Deslocamento dentro da casa, para peões na mesma casa não se cobrirem. */
  deslocamento: { dx: number; dy: number };
  destacado: boolean;
  /** Chamado a cada quadro enquanto o peão anda, para a câmera acompanhar. */
  aoAndar?: (x: number, y: number) => void;
}

/** O peão de uma equipe, que anda casa a casa (pulando) até a casa do estado. */
export function Peao({ corDaEquipe, casa, casaInicial, deslocamento, destacado, aoAndar }: Props) {
  const inicio = casas[casaInicial]!;
  const x = useSharedValue(inicio.x);
  const y = useSharedValue(inicio.y);
  const salto = useSharedValue(0);
  const dx = useSharedValue(deslocamento.dx);
  const dy = useSharedValue(deslocamento.dy);
  const exibida = useRef(casaInicial);

  useEffect(() => {
    const de = exibida.current;
    exibida.current = casa;
    if (de === casa) {
      dx.set(withTiming(deslocamento.dx));
      dy.set(withTiming(deslocamento.dy));
      return;
    }
    const passos = caminho(de, casa);
    const total = passos.length * DURACAO_DO_PASSO;
    const andar = (eixo: 'x' | 'y') =>
      withDelay(
        ESPERA_PARA_ANDAR,
        withSequence(
          ...passos.map((c) =>
            withTiming(casas[c]![eixo], {
              duration: DURACAO_DO_PASSO,
              easing: Easing.inOut(Easing.quad),
            }),
          ),
        ),
      );
    x.set(andar('x'));
    y.set(andar('y'));
    salto.set(
      withDelay(
        ESPERA_PARA_ANDAR,
        withSequence(
          ...passos.flatMap(() => [
            withTiming(-14, { duration: DURACAO_DO_PASSO / 2, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: DURACAO_DO_PASSO / 2, easing: Easing.in(Easing.quad) }),
          ]),
        ),
      ),
    );
    // Anda pelo meio da casa e, ao chegar, abre espaço para quem já estava lá.
    dx.set(
      withSequence(
        withTiming(0, { duration: 200 }),
        withDelay(ESPERA_PARA_ANDAR + total - 200, withTiming(deslocamento.dx)),
      ),
    );
    dy.set(
      withSequence(
        withTiming(0, { duration: 200 }),
        withDelay(ESPERA_PARA_ANDAR + total - 200, withTiming(deslocamento.dy)),
      ),
    );
  }, [casa, deslocamento.dx, deslocamento.dy, dx, dy, salto, x, y]);

  useAnimatedReaction(
    () => ({ x: x.get(), y: y.get() }),
    (agora, antes) => {
      if (aoAndar && antes && (agora.x !== antes.x || agora.y !== antes.y)) {
        aoAndar(agora.x, agora.y);
      }
    },
  );

  const estiloDoPeao = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() + dx.get() - LARGURA / 2 },
      { translateY: y.get() + dy.get() + salto.get() - ALTURA + 8 },
    ],
  }));
  const estiloDoHalo = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() + dx.get() - RAIO_DO_HALO },
      { translateY: y.get() + dy.get() - RAIO_DO_HALO },
    ],
  }));

  return (
    <>
      {destacado && (
        <Animated.View pointerEvents="none" style={[styles.camada, estiloDoHalo]}>
          <Svg width={RAIO_DO_HALO * 2} height={RAIO_DO_HALO * 2}>
            <Circle
              cx={RAIO_DO_HALO}
              cy={RAIO_DO_HALO}
              r={RAIO_DO_HALO - 1}
              fill={corDaEquipe}
              opacity={0.18}
            />
            <Circle
              cx={RAIO_DO_HALO}
              cy={RAIO_DO_HALO}
              r={RAIO_DO_HALO - 9}
              fill="none"
              stroke={corDaEquipe}
              strokeWidth={2.5}
              strokeDasharray="4 5"
            />
          </Svg>
        </Animated.View>
      )}
      <Animated.View pointerEvents="none" style={[styles.camada, estiloDoPeao]}>
        <FiguraDoPeao corDaEquipe={corDaEquipe} />
      </Animated.View>
    </>
  );
}

/** O desenho do peão: cabeça, gola, corpo e base, com contorno branco. */
function FiguraDoPeao({ corDaEquipe }: { corDaEquipe: string }) {
  return (
    <Svg width={LARGURA} height={ALTURA} viewBox={`0 0 ${LARGURA} ${ALTURA}`}>
      <Ellipse cx={15} cy={40} rx={12} ry={3.5} fill="rgba(60, 40, 20, 0.22)" />
      <G fill={corDaEquipe} stroke={cor.superficie} strokeWidth={2.5} strokeLinejoin="round">
        <Path d="M7,37 C7,30 10.5,25 12,20 L18,20 C19.5,25 23,30 23,37 Z" />
        <Path d="M4,35.5 h22 a2.5,2.5 0 0 1 0,5 h-22 a2.5,2.5 0 0 1 0,-5 Z" />
        <Circle cx={15} cy={11} r={8} />
      </G>
      <Ellipse cx={15} cy={20} rx={6.5} ry={2.2} fill={corDaEquipe} />
      <Circle cx={12.5} cy={8.5} r={2.4} fill={cor.superficie} opacity={0.5} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  camada: { position: 'absolute', left: 0, top: 0 },
});
