import { CASA_FINAL, type Estado } from './reduzir';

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
  // Antes de começar não há o que continuar; depois da vitória, uma equipe está na casa 50.
  if (estado.fase === 'preparacao') return null;
  if (alguemChegou(estado)) return null;
  return estado as Estado;
}

function alguemChegou(estado: object): boolean {
  const { equipes } = estado as { equipes?: unknown };
  if (!Array.isArray(equipes)) return false;
  return equipes.some(
    (equipe: { casa?: unknown }) => typeof equipe?.casa === 'number' && equipe.casa >= CASA_FINAL,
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
