import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { OlhoAberto, OlhoFechado } from '../icones';
import { cor, espaco, fonte, raio, tipo } from '../tema';

interface Props {
  resposta: string;
  outrosNomes?: readonly string[] | undefined;
  /** A linha de baixo enquanto a resposta está escondida. */
  legenda: string;
  /** Na tela escura do Solo Scripturas. */
  noite?: boolean;
}

/**
 * A resposta e os outros nomes, à mostra só enquanto a equipe leitora segura o dedo,
 * para quem dá o palpite não ver por cima do ombro.
 */
export function Conferir({ resposta, outrosNomes, legenda, noite = false }: Props) {
  const [visivel, setVisivel] = useState(false);
  const temOutrosNomes = !!outrosNomes && outrosNomes.length > 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Segure para conferir a resposta"
      accessibilityValue={visivel ? { text: resposta } : undefined}
      onPressIn={() => setVisivel(true)}
      onPressOut={() => setVisivel(false)}
      style={[styles.caixa, noite && styles.caixaNoite]}
    >
      <View style={[styles.olho, noite && styles.olhoNoite]}>
        {visivel ? <OlhoAberto tamanho={22} /> : <OlhoFechado tamanho={22} />}
      </View>
      <View style={styles.textos}>
        {visivel ? (
          <>
            <Text style={[styles.resposta, noite && styles.textoNoite]}>{resposta}</Text>
            {temOutrosNomes && (
              <Text style={[styles.legenda, noite && styles.legendaNoite]}>
                Também: {outrosNomes.join(', ')}
              </Text>
            )}
          </>
        ) : (
          <>
            <Text style={[styles.titulo, noite && styles.textoNoite]}>Segure para conferir</Text>
            <Text style={[styles.legenda, noite && styles.legendaNoite]}>{legenda}</Text>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.grande,
    minHeight: 64,
    paddingVertical: espaco.medio,
    paddingHorizontal: espaco.grande,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: cor.bordaForte,
    borderRadius: raio.medio,
    backgroundColor: cor.superficieApagada,
  },
  caixaNoite: {
    borderColor: cor.noiteBorda,
    backgroundColor: cor.noiteSuperficie,
  },
  olho: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cor.marrom,
  },
  olhoNoite: { backgroundColor: cor.noiteBorda },
  textos: { flex: 1 },
  titulo: { fontFamily: fonte.display, fontSize: 16, lineHeight: 20, color: cor.texto },
  resposta: { fontFamily: fonte.displayPreta, fontSize: 22, lineHeight: 26, color: cor.texto },
  textoNoite: { color: cor.superficie },
  legenda: { ...tipo.legenda, fontSize: 14, color: cor.textoSuave },
  legendaNoite: { color: cor.noiteTexto },
});
