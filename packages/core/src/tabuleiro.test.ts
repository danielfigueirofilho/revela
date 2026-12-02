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
  const cores = ['azul', 'vermelha', 'verde', 'amarela'] as const;
  return {
    tipo: 'iniciarPartida',
    equipes: cores.slice(0, quantasEquipes).map((cor) => ({ cor })),
    carta,
    casasEspeciais,
  };
}

function aplicar(...acoes: Acao[]): Estado {
  return acoes.reduce(reduzir, estadoInicial);
}

/** Acerta na dica que faz a equipe da vez andar exatamente `casas` casas. */
function acertarAndando(casas: number): Acao[] {
  const errar = Array.from({ length: 10 - casas }, () => ({ tipo: 'proximaDica' }) as const);
  return [...errar, { tipo: 'acertou' }];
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

    expect(reduzir(pendente, { tipo: 'proximaRodada', carta })).toEqual(pendente);
  });
});

/** Uma rodada na dica 1, com os peões nas casas dadas e a primeira equipe da vez. */
function rodadaCom(casas: number[], casasEspeciais: CasaEspecial[] = []): Estado {
  const cores = ['azul', 'vermelha', 'verde', 'amarela'] as const;
  return {
    fase: 'rodada',
    equipes: casas.map((casa, i) => ({ nome: `Equipe ${i}`, cor: cores[i] ?? 'azul', casa })),
    equipeDaVez: 0,
    equipeLeitora: 1,
    carta,
    dica: 1,
    casasEspeciais,
  };
}

describe('casa 50 e vitória', () => {
  it('ninguém venceu enquanto nenhum peão chegou à casa 50', () => {
    const estado = reduzir(rodadaCom([39, 45]), { tipo: 'acertou' });

    expect(estado).toHaveProperty('equipes.0.casa', 49);
    expect(equipeVencedora(estado)).toBeNull();
  });

  it('chegar exatamente à casa 50 vence', () => {
    const estado = reduzir(rodadaCom([40, 0]), { tipo: 'acertou' });

    expect(equipeVencedora(estado)).toBe(0);
  });

  it('passar da casa 50 vence, e o peão para na casa 50', () => {
    const estado = reduzir(rodadaCom([47, 0]), { tipo: 'acertou' });

    expect(estado).toHaveProperty('equipes.0.casa', 50);
    expect(equipeVencedora(estado)).toBe(0);
  });

  it('um efeito de casa que leva à casa 50 ou além vence, no meio da rodada', () => {
    const jordao: CasaEspecial = { ...marVermelho, casa: 46, efeito: { tipo: 'ande', casas: 5 } };

    const pendente = reduzir(rodadaCom([36, 0], [jordao]), { tipo: 'acertou' });
    expect(equipeVencedora(pendente)).toBeNull();

    const estado = reduzir(pendente, { tipo: 'aplicarCasa' });
    expect(estado).toHaveProperty('equipes.0.casa', 50);
    expect(equipeVencedora(estado)).toBe(0);
  });

  it('depois da vitória, não há próxima rodada', () => {
    const vitoria = reduzir(rodadaCom([45, 0]), { tipo: 'acertou' });

    expect(reduzir(vitoria, { tipo: 'proximaRodada', carta })).toEqual(vitoria);
  });
});
