import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { usePartida } from './usePartida';

/**
 * Botão redondo, no canto superior esquerdo das telas dos palpites, que volta a
 * última ação da rodada (protótipo: "03 · Dica"). Fica apagado no começo da rodada,
 * quando não há o que desfazer. A tela de cada fase redireciona para a tela certa
 * depois de desfazer.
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
      <IconeDesfazer />
    </Pressable>
  );
}

/** Seta de desfazer (forma do "undo-2" do Lucide, ISC). */
function IconeDesfazer() {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={COR_DO_ICONE}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M9 14 4 9l5-5" />
      <Path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
    </Svg>
  );
}

const COR_DO_ICONE = '#6b4a2f';
const BORDA = '#c9b48f';

const styles = StyleSheet.create({
  botao: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    // A borda de baixo mais grossa dá o relevo dos botões do protótipo.
    borderBottomWidth: 4,
    borderColor: BORDA,
    backgroundColor: '#fffcf5',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  desabilitado: {
    opacity: 0.35,
  },
  pressionado: {
    borderBottomWidth: 2,
    transform: [{ translateY: 2 }],
  },
});
