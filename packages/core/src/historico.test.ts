import { describe, expect, it } from 'vitest';
import { historicoSalvo, registrarAparicao, type Historico } from './index';

describe('registrar aparição', () => {
  it('uma carta revelada pela primeira vez passa a ter 1 aparição', () => {
    expect(registrarAparicao({}, 'pedro', 1000)).toEqual({
      pedro: { vezes: 1, ultimaVez: 1000 },
    });
  });

  it('soma uma aparição e atualiza a última vez, sem mexer nas outras cartas', () => {
    const antes: Historico = {
      pedro: { vezes: 2, ultimaVez: 500 },
      rute: { vezes: 1, ultimaVez: 700 },
    };

    expect(registrarAparicao(antes, 'pedro', 1000)).toEqual({
      pedro: { vezes: 3, ultimaVez: 1000 },
      rute: { vezes: 1, ultimaVez: 700 },
    });
    expect(antes.pedro).toEqual({ vezes: 2, ultimaVez: 500 });
  });
});

describe('histórico salvo', () => {
  it('lê de volta o histórico guardado em JSON', () => {
    const historico: Historico = { pedro: { vezes: 2, ultimaVez: 500 } };

    expect(historicoSalvo(JSON.stringify(historico))).toEqual(historico);
  });

  it('sem nada salvo, ou com JSON ilegível, todas as cartas contam como novas', () => {
    expect(historicoSalvo(null)).toEqual({});
    expect(historicoSalvo('{quebrado')).toEqual({});
    expect(historicoSalvo('[1,2]')).toEqual({});
  });

  it('ignora registros malformados e mantém os válidos', () => {
    const salvo = JSON.stringify({
      pedro: { vezes: 2, ultimaVez: 500 },
      rute: { vezes: 'muitas' },
      davi: null,
    });

    expect(historicoSalvo(salvo)).toEqual({ pedro: { vezes: 2, ultimaVez: 500 } });
  });
});
