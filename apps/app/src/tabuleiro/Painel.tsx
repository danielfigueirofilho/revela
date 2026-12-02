import { NOMES_DAS_CORES, type Equipe } from '@revela/core';
import { StyleSheet, Text, View } from 'react-native';
import { Seta } from '../icones';
import { Botao } from '../partida/Botao';
import { CirculoDaEquipe } from '../partida/CirculoDaEquipe';
import { cor, espaco, raio, sombra, tipo } from '../tema';

/** Altura do painel do placar, em pontos, sem a área segura. */
export const ALTURA_DO_PAINEL = 230;

/** O painel de baixo do tabuleiro: o placar das equipes e o botão para seguir. */
export function Painel({
  equipes,
  destaque,
  margemDeBaixo,
  titulo,
  desabilitado,
  aoContinuar,
}: {
  equipes: readonly Equipe[];
  destaque: number | null;
  margemDeBaixo: number;
  titulo: string;
  desabilitado: boolean;
  aoContinuar: () => void;
}) {
  return (
    <View style={[estiloDoPainel.painel, { paddingBottom: margemDeBaixo + espaco.grande }]}>
      <View style={styles.alca} />
      <View style={styles.placar}>
        {equipes.map((equipe, i) => {
          const corDaEquipe = cor.equipe[equipe.cor];
          const emDestaque = i === destaque;
          return (
            <View
              key={equipe.cor}
              accessibilityLabel={`${equipe.nome}: casa ${equipe.casa}`}
              style={[
                styles.cartaoDaEquipe,
                emDestaque && { borderColor: corDaEquipe, backgroundColor: cor.superficie },
              ]}
            >
              <CirculoDaEquipe equipe={equipe.cor} tamanho={32} altura={0} />
              <Text style={styles.casaNoPlacar}>{equipe.casa}</Text>
              <Text style={[styles.corNoPlacar, { color: corDaEquipe }]} numberOfLines={1}>
                {NOMES_DAS_CORES[equipe.cor]}
              </Text>
            </View>
          );
        })}
      </View>
      <Botao
        titulo={titulo}
        icone={<Seta tamanho={20} />}
        iconeDepois
        desabilitado={desabilitado}
        onPress={aoContinuar}
      />
    </View>
  );
}

/** A folha presa embaixo da tela, comum ao painel e ao cartão da casa especial. */
export const estiloDoPainel = StyleSheet.create({
  painel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: espaco.grande,
    paddingTop: espaco.medio,
    paddingHorizontal: espaco.tela,
    borderTopLeftRadius: raio.painel,
    borderTopRightRadius: raio.painel,
    backgroundColor: cor.superficie,
    ...sombra.painel,
  },
});

const styles = StyleSheet.create({
  alca: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: cor.bordaForte,
    opacity: 0.7,
  },
  placar: { flexDirection: 'row', gap: 10 },
  cartaoDaEquipe: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: espaco.medio,
    borderWidth: 2,
    borderColor: cor.borda,
    borderRadius: raio.medio,
    backgroundColor: cor.fundo,
  },
  casaNoPlacar: { ...tipo.numero, fontSize: 28, lineHeight: 32, color: cor.texto },
  corNoPlacar: { ...tipo.rotulo, fontSize: 12, letterSpacing: 0.8 },
});
