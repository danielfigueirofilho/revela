import { casasDoAcerto, soloScripturasDisponivel, TOTAL_DE_DICAS } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Cadeado, Estrela, Livro, Mapa, Visto } from '../icones';
import { Botao } from '../partida/Botao';
import { CirculoDaEquipe } from '../partida/CirculoDaEquipe';
import { Conferir } from '../partida/Conferir';
import { Desfazer, TAMANHO_DO_BOTAO_REDONDO } from '../partida/Desfazer';
import { quantasCasas } from '../partida/efeitos';
import { EtiquetaDaCategoria, Pilula } from '../partida/Etiquetas';
import { Tela } from '../partida/Tela';
import { usePartida } from '../partida/usePartida';
import { base, cor, espaco, fonte, juntarSombras, raio, sombra, tipo } from '../tema';

/**
 * Tela da equipe leitora: uma dica por vez, com as anteriores logo abaixo. A resposta
 * fica oculta, para a equipe da vez não ver por cima do ombro, até a leitora segurar
 * para conferir.
 */
export default function Dica() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  if (estado.fase === 'soloScripturas') return <Redirect href="/solo" />;
  if (estado.fase === 'roubo') return <Redirect href="/roubo" />;
  if (estado.fase === 'fimDosPalpites') return <Redirect href="/revelacao" />;
  if (estado.fase !== 'rodada') return <Redirect href="/" />;

  const daVez = estado.equipes[estado.equipeDaVez];
  const leitora = estado.equipes[estado.equipeLeitora];
  if (!daVez || !leitora) return <Redirect href="/" />;

  const { carta, dica } = estado;
  const anteriores = carta.dicas.slice(0, dica - 1);
  const solo = soloScripturasDisponivel(estado);

  return (
    <Tela estilo={styles.tela}>
      <View style={styles.cabecalho}>
        <Desfazer />
        <View
          style={[
            styles.daVez,
            { backgroundColor: cor.equipe[daVez.cor] },
            juntarSombras(base(cor.equipeEscura[daVez.cor], 4), sombra.flutuante),
          ]}
        >
          <CirculoDaEquipe equipe={daVez.cor} tamanho={34} invertido altura={0} />
          <View style={styles.nomeDaVez}>
            <Text style={styles.rotuloDaVez}>Equipe da vez</Text>
            <Text style={styles.textoDaVez} numberOfLines={1}>
              {daVez.nome}
            </Text>
          </View>
          <View style={styles.casa}>
            <Text style={styles.textoDaCasa}>Casa {daVez.casa}</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ver o tabuleiro"
          onPress={() => router.push('/mapa')}
          style={({ pressed }) => [
            styles.redondo,
            base(cor.bordaForte, pressed ? 1 : 4),
            pressed && styles.apertado,
          ]}
        >
          <Mapa />
        </Pressable>
      </View>

      <View style={styles.placarDaDica}>
        <View style={styles.numeroDaDica}>
          <Text style={styles.palavraDica}>Dica</Text>
          <Text style={styles.numero}>{dica}</Text>
          <Text style={styles.total}>/ {TOTAL_DE_DICAS}</Text>
        </View>
        <Pilula icone={<Estrela tamanho={16} />}>Vale {quantasCasas(casasDoAcerto(dica))}</Pilula>
      </View>

      <View
        style={styles.progresso}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: TOTAL_DE_DICAS, now: dica }}
      >
        {carta.dicas.map((_, i) => (
          <View
            key={i}
            style={[
              styles.segmento,
              i + 1 < dica && styles.segmentoLido,
              i + 1 === dica && styles.segmentoAtual,
            ]}
          />
        ))}
      </View>

      <View style={styles.cartao}>
        <View style={styles.topoDoCartao}>
          <EtiquetaDaCategoria categoria={carta.categoria} />
          <Text style={styles.leitora} numberOfLines={1}>
            {leitora.nome} lê
          </Text>
        </View>
        <ScrollView
          style={styles.dicas}
          contentContainerStyle={styles.conteudoDasDicas}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.dicaAtual}>{carta.dicas[dica - 1]}</Text>
          {anteriores.length > 0 && (
            <>
              <View style={styles.divisor} />
              {anteriores.map((texto, i) => (
                <Text key={i} style={styles.anterior}>
                  <Text style={styles.numeroAnterior}>{i + 1} · </Text>
                  {texto}
                </Text>
              ))}
            </>
          )}
        </ScrollView>
        <Conferir
          key={dica}
          resposta={carta.resposta}
          outrosNomes={carta.outrosNomes}
          legenda="Resposta e outros nomes, só para a leitora"
        />
      </View>

      <Botao
        titulo="Acertou!"
        variante="acerto"
        grande
        icone={<Visto tamanho={26} />}
        onPress={() => despachar({ tipo: 'acertou' })}
      />
      <View style={styles.linha}>
        <Botao
          titulo="Errou → próxima"
          variante="secundario"
          estilo={styles.errou}
          onPress={() => despachar({ tipo: 'proximaDica' })}
        />
        {solo ? (
          <Botao
            titulo="Bíblia"
            variante="noite"
            corDoTexto={cor.ouroClaro}
            icone={<Livro tamanho={20} cor={cor.ouroClaro} />}
            rotuloAcessivel="Solo Scripturas: 60 segundos para achar na Bíblia"
            estilo={styles.solo}
            onPress={() => despachar({ tipo: 'invocarSoloScripturas', inicio: Date.now() })}
          />
        ) : (
          <View
            style={[styles.solo, styles.soloBloqueado]}
            accessibilityLabel="Solo Scripturas bloqueado"
          >
            <Cadeado />
            <Text style={styles.textoBloqueado}>
              {dica < TOTAL_DE_DICAS ? 'Bíblia na\ndica 5' : 'Sem Bíblia\nna dica 10'}
            </Text>
          </View>
        )}
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  tela: { gap: espaco.medio },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  redondo: {
    width: TAMANHO_DO_BOTAO_REDONDO,
    height: TAMANHO_DO_BOTAO_REDONDO,
    borderRadius: TAMANHO_DO_BOTAO_REDONDO / 2,
    borderWidth: 1.5,
    borderColor: cor.borda,
    backgroundColor: cor.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  apertado: { transform: [{ translateY: 3 }] },
  daVez: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 44,
    paddingLeft: 5,
    paddingRight: 6,
    borderRadius: raio.pilula,
  },
  nomeDaVez: { flex: 1, minWidth: 0 },
  rotuloDaVez: {
    ...tipo.rotulo,
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 1,
    color: cor.textoSobreCor,
  },
  textoDaVez: { fontFamily: fonte.display, fontSize: 16, lineHeight: 19, color: cor.superficie },
  casa: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: raio.pilula,
    backgroundColor: cor.veuClaro,
  },
  textoDaCasa: {
    fontFamily: fonte.display,
    fontSize: 13,
    textTransform: 'uppercase',
    color: cor.superficie,
  },
  placarDaDica: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: espaco.pequeno,
  },
  numeroDaDica: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  palavraDica: { ...tipo.rotulo, fontSize: 14, color: cor.textoSuave },
  numero: { fontFamily: fonte.displayPreta, fontSize: 46, lineHeight: 50, color: cor.texto },
  total: { fontFamily: fonte.display, fontSize: 18, color: cor.textoSuave },
  progresso: { flexDirection: 'row', gap: 4 },
  segmento: { flex: 1, height: 10, borderRadius: 5, backgroundColor: cor.apagado },
  segmentoLido: { backgroundColor: cor.marrom },
  segmentoAtual: { backgroundColor: cor.ouro, borderWidth: 1.5, borderColor: cor.apagado },
  cartao: {
    flex: 1,
    minHeight: 0,
    gap: espaco.grande,
    padding: 20,
    borderRadius: raio.grande,
    backgroundColor: cor.superficie,
    ...sombra.flutuante,
  },
  topoDoCartao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaco.medio,
  },
  leitora: { flexShrink: 1, ...tipo.rotulo, fontSize: 12, color: cor.textoSuave },
  dicas: { flex: 1 },
  conteudoDasDicas: { gap: espaco.medio },
  dicaAtual: { ...tipo.dica, fontSize: 25, lineHeight: 34, color: cor.texto },
  divisor: {
    height: 0,
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: cor.borda,
    marginVertical: espaco.pequeno,
  },
  anterior: { ...tipo.corpo, fontSize: 16, lineHeight: 22, color: cor.textoSuave },
  numeroAnterior: { fontFamily: fonte.displayPreta, color: cor.marrom },
  linha: { flexDirection: 'row', gap: espaco.medio, alignItems: 'stretch' },
  errou: { flex: 2, paddingHorizontal: espaco.medio },
  solo: { flex: 1, paddingHorizontal: espaco.medio },
  soloBloqueado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.pequeno,
    minHeight: 56,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: cor.bordaForte,
    borderRadius: raio.medio,
    backgroundColor: cor.superficieApagada,
  },
  textoBloqueado: {
    fontFamily: fonte.display,
    fontSize: 13,
    lineHeight: 16,
    color: cor.textoApagado,
  },
});
