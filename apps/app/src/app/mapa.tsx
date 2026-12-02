import { Redirect, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Seta } from '../icones';
import { TAMANHO_DO_BOTAO_REDONDO } from '../partida/Desfazer';
import { usePartida } from '../partida/usePartida';
import { Tabuleiro } from '../tabuleiro/Tabuleiro';
import { base, cor, espaco, juntarSombras, raio, sombra, tipo } from '../tema';

/**
 * O tabuleiro só para olhar, aberto pelo botão do mapa na tela da dica: onde está
 * cada peão, sem mudar nada na rodada.
 */
export default function TelaDoMapa() {
  const estado = usePartida((p) => p.estado);
  const margens = useSafeAreaInsets();

  if (estado.fase === 'preparacao') return <Redirect href="/" />;
  const { equipes, equipeDaVez } = estado;

  function voltar() {
    if (router.canGoBack()) router.back();
    else router.replace('/dica');
  }

  const topo = margens.top + espaco.pequeno;
  return (
    <View style={styles.tela}>
      <Tabuleiro
        equipes={equipes}
        casasIniciais={equipes.map((equipe) => equipe.casa)}
        destaque={equipeDaVez}
        cobertoEmCima={topo + TAMANHO_DO_BOTAO_REDONDO + espaco.grande}
        cobertoEmBaixo={margens.bottom}
        topoDosBotoes={topo}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voltar à dica"
        onPress={voltar}
        style={({ pressed }) => [styles.voltar, { top: topo }, pressed && styles.apertado]}
      >
        <View style={styles.virada}>
          <Seta tamanho={20} cor={cor.marrom} />
        </View>
        <Text style={styles.textoVoltar}>Voltar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cor.mapa.areia },
  voltar: {
    position: 'absolute',
    left: espaco.tela,
    height: TAMANHO_DO_BOTAO_REDONDO,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.pequeno,
    paddingHorizontal: espaco.grande,
    borderRadius: raio.pilula,
    backgroundColor: cor.superficie,
    ...juntarSombras(base(cor.bordaForte), sombra.flutuante),
  },
  apertado: { transform: [{ translateY: 3 }] },
  virada: { transform: [{ scaleX: -1 }] },
  textoVoltar: { ...tipo.botao, fontSize: 15, color: cor.marrom },
});
