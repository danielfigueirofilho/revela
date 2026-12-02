import type { Historico } from './historico';
import { sortearCarta } from './sorteio';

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

/** As 4 cores fixas, na ordem em que aparecem na preparação. */
export const CORES = ['azul', 'vermelha', 'verde', 'amarela'] as const;
export type Cor = (typeof CORES)[number];

const NOMES_DAS_CORES: Record<Cor, string> = {
  azul: 'Azul',
  vermelha: 'Vermelha',
  verde: 'Verde',
  amarela: 'Amarela',
};

/** O nome que a equipe recebe se não editar: "Equipe <Cor>". */
export function nomePadrao(cor: Cor): string {
  return `Equipe ${NOMES_DAS_CORES[cor]}`;
}

export const MINIMO_DE_EQUIPES = 2;
export const MAXIMO_DE_EQUIPES = 4;

/** De 2 a 4 equipes, sem duas com a mesma cor. */
export function equipesValidas(equipes: readonly EquipePreparada[]): boolean {
  const cores = new Set(equipes.map((equipe) => equipe.cor));
  return (
    equipes.length >= MINIMO_DE_EQUIPES &&
    equipes.length <= MAXIMO_DE_EQUIPES &&
    cores.size === equipes.length
  );
}

/** As cartas da partida e o que o sorteio precisa lembrar entre as rodadas. */
export interface Baralho {
  cartas: readonly Carta[];
  /** Ids das cartas que já saíram na partida, desde a última vez que todas se esgotaram. */
  jogadas: readonly string[];
  /** Semente do próximo sorteio. */
  semente: number;
}

export interface Equipe {
  nome: string;
  cor: Cor;
  casa: number;
}

/** Uma equipe como o organizador a prepara: a cor e, se quiser, um nome editado. */
export interface EquipePreparada {
  cor: Cor;
  nome?: string;
}

export type Estado =
  | { fase: 'preparacao' }
  | {
      fase: 'rodada';
      equipes: Equipe[];
      /** Índice, em `equipes`, da equipe da vez. */
      equipeDaVez: number;
      /** Índice, em `equipes`, da equipe leitora: sempre a seguinte, na ordem, à da vez. */
      equipeLeitora: number;
      baralho: Baralho;
      carta: Carta;
      /** Número da dica atual, de 1 a 10. */
      dica: number;
    }
  | ({
      /**
       * Os palpites acabaram (com acerto ou não), mas ninguém andou ainda.
       * Aqui entra o roubo, antes da revelação.
       */
      fase: 'fimDosPalpites';
    } & RodadaEncerrada)
  | ({
      /** Todos veem a resposta, os outros nomes, as 10 dicas e a referência. O peão ainda não andou. */
      fase: 'revelacao';
    } & RodadaEncerrada)
  | ({
      /** Depois da revelação: o peão já andou. */
      fase: 'fimDaRodada';
    } & RodadaEncerrada);

/** O que as fases depois dos palpites guardam da rodada. */
export interface RodadaEncerrada {
  equipes: Equipe[];
  equipeDaVez: number;
  equipeLeitora: number;
  baralho: Baralho;
  carta: Carta;
  resultado: Resultado;
}

export type Resultado = { tipo: 'acerto'; dica: number; casas: number } | { tipo: 'semAcerto' };

export const TOTAL_DE_DICAS = 10;

export type Acao =
  | {
      tipo: 'iniciarPartida';
      equipes: EquipePreparada[];
      /** Todas as cartas que podem sair na partida. */
      cartas: readonly Carta[];
      /** Semente do sorteio: a mesma semente repete a mesma sequência de cartas. */
      semente: number;
      /** Histórico de aparições do dispositivo: o sorteio prefere as cartas menos vistas. */
      historico?: Historico;
    }
  | { tipo: 'proximaDica' }
  | { tipo: 'acertou' }
  /** Mostra a carta inteira a todas as equipes. Só depois dos palpites. */
  | { tipo: 'revelar' }
  /** Aplica o resultado da rodada ao tabuleiro. Só depois da revelação. */
  | { tipo: 'moverPeao' }
  | {
      tipo: 'proximaRodada';
      /** Histórico de aparições já com a carta da rodada que terminou. */
      historico?: Historico;
    };

export const estadoInicial: Estado = { fase: 'preparacao' };

export function reduzir(estado: Estado, acao: Acao): Estado {
  switch (acao.tipo) {
    case 'iniciarPartida': {
      if (!equipesValidas(acao.equipes)) return estado;
      const { carta, jogadas, semente } = sortearCarta({
        cartas: acao.cartas,
        jogadas: [],
        semente: acao.semente,
        historico: acao.historico,
      });
      return {
        fase: 'rodada',
        equipes: acao.equipes.map(({ cor, nome }) => ({
          nome: nome?.trim() || nomePadrao(cor),
          cor,
          casa: 0,
        })),
        ...vezDa(0, acao.equipes.length),
        baralho: { cartas: acao.cartas, jogadas, semente },
        carta,
        dica: 1,
      };
    }

    case 'proximaRodada': {
      if (estado.fase !== 'fimDaRodada') return estado;
      const { carta, jogadas, semente } = sortearCarta({
        ...estado.baralho,
        historico: acao.historico,
      });
      // A ordem das equipes não muda: a vez passa para a seguinte.
      return {
        fase: 'rodada',
        equipes: estado.equipes,
        ...vezDa(estado.equipeDaVez + 1, estado.equipes.length),
        baralho: { ...estado.baralho, jogadas, semente },
        carta,
        dica: 1,
      };
    }

    case 'revelar':
      if (estado.fase !== 'fimDosPalpites') return estado;
      return { ...estado, fase: 'revelacao' };

    case 'moverPeao':
      if (estado.fase !== 'revelacao') return estado;
      return { ...estado, fase: 'fimDaRodada', equipes: moverPeoes(estado) };

    case 'proximaDica':
      if (estado.fase !== 'rodada') return estado;
      if (estado.dica === TOTAL_DE_DICAS) {
        // Sem acerto nas 10 dicas. O roubo ainda não existe: ninguém anda.
        return encerrarPalpites(estado, { tipo: 'semAcerto' });
      }
      return { ...estado, dica: estado.dica + 1 };

    case 'acertou': {
      if (estado.fase !== 'rodada') return estado;
      // Dica 1 vale 10 casas, dica 10 vale 1.
      const casas = TOTAL_DE_DICAS + 1 - estado.dica;
      return encerrarPalpites(estado, { tipo: 'acerto', dica: estado.dica, casas });
    }
  }
}

function encerrarPalpites(
  rodada: Extract<Estado, { fase: 'rodada' }>,
  resultado: Resultado,
): Estado {
  return {
    fase: 'fimDosPalpites',
    equipes: rodada.equipes,
    equipeDaVez: rodada.equipeDaVez,
    equipeLeitora: rodada.equipeLeitora,
    baralho: rodada.baralho,
    carta: rodada.carta,
    resultado,
  };
}

/** As equipes depois de aplicar o resultado da rodada: quem acertou anda as casas que ganhou. */
function moverPeoes({ equipes, equipeDaVez, resultado }: RodadaEncerrada): Equipe[] {
  if (resultado.tipo !== 'acerto') return equipes;
  return equipes.map((equipe, i) =>
    i === equipeDaVez ? { ...equipe, casa: equipe.casa + resultado.casas } : equipe,
  );
}

/** A equipe da vez (dada pela posição na ordem, com volta) e a leitora, a seguinte a ela. */
function vezDa(posicao: number, quantasEquipes: number) {
  const equipeDaVez = posicao % quantasEquipes;
  return { equipeDaVez, equipeLeitora: (equipeDaVez + 1) % quantasEquipes };
}
