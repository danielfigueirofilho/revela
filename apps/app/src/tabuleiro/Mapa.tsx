import { casasEspeciais, tabuleiro } from '@revela/content';
import { CASA_FINAL } from '@revela/core';
import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect, Text } from 'react-native-svg';
import { cor, fonte } from '../tema';
import { CORES_DO_EFEITO, direcaoDaSeta, direcaoDoCaminho } from './geometria';

/** O lado das casas comuns, em unidades do mapa. */
export const LADO_DA_CASA = 34;
const LADO_DA_LARGADA = 44;
const BASE = 4;

const { casas } = tabuleiro;
const especialNaCasa = new Map(casasEspeciais.map((especial) => [especial.casa, especial]));

const COR_DO_ROTULO = {
  agua: cor.mapa.rotuloAgua,
  verde: cor.mapa.rotuloVerde,
  terra: cor.mapa.rotuloTerra,
  branco: cor.superficie,
} as const;

/** Inclinação da peça: segue o caminho, mas só um pouco, como peças largadas na mesa. */
function inclinacao(casa: number): number {
  const direcao = direcaoDoCaminho(casas, casa);
  const resto = ((direcao % 90) + 90) % 90;
  return (resto > 45 ? resto - 90 : resto) * 0.5;
}

/**
 * O mapa estático do tabuleiro: terreno, caminho, casas, enfeites e rótulos, tudo
 * vindo do `@revela/content`. Desenhado uma vez só; quem se move são os peões.
 */
export const Mapa = memo(function Mapa() {
  return (
    <Svg
      width={tabuleiro.largura}
      height={tabuleiro.altura}
      viewBox={`0 0 ${tabuleiro.largura} ${tabuleiro.altura}`}
    >
      <Rect width={tabuleiro.largura} height={tabuleiro.altura} fill={cor.mapa.areia} />
      {tabuleiro.terreno.map((forma, i) => {
        switch (forma.tipo) {
          case 'agua':
            return (
              <Path
                key={i}
                d={forma.caminho}
                fill={cor.mapa.agua}
                stroke={cor.mapa.aguaBorda}
                strokeWidth={3}
              />
            );
          case 'verde':
            return <Path key={i} d={forma.caminho} fill={cor.mapa.verde} />;
          case 'rio':
            return (
              <Path
                key={i}
                d={forma.caminho}
                fill="none"
                stroke={cor.mapa.agua}
                strokeWidth={forma.largura}
                strokeLinecap="round"
              />
            );
          case 'passagem':
            return (
              <G key={i}>
                <Path
                  d={forma.caminho}
                  fill="none"
                  stroke={cor.superficie}
                  strokeOpacity={0.7}
                  strokeWidth={forma.largura + 6}
                  strokeLinecap="round"
                />
                <Path
                  d={forma.caminho}
                  fill="none"
                  stroke={cor.mapa.areia}
                  strokeWidth={forma.largura}
                  strokeLinecap="round"
                />
              </G>
            );
        }
      })}
      {tabuleiro.enfeites.map((enfeite, i) => (
        <G key={i} transform={`translate(${enfeite.x} ${enfeite.y})`}>
          <Enfeite tipo={enfeite.tipo} />
        </G>
      ))}
      <Path
        d={`M${casas.map(({ x, y }) => `${x},${y}`).join(' L')}`}
        fill="none"
        stroke={cor.mapa.casaBase}
        strokeWidth={5}
        strokeDasharray="0.1 10"
        strokeLinecap="round"
      />
      {casas.map((ponto, casa) => (casa === CASA_FINAL ? null : <Casa key={casa} casa={casa} />))}
      {tabuleiro.rotulos.map((rotulo, i) => {
        const linhas = rotulo.texto.split('\n');
        const altura = rotulo.tamanho * 1.05;
        const topo = rotulo.y - ((linhas.length - 1) * altura) / 2;
        const maiusculas = rotulo.texto === rotulo.texto.toUpperCase();
        return (
          <G
            key={i}
            transform={
              rotulo.rotacao ? `rotate(${rotulo.rotacao} ${rotulo.x} ${rotulo.y})` : undefined
            }
          >
            {linhas.map((linha, j) => (
              <Text
                key={j}
                x={rotulo.x}
                y={topo + j * altura + rotulo.tamanho * 0.35}
                fill={COR_DO_ROTULO[rotulo.cor]}
                fontFamily={fonte.display}
                fontSize={rotulo.tamanho}
                letterSpacing={maiusculas ? rotulo.tamanho * 0.12 : 0}
                textAnchor="middle"
              >
                {linha}
              </Text>
            ))}
          </G>
        );
      })}
    </Svg>
  );
});

function Casa({ casa }: { casa: number }) {
  const { x, y } = casas[casa]!;
  const especial = especialNaCasa.get(casa);
  const giro = inclinacao(casa);

  if (casa === 0) {
    const meio = LADO_DA_LARGADA / 2;
    return (
      <G>
        <Rect
          x={x - meio}
          y={y - meio + BASE + 1}
          width={LADO_DA_LARGADA}
          height={LADO_DA_LARGADA}
          rx={10}
          fill={cor.mapa.largadaBase}
        />
        <Rect
          x={x - meio}
          y={y - meio}
          width={LADO_DA_LARGADA}
          height={LADO_DA_LARGADA}
          rx={10}
          fill={cor.mapa.largada}
        />
        <Text
          x={x}
          y={y + 8}
          fill={cor.texto}
          fontFamily={fonte.displayPreta}
          fontSize={22}
          textAnchor="middle"
        >
          0
        </Text>
      </G>
    );
  }

  const cores = especial
    ? CORES_DO_EFEITO[especial.efeito.tipo]
    : { fundo: cor.mapa.casa, base: cor.mapa.casaBase };
  const meio = LADO_DA_CASA / 2;
  const peca = (deslocamento: number, preenchimento: string) => (
    <G transform={`translate(${x} ${y + deslocamento}) rotate(${giro})`}>
      <Rect
        x={-meio}
        y={-meio}
        width={LADO_DA_CASA}
        height={LADO_DA_CASA}
        rx={8}
        fill={preenchimento}
      />
    </G>
  );

  return (
    <G>
      {peca(BASE, cores.base)}
      {peca(0, cores.fundo)}
      {especial && <IconeDaCasa x={x} y={y} especial={especial} casa={casa} />}
      {casa % 10 === 0 && <NumeroDaCasa casa={casa} />}
    </G>
  );
}

function IconeDaCasa({
  x,
  y,
  casa,
  especial,
}: {
  x: number;
  y: number;
  casa: number;
  especial: (typeof casasEspeciais)[number];
}) {
  if (especial.efeito.tipo === 'percaAVez') {
    return (
      <G transform={`translate(${x} ${y}) rotate(-12)`}>
        <Path
          d="M-4,-8 L-5,8 M5,-8 L4,8"
          stroke={cor.superficie}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </G>
    );
  }
  const direcao = direcaoDaSeta(casas, casa, especial.efeito);
  return (
    <G transform={`translate(${x} ${y}) rotate(${direcao})`}>
      <Path
        d="M-9,0 L8,0 M1,-7 L8,0 L1,7"
        fill="none"
        stroke={cor.superficie}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
  );
}

/** O número das casas 10, 20, 30 e 40, ao lado do caminho. */
function NumeroDaCasa({ casa }: { casa: number }) {
  const { x, y } = casas[casa]!;
  const lado = ((direcaoDoCaminho(casas, casa) - 90) * Math.PI) / 180;
  return (
    <Text
      x={x + Math.cos(lado) * 30}
      y={y + Math.sin(lado) * 30 + 5}
      fill={cor.marrom}
      fontFamily={fonte.displayForte}
      fontSize={15}
      textAnchor="middle"
    >
      {casa}
    </Text>
  );
}

function Enfeite({ tipo }: { tipo: (typeof tabuleiro.enfeites)[number]['tipo'] }) {
  const m = cor.mapa;
  switch (tipo) {
    case 'piramides':
      return (
        <G>
          <Path d="M-42,24 L-10,-28 L22,24 Z" fill={m.pedra} />
          <Path d="M-10,-28 L22,24 L2,24 Z" fill={m.pedraSombra} />
          <Path d="M6,24 L28,-8 L50,24 Z" fill={m.pedra} />
          <Path d="M28,-8 L50,24 L36,24 Z" fill={m.pedraSombra} />
        </G>
      );
    case 'tendas':
      return (
        <G fill="none" stroke={m.rotuloTerra} strokeWidth={3} strokeLinejoin="round">
          <Path d="M-30,16 L-10,-16 L10,16 Z" />
          <Path d="M-10,16 L-10,4" strokeLinecap="round" />
          <Path d="M4,16 L18,-6 L32,16 Z" />
        </G>
      );
    case 'montanha':
      return (
        <G transform="scale(0.8)">
          <Circle cx={-30} cy={-30} r={18} fill={cor.mapa.brilho} opacity={0.85} />
          <Path d="M8,36 L36,-8 L64,36 Z" fill={m.montanha} />
          <Path d="M-60,36 L-6,-40 L50,36 Z" fill={m.montanha} />
          <Path d="M-6,-40 L-24,36 L-60,36 Z" fill={m.montanhaSombra} />
          <Path d="M-6,-40 L-18,-23 L-10,-26 L-4,-20 L4,-29 Z" fill={cor.superficie} />
        </G>
      );
    case 'castelo':
      return (
        <G>
          <Circle cx={0} cy={6} r={46} fill={cor.mapa.brilho} opacity={0.55} />
          <Path d="M0,-18 L0,-54" stroke={m.rotuloTerra} strokeWidth={3} strokeLinecap="round" />
          <Path d="M0,-54 L22,-47 L0,-40 Z" fill={cor.ouro} />
          <Path
            d="M-32,-20 h10 v8 h8 v-8 h10 v8 h8 v-8 h10 v8 h8 v-8 h10 V30 H-32 Z"
            fill={m.castelo}
            stroke={m.rotuloTerra}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <Path d="M-8,30 V12 a8,8 0 0 1 16,0 V30 Z" fill={m.montanhaSombra} />
        </G>
      );
    case 'palmeiras':
      return (
        <G>
          <Ellipse cx={4} cy={22} rx={30} ry={9} fill={m.agua} />
          <Path d="M-6,18 Q-8,0 -4,-16" stroke={m.montanhaSombra} strokeWidth={4} fill="none" />
          <Path d="M16,18 Q16,4 20,-6" stroke={m.montanhaSombra} strokeWidth={3.5} fill="none" />
          <G fill="none" stroke={cor.verde} strokeWidth={4.5} strokeLinecap="round">
            <Path d="M-4,-16 Q-18,-22 -28,-12" />
            <Path d="M-4,-16 Q8,-24 18,-14" />
            <Path d="M-4,-16 Q-8,-28 -18,-30" />
            <Path d="M-4,-16 Q4,-30 12,-30" />
            <Path d="M20,-6 Q10,-12 4,-4" />
            <Path d="M20,-6 Q30,-12 36,-2" />
            <Path d="M20,-6 Q22,-16 30,-18" />
          </G>
        </G>
      );
    case 'passaro':
      return (
        <Path
          d="M-18,2 Q-9,-8 0,1 Q9,-8 18,2"
          fill="none"
          stroke={m.risco}
          strokeWidth={3}
          strokeLinecap="round"
        />
      );
  }
}
