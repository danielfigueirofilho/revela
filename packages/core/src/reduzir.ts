export type Categoria = 'pessoa' | 'lugar' | 'coisa' | 'evento';

export interface Carta {
  id: string;
  categoria: Categoria;
  resposta: string;
  outrosNomes?: readonly string[];
  referencia: string;
  /** As 10 dicas, da mais difícil (dica 1) para a mais fácil (dica 10). */
  dicas: readonly string[];
}

export interface Equipe {
  nome: string;
  casa: number;
}

export type Estado =
  | { fase: 'preparacao' }
  | {
      fase: 'rodada';
      equipes: Equipe[];
      /** Índice, em `equipes`, da equipe da vez. */
      equipeDaVez: number;
      carta: Carta;
      /** Número da dica atual, de 1 a 10. */
      dica: number;
    }
  | {
      fase: 'fimDaRodada';
      equipes: Equipe[];
      equipeDaVez: number;
      carta: Carta;
      resultado: Resultado;
    };

export type Resultado = { tipo: 'acerto'; dica: number; casas: number } | { tipo: 'semAcerto' };

export const TOTAL_DE_DICAS = 10;

export type Acao =
  | { tipo: 'iniciarPartida'; equipes: string[]; carta: Carta }
  | { tipo: 'proximaDica' }
  | { tipo: 'acertou' };

export const estadoInicial: Estado = { fase: 'preparacao' };

export function reduzir(estado: Estado, acao: Acao): Estado {
  switch (acao.tipo) {
    case 'iniciarPartida':
      return {
        fase: 'rodada',
        equipes: acao.equipes.map((nome) => ({ nome, casa: 0 })),
        equipeDaVez: 0,
        carta: acao.carta,
        dica: 1,
      };

    case 'proximaDica':
      if (estado.fase !== 'rodada') return estado;
      if (estado.dica === TOTAL_DE_DICAS) {
        // Sem acerto nas 10 dicas. O roubo ainda não existe: ninguém anda.
        return encerrarRodada(estado, { tipo: 'semAcerto' }, estado.equipes);
      }
      return { ...estado, dica: estado.dica + 1 };

    case 'acertou': {
      if (estado.fase !== 'rodada') return estado;
      // Dica 1 vale 10 casas, dica 10 vale 1.
      const casas = TOTAL_DE_DICAS + 1 - estado.dica;
      const equipes = estado.equipes.map((equipe, i) =>
        i === estado.equipeDaVez ? { ...equipe, casa: equipe.casa + casas } : equipe,
      );
      return encerrarRodada(estado, { tipo: 'acerto', dica: estado.dica, casas }, equipes);
    }
  }
}

function encerrarRodada(
  rodada: Extract<Estado, { fase: 'rodada' }>,
  resultado: Resultado,
  equipes: Equipe[],
): Estado {
  return {
    fase: 'fimDaRodada',
    equipes,
    equipeDaVez: rodada.equipeDaVez,
    carta: rodada.carta,
    resultado,
  };
}
