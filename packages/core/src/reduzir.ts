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

/** As 4 cores fixas, na ordem em que aparecem na preparação (a do protótipo). */
export const CORES = ['roxa', 'azul', 'laranja', 'amarela'] as const;
export type Cor = (typeof CORES)[number];

/** O nome de cada cor, como aparece nas telas ("Roxa"). */
export const NOMES_DAS_CORES: Record<Cor, string> = {
  roxa: 'Roxa',
  azul: 'Azul',
  laranja: 'Laranja',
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
  | ({
      fase: 'rodada';
      /** Número da dica atual, de 1 a 10. */
      dica: number;
      /** Presente só quando alguma equipe foi pulada para chegar a esta rodada. */
      perderamAVez?: number[];
      anteriores?: Passo[];
    } & DadosDaRodada)
  | ({
      /**
       * A equipe da vez trocou o palpite por uma busca de 60 segundos numa Bíblia física.
       * O app conta o tempo a partir de `inicio`; o reducer só recebe o resultado
       * (`resultadoDoSoloScripturas`).
       */
      fase: 'soloScripturas';
      /** A dica em que a equipe invocou o Solo Scripturas, de 5 a 9. */
      dica: number;
      /**
       * O instante (`Date.now()`) em que a busca começou. Fica no estado para que o cronômetro
       * retome o tempo que restava ao desfazer o resultado ou continuar a partida salva.
       */
      inicio: number;
      anteriores?: Passo[];
    } & DadosDaRodada)
  | ({
      /**
       * A equipe da vez não acertou e as equipes que podem roubar dão um palpite
       * (ver `equipesQuePodemRoubar`). A equipe leitora registra quem roubou, ou ninguém.
       */
      fase: 'roubo';
      anteriores?: Passo[];
    } & DadosDaRodada)
  | ({
      /** Os palpites (e o roubo, se houve) acabaram, mas ninguém andou ainda. */
      fase: 'fimDosPalpites';
      anteriores?: Passo[];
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

/**
 * Uma fase dos palpites guardada para o `desfazer`: só o que muda de uma ação para outra.
 * O resto (`DadosDaRodada`) não muda até a revelação, então não precisa ser repetido.
 * `anteriores` é a pilha desses passos, do começo da rodada até o estado atual
 * (ausente no começo da rodada). Ela fica no estado para sobreviver à partida salva
 * e é descartada na revelação.
 */
export type Passo =
  | { fase: 'rodada'; dica: number; perderamAVez?: number[] }
  | { fase: 'soloScripturas'; dica: number; inicio: number }
  | { fase: 'roubo' };

/** O que toda fase depois da preparação guarda: as equipes, quem joga a rodada e a carta. */
export interface DadosDaRodada {
  equipes: Equipe[];
  /** Índice, em `equipes`, da equipe da vez. */
  equipeDaVez: number;
  /** Índice, em `equipes`, da equipe leitora: sempre a seguinte, na ordem, à da vez. */
  equipeLeitora: number;
  baralho: Baralho;
  carta: Carta;
  casasEspeciais: readonly CasaEspecial[];
  /** Número da rodada na partida: 1 na primeira, e cada próxima rodada soma 1. */
  rodada: number;
}

/** Só os `DadosDaRodada` de uma fase, sem o que é próprio dela (dica, resultado, pilha...). */
function dadosDaRodada({
  equipes,
  equipeDaVez,
  equipeLeitora,
  baralho,
  carta,
  casasEspeciais,
  rodada,
}: DadosDaRodada): DadosDaRodada {
  return { equipes, equipeDaVez, equipeLeitora, baralho, carta, casasEspeciais, rodada };
}

/** O que as fases depois dos palpites guardam da rodada. */
export interface RodadaEncerrada extends DadosDaRodada {
  resultado: Resultado;
}

export type Resultado =
  | { tipo: 'acerto'; dica: number; casas: number }
  /** A equipe da vez achou a resposta no Solo Scripturas, invocado na dica `dica`. */
  | { tipo: 'solo'; dica: number; casas: number }
  /** Uma equipe que podia roubar acertou primeiro. `equipe` é o índice dela em `equipes`. */
  | { tipo: 'roubo'; equipe: number; casas: number }
  /** Ninguém acertou: nem a equipe da vez, nem no roubo (ou o roubo empatou). */
  | { tipo: 'semAcerto' };

/** Quantas casas anda a equipe que vence o roubo. */
export const CASAS_DO_ROUBO = 3;

export const TOTAL_DE_DICAS = 10;

/** Quantas casas vale acertar de memória na dica: a dica 1 vale 10 casas, a dica 10 vale 1. */
export function casasDoAcerto(dica: number): number {
  return TOTAL_DE_DICAS + 1 - dica;
}

/**
 * Quantas casas vale achar a resposta no Solo Scripturas invocado na dica: uma casa a
 * menos que um acerto de memória na mesma dica (dica 5 = 5 casas, dica 9 = 1).
 */
export function casasDoSolo(dica: number): number {
  return casasDoAcerto(dica) - 1;
}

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
  /**
   * A equipe da vez troca o palpite da dica atual pela busca na Bíblia. Só da dica 5 à 9.
   * `inicio` é o instante (`Date.now()`) em que a busca começou: o app informa, o core não lê o relógio.
   */
  | { tipo: 'invocarSoloScripturas'; inicio: number }
  /** A equipe leitora registra como terminou a busca do Solo Scripturas. */
  | { tipo: 'resultadoDoSoloScripturas'; resultado: ResultadoDoSolo }
  /** Mostra a carta inteira a todas as equipes. Só depois dos palpites. */
  | { tipo: 'revelar' }
  /** Aplica o resultado da rodada ao tabuleiro. Só depois da revelação. */
  | { tipo: 'moverPeao' }
  | {
      tipo: 'proximaRodada';
      /** Histórico de aparições já com a carta da rodada que terminou. */
      historico?: Historico;
    }
  /**
   * A equipe leitora registra o roubo: o índice, em `equipes`, da primeira equipe
   * a dizer a resposta certa, ou `null` se ninguém acertou ou se houve empate.
   */
  | { tipo: 'registrarRoubo'; equipe: number | null }
  /** Aplica o efeito da casa especial em que o peão parou. Só no fim da rodada. */
  | { tipo: 'aplicarCasa' }
  /**
   * Volta a última ação dos palpites da rodada atual (próxima dica, acertou, invocar ou
   * resultado do Solo Scripturas, registrar roubo). Pode ser repetida até o começo da rodada.
   * Depois da revelação não há o que desfazer.
   */
  | { tipo: 'desfazer' };

/** Como terminou o Solo Scripturas: achou a resposta, errou, ou os 60 segundos acabaram. */
export type ResultadoDoSolo = 'acertou' | 'errou' | 'tempoEsgotado';

export const estadoInicial: Estado = { fase: 'preparacao' };

export function reduzir(estado: Estado, acao: Acao): Estado {
  if (acao.tipo === 'desfazer') return desfazer(estado);
  const novo = aplicarAcao(estado, acao);
  // Uma partida nova começa limpa: nada da partida anterior entra no que se desfaz.
  if (acao.tipo === 'iniciarPartida') return novo;
  // Toda ação que muda uma fase dos palpites empilha o passo de onde ela saiu.
  if (novo === estado || !emPalpites(estado) || !emPalpites(novo)) return novo;
  return { ...novo, anteriores: [...(estado.anteriores ?? []), passoDe(estado)] };
}

type EmPalpites = Extract<
  Estado,
  { fase: 'rodada' | 'soloScripturas' | 'roubo' | 'fimDosPalpites' }
>;

function emPalpites(estado: Estado): estado is EmPalpites {
  return (
    estado.fase === 'rodada' ||
    estado.fase === 'soloScripturas' ||
    estado.fase === 'roubo' ||
    estado.fase === 'fimDosPalpites'
  );
}

/** O que o `desfazer` precisa guardar de uma fase dos palpites para voltar a ela. */
function passoDe(estado: EmPalpites): Passo {
  switch (estado.fase) {
    case 'rodada':
      return {
        fase: 'rodada',
        dica: estado.dica,
        ...(estado.perderamAVez && { perderamAVez: estado.perderamAVez }),
      };
    case 'soloScripturas':
      return { fase: 'soloScripturas', dica: estado.dica, inicio: estado.inicio };
    case 'roubo':
      return { fase: 'roubo' };
    case 'fimDosPalpites':
      // Nenhuma ação dos palpites sai de `fimDosPalpites`: só `revelar`, que descarta a pilha.
      throw new Error('fimDosPalpites não é desfeito para si mesmo');
  }
}

function desfazer(estado: Estado): Estado {
  if (!emPalpites(estado) || !estado.anteriores?.length) return estado;
  const passo = estado.anteriores.at(-1) as Passo;
  const anteriores = estado.anteriores.slice(0, -1);
  return {
    ...dadosDaRodada(estado),
    ...passo,
    ...(anteriores.length > 0 && { anteriores }),
  };
}

function aplicarAcao(estado: Estado, acao: Exclude<Acao, { tipo: 'desfazer' }>): Estado {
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
        rodada: 1,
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
        // Quem foi pulado já cumpriu a vez perdida; a da vez também, se a busca deu a volta até ela.
        equipes: estado.equipes.map((equipe, i) => {
          if (!vez.perderamAVez?.includes(i) && i !== vez.equipeDaVez) return equipe;
          const cumprida = { ...equipe };
          delete cumprida.perdeAVez;
          return cumprida;
        }),
        ...vez,
        baralho: { ...estado.baralho, jogadas, semente },
        carta,
        dica: 1,
        casasEspeciais: estado.casasEspeciais,
        rodada: estado.rodada + 1,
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

    case 'revelar': {
      if (estado.fase !== 'fimDosPalpites') return estado;
      // Depois da revelação não dá mais para desfazer: a pilha da rodada é descartada.
      const revelada: Estado = { ...estado, fase: 'revelacao' };
      delete (revelada as { anteriores?: Passo[] }).anteriores;
      return revelada;
    }

    case 'moverPeao': {
      if (estado.fase !== 'revelacao') return estado;
      // Só quem acertou (ou roubou) anda; a casa especial em que o peão parar fica pendente.
      return encerrarRodada(estado, moverPeoes(estado), quemAnda(estado));
    }

    case 'proximaDica':
      if (estado.fase !== 'rodada') return estado;
      if (estado.dica === TOTAL_DE_DICAS) return abrirRoubo(estado);
      return { ...estado, dica: estado.dica + 1 };

    case 'acertou': {
      if (estado.fase !== 'rodada') return estado;
      // O peão só anda depois da revelação.
      const casas = casasDoAcerto(estado.dica);
      return encerrarPalpites(estado, { tipo: 'acerto', dica: estado.dica, casas });
    }

    case 'invocarSoloScripturas': {
      if (!soloScripturasDisponivel(estado)) return estado;
      return {
        fase: 'soloScripturas',
        ...dadosDaRodada(estado),
        dica: estado.dica,
        inicio: acao.inicio,
      };
    }

    case 'resultadoDoSoloScripturas': {
      if (estado.fase !== 'soloScripturas') return estado;
      // Errar ou deixar o tempo acabar perde a vez nesta rodada: o roubo abre para as outras equipes.
      if (acao.resultado !== 'acertou') return abrirRoubo(estado);
      const casas = casasDoSolo(estado.dica);
      return encerrarPalpites(estado, { tipo: 'solo', dica: estado.dica, casas });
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

/** A primeira e a última dica em que a equipe da vez pode invocar o Solo Scripturas. */
export const PRIMEIRA_DICA_DO_SOLO = 5;
export const ULTIMA_DICA_DO_SOLO = 9;

/**
 * Se a equipe da vez pode trocar o palpite pelo Solo Scripturas: só durante os palpites,
 * da dica 5 à 9. Na dica 10 ele valeria 0 casas.
 */
export function soloScripturasDisponivel(
  estado: Estado,
): estado is Extract<Estado, { fase: 'rodada' }> {
  return (
    estado.fase === 'rodada' &&
    estado.dica >= PRIMEIRA_DICA_DO_SOLO &&
    estado.dica <= ULTIMA_DICA_DO_SOLO
  );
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
  return { fase: 'roubo', ...dadosDaRodada(rodada) };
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
function encerrarPalpites(rodada: DadosDaRodada, resultado: Resultado): Estado {
  return { fase: 'fimDosPalpites', ...dadosDaRodada(rodada), resultado };
}

/** As equipes depois de aplicar o resultado da rodada: quem acertou anda as casas que ganhou. */
function moverPeoes(rodada: RodadaEncerrada): Equipe[] {
  const { equipes, resultado } = rodada;
  if (resultado.tipo === 'semAcerto') return equipes;
  const quem = quemAnda(rodada);
  return equipes.map((equipe, i) =>
    i === quem ? { ...equipe, casa: andar(equipe.casa, resultado.casas) } : equipe,
  );
}

/** Índice da equipe que anda com o resultado da rodada: a da vez, se acertou, ou a que roubou. */
export function quemAnda({ equipeDaVez, resultado }: RodadaEncerrada): number | undefined {
  if (resultado.tipo === 'acerto' || resultado.tipo === 'solo') return equipeDaVez;
  if (resultado.tipo === 'roubo') return resultado.equipe;
  return undefined;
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
    ...dadosDaRodada(rodada),
    equipes,
    resultado: rodada.resultado,
    ...(quemAndou !== undefined &&
      parouEm && { efeitoPendente: { equipe: quemAndou, casaEspecial: parouEm } }),
  };
}

/**
 * A equipe da vez (dada pela posição na ordem, com volta, pulando quem perdeu a vez) e a
 * leitora, sempre a seguinte à equipe que realmente joga, mesmo que esta tenha perdido a vez.
 *
 * Perder a vez pula a próxima jogada daquela equipe como equipe da vez. Cada equipe é pulada
 * no máximo uma vez: se todas as equipes a partir da posição perderam a vez, a busca dá a
 * volta e a primeira delas joga (as vezes perdidas se anulam). Quem joga nunca está em
 * `perderamAVez`.
 */
function vezDa(posicao: number, quantasEquipes: number, perdeuAVez: (equipe: number) => boolean) {
  const puladas: number[] = [];
  let equipeDaVez = posicao % quantasEquipes;
  while (perdeuAVez(equipeDaVez) && !puladas.includes(equipeDaVez)) {
    puladas.push(equipeDaVez);
    equipeDaVez = (equipeDaVez + 1) % quantasEquipes;
  }
  const perderamAVez = puladas.filter((equipe) => equipe !== equipeDaVez);
  return {
    equipeDaVez,
    equipeLeitora: (equipeDaVez + 1) % quantasEquipes,
    ...(perderamAVez.length > 0 && { perderamAVez }),
  };
}
