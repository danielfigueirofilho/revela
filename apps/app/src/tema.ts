/**
 * O tema do app, tirado do protótipo (docs/prototipo/*.png): paleta, tipografia,
 * raios e sombras. Todas as telas devem usar estes valores em vez de cores soltas.
 *
 * As sombras do protótipo são de dois tipos: uma "base" sólida, mais escura, logo
 * abaixo de botões, cartões e casas (dá a cara de peça de tabuleiro), e uma sombra
 * difusa e leve em cartões e painéis que flutuam sobre o mapa.
 */
import type { TextStyle, ViewStyle } from 'react-native';

export const cor = {
  /** Fundo das telas claras. */
  fundo: '#f9f6ee',
  /** Cartões, painéis e o banner sobre o mapa. */
  superficie: '#fffdf9',
  /** Fundo de áreas de apoio dentro de um cartão (ex.: "Segure para conferir"). */
  superficieApagada: '#f0eee6',
  /** Bordas finas e divisores tracejados. */
  borda: '#e6dbcc',
  /** A base sólida embaixo de cartões claros e a borda tracejada de "adicionar". */
  bordaForte: '#d0c09f',

  texto: '#1e1611',
  textoSuave: '#685748',
  textoApagado: '#897966',
  /** Números de ordem e itens desabilitados. */
  textoDesabilitado: '#b5a38b',

  /** Marrom do logo e do botão principal. */
  marrom: '#734d2f',
  marromEscuro: '#51351f',
  /** Ouro da exclamação do logo, da referência e do "vale N casas". */
  ouro: '#cfa14c',
  ouroEscuro: '#95702f',
  ouroClaro: '#f0be65',
  /** Texto dourado sobre fundo claro (ex.: "Adicionar equipe"). */
  ouroTexto: '#92631f',

  /** Acerto e casa que manda andar. */
  verde: '#5b8645',
  verdeEscuro: '#3f5e2f',
  /** Erro, aviso e casa que manda voltar. */
  vermelho: '#b63831',
  vermelhoEscuro: '#822621',
  /** Casa de perder a vez. */
  cinza: '#596d79',
  cinzaEscuro: '#3e4c55',

  /** Etiqueta de categoria (ex.: "PESSOA"). */
  categoria: '#42789b',

  /** As dicas ainda não lidas na barra de progresso. */
  apagado: '#ebdfc4',

  /** Tela escura do Solo Scripturas. */
  noite: '#15171a',
  noiteSuperficie: '#1f2328',
  /** Bordas e base do botão de contorno na tela escura. */
  noiteBorda: '#3a3f46',
  /** O trilho do cronômetro, por baixo do arco dourado. */
  noiteTrilho: '#36383b',
  /** O miolo do cronômetro, um pouco mais claro que a noite. */
  noiteMiolo: '#2a2a2a',
  noiteTexto: '#c9c3b8',
  noiteTextoApagado: '#9a958c',
  /** Aviso em vermelho sobre a noite ("Se errar, perde a vez"). */
  vermelhoClaro: '#e0726b',

  /** Faixas claras dos raios atrás da equipe (passe e vitória). */
  brilho: 'rgba(255, 255, 255, 0.09)',
  /** Caixas escurecidas sobre a cor da equipe (passe, contagem do roubo). */
  veu: 'rgba(20, 24, 40, 0.16)',
  /** Números apagados da contagem do roubo. */
  veuClaro: 'rgba(255, 255, 255, 0.16)',
  textoSobreCor: 'rgba(255, 255, 255, 0.82)',

  /** Cores das equipes no protótipo, com a base escura de cada uma. */
  equipe: {
    roxa: '#643899',
    azul: '#35699c',
    laranja: '#aa4c2c',
    amarela: '#b87b2a',
  },
  equipeEscura: {
    roxa: '#4a2873',
    azul: '#264d73',
    laranja: '#74311b',
    amarela: '#7e541a',
  },
  /** Tom claro de cada equipe, para marcas sobre fundos escuros ou coloridos. */
  equipeClara: {
    roxa: '#c5a8ee',
    azul: '#9ec6ee',
    laranja: '#f2a888',
    amarela: '#f3cd86',
  },

  /** O mapa do tabuleiro. */
  mapa: {
    areia: '#efe3c7',
    /** As casas comuns do caminho, um tom acima da areia. */
    casa: '#f0e4cb',
    casaBase: '#d8c6a1',
    /** A casa 0, no Egito. */
    largada: '#cfa14c',
    largadaBase: '#a07a33',
    agua: '#8ab7d0',
    aguaBorda: '#6fa1bd',
    verde: '#afc890',
    /** Rótulos de lugares em terra verde (Canaã, Gósen). */
    rotuloVerde: '#3f5e2f',
    /** Rótulos de lugares no deserto (Egito, Cades, Sinai). */
    rotuloTerra: '#87603e',
    /** Rótulos de águas (Mar Mediterrâneo, Jordão). */
    rotuloAgua: '#406e89',
    /** Pirâmides, tendas e montanha. */
    pedra: '#d7b576',
    pedraSombra: '#c29c5b',
    montanha: '#a77c53',
    montanhaSombra: '#86603e',
    castelo: '#e4d0a6',
    /** O brilho claro atrás de Canaã e do monte Sinai. */
    brilho: '#f3deb3',
    /** A sombra do peão no chão. */
    sombraDoPeao: 'rgba(60, 40, 20, 0.22)',
    /** Pássaros e outros riscos de enfeite. */
    risco: '#d8c6a1',
  },
} as const;

/**
 * Famílias carregadas em `_layout` com `useFonts` (@expo-google-fonts).
 * Display: Outfit, pesada e arredondada, para títulos, números e botões.
 * Texto: Nunito, para frases, dicas e legendas.
 */
export const fonte = {
  display: 'Outfit_800ExtraBold',
  displayPreta: 'Outfit_900Black',
  displayForte: 'Outfit_700Bold',
  displayMedia: 'Outfit_600SemiBold',
  texto: 'Nunito_500Medium',
  textoForte: 'Nunito_700Bold',
  textoPreto: 'Nunito_800ExtraBold',
} as const;

/** Estilos de texto do protótipo (tamanhos em pontos, a metade dos PNGs 2x). */
export const tipo = {
  /** O logo "Revela!" da tela de equipes. */
  logo: { fontFamily: fonte.displayPreta, fontSize: 64, lineHeight: 68, letterSpacing: -2 },
  /** "Sansão", "Roubo!", "Equipe Azul" no passe. */
  tituloGrande: { fontFamily: fonte.displayPreta, fontSize: 40, lineHeight: 44, letterSpacing: -1 },
  /** "Volte 4 casas", "Perca a vez". */
  titulo: { fontFamily: fonte.displayPreta, fontSize: 34, lineHeight: 38, letterSpacing: -1 },
  /** "Equipes", "Equipe Roxa avançou". */
  subtitulo: { fontFamily: fonte.display, fontSize: 20, lineHeight: 24 },
  /** Nomes de equipe em cartões e linhas. */
  nome: { fontFamily: fonte.display, fontSize: 17, lineHeight: 22 },
  /** Placar e números grandes ("25", "casa 27"). */
  numero: { fontFamily: fonte.displayPreta, fontSize: 26, lineHeight: 30 },
  /** Rótulos em maiúsculas com espaçamento ("CASA 31 · CADES-BARNEIA"). */
  rotulo: {
    fontFamily: fonte.display,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  /** Texto dos botões, em maiúsculas. */
  botao: {
    fontFamily: fonte.display,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  /** A dica em destaque na tela da dica. */
  dica: { fontFamily: fonte.textoForte, fontSize: 24, lineHeight: 34 },
  /** Frases e dicas em lista. */
  corpo: { fontFamily: fonte.texto, fontSize: 16, lineHeight: 23 },
  /** Legendas ("Da casa 17 até a casa 25"). */
  legenda: { fontFamily: fonte.texto, fontSize: 13, lineHeight: 18 },
} as const satisfies Record<string, TextStyle>;

export const raio = {
  /** Casas do tabuleiro e chips pequenos. */
  pequeno: 8,
  /** Cartões de equipe, botões e caixas internas. */
  medio: 16,
  /** Cartões grandes (dica, revelação). */
  grande: 24,
  /** Topo dos painéis que sobem do pé da tela. */
  painel: 28,
  /** Chips e banners em pílula. */
  pilula: 999,
} as const;

export const espaco = {
  /** A margem lateral das telas. */
  tela: 16,
  pequeno: 8,
  medio: 12,
  grande: 16,
  enorme: 24,
} as const;

/** A base sólida embaixo de botões, cartões e casas, como uma peça com espessura. */
export function base(corDaBase: string, altura = 4): ViewStyle {
  return {
    boxShadow: `0px ${altura}px 0px ${corDaBase}`,
  };
}

/** A sombra difusa de cartões e painéis que flutuam sobre o mapa ou o fundo. */
export const sombra = {
  flutuante: {
    boxShadow: '0px 8px 24px rgba(60, 40, 20, 0.16)',
  },
  painel: {
    boxShadow: '0px -6px 24px rgba(60, 40, 20, 0.14)',
  },
  /** O halo dourado em volta do cronômetro do Solo Scripturas. */
  brilhoDourado: {
    boxShadow: '0px 0px 60px rgba(207, 161, 76, 0.16)',
  },
} as const satisfies Record<string, ViewStyle>;

/** Junta várias sombras num estilo só (ex.: a base sólida e a sombra difusa). */
export function juntarSombras(...estilos: ViewStyle[]): ViewStyle {
  return {
    boxShadow: estilos
      .map((estilo) => estilo.boxShadow)
      .filter((sombra): sombra is string => typeof sombra === 'string')
      .join(', '),
  };
}
