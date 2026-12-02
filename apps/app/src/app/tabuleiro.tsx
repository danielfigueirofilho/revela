import { casasEspeciais } from '@revela/content';
import {
  destinoDoEfeito,
  equipeVencedora,
  type Cor,
  type Efeito,
  type Equipe,
  type Estado,
} from '@revela/core';
import { Redirect, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CORES_NA_TELA } from '../partida/cores';
import { descreverEfeito } from '../partida/efeitos';
import { usePartida } from '../partida/usePartida';
import { casaDeOnde, lembrarCasas } from '../tabuleiro/casasLembradas';
import { CORES_DO_EFEITO, escurecer } from '../tabuleiro/geometria';
import { Livro, Pausa, Seta, SilhuetaDoPeao } from '../tabuleiro/icones';
import { duracaoDoMovimento } from '../tabuleiro/Peao';
import { Tabuleiro } from '../tabuleiro/Tabuleiro';
import { base, cor, espaco, fonte, juntarSombras, raio, sombra, tipo } from '../tema';

type FimDaRodada = Extract<Estado, { fase: 'fimDaRodada' }>;

const NOME_DA_COR: Record<Cor, string> = {
  azul: 'Azul',
  vermelha: 'Vermelha',
  verde: 'Verde',
  amarela: 'Amarela',
};

/** Altura do banner do topo, em pontos, sem a área segura. */
const ALTURA_DO_BANNER = 64;
/** Altura do painel do placar, em pontos, sem a área segura. */
const ALTURA_DO_PAINEL = 230;

/**
 * O tabuleiro no fim da rodada: o peão anda depois da revelação, a câmera o acompanha
 * e o painel mostra o placar. Se o peão parou numa casa especial, o painel dá lugar
 * ao cartão da casa, que aplica o efeito.
 */
export default function TelaDoTabuleiro() {
  const estado = usePartida((p) => p.estado);
  if (estado.fase !== 'fimDaRodada') return <Redirect href="/" />;
  return <FimDaRodadaNoTabuleiro estado={estado} />;
}

function FimDaRodadaNoTabuleiro({ estado }: { estado: FimDaRodada }) {
  const despachar = usePartida((p) => p.despachar);
  const margens = useSafeAreaInsets();
  const { equipes, efeitoPendente } = estado;

  // De onde cada peão sai, lido uma vez por posição dos peões (o módulo não é reativo).
  const casas = equipes.map((equipe) => equipe.casa).join(',');
  const casasIniciais = useMemo(
    () => equipes.map(casaDeOnde),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [casas],
  );
  const movimento = descobrirMovimento(equipes, casasIniciais);
  const destaque = movimento?.equipe ?? quemAndou(estado);

  // O peão está andando até o fim da animação do movimento atual.
  const chaveDoMovimento = movimento
    ? `${movimento.equipe}:${movimento.de}:${movimento.para}`
    : null;
  const [movimentoTerminado, setMovimentoTerminado] = useState<string | null>(null);
  const andando = chaveDoMovimento !== null && movimentoTerminado !== chaveDoMovimento;
  useEffect(() => {
    if (!movimento || !chaveDoMovimento) return;
    const espera = setTimeout(
      () => setMovimentoTerminado(chaveDoMovimento),
      duracaoDoMovimento(movimento.de, movimento.para) + 150,
    );
    return () => clearTimeout(espera);
  }, [chaveDoMovimento]); // eslint-disable-line react-hooks/exhaustive-deps

  function aplicarCasa() {
    // Perder a vez não move ninguém: o banner continua mostrando o movimento da rodada.
    if (efeitoPendente?.casaEspecial.efeito.tipo !== 'percaAVez') lembrarCasas(equipes);
    despachar({ tipo: 'aplicarCasa' });
  }

  function proximaRodada() {
    despachar({ tipo: 'proximaRodada' });
    router.replace('/passe');
  }

  const venceu = equipeVencedora(estado) !== null;
  const mostrarCasaEspecial = efeitoPendente !== undefined && !andando;

  return (
    <View style={styles.tela}>
      <Tabuleiro
        equipes={equipes}
        casasIniciais={casasIniciais}
        destaque={destaque}
        cobertoEmCima={margens.top + ALTURA_DO_BANNER + espaco.grande}
        cobertoEmBaixo={(mostrarCasaEspecial ? 420 : ALTURA_DO_PAINEL) + margens.bottom}
        topoDosBotoes={margens.top + espaco.pequeno}
      />
      <Banner estado={estado} movimento={movimento} topo={margens.top + espaco.pequeno} />
      {mostrarCasaEspecial ? (
        <CartaoDaCasaEspecial
          estado={estado}
          margemDeBaixo={margens.bottom}
          aoAplicar={aplicarCasa}
        />
      ) : (
        <Painel
          equipes={equipes}
          destaque={destaque}
          margemDeBaixo={margens.bottom}
          titulo={venceu ? 'Ver vitória' : 'Próxima rodada'}
          // Enquanto o peão anda (ou há uma casa especial a aplicar), a rodada não acaba.
          desabilitado={andando || efeitoPendente !== undefined}
          aoContinuar={venceu ? () => router.replace('/vitoria') : proximaRodada}
        />
      )}
    </View>
  );
}

interface Movimento {
  equipe: number;
  de: number;
  para: number;
}

/** O peão que saiu de uma casa e foi para outra desde a última vez (no máximo um por vez). */
function descobrirMovimento(
  equipes: readonly Equipe[],
  casasIniciais: readonly number[],
): Movimento | null {
  const equipe = equipes.findIndex((e, i) => e.casa !== casasIniciais[i]);
  if (equipe === -1) return null;
  return { equipe, de: casasIniciais[equipe]!, para: equipes[equipe]!.casa };
}

function quemAndou({ resultado, equipeDaVez }: FimDaRodada): number | null {
  if (resultado.tipo === 'acerto' || resultado.tipo === 'solo') return equipeDaVez;
  if (resultado.tipo === 'roubo') return resultado.equipe;
  return null;
}

function casas(quantas: number) {
  return quantas === 1 ? '1 casa' : `${quantas} casas`;
}

function Banner({
  estado,
  movimento,
  topo,
}: {
  estado: FimDaRodada;
  movimento: Movimento | null;
  topo: number;
}) {
  const { equipes, resultado } = estado;
  let titulo: string;
  let legenda: string;
  let selo: string;
  let corDoSelo: string = cor.cinza;

  if (movimento) {
    const equipe = equipes[movimento.equipe]!;
    const passos = movimento.para - movimento.de;
    titulo = `${equipe.nome} ${passos > 0 ? 'avançou' : 'voltou'}`;
    legenda = `Da casa ${movimento.de} até a casa ${movimento.para}`;
    selo = passos > 0 ? `+${passos}` : `−${-passos}`;
    corDoSelo = CORES_NA_TELA[equipe.cor];
  } else if (resultado.tipo === 'semAcerto') {
    titulo = 'Ninguém acertou';
    legenda = 'Nenhum peão anda nesta rodada';
    selo = '0';
  } else {
    const indice = resultado.tipo === 'roubo' ? resultado.equipe : estado.equipeDaVez;
    const equipe = equipes[indice]!;
    titulo = `${equipe.nome} ${resultado.tipo === 'roubo' ? 'roubou' : 'acertou'}`;
    legenda = `Está na casa ${equipe.casa}`;
    selo = `+${resultado.casas}`;
    corDoSelo = CORES_NA_TELA[equipe.cor];
  }

  return (
    <View style={[styles.banner, { top: topo }]}>
      <View style={[styles.selo, { backgroundColor: corDoSelo }]}>
        <Text style={styles.textoDoSelo}>{selo}</Text>
      </View>
      <View style={styles.textosDoBanner}>
        <Text style={styles.tituloDoBanner} numberOfLines={1}>
          {titulo}
        </Text>
        <Text style={styles.legendaDoBanner} numberOfLines={1}>
          {legenda}
        </Text>
      </View>
    </View>
  );
}

function CirculoDaEquipe({ equipe, tamanho }: { equipe: Equipe; tamanho: number }) {
  const corDaEquipe = CORES_NA_TELA[equipe.cor];
  return (
    <View
      style={[
        styles.circulo,
        {
          width: tamanho,
          height: tamanho,
          backgroundColor: corDaEquipe,
          ...base(escurecer(corDaEquipe), 2),
        },
      ]}
    >
      <SilhuetaDoPeao tamanho={tamanho * 0.55} />
    </View>
  );
}

function Painel({
  equipes,
  destaque,
  margemDeBaixo,
  titulo,
  desabilitado,
  aoContinuar,
}: {
  equipes: readonly Equipe[];
  destaque: number | null;
  margemDeBaixo: number;
  titulo: string;
  desabilitado: boolean;
  aoContinuar: () => void;
}) {
  return (
    <View style={[styles.painel, { paddingBottom: margemDeBaixo + espaco.grande }]}>
      <View style={styles.alca} />
      <View style={styles.placar}>
        {equipes.map((equipe, i) => {
          const corDaEquipe = CORES_NA_TELA[equipe.cor];
          const emDestaque = i === destaque;
          return (
            <View
              key={equipe.cor}
              accessibilityLabel={`${equipe.nome}: casa ${equipe.casa}`}
              style={[
                styles.cartaoDaEquipe,
                emDestaque && { borderColor: corDaEquipe, backgroundColor: cor.superficie },
              ]}
            >
              <CirculoDaEquipe equipe={equipe} tamanho={32} />
              <Text style={styles.casaNoPlacar}>{equipe.casa}</Text>
              <Text style={[styles.corNoPlacar, { color: corDaEquipe }]} numberOfLines={1}>
                {NOME_DA_COR[equipe.cor]}
              </Text>
            </View>
          );
        })}
      </View>
      <BotaoGrande
        titulo={titulo}
        fundo={cor.marrom}
        base={cor.marromEscuro}
        icone={<Seta tamanho={20} />}
        iconeDepois
        desabilitado={desabilitado}
        aoApertar={aoContinuar}
      />
    </View>
  );
}

function CartaoDaCasaEspecial({
  estado,
  margemDeBaixo,
  aoAplicar,
}: {
  estado: FimDaRodada;
  margemDeBaixo: number;
  aoAplicar: () => void;
}) {
  const { efeitoPendente } = estado;
  if (!efeitoPendente) return null;
  const { casaEspecial } = efeitoPendente;
  const { efeito, casa } = casaEspecial;
  const equipe = estado.equipes[efeitoPendente.equipe]!;
  const cores = CORES_DO_EFEITO[efeito.tipo];
  const lugar = casasEspeciais.find((especial) => especial.id === casaEspecial.id)?.lugar;

  return (
    <View style={[styles.painel, styles.cartao, { paddingBottom: margemDeBaixo + espaco.grande }]}>
      <View
        style={[
          styles.pecaGrande,
          { backgroundColor: cores.fundo, ...base(cores.base, 8) },
          efeito.tipo === 'percaAVez' && styles.pecaInclinada,
        ]}
      >
        <IconeDoEfeito efeito={efeito} tamanho={44} />
      </View>
      <Text style={[styles.rotuloDaCasa, { color: cores.fundo }]}>
        Casa {casa}
        {lugar ? ` · ${lugar}` : ''}
      </Text>
      <Text style={styles.tituloDaCasa}>{descreverEfeito(efeito)}</Text>
      <Text style={styles.frase}>{casaEspecial.frase}</Text>
      <View style={styles.referencia}>
        <Livro tamanho={16} />
        <Text style={styles.textoDaReferencia}>{casaEspecial.referencia}</Text>
      </View>
      <View style={styles.cartaoDaJogada}>
        <CirculoDaEquipe equipe={equipe} tamanho={36} />
        <View style={styles.nomeNaJogada}>
          <Text style={styles.nomeDaEquipe} numberOfLines={1}>
            {equipe.nome}
          </Text>
          {efeito.tipo === 'percaAVez' && (
            <Text style={styles.observacao}>Ainda pode ser a equipe leitora</Text>
          )}
        </View>
        {efeito.tipo === 'percaAVez' ? (
          <Text style={[styles.pula, { color: cores.fundo }]}>pula 1 vez</Text>
        ) : (
          <View style={styles.deCasaEmCasa}>
            <Text style={styles.palavraCasa}>casa </Text>
            <Text style={styles.casaVelha}>{casa}</Text>
            <Seta tamanho={16} cor={cores.fundo} />
            <Text style={[styles.casaNova, { color: cores.fundo }]}>
              {destinoDoEfeito(casa, efeito)}
            </Text>
          </View>
        )}
      </View>
      <BotaoGrande
        titulo={textoDoBotao(efeito)}
        fundo={cores.fundo}
        base={cores.base}
        icone={
          efeito.tipo === 'percaAVez' ? undefined : <IconeDoEfeito efeito={efeito} tamanho={20} />
        }
        aoApertar={aoAplicar}
      />
    </View>
  );
}

function IconeDoEfeito({ efeito, tamanho }: { efeito: Efeito; tamanho: number }) {
  if (efeito.tipo === 'percaAVez') return <Pausa tamanho={tamanho} />;
  return (
    <View style={efeito.tipo === 'volte' && styles.virada}>
      <Seta tamanho={tamanho} />
    </View>
  );
}

function textoDoBotao(efeito: Efeito): string {
  if (efeito.tipo === 'percaAVez') return 'Entendi';
  return `${efeito.tipo === 'ande' ? 'Andar' : 'Voltar'} ${casas(efeito.casas)}`;
}

function BotaoGrande({
  titulo,
  fundo,
  base: corDaBase,
  icone,
  iconeDepois = false,
  desabilitado = false,
  aoApertar,
}: {
  titulo: string;
  fundo: string;
  base: string;
  icone?: React.ReactNode;
  iconeDepois?: boolean;
  desabilitado?: boolean;
  aoApertar: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desabilitado }}
      disabled={desabilitado}
      onPress={aoApertar}
      style={({ pressed }) => [
        styles.botao,
        { backgroundColor: fundo, ...base(corDaBase, pressed ? 2 : 5) },
        pressed && styles.botaoApertado,
        desabilitado && styles.botaoDesabilitado,
      ]}
    >
      {!iconeDepois && icone}
      <Text style={styles.textoDoBotao}>{titulo}</Text>
      {iconeDepois && icone}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cor.mapa.areia },
  banner: {
    position: 'absolute',
    left: espaco.tela,
    right: espaco.tela + 42 + espaco.medio,
    height: ALTURA_DO_BANNER,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.medio,
    paddingHorizontal: espaco.medio,
    borderRadius: raio.pilula,
    backgroundColor: cor.superficie,
    ...juntarSombras(base(cor.bordaForte), sombra.flutuante),
  },
  selo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoDoSelo: {
    fontFamily: fonte.displayPreta,
    fontSize: 17,
    color: cor.superficie,
  },
  textosDoBanner: { flex: 1 },
  tituloDoBanner: { ...tipo.subtitulo, fontSize: 17, color: cor.texto },
  legendaDoBanner: { ...tipo.legenda, fontSize: 14, color: cor.textoSuave },
  painel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: espaco.grande,
    paddingTop: espaco.medio,
    paddingHorizontal: espaco.tela,
    borderTopLeftRadius: raio.painel,
    borderTopRightRadius: raio.painel,
    backgroundColor: cor.superficie,
    ...sombra.painel,
  },
  alca: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: cor.bordaForte,
    opacity: 0.7,
  },
  placar: { flexDirection: 'row', gap: 10 },
  cartaoDaEquipe: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: espaco.medio,
    borderWidth: 2,
    borderColor: cor.borda,
    borderRadius: raio.medio,
    backgroundColor: cor.fundo,
  },
  circulo: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  casaNoPlacar: { ...tipo.numero, fontSize: 28, lineHeight: 32, color: cor.texto },
  corNoPlacar: { ...tipo.rotulo, fontSize: 12, letterSpacing: 0.8 },
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.medio,
    minHeight: 56,
    borderRadius: raio.medio,
    paddingHorizontal: espaco.enorme,
  },
  botaoApertado: { transform: [{ translateY: 3 }] },
  botaoDesabilitado: { opacity: 0.55 },
  textoDoBotao: { ...tipo.botao, fontSize: 18, color: cor.superficie },
  cartao: {
    alignItems: 'stretch',
    paddingTop: 56,
    gap: espaco.medio,
  },
  pecaGrande: {
    position: 'absolute',
    top: -46,
    alignSelf: 'center',
    width: 88,
    height: 88,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  pecaInclinada: { transform: [{ rotate: '-10deg' }] },
  rotuloDaCasa: { ...tipo.rotulo, textAlign: 'center' },
  tituloDaCasa: { ...tipo.titulo, color: cor.texto, textAlign: 'center' },
  frase: {
    ...tipo.corpo,
    fontSize: 17,
    lineHeight: 24,
    color: cor.textoSuave,
    textAlign: 'center',
  },
  referencia: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: espaco.grande,
    borderRadius: raio.pilula,
    backgroundColor: cor.ouro,
    ...base(cor.ouroEscuro, 3),
  },
  textoDaReferencia: { fontFamily: fonte.display, fontSize: 16, color: cor.texto },
  cartaoDaJogada: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.medio,
    padding: espaco.medio,
    borderWidth: 2,
    borderColor: cor.borda,
    borderRadius: raio.medio,
    backgroundColor: cor.fundo,
  },
  nomeNaJogada: { flex: 1 },
  nomeDaEquipe: { ...tipo.nome, color: cor.texto },
  observacao: { ...tipo.legenda, color: cor.textoSuave },
  pula: { fontFamily: fonte.display, fontSize: 15 },
  deCasaEmCasa: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  palavraCasa: { fontFamily: fonte.display, fontSize: 14, color: cor.textoApagado },
  casaVelha: {
    fontFamily: fonte.displayPreta,
    fontSize: 18,
    color: cor.textoApagado,
    textDecorationLine: 'line-through',
  },
  casaNova: { fontFamily: fonte.displayPreta, fontSize: 24 },
  virada: { transform: [{ scaleX: -1 }] },
});
