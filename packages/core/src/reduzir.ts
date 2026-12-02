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
       * A equipe da vez não acertou e as equipes que podem roubar dão um palpite
       * (ver `equipesQuePodemRoubar`). A equipe leitora registra quem roubou, ou ninguém.
       */
      fase: 'roubo';
    } & DadosDaRodada)
  | ({
      /** Os palpites (e o roubo, se houve) acabaram, mas ninguém andou ainda. */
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

/** O que toda fase depois da preparação guarda: as equipes, quem joga a rodada e a carta. */
export interface DadosDaRodada {
  equipes: Equipe[];
  equipeDaVez: number;
  equipeLeitora: number;
  baralho: Baralho;
  carta: Carta;
}

/** O que as fases depois dos palpites guardam da rodada. */
export interface RodadaEncerrada extends DadosDaRodada {
  resultado: Resultado;
}

export type Resultado =
  | { tipo: 'acerto'; dica: number; casas: number }
  /** Uma equipe que podia roubar acertou primeiro. `equipe` é o índice dela em `equipes`. */
  | { tipo: 'roubo'; equipe: number; casas: number }
  /** Ninguém acertou: nem a equipe da vez, nem no roubo (ou o roubo empatou). */
  | { tipo: 'semAcerto' };

/** Quantas casas anda a equipe que vence o roubo. */
export const CASAS_DO_ROUBO = 3;

export const TOTAL_DE_DICAS = 10;

export type Acao =
  | {
      tipo: 'iniciarPartida';
      equipes: EquipePreparada[];
      /** Todas as cartas que podem sair na partida. */
      cartas: readonly Carta[];
      /** Semente do sorteio: a mesma semente repete a mesma sequência de cartas. */
      semente: number;
    }
  | { tipo: 'proximaDica' }
  | { tipo: 'acertou' }
  /** Mostra a carta inteira a todas as equipes. Só depois dos palpites. */
  | { tipo: 'revelar' }
  /** Aplica o resultado da rodada ao tabuleiro. Só depois da revelação. */
  | { tipo: 'moverPeao' }
  | { tipo: 'proximaRodada' }
  /**
   * A equipe leitora registra o roubo: o índice, em `equipes`, da primeira equipe
   * a dizer a resposta certa, ou `null` se ninguém acertou ou se houve empate.
   */
  | { tipo: 'registrarRoubo'; equipe: number | null };

export const estadoInicial: Estado = { fase: 'preparacao' };

export function reduzir(estado: Estado, acao: Acao): Estado {
  switch (acao.tipo) {
    case 'iniciarPartida': {
      if (!equipesValidas(acao.equipes)) return estado;
      const { carta, jogadas, semente } = sortearCarta({
        cartas: acao.cartas,
        jogadas: [],
        semente: acao.semente,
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
      const { carta, jogadas, semente } = sortearCarta(estado.baralho);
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

    case 'registrarRoubo': {
      if (estado.fase !== 'roubo') return estado;
      if (acao.equipe === null) return encerrarPalpites(estado, { tipo: 'semAcerto' });
      if (!equipesQuePodemRoubar(estado).includes(acao.equipe)) return estado;
      return encerrarPalpites(estado, {
        tipo: 'roubo',
        equipe: acao.equipe,
        casas: CASAS_DO_ROUBO,
      });
    }

    case 'revelar':
      if (estado.fase !== 'fimDosPalpites') return estado;
      return { ...estado, fase: 'revelacao' };

    case 'moverPeao':
      if (estado.fase !== 'revelacao') return estado;
      return { ...estado, fase: 'fimDaRodada', equipes: moverPeoes(estado) };

    case 'proximaDica':
      if (estado.fase !== 'rodada') return estado;
      if (estado.dica === TOTAL_DE_DICAS) return abrirRoubo(estado);
      return { ...estado, dica: estado.dica + 1 };

    case 'acertou': {
      if (estado.fase !== 'rodada') return estado;
      // Dica 1 vale 10 casas, dica 10 vale 1.
      const casas = TOTAL_DE_DICAS + 1 - estado.dica;
      return encerrarPalpites(estado, { tipo: 'acerto', dica: estado.dica, casas });
    }
  }
}

/**
 * As equipes que podem roubar: as que não são a da vez nem a leitora,
 * na ordem da partida a partir da leitora. Com 2 equipes, nenhuma.
 */
export function equipesQuePodemRoubar({
  equipes,
  equipeDaVez,
  equipeLeitora,
}: DadosDaRodada): number[] {
  return Array.from(
    { length: equipes.length },
    (_, i) => (equipeLeitora + 1 + i) % equipes.length,
  ).filter((i) => i !== equipeDaVez && i !== equipeLeitora);
}

/**
 * A equipe da vez não acertou: abre o roubo para as outras equipes.
 * Se nenhuma pode roubar (2 equipes), os palpites acabam sem acerto.
 * Usado ao errar a dica 10 e, depois, quando o Solo Scripturas falha.
 */
export function abrirRoubo(rodada: DadosDaRodada): Estado {
  if (equipesQuePodemRoubar(rodada).length === 0) {
    return encerrarPalpites(rodada, { tipo: 'semAcerto' });
  }
  const { equipes, equipeDaVez, equipeLeitora, baralho, carta } = rodada;
  return { fase: 'roubo', equipes, equipeDaVez, equipeLeitora, baralho, carta };
}

function encerrarPalpites(rodada: DadosDaRodada, resultado: Resultado): Estado {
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
  if (resultado.tipo === 'semAcerto') return equipes;
  const quemAnda = resultado.tipo === 'roubo' ? resultado.equipe : equipeDaVez;
  return equipes.map((equipe, i) =>
    i === quemAnda ? { ...equipe, casa: equipe.casa + resultado.casas } : equipe,
  );
}

/** A equipe da vez (dada pela posição na ordem, com volta) e a leitora, a seguinte a ela. */
function vezDa(posicao: number, quantasEquipes: number) {
  const equipeDaVez = posicao % quantasEquipes;
  return { equipeDaVez, equipeLeitora: (equipeDaVez + 1) % quantasEquipes };
}
