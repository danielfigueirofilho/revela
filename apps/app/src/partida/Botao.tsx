import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { base, cor, espaco, raio, tipo } from '../tema';

/** As combinações de cores dos botões do protótipo. */
const VARIANTES = {
  /** Marrom, a ação principal da tela ("Começar a jornada", "Andar no tabuleiro"). */
  primario: { fundo: cor.marrom, base: cor.marromEscuro, texto: cor.superficie },
  /** Claro com borda, a ação secundária ("Errou → próxima", "Ninguém acertou"). */
  secundario: { fundo: cor.superficie, base: cor.bordaForte, texto: cor.marrom },
  /** Verde, o acerto. */
  acerto: { fundo: cor.verde, base: cor.verdeEscuro, texto: cor.superficie },
  /** Dourado ("Nova partida" na vitória). */
  ouro: { fundo: cor.ouro, base: cor.ouroEscuro, texto: cor.texto },
  /** Contorno sobre a tela escura do Solo Scripturas. */
  noite: { fundo: cor.noite, base: cor.noiteBorda, texto: cor.noiteTexto },
} as const;

export type Variante = keyof typeof VARIANTES;

interface Props {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  /** Cores próprias, por cima da variante (ex.: a cor de uma equipe ou de uma casa). */
  fundo?: string;
  corDaBase?: string;
  corDoTexto?: string;
  icone?: ReactNode;
  iconeDepois?: boolean;
  desabilitado?: boolean;
  /** Os botões de destaque ("Acertou!") são mais altos. */
  grande?: boolean;
  estilo?: StyleProp<ViewStyle>;
  rotuloAcessivel?: string;
}

/** O botão do protótipo: uma peça com base sólida embaixo, que afunda ao apertar. */
export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  fundo,
  corDaBase,
  corDoTexto,
  icone,
  iconeDepois = false,
  desabilitado = false,
  grande = false,
  estilo,
  rotuloAcessivel,
}: Props) {
  const cores = VARIANTES[variante];
  const contorno = variante === 'secundario' || variante === 'noite';
  const corDaBorda = variante === 'noite' ? cor.noiteBorda : cor.borda;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotuloAcessivel}
      accessibilityState={{ disabled: desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        styles.botao,
        grande && styles.grande,
        {
          backgroundColor: fundo ?? cores.fundo,
          ...base(corDaBase ?? cores.base, pressed ? 2 : 5),
        },
        contorno && { borderWidth: 2, borderColor: corDaBorda },
        pressed && styles.apertado,
        desabilitado && styles.desabilitado,
        estilo,
      ]}
    >
      {!iconeDepois && icone}
      <Text
        style={[styles.texto, grande && styles.textoGrande, { color: corDoTexto ?? cores.texto }]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {titulo}
      </Text>
      {iconeDepois && icone}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.medio,
    minHeight: 56,
    borderRadius: raio.medio,
    paddingHorizontal: espaco.grande,
  },
  grande: { minHeight: 60, borderRadius: 20 },
  apertado: { transform: [{ translateY: 3 }] },
  desabilitado: { opacity: 0.5 },
  texto: { ...tipo.botao, fontSize: 18 },
  textoGrande: { fontSize: 24, lineHeight: 28 },
});
