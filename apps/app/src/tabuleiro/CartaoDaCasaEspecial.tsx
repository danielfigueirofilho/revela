import { casasEspeciais } from '@revela/content';
import { destinoDoEfeito, type Efeito } from '@revela/core';
import { StyleSheet, Text, View } from 'react-native';
import { Livro, Pausa, Seta } from '../icones';
import { Botao } from '../partida/Botao';
import { CirculoDaEquipe } from '../partida/CirculoDaEquipe';
import { descreverEfeito, quantasCasas } from '../partida/efeitos';
import { base, cor, espaco, fonte, raio, tipo } from '../tema';
import { CORES_DO_EFEITO } from './geometria';
import type { FimDaRodada } from './movimento';
import { estiloDoPainel } from './Painel';

/** Altura aproximada do cartão, em pontos, sem a área segura (o tabuleiro deixa esse espaço livre). */
export const ALTURA_DO_CARTAO = 420;

/**
 * O cartão da casa especial em que o peão parou (protótipo 05b/05c): o evento, a referência,
 * o que acontece com a equipe e o botão que aplica o efeito.
 */
export function CartaoDaCasaEspecial({
  estado,
  margemDeBaixo,
  aoAplicar,
}: {
  estado: FimDaRodada;
  margemDeBaixo: number;
  aoAplicar: () => void;
}) {
  const { efeitoPendente } = estado;
  if (!efeitoPendente) return null;
  const { casaEspecial } = efeitoPendente;
  const { efeito, casa } = casaEspecial;
  const equipe = estado.equipes[efeitoPendente.equipe]!;
  const cores = CORES_DO_EFEITO[efeito.tipo];
  const lugar = casasEspeciais.find((especial) => especial.id === casaEspecial.id)?.lugar;

  return (
    <View
      style={[
        estiloDoPainel.painel,
        styles.cartao,
        { paddingBottom: margemDeBaixo + espaco.grande },
      ]}
    >
      <View
        style={[
          styles.pecaGrande,
          { backgroundColor: cores.fundo, ...base(cores.base, 8) },
          efeito.tipo === 'percaAVez' && styles.pecaInclinada,
        ]}
      >
        <IconeDoEfeito efeito={efeito} tamanho={44} />
      </View>
      <Text style={[styles.rotuloDaCasa, { color: cores.fundo }]}>
        Casa {casa}
        {lugar ? ` · ${lugar}` : ''}
      </Text>
      <Text style={styles.tituloDaCasa}>{descreverEfeito(efeito)}</Text>
      <Text style={styles.frase}>{casaEspecial.frase}</Text>
      <View style={styles.referencia}>
        <Livro tamanho={16} />
        <Text style={styles.textoDaReferencia}>{casaEspecial.referencia}</Text>
      </View>
      <View style={styles.cartaoDaJogada}>
        <CirculoDaEquipe equipe={equipe.cor} tamanho={36} altura={0} />
        <View style={styles.nomeNaJogada}>
          <Text style={styles.nomeDaEquipe} numberOfLines={1}>
            {equipe.nome}
          </Text>
          {efeito.tipo === 'percaAVez' && (
            <Text style={styles.observacao}>Ainda pode ser a equipe leitora</Text>
          )}
        </View>
        {efeito.tipo === 'percaAVez' ? (
          <Text style={[styles.pula, { color: cores.fundo }]}>pula 1 vez</Text>
        ) : (
          <View style={styles.deCasaEmCasa}>
            <Text style={styles.palavraCasa}>casa </Text>
            <Text style={styles.casaVelha}>{casa}</Text>
            <Seta tamanho={16} cor={cores.fundo} />
            <Text style={[styles.casaNova, { color: cores.fundo }]}>
              {destinoDoEfeito(casa, efeito)}
            </Text>
          </View>
        )}
      </View>
      <Botao
        titulo={textoDoBotao(efeito)}
        fundo={cores.fundo}
        corDaBase={cores.base}
        icone={
          efeito.tipo === 'percaAVez' ? undefined : <IconeDoEfeito efeito={efeito} tamanho={20} />
        }
        onPress={aoAplicar}
      />
    </View>
  );
}

function IconeDoEfeito({ efeito, tamanho }: { efeito: Efeito; tamanho: number }) {
  if (efeito.tipo === 'percaAVez') return <Pausa tamanho={tamanho} />;
  return (
    <View style={efeito.tipo === 'volte' && styles.virada}>
      <Seta tamanho={tamanho} />
    </View>
  );
}

function textoDoBotao(efeito: Efeito): string {
  if (efeito.tipo === 'percaAVez') return 'Entendi';
  return `${efeito.tipo === 'ande' ? 'Andar' : 'Voltar'} ${quantasCasas(efeito.casas)}`;
}

const styles = StyleSheet.create({
  cartao: {
    alignItems: 'stretch',
    paddingTop: 56,
    gap: espaco.medio,
  },
  pecaGrande: {
    position: 'absolute',
    top: -46,
    alignSelf: 'center',
    width: 88,
    height: 88,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  pecaInclinada: { transform: [{ rotate: '-10deg' }] },
  rotuloDaCasa: { ...tipo.rotulo, textAlign: 'center' },
  tituloDaCasa: { ...tipo.titulo, color: cor.texto, textAlign: 'center' },
  frase: {
    ...tipo.corpo,
    fontSize: 17,
    lineHeight: 24,
    color: cor.textoSuave,
    textAlign: 'center',
  },
  referencia: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: espaco.grande,
    borderRadius: raio.pilula,
    backgroundColor: cor.ouro,
    ...base(cor.ouroEscuro, 3),
  },
  textoDaReferencia: { fontFamily: fonte.display, fontSize: 16, color: cor.texto },
  cartaoDaJogada: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.medio,
    padding: espaco.medio,
    borderWidth: 2,
    borderColor: cor.borda,
    borderRadius: raio.medio,
    backgroundColor: cor.fundo,
  },
  nomeNaJogada: { flex: 1 },
  nomeDaEquipe: { ...tipo.nome, color: cor.texto },
  observacao: { ...tipo.legenda, color: cor.textoSuave },
  pula: { fontFamily: fonte.display, fontSize: 15 },
  deCasaEmCasa: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  palavraCasa: { fontFamily: fonte.display, fontSize: 14, color: cor.textoApagado },
  casaVelha: {
    fontFamily: fonte.displayPreta,
    fontSize: 18,
    color: cor.textoApagado,
    textDecorationLine: 'line-through',
  },
  casaNova: { fontFamily: fonte.displayPreta, fontSize: 24 },
  virada: { transform: [{ scaleX: -1 }] },
});
