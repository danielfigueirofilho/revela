import { TOTAL_DE_DICAS } from '@revela/core';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { usePartida } from '../partida/usePartida';

/**
 * Tela da equipe leitora: uma dica por vez. A resposta fica oculta, para a
 * equipe da vez não ver por cima do ombro, até a leitora tocar para conferir.
 */
export default function Dica() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  if (estado.fase === 'fimDosPalpites') return <Redirect href="/revelacao" />;
  if (estado.fase !== 'rodada') return <Redirect href="/" />;

  const equipeDaVez = estado.equipes[estado.equipeDaVez]?.nome;

  return (
    <View style={styles.tela}>
      <Text style={styles.contexto}>{equipeDaVez} responde</Text>
      <Text style={styles.numero}>
        Dica {estado.dica} de {TOTAL_DE_DICAS}
      </Text>
      <Text style={styles.dica}>{estado.carta.dicas[estado.dica - 1]}</Text>
      <Conferir
        key={estado.dica}
        resposta={estado.carta.resposta}
        outrosNomes={estado.carta.outrosNomes}
      />
      <View style={styles.botoes}>
        <Botao
          titulo="Errou → próxima"
          variante="secundario"
          onPress={() => despachar({ tipo: 'proximaDica' })}
        />
        <Botao titulo="Acertou!" onPress={() => despachar({ tipo: 'acertou' })} />
      </View>
    </View>
  );
}

interface PropsDoConferir {
  resposta: string;
  outrosNomes?: readonly string[] | undefined;
}

/**
 * A resposta e os outros nomes, ocultos até a equipe leitora tocar.
 * Voltam a se ocultar a cada nova dica.
 */
function Conferir({ resposta, outrosNomes }: PropsDoConferir) {
  const [visivel, setVisivel] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={visivel ? 'Ocultar a resposta' : 'Tocar para conferir a resposta'}
      onPress={() => setVisivel((v) => !v)}
      style={styles.conferir}
    >
      {visivel ? (
        <>
          <Text style={styles.resposta}>{resposta}</Text>
          {outrosNomes && outrosNomes.length > 0 && (
            <Text style={styles.outrosNomes}>Outros nomes: {outrosNomes.join(', ')}</Text>
          )}
          <Text style={styles.aviso}>Toque para ocultar</Text>
        </>
      ) : (
        <Text style={styles.aviso}>Tocar para conferir</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  contexto: {
    fontSize: 16,
    color: '#6b4a2f',
  },
  numero: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8a4b1f',
    textTransform: 'uppercase',
  },
  dica: {
    flex: 1,
    fontSize: 28,
    lineHeight: 36,
    color: '#3b2412',
  },
  conferir: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#c9a27a',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  resposta: {
    fontSize: 24,
    fontWeight: '800',
    color: '#3b2412',
  },
  outrosNomes: {
    fontSize: 16,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  aviso: {
    fontSize: 15,
    color: '#8a4b1f',
  },
  botoes: {
    gap: 12,
  },
});
