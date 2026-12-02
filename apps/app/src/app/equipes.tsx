import {
  CORES,
  MAXIMO_DE_EQUIPES,
  MINIMO_DE_EQUIPES,
  equipesValidas,
  nomePadrao,
  type EquipePreparada,
} from '@revela/core';
import { cartas, casasEspeciais } from '@revela/content';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { Alca, Fechar, Mais } from '../icones';
import { Botao } from '../partida/Botao';
import { CirculoDaEquipe } from '../partida/CirculoDaEquipe';
import { Jornada } from '../partida/Jornada';
import { Logo } from '../partida/Logo';
import { Tela } from '../partida/Tela';
import { usePartida } from '../partida/usePartida';
import { base, cor, espaco, fonte, juntarSombras, raio, sombra, tipo } from '../tema';

/** Altura de cada cartão de equipe e o espaço entre eles: o passo de um arrasto. */
const ALTURA_DA_LINHA = 66;
const ESPACO_ENTRE_LINHAS = 12;
const PASSO = ALTURA_DA_LINHA + ESPACO_ENTRE_LINHAS;

interface Arrasto {
  de: number;
  dy: number;
}

/**
 * Preparação da partida: de 2 a 4 equipes, cada uma com uma cor que nenhuma
 * outra usa e o nome padrão "Equipe <Cor>", que pode ser editado. A ordem da
 * lista é a ordem da partida e não muda depois do início.
 */
export default function Equipes() {
  const despachar = usePartida((p) => p.despachar);
  const [equipes, setEquipes] = useState<EquipePreparada[]>([{ cor: 'roxa' }, { cor: 'azul' }]);
  const [arrasto, setArrasto] = useState<Arrasto | null>(null);

  const coresLivres = CORES.filter((cor) => !equipes.some((equipe) => equipe.cor === cor));
  const proximaCor = coresLivres[0];

  function alterar(indice: number, mudanca: Partial<EquipePreparada>) {
    setEquipes((atuais) => atuais.map((e, i) => (i === indice ? { ...e, ...mudanca } : e)));
  }

  function adicionar() {
    if (proximaCor) setEquipes((atuais) => [...atuais, { cor: proximaCor }]);
  }

  function remover(indice: number) {
    setEquipes((atuais) => atuais.filter((_, i) => i !== indice));
  }

  /** Troca a cor da equipe pela próxima cor que nenhuma outra usa. */
  function trocarCor(indice: number) {
    const atual = equipes[indice];
    if (!atual) return;
    const depois = CORES.slice(CORES.indexOf(atual.cor) + 1).concat(CORES);
    const livre = depois.find((c) => coresLivres.includes(c));
    if (livre) alterar(indice, { cor: livre });
  }

  function mover(de: number, para: number) {
    setEquipes((atuais) => {
      const destino = Math.max(0, Math.min(atuais.length - 1, para));
      if (destino === de) return atuais;
      const novas = [...atuais];
      const [movida] = novas.splice(de, 1);
      if (movida) novas.splice(destino, 0, movida);
      return novas;
    });
  }

  function iniciarPartida() {
    // Uma semente nova por partida: cada partida sorteia as cartas numa ordem diferente.
    const semente = Math.floor(Math.random() * 2 ** 31);
    despachar({ tipo: 'iniciarPartida', equipes, cartas, semente, casasEspeciais });
    router.replace('/passe');
  }

  const destinoDoArrasto = arrasto
    ? Math.max(0, Math.min(equipes.length - 1, arrasto.de + Math.round(arrasto.dy / PASSO)))
    : null;

  /** Quanto cada cartão sai do lugar enquanto outro é arrastado por cima dele. */
  function deslocamento(indice: number): number {
    if (!arrasto || destinoDoArrasto === null) return 0;
    const { de, dy } = arrasto;
    if (indice === de) return dy;
    if (de < indice && indice <= destinoDoArrasto) return -PASSO;
    if (destinoDoArrasto <= indice && indice < de) return PASSO;
    return 0;
  }

  return (
    <Tela rolar>
      <View style={styles.topo}>
        <Logo frase="Do Egito até Canaã, uma dica por vez." />
      </View>

      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>Equipes</Text>
        <Text style={styles.dica}>Arraste para mudar a ordem</Text>
      </View>

      <View style={styles.lista}>
        {equipes.map((equipe, indice) => (
          <CartaoDaEquipe
            key={equipe.cor}
            equipe={equipe}
            indice={indice}
            total={equipes.length}
            deslocamento={deslocamento(indice)}
            arrastando={arrasto?.de === indice}
            podeRemover={equipes.length > MINIMO_DE_EQUIPES}
            podeTrocarCor={coresLivres.length > 0}
            aoMudarNome={(nome) => alterar(indice, { nome })}
            aoTrocarCor={() => trocarCor(indice)}
            aoRemover={() => remover(indice)}
            aoArrastar={(dy) => setArrasto({ de: indice, dy })}
            aoSoltar={(dy) => {
              setArrasto(null);
              mover(indice, indice + Math.round(dy / PASSO));
            }}
            aoMover={(para) => mover(indice, para)}
          />
        ))}

        {equipes.length < MAXIMO_DE_EQUIPES && proximaCor && (
          <Pressable
            accessibilityRole="button"
            onPress={adicionar}
            style={({ pressed }) => [styles.adicionar, pressed && styles.apertado]}
          >
            <View style={styles.mais}>
              <Mais tamanho={20} cor={cor.ouroTexto} />
            </View>
            <Text style={styles.textoAdicionar}>Adicionar {nomePadrao(proximaCor)}</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.pe}>
        <Jornada equipes={equipes.map((e) => e.cor)} />
        <Text style={styles.legenda}>Todos os peões começam no Egito, na casa 0.</Text>
        <Botao
          titulo="Começar a jornada"
          grande
          desabilitado={!equipesValidas(equipes)}
          onPress={iniciarPartida}
          estilo={sombra.flutuante}
        />
      </View>
    </Tela>
  );
}

interface PropsDoCartao {
  equipe: EquipePreparada;
  indice: number;
  total: number;
  deslocamento: number;
  arrastando: boolean;
  podeRemover: boolean;
  podeTrocarCor: boolean;
  aoMudarNome: (nome: string) => void;
  aoTrocarCor: () => void;
  aoRemover: () => void;
  aoArrastar: (dy: number) => void;
  aoSoltar: (dy: number) => void;
  aoMover: (para: number) => void;
}

function CartaoDaEquipe({
  equipe,
  indice,
  total,
  deslocamento,
  arrastando,
  podeRemover,
  podeTrocarCor,
  aoMudarNome,
  aoTrocarCor,
  aoRemover,
  aoArrastar,
  aoSoltar,
  aoMover,
}: PropsDoCartao) {
  const arrastar = usePanGesture({
    runOnJS: true,
    onUpdate: (e) => aoArrastar(e.translationY),
    onDeactivate: (e) => aoSoltar(e.translationY),
  });
  const nome = nomePadrao(equipe.cor);

  return (
    <View
      accessibilityActions={[
        ...(indice > 0 ? [{ name: 'subir', label: 'Subir na ordem' }] : []),
        ...(indice < total - 1 ? [{ name: 'descer', label: 'Descer na ordem' }] : []),
      ]}
      onAccessibilityAction={(e) =>
        aoMover(e.nativeEvent.actionName === 'subir' ? indice - 1 : indice + 1)
      }
      style={[
        styles.cartao,
        { transform: [{ translateY: deslocamento }] },
        arrastando && styles.arrastando,
      ]}
    >
      <Text style={styles.ordem}>{indice + 1}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Trocar a cor da ${indice + 1}ª equipe`}
        disabled={!podeTrocarCor}
        onPress={aoTrocarCor}
      >
        <CirculoDaEquipe equipe={equipe.cor} tamanho={42} />
      </Pressable>
      <TextInput
        style={styles.nome}
        value={equipe.nome ?? ''}
        placeholder={nome}
        placeholderTextColor={cor.texto}
        onChangeText={aoMudarNome}
        accessibilityLabel={`Nome da ${indice + 1}ª equipe`}
      />
      {podeRemover && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remover a ${indice + 1}ª equipe`}
          onPress={aoRemover}
          hitSlop={8}
          style={styles.acao}
        >
          <Fechar tamanho={16} />
        </Pressable>
      )}
      <GestureDetector gesture={arrastar}>
        <View style={styles.acao} accessibilityLabel="Arrastar para mudar a ordem">
          <Alca tamanho={20} />
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  topo: { paddingTop: espaco.enorme, paddingBottom: espaco.enorme },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  titulo: { ...tipo.subtitulo, fontSize: 22, lineHeight: 28, color: cor.texto },
  dica: { fontFamily: fonte.displayForte, fontSize: 13, letterSpacing: 0.4, color: cor.textoSuave },
  lista: { gap: ESPACO_ENTRE_LINHAS },
  cartao: {
    height: ALTURA_DA_LINHA,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.medio,
    paddingLeft: espaco.grande,
    paddingRight: espaco.pequeno,
    borderWidth: 1.5,
    borderColor: cor.borda,
    borderRadius: raio.medio,
    backgroundColor: cor.superficie,
    ...base(cor.bordaForte, 4),
  },
  arrastando: {
    zIndex: 1,
    ...juntarSombras(base(cor.bordaForte, 4), sombra.flutuante),
  },
  ordem: {
    width: 14,
    fontFamily: fonte.displayPreta,
    fontSize: 17,
    color: cor.textoDesabilitado,
  },
  nome: {
    flex: 1,
    minWidth: 0,
    ...tipo.nome,
    fontSize: 18,
    color: cor.texto,
    paddingVertical: espaco.pequeno,
  },
  acao: { width: 32, height: 44, alignItems: 'center', justifyContent: 'center' },
  adicionar: {
    height: ALTURA_DA_LINHA,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.grande,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: cor.bordaForte,
    borderRadius: raio.medio,
  },
  apertado: { opacity: 0.7 },
  mais: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: cor.ouroTexto,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoAdicionar: { ...tipo.nome, color: cor.ouroTexto },
  pe: { flex: 1, justifyContent: 'flex-end', gap: espaco.grande, paddingTop: espaco.enorme },
  legenda: { ...tipo.corpo, fontSize: 15, color: cor.textoSuave, textAlign: 'center' },
});
