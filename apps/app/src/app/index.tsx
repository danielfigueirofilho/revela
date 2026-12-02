import { CORES, type Estado } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { CirculoDaEquipe } from '../partida/CirculoDaEquipe';
import { Jornada } from '../partida/Jornada';
import { Logo } from '../partida/Logo';
import { Tela } from '../partida/Tela';
import { haPartidaEmAndamento, usePartida } from '../partida/usePartida';
import { esquecerCasas } from '../tabuleiro/casasLembradas';
import { base, cor, espaco, fonte, raio, tipo } from '../tema';

const FRASE = 'Do Egito até Canaã, uma dica por vez.';

export default function Inicio() {
  const estado = usePartida((p) => p.estado);
  const carregada = usePartida((p) => p.carregada);
  const partidaSalva = usePartida((p) => p.partidaSalva);
  const continuarPartidaSalva = usePartida((p) => p.continuarPartidaSalva);
  const descartarPartida = usePartida((p) => p.descartarPartida);
  const [confirmandoNovaPartida, setConfirmandoNovaPartida] = useState(false);

  function novaPartida() {
    if (haPartidaEmAndamento(usePartida.getState())) setConfirmandoNovaPartida(true);
    else router.push('/equipes');
  }

  function confirmarNovaPartida() {
    descartarPartida();
    setConfirmandoNovaPartida(false);
    router.push('/equipes');
  }

  function continuar() {
    const fase = partidaSalva?.fase;
    continuarPartidaSalva();
    // Os peões aparecem parados onde estão: o último movimento ficou na outra sessão.
    esquecerCasas();
    // No meio da rodada, volta para a tela de passar o celular, que leva à dica atual.
    if (fase === 'rodada') router.replace('/passe');
    // No Solo Scripturas, o cronômetro recomeça.
    if (fase === 'soloScripturas') router.replace('/solo');
    // Depois dos palpites, volta para a revelação.
    if (fase === 'roubo') router.replace('/roubo');
    if (fase === 'fimDosPalpites' || fase === 'revelacao') router.replace('/revelacao');
    if (fase === 'fimDaRodada') router.replace('/tabuleiro');
  }

  if (!carregada) return <Tela>{null}</Tela>;

  if (confirmandoNovaPartida) {
    return (
      <Moldura>
        <View style={styles.cartao}>
          <Text style={[styles.rotulo, styles.rotuloDeAviso]}>Nova partida</Text>
          <Text style={styles.titulo}>Começar uma nova partida?</Text>
          <Text style={styles.texto}>A partida atual será descartada.</Text>
        </View>
        <Botao titulo="Começar nova partida" onPress={confirmarNovaPartida} />
        <Botao
          titulo="Cancelar"
          variante="secundario"
          onPress={() => setConfirmandoNovaPartida(false)}
        />
      </Moldura>
    );
  }

  if (partidaSalva) {
    return (
      <Moldura>
        <View style={styles.cartao}>
          <Text style={styles.rotulo}>Partida salva</Text>
          <Text style={styles.titulo}>Quer continuar de onde parou?</Text>
          <Equipes estado={partidaSalva} />
        </View>
        <Botao titulo="Continuar partida" grande onPress={continuar} />
        <Botao titulo="Nova partida" variante="secundario" onPress={novaPartida} />
      </Moldura>
    );
  }

  // O fim da rodada acontece no tabuleiro.
  if (estado.fase === 'fimDaRodada') return <Redirect href="/tabuleiro" />;

  return (
    <Moldura>
      <Text style={styles.regra}>
        Adivinhe a pessoa, o lugar, a coisa ou o evento bíblico. Quanto antes acertar, mais casas
        anda. A primeira equipe a chegar a Canaã vence.
      </Text>
      <Botao titulo="Nova partida" grande onPress={novaPartida} />
    </Moldura>
  );
}

/** O logo no topo, a jornada em miniatura e as ações no pé da tela. */
function Moldura({ children }: { children: React.ReactNode }) {
  return (
    <Tela rolar>
      <View style={styles.topo}>
        <Logo frase={FRASE} />
      </View>
      <View style={styles.pe}>
        <Jornada equipes={CORES} />
        {children}
      </View>
    </Tela>
  );
}

function Equipes({ estado }: { estado: Estado }) {
  if (estado.fase === 'preparacao') return null;
  return (
    <View style={styles.equipes}>
      {estado.equipes.map((equipe) => (
        <View key={equipe.cor} style={styles.equipe}>
          <CirculoDaEquipe equipe={equipe.cor} tamanho={30} altura={2} />
          <Text style={styles.nome} numberOfLines={1}>
            {equipe.nome}
          </Text>
          <Text style={styles.casa}>
            casa <Text style={styles.numeroDaCasa}>{equipe.casa}</Text>
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topo: { paddingTop: espaco.enorme },
  pe: { flex: 1, justifyContent: 'flex-end', gap: espaco.grande, paddingTop: espaco.enorme },
  regra: {
    ...tipo.corpo,
    fontSize: 17,
    lineHeight: 25,
    color: cor.textoSuave,
    textAlign: 'center',
  },
  cartao: {
    gap: espaco.pequeno,
    padding: 20,
    borderWidth: 1.5,
    borderColor: cor.borda,
    borderRadius: raio.grande,
    backgroundColor: cor.superficie,
    ...base(cor.bordaForte, 4),
  },
  rotulo: { ...tipo.rotulo, color: cor.ouroTexto },
  rotuloDeAviso: { color: cor.vermelho },
  titulo: { ...tipo.subtitulo, fontSize: 24, lineHeight: 28, color: cor.texto },
  texto: { ...tipo.corpo, color: cor.textoSuave },
  equipes: { gap: espaco.pequeno, marginTop: espaco.pequeno },
  equipe: { flexDirection: 'row', alignItems: 'center', gap: espaco.medio },
  nome: { flex: 1, ...tipo.nome, fontSize: 16, color: cor.texto },
  casa: { fontFamily: fonte.display, fontSize: 14, color: cor.textoApagado },
  numeroDaCasa: { fontFamily: fonte.displayPreta, fontSize: 18, color: cor.texto },
});
