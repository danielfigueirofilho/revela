import { CASAS_DO_ROUBO, equipesQuePodemRoubar } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { Conferir } from '../partida/Conferir';
import { Desfazer } from '../partida/Desfazer';
import { usePartida } from '../partida/usePartida';

/**
 * Tela da equipe leitora quando a equipe da vez não acertou. Com uma só equipe
 * podendo roubar (3 equipes), ela dá um palpite sem contagem; com duas (4 equipes),
 * a leitora conta até 3 e as duas falam ao mesmo tempo. A leitora registra quem
 * acertou primeiro, ou ninguém, e a rodada segue para a revelação.
 */
export default function Roubo() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  if (estado.fase === 'fimDosPalpites') return <Redirect href="/revelacao" />;
  // Desfazer o que abriu o roubo volta à dica 10 ou ao Solo Scripturas.
  if (estado.fase === 'rodada') return <Redirect href="/dica" />;
  if (estado.fase === 'soloScripturas') return <Redirect href="/solo" />;
  if (estado.fase !== 'roubo') return <Redirect href="/" />;

  const nome = (i: number) => estado.equipes[i]?.nome ?? '';
  const podemRoubar = equipesQuePodemRoubar(estado);

  function registrar(equipe: number | null) {
    despachar({ tipo: 'registrarRoubo', equipe });
    router.replace('/revelacao');
  }

  return (
    <View style={styles.tela}>
      <Desfazer />
      <Text style={styles.titulo}>Roubo!</Text>
      <Text style={styles.contexto}>{nome(estado.equipeDaVez)} não acertou.</Text>
      <Text style={styles.instrucao}>
        {podemRoubar.length === 1
          ? `${nome(podemRoubar[0] ?? -1)}, dê um único palpite.`
          : `${nome(estado.equipeLeitora)}, conte até 3. ${podemRoubar.map(nome).join(' e ')} dizem um palpite ao mesmo tempo.`}
      </Text>
      <Text style={styles.regra}>
        {podemRoubar.length === 1
          ? `Se acertar, anda ${CASAS_DO_ROUBO} casas.`
          : `Só a primeira a dizer a resposta certa anda ${CASAS_DO_ROUBO} casas. Se acertarem juntas, ninguém anda.`}
      </Text>
      <Conferir resposta={estado.carta.resposta} outrosNomes={estado.carta.outrosNomes} />
      <View style={styles.botoes}>
        {podemRoubar.map((i) => (
          <Botao key={i} titulo={`${nome(i)} acertou`} onPress={() => registrar(i)} />
        ))}
        <Botao
          titulo="Ninguém acertou / Empate"
          variante="secundario"
          onPress={() => registrar(null)}
        />
      </View>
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
  titulo: {
    fontSize: 32,
    fontWeight: '800',
    color: '#3b2412',
    textAlign: 'center',
  },
  contexto: {
    fontSize: 16,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  instrucao: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    color: '#3b2412',
    textAlign: 'center',
  },
  regra: {
    fontSize: 16,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  botoes: {
    gap: 12,
  },
});
