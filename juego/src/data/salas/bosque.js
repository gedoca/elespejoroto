// 6. El bosque de la leñadora. Acá ocurre el primer encuentro entre dos vecinos.

export default {
  id: 'bosque', name: 'El bosque',
  bg: [{ src: 'arte/bosque.jpg' }],
  walk: [[200, 820], [700, 780], [1300, 800], [1700, 640], [1904, 620], [1904, 760], [1500, 940], [1300, 1064], [400, 1064], [200, 960]],
  // tamaño según la profundidad, medido sobre objetos del dibujo (puertas, postes, bancos)
  scale: { y0: 620, s0: 0.91, y1: 1064, s1: 1.61 },
  // capas: lo que tapa a los personajes cuando están detrás (sus pies más arriba que la base). Ver con ?debug.
  capas: [
    { id: 'troncos_izq', base: 800, poly: [[525, 700], [540, 640], [600, 600], [700, 555], [770, 650], [890, 680], [890, 740], [760, 752], [745, 805], [560, 805], [520, 760]] },
    { id: 'troncos_der', base: 808, poly: [[1020, 720], [1110, 690], [1200, 640], [1300, 720], [1350, 745], [1350, 790], [1290, 815], [1170, 805], [1030, 765]] },
    { id: 'tronco_suelto', base: 828, poly: [[1355, 790], [1460, 755], [1482, 790], [1380, 830]] },
    { id: 'tocon_grande', base: 1062, poly: [[395, 940], [470, 905], [600, 915], [630, 1062], [380, 1068]] },
    { id: 'tocon_der', base: 1062, poly: [[1290, 1068], [1360, 912], [1440, 895], [1565, 905], [1612, 1062]] },
    { id: 'tocon_chico', base: 1025, poly: [[655, 958], [700, 940], [760, 950], [778, 1028], [648, 1030]] },
    { id: 'tocon_derecha', base: 965, poly: [[1600, 965], [1650, 830], [1760, 815], [1810, 830], [1830, 970]] },
  ],
  hotspots: [
    { id: 'arbol', name: 'el árbol caído', rect: [660, 260, 700, 420], walkTo: [900, 800],
      mirar: ['El árbol más grande del bosque. Caído.', 'Donde estaba, ahora entra la luna.'],
      tocar: ['Está recién cortado. Todavía huele a savia.'],
    },
    { id: 'rama', name: 'una rama larga', rect: [1020, 820, 184, 72], walkTo: [1080, 900], prop: { src: 'arte/obj/rama2.png', x: 1010, y: 830, w: 200 },
      when: '!flag:rama_cortada',
      mirar: ['Una rama larga y derecha, junto al árbol caído. Serviría de mástil.'],
      // mientras ella corta sin ver, "ayuda": la hace leña
      tocar: [{ if: ['in:lenadora@bosque', '!flag:lenadora_quieta'], then: [{ script: 'ayuda_destructiva' }],
        else: [{ pick: 'rama' }, 'Larga y derecha. Algo voy a hacer con esto.'] }],
    },
    { id: 'tocones', name: 'los tocones', rect: [0, 700, 700, 380],
      mirar: ['Tocones. Muchos tocones. Más tocones que árboles.'],
      tocar: [{ if: ['flag:encuentro_bosque', '!flag:lenadora_ve'],
        then: ['Todos tienen la misma marca de hacha.', 'Un tocón… otro tocón… el rastro sale del bosque, cruza la plaza y baja hacia la orilla.', { set: 'vio_rastro' },
          { note: 'rastro', text: 'El rastro de tocones va del bosque a la orilla. Ella no lo ve: nunca para de cortar.', cat: 'pista' }],
        else: ['Todos cortados igual: rápido, y sin mirar.'] }],
    },
    { id: 'troncos', name: 'la pila de troncos', rect: [500, 580, 400, 220], walkTo: [760, 820],
      mirar: ['Troncos de todos los tamaños. Ninguno igual a otro.'],
      tocar: [{ say: 'lenadora', text: '¡Toma los que quieras! ¡Hay más! ¡Siempre hay más!' }, 'Son de distintos tamaños. Con esto no sale una balsa.'],
    },
    { id: 'a_plaza', name: 'volver a la plaza', rect: [1720, 520, 200, 260], walkTo: [1860, 680],
      exit: { room: 'plaza', at: [120, 660], face: 'right' } },
  ],
  onEnter: [
    // de vuelta en el bosque, con los dos: la leñadora pide la medida
    { if: ['flag:lenadora_ve', '!flag:ingeniero_confia', 'in:ingeniero@bosque', 'in:lenadora@bosque'], then: [{ script: 'medida' }] },
  ],
};
