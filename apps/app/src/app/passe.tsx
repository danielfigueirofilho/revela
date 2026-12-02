import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { CORES_NA_TELA } from '../partida/cores';
import { usePartida } from '../partida/usePartida';

/**
 * Antes de cada rodada: mostra a equipe da vez e manda entregar o celular à
 * equipe leitora, que é quem lê as dicas.
 */
export default function Passe() {
  const estado = usePartida((p) => p.estado);

  if (estado.fase !== 'rodada') return <Redirect href="/" />;

  const daVez = estado.equipes[estado.equipeDaVez];
  const leitora = estado.equipes[estado.equipeLeitora];
  if (!daVez || !leitora) return <Redirect href="/" />;

  return (
    <View style={styles.tela}>
      {estado.perderamAVez?.map((i) => {
        const equipe = estado.equipes[i];
        return equipe ? (
          <Text key={equipe.cor} style={styles.rotulo}>
            {equipe.nome} perdeu a vez.
          </Text>
        ) : null;
      })}
      <Text style={styles.rotulo}>Vez da</Text>
      <Text style={[styles.equipe, { color: CORES_NA_TELA[daVez.cor] }]}>{daVez.nome}</Text>
      <Text style={styles.instrucao}>Passe o celular para a equipe leitora:</Text>
      <Text style={[styles.equipe, { color: CORES_NA_TELA[leitora.cor] }]}>{leitora.nome}</Text>
      <Botao titulo="Estamos com o celular" onPress={() => router.replace('/dica')} />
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
    fontSize: 18,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  equipe: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  instrucao: {
    fontSize: 20,
    color: '#3b2412',
    textAlign: 'center',
    marginTop: 24,
  },
});
