import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  estadoInicial,
  partidaParaContinuar,
  reduzir,
  registrarAparicao,
  salvarPartida,
  type Acao,
  type Estado,
  type Historico,
} from '@revela/core';
import { create } from 'zustand';
import { cartaRevelada, comHistorico, guardarHistorico, lerHistorico } from './historico';

/** Chave da única partida salva no armazenamento local (localStorage na web). */
export const CHAVE_DA_PARTIDA = 'revela:partida';

interface Partida {
  estado: Estado;
  /** Já leu o armazenamento ao abrir o app? Até lá, não dá para saber se há partida salva. */
  carregada: boolean;
  /** A partida salva que o app oferece para continuar, se houver. */
  partidaSalva: Estado | null;
  /** O histórico de aparições do dispositivo, que o sorteio usa e a revelação aumenta. */
  historico: Historico;
  despachar: (acao: Acao) => void;
  carregarPartidaSalva: () => Promise<void>;
  continuarPartidaSalva: () => void;
  /** Descarta a partida atual e a salva, voltando à preparação. */
  descartarPartida: () => void;
}

/**
 * Guarda o estado da partida, o entrega ao reducer do core a cada ação
 * e salva o estado inteiro, em JSON, depois de cada uma.
 */
export const usePartida = create<Partida>()((set, get) => ({
  estado: estadoInicial,
  carregada: false,
  partidaSalva: null,
  historico: {},

  despachar: (acao) => {
    const anterior = get().estado;
    const estado = reduzir(anterior, comHistorico(acao, get().historico));
    set({ estado, partidaSalva: null });
    void guardar(estado);

    const revelada = cartaRevelada(anterior, estado);
    if (revelada) {
      const historico = registrarAparicao(get().historico, revelada, Date.now());
      set({ historico });
      void guardarHistorico(historico);
    }
  },

  carregarPartidaSalva: async () => {
    if (get().carregada) return;
    const [salva, historico] = await Promise.all([ler(), lerHistorico()]);
    set({ carregada: true, partidaSalva: partidaParaContinuar(salva), historico });
  },

  continuarPartidaSalva: () => {
    const { partidaSalva } = get();
    if (partidaSalva) set({ estado: partidaSalva, partidaSalva: null });
  },

  descartarPartida: () => {
    set({ estado: estadoInicial, partidaSalva: null });
    void apagar();
  },
}));

/** Há uma partida em andamento, na memória ou salva, que uma nova partida descartaria? */
export function haPartidaEmAndamento({ estado, partidaSalva }: Partida): boolean {
  return partidaSalva !== null || partidaParaContinuar(salvarPartida(estado)) !== null;
}

// Falhas do armazenamento não podem travar o jogo: no pior caso, a partida não fica salva.
async function guardar(estado: Estado) {
  try {
    await AsyncStorage.setItem(CHAVE_DA_PARTIDA, salvarPartida(estado));
  } catch {
    // ignora
  }
}

async function ler(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(CHAVE_DA_PARTIDA);
  } catch {
    return null;
  }
}

async function apagar() {
  try {
    await AsyncStorage.removeItem(CHAVE_DA_PARTIDA);
  } catch {
    // ignora
  }
}
