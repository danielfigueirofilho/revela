import type { Estado } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { Desfazer } from '../partida/Desfazer';
import { usePartida } from '../partida/usePartida';
import { lembrarCasas } from '../tabuleiro/casasLembradas';

/**
 * O fim de toda rodada. Primeiro a equipe leitora mostra o celular a todos e
 * revela; depois todos veem a carta inteira, e só então o peão anda.
 * Mostra só a referência, nunca o texto do versículo (ADR 0001).
 */
export default function Revelacao() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  if (estado.fase === 'fimDosPalpites') {
    return (
      <View style={[styles.tela, styles.centro]}>
        <Desfazer />
        <Text style={styles.titulo}>{descreverPalpites(estado)}</Text>
        <Text style={styles.instrucao}>Mostre o celular a todas as equipes.</Text>
        <Botao titulo="Revelar" onPress={() => despachar({ tipo: 'revelar' })} />
      </View>
    );
  }

  // Desfazer antes de revelar volta à tela de onde os palpites acabaram.
  if (estado.fase === 'rodada') return <Redirect href="/dica" />;
  if (estado.fase === 'soloScripturas') return <Redirect href="/solo" />;
  if (estado.fase === 'roubo') return <Redirect href="/roubo" />;
  if (estado.fase !== 'revelacao') return <Redirect href="/" />;

  const { carta, equipes } = estado;

  function moverPeao() {
    lembrarCasas(equipes);
    despachar({ tipo: 'moverPeao' });
    router.replace('/tabuleiro');
  }

  return (
    <ScrollView contentContainerStyle={styles.tela}>
      <Text style={styles.rotulo}>A resposta é</Text>
      <Text style={styles.resposta}>{carta.resposta}</Text>
      {carta.outrosNomes && carta.outrosNomes.length > 0 && (
        <Text style={styles.outrosNomes}>Outros nomes: {carta.outrosNomes.join(', ')}</Text>
      )}
      <Text style={styles.referencia}>{carta.referencia}</Text>
      <View style={styles.dicas}>
        {carta.dicas.map((dica, i) => (
          <Text key={i} style={styles.dica}>
            <Text style={styles.numero}>{i + 1}. </Text>
            {dica}
          </Text>
        ))}
      </View>
      <Botao titulo="Andar o peão" onPress={moverPeao} />
    </ScrollView>
  );
}

function descreverPalpites(estado: Extract<Estado, { fase: 'fimDosPalpites' }>): string {
  const { resultado } = estado;
  if (resultado.tipo === 'semAcerto') return 'Ninguém acertou.';
  if (resultado.tipo === 'roubo') return `${estado.equipes[resultado.equipe]?.nome ?? ''} roubou!`;
  const equipeDaVez = estado.equipes[estado.equipeDaVez]?.nome ?? '';
  if (resultado.tipo === 'solo') return `${equipeDaVez} achou no Solo Scripturas!`;
  return `${equipeDaVez} acertou na dica ${resultado.dica}!`;
}

const styles = StyleSheet.create({
  tela: {
    flexGrow: 1,
    padding: 24,
    gap: 16,
  },
  centro: {
    flex: 1,
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#3b2412',
    textAlign: 'center',
  },
  instrucao: {
    fontSize: 18,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  rotulo: {
    fontSize: 16,
    color: '#6b4a2f',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  resposta: {
    fontSize: 34,
    fontWeight: '800',
    color: '#3b2412',
    textAlign: 'center',
  },
  outrosNomes: {
    fontSize: 16,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  referencia: {
    fontSize: 18,
    fontWeight: '700',
    color: '#8a4b1f',
    textAlign: 'center',
  },
  dicas: {
    gap: 8,
  },
  dica: {
    fontSize: 16,
    lineHeight: 22,
    color: '#3b2412',
  },
  numero: {
    fontWeight: '700',
    color: '#8a4b1f',
  },
});
