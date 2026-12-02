import { soloScripturasDisponivel, TOTAL_DE_DICAS } from '@revela/core';
import { Redirect } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { Conferir } from '../partida/Conferir';
import { Desfazer } from '../partida/Desfazer';
import { usePartida } from '../partida/usePartida';

/**
 * Tela da equipe leitora: uma dica por vez. A resposta fica oculta, para a
 * equipe da vez não ver por cima do ombro, até a leitora tocar para conferir.
 */
export default function Dica() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);

  if (estado.fase === 'soloScripturas') return <Redirect href="/solo" />;
  if (estado.fase === 'roubo') return <Redirect href="/roubo" />;
  if (estado.fase === 'fimDosPalpites') return <Redirect href="/revelacao" />;
  if (estado.fase !== 'rodada') return <Redirect href="/" />;

  const equipeDaVez = estado.equipes[estado.equipeDaVez]?.nome;

  return (
    <View style={styles.tela}>
      <Desfazer />
      <Text style={styles.contexto}>{equipeDaVez} responde</Text>
      <Text style={styles.numero}>
        Dica {estado.dica} de {TOTAL_DE_DICAS}
      </Text>
      <Text style={styles.dica}>{estado.carta.dicas[estado.dica - 1]}</Text>
      <Conferir
        key={estado.dica}
        resposta={estado.carta.resposta}
        outrosNomes={estado.carta.outrosNomes}
      />
      <View style={styles.botoes}>
        <Botao
          titulo="Errou → próxima"
          variante="secundario"
          onPress={() => despachar({ tipo: 'proximaDica' })}
        />
        <Botao titulo="Acertou!" onPress={() => despachar({ tipo: 'acertou' })} />
        {soloScripturasDisponivel(estado) && (
          <Botao
            titulo="Solo Scripturas (60 s na Bíblia)"
            variante="secundario"
            onPress={() => despachar({ tipo: 'invocarSoloScripturas' })}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    padding: 24,
    paddingTop: 80,
    gap: 16,
  },
  contexto: {
    fontSize: 16,
    color: '#6b4a2f',
  },
  numero: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8a4b1f',
    textTransform: 'uppercase',
  },
  dica: {
    flex: 1,
    fontSize: 28,
    lineHeight: 36,
    color: '#3b2412',
  },
  botoes: {
    gap: 12,
  },
});
