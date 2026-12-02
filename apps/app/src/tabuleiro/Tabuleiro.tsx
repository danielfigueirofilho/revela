import { tabuleiro } from '@revela/content';
import type { Equipe } from '@revela/core';
import { useEffect, useMemo } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { CORES_NA_TELA } from '../partida/cores';
import { base, cor, juntarSombras, raio, sombra } from '../tema';
import { deslocamentoNaCasa } from './geometria';
import { Mais, Menos } from './icones';
import { Mapa } from './Mapa';
import { Peao } from './Peao';

const { largura: LARGURA, altura: ALTURA, casas } = tabuleiro;
/** O zoom máximo, em relação ao mapa ajustado à largura da tela. */
const ZOOM_MAXIMO = 3;
const FATOR_DOS_BOTOES = 1.4;

interface Props {
  equipes: readonly Equipe[];
  /** De que casa cada peão sai ao abrir o tabuleiro (na ordem de `equipes`). */
  casasIniciais: readonly number[];
  /** A equipe que a câmera acompanha e que ganha o halo, ou null. */
  destaque: number | null;
  /** Quanto da tela fica coberto em cima (banner) e embaixo (painel), em pontos. */
  cobertoEmCima: number;
  cobertoEmBaixo: number;
  /** Onde ficam os botões de zoom, a partir do topo da tela. */
  topoDosBotoes: number;
}

/**
 * O tabuleiro: o mapa com os peões, que dá para arrastar e ampliar. A câmera
 * acompanha o peão em destaque enquanto ele anda.
 */
export function Tabuleiro({
  equipes,
  casasIniciais,
  destaque,
  cobertoEmCima,
  cobertoEmBaixo,
  topoDosBotoes,
}: Props) {
  // A câmera: o mapa aparece escalado por `escala` e deslocado por (tx, ty), na tela.
  const escala = useSharedValue(0);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const tela = useSharedValue({ largura: 0, altura: 0 });
  const cobertura = useSharedValue({ cima: cobertoEmCima, baixo: cobertoEmBaixo });
  const seguindo = useSharedValue(true);

  useEffect(() => {
    cobertura.set({ cima: cobertoEmCima, baixo: cobertoEmBaixo });
  }, [cobertoEmCima, cobertoEmBaixo, cobertura]);

  /** O menor zoom: o mapa inteiro na largura da tela. */
  function escalaMinima(larguraDaTela: number) {
    'worklet';
    return larguraDaTela / LARGURA;
  }

  function limitarX(valor: number, s: number) {
    'worklet';
    const sobra = tela.get().largura - LARGURA * s;
    return sobra >= 0 ? sobra / 2 : Math.min(0, Math.max(sobra, valor));
  }

  function limitarY(valor: number, s: number) {
    'worklet';
    const sobra = tela.get().altura - cobertura.get().baixo - ALTURA * s;
    return sobra >= 0 ? sobra / 2 : Math.min(0, Math.max(sobra, valor));
  }

  /** Põe o ponto (x, y) do mapa no meio da parte visível da tela. */
  function centrar(x: number, y: number, animar: boolean) {
    'worklet';
    const { largura, altura } = tela.get();
    const { cima, baixo } = cobertura.get();
    const s = escala.get();
    const novoX = limitarX(largura / 2 - x * s, s);
    const novoY = limitarY(cima + (altura - cima - baixo) / 2 - y * s, s);
    tx.set(animar ? withTiming(novoX, { duration: 350 }) : novoX);
    ty.set(animar ? withTiming(novoY, { duration: 350 }) : novoY);
  }

  function acompanhar(x: number, y: number) {
    'worklet';
    if (seguindo.get()) centrar(x, y, false);
  }

  /** Muda o zoom mantendo parado o ponto da tela (fx, fy). */
  function ampliar(fator: number, fx: number, fy: number, animar: boolean) {
    'worklet';
    const minima = escalaMinima(tela.get().largura);
    const s = escala.get();
    const nova = Math.min(minima * ZOOM_MAXIMO, Math.max(minima, s * fator));
    const novoX = limitarX(fx - ((fx - tx.get()) * nova) / s, nova);
    const novoY = limitarY(fy - ((fy - ty.get()) * nova) / s, nova);
    if (animar) {
      escala.set(withTiming(nova));
      tx.set(withTiming(novoX));
      ty.set(withTiming(novoY));
    } else {
      escala.set(nova);
      tx.set(novoX);
      ty.set(novoY);
    }
  }

  const casaDoDestaque = destaque === null ? null : (equipes[destaque]?.casa ?? null);
  const casaInicialDoDestaque = destaque === null ? null : (casasIniciais[destaque] ?? null);

  // A cada movimento, a câmera vai até o peão em destaque e volta a acompanhá-lo.
  useEffect(() => {
    if (casaInicialDoDestaque === null || tela.get().largura === 0) return;
    seguindo.set(true);
    const { x, y } = casas[casaInicialDoDestaque]!;
    centrar(x, y, true);
    // centrar só lê valores compartilhados; recalcular a cada render não muda nada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [casaDoDestaque]);

  function aoMedir(evento: LayoutChangeEvent) {
    const { width, height } = evento.nativeEvent.layout;
    const primeiraVez = tela.get().largura === 0;
    tela.set({ largura: width, altura: height });
    if (primeiraVez) {
      escala.set(escalaMinima(width));
      const casa = casaInicialDoDestaque ?? Math.max(...equipes.map((e) => e.casa), 0);
      const { x, y } = casas[casa]!;
      centrar(x, y, false);
    }
  }

  const arrastar = usePanGesture({
    onActivate: () => {
      seguindo.set(false);
    },
    onUpdate: (e) => {
      tx.set(limitarX(tx.get() + e.changeX, escala.get()));
      ty.set(limitarY(ty.get() + e.changeY, escala.get()));
    },
  });
  const pincar = usePinchGesture({
    onActivate: () => {
      seguindo.set(false);
    },
    onUpdate: (e) => {
      ampliar(e.scaleChange, e.focalX, e.focalY, false);
    },
  });
  const gestos = useSimultaneousGestures(arrastar, pincar);

  function botaoDeZoom(fator: number) {
    seguindo.set(false);
    const { largura, altura } = tela.get();
    const { cima, baixo } = cobertura.get();
    ampliar(fator, largura / 2, cima + (altura - cima - baixo) / 2, true);
  }

  const estiloDoMapa = useAnimatedStyle(() => ({
    opacity: escala.get() === 0 ? 0 : 1,
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: escala.get() }],
  }));

  // Peões na mesma casa ficam lado a lado.
  const deslocamentos = useMemo(
    () =>
      equipes.map((equipe, i) => {
        const juntas = equipes
          .map((outra, j) => ({ casa: outra.casa, j }))
          .filter((outra) => outra.casa === equipe.casa);
        return deslocamentoNaCasa(
          juntas.findIndex((outra) => outra.j === i),
          juntas.length,
        );
      }),
    [equipes],
  );

  return (
    <View style={styles.tela} onLayout={aoMedir}>
      <GestureDetector gesture={gestos}>
        <View style={styles.tela}>
          <Animated.View style={[styles.mapa, estiloDoMapa]}>
            <Mapa />
            {equipes.map((equipe, i) => (
              <Peao
                key={equipe.cor}
                corDaEquipe={CORES_NA_TELA[equipe.cor]}
                casa={equipe.casa}
                casaInicial={casasIniciais[i] ?? equipe.casa}
                deslocamento={deslocamentos[i]!}
                destacado={i === destaque}
                aoAndar={i === destaque ? acompanhar : undefined}
              />
            ))}
          </Animated.View>
        </View>
      </GestureDetector>
      <View style={[styles.zoom, { top: topoDosBotoes }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Aproximar"
          onPress={() => botaoDeZoom(FATOR_DOS_BOTOES)}
          style={({ pressed }) => [styles.botaoDeZoom, pressed && styles.apertado]}
        >
          <Mais />
        </Pressable>
        <View style={styles.divisor} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Afastar"
          onPress={() => botaoDeZoom(1 / FATOR_DOS_BOTOES)}
          style={({ pressed }) => [styles.botaoDeZoom, pressed && styles.apertado]}
        >
          <Menos />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: cor.mapa.areia,
  },
  mapa: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: LARGURA,
    height: ALTURA,
    transformOrigin: 'left top',
  },
  zoom: {
    position: 'absolute',
    right: 16,
    width: 42,
    borderRadius: raio.medio,
    backgroundColor: cor.superficie,
    ...juntarSombras(base(cor.bordaForte), sombra.flutuante),
  },
  botaoDeZoom: {
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  apertado: { opacity: 0.6 },
  divisor: {
    height: 1,
    marginHorizontal: 8,
    backgroundColor: cor.borda,
  },
});
