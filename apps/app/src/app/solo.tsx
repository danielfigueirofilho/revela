import { casasDoSolo, equipesQuePodemRoubar, type ResultadoDoSolo } from '@revela/core';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Visto } from '../icones';
import { Botao } from '../partida/Botao';
import { Conferir } from '../partida/Conferir';
import { Desfazer } from '../partida/Desfazer';
import { Pilula } from '../partida/Etiquetas';
import { Tela } from '../partida/Tela';
import { usePartida } from '../partida/usePartida';
import { cor, espaco, fonte, raio, sombra, tipo } from '../tema';

const DURACAO_EM_SEGUNDOS = 60;

/**
 * Tela da equipe leitora durante o Solo Scripturas: a equipe da vez procura a
 * resposta numa Bíblia física enquanto o cronômetro corre. A leitora registra se
 * a equipe achou ou errou; quando o tempo acaba, só resta registrar o tempo esgotado.
 */
export default function Solo() {
  const estado = usePartida((p) => p.estado);
  const despachar = usePartida((p) => p.despachar);
  const restantes = useCronometro(
    estado.fase === 'soloScripturas' ? estado.inicio : null,
    DURACAO_EM_SEGUNDOS,
  );

  if (estado.fase === 'roubo') return <Redirect href="/roubo" />;
  if (estado.fase === 'fimDosPalpites') return <Redirect href="/revelacao" />;
  // Desfazer o invocar volta à dica.
  if (estado.fase === 'rodada') return <Redirect href="/dica" />;
  if (estado.fase !== 'soloScripturas') return <Redirect href="/" />;

  const daVez = estado.equipes[estado.equipeDaVez];
  if (!daVez) return <Redirect href="/" />;
  const esgotado = restantes === 0;
  const abreORoubo = equipesQuePodemRoubar(estado).length > 0;

  function registrar(resultado: ResultadoDoSolo) {
    despachar({ tipo: 'resultadoDoSoloScripturas', resultado });
  }

  return (
    <Tela fundo={cor.noite} estilo={styles.tela}>
      <View style={styles.topo}>
        <Desfazer noite />
        <View style={[styles.quemProcura, { backgroundColor: cor.equipe[daVez.cor] }]}>
          <View style={styles.ponto} />
          <Text style={styles.textoQuemProcura} numberOfLines={1}>
            {daVez.nome} procura
          </Text>
        </View>
        <View style={styles.equilibrio} />
      </View>

      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>Solo Scripturas</Text>
        <Text style={styles.subtitulo}>
          Abram a Bíblia e encontrem a resposta antes do tempo acabar.
        </Text>
      </View>

      <View style={styles.centro}>
        <Cronometro restantes={restantes} duracao={DURACAO_EM_SEGUNDOS} />
      </View>

      <View style={styles.aposta}>
        <View style={styles.textosDaAposta}>
          <Text style={styles.parou}>Parou na dica {estado.dica}</Text>
          <Text style={styles.risco}>
            {abreORoubo ? 'Se errar, perde a vez e abre o roubo' : 'Se errar, ninguém anda'}
          </Text>
        </View>
        <Pilula>Vale {casasDoSolo(estado.dica)}</Pilula>
      </View>

      <Conferir
        noite
        resposta={estado.carta.resposta}
        outrosNomes={estado.carta.outrosNomes}
        legenda="Para a leitora julgar a resposta"
      />

      {esgotado ? (
        <Botao
          titulo="Continuar"
          variante="ouro"
          grande
          onPress={() => registrar('tempoEsgotado')}
        />
      ) : (
        <>
          <Botao
            titulo="Achou e acertou"
            variante="acerto"
            grande
            icone={<Visto tamanho={24} />}
            onPress={() => registrar('acertou')}
          />
          <Botao titulo="Errou ou desistiu" variante="noite" onPress={() => registrar('errou')} />
        </>
      )}
    </Tela>
  );
}

const LADO = 220;
const ESPESSURA = 14;

/** O anel dourado que encolhe com o tempo, com os segundos no meio. */
function Cronometro({ restantes, duracao }: { restantes: number; duracao: number }) {
  const raioDoAnel = (LADO - ESPESSURA) / 2;
  const volta = 2 * Math.PI * raioDoAnel;
  const fracao = restantes / duracao;
  // A ponta do arco, a partir do topo, no sentido horário.
  const angulo = fracao * 2 * Math.PI - Math.PI / 2;
  const ponta = {
    x: LADO / 2 + Math.cos(angulo) * raioDoAnel,
    y: LADO / 2 + Math.sin(angulo) * raioDoAnel,
  };
  const esgotado = restantes === 0;

  return (
    <View
      style={styles.cronometro}
      accessibilityRole="timer"
      accessibilityLabel={esgotado ? 'Tempo esgotado' : `${restantes} segundos`}
    >
      <Svg width={LADO} height={LADO} style={StyleSheet.absoluteFill}>
        <Circle
          cx={LADO / 2}
          cy={LADO / 2}
          r={raioDoAnel}
          stroke={cor.noiteTrilho}
          strokeWidth={ESPESSURA}
          fill={cor.noiteMiolo}
        />
        {!esgotado && (
          <>
            <Circle
              cx={LADO / 2}
              cy={LADO / 2}
              r={raioDoAnel}
              stroke={cor.ouro}
              strokeWidth={ESPESSURA}
              strokeLinecap="round"
              strokeDasharray={`${volta} ${volta}`}
              strokeDashoffset={volta * (1 - fracao)}
              fill="none"
              transform={`rotate(-90 ${LADO / 2} ${LADO / 2})`}
            />
            <Circle cx={ponta.x} cy={ponta.y} r={4.5} fill={cor.superficie} />
          </>
        )}
      </Svg>
      {esgotado ? (
        <Text style={styles.esgotado}>Tempo{'\n'}esgotado!</Text>
      ) : (
        <>
          <Text style={styles.segundos}>{restantes}</Text>
          <Text style={styles.unidade}>Segundos</Text>
        </>
      )}
    </View>
  );
}

/**
 * Segundos que faltam, de `duracao` até 0, contados a partir de `inicio` (o instante, guardado
 * no estado, em que o Solo começou). Assim, desfazer o resultado ou continuar a partida salva
 * retoma o tempo que restava; se ele já acabou, a tela abre com o tempo esgotado.
 */
function useCronometro(inicio: number | null, duracao: number): number {
  const [agora, setAgora] = useState(() => Date.now());
  const decorridos = inicio === null ? 0 : Math.floor((agora - inicio) / 1000);
  // Um relógio que voltou para trás não dá mais tempo do que a busca tem.
  const restantes = Math.min(duracao, Math.max(0, duracao - decorridos));

  useEffect(() => {
    if (restantes === 0) return;
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, [restantes]);

  return restantes;
}

const styles = StyleSheet.create({
  tela: { gap: espaco.medio },
  topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  equilibrio: { width: 44 },
  quemProcura: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.pequeno,
    paddingVertical: 7,
    paddingHorizontal: espaco.grande,
    borderRadius: raio.pilula,
  },
  ponto: { width: 10, height: 10, borderRadius: 5, backgroundColor: cor.superficie },
  textoQuemProcura: { ...tipo.rotulo, fontSize: 14, letterSpacing: 0.6, color: cor.superficie },
  cabecalho: { alignItems: 'center', gap: espaco.pequeno },
  titulo: {
    ...tipo.tituloGrande,
    fontSize: 46,
    lineHeight: 52,
    color: cor.ouroClaro,
    textAlign: 'center',
  },
  subtitulo: { ...tipo.corpo, fontSize: 16, color: cor.noiteTexto, textAlign: 'center' },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cronometro: {
    width: LADO,
    height: LADO,
    borderRadius: LADO / 2,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombra.brilhoDourado,
  },
  segundos: { fontFamily: fonte.displayPreta, fontSize: 84, lineHeight: 88, color: cor.superficie },
  unidade: { ...tipo.rotulo, fontSize: 13, letterSpacing: 3, color: cor.noiteTextoApagado },
  esgotado: {
    fontFamily: fonte.displayPreta,
    fontSize: 28,
    lineHeight: 32,
    color: cor.vermelhoClaro,
    textAlign: 'center',
  },
  aposta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.medio,
    paddingVertical: 14,
    paddingHorizontal: espaco.grande,
    borderWidth: 1.5,
    borderColor: cor.noiteBorda,
    borderRadius: raio.medio,
    backgroundColor: cor.noiteSuperficie,
  },
  textosDaAposta: { flex: 1 },
  parou: { fontFamily: fonte.textoPreto, fontSize: 15, color: cor.noiteTexto },
  risco: { ...tipo.corpo, fontSize: 14, lineHeight: 19, color: cor.vermelhoClaro },
});
