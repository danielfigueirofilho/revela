import { CASA_FINAL, equipeVencedora } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { CORES_NA_TELA } from '../partida/cores';
import { usePartida } from '../partida/usePartida';

/** Fim da partida: a equipe que chegou a Canaã e a posição final das outras. */
export default function Vitoria() {
  const estado = usePartida((p) => p.estado);
  const descartarPartida = usePartida((p) => p.descartarPartida);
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
    <View style={styles.tela}>
      <Text style={styles.rotulo}>Chegou a Canaã!</Text>
      <Text style={[styles.vencedora, { color: CORES_NA_TELA[vencedora.cor] }]}>
        {vencedora.nome}
      </Text>
      <Text style={styles.rotulo}>venceu a partida na casa {CASA_FINAL}.</Text>
      <View style={styles.outras}>
        {outras.map((equipe, i) => (
          <Text key={equipe.cor} style={styles.posicao}>
            {i + 2}º {equipe.nome}: casa {equipe.casa}
          </Text>
        ))}
      </View>
      <Botao titulo="Nova partida" onPress={novaPartida} />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    padding: 24,
    gap: 16,
    justifyContent: 'center',
  },
  rotulo: {
    fontSize: 20,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  vencedora: {
    fontSize: 36,
    fontWeight: '800',
    textAlign: 'center',
  },
  outras: {
    gap: 8,
    marginVertical: 16,
  },
  posicao: {
    fontSize: 18,
    color: '#3b2412',
    textAlign: 'center',
  },
});
