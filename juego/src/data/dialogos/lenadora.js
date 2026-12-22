// Diálogo con la leñadora (guion v1, sección 6).

const L = text => ({ say: 'lenadora', text });

export default {
  id: 'lenadora', actor: 'lenadora',
  start: [
    { when: '!flag:conoce_lenadora', node: 'primero' },
    { when: 'flag:lenadora_ve', node: 'despues' },
    { node: 'charla' },
  ],
  nodes: {
    primero: {
      run: [
        { anim: 'lenadora', name: 'idle' },
        L('¡Toma! Sostén esto.'), { sfx: 'hacha' }, { fx: 'shake', dur: 0.15, amp: 1 },
        'Hola, yo…',
        L('¡Ahora esto otro!'), { sfx: 'hacha' }, { fx: 'shake', dur: 0.15, amp: 1 },
      ],
      options: [
        { text: '¡Te ayudo!', posture: 'A', goto: 'presenta', run: [L('¡Eso! ¡Así me gusta! ¡No pienses, haz!')] },
        { text: '¡Para un momento!', posture: 'E', goto: 'presenta',
          run: [L('¿Parar? ¿Para qué? Si paro, no pasa nada. Y si no pasa nada, ¿qué hago?')] },
        { text: '(Dejar los troncos en el suelo y alejarse un paso.)', silent: true, posture: 'P', goto: 'presenta',
          run: [{ wait: 1 }, L('¿No ayudas? Bueno. Más troncos para mí.')] },
      ],
    },
    presenta: {
      run: [L('No sé quién soy. No me importa. Sé qué hay que hacer: cortar.'), '¿Cortar qué?', L('¡Todo!'), { set: 'conoce_lenadora' }, { anim: 'lenadora', name: 'cortar' }],
      next: 'charla',
    },
    charla: {
      options: [
        { text: '¿Qué pasó anoche?', run: [
          L('Nos atacaron. Desde afuera, seguro. Hay que hacer guardia. Hay que hacer muros. Hay que hacer algo.'),
          L('Y los demás, ¿qué hicieron? ¡Se fueron! A las otras islas. Todos corriendo al agua.'),
          L('Algo sabrán. Nadie corre así por nada.'),
          { note: 'fueron_lenadora', text: 'La leñadora: los demás se fueron corriendo a las otras islas. «Nadie corre así por nada».', cat: 'relato' },
          { script: 'decide_irse' },
          { if: 'note:hacha_vidrio', then: [
            'Tu hacha tiene vidrio.',
            L('¡Estaba cortando las cintas de la fiesta! Cortar cintas es mi trabajo.'),
            { wait: 0.6 },
            L('Creo.'),
            { note: 'hacha_cintas', text: 'La leñadora dice que anoche cortaba las cintas de la fiesta.', cat: 'relato' },
          ] },
        ] },
        { text: 'Necesito troncos para una balsa.', when: 'flag:quiere_irse', run: [
          L('¡Toma!'), { sfx: 'hacha' }, L('¡Hay más!'),
          'Son de distintos tamaños.',
          L('¿Y? Son troncos.'),
          { note: 'troncos_medida', text: 'Los troncos de la leñadora no tienen medida. Así no sale una balsa.', cat: 'tarea' },
        ] },
        { text: '¿Conoces a los otros?', run: [
          L('¿El de la cerca? Mucho dibujo. Nunca lo vi clavar un clavo.'),
          L('¿La de la capa? Junta cosas. Si algo está tirado, ya es suyo.'),
          { note: 'lenadora_otros', text: 'La leñadora: el de la cerca dibuja y no construye; la de la capa junta todo.', cat: 'relato' },
        ] },
        { text: '¿Y ese árbol caído?', run: [
          L('Lo corté. Era el más grande.'),
          '¿Y la sombra?',
          { wait: 0.6 },
          L('…¿Qué sombra?'),
        ] },
        // después de que el ingeniero bajó al bosque: para qué corta. Hay que preguntar, sin acusar ni alabar
        { text: '¿Para qué cortas?', when: ['flag:encuentro_bosque', '!flag:lenadora_ve'], goto: 'pq1' },
        { text: 'Ven a ver los tocones conmigo.', when: ['flag:vio_rastro', '!flag:lenadora_ve'],
          run: [L('¿Ver? ¿Para qué voy a ver? Los corté yo, ya sé cómo son.'), { say: 'interior', text: 'No va a ver nada mientras siga cortando.', emo: 'pensando' }] },
        { text: '¿Qué pasó con el espejo de la plaza?', run: [
          L('¿Qué espejo? ¡Ah, ese! No sé. No me paro frente a espejos. No tengo tiempo.'),
          L('Los que se fueron, esos sí se paraban. Pregúntales a ellos.'),
          { script: 'decide_irse' },
        ] },
        { text: 'Me voy.', goto: 'end', run: [L('¡Si ves algo para cortar, avísame!')] },
      ],
    },
    pq1: {
      run: [L('Para hacer.')],
      options: [
        { text: '¿Para hacer qué?', goto: 'pq2' },
        { text: 'Cortas demasiado.', run: [L('¿Demasiado? ¡Nunca es demasiado!')] },
        { text: 'Cortas muy bien.', run: [L('¡Ya sé! ¿Algo más? Estoy ocupada.')] },
      ],
    },
    pq2: {
      run: [L('…Algo.')],
      options: [
        { text: '¿Qué cortaste anoche?', goto: 'pq3' },
        { text: 'Eso no es una respuesta.', run: [L('¡Es la que tengo!')] },
        { text: 'Algo está bien.', run: [L('¿Viste? Algo. Siempre algo.')] },
      ],
    },
    // no contesta: sigue cortando. Ahí empieza la pausa
    pq3: {
      run: [
        { wait: 1 }, L('¿Anoche?'), { sfx: 'hacha' }, { wait: 0.4 }, L('Corté.'), { sfx: 'hacha' }, { wait: 0.4 }, L('Corté. Corté.'),
        { script: 'pausa_lenadora' },
      ],
      next: 'end',
    },
    // EL SEGUNDO MOVIMIENTO (en la orilla, frente al muelle): una resistencia clara. Las tres respuestas la destraban.
    resiste: {
      options: [
        { text: 'Me siento aquí contigo. Un rato, sin hacer nada.', posture: 'A', goto: 'end',
          run: [{ anim: 'prota', name: 'sentado' }, L('¿Sin hacer nada? ¿Los dos?'), { wait: 1.2 }, L('…Se siente el viento. No lo había sentido.')] },
        { text: 'Entonces averígualo. Suelta el hacha.', posture: 'E', goto: 'end',
          run: [L('¿Soltarla? Si la suelto, ¿qué agarro?'), { wait: 1 }, { sfx: 'hacha' }, L('…Nada. Ya está. No agarro nada.')] },
        { text: '(Sentarse a un costado, sin hablar.)', silent: true, posture: 'P', goto: 'end',
          run: [{ anim: 'prota', name: 'sentado' }, { wait: 2 }, L('¿No me vas a decir qué hacer?'), { wait: 1 }, L('…Bueno. Me quedo un poco más.')] },
      ],
    },
    despues: {
      options: [
        { text: '¿Cómo estás?', run: [L('Quieta. Es rarísimo. Me gusta un poco.')] },
        { text: '¿Y los troncos?', when: '!flag:ingeniero_confia', run: [L('Los corto. Pero no sé de qué medida. Antes cortaba de cualquiera. Ahora no quiero.')] },
        { text: 'Me voy.', goto: 'end', run: [L('Ve. Yo me quedo. Quieta. Más o menos.')] },
      ],
    },
  },
};
