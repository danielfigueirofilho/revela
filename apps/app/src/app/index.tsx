import type { Estado } from '@revela/core';
import { cartas } from '@revela/content';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { usePartida } from '../partida/usePartida';

const EQUIPES = ['Equipe Azul', 'Equipe Vermelha'];

export default function Inicio() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  function iniciarPartida() {
    // Uma semente nova por partida: cada partida sorteia as cartas numa ordem diferente.
    const semente = Math.floor(Math.random() * 2 ** 31);
    despachar({ tipo: 'iniciarPartida', equipes: EQUIPES, cartas, semente });
    router.replace('/dica');
  }

  function proximaRodada() {
    despachar({ tipo: 'proximaRodada' });
    router.replace('/dica');
  }

  return (
    <View style={styles.tela}>
      {estado.fase === 'fimDaRodada' ? (
        <>
          <Text style={styles.titulo}>{descreverResultado(estado)}</Text>
          {estado.equipes.map((equipe) => (
            <Text key={equipe.nome} style={styles.casa}>
              {equipe.nome}: casa {equipe.casa}
            </Text>
          ))}
        </>
      ) : (
        <Text style={styles.titulo}>Adivinhe o personagem, lugar, coisa ou evento bíblico.</Text>
      )}
      <Botao
        titulo={estado.fase === 'fimDaRodada' ? 'Próxima rodada' : 'Começar'}
        onPress={estado.fase === 'fimDaRodada' ? proximaRodada : iniciarPartida}
      />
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
