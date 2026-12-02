// Roda no build (`node src/validar.ts`): lança um erro, e o build quebra,
// se alguma carta for inválida ou ainda não tiver sido revisada pelo autor,
// ou se alguma casa especial for inválida, ficar antes da casa 4 ou levar a outra.
import casas from './casas-especiais.json' with { type: 'json' };
import cartas from './cartas.json' with { type: 'json' };
import { validarCasasEspeciais } from './casas.ts';
import { validarBaralho } from './schema.ts';

validarBaralho(cartas);
validarCasasEspeciais(casas);
