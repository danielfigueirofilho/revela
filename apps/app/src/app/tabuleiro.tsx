import { equipeVencedora, quemAnda } from '@revela/core';
import { Redirect, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePartida } from '../partida/usePartida';
import { ALTURA_DO_BANNER, Banner } from '../tabuleiro/Banner';
import { ALTURA_DO_CARTAO, CartaoDaCasaEspecial } from '../tabuleiro/CartaoDaCasaEspecial';
import { casaDeOnde, lembrarCasas } from '../tabuleiro/casasLembradas';
import { descobrirMovimento, type FimDaRodada } from '../tabuleiro/movimento';
import { ALTURA_DO_PAINEL, Painel } from '../tabuleiro/Painel';
import { duracaoDoMovimento } from '../tabuleiro/Peao';
import { Tabuleiro } from '../tabuleiro/Tabuleiro';
import { cor, espaco } from '../tema';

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
  const destaque = movimento?.equipe ?? quemAnda(estado) ?? null;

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
        cobertoEmBaixo={
          (mostrarCasaEspecial ? ALTURA_DO_CARTAO : ALTURA_DO_PAINEL) + margens.bottom
        }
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

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cor.mapa.areia },
});
