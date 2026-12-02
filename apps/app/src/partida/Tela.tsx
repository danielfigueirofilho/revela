import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cor, espaco } from '../tema';

interface Props {
  children: ReactNode;
  fundo?: string;
  /** Rola quando o conteúdo não cabe (ex.: lista de equipes, revelação). */
  rolar?: boolean;
  /** Algo atrás do conteúdo, que ocupa a tela toda (ex.: os raios do passe). */
  atras?: ReactNode;
  estilo?: StyleProp<ViewStyle>;
}

/**
 * A moldura de toda tela do app: fundo do tema, margem lateral e as áreas seguras do
 * aparelho. As telas do protótipo não têm cabeçalho.
 */
export function Tela({ children, fundo = cor.fundo, rolar = false, atras, estilo }: Props) {
  const margens = useSafeAreaInsets();
  const preenchimento: ViewStyle = {
    paddingTop: margens.top + espaco.grande,
    paddingBottom: margens.bottom + espaco.enorme,
  };

  return (
    <View style={[styles.tela, { backgroundColor: fundo }]}>
      {atras}
      {rolar ? (
        <ScrollView
          style={styles.tela}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.conteudo, styles.rolavel, preenchimento, estilo]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.tela, styles.conteudo, preenchimento, estilo]}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { paddingHorizontal: espaco.tela, gap: espaco.grande },
  rolavel: { flexGrow: 1 },
});
