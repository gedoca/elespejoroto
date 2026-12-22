// 11. El Faro. La barquera recibe al náufrago como una amenaza. Fin de la demo.

const B = (text, emo) => ({ say: 'barquera', text, emo });

export default {
  id: 'faro', name: 'La isla del Faro',
  bg: [{ src: 'arte/faro.jpg' }, { src: 'arte/obj/balsa.png', x: 640, y: 880, w: 330 },
    { src: 'arte/personajes/barquera.png', x: 1470, y: 560, w: 64, when: '!flag:contrapicado' },
    { src: 'arte/contrapicado.jpg', mov: 'contra', when: 'flag:contrapicado' }],
  walk: [[960, 900], [1500, 870], [1760, 940], [1760, 1060], [900, 1060]],
  // tamaño según la profundidad, medido sobre objetos del dibujo (puertas, postes, bancos)
  scale: { y0: 860, s0: 0.85, y1: 1060, s1: 1.12 },
  // capas: lo que tapa a los personajes cuando están detrás (sus pies más arriba que la base). Ver con ?debug.
  capas: [
    { id: 'roca', base: 1075, poly: [[1690, 1000], [1760, 940], [1920, 900], [1920, 1080], [1700, 1080]] },
  ],
  hotspots: [],
  onEnter: [{ if: '!flag:faro', then: [
    { set: 'faro' },
    { fx: 'fadeIn', dur: 1.5 },
    { wait: 1 },
    'Arena. Otra vez. Por lo menos esta vez llego sin mojarme.',
    { wait: 0.6 },
    { set: 'luz_encima' }, { fx: 'flash' }, { sfx: 'campana' },
    B('¡Ni un paso más!', 'grita'),
    // el plano en contrapicado: la barquera desde abajo, a contraluz del faro. No se le ve la cara.
    { set: 'contrapicado' }, { fx: 'flash' },
    B('¿De qué isla eres?', 'enojado'),
    'Yo…',
    { fx: 'shake', dur: 0.3, amp: 2 },
    B('¡¿De qué isla eres?!', 'grita'),
    { wait: 2.5 },
    { fx: 'fadeOut', dur: 1.5 },
    { card: 'CONTINUARÁ', dur: 3 },
    { call: 'creditos' }, // las placas, con la canción (src/data/creditos.js)
    { call: 'final' },
  ] }],
};
