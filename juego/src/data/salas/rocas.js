// 10. Las rocas, entre la isla central y el Faro. Escena de balsa: sin caminar.
// Al final, la campanada y la voz interior (guion v1, sección 10).

const VI = (text, emo = 'pensando') => ({ say: 'interior', text, emo });

export default {
  id: 'rocas', name: 'Las rocas',
  // la balsa viene dibujada con el protagonista remando (prota_rema.png)
  bg: [{ src: 'arte/rocas.jpg' }],
  niebla: true,
  // tamaño según la profundidad, medido sobre objetos del dibujo (puertas, postes, bancos)
  scale: { y0: 600, s0: 1.2, y1: 1000, s1: 1.3 },
  hotspots: [],
  onEnter: [{ if: '!flag:rocas_pasadas', then: [
    { place: 'prota', room: 'rocas', at: [990, 930], face: 'right' },
    { anim: 'prota', name: 'remar' },
    { fx: 'fadeIn', dur: 1.5 },
    { wait: 0.6 },
    { dialogue: 'rocas' },
    { set: 'rocas_pasadas' },
    // su canción se escucha entera: la travesía sigue hasta que termina
    { esperarCancion: 300 },
    // la campanada
    { wait: 1 },
    { sfx: 'campana' },
    { wait: 2.5 },
    '…Eso no sonó a fiesta.',
    { say: 'cantante', text: 'La, la…' }, { wait: 0.6 },
    { set: 'luces_apagadas' },
    { wait: 1.5 },
    'Había empezado otra vez. Y se cortó. Y en la isla de la fiesta alguien apagó la mitad de las luces.',
    // la voz interior
    { wait: 1 },
    VI('Hace unas horas no sabía nada.'),
    VI('Ahora sé un par de cosas.'),
    VI('Que la fuerza sirve más cuando sabe para qué.'),
    VI('Que a veces hay que darle el plano a quien menos confías.'),
    VI('Que hay cosas que se sostienen mejor con la mano abierta.'),
    VI('Que tres personas que no se soportan pueden armar una balsa. Torcida, pero balsa.'),
    VI('Y que se quedaron allá. Esperándome. Creo.'),
    VI('Que el agua sigue sin reflejarme. Eso todavía no lo entiendo.'),
    // variantes según cómo jugó [propuesta del guion]
    { if: 'flag:mirada_larga', then: [VI('Y que en la plaza había un vidrio que casi me mostró algo.')] },
    { wait: 1 },
    VI('Y una cosa tengo clara.'),
    VI('No tengo ni idea de qué isla soy.', 'lento'),
    { set: 'faro_luz' },
    { wait: 2.5 },
    { fx: 'fadeOut', dur: 1.2 },
    { goto: 'faro', at: [1080, 970], face: 'right', fade: false },
  ] }],
};
