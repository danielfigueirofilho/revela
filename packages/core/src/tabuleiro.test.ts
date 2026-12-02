import { describe, expect, it } from 'vitest';
import {
  equipeVencedora,
  estadoInicial,
  reduzir,
  type Acao,
  type Carta,
  type CasaEspecial,
  type Estado,
} from './index';

const carta: Carta = {
  id: 'teste',
  categoria: 'pessoa',
  resposta: 'Resposta',
  referencia: 'Gn 1',
  dicas: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10'],
};

const marVermelho: CasaEspecial = {
  id: 'mar-vermelho',
  casa: 10,
  efeito: { tipo: 'ande', casas: 3 },
  frase: 'O mar se abre.',
  referencia: 'Êx 14.21-22',
};

const bezerro: CasaEspecial = {
  id: 'bezerro-de-ouro',
  casa: 8,
  efeito: { tipo: 'volte', casas: 5 },
  frase: 'O povo adora um bezerro de ouro.',
  referencia: 'Êx 32.1-6',
};

function iniciar(casasEspeciais: CasaEspecial[], quantasEquipes = 2): Acao {
  const cores = ['azul', 'laranja', 'roxa', 'amarela'] as const;
  return {
    tipo: 'iniciarPartida',
    equipes: cores.slice(0, quantasEquipes).map((cor) => ({ cor })),
    cartas: [carta],
    semente: 1,
    casasEspeciais,
  };
}

function aplicar(...acoes: Acao[]): Estado {
  return acoes.reduce(reduzir, estadoInicial);
}

/** O fim de toda rodada: a revelação e, depois dela, o movimento do peão. */
const revelarEMover: Acao[] = [{ tipo: 'revelar' }, { tipo: 'moverPeao' }];

/** Acerta na dica que faz a equipe da vez andar exatamente `casas` casas, e o peão anda. */
function acertarAndando(casas: number): Acao[] {
  const errar = Array.from({ length: 10 - casas }, () => ({ tipo: 'proximaDica' }) as const);
  return [...errar, { tipo: 'acertou' }, ...revelarEMover];
}

/** Acerta na dica atual e, depois da revelação, o peão anda. */
function acertarEMover(estado: Estado): Estado {
  return [{ tipo: 'acertou' } as const, ...revelarEMover].reduce(reduzir, estado);
}

describe('parar numa casa especial', () => {
  it('quem para na casa especial fica com o efeito dela pendente, com frase e referência', () => {
    const estado = aplicar(iniciar([marVermelho]), ...acertarAndando(10));

    expect(estado).toMatchObject({
      fase: 'fimDaRodada',
      efeitoPendente: { equipe: 0, casaEspecial: marVermelho },
    });
    expect(estado).toHaveProperty('equipes.0.casa', 10);
  });

  it('o efeito só fica pendente depois da revelação, quando o peão anda', () => {
    const palpites = aplicar(iniciar([marVermelho]), { tipo: 'acertou' });
    const revelada = reduzir(palpites, { tipo: 'revelar' });

    for (const estado of [palpites, revelada]) {
      expect(estado).toHaveProperty('equipes.0.casa', 0);
      expect(estado).not.toHaveProperty('efeitoPendente');
      expect(reduzir(estado, { tipo: 'aplicarCasa' })).toEqual(estado);
    }
  });

  it('passar por cima de uma casa especial não aplica o efeito', () => {
    const estado = aplicar(iniciar([bezerro]), ...acertarAndando(10));

    expect(estado).toHaveProperty('equipes.0.casa', 10);
    expect(estado).not.toHaveProperty('efeitoPendente');
  });
});

describe('aplicar casa', () => {
  it('"Ande N" leva o peão N casas à frente e encerra o efeito', () => {
    const estado = aplicar(iniciar([marVermelho]), ...acertarAndando(10), {
      tipo: 'aplicarCasa',
    });

    expect(estado).toHaveProperty('equipes.0.casa', 13);
    expect(estado).not.toHaveProperty('efeitoPendente');
  });

  it('"Volte N" leva o peão N casas para trás', () => {
    const estado = aplicar(iniciar([bezerro]), ...acertarAndando(8), { tipo: 'aplicarCasa' });

    expect(estado).toHaveProperty('equipes.0.casa', 3);
  });

  it('o peão nunca vai abaixo da casa 0', () => {
    const tropeco: CasaEspecial = { ...bezerro, casa: 4, efeito: { tipo: 'volte', casas: 9 } };

    const estado = aplicar(iniciar([tropeco]), ...acertarAndando(4), { tipo: 'aplicarCasa' });

    expect(estado).toHaveProperty('equipes.0.casa', 0);
  });

  it('é ignorado quando não há efeito pendente', () => {
    const encerrada = aplicar(iniciar([marVermelho]), ...acertarAndando(9));

    expect(reduzir(encerrada, { tipo: 'aplicarCasa' })).toEqual(encerrada);
  });

  it('a próxima rodada espera o efeito pendente ser aplicado', () => {
    const pendente = aplicar(iniciar([marVermelho]), ...acertarAndando(10));

    expect(reduzir(pendente, { tipo: 'proximaRodada' })).toEqual(pendente);
  });
});

/** Uma rodada na dica 1, com os peões nas casas dadas e a primeira equipe da vez. */
function rodadaCom(casas: number[], casasEspeciais: CasaEspecial[] = []): Estado {
  const cores = ['azul', 'laranja', 'roxa', 'amarela'] as const;
  return {
    fase: 'rodada',
    equipes: casas.map((casa, i) => ({ nome: `Equipe ${i}`, cor: cores[i] ?? 'azul', casa })),
    equipeDaVez: 0,
    equipeLeitora: 1,
    baralho: { cartas: [carta], jogadas: [carta.id], semente: 1 },
    carta,
    dica: 1,
    casasEspeciais,
    rodada: 1,
  };
}

describe('casa 50 e vitória', () => {
  it('ninguém venceu enquanto nenhum peão chegou à casa 50', () => {
    const estado = acertarEMover(rodadaCom([39, 45]));

    expect(estado).toHaveProperty('equipes.0.casa', 49);
    expect(equipeVencedora(estado)).toBeNull();
  });

  it('só se vence depois da revelação, quando o peão anda', () => {
    const revelada = [{ tipo: 'acertou' } as const, { tipo: 'revelar' } as const].reduce(
      reduzir,
      rodadaCom([40, 0]),
    );

    expect(equipeVencedora(revelada)).toBeNull();
    expect(equipeVencedora(reduzir(revelada, { tipo: 'moverPeao' }))).toBe(0);
  });

  it('chegar exatamente à casa 50 vence', () => {
    const estado = acertarEMover(rodadaCom([40, 0]));

    expect(equipeVencedora(estado)).toBe(0);
  });

  it('passar da casa 50 vence, e o peão para na casa 50', () => {
    const estado = acertarEMover(rodadaCom([47, 0]));

    expect(estado).toHaveProperty('equipes.0.casa', 50);
    expect(equipeVencedora(estado)).toBe(0);
  });

  it('a equipe que rouba e chega à casa 50 vence', () => {
    const roubou = [
      ...Array.from({ length: 10 }, () => ({ tipo: 'proximaDica' }) as const),
      { tipo: 'registrarRoubo', equipe: 2 } as const,
      ...revelarEMover,
    ].reduce(reduzir, rodadaCom([30, 20, 48]));

    expect(roubou).toHaveProperty('equipes.2.casa', 50);
    expect(equipeVencedora(roubou)).toBe(2);
  });

  it('um efeito de casa que leva à casa 50 ou além vence, no meio da rodada', () => {
    const jordao: CasaEspecial = { ...marVermelho, casa: 46, efeito: { tipo: 'ande', casas: 5 } };

    const pendente = acertarEMover(rodadaCom([36, 0], [jordao]));
    expect(equipeVencedora(pendente)).toBeNull();

    const estado = reduzir(pendente, { tipo: 'aplicarCasa' });
    expect(estado).toHaveProperty('equipes.0.casa', 50);
    expect(equipeVencedora(estado)).toBe(0);
  });

  it('depois da vitória, não há próxima rodada', () => {
    const vitoria = acertarEMover(rodadaCom([45, 0]));

    expect(reduzir(vitoria, { tipo: 'proximaRodada' })).toEqual(vitoria);
  });
});

describe('perder a vez', () => {
  const mara: CasaEspecial = {
    id: 'mara',
    casa: 10,
    efeito: { tipo: 'percaAVez' },
    frase: 'As águas de Mara são amargas.',
    referencia: 'Êx 15.22-25',
  };

  const errarTodas: Acao[] = [
    ...Array.from({ length: 10 }, () => ({ tipo: 'proximaDica' }) as const),
    // Com 3 ou 4 equipes, ninguém rouba; com 2, não há roubo e a ação é ignorada.
    { tipo: 'registrarRoubo', equipe: null },
    ...revelarEMover,
  ];

  /**
   * Joga uma rodada por item: `'cai'` acerta na dica 1 e para em Mara (casa 10),
   * `'erra'` passa as 10 dicas sem acerto. Anota a equipe da vez e a leitora de cada rodada.
   */
  function jogar(quantasEquipes: number, rodadas: ('cai' | 'erra')[]) {
    let estado = aplicar(iniciar([mara], quantasEquipes));
    const vezes: [number, number][] = [];
    for (const rodada of rodadas) {
      if (estado.fase !== 'rodada') throw new Error(`fase inesperada: ${estado.fase}`);
      vezes.push([estado.equipeDaVez, estado.equipeLeitora]);
      if (rodada === 'cai') {
        estado = [...acertarAndando(10), { tipo: 'aplicarCasa' } as const].reduce(reduzir, estado);
      } else {
        estado = errarTodas.reduce(reduzir, estado);
      }
      estado = reduzir(estado, { tipo: 'proximaRodada' });
    }
    return { vezes, estado };
  }

  it('"Perca a vez" não move o peão', () => {
    const estado = aplicar(iniciar([mara]), ...acertarAndando(10), { tipo: 'aplicarCasa' });

    expect(estado).toHaveProperty('equipes.0.casa', 10);
  });

  it('com 2 equipes, a outra joga duas vezes seguidas e a que perdeu a vez segue leitora', () => {
    const { vezes } = jogar(2, ['cai', 'erra', 'erra', 'erra', 'erra']);

    expect(vezes).toEqual([
      [0, 1],
      [1, 0],
      [1, 0],
      [0, 1],
      [1, 0],
    ]);
  });

  it('com 3 equipes, a que perdeu a vez ainda é leitora antes de ser pulada', () => {
    const { vezes } = jogar(3, ['erra', 'cai', 'erra', 'erra', 'erra', 'erra']);

    expect(vezes).toEqual([
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 1], // a equipe 1 perdeu a vez, mas é a leitora da equipe 0
      [2, 0], // a equipe 1 é pulada: joga a 2, e a leitora é a seguinte a ela
      [0, 1],
    ]);
  });

  it('a rodada seguinte informa quem perdeu a vez', () => {
    const { estado } = jogar(2, ['cai', 'erra']);

    expect(estado).toMatchObject({ fase: 'rodada', equipeDaVez: 1, perderamAVez: [0] });
  });

  it('com 2 equipes que perderam a vez, as duas puladas se anulam e a vez segue a ordem', () => {
    // A 0 cai em Mara na rodada 1 e a 1, na rodada 2: na rodada 3 as duas estão marcadas.
    const { vezes } = jogar(2, ['cai', 'cai', 'erra', 'erra', 'erra']);

    expect(vezes).toEqual([
      [0, 1],
      [1, 0],
      [0, 1], // a vez da 0 é pulada, a da 1 também, e volta para a 0
      [1, 0],
      [0, 1],
    ]);
  });

  it('quem vai jogar nunca aparece entre as que perderam a vez', () => {
    const { estado } = jogar(2, ['cai', 'cai']);

    expect(estado).toMatchObject({ fase: 'rodada', equipeDaVez: 0, perderamAVez: [1] });
    // As duas cumpriram a vez perdida.
    expect(estado).not.toHaveProperty('equipes.0.perdeAVez');
    expect(estado).not.toHaveProperty('equipes.1.perdeAVez');
  });

  it('a vez perdida é cumprida uma só vez', () => {
    const { vezes } = jogar(4, ['cai', 'erra', 'erra', 'erra', 'erra', 'erra', 'erra']);

    expect(vezes.map(([daVez]) => daVez)).toEqual([0, 1, 2, 3, 1, 2, 3]);
  });
});

describe('roubo no tabuleiro', () => {
  it('a equipe que roubou e parou numa casa especial fica com o efeito pendente', () => {
    const elim: CasaEspecial = { ...marVermelho, id: 'elim', casa: 3 };
    const estado = aplicar(
      iniciar([elim], 3),
      ...Array.from({ length: 10 }, () => ({ tipo: 'proximaDica' }) as const),
      { tipo: 'registrarRoubo', equipe: 2 },
      ...revelarEMover,
    );

    expect(estado).toMatchObject({
      fase: 'fimDaRodada',
      efeitoPendente: { equipe: 2, casaEspecial: elim },
    });
    expect(reduzir(estado, { tipo: 'aplicarCasa' })).toHaveProperty('equipes.2.casa', 6);
  });
});
