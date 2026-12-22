// Los objetos de la bolsa. `glyph` es el ícono provisorio hasta tener ilustración (`icon: 'arte/obj/farol.png'`).
// `con` dice qué pasa al combinarlo con otro objeto de la bolsa.

export const OBJETOS = {
  destornillador: {
    name: 'destornillador', glyph: '🪛',
    mirar: ['Un destornillador del ingeniero. Tiene sus iniciales grabadas. Y la fecha. Y la hora.'],
  },
  farol: {
    name: 'farol', glyph: '🏮', icon: 'arte/obj/farol.png',
    mirar: ['Sigue encendido. Tibio. Alguien lo cuidó mucho, o se olvidó de apagarlo.'],
    con: { zapato_ajeno: ['Un zapato iluminado. Sigue sin ser mío.'] },
  },
  zapato_ajeno: {
    name: 'zapato elegante', glyph: '👞', icon: 'arte/obj/zapato_ajeno.png',
    mirar: ['Un zapato elegante. Definitivamente no es mío. Me lo quedo igual.'],
  },
  zapato_propio: {
    name: 'tu zapato', glyph: '👟', icon: 'arte/obj/zapato_propio.png',
    mirar: ['Mi zapato. Me queda perfecto. Así que estuve en esa fiesta.'],
  },
  pata: {
    name: 'pata de mesa', glyph: '🪵', icon: 'arte/obj/pata_parada.png',
    mirar: ['Tallada a la perfección. Ni una astilla. Quien hizo esto sabe lo que hace.'],
  },
  papel_prolijo: {
    name: 'papel de letra prolija', glyph: '📄', icon: 'arte/obj/papel.png',
    mirar: [{ say: 'prota', text: '«Me muestro distante, como si nadie me hiciera falta. Pongo cercas antes de que me dejen afuera.»' }],
    con: { papel_adornos: ['Tres letras distintas. Tres personas distintas. Ninguna firma.'], papel_fuerte: ['Tres letras distintas. Tres personas distintas. Ninguna firma.'] },
  },
  papel_adornos: {
    name: 'papel con adornos', glyph: '📜', icon: 'arte/obj/papel.png',
    mirar: [{ say: 'prota', text: '«Me muestro brillante, para que me miren. Cuando nadie me mira, siento que desaparezco.»' }],
  },
  papel_fuerte: {
    name: 'papel de letra fuerte', glyph: '📃', icon: 'arte/obj/papel.png',
    mirar: [{ say: 'prota', text: '«Me muestro fuerte y siempre ocupada. Si me quedo quieta, no sé quién soy.»' }],
    con: { papel_adornos: ['Tres letras distintas. Tres personas distintas. Ninguna firma.'] },
  },
  rama: {
    name: 'rama larga', glyph: '🌿', icon: 'arte/obj/rama.png',
    mirar: ['Una rama larga y derecha. Serviría de mástil. O de bastón. O de rama.'],
    con: { farol: ['Un farol en un palo. Muy de procesión. Poco de balsa.'] },
  },
  diseno: {
    name: 'diseño de la balsa', glyph: '📐', icon: 'arte/obj/diseno.png',
    mirar: [{ call: 'plano' }, 'Abajo, con letra chiquita: «Armar en tierra firme, junto al agua. Primero los troncos, después la vela, después mirar esto».'],
    con: { troncos_atados: ['El diseño dice que se arma en tierra firme. El claro de arena de la orilla.'], vela: ['El diseño dice que se arma en tierra firme. El claro de arena de la orilla.'] },
  },
  troncos: {
    name: 'troncos a medida', glyph: '🪵', icon: 'arte/obj/troncos.png',
    mirar: ['Todos iguales. Ciento veinte centímetros.'],
    con: {
      guirnaldas: [{ remove: 'troncos' }, { remove: 'guirnaldas' }, { add: 'troncos_atados' }, 'Ato los troncos con las guirnaldas. Quedan muy festivos.',
        'Esto ya no se arma en la mano. Necesito espacio: el claro de arena de la orilla, el de las estacas.'],
      capa: ['Una alfombra muy elegante. No flota.'],
    },
  },
  guirnaldas: { name: 'guirnaldas', glyph: '🎏', icon: 'arte/obj/guirnaldas.png', mirar: ['Las guirnaldas de la fiesta. Largas y fuertes. Sirven de soga.'],
    con: { vela: ['Muy festivo. Muy poco útil.'] } },
  capa: {
    name: 'capa bordada', glyph: '🧥', icon: 'arte/obj/capa.png',
    mirar: ['La capa de la cantante. Pesa menos de lo que parecía.'],
    con: { mastil: [{ remove: 'capa' }, { remove: 'mastil' }, { add: 'vela' }, 'La capa atada al mástil de la leñadora. Una vela. Con bordados.', 'Para clavarla necesito la balsa en el suelo, en el claro de arena de la orilla.'],
      rama: [{ remove: 'capa' }, { remove: 'rama' }, { add: 'vela' }, 'La capa atada a la rama larga. Una vela. Con bordados.', 'Para clavarla necesito la balsa en el suelo, en el claro de arena de la orilla.'] },
  },
  troncos_atados: { name: 'troncos atados', glyph: '🛶', icon: 'arte/obj/troncos_atados.png', mirar: ['Los troncos atados con guirnaldas. Falta la vela, y saber cómo va.', 'Hay que dejarlos en el claro de arena de la orilla, el de las estacas.'],
    con: { vela: ['En la mano no se arma. Primero dejo los troncos en el claro de arena de la orilla, después clavo la vela.'] } },
  vela: { name: 'vela', glyph: '⛵', icon: 'arte/obj/vela.png', mirar: ['La capa en una rama. Se infla con nada.'], con: { guirnaldas: ['Muy festivo. Muy poco útil.'],
    troncos_atados: ['En la mano no se arma. Primero dejo los troncos en el claro de arena de la orilla, después clavo la vela.'] } },
  copas: { name: 'copas de la fiesta', glyph: '🥂', icon: 'arte/obj/copas.png', mirar: ['Las copas que juntó la cantante. Van en las mesas de la plaza.'] },
  candelabro: { name: 'candelabro', glyph: '🕯️', icon: 'arte/obj/candelabro.png', mirar: ['Pesado. Va en la mesa principal de la plaza.'] },
  sombreros: { name: 'sombreros', glyph: '🎩', icon: 'arte/obj/sombreros.png', mirar: ['Una torre de sombreros. Van en las sillas de la plaza.'] },
  plano_rocas: { name: 'plano de las rocas', glyph: '🗺️', icon: 'arte/obj/plano_rocas.png', mirar: ['El plano del paso entre las rocas. Muy preciso. Ojalá las rocas lo hayan leído.'] },
  mapa: { name: 'mapa de las islas', glyph: '🧭', icon: 'arte/obj/mapa.png', mirar: ['La isla central en el medio y tres islas alrededor: un faro, una feria y una cuesta.'] },
  lena: { name: 'atado de leña', glyph: '🪵', mirar: ['Lo que era el mástil. Ahora es leña. Sirve igual, dice ella.'] },
  mastil: { name: 'mástil', glyph: '🪵', mirar: ['Tallado del árbol que le daba sombra a la leñadora. Derecho. A medida.'],
    con: { capa: [{ remove: 'capa' }, { remove: 'mastil' }, { add: 'vela' }, 'La capa atada al mástil de la leñadora. Una vela. Con bordados.', 'Para clavarla necesito la balsa en el suelo, en el claro de arena de la orilla.'] } },
  remo: { name: 'remo', glyph: '🛶', icon: 'arte/obj/remo.png', mirar: ['Tallado por la leñadora. A medida.'] },
};
