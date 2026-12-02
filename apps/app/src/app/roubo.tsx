import { CASAS_DO_ROUBO, equipesQuePodemRoubar, type Equipe } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { CirculoDaEquipe } from '../partida/CirculoDaEquipe';
import { Conferir } from '../partida/Conferir';
import { Desfazer } from '../partida/Desfazer';
import { Tela } from '../partida/Tela';
import { usePartida } from '../partida/usePartida';
import { base, cor, espaco, fonte, raio, tipo } from '../tema';

/**
 * Tela da equipe leitora quando a equipe da vez não acertou. Com uma só equipe
 * podendo roubar (3 equipes), ela dá um palpite sem contagem; com duas (4 equipes),
 * a leitora conta até 3 e as duas falam ao mesmo tempo. A leitora registra quem
 * acertou primeiro, ou ninguém, e a rodada segue para a revelação.
 */
export default function Roubo() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  if (estado.fase === 'fimDosPalpites') return <Redirect href="/revelacao" />;
  // Desfazer o que abriu o roubo volta à dica 10 ou ao Solo Scripturas.
  if (estado.fase === 'rodada') return <Redirect href="/dica" />;
  if (estado.fase === 'soloScripturas') return <Redirect href="/solo" />;
  if (estado.fase !== 'roubo') return <Redirect href="/" />;

  const daVez = estado.equipes[estado.equipeDaVez];
  const leitora = estado.equipes[estado.equipeLeitora];
  if (!daVez || !leitora) return <Redirect href="/" />;
  const podemRoubar = equipesQuePodemRoubar(estado)
    .map((indice) => ({ indice, equipe: estado.equipes[indice] }))
    .filter((e): e is { indice: number; equipe: Equipe } => e.equipe !== undefined);
  const umaSo = podemRoubar.length === 1 ? podemRoubar[0]?.equipe : undefined;

  function registrar(equipe: number | null) {
    despachar({ tipo: 'registrarRoubo', equipe });
    router.replace('/revelacao');
  }

  return (
    <Tela rolar>
      <Desfazer />
      <View style={styles.cabecalho}>
        <Text style={styles.naoAcertou}>{daVez.nome} não acertou</Text>
        <Text style={styles.titulo}>Roubo!</Text>
        <Text style={styles.regra}>
          {umaSo
            ? `Um palpite só, sem contagem. Se acertar, anda ${CASAS_DO_ROUBO} casas.`
            : `Um palpite só. A primeira equipe a dizer a resposta certa anda ${CASAS_DO_ROUBO} casas. Empate: ninguém anda.`}
        </Text>
      </View>

      {umaSo ? (
        <View style={[styles.contagem, cartaoDa(umaSo)]}>
          <Text style={[styles.chamada, styles.chamadaUnica]}>
            {umaSo.nome}, dê um único palpite.
          </Text>
        </View>
      ) : (
        <View style={[styles.contagem, cartaoDa(leitora)]}>
          <Text style={styles.chamada}>{leitora.nome}, contem em voz alta</Text>
          <View style={styles.numeros}>
            <Text style={[styles.numero, styles.numeroApagado]}>1</Text>
            <Text style={[styles.numero, styles.numeroApagado]}>2</Text>
            <Text style={[styles.numero, styles.numeroAgora, { color: cor.equipe[leitora.cor] }]}>
              3!
            </Text>
          </View>
        </View>
      )}

      <Conferir
        resposta={estado.carta.resposta}
        outrosNomes={estado.carta.outrosNomes}
        legenda="A leitora julga quem acertou"
      />

      <View style={styles.pe}>
        <Text style={styles.pergunta}>{umaSo ? 'Acertou?' : 'Quem acertou primeiro?'}</Text>
        {podemRoubar.map(({ indice, equipe }) => (
          <Pressable
            key={indice}
            accessibilityRole="button"
            accessibilityLabel={`${equipe.nome} acertou`}
            onPress={() => registrar(indice)}
            style={({ pressed }) => [
              styles.equipe,
              {
                backgroundColor: cor.equipe[equipe.cor],
                ...base(cor.equipeEscura[equipe.cor], pressed ? 2 : 5),
              },
              pressed && styles.apertado,
            ]}
          >
            <CirculoDaEquipe equipe={equipe.cor} tamanho={46} invertido altura={0} />
            <Text style={styles.nome} numberOfLines={1}>
              {equipe.nome}
            </Text>
            <View style={styles.casas}>
              <Text style={[styles.textoDasCasas, { color: cor.equipeEscura[equipe.cor] }]}>
                +{CASAS_DO_ROUBO}
              </Text>
            </View>
          </Pressable>
        ))}
        <Botao
          titulo="Ninguém acertou / Empate"
          variante="secundario"
          onPress={() => registrar(null)}
        />
      </View>
    </Tela>
  );
}

function cartaoDa(equipe: Equipe) {
  return { backgroundColor: cor.equipe[equipe.cor], ...base(cor.equipeEscura[equipe.cor], 6) };
}

const styles = StyleSheet.create({
  cabecalho: { gap: espaco.pequeno },
  naoAcertou: { ...tipo.rotulo, fontSize: 14, color: cor.vermelho },
  titulo: {
    ...tipo.tituloGrande,
    fontSize: 60,
    lineHeight: 64,
    letterSpacing: -2,
    color: cor.texto,
  },
  regra: { ...tipo.corpo, fontSize: 17, lineHeight: 24, color: cor.textoSuave },
  contagem: { gap: espaco.medio, padding: espaco.grande, borderRadius: raio.grande },
  chamada: { fontFamily: fonte.display, fontSize: 16, color: cor.superficie },
  chamadaUnica: { fontSize: 24, lineHeight: 30, paddingVertical: espaco.pequeno },
  numeros: { flexDirection: 'row', gap: 10 },
  numero: {
    flex: 1,
    height: 70,
    lineHeight: 70,
    borderRadius: raio.medio,
    overflow: 'hidden',
    textAlign: 'center',
    fontFamily: fonte.displayPreta,
    fontSize: 36,
  },
  numeroApagado: { backgroundColor: cor.veuClaro, color: cor.textoSobreCor, opacity: 0.75 },
  numeroAgora: { backgroundColor: cor.superficie, ...base(cor.bordaForte, 4) },
  pe: { flex: 1, justifyContent: 'flex-end', gap: espaco.medio, paddingTop: espaco.grande },
  pergunta: { ...tipo.rotulo, fontSize: 14, color: cor.textoSuave, marginBottom: 4 },
  equipe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.grande,
    minHeight: 68,
    paddingHorizontal: espaco.medio,
    borderRadius: 20,
  },
  apertado: { transform: [{ translateY: 3 }] },
  nome: { flex: 1, fontFamily: fonte.display, fontSize: 20, color: cor.superficie },
  casas: {
    paddingVertical: 5,
    paddingHorizontal: espaco.medio,
    borderRadius: raio.pequeno + 2,
    backgroundColor: cor.superficie,
  },
  textoDasCasas: { fontFamily: fonte.displayPreta, fontSize: 16 },
});
