import type { Estado } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Fechar, Mapa, OlhoAberto, Visto } from '../icones';
import { Botao } from '../partida/Botao';
import { Desfazer } from '../partida/Desfazer';
import { EtiquetaDaCategoria, Referencia } from '../partida/Etiquetas';
import { Tela } from '../partida/Tela';
import { usePartida } from '../partida/usePartida';
import { lembrarCasas } from '../tabuleiro/casasLembradas';
import { base, cor, espaco, fonte, raio, sombra, tipo } from '../tema';

type Encerrada = Extract<Estado, { fase: 'fimDosPalpites' | 'revelacao' }>;

/**
 * O fim de toda rodada. Primeiro a equipe leitora mostra o celular a todos e
 * revela; depois todos veem a carta inteira, e só então o peão anda.
 * Mostra só a referência, nunca o texto do versículo (ADR 0001).
 */
export default function Revelacao() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  if (estado.fase === 'fimDosPalpites') {
    return (
      <Tela>
        <Desfazer />
        <ResultadoDaRodada estado={estado} />
        <View style={styles.mostrar}>
          <View style={styles.olho}>
            <OlhoAberto tamanho={40} />
          </View>
          <Text style={styles.tituloMostrar}>Hora da revelação</Text>
          <Text style={styles.textoMostrar}>Mostre o celular a todas as equipes.</Text>
        </View>
        <Botao
          titulo="Revelar"
          grande
          icone={<OlhoAberto tamanho={24} />}
          onPress={() => despachar({ tipo: 'revelar' })}
        />
      </Tela>
    );
  }

  // Desfazer antes de revelar volta à tela de onde os palpites acabaram.
  if (estado.fase === 'rodada') return <Redirect href="/dica" />;
  if (estado.fase === 'soloScripturas') return <Redirect href="/solo" />;
  if (estado.fase === 'roubo') return <Redirect href="/roubo" />;
  if (estado.fase !== 'revelacao') return <Redirect href="/" />;

  const { carta, equipes, resultado } = estado;
  // Até que dica a carta foi lida, quando se sabe: o acerto e o Solo param numa dica.
  const ultimaLida =
    resultado.tipo === 'acerto' || resultado.tipo === 'solo' ? resultado.dica : null;

  function moverPeao() {
    lembrarCasas(equipes);
    despachar({ tipo: 'moverPeao' });
    router.replace('/tabuleiro');
  }

  return (
    <Tela rolar>
      <ResultadoDaRodada estado={estado} />

      <View style={styles.cartao}>
        <View style={styles.topoDoCartao}>
          <EtiquetaDaCategoria categoria={carta.categoria} />
          <Text style={styles.revelacao}>Revelação</Text>
        </View>
        <View>
          <Text style={styles.resposta}>{carta.resposta}</Text>
          {carta.outrosNomes && carta.outrosNomes.length > 0 && (
            <Text style={styles.outrosNomes}>Também: {carta.outrosNomes.join(', ')}</Text>
          )}
        </View>
        <View style={styles.leitura}>
          <Referencia referencia={carta.referencia} />
          <Text style={styles.abra}>Abra sua Bíblia e leia</Text>
        </View>
        <View style={styles.divisor} />
        <View style={styles.dicas}>
          {carta.dicas.map((dica, i) => {
            const numero = i + 1;
            const acertou = numero === ultimaLida;
            const naoLida = ultimaLida !== null && numero > ultimaLida;
            return (
              <View key={i} style={styles.dica}>
                <Text
                  style={[
                    styles.numero,
                    acertou && styles.numeroAcertou,
                    naoLida && styles.numeroNaoLida,
                  ]}
                >
                  {numero}
                </Text>
                <Text
                  style={[
                    styles.textoDaDica,
                    acertou && styles.textoAcertou,
                    naoLida && styles.textoNaoLido,
                  ]}
                >
                  {dica}
                </Text>
                {acertou && <Visto tamanho={22} cor={cor.verde} />}
              </View>
            );
          })}
        </View>
      </View>

      <Botao
        titulo="Andar no tabuleiro"
        grande
        icone={<Mapa tamanho={22} cor={cor.superficie} />}
        onPress={moverPeao}
      />
    </Tela>
  );
}

/** A faixa do topo: quem acertou, como, e quantas casas vai andar. */
function ResultadoDaRodada({ estado }: { estado: Encerrada }) {
  const { resultado, equipes } = estado;
  const daVez = equipes[estado.equipeDaVez]?.nome ?? '';
  let titulo: string;
  let legenda: string;
  let casas = 0;

  switch (resultado.tipo) {
    case 'acerto':
      titulo = `${daVez} acertou!`;
      legenda = `Na dica ${resultado.dica}, de memória`;
      casas = resultado.casas;
      break;
    case 'solo':
      titulo = `${daVez} acertou!`;
      legenda = `Na dica ${resultado.dica}, no Solo Scripturas`;
      casas = resultado.casas;
      break;
    case 'roubo':
      titulo = `${equipes[resultado.equipe]?.nome ?? ''} roubou!`;
      legenda = `No roubo, depois que ${daVez} errou`;
      casas = resultado.casas;
      break;
    case 'semAcerto':
      titulo = 'Ninguém acertou';
      legenda = 'Nenhum peão anda nesta rodada';
  }

  const acertou = resultado.tipo !== 'semAcerto';
  const fundo = acertou ? cor.verde : cor.cinza;
  return (
    <View
      style={[
        styles.resultado,
        { backgroundColor: fundo, ...base(acertou ? cor.verdeEscuro : cor.cinzaEscuro, 5) },
      ]}
    >
      <View style={styles.selo}>
        {acertou ? <Visto tamanho={26} cor={fundo} /> : <Fechar tamanho={22} cor={fundo} />}
      </View>
      <View style={styles.textosDoResultado}>
        <Text style={styles.tituloDoResultado} numberOfLines={2}>
          {titulo}
        </Text>
        <Text style={styles.legendaDoResultado}>{legenda}</Text>
      </View>
      <Text style={styles.casas}>{acertou ? `+${casas}` : '0'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  resultado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.medio,
    paddingVertical: espaco.medio,
    paddingLeft: espaco.medio,
    paddingRight: espaco.grande,
    borderRadius: 20,
  },
  selo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cor.superficie,
  },
  textosDoResultado: { flex: 1 },
  tituloDoResultado: {
    fontFamily: fonte.display,
    fontSize: 18,
    lineHeight: 22,
    color: cor.superficie,
  },
  legendaDoResultado: { ...tipo.corpo, fontSize: 15, lineHeight: 19, color: cor.textoSobreCor },
  casas: { fontFamily: fonte.displayPreta, fontSize: 36, color: cor.superficie },
  mostrar: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espaco.pequeno },
  olho: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espaco.grande,
    backgroundColor: cor.marrom,
    ...base(cor.marromEscuro, 6),
  },
  tituloMostrar: { ...tipo.titulo, color: cor.texto, textAlign: 'center' },
  textoMostrar: { ...tipo.corpo, fontSize: 17, color: cor.textoSuave, textAlign: 'center' },
  cartao: {
    gap: espaco.grande,
    padding: 20,
    borderWidth: 1.5,
    borderColor: cor.borda,
    borderRadius: raio.grande,
    backgroundColor: cor.superficie,
    ...base(cor.bordaForte, 5),
    ...sombra.flutuante,
  },
  topoDoCartao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  revelacao: { ...tipo.rotulo, color: cor.ouroTexto },
  resposta: {
    ...tipo.tituloGrande,
    fontSize: 46,
    lineHeight: 52,
    letterSpacing: -1.5,
    color: cor.texto,
  },
  outrosNomes: { ...tipo.corpo, color: cor.textoSuave },
  leitura: { flexDirection: 'row', alignItems: 'center', gap: espaco.medio, flexWrap: 'wrap' },
  abra: { ...tipo.corpo, fontSize: 15, color: cor.textoSuave },
  divisor: { height: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: cor.borda },
  dicas: { gap: 14 },
  dica: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco.medio },
  numero: {
    width: 30,
    fontFamily: fonte.displayPreta,
    fontSize: 16,
    lineHeight: 22,
    color: cor.marrom,
  },
  numeroAcertou: { color: cor.verde },
  numeroNaoLida: { color: cor.textoDesabilitado },
  textoDaDica: { flex: 1, ...tipo.corpo, fontSize: 16, lineHeight: 22, color: cor.textoSuave },
  textoAcertou: { fontFamily: fonte.textoPreto, color: cor.texto },
  textoNaoLido: { color: cor.textoApagado },
});
