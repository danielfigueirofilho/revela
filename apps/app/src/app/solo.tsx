import { equipesQuePodemRoubar, TOTAL_DE_DICAS, type ResultadoDoSolo } from '@revela/core';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { Conferir } from '../partida/Conferir';
import { Desfazer } from '../partida/Desfazer';
import { usePartida } from '../partida/usePartida';

const DURACAO_EM_SEGUNDOS = 60;

/**
 * Tela da equipe leitora durante o Solo Scripturas: a equipe da vez procura a
 * resposta numa Bíblia física enquanto o cronômetro corre. A leitora registra se
 * a equipe achou ou errou; quando o tempo acaba, só resta registrar o tempo esgotado.
 */
export default function Solo() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);
  const restantes = useCronometro(DURACAO_EM_SEGUNDOS);

  if (estado.fase === 'roubo') return <Redirect href="/roubo" />;
  if (estado.fase === 'fimDosPalpites') return <Redirect href="/revelacao" />;
  // Desfazer o invocar volta à dica.
  if (estado.fase === 'rodada') return <Redirect href="/dica" />;
  if (estado.fase !== 'soloScripturas') return <Redirect href="/" />;

  const equipeDaVez = estado.equipes[estado.equipeDaVez]?.nome ?? '';
  const casas = TOTAL_DE_DICAS - estado.dica;
  const esgotado = restantes === 0;

  function registrar(resultado: ResultadoDoSolo) {
    despachar({ tipo: 'resultadoDoSoloScripturas', resultado });
  }

  return (
    <View style={styles.tela}>
      <Desfazer />
      <Text style={styles.titulo}>Solo Scripturas</Text>
      <Text style={styles.contexto}>
        {equipeDaVez} procura a resposta na Bíblia (dica {estado.dica}).
      </Text>
      <Text
        style={[styles.cronometro, esgotado && styles.esgotado]}
        accessibilityRole="timer"
        accessibilityLabel={esgotado ? 'Tempo esgotado' : `${restantes} segundos`}
      >
        {esgotado ? 'Tempo esgotado!' : formatar(restantes)}
      </Text>
      <Text style={styles.regra}>
        Se achar, anda {casas === 1 ? '1 casa' : `${casas} casas`}. Se errar ou o tempo acabar,{' '}
        {equipesQuePodemRoubar(estado).length > 0
          ? 'o roubo abre para as outras equipes.'
          : 'ninguém anda.'}
      </Text>
      <Conferir resposta={estado.carta.resposta} outrosNomes={estado.carta.outrosNomes} />
      <View style={styles.botoes}>
        {esgotado ? (
          <Botao titulo="Continuar" onPress={() => registrar('tempoEsgotado')} />
        ) : (
          <>
            <Botao titulo="Achou!" onPress={() => registrar('acertou')} />
            <Botao titulo="Errou" variante="secundario" onPress={() => registrar('errou')} />
          </>
        )}
      </View>
    </View>
  );
}

/** Segundos que faltam, de `duracao` até 0, contados a partir da montagem da tela. */
function useCronometro(duracao: number): number {
  const [inicio] = useState(() => Date.now());
  const [agora, setAgora] = useState(inicio);
  const restantes = Math.max(0, duracao - Math.floor((agora - inicio) / 1000));

  useEffect(() => {
    if (restantes === 0) return;
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, [restantes]);

  return restantes;
}

function formatar(segundos: number): string {
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    padding: 24,
    gap: 16,
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 32,
    fontWeight: '800',
    color: '#3b2412',
    textAlign: 'center',
  },
  contexto: {
    fontSize: 16,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  cronometro: {
    fontSize: 64,
    fontWeight: '800',
    color: '#8a4b1f',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  esgotado: {
    fontSize: 36,
    color: '#a3341f',
  },
  regra: {
    fontSize: 16,
    color: '#6b4a2f',
    textAlign: 'center',
  },
  botoes: {
    gap: 12,
  },
});
