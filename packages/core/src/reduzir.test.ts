import { describe, expect, it } from 'vitest';
import { estadoInicial, reduzir, type Acao, type Carta, type Estado } from './index';

const carta: Carta = {
  id: 'teste',
  categoria: 'pessoa',
  resposta: 'Resposta',
  referencia: 'Gn 1',
  dicas: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10'],
};

const iniciar: Acao = {
  tipo: 'iniciarPartida',
  equipes: [{ cor: 'azul' }, { cor: 'vermelha' }],
  carta,
};

function aplicar(...acoes: Acao[]): Estado {
  return acoes.reduce(reduzir, estadoInicial);
}

function errarDicas(quantas: number): Acao[] {
  return Array.from({ length: quantas }, () => ({ tipo: 'proximaDica' }) as const);
}

describe('iniciar partida', () => {
  it('começa a rodada na dica 1, com todos os peões na casa 0', () => {
    expect(aplicar(iniciar)).toEqual({
      fase: 'rodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
        { nome: 'Equipe Vermelha', cor: 'vermelha', casa: 0 },
      ],
      equipeDaVez: 0,
      carta,
      dica: 1,
    });
  });
});

describe('preparação das equipes', () => {
  it('dá a cada equipe o nome padrão "Equipe <Cor>"', () => {
    const estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: [{ cor: 'verde' }, { cor: 'amarela' }, { cor: 'azul' }, { cor: 'vermelha' }],
      carta,
    });

    expect(estado).toHaveProperty('equipes', [
      { nome: 'Equipe Verde', cor: 'verde', casa: 0 },
      { nome: 'Equipe Amarela', cor: 'amarela', casa: 0 },
      { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
      { nome: 'Equipe Vermelha', cor: 'vermelha', casa: 0 },
    ]);
  });

  it('usa o nome editado quando a equipe o informa', () => {
    const estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: [
        { cor: 'azul', nome: 'Os Levitas' },
        { cor: 'verde', nome: '   ' },
      ],
      carta,
    });

    expect(estado).toHaveProperty('equipes', [
      { nome: 'Os Levitas', cor: 'azul', casa: 0 },
      { nome: 'Equipe Verde', cor: 'verde', casa: 0 },
    ]);
  });
});

describe('quantidade e cores das equipes', () => {
  const quatroCores = [
    { cor: 'azul' },
    { cor: 'vermelha' },
    { cor: 'verde' },
    { cor: 'amarela' },
  ] as const;

  it.each([2, 3, 4])('começa a partida com %i equipes', (quantas) => {
    const estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: quatroCores.slice(0, quantas),
      carta,
    });

    expect(estado.fase).toBe('rodada');
    expect(estado).toHaveProperty('equipes.length', quantas);
  });

  it.each([
    { quantas: 1, equipes: [{ cor: 'azul' }] },
    { quantas: 5, equipes: [...quatroCores, { cor: 'azul' }] },
  ] as const)('não começa a partida com $quantas equipe(s)', ({ equipes }) => {
    expect(aplicar({ tipo: 'iniciarPartida', equipes: [...equipes], carta })).toEqual(
      estadoInicial,
    );
  });

  it('não começa a partida se duas equipes têm a mesma cor', () => {
    const estado = aplicar({
      tipo: 'iniciarPartida',
      equipes: [{ cor: 'azul' }, { cor: 'verde' }, { cor: 'azul', nome: 'Outra' }],
      carta,
    });

    expect(estado).toEqual(estadoInicial);
  });
});

describe('acertou', () => {
  it('na dica 1, a equipe da vez anda 10 casas e a rodada termina', () => {
    expect(aplicar(iniciar, { tipo: 'acertou' })).toEqual({
      fase: 'fimDaRodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 10 },
        { nome: 'Equipe Vermelha', cor: 'vermelha', casa: 0 },
      ],
      equipeDaVez: 0,
      carta,
      resultado: { tipo: 'acerto', dica: 1, casas: 10 },
    });
  });
});

describe('próxima dica', () => {
  it('passa para a dica seguinte, sem ninguém andar', () => {
    const estado = aplicar(iniciar, ...errarDicas(1));

    expect(estado).toMatchObject({ fase: 'rodada', dica: 2 });
    expect(estado).toHaveProperty('equipes', [
      { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
      { nome: 'Equipe Vermelha', cor: 'vermelha', casa: 0 },
    ]);
  });
});

describe('fim das dicas', () => {
  it('errar a dica 10 encerra a rodada sem ninguém andar', () => {
    expect(aplicar(iniciar, ...errarDicas(10))).toEqual({
      fase: 'fimDaRodada',
      equipes: [
        { nome: 'Equipe Azul', cor: 'azul', casa: 0 },
        { nome: 'Equipe Vermelha', cor: 'vermelha', casa: 0 },
      ],
      equipeDaVez: 0,
      carta,
      resultado: { tipo: 'semAcerto' },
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
    const estado = aplicar(iniciar, ...errarDicas(dica - 1), { tipo: 'acertou' });

    expect(estado).toMatchObject({
      fase: 'fimDaRodada',
      resultado: { tipo: 'acerto', dica, casas },
    });
    expect(estado).toHaveProperty('equipes', [
      { nome: 'Equipe Azul', cor: 'azul', casa: casas },
      { nome: 'Equipe Vermelha', cor: 'vermelha', casa: 0 },
    ]);
  });
});

describe('rodada encerrada', () => {
  it('ignora novos toques depois do fim da rodada', () => {
    const encerrada = aplicar(iniciar, { tipo: 'acertou' });

    expect(reduzir(encerrada, { tipo: 'acertou' })).toEqual(encerrada);
    expect(reduzir(encerrada, { tipo: 'proximaDica' })).toEqual(encerrada);
  });
});
