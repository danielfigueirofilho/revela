import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { haPartidaEmAndamento, usePartida } from '../partida/usePartida';
import { esquecerCasas } from '../tabuleiro/casasLembradas';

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

  if (!carregada) return <View style={styles.tela} />;

  if (confirmandoNovaPartida) {
    return (
      <View style={styles.tela}>
        <Text style={styles.titulo}>Começar uma nova partida?</Text>
        <Text style={styles.casa}>A partida atual será descartada.</Text>
        <Botao titulo="Começar nova partida" onPress={confirmarNovaPartida} />
        <Botao
          titulo="Cancelar"
          variante="secundario"
          onPress={() => setConfirmandoNovaPartida(false)}
        />
      </View>
    );
  }

  if (partidaSalva) {
    return (
      <View style={styles.tela}>
        <Text style={styles.titulo}>Você tem uma partida salva. Quer continuar?</Text>
        <Botao titulo="Continuar partida" onPress={continuar} />
        <Botao titulo="Nova partida" variante="secundario" onPress={novaPartida} />
      </View>
    );
  }

  // O fim da rodada acontece no tabuleiro.
  if (estado.fase === 'fimDaRodada') return <Redirect href="/tabuleiro" />;

  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Adivinhe o personagem, lugar, coisa ou evento bíblico.</Text>
      <Botao titulo="Nova partida" onPress={novaPartida} />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    padding: 24,
    gap: 16,
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#3b2412',
    textAlign: 'center',
  },
  casa: {
    fontSize: 18,
    color: '#3b2412',
    textAlign: 'center',
  },
});
