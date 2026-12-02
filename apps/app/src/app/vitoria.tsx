import { equipeVencedora } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Coroa, IconeDaEquipe } from '../icones';
import { Botao } from '../partida/Botao';
import { Raios } from '../partida/Raios';
import { usePartida } from '../partida/usePartida';
import { base, cor, espaco, fonte, juntarSombras, raio, sombra, tipo } from '../tema';

/** Fim da partida: a equipe que chegou a Canaã e a posição final das outras. */
export default function Vitoria() {
  const estado = usePartida((p) => p.estado);
  const descartarPartida = usePartida((p) => p.descartarPartida);
  const margens = useSafeAreaInsets();
  const indice = equipeVencedora(estado);

  if (estado.fase === 'preparacao' || indice === null) return <Redirect href="/" />;
  const vencedora = estado.equipes[indice];
  if (!vencedora) return <Redirect href="/" />;

  function novaPartida() {
    router.replace('/equipes');
    // A partida terminou: não há o que guardar.
    descartarPartida();
  }

  const outras = estado.equipes.filter((_, i) => i !== indice).sort((a, b) => b.casa - a.casa);

  return (
    <View style={[styles.tela, { backgroundColor: cor.equipe[vencedora.cor] }]}>
      <Raios centro={0.3} />
      <Confete />
      <View style={[styles.topo, { paddingTop: margens.top + espaco.enorme }]}>
        <View style={styles.medalha}>
          <Coroa tamanho={58} />
          <IconeDaEquipe equipe={vencedora.cor} tamanho={92} cor={cor.texto} />
        </View>
        <Text style={styles.chegou}>Chegou a Canaã!</Text>
        <Text style={styles.vencedora} adjustsFontSizeToFit numberOfLines={3}>
          {vencedora.nome} venceu
        </Text>
      </View>

      <View style={[styles.placar, { paddingBottom: margens.bottom + espaco.enorme }]}>
        {outras.map((equipe, i) => (
          <View key={equipe.cor} style={[styles.linha, i > 0 && styles.divisor]}>
            <Text style={styles.posicao}>{i + 2}º</Text>
            <View style={[styles.marca, { backgroundColor: cor.equipe[equipe.cor] }]} />
            <Text style={styles.nome} numberOfLines={1}>
              {equipe.nome}
            </Text>
            <Text style={styles.casa}>
              casa <Text style={styles.numero}>{equipe.casa}</Text>
            </Text>
          </View>
        ))}
        <Botao titulo="Nova partida" variante="ouro" onPress={novaPartida} estilo={styles.botao} />
      </View>
    </View>
  );
}

/** Os confetes que caem por cima dos raios. */
function Confete() {
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      viewBox="0 0 390 844"
      preserveAspectRatio="xMidYMin slice"
      pointerEvents="none"
    >
      <Rect
        x={16}
        y={124}
        width={10}
        height={16}
        rx={3}
        fill={cor.ouroClaro}
        transform="rotate(20 21 132)"
      />
      <Path
        d="M246 102c8-8 14 8 22 0s14 8 22 0"
        stroke={cor.ouroClaro}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <Rect
        x={296}
        y={152}
        width={10}
        height={16}
        rx={3}
        fill={cor.superficie}
        transform="rotate(-35 301 160)"
      />
      <Circle cx={56} cy={232} r={5} fill={cor.equipeClara.azul} />
      <Circle cx={277} cy={262} r={5} fill={cor.ouroClaro} />
      <Rect
        x={36}
        y={352}
        width={9}
        height={14}
        rx={3}
        fill={cor.superficie}
        transform="rotate(-15 40 359)"
      />
      <Rect
        x={306}
        y={362}
        width={9}
        height={14}
        rx={3}
        fill={cor.equipeClara.laranja}
        transform="rotate(40 310 369)"
      />
      <Path
        d="M22 528c7-7 12 7 19 0s12 7 19 0"
        stroke={cor.equipeClara.azul}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  topo: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: espaco.tela,
    gap: espaco.pequeno,
  },
  medalha: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espaco.enorme * 1.5,
    backgroundColor: cor.ouro,
    ...juntarSombras(base(cor.ouroEscuro, 8), sombra.flutuante),
  },
  chegou: { ...tipo.rotulo, fontSize: 15, letterSpacing: 3, color: cor.ouroClaro },
  vencedora: {
    ...tipo.tituloGrande,
    fontSize: 46,
    lineHeight: 50,
    color: cor.superficie,
    textAlign: 'center',
  },
  placar: {
    paddingTop: espaco.pequeno,
    paddingHorizontal: espaco.tela,
    borderTopLeftRadius: raio.painel,
    borderTopRightRadius: raio.painel,
    backgroundColor: cor.superficie,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.grande,
    minHeight: 49,
    paddingHorizontal: 4,
  },
  divisor: { borderTopWidth: 1, borderColor: cor.borda },
  posicao: {
    width: 22,
    fontFamily: fonte.displayPreta,
    fontSize: 15,
    color: cor.textoDesabilitado,
  },
  marca: { width: 14, height: 14, borderRadius: 7 },
  nome: { flex: 1, ...tipo.nome, color: cor.texto },
  casa: { fontFamily: fonte.display, fontSize: 14, color: cor.textoSuave },
  numero: { fontFamily: fonte.displayPreta, fontSize: 20, color: cor.texto },
  botao: { marginTop: espaco.medio },
});
