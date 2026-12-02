import type { Estado } from '@revela/core';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { haPartidaEmAndamento, usePartida } from '../partida/usePartida';

export default function Inicio() {
  const estado = usePartida((p) => p.estado);
  const carregada = usePartida((p) => p.carregada);
  const partidaSalva = usePartida((p) => p.partidaSalva);
  const despachar = usePartida((p) => p.despachar);
  const continuarPartidaSalva = usePartida((p) => p.continuarPartidaSalva);
  const descartarPartida = usePartida((p) => p.descartarPartida);
  const [confirmandoNovaPartida, setConfirmandoNovaPartida] = useState(false);

  function proximaRodada() {
    despachar({ tipo: 'proximaRodada' });
    router.replace('/passe');
  }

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
    // No meio da rodada, volta para a tela de passar o celular, que leva à dica atual.
    if (fase === 'rodada') router.replace('/passe');
    // Depois dos palpites, volta para a revelação.
    if (fase === 'fimDosPalpites' || fase === 'revelacao') router.replace('/revelacao');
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

  if (estado.fase === 'fimDaRodada') {
    return (
      <View style={styles.tela}>
        <Text style={styles.titulo}>{descreverResultado(estado)}</Text>
        {estado.equipes.map((equipe) => (
          <Text key={equipe.cor} style={styles.casa}>
            {equipe.nome}: casa {equipe.casa}
          </Text>
        ))}
        <Botao titulo="Próxima rodada" onPress={proximaRodada} />
        <Botao titulo="Nova partida" variante="secundario" onPress={novaPartida} />
      </View>
    );
  }

  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Adivinhe o personagem, lugar, coisa ou evento bíblico.</Text>
      <Botao titulo="Nova partida" onPress={novaPartida} />
    </View>
  );
}

function descreverResultado(estado: Extract<Estado, { fase: 'fimDaRodada' }>): string {
  const equipeDaVez = estado.equipes[estado.equipeDaVez]?.nome ?? '';
  const { resultado } = estado;
  if (resultado.tipo === 'semAcerto') return 'Ninguém acertou. Ninguém anda.';
  const casas = resultado.casas === 1 ? '1 casa' : `${resultado.casas} casas`;
  return `${equipeDaVez} acertou na dica ${resultado.dica} e andou ${casas}.`;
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
