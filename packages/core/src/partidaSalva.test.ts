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
    carta,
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
      carta,
      dica: 3,
    });
  });

  it('não oferece nada quando não há partida salva', () => {
    expect(partidaParaContinuar(null)).toBeNull();
  });

  it('não oferece uma partida salva ilegível', () => {
    expect(partidaParaContinuar('{quebrado')).toBeNull();
    expect(partidaParaContinuar('"texto"')).toBeNull();
    expect(partidaParaContinuar('null')).toBeNull();
  });
});
