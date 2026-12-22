// 5. El taller del ingeniero, detrás de una cerca con tres candados.
// El polígono para caminar cambia cuando la cerca se abre (walk con condiciones).

export default {
  id: 'taller', name: 'El taller',
  bg: [{ src: 'arte/taller_abierto.jpg', when: 'flag:cerca_abierta' }, { src: 'arte/taller.jpg', when: '!flag:cerca_abierta' }],
  walk: [
    // abierta: se entra al patio por el portón (el patio es la franja de pasto entre la casa y la cerca)
    { when: 'flag:cerca_abierta', poly: [[600, 1064], [440, 860], [820, 820], [830, 655], [380, 650], [400, 600], [1000, 600], [1000, 660], [940, 660], [940, 815], [1300, 830], [1500, 850], [1100, 900], [1000, 1064]] },
    { poly: [[600, 1064], [440, 860], [820, 820], [1300, 830], [1500, 850], [1100, 900], [1000, 1064]] },
  ],
  // el ingeniero puede moverse adentro de su cerca aunque esté cerrada
  npcWalk: [[380, 600], [1000, 600], [1000, 660], [380, 660]],
  // tamaño según la profundidad, medido sobre objetos del dibujo (puertas, postes, bancos)
  scale: { y0: 600, s0: 0.95, y1: 1064, s1: 2.3 },
  // capas: lo que tapa a los personajes cuando están detrás (sus pies más arriba que la base). Ver con ?debug.
  capas: [
    { id: 'cerca', base: 805, poly: [[140, 540], [300, 568], [450, 598], [620, 604], [740, 584], [790, 600], [790, 812], [700, 842], [550, 866], [450, 856], [300, 806], [200, 762], [140, 702]] },
    { id: 'porton', base: 805, when: '!flag:cerca_abierta', poly: [[790, 600], [880, 548], [965, 590], [965, 812], [790, 812]] },
    { id: 'cerca_der', base: 805, poly: [[965, 556], [1100, 556], [1530, 538], [1530, 700], [1350, 705], [1100, 790], [965, 800]] },
    { id: 'mesa', base: 805, poly: [[1010, 650], [1060, 600], [1350, 598], [1352, 690], [1335, 815], [1300, 815], [1140, 810], [1015, 800]] },
  ],
  hotspots: [
    { id: 'cerca', name: 'la cerca', rect: [150, 470, 900, 380], walkTo: [880, 840],
      mirar: [{ if: 'flag:cerca_abierta',
        then: ['La cerca está abierta. Los tres candados cuelgan como aros.'],
        else: ['Una cerca con tres candados. Por dentro. Quien la cerró se quedó adentro a propósito.'] }],
      tocar: [{ if: 'flag:cerca_abierta', then: ['Abierta. Me sigue dando un poco de miedo.'], else: [{ say: 'ingeniero', text: '¡No toques la cerca! Está calibrada.' }] }],
    },
    // la herramienta para el farol de la orilla
    { id: 'destornillador', name: 'un destornillador', rect: [1250, 640, 130, 60], walkTo: [1400, 850], when: '!flag:destornillador_tomado',
      prop: { kind: 'destornillador', x: 1300, y: 672, base: 806 },
      mirar: ['Entre las reglas y los compases, un destornillador. Lo único de la mesa que no mide nada.'],
      tocar: [{ pick: 'destornillador' }, { set: 'destornillador_tomado' },
        { if: 'in:ingeniero@taller', then: [{ say: 'ingeniero', text: '¡Eso es mío!' }, { wait: 0.5 }, { say: 'ingeniero', text: '…Devuélvelo con la punta limpia.' }] },
        { if: 'note:farol_atornillado', then: ['Con esto el farol sale.'] }],
    },
    { id: 'planos', name: 'los planos colgados', rect: [1060, 560, 300, 220], walkTo: [1240, 840],
      mirar: ['Planos de todo. Un puente, una escalera para alcanzar la luna, una balsa.', 'Ninguno construido.',
        { note: 'plano_balsa', text: 'El ingeniero tiene el diseño de una balsa.', cat: 'pista' }],
      tocar: [{ if: 'flag:cerca_abierta', then: [{ say: 'ingeniero', text: '¡No! Eso tiene una escala muy delicada.' }], else: ['No llego. Y además hay una cerca. Y además él.'] }],
    },
    { id: 'casa', name: 'la casa', rect: [340, 20, 560, 520],
      mirar: ['Una casa llena de planos. Por la ventana se ve más planos.'],
    },
    { id: 'a_plaza', name: 'bajar a la plaza', rect: [620, 960, 400, 120], walkTo: [800, 1050],
      exit: { room: 'plaza', at: [1320, 660], face: 'left' } },
  ],
  onEnter: [],
};
