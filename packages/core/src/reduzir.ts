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
  /** A equipe parou numa casa "Perca a vez" e vai ser pulada na próxima vez que lhe caberia jogar. */
  perdeAVez?: boolean;
}

/** Uma equipe como o organizador a prepara: a cor e, se quiser, um nome editado. */
export interface EquipePreparada {
  cor: Cor;
  nome?: string;
}

/** O que acontece com o peão que para numa casa especial. */
export type Efeito =
  { tipo: 'ande'; casas: number } | { tipo: 'volte'; casas: number } | { tipo: 'percaAVez' };

/** Uma casa ligada a um evento da jornada do Êxodo. */
export interface CasaEspecial {
  id: string;
  casa: number;
  efeito: Efeito;
  /** Frase curta sobre o evento, com palavras próprias (ADR 0001). */
  frase: string;
  referencia: string;
}

/** O efeito da casa especial em que um peão parou, esperando ser aplicado. */
export interface EfeitoPendente {
  /** Índice, em `equipes`, da equipe que parou na casa. */
  equipe: number;
  casaEspecial: CasaEspecial;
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
      casasEspeciais: readonly CasaEspecial[];
      /** Presente só quando alguma equipe foi pulada para chegar a esta rodada. */
      perderamAVez?: number[];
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
      /** Presente só quando o peão que andou parou numa casa especial. */
      efeitoPendente?: EfeitoPendente;
    } & RodadaEncerrada);

/** O que as fases depois dos palpites guardam da rodada. */
export interface RodadaEncerrada {
  equipes: Equipe[];
  equipeDaVez: number;
  equipeLeitora: number;
  baralho: Baralho;
  carta: Carta;
  resultado: Resultado;
  casasEspeciais: readonly CasaEspecial[];
}

export type Resultado = { tipo: 'acerto'; dica: number; casas: number } | { tipo: 'semAcerto' };

export const TOTAL_DE_DICAS = 10;

/** Canaã: a última casa do tabuleiro. Chegar ou passar dela vence a partida. */
export const CASA_FINAL = 50;

export type Acao =
  | {
      tipo: 'iniciarPartida';
      equipes: EquipePreparada[];
      /** Todas as cartas que podem sair na partida. */
      cartas: readonly Carta[];
      /** Semente do sorteio: a mesma semente repete a mesma sequência de cartas. */
      semente: number;
      casasEspeciais: readonly CasaEspecial[];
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
    }
  /** Aplica o efeito da casa especial em que o peão parou. Só no fim da rodada. */
  | { tipo: 'aplicarCasa' };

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
        ...vezDa(0, acao.equipes.length, () => false),
        baralho: { cartas: acao.cartas, jogadas, semente },
        carta,
        dica: 1,
        casasEspeciais: acao.casasEspeciais,
      };
    }

    case 'proximaRodada': {
      if (estado.fase !== 'fimDaRodada' || estado.efeitoPendente) return estado;
      if (equipeVencedora(estado) !== null) return estado;
      const { carta, jogadas, semente } = sortearCarta({
        ...estado.baralho,
        historico: acao.historico,
      });
      // A ordem das equipes não muda: a vez passa para a seguinte que não perdeu a vez.
      const perdeu = (i: number) => estado.equipes[i]?.perdeAVez === true;
      const vez = vezDa(estado.equipeDaVez + 1, estado.equipes.length, perdeu);
      return {
        fase: 'rodada',
        // Quem foi pulado já cumpriu a vez perdida.
        equipes: estado.equipes.map((equipe, i) => {
          if (!vez.perderamAVez?.includes(i)) return equipe;
          const cumprida = { ...equipe };
          delete cumprida.perdeAVez;
          return cumprida;
        }),
        ...vez,
        baralho: { ...estado.baralho, jogadas, semente },
        carta,
        dica: 1,
        casasEspeciais: estado.casasEspeciais,
      };
    }

    case 'revelar':
      if (estado.fase !== 'fimDosPalpites') return estado;
      return { ...estado, fase: 'revelacao' };

    case 'moverPeao': {
      if (estado.fase !== 'revelacao') return estado;
      // Só quem acertou anda; a casa especial em que o peão parar fica pendente.
      const quemAndou = estado.resultado.tipo === 'acerto' ? estado.equipeDaVez : undefined;
      return encerrarRodada(estado, moverPeoes(estado), quemAndou);
    }

    case 'proximaDica':
      if (estado.fase !== 'rodada') return estado;
      if (estado.dica === TOTAL_DE_DICAS) {
        // Sem acerto nas 10 dicas. O roubo ainda não existe: ninguém anda.
        return encerrarPalpites(estado, { tipo: 'semAcerto' });
      }
      return { ...estado, dica: estado.dica + 1 };

    case 'acertou': {
      if (estado.fase !== 'rodada') return estado;
      // Dica 1 vale 10 casas, dica 10 vale 1. O peão só anda depois da revelação.
      const casas = TOTAL_DE_DICAS + 1 - estado.dica;
      return encerrarPalpites(estado, { tipo: 'acerto', dica: estado.dica, casas });
    }

    case 'aplicarCasa': {
      if (estado.fase !== 'fimDaRodada' || !estado.efeitoPendente) return estado;
      const { equipe: quem, casaEspecial } = estado.efeitoPendente;
      const aplicado = {
        ...estado,
        equipes: estado.equipes.map((equipe, i) =>
          i === quem
            ? {
                ...equipe,
                casa: destinoDoEfeito(casaEspecial.casa, casaEspecial.efeito),
                ...(casaEspecial.efeito.tipo === 'percaAVez' && { perdeAVez: true }),
              }
            : equipe,
        ),
      };
      delete aplicado.efeitoPendente;
      return aplicado;
    }
  }
}

/** A casa a que um efeito leva o peão que parou em `casa`, entre a casa 0 e a casa 50. */
export function destinoDoEfeito(casa: number, efeito: Efeito): number {
  switch (efeito.tipo) {
    case 'ande':
      return andar(casa, efeito.casas);
    case 'volte':
      return andar(casa, -efeito.casas);
    case 'percaAVez':
      return casa;
  }
}

/** Índice da equipe que chegou à casa 50, ou `null` se a partida continua. */
export function equipeVencedora(estado: Estado): number | null {
  if (estado.fase === 'preparacao') return null;
  const vencedora = estado.equipes.findIndex((equipe) => equipe.casa >= CASA_FINAL);
  return vencedora === -1 ? null : vencedora;
}

/** O peão anda (ou volta, se `casas` for negativo) sem sair do tabuleiro. */
function andar(casa: number, casas: number): number {
  return Math.min(CASA_FINAL, Math.max(0, casa + casas));
}

/** Os palpites acabaram: a rodada vai para a revelação, sem nenhum peão andar ainda. */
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
    casasEspeciais: rodada.casasEspeciais,
  };
}

/** As equipes depois de aplicar o resultado da rodada: quem acertou anda as casas que ganhou. */
function moverPeoes({ equipes, equipeDaVez, resultado }: RodadaEncerrada): Equipe[] {
  if (resultado.tipo !== 'acerto') return equipes;
  return equipes.map((equipe, i) =>
    i === equipeDaVez ? { ...equipe, casa: andar(equipe.casa, resultado.casas) } : equipe,
  );
}

/**
 * O fim da rodada, com os peões já movidos. Se a equipe `quemAndou` parou numa casa especial,
 * o efeito dela fica pendente até `aplicarCasa`.
 */
function encerrarRodada(rodada: RodadaEncerrada, equipes: Equipe[], quemAndou?: number): Estado {
  const parouEm =
    quemAndou === undefined
      ? undefined
      : rodada.casasEspeciais.find((especial) => especial.casa === equipes[quemAndou]?.casa);
  return {
    fase: 'fimDaRodada',
    equipes,
    equipeDaVez: rodada.equipeDaVez,
    equipeLeitora: rodada.equipeLeitora,
    baralho: rodada.baralho,
    carta: rodada.carta,
    resultado: rodada.resultado,
    casasEspeciais: rodada.casasEspeciais,
    ...(quemAndou !== undefined &&
      parouEm && { efeitoPendente: { equipe: quemAndou, casaEspecial: parouEm } }),
  };
}

/**
 * A equipe da vez (dada pela posição na ordem, com volta, pulando quem perdeu a vez) e a
 * leitora, sempre a seguinte à equipe que realmente joga, mesmo que esta tenha perdido a vez.
 */
function vezDa(posicao: number, quantasEquipes: number, perdeuAVez: (equipe: number) => boolean) {
  const perderamAVez: number[] = [];
  let equipeDaVez = posicao % quantasEquipes;
  // Cada equipe é pulada no máximo uma vez, então a busca sempre termina.
  while (perdeuAVez(equipeDaVez) && !perderamAVez.includes(equipeDaVez)) {
    perderamAVez.push(equipeDaVez);
    equipeDaVez = (equipeDaVez + 1) % quantasEquipes;
  }
  return {
    equipeDaVez,
    equipeLeitora: (equipeDaVez + 1) % quantasEquipes,
    ...(perderamAVez.length > 0 && { perderamAVez }),
  };
}
