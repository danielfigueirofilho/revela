import { estadoInicial, reduzir, type Acao, type Estado } from '@revela/core';
import { create } from 'zustand';

interface Partida {
  estado: Estado;
  despachar: (acao: Acao) => void;
}

/** Guarda o estado da partida e o entrega ao reducer do core a cada ação. */
export const usePartida = create<Partida>()((set) => ({
  estado: estadoInicial,
  despachar: (acao) => set(({ estado }) => ({ estado: reduzir(estado, acao) })),
}));
