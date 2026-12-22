// 4. El escenario: la glorieta de la cantante y su pila de tesoros.

const TODO_DEVUELTO = ['flag:dev_copas', 'flag:dev_candelabro', 'flag:dev_sombreros'];

export default {
  id: 'escenario', name: 'La glorieta',
  // la pila se achica en tres pasos: mediana al llegar, chica al devolver lo de la fiesta, casi nada cuando la cantante suelta.
  // el zapato del protagonista se va cuando lo cambia (zapato_propio).
  bg: [
    { src: 'arte/escenario_vacia.jpg', when: 'flag:cantante_suelta' },
    { src: 'arte/escenario_chica.jpg', when: ['!flag:cantante_suelta', TODO_DEVUELTO] },
    { src: 'arte/escenario_mediana_sin_zapato.jpg', when: ['!flag:cantante_suelta', { not: TODO_DEVUELTO }, 'flag:zapato_propio'] },
    { src: 'arte/escenario_mediana.jpg', when: ['!flag:cantante_suelta', { not: TODO_DEVUELTO }, '!flag:zapato_propio'] },
    { src: 'arte/obj/zapato_pila.png', x: 1681, y: 747, w: 178, when: ['!flag:zapato_propio', { any: ['flag:cantante_suelta', TODO_DEVUELTO] }] },
  ],
  // el pasillo entre la glorieta y los bancos: entre los bancos no se camina
  walk: [[16, 790], [600, 785], [960, 800], [1300, 815], [1900, 835], [1900, 880], [1300, 880], [960, 870], [600, 865], [16, 880]],
  // tamaño según la profundidad, medido sobre objetos del dibujo (puertas, postes, bancos)
  scale: { y0: 660, s0: 0.84, y1: 1064, s1: 1.72 },
  // capas: lo que tapa a los personajes cuando están detrás (sus pies más arriba que la base). Ver con ?debug.
  capas: [
    { id: 'banco_izq', base: 975, poly: [[318, 770], [350, 755], [620, 865], [630, 900], [600, 975], [560, 980], [330, 870]] },
    { id: 'banco_izq2', base: 1035, poly: [[118, 815], [150, 800], [465, 930], [470, 965], [440, 1040], [400, 1040], [140, 925]] },
    { id: 'banco_centro', base: 995, poly: [[848, 870], [880, 855], [1220, 860], [1235, 900], [1210, 1000], [865, 1000]] },
    { id: 'banco_der', base: 1005, poly: [[1355, 900], [1600, 830], [1680, 800], [1700, 840], [1660, 1010], [1370, 1010]] },
  ],
  hotspots: [
    { id: 'pila', name: 'la pila de cosas', rect: [1270, 470, 600, 420], walkTo: [1380, 860], when: '!flag:cantante_suelta',
      mirar: [{ if: '!flag:pidio_capa',
        then: ['Guirnaldas, copas, cintas, sombreros, un candelabro, un zapato…', 'Todo apilado como un tesoro.',
          { if: '!flag:zapato_propio', then: ['Entre las cosas hay un zapato. Se parece mucho al que tengo puesto.'] },
          { once: 'pila_plaza', then: ['Esas copas son iguales a las de las mesas de la plaza.'] }],
        else: [{ if: { any: ['!flag:dev_copas', '!flag:dev_candelabro', '!flag:dev_sombreros'] },
          then: ['Copas, un candelabro, sombreros. Nada de esto es suyo: es de la fiesta.'],
          else: ['Ya no queda nada de la fiesta. La capa y las guirnaldas, nada más.'] }] }],
      tocar: [{ if: '!flag:pidio_capa',
        then: [{ if: '!flag:zapato_propio',
          then: ['Ese zapato de ahí… es igual al mío.', { say: 'cantante', text: '¡Eso es mío! Todo lo de la pila es mío.' },
            { say: 'cantante', text: 'Si quieres algo, tráeme algo a cambio. Así funciona.' }],
          else: [{ say: 'cantante', text: '¡Eso es mío!' }, 'Ni siquiera lo toqué.', { say: 'cantante', text: 'Lo ibas a tocar con los ojos.' }] }],
        // [MANOS] devolver las cosas, de a una
        else: [{ if: { any: ['has:copas', 'has:candelabro', 'has:sombreros'] }, then: ['Ya tengo lo de la fiesta. Falta llevarlo a la plaza.'],
          else: [{ if: { any: ['!flag:dev_copas', '!flag:dev_candelabro', '!flag:dev_sombreros'] }, then: [{ script: 'tomar_de_la_pila' }],
            else: ['Ya no queda nada de la fiesta. Solo ella, con su capa.'] }] }] }],
    },
    { id: 'glorieta', name: 'la glorieta', rect: [500, 0, 940, 780],
      mirar: ['Una glorieta de madera. Alguien la decoró para una fiesta muy importante.'],
    },
    { id: 'a_plaza', name: 'volver a la plaza', rect: [0, 560, 160, 300], walkTo: [60, 860],
      exit: { room: 'plaza', at: [1820, 650], face: 'left' } },
  ],
  onEnter: [
    { once: 'primera_glorieta', then: [
      { wait: 0.3 },
      { say: 'cantante', text: 'Mi mi mi miii…' },
      'Alguien está ensayando.',
    ] },
  ],
};
