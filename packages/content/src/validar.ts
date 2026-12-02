// Roda no build (`node src/validar.ts`): lança um erro, e o build quebra,
// se alguma carta for inválida ou ainda não tiver sido revisada pelo autor.
import cartas from './cartas.json' with { type: 'json' };
import { validarBaralho } from './schema.ts';

validarBaralho(cartas);
