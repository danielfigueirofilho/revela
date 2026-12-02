import { Pressable, StyleSheet, Text } from 'react-native';
import { usePartida } from './usePartida';

/**
 * Botão redondo, no canto superior esquerdo das telas dos palpites, que volta a
 * última ação da rodada. Fica apagado no começo da rodada, quando não há o que desfazer.
 * A tela de cada fase redireciona para a tela certa depois de desfazer.
 */
export function Desfazer() {
  const pode = usePartida((p) => 'anteriores' in p.estado && !!p.estado.anteriores?.length);
  const despachar = usePartida((p) => p.despachar);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Desfazer"
      accessibilityState={{ disabled: !pode }}
      disabled={!pode}
      onPress={() => despachar({ tipo: 'desfazer' })}
      style={({ pressed }) => [
        styles.botao,
        !pode && styles.desabilitado,
        pressed && styles.pressionado,
      ]}
    >
      <Text style={styles.icone}>↶</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#8a4b1f',
    backgroundColor: '#fffaf0',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  desabilitado: {
    opacity: 0.3,
  },
  pressionado: {
    opacity: 0.7,
  },
  icone: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '700',
    color: '#8a4b1f',
  },
});
