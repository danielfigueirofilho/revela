// Só depende do Zod, para que o script de validação do build rode direto no Node.
import { z } from 'zod';

export const CATEGORIAS = ['pessoa', 'lugar', 'coisa', 'evento'] as const;
const TOTAL_DE_DICAS = 10;

const texto = z.string().trim().min(1, 'não pode ficar vazio');

/** Uma carta como o autor escreve no JSON, revisada ou ainda em rascunho. */
export const cartaSchema = z.strictObject({
  /** Identificador estável, em minúsculas e sem acentos (ex: "monte-sinai"). */
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use minúsculas sem acento e hífens'),
  categoria: z.enum(CATEGORIAS),
  resposta: texto,
  /** Grafias de outras traduções e nomes alternativos, só para informar. */
  outrosNomes: z.array(texto).optional(),
  /** Referência bíblica no padrão ARA (ex: "Jz 13–16"), sem o texto do versículo. */
  referencia: texto,
  /** Da mais difícil (dica 1) para a mais fácil (dica 10). */
  dicas: z
    .array(texto)
    .length(TOTAL_DE_DICAS, `a carta precisa de exatamente ${TOTAL_DE_DICAS} dicas`),
  /** Só o autor marca como true, depois de conferir dicas e referência na Bíblia. */
  revisada: z.boolean(),
});

export type CartaDoConteudo = z.infer<typeof cartaSchema>;

/** O baralho publicado: cartas válidas, todas revisadas e com ids únicos. */
export const baralhoSchema = z.array(cartaSchema).superRefine((cartas, ctx) => {
  const vistos = new Set<string>();
  cartas.forEach((carta, i) => {
    if (!carta.revisada) {
      ctx.addIssue({
        code: 'custom',
        path: [i, 'revisada'],
        message: `a carta "${carta.id}" ainda não foi revisada pelo autor`,
      });
    }
    if (vistos.has(carta.id)) {
      ctx.addIssue({ code: 'custom', path: [i, 'id'], message: `id repetido: "${carta.id}"` });
    }
    vistos.add(carta.id);
  });
});

/** Valida o baralho e lança um erro legível se alguma carta for inválida ou não revisada. */
export function validarBaralho(dados: unknown): CartaDoConteudo[] {
  const resultado = baralhoSchema.safeParse(dados);
  if (!resultado.success) {
    throw new Error(`Baralho inválido:\n${z.prettifyError(resultado.error)}`);
  }
  return resultado.data;
}
