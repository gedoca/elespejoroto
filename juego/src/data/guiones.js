// Guiones con nombre, que se usan desde varios lugares: { script: 'lenadora_muelle' }.
// Textos del guion v1 (claude/guion-demo.md). Lo marcado [propuesta] no está en el guion.

const L = (text, emo) => ({ say: 'lenadora', text, emo });
const I = (text, emo) => ({ say: 'ingeniero', text, emo });
const C = (text, emo) => ({ say: 'cantante', text, emo });
const nota = (note, text, cat) => ({ note, text, cat });

export const GUIONES = {
  // ------------------------------------------------------------ la leñadora ve lo que hizo (en la orilla)
  // Los vecinos no caminan de sala en sala: cuando aceptan ir, aparecen en el lugar nuevo (comando llevar).
  // Queriendo ayudar, te hace leña la rama del mástil. Ni lo registra.
  ayuda_destructiva: [
    { say: 'lenadora', text: '¿Esa rama? ¡Te ayudo!' },
    { sfx: 'hacha' }, { wait: 0.25 }, { sfx: 'hacha' }, { wait: 0.25 }, { sfx: 'hacha' }, { fx: 'shake', dur: 0.2, amp: 2 },
    { set: 'rama_cortada' }, { add: 'lena' },
    { say: 'lenadora', text: '¡Listo! ¿Viste qué rápido?' },
    '…Era para el mástil.',
    { say: 'lenadora', text: '¡Ahora es leña! Sirve igual. Todo sirve para algo.' },
    { say: 'interior', text: 'Me ayudó. Y me dejó sin mástil. Ni se dio cuenta.', emo: 'pensando' },
    { note: 'sin_mastil', text: 'La leñadora me hizo leña la rama del mástil. Necesito otro mástil.', cat: 'tarea' },
  ],
  // La pausa: después de "¿Qué cortaste anoche?" no contesta. El protagonista se sienta y no hace nada.
  pausa_lenadora: [
    { wait: 1 },
    'No sé qué decirle.', { say: 'interior', text: 'Quizás no hay que decir nada. Quizás hay que dejar de hacer.', emo: 'pensando' },
    { call: 'noHacer' },
    { set: 'lenadora_paro' }, { anim: 'lenadora', name: 'idle' }, { wait: 1.5 },
    // el vacío
    { say: 'lenadora', text: '…' }, { wait: 1 },
    { say: 'lenadora', text: '¿Qué es esto?' },
    { say: 'lenadora', text: 'Esto es horrible. No pasa nada.' },
    { say: 'lenadora', text: 'Siento un hueco acá. Como si me hubiera olvidado de algo.' },
    'Quedémonos un poco más.', { wait: 2 },
    // y en el silencio, ve
    { say: 'lenadora', text: '…Los tocones.' }, { wait: 0.8 },
    { say: 'lenadora', text: 'Son muchos. ¿Siempre fueron tantos?' },
    { say: 'lenadora', text: 'Y el árbol grande. El de la sombra.' }, { wait: 1 },
    { say: 'lenadora', text: '¿Yo hice todo esto?' }, { wait: 1.2 },
    { say: 'lenadora', text: 'Los tocones siguen. Salen del bosque. Quiero ver hasta dónde llegan.' },
    { script: 'llevar_lenadora' },
  ],
  llevar_lenadora: [
    { llevar: 'lenadora', a: 'orilla', at: [700, 860], face: 'left', prota: [980, 900], protaFace: 'left' },
    { script: 'lenadora_muelle' },
  ],
  // El encuentro: el ingeniero aceptó ir al bosque. Se ven por primera vez.
  encuentro_bosque: [
    { llevar: 'ingeniero', a: 'bosque', at: [1520, 900], face: 'left', prota: [1660, 790], protaFace: 'left' },
    { wait: 0.3 },
    { face: 'ingeniero', dir: 'left' },
    { say: 'ingeniero', text: '¡Mira esto! ¡Medio bosque! ¡Sin ningún criterio!' },
    { anim: 'lenadora', name: 'idle' },
    { face: 'lenadora', dir: 'right' },
    { say: 'lenadora', text: '¡Mira quién bajó! ¿Viniste a dibujarme?' },
    { say: 'ingeniero', text: 'Vine a comprobar que destruyes todo.' },
    { say: 'lenadora', text: '¡Y tú no haces nada!' },
    { say: 'ingeniero', text: '¡Prefiero no hacer nada antes que hacerlo mal!' },
    { fx: 'shake', dur: 0.3, amp: 2 },
    { say: 'lenadora', text: '¡Y yo prefiero hacerlo mal antes que no hacer nada!' },
    { wait: 1.2 },
    { say: 'prota', text: 'Bueno. Por lo menos se hablan.' },
    { set: 'encuentro_bosque' },
    { anim: 'lenadora', name: 'cortar' },
    { say: 'interior', text: 'Él ve lo que ella rompe. Ella no lo ve.', emo: 'pensando' },
    { say: 'interior', text: 'No va a verlo mientras siga cortando.', emo: 'pensando' },
    { note: 'encuentro', text: 'El ingeniero y la leñadora se pelearon. Es la primera vez que se hablan.', cat: 'relato' },
    { note: 'lenadora_ve', text: 'La leñadora no ve lo que hace su hacha. No va a verlo mientras siga cortando.', cat: 'tarea' },
  ],

  lenadora_muelle: [
    { face: 'lenadora', dir: 'left' },
    { anim: 'lenadora', name: 'idle' },
    { wait: 0.6 },
    L('Llegan hasta acá.'), { wait: 0.6 },
    L('Esto…'),
    L('Esto también fue mi hacha.'),
    L('Y el árbol. Y el muelle. Y quién sabe qué más.'),
    { wait: 1 },
    { set: 'lenadora_quieta' }, { anim: 'lenadora', name: 'quieta' }, { sfx: 'hacha' },
    { wait: 1.2 },
    L('Si me quedo quieta, no sé quién soy.'),
    // vuelven al bosque: el segundo movimiento pasa entre los tocones (decisión de German, 2026-12-21)
    { wait: 0.8 }, L('Quiero volver. Quiero sentarme entre lo que corté.'),
    { llevar: 'lenadora', a: 'bosque', at: [1080, 900], face: 'left', prota: [760, 905], protaFace: 'right' },
    { anim: 'lenadora', name: 'quieta' }, { wait: 0.6 },
    { dialogue: 'lenadora', node: 'resiste' },
    { set: 'lenadora_ve' },
    { stat: 'primerAyudado', value: 'lenadora', ifEmpty: true },
    nota('lenadora_falta', 'A la leñadora algo le falta para recordar quién es.', 'pista'),
    L('Había una vez una leñadora que cortaba tan rápido que nunca veía caer los árboles.', 'tierno'),
    L('Un día uno cayó despacio, y ella lo vio. Era el que le daba sombra.', 'tierno'),
    L('Esa tarde se sentó en el sol, por primera vez, y se dio cuenta de que tenía calor.', 'tierno'),
    nota('cuento_lenadora', 'La leñadora: había una vez una leñadora que cortaba tan rápido que nunca veía caer los árboles. Un día uno cayó despacio, y era el que le daba sombra.', 'cuento'),
    { anim: 'prota', name: 'idle' },
    L('Mi fuerza no es para cortar todo. Es para algo. Dime para qué, y la pongo ahí.'),
    { set: 'gesto_fuerza' },
    nota('gesto_fuerza', 'La fuerza al servicio, cuando sabe para qué (de la leñadora).', 'gesto'),
    // la creatividad que nace de la pausa: del árbol que le daba sombra, ve un mástil
    { if: 'flag:rama_cortada', then: ['Para un mástil. El que me hiciste leña.'], else: ['Para un mástil.'] },
    { wait: 1 }, L('…'), { wait: 1.5 },
    L('Ese árbol. El que me daba sombra.'), L('Hay un mástil adentro. Lo estoy viendo.'), { wait: 0.6 },
    { sfx: 'hacha' }, { wait: 0.5 }, { sfx: 'hacha' }, { wait: 0.8 },
    { add: 'mastil' }, { sfx: 'dar' },
    L('Lo que rompí sirve para algo. Si lo miro primero.', 'tierno'),
    { remove: 'lena' },
    // [propuesta] vuelve al bosque a esperar la medida
    L('Me quedo acá. No a cortar: a esperar la medida.'),
    nota('medida', 'La leñadora necesita la medida del ingeniero para cortar los troncos.', 'tarea'),
    { fx: 'fadeOut', dur: 0.6 },
    { place: 'lenadora', room: 'bosque', at: [820, 840], face: 'right' },
    { anim: 'lenadora', name: 'quieta' },
    { fx: 'fadeIn', dur: 0.6 },
  ],
  // Los papeles se devuelven al despedirse (después de que la balsa está lista): es la forma de cerrar y agradecer.
  reconocer_lenadora: [
    'Creo que esto es tuyo.',
    { remove: 'papel_fuerte' }, { sfx: 'dar' }, { wait: 0.5 },
    L('«Me muestro fuerte y siempre ocupada. Si me quedo quieta, no sé quién soy.»'),
    { wait: 0.8 },
    L('Es mi letra. Yo escribí esto. Lo sabía y lo olvidé.'),
    L('Soy la leñadora. Siempre lo fui. Recién ahora sé lo que quiere decir.'),
    'Gracias por cortar a medida.',
    { set: 'reconoce_lenadora' },
    { script: 'cierre' },
  ],

  // ------------------------------------------------------------ el ingeniero confía (en el bosque)
  medida: [
    { wait: 0.4 },
    L('Necesito la medida.'),
    I('…¿Me estás pidiendo algo a mí?'),
    L('Tú tienes los planos. Yo tengo el hacha. Si no me das la medida, vuelvo a cortar como antes.'),
    { dialogue: 'ingeniero', node: 'confiar' },
    I('Igual, primero armo una pieza de prueba. Solo. No toquen nada.'), { call: 'construir' },
    { dialogue: 'ingeniero', node: 'resiste' },
    { script: 'ingeniero_confia' },
  ],
  ingeniero_confia: [
    I('Ciento veinte centímetros. Cada tronco. Ni uno más.'),
    L('¿Ciento veinte?'), { sfx: 'hacha' }, { wait: 0.4 }, L('¿Así?'),
    { wait: 0.8 },
    I('…Perfecto.'),
    I('Me dejaste sin nada que corregir. Qué sensación tan rara.'),
    { set: 'ingeniero_confia' }, { anim: 'ingeniero', name: 'idle' },
    { stat: 'primerAyudado', value: 'ingeniero', ifEmpty: true },
    nota('ingeniero_falta', 'Al ingeniero algo le falta para recordar quién es.', 'pista'),
    I('Había una vez un ingeniero que diseñó el puente más perfecto del mundo. Nunca lo construyó, porque alguien podía cruzarlo mal.', 'tierno'),
    I('Vivió toda la vida de un lado del río, mirando el otro lado. Del otro lado alguien lo saludaba todos los días. Él nunca supo quién era.', 'tierno'),
    nota('cuento_ingeniero', 'El ingeniero: había una vez un ingeniero que diseñó el puente más perfecto del mundo y nunca lo construyó. Del otro lado del río alguien lo saludaba todos los días.', 'cuento'),
    I('Darle algo a otro es como dar un salto. Hay que soltar antes de saber si te van a agarrar.'),
    { set: 'gesto_confiar' },
    nota('gesto_confiar', 'Confiar en otro (del ingeniero).', 'gesto'),
    // [propuesta] el diseño pasa a la bolsa, para armar la balsa
    I('Toma. El diseño de la balsa. Te lo presto.'), { wait: 0.5 }, I('Bueno. Te lo doy.'),
    { add: 'diseno' }, { sfx: 'dar' },
    L('¿A la orilla? Voy. ¡No, espera! Voy… caminando. Despacio.'),
    { anim: 'lenadora', name: 'idle' },
    // los vecinos no caminan: se va con un fundido y queda en la orilla
    { fx: 'fadeOut', dur: 0.4 },
    { place: 'lenadora', room: 'orilla', at: [820, 820], face: 'left' },
    { fx: 'fadeIn', dur: 0.5 },
    { set: 'troncos_en_orilla' },
    nota('troncos', 'Los troncos a medida quedaron en la orilla.', 'tarea'),
  ],
  reconocer_ingeniero: [
    'Creo que esto es tuyo.',
    { remove: 'papel_prolijo' }, { sfx: 'dar' }, { wait: 0.5 },
    I('«Pongo cercas antes de que me dejen afuera.»'),
    { wait: 1 },
    I('Esta letra es mía.'),
    I('Soy el ingeniero. El que diseña, no el que se esconde.'),
    'Gracias por soltar el plano.',
    { set: 'reconoce_ingeniero' },
    { script: 'cierre' },
  ],

  // ------------------------------------------------------------ la cantante suelta (en la glorieta)
  cantante_suelta: [
    { set: 'cantante_suelta' }, { anim: 'cantante', name: 'idle' },
    { wait: 1 },
    C('Tómala. No te la cambio por nada.'), { wait: 0.8 },
    C('Y lo del zapato… no me debes nada. Ni la mirada.'),
    C('Así… soy así. Sin nada en las manos.'),
    'Sigues siendo tú.',
    C('¿Sí?'), { wait: 1 }, C('…Sí. Y ni siquiera me lo tienes que decir.'),
    { stat: 'primerAyudado', value: 'cantante', ifEmpty: true },
    nota('cantante_falta', 'A la cantante algo le falta para recordar quién es.', 'pista'),
    C('Había una vez una cantante que juntaba aplausos en un frasco. Cuando el frasco se llenaba, compraba un frasco más grande.', 'tierno'),
    C('Una noche se le rompió el frasco y los aplausos se fueron volando. Esa noche cantó igual, sola, y fue la primera vez que escuchó su propia voz.', 'tierno'),
    nota('cuento_cantante', 'La cantante: había una vez una cantante que juntaba aplausos en un frasco. Una noche se le rompió, cantó igual, sola, y escuchó su propia voz.', 'cuento'),
    C('Hay cosas que se sostienen mejor con la mano abierta.'),
    C('Y lo que das con la mano abierta no vuelve. Por eso es un regalo.'),
    { wait: 1 },
    // lo que descubre de su oficio: abre a lo que guía en las rocas
    C('Anoche cantaba para alguien que no miraba. Quería que me mirara.'),
    C('Pero una canción no es para que te miren. Es para decir lo que una tiene adentro.', 'tierno'),
    C('Para que alguien se anime. Para que alguien encuentre el camino.', 'tierno'),
    { wait: 0.8 }, C('…Como un faro. Pero con voz.'),
    { wait: 0.8 },
    // ahora sí, lo suyo: unas estrofas de su canción (la canción original del juego)
    C('Me preguntaste si tenía algo mío.'), C('Tengo. Nunca lo canté para nadie.'), { wait: 0.6 },
    C('Es para ti. Bueno… para quien lo necesite.', 'tierno'), { wait: 0.6 },
    { say: 'cantante', text: '♪ ♪ ♪', canto: 'cancion_estrofas' },
    { say: 'interior', text: 'Cierro los ojos. No quiero que termine.', emo: 'tierno' },
    { wait: 1 }, 'Eso… eso era tuyo.', C('Sí.'), C('Y no me lo tienes que devolver.', 'tierno'),
    nota('cantar_para', 'La cantante: canta para expresar, para inspirar, para guiar. No para que la aplaudan.', 'relato'),
    { set: 'gesto_soltar' },
    nota('gesto_soltar', 'Soltar a tiempo, sin esperar nada a cambio (de la cantante).', 'gesto'),
    { add: 'capa' }, { add: 'guirnaldas' }, { sfx: 'dar' },
    nota('capa_guirnaldas', 'La cantante me dio la capa y las guirnaldas.', 'pista'),
  ],
  reconocer_cantante: [
    'Creo que esto es tuyo.',
    { remove: 'papel_adornos' }, { sfx: 'dar' }, { wait: 0.5 },
    C('«Cuando nadie me mira, siento que desaparezco.»'),
    { wait: 0.8 },
    C('Esa soy yo. Con esta letra horrible, llena de adornos.'),
    C('Soy la cantante. Con público o sin él.'),
    C('Canto para que alguien encuentre el camino. Aunque no sepa nunca si lo encontró.'),
    'Gracias por cantar hasta que llegue.',
    { set: 'reconoce_cantante' },
    { script: 'cierre' },
  ],

  // La decisión de irse: la primera vez que alguien cuenta que muchos se fueron a las otras islas
  // y que allá saben más. Desde ahí, la balsa tiene un para qué.
  decide_irse: [
    { if: '!flag:quiere_irse', then: [
      { wait: 0.8 },
      { say: 'interior', emo: 'pensando', text: 'Si los que saben qué pasó están en las otras islas…' },
      'Entonces tengo que ir a las otras islas.',
      { wait: 0.4 },
      'Y nadar ya nadé bastante. Necesito una balsa.',
      { set: 'quiere_irse' },
      { note: 'balsa', text: 'Ir a las otras islas, donde están los que saben qué pasó. Construir una balsa: troncos, algo para atarlos, algo que la empuje.', cat: 'tarea' },
    ] },
  ],

  // devolverlo es el gesto que le abre la cerca: nadie le había devuelto nada
  devolver_destornillador: [
    { if: '!has:farol', then: [
      { say: 'ingeniero', text: '¿Ya? Si no lo usaste.' }, 'Todavía no.', { say: 'ingeniero', text: 'Entonces no me lo des todavía. Úsalo y después.' },
    ], else: [
      'Tome. La punta está limpia.', { remove: 'destornillador' }, { set: 'devolvio_destornillador' },
      { say: 'ingeniero', text: '…' }, { wait: 0.5 },
      { say: 'ingeniero', text: 'La miro igual.' }, { wait: 0.6 },
      { say: 'ingeniero', text: 'Limpia. Y derecha.' },
      { say: 'ingeniero', text: 'Nadie me devuelve nada. Por eso no presto nada.' },
      { say: 'ingeniero', text: 'Bueno. Casi nada.' },
      { say: 'interior', text: 'Ese "casi" es nuevo.', emo: 'pensando' },
    ] },
  ],
  primero_lo_mio: [
    { say: 'ingeniero', text: 'Una pata. Interesante.' },
    { say: 'ingeniero', text: 'Pero antes: tienes algo mío en el bolsillo.' },
    { say: 'ingeniero', text: 'Primero lo mío. Después hablamos de lo tuyo.' },
    { note: 'devolver_destornillador', text: 'El ingeniero quiere su destornillador antes de hablar de nada.', cat: 'tarea' },
  ],

  desatornillar_farol: [
    'A ver…', { sfx: 'candado' }, { wait: 0.4 }, { sfx: 'candado' }, { wait: 0.4 },
    { pick: 'farol' }, 'Tibio. Me gusta.',
    { say: 'interior', text: 'Ahora hay que devolverle esto al ingeniero. Con la punta limpia.', emo: 'pensando' },
    { note: 'devolver_destornillador', text: 'Devolverle el destornillador al ingeniero.', cat: 'tarea' },
  ],

  // Antes de zarpar: siente que tiene que despedirse y no sabe cómo (la pista para devolver los papeles).
  antes_de_zarpar: [
    { wait: 0.8 },
    { say: 'interior', emo: 'pensando', text: 'Antes de subir… siento que tengo que despedirme de cada uno. Cerrar algo.' },
    { say: 'interior', emo: 'pensando', text: 'No sé cómo.' },
    { set: 'cerrar' },
    nota('cerrar', 'Antes de zarpar: despedirme de cada uno. Cerrar algo. No sé cómo.', 'tarea'),
  ],
  // Pista si toca la balsa sin haber cerrado.
  falta_cerrar: [
    { say: 'interior', emo: 'pensando', text: 'Todavía no. Me falta despedirme de alguien.' },
    { if: { not: { any: ['has:papel_prolijo', 'has:papel_adornos', 'has:papel_fuerte', 'flag:reconoce_lenadora', 'flag:reconoce_ingeniero', 'flag:reconoce_cantante'] } },
      then: [{ say: 'interior', emo: 'pensando', text: 'En la plaza había unos papeles con tres letras distintas. ¿Y si fueran de ellos?' }],
      else: [{ say: 'interior', emo: 'pensando', text: 'Tengo algo que no es mío. Creo que es de ellos.' }] },
  ],
  cierre: [
    { if: ['flag:reconoce_lenadora', 'flag:reconoce_ingeniero', 'flag:reconoce_cantante'], then: [
      { wait: 0.8 },
      'Ahora sí.',
      { set: 'cerrado' },
      nota('cerrado', 'Me despedí de los tres. Ya puedo zarpar.', 'tarea'),
    ] },
  ],

  // [MANOS] la convence lo que ella quiere: que la fiesta parezca fiesta, para que venga a verla
  tomar_de_la_pila: [
    C('¡Eso es mío!'),
    'Es de la fiesta. Si vuelve a la plaza, la fiesta va a parecer una fiesta.',
    C('…¿Y vendría gente?'), 'Puede ser.',
    { if: '!flag:dev_copas', then: [{ add: 'copas' }, C('Las copas… bueno. Una fiesta sin copas no es fiesta.')] },
    { if: '!flag:dev_candelabro', then: [{ add: 'candelabro' }, C('El candelabro también. Que haya luz. Que se me vea.')] },
    { if: '!flag:dev_sombreros', then: [{ add: 'sombreros' }, C('¿Los sombreros?'), { wait: 0.6 }, C('…Bueno. Nunca me quedaron bien.')] },
    C('Las guirnaldas no. Las guirnaldas son mías de verdad.'),
  ],

  // [MANOS] la cantante suelta de a poco: primero lo que no es suyo, al final la capa
  devolucion: [
    { if: ['flag:dev_copas', 'flag:dev_candelabro', 'flag:dev_sombreros'],
      then: [
        { wait: 0.4 }, 'Ahora sí parece una fiesta. Sin gente, pero fiesta.',
        { note: 'volver_cantante', text: 'La plaza parece una fiesta otra vez. Contárselo a la cantante.', cat: 'tarea' },
      ],
      else: ['La plaza parece un poco más una fiesta.'] },
  ],

  // ------------------------------------------------------------ la balsa armada y la despedida (en la orilla)
  balsa_armada: [
    { set: 'balsa_lista' }, { sfx: 'hacha' }, { fx: 'shake', dur: 0.3, amp: 2 },
    'Troncos atados, una vela y el diseño del ingeniero.',
    '…Es una balsa. Torcida, pero balsa.',
    nota('balsa_lista', 'La balsa está armada. Tiene dos lugares.', 'tarea'),
    { fx: 'fadeOut', dur: 0.5 },
    { place: 'ingeniero', room: 'orilla', at: [1120, 800], face: 'left' },
    { place: 'cantante', room: 'orilla', at: [1290, 830], face: 'left' },
    { place: 'lenadora', room: 'orilla', at: [960, 860], face: 'left' },
    { place: 'prota', room: 'orilla', at: [640, 820], face: 'right' },
    { fx: 'fadeIn', dur: 0.5 },
    { dialogue: 'despedida' },
  ],
  zarpar: [
    { call: 'mapa' },
    { say: 'cantante', text: '¡Vuelve! ¡Y trae gente!', emo: 'emocionado' },
    { say: 'cantante', text: 'Y escucha. Voy a cantar hasta que llegues.', emo: 'tierno' },
    // su canción, entera, desde la orilla: sigue sonando en la travesía y guía en la niebla
    { cancion: 'cancion_completa.mp3', lejos: true },
    { fx: 'fadeOut', dur: 1 },
    { goto: 'rocas', at: [900, 752], face: 'right', fade: false },
  ],
};
