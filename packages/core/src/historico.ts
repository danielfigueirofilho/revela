/** Quantas vezes uma carta já foi revelada neste dispositivo, e quando foi a última. */
export interface Aparicoes {
  vezes: number;
  /** Momento da última revelação, em milissegundos desde 1970 (Date.now()). */
  ultimaVez: number;
}

/**
 * O histórico de aparições, por id da carta. Cartas ausentes nunca foram
 * reveladas (0 aparições). O core só calcula: quem guarda é o app.
 */
export type Historico = Readonly<Record<string, Aparicoes>>;

/** O histórico depois de revelar a carta `id` no momento `agora`. Não altera o histórico recebido. */
export function registrarAparicao(historico: Historico, id: string, agora: number): Historico {
  const vezes = (historico[id]?.vezes ?? 0) + 1;
  return { ...historico, [id]: { vezes, ultimaVez: agora } };
}

/**
 * Lê o histórico guardado em JSON. Se não houver nada ou estiver ilegível,
 * devolve o histórico vazio; registros malformados são ignorados.
 */
export function historicoSalvo(salvo: string | null): Historico {
  let dados: unknown;
  try {
    dados = salvo === null ? null : JSON.parse(salvo);
  } catch {
    return {};
  }
  if (typeof dados !== 'object' || dados === null || Array.isArray(dados)) return {};
  return Object.fromEntries(Object.entries(dados).filter(([, registro]) => ehAparicoes(registro)));
}

function ehAparicoes(registro: unknown): registro is Aparicoes {
  if (typeof registro !== 'object' || registro === null) return false;
  const { vezes, ultimaVez } = registro as Record<string, unknown>;
  return Number.isFinite(vezes) && Number.isFinite(ultimaVez);
}
