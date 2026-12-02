import { describe, expect, it } from 'vitest';
import { partidaParaContinuar, salvarPartida } from './partidaSalva';
import { estadoInicial, reduzir, type Carta, type Estado } from './reduzir';

const carta: Carta = {
  id: 'moises',
  categoria: 'pessoa',
  resposta: 'Moisés',
  referencia: 'Êxodo 2:10',
  dicas: Array.from({ length: 10 }, (_, i) => `dica ${i + 1}`),
};

function partidaNaDica3(): Estado {
  let estado = reduzir(estadoInicial, {
    tipo: 'iniciarPartida',
    equipes: [{ cor: 'azul' }, { cor: 'vermelha', nome: 'Leões' }],
    cartas: [carta],
    semente: 1,
    casasEspeciais: [],
  });
  estado = reduzir(estado, { tipo: 'proximaDica' });
  return reduzir(estado, { tipo: 'proximaDica' });
}

describe('partida salva', () => {
  it('retoma exatamente de onde parou, no meio da rodada', () => {
    const estado = partidaNaDica3();

    expect(partidaParaContinuar(salvarPartida(estado))).toEqual({
      fase: 'rodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
        { nome: 'Leões', cor: 'vermelha', casa: 0 },
      ],
      equipeDaVez: 0,
      equipeLeitora: 1,
      baralho: estado.fase === 'rodada' ? estado.baralho : undefined,
      carta,
      dica: 3,
      casasEspeciais: [],
    });
  });

  it('não oferece nada quando não há partida salva', () => {
    expect(partidaParaContinuar(null)).toBeNull();
  });

  it('não oferece uma partida que nem começou', () => {
    expect(partidaParaContinuar(salvarPartida(estadoInicial))).toBeNull();
  });

  it('não oferece uma partida terminada, em que uma equipe chegou à casa 50', () => {
    const estado = [
      { tipo: 'acertou' } as const,
      { tipo: 'revelar' } as const,
      { tipo: 'moverPeao' } as const,
    ].reduce(reduzir, partidaNaDica3());
    if (estado.fase !== 'fimDaRodada') throw new Error('a rodada deveria ter terminado');
    const chegou = {
      ...estado,
      equipes: [{ ...estado.equipes[0]!, casa: 52 }, estado.equipes[1]!],
    };

    expect(partidaParaContinuar(salvarPartida(chegou))).toBeNull();
  });

  it('não oferece uma partida que já está na fase de vitória', () => {
    expect(partidaParaContinuar(JSON.stringify({ fase: 'vitoria', equipes: [] }))).toBeNull();
  });

  it('não oferece uma partida salva ilegível', () => {
    expect(partidaParaContinuar('{quebrado')).toBeNull();
    expect(partidaParaContinuar('"texto"')).toBeNull();
    expect(partidaParaContinuar('null')).toBeNull();
  });
});
