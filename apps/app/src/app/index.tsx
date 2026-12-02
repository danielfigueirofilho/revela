import type { Estado } from '@revela/core';
import { cartaFixa } from '@revela/content';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { usePartida } from '../partida/usePartida';

export default function Inicio() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  function proximaRodada() {
    despachar({ tipo: 'proximaRodada', carta: cartaFixa });
    router.replace('/passe');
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
        <Botao
          titulo="Nova partida"
          variante="secundario"
          onPress={() => router.push('/equipes')}
        />
      </View>
    );
  }

  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Adivinhe o personagem, lugar, coisa ou evento bíblico.</Text>
      <Botao titulo="Nova partida" onPress={() => router.push('/equipes')} />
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
