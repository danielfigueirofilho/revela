import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { base, cor } from '../tema';
import { usePartida } from './usePartida';

/**
 * Botão redondo que volta a última ação da rodada (protótipo: "03 · Dica"). Fica
 * apagado no começo da rodada, quando não há o que desfazer. A tela de cada fase
 * redireciona para a tela certa depois de desfazer.
 */
export function Desfazer({
  estilo,
  noite = false,
}: {
  estilo?: StyleProp<ViewStyle>;
  /** Na tela escura do Solo Scripturas. */
  noite?: boolean;
}) {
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
        base(noite ? cor.noiteBorda : cor.bordaForte, pressed ? 1 : 4),
        noite && styles.noite,
        pressed && styles.pressionado,
        !pode && styles.desabilitado,
        estilo,
      ]}
    >
      <IconeDesfazer cor={noite ? cor.noiteTexto : cor.marrom} />
    </Pressable>
  );
}

/** Seta de desfazer (forma do "undo-2" do Lucide, ISC). */
function IconeDesfazer({ cor: corDoIcone }: { cor: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={corDoIcone}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M9 14 4 9l5-5" />
      <Path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
    </Svg>
  );
}

/** O diâmetro dos botões redondos do topo (desfazer, mapa). */
export const TAMANHO_DO_BOTAO_REDONDO = 44;

const styles = StyleSheet.create({
  botao: {
    width: TAMANHO_DO_BOTAO_REDONDO,
    height: TAMANHO_DO_BOTAO_REDONDO,
    borderRadius: TAMANHO_DO_BOTAO_REDONDO / 2,
    borderWidth: 1.5,
    borderColor: cor.borda,
    backgroundColor: cor.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noite: { borderColor: cor.noiteBorda, backgroundColor: cor.noiteSuperficie },
  desabilitado: { opacity: 0.45 },
  pressionado: { transform: [{ translateY: 3 }] },
});
