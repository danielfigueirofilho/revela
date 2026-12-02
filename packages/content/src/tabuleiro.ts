// Só depende do Zod, para que o script de validação do build rode direto no Node.
import { z } from 'zod';

/** Canaã. Igual ao `CASA_FINAL` do core. */
const CASA_FINAL = 50;

/**
 * Distância entre casas vizinhas, em unidades do mapa. As casas medem 36: mais perto
 * que o mínimo elas se cobrem; mais longe que o máximo a trilha parece quebrada.
 */
const DISTANCIA_MINIMA = 32;
const DISTANCIA_MAXIMA = 64;

const medida = z.number().positive();
const coordenada = z.number().min(0);

export const pontoSchema = z.strictObject({ x: coordenada, y: coordenada });

/**
 * O mapa do tabuleiro como o autor da arte escreve no JSON, em unidades do mapa
 * (as do protótipo em 2x). Trocar a arte é trocar este JSON, sem mexer no código.
 */
export const tabuleiroSchema = z
  .strictObject({
    largura: medida,
    altura: medida,
    /** O centro de cada casa, da casa 0 (Egito) à casa 50 (Canaã), em ordem. */
    casas: z.array(pontoSchema).length(CASA_FINAL + 1, `precisa de ${CASA_FINAL + 1} casas`),
  })
  .superRefine((mapa, ctx) => {
    mapa.casas.forEach(({ x, y }, casa) => {
      if (x > mapa.largura || y > mapa.altura) {
        ctx.addIssue({ code: 'custom', message: `A casa ${casa} fica fora do mapa.` });
      }
      const anterior = mapa.casas[casa - 1];
      if (!anterior) return;
      const distancia = Math.hypot(x - anterior.x, y - anterior.y);
      if (distancia < DISTANCIA_MINIMA || distancia > DISTANCIA_MAXIMA) {
        ctx.addIssue({
          code: 'custom',
          message:
            `As casas ${casa - 1} e ${casa} estão a ${Math.round(distancia)} unidades; ` +
            `vizinhas ficam entre ${DISTANCIA_MINIMA} e ${DISTANCIA_MAXIMA}.`,
        });
      }
    });
  });

export type Tabuleiro = z.infer<typeof tabuleiroSchema>;

/** Valida o mapa do tabuleiro e lança um erro legível se ele for inválido. */
export function validarTabuleiro(dados: unknown): Tabuleiro {
  const resultado = tabuleiroSchema.safeParse(dados);
  if (!resultado.success) {
    throw new Error(`Tabuleiro inválido:\n${z.prettifyError(resultado.error)}`);
  }
  return resultado.data;
}
