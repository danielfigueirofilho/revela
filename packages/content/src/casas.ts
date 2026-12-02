// Só depende do Zod, para que o script de validação do build rode direto no Node.
import { z } from 'zod';

/** Nenhuma casa especial pode ficar antes desta, para a largada não ter sorte nem azar. */
export const PRIMEIRA_CASA_ESPECIAL = 4;
/** Canaã. Igual ao `CASA_FINAL` do core; o teste do content confere os destinos com o core. */
const CASA_FINAL = 50;

const texto = z.string().trim().min(1, 'não pode ficar vazio');
const casasDoEfeito = z.int().positive();

const efeitoSchema = z.discriminatedUnion('tipo', [
  z.strictObject({ tipo: z.literal('ande'), casas: casasDoEfeito }),
  z.strictObject({ tipo: z.literal('volte'), casas: casasDoEfeito }),
  z.strictObject({ tipo: z.literal('percaAVez') }),
]);
type Efeito = z.infer<typeof efeitoSchema>;

/**
 * Uma casa especial como o autor escreve no JSON. As coordenadas dela no mapa são as
 * da casa de mesmo número no tabuleiro (`tabuleiro.json`).
 */
export const casaEspecialSchema = z.strictObject({
  /** Identificador estável, em minúsculas e sem acentos (ex: "mar-vermelho"). */
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use minúsculas sem acento e hífens'),
  casa: z
    .int()
    .min(PRIMEIRA_CASA_ESPECIAL)
    .max(CASA_FINAL - 1),
  efeito: efeitoSchema,
  /** Frase curta sobre o evento, com palavras próprias (ADR 0001). */
  frase: texto,
  referencia: texto,
  /** Onde o evento aconteceu, mostrado junto do número da casa (ex: "Cades-Barneia"). */
  lugar: texto,
});

export type CasaEspecialDoConteudo = z.infer<typeof casaEspecialSchema>;

/** A casa a que o efeito leva, entre a casa 0 e a casa 50. */
function destino(casa: number, efeito: Efeito): number {
  if (efeito.tipo === 'percaAVez') return casa;
  const passo = efeito.tipo === 'ande' ? efeito.casas : -efeito.casas;
  return Math.min(CASA_FINAL, Math.max(0, casa + passo));
}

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
    const para = destino(casa, efeito);
    if (para !== casa && especiais.has(para)) {
      ctx.addIssue({
        code: 'custom',
        message: `O efeito de "${id}" (casa ${casa}) leva à casa especial ${para}.`,
      });
    }
  }
});

/** Valida as casas especiais e lança um erro legível se alguma for inválida. */
export function validarCasasEspeciais(dados: unknown) {
  const resultado = casasEspeciaisSchema.safeParse(dados);
  if (!resultado.success) {
    throw new Error(`Casas especiais inválidas:\n${z.prettifyError(resultado.error)}`);
  }
  return resultado.data;
}
