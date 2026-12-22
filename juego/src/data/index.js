// Todo el contenido del juego, en un solo lugar.
// Para sumar una sala: crear src/data/salas/<id>.js e importarla acá. Lo mismo con los diálogos.

import { PERSONAJES } from './personajes.js';
import { OBJETOS } from './objetos.js';
import { GENERICO } from './generico.js';
import { PERFILES_VOZ } from './voces.js';
import { MANIFEST } from './voces-manifest.js';
import { ASPECTOS } from './titeres.js';
import { GUIONES } from './guiones.js';
import { MUSICA } from './musica.js';
import { HECHO, HOJAS } from './cuaderno.js';

import mar from './salas/mar.js';
import orilla from './salas/orilla.js';
import plaza from './salas/plaza.js';
import escenario from './salas/escenario.js';
import taller from './salas/taller.js';
import bosque from './salas/bosque.js';

import cantante from './dialogos/cantante.js';
import ingeniero from './dialogos/ingeniero.js';
import lenadora from './dialogos/lenadora.js';
import despedida from './dialogos/despedida.js';
import rocasDialogo from './dialogos/rocas.js';
import rocas from './salas/rocas.js';
import faro from './salas/faro.js';

const byId = list => Object.fromEntries(list.map(x => [x.id, x]));
for (const sala of [mar, orilla, plaza, escenario, taller, bosque, rocas, faro]) sala.music ??= MUSICA[sala.id] ?? null;

export const DATA = {
  rooms: byId([mar, orilla, plaza, escenario, taller, bosque, rocas, faro]),
  dialogues: byId([cantante, ingeniero, lenadora, despedida, rocasDialogo]),
  characters: PERSONAJES,
  items: OBJETOS,
  generic: GENERICO,
  voices: PERFILES_VOZ,
  manifest: MANIFEST,
  aspectos: ASPECTOS,
  scripts: GUIONES,
  cuaderno: { hecho: HECHO, hojas: HOJAS },
};
