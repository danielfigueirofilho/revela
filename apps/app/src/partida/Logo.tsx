import { StyleSheet, Text, View } from 'react-native';
import { cor, fonte, tipo } from '../tema';

/** O logo "Revela!" e a frase de baixo, no topo da tela inicial e da de equipes. */
export function Logo({ frase }: { frase: string }) {
  return (
    <View style={styles.logo}>
      <Text style={styles.nome} accessibilityRole="header">
        Revela<Text style={styles.exclamacao}>!</Text>
      </Text>
      <Text style={styles.frase}>{frase}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { gap: 2 },
  nome: {
    ...tipo.logo,
    fontSize: 80,
    lineHeight: 92,
    letterSpacing: -3,
    color: cor.marrom,
    transform: [{ rotate: '-2.5deg' }],
    alignSelf: 'flex-start',
  },
  exclamacao: { color: cor.ouro, fontFamily: fonte.displayPreta },
  frase: { ...tipo.corpo, fontSize: 17, color: cor.textoSuave },
});
