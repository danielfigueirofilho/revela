import AsyncStorage from '@react-native-async-storage/async-storage';
import { historicoSalvo, type Acao, type Estado, type Historico } from '@revela/core';

/**
 * Chave do histórico de aparições no armazenamento local, irmã da partida salva.
 * Fica fora da partida porque continua de uma partida para outra.
 */
export const CHAVE_DO_HISTORICO = 'revela:aparicoes';

/**
 * A carta que acabou de ser revelada, se a ação levou à revelação; senão null.
 * É o único ponto que decide quando o histórico de aparições aumenta.
 */
export function cartaRevelada(anterior: Estado, estado: Estado): string | null {
  if (anterior.fase === 'revelacao' || estado.fase !== 'revelacao') return null;
  return estado.carta.id;
}

/** As ações que sorteiam carta recebem o histórico do dispositivo. */
export function comHistorico(acao: Acao, historico: Historico): Acao {
  if (acao.tipo === 'iniciarPartida' || acao.tipo === 'proximaRodada') {
    return { ...acao, historico: acao.historico ?? historico };
  }
  return acao;
}

// Falhas do armazenamento não podem travar o jogo: no pior caso, todas as cartas contam como novas.
export async function lerHistorico(): Promise<Historico> {
  try {
    return historicoSalvo(await AsyncStorage.getItem(CHAVE_DO_HISTORICO));
  } catch {
    return {};
  }
}

export async function guardarHistorico(historico: Historico) {
  try {
    await AsyncStorage.setItem(CHAVE_DO_HISTORICO, JSON.stringify(historico));
  } catch {
    // ignora
  }
}
