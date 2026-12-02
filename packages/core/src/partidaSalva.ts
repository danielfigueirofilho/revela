import type { Estado } from './reduzir';

/** Transforma o estado inteiro da partida no JSON que vai para o armazenamento local. */
export function salvarPartida(estado: Estado): string {
  return JSON.stringify(estado);
}

/**
 * A partida salva que vale oferecer para continuar, ou `null` se não houver nenhuma.
 * O estado é guardado inteiro, sem depender do formato de cada fase.
 */
export function partidaParaContinuar(salva: string | null): Estado | null {
  if (salva === null) return null;
  const estado = lerJson(salva);
  if (!temFase(estado)) return null;
  if (FASES_SEM_PARTIDA_EM_ANDAMENTO.includes(estado.fase)) return null;
  if (alguemChegou(estado)) return null;
  return estado as Estado;
}

/** Antes de começar ou depois de terminar, não há o que continuar. */
const FASES_SEM_PARTIDA_EM_ANDAMENTO: readonly string[] = ['preparacao', 'vitoria', 'fimDaPartida'];

/** A casa de chegada: quem chega a ela ou passa dela vence, e a partida acabou. */
const CASA_DE_CHEGADA = 50;

function alguemChegou(estado: object): boolean {
  const { equipes } = estado as { equipes?: unknown };
  if (!Array.isArray(equipes)) return false;
  return equipes.some(
    (equipe: { casa?: unknown }) =>
      typeof equipe?.casa === 'number' && equipe.casa >= CASA_DE_CHEGADA,
  );
}

function lerJson(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

function temFase(valor: unknown): valor is { fase: string } {
  return (
    typeof valor === 'object' &&
    valor !== null &&
    typeof (valor as { fase?: unknown }).fase === 'string'
  );
}
