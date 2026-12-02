import { StyleSheet, Text, View } from 'react-native';
import { base, cor, espaco, fonte, juntarSombras, raio, sombra, tipo } from '../tema';
import type { FimDaRodada, Movimento } from './movimento';

/** Altura do banner do topo, em pontos, sem a área segura. */
export const ALTURA_DO_BANNER = 64;

/** O banner do topo do tabuleiro: quem andou na rodada, de que casa até que casa. */
export function Banner({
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
    corDoSelo = cor.equipe[equipe.cor];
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
    corDoSelo = cor.equipe[equipe.cor];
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

const styles = StyleSheet.create({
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
});
