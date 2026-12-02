import { NOMES_DAS_CORES, nomePadrao, type Equipe } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { CirculoDaEquipe } from '../partida/CirculoDaEquipe';
import { Raios } from '../partida/Raios';
import { Tela } from '../partida/Tela';
import { usePartida } from '../partida/usePartida';
import { base, cor, espaco, fonte, juntarSombras, raio, sombra, tipo } from '../tema';

/**
 * Antes de cada rodada: manda entregar o celular à equipe leitora, que lê as dicas,
 * e lembra qual é a equipe da vez. A tela fica na cor da leitora.
 */
export default function Passe() {
  const estado = usePartida((p) => p.estado);

  if (estado.fase !== 'rodada') return <Redirect href="/" />;

  const daVez = estado.equipes[estado.equipeDaVez];
  const leitora = estado.equipes[estado.equipeLeitora];
  if (!daVez || !leitora) return <Redirect href="/" />;

  const perderam = (estado.perderamAVez ?? [])
    .map((i) => estado.equipes[i]?.nome)
    .filter((nome) => nome !== undefined);

  return (
    <Tela fundo={cor.equipe[leitora.cor]} atras={<Raios />}>
      <View style={styles.topo}>
        {perderam.length > 0 && (
          <View style={styles.selo}>
            <Text style={styles.textoDoSelo}>
              {perderam.join(' e ')} {perderam.length > 1 ? 'perderam' : 'perdeu'} a vez
            </Text>
          </View>
        )}
      </View>

      <View style={styles.centro}>
        <View
          style={[
            styles.circulo,
            juntarSombras(base(cor.equipeEscura[leitora.cor], 6), sombra.flutuante),
          ]}
        >
          <CirculoDaEquipe equipe={leitora.cor} tamanho={148} invertido altura={0} />
        </View>
        <Text style={styles.chamada}>Passe o celular para a</Text>
        <Text style={styles.leitora} adjustsFontSizeToFit numberOfLines={2}>
          {leitora.nome}
        </Text>
      </View>

      <View style={styles.papeis}>
        <Papel
          marca={cor.superficie}
          nome={apelido(leitora)}
          papel="lê as dicas e julga os palpites"
        />
        <Papel
          marca={cor.equipeClara[daVez.cor]}
          nome={apelido(daVez)}
          papel="é a equipe da vez e responde"
        />
      </View>

      <Botao
        titulo="Estamos com o celular"
        fundo={cor.superficie}
        corDaBase={cor.equipeEscura[leitora.cor]}
        corDoTexto={cor.equipe[leitora.cor]}
        onPress={() => router.replace('/dica')}
        estilo={styles.botao}
      />
    </Tela>
  );
}

/** Nos papéis, a equipe com o nome padrão aparece só pela cor ("Azul lê as dicas"). */
function apelido(equipe: Equipe): string {
  return equipe.nome === nomePadrao(equipe.cor) ? NOMES_DAS_CORES[equipe.cor] : equipe.nome;
}

function Papel({ marca, nome, papel }: { marca: string; nome: string; papel: string }) {
  return (
    <View style={styles.papel}>
      <View style={[styles.marca, { backgroundColor: marca }]} />
      <Text style={styles.textoDoPapel}>
        <Text style={styles.nomeNoPapel}>{nome}</Text> {papel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topo: { minHeight: 40, alignItems: 'center', paddingTop: espaco.pequeno },
  selo: {
    paddingVertical: espaco.pequeno,
    paddingHorizontal: espaco.grande,
    borderRadius: raio.pilula,
    backgroundColor: cor.veu,
  },
  textoDoSelo: { ...tipo.rotulo, color: cor.textoSobreCor },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espaco.pequeno },
  circulo: { borderRadius: 74, marginBottom: espaco.enorme },
  chamada: { fontFamily: fonte.display, fontSize: 18, color: cor.textoSobreCor },
  leitora: {
    ...tipo.tituloGrande,
    fontSize: 46,
    lineHeight: 50,
    color: cor.superficie,
    textAlign: 'center',
  },
  papeis: { gap: 10, marginBottom: espaco.grande },
  papel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.medio,
    minHeight: 46,
    paddingVertical: espaco.pequeno,
    paddingHorizontal: espaco.grande,
    borderRadius: raio.medio,
    backgroundColor: cor.veu,
  },
  marca: { width: 10, height: 10, borderRadius: 5 },
  textoDoPapel: { flex: 1, ...tipo.corpo, fontSize: 16, color: cor.superficie },
  nomeNoPapel: { fontFamily: fonte.textoPreto },
  botao: { ...sombra.flutuante },
});
