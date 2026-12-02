import { CASA_FINAL, destinoDoEfeito, type CasaEspecial } from '@revela/core';
import { z } from 'zod';
import dados from './casas-especiais.json';

/** Nenhuma casa especial pode ficar antes desta, para a largada não ter sorte nem azar. */
export const PRIMEIRA_CASA_ESPECIAL = 4;

const textoPreenchido = z.string().trim().min(1);
const casasDoEfeito = z.int().positive();

const efeitoSchema = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('ande'), casas: casasDoEfeito }),
  z.object({ tipo: z.literal('volte'), casas: casasDoEfeito }),
  z.object({ tipo: z.literal('percaAVez') }),
]);

const casaEspecialSchema = z.object({
  id: textoPreenchido,
  casa: z
    .int()
    .min(PRIMEIRA_CASA_ESPECIAL)
    .max(CASA_FINAL - 1),
  efeito: efeitoSchema,
  frase: textoPreenchido,
  referencia: textoPreenchido,
});

const casasEspeciaisSchema = z.array(casaEspecialSchema).superRefine((casas, ctx) => {
  const especiais = new Set<number>();
  const ids = new Set<string>();
  for (const { id, casa } of casas) {
    if (especiais.has(casa)) {
      ctx.addIssue({ code: 'custom', message: `Duas casas especiais na casa ${casa}.` });
    }
    if (ids.has(id)) ctx.addIssue({ code: 'custom', message: `Id repetido: ${id}.` });
    especiais.add(casa);
    ids.add(id);
  }
  // Os efeitos não se encadeiam: nenhum leva a outra casa especial.
  for (const { id, casa, efeito } of casas) {
    const destino = destinoDoEfeito(casa, efeito);
    if (destino !== casa && especiais.has(destino)) {
      ctx.addIssue({
        code: 'custom',
        message: `O efeito de "${id}" (casa ${casa}) leva à casa especial ${destino}.`,
      });
    }
  }
});

/** Valida as casas especiais e quebra, com a lista dos problemas, se alguma for inválida. */
export function validarCasasEspeciais(dadosBrutos: unknown): CasaEspecial[] {
  const resultado = casasEspeciaisSchema.safeParse(dadosBrutos);
  if (!resultado.success) {
    throw new Error(`Casas especiais inválidas:\n${z.prettifyError(resultado.error)}`);
  }
  return resultado.data;
}

/**
 * As 12 casas especiais da jornada do Êxodo, em posições provisórias até o desenho do mapa.
 * Frases com palavras próprias, sem texto bíblico (ADR 0001).
 */
export const casasEspeciais: readonly CasaEspecial[] = validarCasasEspeciais(dados);
