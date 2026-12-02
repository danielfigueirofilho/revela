import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

interface Props {
  resposta: string;
  outrosNomes?: readonly string[] | undefined;
}

/**
 * A resposta e os outros nomes, ocultos até a equipe leitora tocar, para quem
 * dá o palpite não ver por cima do ombro. Para voltar a ocultar a cada dica,
 * a tela troca a `key`.
 */
export function Conferir({ resposta, outrosNomes }: Props) {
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
});
