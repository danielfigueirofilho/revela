import { describe, expect, it } from 'vitest';
import {
  CORES,
  casasDoAcerto,
  casasDoSolo,
  equipesQuePodemRoubar,
  estadoInicial,
  reduzir,
  soloScripturasDisponivel,
  type Acao,
  type Carta,
  type CasaEspecial,
  type Categoria,
  type Estado,
  type Historico,
} from './index';

const carta: Carta = {
  id: 'teste',
  categoria: 'pessoa',
  resposta: 'Resposta',
  referencia: 'Gn 1',
  dicas: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10'],
};

const iniciar: Acao = {
  tipo: 'iniciarPartida',
  equipes: [{ cor: 'azul' }, { cor: 'laranja' }],
  cartas: [carta],
  semente: 1,
  casasEspeciais: [],
};

function criarCarta(id: string, categoria: Categoria): Carta {
  return { ...carta, id, categoria, resposta: id };
}

/** Joga `rodadas` rodadas seguidas e devolve os ids das cartas sorteadas, em ordem. */
function cartasDaPartida(cartas: Carta[], semente: number, rodadas: number): string[] {
  let estado = reduzir(estadoInicial, {
    tipo: 'iniciarPartida',
    equipes: [{ cor: 'azul' }, { cor: 'laranja' }],
    cartas,
    semente,
    casasEspeciais: [],
  });
  const ids: string[] = [];
  for (;;) {
    if (estado.fase !== 'rodada') throw new Error('a rodada não começou');
    ids.push(estado.carta.id);
    if (ids.length === rodadas) return ids;
    estado = [
      { tipo: 'acertou' } as const,
      ...revelarEMover,
      { tipo: 'proximaRodada' } as const,
    ].reduce(reduzir, estado);
  }
}

function aplicar(...acoes: Acao[]): Estado {
  return acoes.reduce(reduzir, estadoInicial);
}

/** O fim de toda rodada: a revelação e, depois dela, o movimento do peão. */
const revelarEMover: Acao[] = [{ tipo: 'revelar' }, { tipo: 'moverPeao' }];

/** A casa do peão de cada equipe, na ordem da partida. */
function casas(estado: Estado): number[] {
  if (estado.fase === 'preparacao') throw new Error('a partida não começou');
  return estado.equipes.map((equipe) => equipe.casa);
}

function emRoubo(estado: Estado): Extract<Estado, { fase: 'roubo' }> {
  if (estado.fase !== 'roubo') throw new Error(`fase inesperada: ${estado.fase}`);
  return estado;
}

/** Invoca o Solo Scripturas; o app informa o instante (Date.now()) em que a busca começou. */
const invocarSolo: Acao = { tipo: 'invocarSoloScripturas', inicio: 1_000_000 };

function errarDicas(quantas: number): Acao[] {
  return Array.from({ length: quantas }, () => ({ tipo: 'proximaDica' }) as const);
}

describe('iniciar partida', () => {
  it('começa a rodada na dica 1, com todos os peões na casa 0', () => {
    expect(aplicar(iniciar)).toMatchObject({
      fase: 'rodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
        { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
      ],
      equipeDaVez: 0,
      equipeLeitora: 1,
      carta,
      dica: 1,
      casasEspeciais: [],
    });
  });

  it.each([
    ['no meio dos palpites', [...errarDicas(5), invocarSolo]],
    ['no fim de uma rodada', [{ tipo: 'acertou' }, ...revelarEMover, { tipo: 'proximaRodada' }]],
  ] as [string, Acao[]][])(
    'começa uma partida limpa mesmo %s de outra, sem herdar nada dela',
    (_, acoes) => {
      const outra = aplicar(iniciar, ...errarDicas(2), ...acoes);

      expect(reduzir(outra, iniciar)).toEqual(aplicar(iniciar));
    },
  );
});

describe('sorteio', () => {
  const baralho: Carta[] = [
    criarCarta('pedro', 'pessoa'),
    criarCarta('rute', 'pessoa'),
    criarCarta('jerico', 'lugar'),
    criarCarta('betel', 'lugar'),
    criarCarta('mana', 'coisa'),
    criarCarta('arca', 'coisa'),
    criarCarta('pascoa', 'evento'),
    criarCarta('exodo', 'evento'),
  ];

  function primeiraCarta(semente: number): string {
    const estado = reduzir(estadoInicial, {
      tipo: 'iniciarPartida',
      equipes: [{ cor: 'azul' }, { cor: 'laranja' }],
      cartas: baralho,
      semente,
      casasEspeciais: [],
    });
    if (estado.fase !== 'rodada') throw new Error('a partida não começou');
    return estado.carta.id;
  }

  it('uma carta nunca se repete na mesma partida', () => {
    for (let semente = 1; semente <= 20; semente++) {
      const sorteadas = cartasDaPartida(baralho, semente, baralho.length);

      expect(new Set(sorteadas).size).toBe(baralho.length);
    }
  });

  it('sorteia primeiro a categoria, e depois uma carta dela', () => {
    // 1 carta de pessoa e 3 de lugar: com a categoria sorteada antes,
    // a pessoa sai primeiro em cerca de metade das partidas, e não em um quarto.
    const desigual = [
      criarCarta('pedro', 'pessoa'),
      criarCarta('jerico', 'lugar'),
      criarCarta('betel', 'lugar'),
      criarCarta('sinai', 'lugar'),
    ];
    const partidas = 400;
    let pessoaPrimeiro = 0;
    for (let semente = 1; semente <= partidas; semente++) {
      if (cartasDaPartida(desigual, semente, 1)[0] === 'pedro') pessoaPrimeiro++;
    }

    expect(pessoaPrimeiro / partidas).toBeGreaterThan(0.4);
    expect(pessoaPrimeiro / partidas).toBeLessThan(0.6);
  });

  it('só sorteia categorias que ainda têm cartas na partida', () => {
    // Depois que a única carta de lugar sai, só resta sortear pessoa.
    const desigual = [
      criarCarta('pedro', 'pessoa'),
      criarCarta('rute', 'pessoa'),
      criarCarta('jerico', 'lugar'),
    ];
    for (let semente = 1; semente <= 50; semente++) {
      const sorteadas = cartasDaPartida(desigual, semente, desigual.length);

      expect([...sorteadas].sort()).toEqual(['jerico', 'pedro', 'rute']);
    }
  });

  it('quando todas as cartas se esgotam, as já jogadas voltam ao sorteio', () => {
    const pequeno = [
      criarCarta('pedro', 'pessoa'),
      criarCarta('jerico', 'lugar'),
      criarCarta('mana', 'coisa'),
    ];
    for (let semente = 1; semente <= 20; semente++) {
      const sorteadas = cartasDaPartida(pequeno, semente, 6);

      // A segunda volta também não repete carta até esgotar de novo.
      expect([...sorteadas.slice(0, 3)].sort()).toEqual(['jerico', 'mana', 'pedro']);
      expect([...sorteadas.slice(3)].sort()).toEqual(['jerico', 'mana', 'pedro']);
    }
  });

  it('é previsível: a mesma semente sorteia a mesma carta', () => {
    expect(primeiraCarta(42)).toBe(primeiraCarta(42));
  });

  it('sorteia cartas diferentes do baralho conforme a semente', () => {
    const sorteadas = new Set(Array.from({ length: 30 }, (_, i) => primeiraCarta(i + 1)));

    expect(sorteadas.size).toBeGreaterThan(1);
    for (const id of sorteadas) expect(baralho.map((c) => c.id)).toContain(id);
  });
});

describe('preparação das equipes', () => {
  it('oferece as cores do protótipo, na ordem: roxa, azul, laranja e amarela', () => {
    expect(CORES).toEqual(['roxa', 'azul', 'laranja', 'amarela']);
  });

  it('dá a cada equipe o nome padrão "Equipe <Cor>"', () => {
    const estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: [{ cor: 'laranja' }, { cor: 'amarela' }, { cor: 'roxa' }, { cor: 'azul' }],
      cartas: [carta],
      semente: 1,
      casasEspeciais: [],
    });

    expect(estado).toHaveProperty('equipes', [
      { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
      { nome: 'Equipe Amarela', cor: 'amarela', casa: 0 },
      { nome: 'Equipe Roxa', cor: 'roxa', casa: 0 },
      { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
    ]);
  });

  it('usa o nome editado quando a equipe o informa', () => {
    const estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: [
        { cor: 'azul', nome: 'Os Levitas' },
        { cor: 'roxa', nome: '   ' },
      ],
      cartas: [carta],
      semente: 1,
      casasEspeciais: [],
    });

    expect(estado).toHaveProperty('equipes', [
      { nome: 'Os Levitas', cor: 'azul', casa: 0 },
      { nome: 'Equipe Roxa', cor: 'roxa', casa: 0 },
    ]);
  });
});

describe('quantidade e cores das equipes', () => {
  const quatroCores = [
    { cor: 'azul' },
    { cor: 'laranja' },
    { cor: 'roxa' },
    { cor: 'amarela' },
  ] as const;

  it.each([2, 3, 4])('começa a partida com %i equipes', (quantas) => {
    const estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: quatroCores.slice(0, quantas),
      cartas: [carta],
      semente: 1,
      casasEspeciais: [],
    });

    expect(estado.fase).toBe('rodada');
    expect(estado).toHaveProperty('equipes.length', quantas);
  });

  it.each([
    { quantas: 1, equipes: [{ cor: 'azul' }] },
    { quantas: 5, equipes: [...quatroCores, { cor: 'azul' }] },
  ] as const)('não começa a partida com $quantas equipe(s)', ({ equipes }) => {
    expect(
      aplicar({
        tipo: 'iniciarPartida',
        equipes: [...equipes],
        cartas: [carta],
        semente: 1,
        casasEspeciais: [],
      }),
    ).toEqual(estadoInicial);
  });

  it('não começa a partida se duas equipes têm a mesma cor', () => {
    const estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: [{ cor: 'azul' }, { cor: 'roxa' }, { cor: 'azul', nome: 'Outra' }],
      cartas: [carta],
      semente: 1,
      casasEspeciais: [],
    });

    expect(estado).toEqual(estadoInicial);
  });
});

describe('revelação', () => {
  it('acertar encerra os palpites sem mover o peão', () => {
    expect(aplicar(iniciar, { tipo: 'acertou' })).toMatchObject({
      fase: 'fimDosPalpites',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
        { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
      ],
      equipeDaVez: 0,
      equipeLeitora: 1,
      carta,
      resultado: { tipo: 'acerto', dica: 1, casas: 10 },
    });
  });

  it.each([
    { como: 'com acerto', palpites: [{ tipo: 'acertou' }] as Acao[] },
    { como: 'sem acerto', palpites: errarDicas(10) },
  ])('toda rodada, $como, chega à revelação com os peões ainda parados', ({ palpites }) => {
    const estado = aplicar(iniciar, ...palpites, { tipo: 'revelar' });

    expect(estado).toMatchObject({ fase: 'revelacao', carta });
    expect(estado).toHaveProperty('equipes', [
      { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
      { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
    ]);
  });

  it('não revela durante os palpites e ignora palpites na revelação', () => {
    const emJogo = aplicar(iniciar, ...errarDicas(2));
    const revelada = aplicar(iniciar, { tipo: 'acertou' }, { tipo: 'revelar' });

    expect(reduzir(emJogo, { tipo: 'revelar' })).toEqual(emJogo);
    for (const tipo of ['acertou', 'proximaDica', 'proximaRodada', 'revelar'] as const) {
      expect(reduzir(revelada, { tipo })).toEqual(revelada);
    }
  });
});

describe('movimento do peão', () => {
  it('só acontece depois da revelação', () => {
    const antes = aplicar(iniciar, { tipo: 'acertou' });

    expect(reduzir(antes, { tipo: 'moverPeao' })).toEqual(antes);
    expect(aplicar(iniciar, { tipo: 'acertou' }, ...revelarEMover)).toMatchObject({
      fase: 'fimDaRodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 10 },
        { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
      ],
    });
  });
});

describe('acertou', () => {
  it('na dica 1, a equipe da vez anda 10 casas e a rodada termina', () => {
    expect(aplicar(iniciar, { tipo: 'acertou' }, ...revelarEMover)).toMatchObject({
      fase: 'fimDaRodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 10 },
        { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
      ],
      equipeDaVez: 0,
      equipeLeitora: 1,
      carta,
      resultado: { tipo: 'acerto', dica: 1, casas: 10 },
      casasEspeciais: [],
    });
  });
});

describe('próxima dica', () => {
  it('passa para a dica seguinte, sem ninguém andar', () => {
    const estado = aplicar(iniciar, ...errarDicas(1));

    expect(estado).toMatchObject({ fase: 'rodada', dica: 2 });
    expect(estado).toHaveProperty('equipes', [
      { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
      { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
    ]);
  });
});

describe('fim das dicas', () => {
  it('errar a dica 10 encerra a rodada sem ninguém andar', () => {
    expect(aplicar(iniciar, ...errarDicas(10), ...revelarEMover)).toMatchObject({
      fase: 'fimDaRodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
        { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
      ],
      equipeDaVez: 0,
      equipeLeitora: 1,
      carta,
      resultado: { tipo: 'semAcerto' },
      casasEspeciais: [],
    });
  });
});

describe('pontuação', () => {
  it.each([
    { dica: 1, casas: 10 },
    { dica: 2, casas: 9 },
    { dica: 5, casas: 6 },
    { dica: 9, casas: 2 },
    { dica: 10, casas: 1 },
  ])('acertar na dica $dica faz a equipe da vez andar $casas casas', ({ dica, casas }) => {
    const estado = aplicar(iniciar, ...errarDicas(dica - 1), { tipo: 'acertou' }, ...revelarEMover);

    expect(estado).toMatchObject({
      fase: 'fimDaRodada',
      resultado: { tipo: 'acerto', dica, casas },
    });
    expect(estado).toHaveProperty('equipes', [
      { nome: 'Equipe Azul', cor: 'azul', casa: casas },
      { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
    ]);
  });
});

describe('rodada encerrada', () => {
  it('ignora novos toques depois do fim da rodada', () => {
    const encerrada = aplicar(iniciar, { tipo: 'acertou' }, ...revelarEMover);

    expect(reduzir(encerrada, { tipo: 'acertou' })).toEqual(encerrada);
    expect(reduzir(encerrada, { tipo: 'proximaDica' })).toEqual(encerrada);
  });
});

describe('alternância das rodadas', () => {
  const todas = [{ cor: 'azul' }, { cor: 'laranja' }, { cor: 'roxa' }, { cor: 'amarela' }] as const;

  /** Joga `rodadas` rodadas (todas com acerto na dica 1) e anota quem foi a da vez e a leitora. */
  function quemJogou(quantasEquipes: number, rodadas: number) {
    let estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: todas.slice(0, quantasEquipes),
      cartas: [carta],
      semente: 1,
      casasEspeciais: [],
    });
    const vezes: [number, number][] = [];
    for (let i = 0; i < rodadas; i++) {
      if (estado.fase !== 'rodada') throw new Error(`fase inesperada: ${estado.fase}`);
      vezes.push([estado.equipeDaVez, estado.equipeLeitora]);
      estado = [
        { tipo: 'acertou' } as const,
        ...revelarEMover,
        { tipo: 'proximaRodada' } as const,
      ].reduce(reduzir, estado);
    }
    return vezes;
  }

  it('com 2 equipes, as duas se revezam entre a da vez e a leitora', () => {
    expect(quemJogou(2, 4)).toEqual([
      [0, 1],
      [1, 0],
      [0, 1],
      [1, 0],
    ]);
  });

  it('com 3 equipes, a da vez avança na ordem e a leitora é sempre a seguinte', () => {
    expect(quemJogou(3, 4)).toEqual([
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 1],
    ]);
  });

  it('com 4 equipes, a da vez avança na ordem e a leitora é sempre a seguinte', () => {
    expect(quemJogou(4, 5)).toEqual([
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 1],
    ]);
  });

  it('a próxima rodada começa na dica 1 com uma nova carta, mantendo a ordem e as casas', () => {
    const outraCarta: Carta = { ...carta, id: 'outra', resposta: 'Outra' };
    const inicio = aplicar({
      tipo: 'iniciarPartida',
      equipes: todas.slice(0, 3),
      cartas: [carta, outraCarta],
      semente: 1,
      casasEspeciais: [],
    });
    if (inicio.fase !== 'rodada') throw new Error('a partida não começou');
    const naoSorteada = inicio.carta.id === carta.id ? outraCarta : carta;

    const estado = [
      ...errarDicas(2),
      { tipo: 'acertou' } as const,
      ...revelarEMover,
      { tipo: 'proximaRodada' } as const,
    ].reduce(reduzir, inicio);

    expect(estado).toMatchObject({
      fase: 'rodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 8 },
        { nome: 'Equipe Laranja', cor: 'laranja', casa: 0 },
        { nome: 'Equipe Roxa', cor: 'roxa', casa: 0 },
      ],
      equipeDaVez: 1,
      equipeLeitora: 2,
      carta: naoSorteada,
      dica: 1,
      casasEspeciais: [],
    });
  });

  it('conta as rodadas: a primeira é a rodada 1 e cada próxima rodada soma 1', () => {
    const umaRodada: Acao[] = [
      ...errarDicas(5),
      invocarSolo,
      { tipo: 'resultadoDoSoloScripturas', resultado: 'errou' },
      ...revelarEMover,
      { tipo: 'proximaRodada' },
    ];
    const primeira = aplicar(iniciar);
    const terceira = [...umaRodada, ...umaRodada].reduce(reduzir, primeira);

    expect(primeira).toMatchObject({ fase: 'rodada', rodada: 1 });
    expect(terceira).toMatchObject({ fase: 'rodada', rodada: 3 });
    // O número vale a rodada inteira, dos palpites ao tabuleiro, e o desfazer não o perde.
    let estado = terceira;
    for (const acao of [...umaRodada.slice(0, -1), { tipo: 'desfazer' } as const]) {
      estado = reduzir(estado, acao);
      expect(estado).toHaveProperty('rodada', 3);
    }
  });

  it('ignora a próxima rodada enquanto a rodada atual não terminou', () => {
    const emJogo = aplicar(iniciar, ...errarDicas(3));

    expect(reduzir(emJogo, { tipo: 'proximaRodada' })).toEqual(emJogo);
  });
});

describe('roubo', () => {
  const quatro: Acao = {
    tipo: 'iniciarPartida',
    equipes: [{ cor: 'azul' }, { cor: 'laranja' }, { cor: 'roxa' }, { cor: 'amarela' }],
    cartas: [carta],
    semente: 1,
    casasEspeciais: [],
  };

  it('com 4 equipes, errar a dica 10 abre o roubo para as duas que não são a da vez nem a leitora', () => {
    const estado = aplicar(quatro, ...errarDicas(10));

    expect(estado).toMatchObject({ fase: 'roubo', equipeDaVez: 0, equipeLeitora: 1 });
    expect(equipesQuePodemRoubar(emRoubo(estado))).toEqual([2, 3]);
  });

  it('o vencedor do roubo anda 3 casas, só depois da revelação', () => {
    const roubado = aplicar(quatro, ...errarDicas(10), { tipo: 'registrarRoubo', equipe: 3 });

    expect(roubado).toMatchObject({
      fase: 'fimDosPalpites',
      resultado: { tipo: 'roubo', equipe: 3, casas: 3 },
    });
    expect(casas(roubado)).toEqual([0, 0, 0, 0]);
    expect(casas(revelarEMover.reduce(reduzir, roubado))).toEqual([0, 0, 0, 3]);
  });

  it('com 4 equipes, em empate ou sem acerto no roubo, ninguém anda', () => {
    const estado = aplicar(
      quatro,
      ...errarDicas(10),
      { tipo: 'registrarRoubo', equipe: null },
      ...revelarEMover,
    );

    expect(estado).toMatchObject({ fase: 'fimDaRodada', resultado: { tipo: 'semAcerto' } });
    expect(casas(estado)).toEqual([0, 0, 0, 0]);
  });

  it.each([
    { quem: 'a equipe da vez', equipe: 0 },
    { quem: 'a equipe leitora', equipe: 1 },
    { quem: 'uma equipe que não existe', equipe: 4 },
  ])('ignora o roubo registrado para $quem', ({ equipe }) => {
    const roubo = aplicar(quatro, ...errarDicas(10));

    expect(reduzir(roubo, { tipo: 'registrarRoubo', equipe })).toEqual(roubo);
  });

  it('com 3 equipes, só a equipe que não é a da vez nem a leitora pode roubar', () => {
    const tres: Acao = {
      ...quatro,
      equipes: [{ cor: 'azul' }, { cor: 'laranja' }, { cor: 'roxa' }],
    };
    const roubo = aplicar(tres, ...errarDicas(10));

    expect(equipesQuePodemRoubar(emRoubo(roubo))).toEqual([2]);
    expect(
      casas(
        [{ tipo: 'registrarRoubo', equipe: 2 } as const, ...revelarEMover].reduce(reduzir, roubo),
      ),
    ).toEqual([0, 0, 3]);
    expect(
      casas(
        [{ tipo: 'registrarRoubo', equipe: null } as const, ...revelarEMover].reduce(
          reduzir,
          roubo,
        ),
      ),
    ).toEqual([0, 0, 0]);
  });

  it('com 2 equipes, o roubo é pulado e a rodada vai direto para a revelação', () => {
    const estado = aplicar(iniciar, ...errarDicas(10));

    expect(estado).toMatchObject({ fase: 'fimDosPalpites', resultado: { tipo: 'semAcerto' } });
    expect(reduzir(estado, { tipo: 'revelar' })).toMatchObject({ fase: 'revelacao' });
  });

  it('acertar nas dicas não abre o roubo', () => {
    expect(aplicar(quatro, ...errarDicas(9), { tipo: 'acertou' })).toMatchObject({
      fase: 'fimDosPalpites',
      resultado: { tipo: 'acerto', dica: 10, casas: 1 },
    });
  });

  it('durante o roubo não dá para revelar, e fora dele não dá para registrar roubo', () => {
    const roubo = aplicar(quatro, ...errarDicas(10));
    const emJogo = aplicar(quatro, ...errarDicas(3));

    for (const tipo of [
      'revelar',
      'moverPeao',
      'acertou',
      'proximaDica',
      'proximaRodada',
    ] as const) {
      expect(reduzir(roubo, { tipo })).toEqual(roubo);
    }
    expect(reduzir(emJogo, { tipo: 'registrarRoubo', equipe: 2 })).toEqual(emJogo);
  });

  it('a rodada seguinte ao roubo segue a vez normal, sem contar quem roubou', () => {
    const estado = aplicar(
      quatro,
      ...errarDicas(10),
      { tipo: 'registrarRoubo', equipe: 3 },
      ...revelarEMover,
      { tipo: 'proximaRodada' },
    );

    expect(estado).toMatchObject({ fase: 'rodada', equipeDaVez: 1, equipeLeitora: 2 });
    expect(casas(estado)).toEqual([0, 0, 0, 3]);
  });
});

describe('Solo Scripturas', () => {
  it('na dica 5, a equipe da vez troca o palpite pela busca na Bíblia', () => {
    expect(aplicar(iniciar, ...errarDicas(4), invocarSolo)).toMatchObject({
      fase: 'soloScripturas',
      equipeDaVez: 0,
      equipeLeitora: 1,
      dica: 5,
    });
  });

  it('guarda o instante em que a busca começou, para o cronômetro contar a partir dele', () => {
    const solo = aplicar(iniciar, ...errarDicas(4), {
      tipo: 'invocarSoloScripturas',
      inicio: 1_234_567,
    });

    expect(solo).toMatchObject({ fase: 'soloScripturas', inicio: 1_234_567 });
  });

  it.each([1, 4, 10])('não está disponível na dica %i', (dica) => {
    const rodada = aplicar(iniciar, ...errarDicas(dica - 1));

    expect(soloScripturasDisponivel(rodada)).toBe(false);
    expect(reduzir(rodada, invocarSolo)).toEqual(rodada);
  });

  it.each([5, 7, 9])('está disponível na dica %i', (dica) => {
    expect(soloScripturasDisponivel(aplicar(iniciar, ...errarDicas(dica - 1)))).toBe(true);
  });

  it.each([
    { dica: 5, casas: 5 },
    { dica: 6, casas: 4 },
    { dica: 9, casas: 1 },
  ])('acertar na dica $dica anda $casas casas, só depois da revelação', ({ dica, casas: anda }) => {
    const acertou = aplicar(iniciar, ...errarDicas(dica - 1), invocarSolo, {
      tipo: 'resultadoDoSoloScripturas',
      resultado: 'acertou',
    });

    expect(acertou).toMatchObject({
      fase: 'fimDosPalpites',
      resultado: { tipo: 'solo', dica, casas: anda },
    });
    expect(casas(acertou)).toEqual([0, 0]);
    expect(casas(revelarEMover.reduce(reduzir, acertou))).toEqual([anda, 0]);
  });

  describe.each(['errou', 'tempoEsgotado'] as const)('quando o Solo termina em %s', (resultado) => {
    const quatro: Acao = {
      ...iniciar,
      equipes: [{ cor: 'azul' }, { cor: 'laranja' }, { cor: 'roxa' }, { cor: 'amarela' }],
    };
    const falhar: Acao[] = [
      ...errarDicas(6),
      invocarSolo,
      { tipo: 'resultadoDoSoloScripturas', resultado },
    ];

    it('com 4 equipes, abre o roubo para as que não são a da vez nem a leitora', () => {
      const estado = aplicar(quatro, ...falhar);

      expect(estado).toMatchObject({ fase: 'roubo', equipeDaVez: 0, equipeLeitora: 1 });
      expect(equipesQuePodemRoubar(emRoubo(estado))).toEqual([2, 3]);
      expect(
        casas(aplicar(quatro, ...falhar, { tipo: 'registrarRoubo', equipe: 2 }, ...revelarEMover)),
      ).toEqual([0, 0, 3, 0]);
    });

    it('com 2 equipes, vai direto para a revelação e ninguém anda', () => {
      const estado = aplicar(iniciar, ...falhar);

      expect(estado).toMatchObject({ fase: 'fimDosPalpites', resultado: { tipo: 'semAcerto' } });
      expect(casas(revelarEMover.reduce(reduzir, estado))).toEqual([0, 0]);
    });
  });

  it('só vale uma vez por rodada: durante a busca, só o resultado do Solo conta', () => {
    const solo = aplicar(iniciar, ...errarDicas(4), invocarSolo);

    expect(soloScripturasDisponivel(solo)).toBe(false);
    for (const acao of [
      invocarSolo,
      { tipo: 'proximaDica' },
      { tipo: 'acertou' },
      { tipo: 'revelar' },
      { tipo: 'moverPeao' },
      { tipo: 'proximaRodada' },
      { tipo: 'registrarRoubo', equipe: null },
    ] as const) {
      expect(reduzir(solo, acao)).toEqual(solo);
    }
  });

  it('fora do Solo, o resultado do Solo é ignorado', () => {
    const rodada = aplicar(iniciar, ...errarDicas(4));

    expect(reduzir(rodada, { tipo: 'resultadoDoSoloScripturas', resultado: 'acertou' })).toEqual(
      rodada,
    );
  });

  it('o peão que anda pelo Solo para na casa especial e o efeito fica pendente', () => {
    const casaEspecial: CasaEspecial = {
      id: 'mara',
      casa: 5,
      efeito: { tipo: 'volte', casas: 2 },
      frase: 'Águas amargas.',
      referencia: 'Êx 15:23',
    };
    const estado = aplicar(
      { ...iniciar, casasEspeciais: [casaEspecial] },
      ...errarDicas(4),
      invocarSolo,
      { tipo: 'resultadoDoSoloScripturas', resultado: 'acertou' },
      ...revelarEMover,
    );

    expect(estado).toMatchObject({
      fase: 'fimDaRodada',
      efeitoPendente: { equipe: 0, casaEspecial },
    });
  });
});

describe('histórico de aparições', () => {
  const pessoas = [
    criarCarta('pedro', 'pessoa'),
    criarCarta('rute', 'pessoa'),
    criarCarta('davi', 'pessoa'),
  ];

  function primeiraCarta(historico: Historico, semente: number): string {
    const estado = reduzir(estadoInicial, {
      tipo: 'iniciarPartida',
      equipes: [{ cor: 'azul' }, { cor: 'laranja' }],
      cartas: pessoas,
      casasEspeciais: [],
      semente,
      historico,
    });
    if (estado.fase !== 'rodada') throw new Error('a partida não começou');
    return estado.carta.id;
  }

  it('uma carta nova, com 0 aparições, sai antes das já vistas', () => {
    const historico: Historico = {
      pedro: { vezes: 1, ultimaVez: 100 },
      rute: { vezes: 1, ultimaVez: 200 },
    };
    for (let semente = 1; semente <= 30; semente++) {
      expect(primeiraCarta(historico, semente)).toBe('davi');
    }
  });

  it('entre as cartas menos vistas, sai a de última vez mais antiga', () => {
    const historico: Historico = {
      pedro: { vezes: 2, ultimaVez: 50 },
      rute: { vezes: 1, ultimaVez: 300 },
      davi: { vezes: 1, ultimaVez: 100 },
    };
    for (let semente = 1; semente <= 30; semente++) {
      expect(primeiraCarta(historico, semente)).toBe('davi');
    }
  });

  it('se ainda empatar, sorteia entre as empatadas conforme a semente', () => {
    const historico: Historico = {
      pedro: { vezes: 3, ultimaVez: 10 },
      rute: { vezes: 1, ultimaVez: 100 },
      davi: { vezes: 1, ultimaVez: 100 },
    };
    const sorteadas = new Set(
      Array.from({ length: 30 }, (_, i) => primeiraCarta(historico, i + 1)),
    );

    expect([...sorteadas].sort()).toEqual(['davi', 'rute']);
    expect(primeiraCarta(historico, 7)).toBe(primeiraCarta(historico, 7));
  });

  it('quando todas as cartas da partida se esgotam, elas voltam começando pelas menos vistas', () => {
    // Depois das 3 rodadas, o histórico do dispositivo já conta as 3 cartas.
    const historico: Historico = {
      pedro: { vezes: 3, ultimaVez: 10 },
      rute: { vezes: 1, ultimaVez: 30 },
      davi: { vezes: 2, ultimaVez: 20 },
    };
    const umaRodada: Acao[] = [{ tipo: 'acertou' }, ...revelarEMover];
    for (let semente = 1; semente <= 30; semente++) {
      let estado = reduzir(estadoInicial, {
        tipo: 'iniciarPartida',
        equipes: [{ cor: 'azul' }, { cor: 'laranja' }],
        cartas: pessoas,
        casasEspeciais: [],
        semente,
      });
      const sorteadas: string[] = [];
      for (let rodada = 1; rodada <= 3; rodada++) {
        if (estado.fase !== 'rodada') throw new Error('a rodada não começou');
        sorteadas.push(estado.carta.id);
        estado = umaRodada.reduce(reduzir, estado);
        if (rodada < 3) estado = reduzir(estado, { tipo: 'proximaRodada' });
      }
      expect([...sorteadas].sort()).toEqual(['davi', 'pedro', 'rute']);

      const quarta = reduzir(estado, { tipo: 'proximaRodada', historico });

      if (quarta.fase !== 'rodada') throw new Error('a rodada não começou');
      expect(quarta.carta.id).toBe('rute');
    }
  });

  it('o sorteio da próxima rodada também prefere as cartas menos vistas', () => {
    const historico: Historico = { pedro: { vezes: 5, ultimaVez: 10 } };
    for (let semente = 1; semente <= 30; semente++) {
      const inicio = reduzir(estadoInicial, {
        tipo: 'iniciarPartida',
        equipes: [{ cor: 'azul' }, { cor: 'laranja' }],
        cartas: pessoas,
        casasEspeciais: [],
        semente,
        historico,
      });
      if (inicio.fase !== 'rodada') throw new Error('a partida não começou');
      // Na revelação da primeira carta, o app registra mais uma aparição dela.
      const depois: Historico = {
        ...historico,
        [inicio.carta.id]: { vezes: 1, ultimaVez: 20 },
      };

      const estado = [
        { tipo: 'acertou' } as const,
        ...revelarEMover,
        { tipo: 'proximaRodada', historico: depois } as const,
      ].reduce(reduzir, inicio);

      if (estado.fase !== 'rodada') throw new Error('a rodada não começou');
      expect(estado.carta.id).not.toBe('pedro');
    }
  });
});

describe('desfazer', () => {
  const tres: Acao = {
    ...iniciar,
    equipes: [{ cor: 'azul' }, { cor: 'laranja' }, { cor: 'roxa' }],
  };

  it('desfazer o "Errou, próxima dica" volta à dica anterior', () => {
    const naDica3 = aplicar(iniciar, ...errarDicas(2));
    const naDica4 = reduzir(naDica3, { tipo: 'proximaDica' });

    expect(reduzir(naDica4, { tipo: 'desfazer' })).toEqual(naDica3);
  });

  it('desfazer o "Acertou!" volta à dica em que a equipe estava, sem resultado', () => {
    const naDica3 = aplicar(iniciar, ...errarDicas(2));
    const acertou = reduzir(naDica3, { tipo: 'acertou' });

    expect(acertou.fase).toBe('fimDosPalpites');
    expect(reduzir(acertou, { tipo: 'desfazer' })).toEqual(naDica3);
  });

  it('desfazer o invocar do Solo Scripturas volta à mesma dica', () => {
    const naDica6 = aplicar(iniciar, ...errarDicas(5));
    const solo = reduzir(naDica6, invocarSolo);

    expect(solo.fase).toBe('soloScripturas');
    expect(reduzir(solo, { tipo: 'desfazer' })).toEqual(naDica6);
  });

  it.each(['acertou', 'errou', 'tempoEsgotado'] as const)(
    'desfazer o resultado "%s" do Solo Scripturas volta à busca na Bíblia',
    (resultado) => {
      const solo = aplicar(tres, ...errarDicas(5), invocarSolo);
      const depois = reduzir(solo, { tipo: 'resultadoDoSoloScripturas', resultado });

      expect(depois.fase).not.toBe('soloScripturas');
      // O cronômetro retoma o tempo que restava: o instante do começo volta junto.
      expect(reduzir(depois, { tipo: 'desfazer' })).toEqual(solo);
      expect(reduzir(depois, { tipo: 'desfazer' })).toHaveProperty('inicio', 1_000_000);
    },
  );

  it.each([2, null])('desfazer o roubo registrado (%s) volta ao roubo', (equipe) => {
    const roubo = aplicar(tres, ...errarDicas(10));
    const registrado = reduzir(roubo, { tipo: 'registrarRoubo', equipe });

    expect(registrado.fase).toBe('fimDosPalpites');
    expect(reduzir(registrado, { tipo: 'desfazer' })).toEqual(roubo);
  });

  it('desfazer o erro na dica 10 fecha o roubo e volta à dica 10', () => {
    const naDica10 = aplicar(tres, ...errarDicas(9));
    const roubo = reduzir(naDica10, { tipo: 'proximaDica' });

    expect(roubo.fase).toBe('roubo');
    expect(reduzir(roubo, { tipo: 'desfazer' })).toEqual(naDica10);
  });

  it('desfaz uma ação de cada vez, várias vezes seguidas, até o começo da rodada', () => {
    const inicio = aplicar(tres);
    const acoes: Acao[] = [
      ...errarDicas(5),
      invocarSolo,
      { tipo: 'resultadoDoSoloScripturas', resultado: 'errou' },
      { tipo: 'registrarRoubo', equipe: 2 },
    ];
    const caminho = acoes.reduce<Estado[]>(
      (estados, acao) => [...estados, reduzir(estados.at(-1)!, acao)],
      [inicio],
    );

    let estado = caminho.at(-1)!;
    for (const anterior of caminho.slice(0, -1).reverse()) {
      estado = reduzir(estado, { tipo: 'desfazer' });
      expect(estado).toEqual(anterior);
    }
    expect(estado).toEqual(inicio);
  });

  it('no começo da rodada não há o que desfazer', () => {
    const inicio = aplicar(iniciar);

    expect(reduzir(inicio, { tipo: 'desfazer' })).toEqual(inicio);
  });

  it('uma ação ignorada não entra no que se desfaz', () => {
    const naDica3 = aplicar(iniciar, ...errarDicas(2));
    const ignorada = reduzir(naDica3, invocarSolo);

    expect(reduzir(ignorada, { tipo: 'desfazer' })).toEqual(aplicar(iniciar, ...errarDicas(1)));
  });

  it('depois da revelação não dá mais para desfazer', () => {
    const revelada = aplicar(iniciar, ...errarDicas(3), { tipo: 'acertou' }, { tipo: 'revelar' });

    expect(revelada.fase).toBe('revelacao');
    expect(revelada).not.toHaveProperty('anteriores');
    expect(reduzir(revelada, { tipo: 'desfazer' })).toEqual(revelada);
    const movida = reduzir(revelada, { tipo: 'moverPeao' });
    expect(reduzir(movida, { tipo: 'desfazer' })).toEqual(movida);
  });

  it('a rodada seguinte começa sem nada para desfazer', () => {
    const seguinte = aplicar(iniciar, ...errarDicas(3), { tipo: 'acertou' }, ...revelarEMover, {
      tipo: 'proximaRodada',
    });

    expect(seguinte.fase).toBe('rodada');
    expect(reduzir(seguinte, { tipo: 'desfazer' })).toEqual(seguinte);
  });
});

describe('quanto vale cada dica', () => {
  it('um acerto de memória na dica 3 vale 8 casas, e na dica 10 vale 1', () => {
    expect(casasDoAcerto(3)).toBe(8);
    expect(casasDoAcerto(10)).toBe(1);
  });

  it('o Solo Scripturas na dica 6 vale 4 casas', () => {
    expect(casasDoSolo(6)).toBe(4);
  });
});
