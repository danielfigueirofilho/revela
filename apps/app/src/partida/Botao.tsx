import { Pressable, StyleSheet, Text } from 'react-native';

interface Props {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario';
}

export function Botao({ titulo, onPress, variante = 'primario' }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.botao,
        variante === 'secundario' && styles.secundario,
        pressed && styles.pressionado,
      ]}
    >
      <Text style={[styles.texto, variante === 'secundario' && styles.textoSecundario]}>
        {titulo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    backgroundColor: '#8a4b1f',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  secundario: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#8a4b1f',
  },
  pressionado: {
    opacity: 0.7,
  },
  texto: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  textoSecundario: {
    color: '#8a4b1f',
  },
});
