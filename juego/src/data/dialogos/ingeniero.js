// Diálogo con el ingeniero (guion v1, sección 5).

const I = text => ({ say: 'ingeniero', text });

export default {
  id: 'ingeniero', actor: 'ingeniero',
  start: [
    { when: '!flag:conoce_ingeniero', node: 'primero' },
    { when: 'flag:ingeniero_confia', node: 'despues' },
    { node: 'charla' },
  ],
  nodes: {
    primero: {
      run: [I('No pases.'), 'No pasé.', I('Ibas a pasar. Lo calculé.')],
      options: [
        { text: 'Solo quiero hablar.', posture: 'A', goto: 'presenta', run: [I('Hablar está bien. Desde ahí. A tres metros.')] },
        { text: '¿Por qué tanta cerca?', posture: 'E', goto: 'presenta',
          run: [I('Porque los demás solo complican. Todo lo que tocan, lo rompen. Mira lo que pasó anoche.')] },
        { text: '(Quedarse del otro lado y esperar.)', silent: true, posture: 'P', goto: 'presenta',
          run: [{ wait: 1.5 }, I('…Gracias por no pasar. Nadie hace eso.')] },
      ],
    },
    presenta: {
      run: [I('Tampoco recuerdo nada, antes de que preguntes. Pero tengo mis planos. Los planos no olvidan.'), { set: 'conoce_ingeniero' }],
      next: 'charla',
    },
    charla: {
      options: [
        { text: '¿Qué pasó anoche?', run: [
          I('Una falla de cálculo. Clarísimo. Alguien calculó mal algo, y todo colapsó.'),
          I('Falta una página de mi cuaderno. Seguro está ahí la explicación.'),
          I('Los demás se fueron a las otras islas. Sin calcular nada. En cualquier cosa que flotara.'),
          I('Si alguien sabe qué pasó, está allá. Acá quedamos los que no sabemos.'),
          { note: 'fueron_ingeniero', text: 'El ingeniero: los demás se fueron a las otras islas. «Si alguien sabe qué pasó, está allá».', cat: 'relato' },
          { script: 'decide_irse' },
          { if: '!flag:vio_bolsillo', then: [
            { wait: 0.4 },
            'Tiene algo en el bolsillo. Parece una página.',
            { set: 'vio_bolsillo' },
          ] },
        ] },
        { text: '¿Y eso que tienes en el bolsillo?', when: 'flag:vio_bolsillo', once: true, run: [
          I('…No sé por qué lo guardé.'),
          { wait: 0.5 },
          I('«…y debe sostener la mirada hasta el final, y escribir lo que vio.»'),
          I('Esto no es un cálculo. No sirve.'),
          { note: 'pagina', text: '«…y debe sostener la mirada hasta el final, y escribir lo que vio.»', cat: 'pista' },
        ] },
        { text: '¿Tienes planos de una balsa?', when: 'flag:quiere_irse', run: [
          I('Tengo planos de todo. Una balsa, un puente, una escalera para alcanzar la luna. Ninguno construido.'),
          '¿Por qué?',
          I('Porque para construirlos hay que dárselos a alguien. Y alguien los va a arruinar.'),
          '¿Me lo muestras? Solo mirarlo.',
          I('…Mirar no arruina nada. Desde ahí. Sin tocar.'),
          { call: 'plano' },
          'Lleva una vela. No había pensado en eso.',
          I('Nadie piensa en la vela. Todos piensan en los troncos.'),
          { note: 'plano_balsa', text: 'El ingeniero tiene el diseño de una balsa. No lo suelta.', cat: 'pista' },
        ] },
        { text: '¿Conoces a los otros?', run: [
          I('La del hacha destruye todo lo que toca. Si la dejas, te corta hasta la sombra.'),
          I('La de la capa canta para que la miren. Yo no miro.'),
          { note: 'ingeniero_otros', text: 'El ingeniero: la del hacha destruye todo; la de la capa canta para que la miren.', cat: 'relato' },
        ] },
        { text: 'Ven conmigo al bosque.', when: ['flag:cerca_abierta', '!follows:ingeniero', '!flag:encuentro_bosque'], goto: 'invitar' },
        { text: '¿Qué pasó con el espejo de la plaza?', run: [
          I('Un vidrio de dos metros, sin un solo marco torcido. Lo medí yo. Eso me acuerdo.'),
          I('Para qué servía, no. Estalló. Una estructura así no estalla sola.'),
          I('Los que se fueron se llevaron pedazos, creo. Y la explicación.'),
          { script: 'decide_irse' },
        ] },
        { text: 'Me voy.', goto: 'end', run: [{ if: 'flag:cerca_abierta',
          then: [I('Cierra al salir. Bueno, no cierres. No sé. Ya veré.')],
          else: [I('Cierra al salir. Ah, no entraste. Bien.')] }] },
      ],
    },
    invitar: {
      run: [
        I('¿Al bosque? ¿Con ella? De noche no se ve el camino. Podría tropezar. Podría tropezar ella conmigo.'),
        { if: '!flag:zapato_propio', then: [
          '…Yo tampoco puedo ir. Con un solo zapato, al bosque no.',
          I('Ves. Nadie está preparado. Lo calculé.'),
          { note: 'bosque_zapato', text: 'Con un solo zapato no entro al bosque: está lleno de astillas. Necesito mi otro zapato.', cat: 'tarea' },
        ], else: [{ if: 'has:farol', then: [
          I('…Con luz, tal vez.'),
          I('Llevo los planos. Por las dudas. Los llevo yo.'),
          { anim: 'ingeniero', name: 'idle' },
          'Vamos, entonces.',
          { script: 'encuentro_bosque' },
        ], else: [
          I('Sin luz, no. Lo calculé.'),
          { note: 'falta_luz', text: 'El ingeniero no va al bosque sin luz.', cat: 'tarea' },
        ] }] },
      ],
      next: 'end',
    },
    // [PALABRA] lo que ella hizo bien
    confiar: {
      run: [I('Prefiero hacerla solo. Siempre la hago solo.')],
      options: [
        { text: 'Ella talló la pata de mesa perfecta.', goto: 'end', run: [I('…Ni un milímetro de error.')] },
        { text: 'Confía en ella, es buena.', run: [I('No me pidas que confíe. Muéstrame.')] },
        { text: 'Hazlo tú, entonces.', run: [I('…Es lo que siempre hago. Y nunca hay balsa.')] },
      ],
    },
    // EL SEGUNDO MOVIMIENTO: una resistencia clara. Las tres respuestas la destraban; la elegida se registra.
    resiste: {
      run: [{ wait: 0.6 }, I('Si le doy la medida y corta mal, la culpa es mía. Si no se la doy, no hay balsa.'), I('No hay cálculo para esto.')],
      options: [
        { text: 'Dásela. Me quedo a tu lado mientras corta.', posture: 'A', goto: 'end',
          run: [I('¿Al lado? ¿Sin cerca en el medio?'), { wait: 0.8 }, I('…Quédate. Pero no tan cerca.')] },
        { text: 'No hay cálculo. Hay que dársela igual.', posture: 'E', goto: 'end',
          run: [I('Me gustaba más cuando todo tenía cálculo.'), { wait: 0.8 }, I('…Igual. Está bien. Igual.')] },
        { text: '(Esperar en silencio a que decida él.)', silent: true, posture: 'P', goto: 'end',
          run: [{ wait: 2 }, I('Nadie me apura. Qué raro.'), { wait: 1 }, I('…Lo decido yo, entonces.')] },
      ],
    },
    despues: {
      options: [
        { text: '¿Cómo estás?', run: [I('Mejor de lo calculado. Y eso que no lo calculé.')] },
        { text: 'Me voy.', goto: 'end', run: [I('Ve. Ya sé que vuelves. Lo calculé. Más o menos.')] },
      ],
    },
    pata: {
      run: [
        I('Déjame ver.'),
        { wait: 0.6 },
        I('…Ni un milímetro de error. ¿Quién hizo esto?'),
        'Creo que la del hacha.',
        I('Imposible. Ella destruye.'),
        { wait: 0.8 },
        I('…Ella destruye, ¿no?'),
        { sfx: 'candado' }, { wait: 0.5 }, { sfx: 'candado' }, { wait: 0.5 }, { sfx: 'candado' },
        { set: 'cerca_abierta' },
        I('Pasa. Pero no toques nada.'),
        // se corre a un costado del portón abierto, sin dejar de estar cerca
        { fx: 'fadeOut', dur: 0.25 },
        { place: 'ingeniero', room: 'taller', at: [1020, 792], face: 'left' },
        { fx: 'fadeIn', dur: 0.35 },
        { anim: 'ingeniero', name: 'medir' },
        { note: 'cerca', text: 'La pata de mesa perfecta la hizo la leñadora. El ingeniero abrió la cerca.', cat: 'pista' },
      ],
      next: 'end',
    },
  },
};
