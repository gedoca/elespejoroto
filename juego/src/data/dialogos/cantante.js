// Diálogo con la cantante (guion v1, sección 4).
// posture: A acercarse · E enfrentar · P apartarse. Se registra, no se ve.

const C = text => ({ say: 'cantante', text });

export default {
  id: 'cantante', actor: 'cantante',
  start: [
    { when: '!flag:conoce_cantante', node: 'primero' },
    { when: 'flag:cantante_suelta', node: 'despues' },
    { when: ['flag:dev_copas', 'flag:dev_candelabro', 'flag:dev_sombreros'], node: 'suelta_manos' },
    { node: 'charla' },
  ],
  nodes: {
    primero: {
      run: [C('¡Al fin! ¡Público!'), C('No te vayas, no te vayas. Primero mírame. Así. Desde ahí. ¿Se ve bien la capa?')],
      options: [
        { text: 'Se ve increíble.', posture: 'A', goto: 'presenta',
          run: [C('¿Verdad? ¡Lo sabía! Bueno, no lo sabía. No sé nada. Pero me lo imaginaba.')] },
        { text: '¿Quién eres?', posture: 'E', goto: 'presenta',
          run: [C('¿Quién soy? ¡Eso es lo que quisiera saber! Pensé que tú me lo ibas a decir.')] },
        { text: '(Mirarla en silencio.)', silent: true, posture: 'P', goto: 'presenta',
          run: [{ wait: 1 }, C('…¿Me estás mirando o me estás juzgando? Porque son cosas distintas. Creo.')] },
      ],
    },
    presenta: {
      run: [
        C('No me acuerdo de nada. Ni mi nombre. Solo sé que canto. Y que esta capa es mía.'),
        C('Y todo esto también. Lo encontré. Así que es mío.'),
        { set: 'conoce_cantante' },
        { wait: 0.6 }, C('Pero ya que tengo público… esto es para ti.'), { wait: 0.6 },
        // una canción de otros: la que siempre gusta
        { say: 'cantante', text: '♪ Ave María, gratia plena… ♪', canto: 'ave_maria' }, { wait: 0.8 },
      ],
      options: [
        { text: 'Muy lindo. Pero… ¿no tienes algo tuyo?', goto: 'charla', run: [
          C('¿Mío?'), { wait: 0.6 },
          C('Las canciones de los demás ya están probadas. Una sabe que gustan.'),
          C('Lo mío… lo mío es otra cosa. Lo mío no se canta así nomás.'),
          { say: 'interior', text: 'Canta lo de otros. Junta lo de otros. ¿Dónde está lo suyo?', emo: 'pensando' },
          { note: 'algo_suyo', text: 'La cantante canta canciones de otros. Lo suyo no se anima a cantarlo.', cat: 'relato' },
        ] },
        { text: '(Aplaudir.)', silent: true, goto: 'charla', run: [
          C('¡Gracias, gracias! Sabía que te iba a gustar. A todos les gusta.'), { wait: 0.8 },
          '…¿Y algo tuyo? ¿No tienes?',
          C('¿Mío?'), { wait: 0.6 }, C('Lo mío no se canta así nomás.'),
          { say: 'interior', text: 'Canta lo de otros. Junta lo de otros. ¿Dónde está lo suyo?', emo: 'pensando' },
          { note: 'algo_suyo', text: 'La cantante canta canciones de otros. Lo suyo no se anima a cantarlo.', cat: 'relato' },
        ] },
      ],
    },
    charla: {
      options: [
        { text: '¿Qué pasó anoche?', run: [
          C('Había una fiesta. La más linda. Yo cantaba lo mejor de mi vida, lo sé, lo siento en la garganta.'),
          C('Y alguien… alguien no estaba mirando.'),
          '¿Quién?',
          C('No sé. Pero la canción era para esa persona. Eso sí lo sé.'),
          { note: 'cancion', text: 'La cantante: «La canción era para alguien que no miraba».', cat: 'relato' },
          C('Y después se fueron todos. En botes, en puertas, en lo que flotara. A las otras islas.'),
          C('Me dejaron sin público. Ellos sabrán por qué. Algo sabían que yo no.'),
          { note: 'fueron_cantante', text: 'La cantante: muchos se fueron anoche a las otras islas. «Algo sabían que yo no».', cat: 'relato' },
          { script: 'decide_irse' },
        ] },
        { text: '¿Qué es todo eso?', run: [
          C('Mis cosas. Las fui juntando. Si algo estaba tirado, nadie lo quería. Ahora lo quiero yo.'),
        ] },
        { text: '¿Conoces a los otros?', run: [
          C('¿El de la cerca? Se esconde y dice que es por los demás. Nunca bajó a escucharme.'),
          C('¿La del hacha? No para nunca. Una vez la vi quieta… ¿o lo soñé?'),
          { note: 'cantante_otros', text: 'La cantante: el de la cerca se esconde; la del hacha no para nunca.', cat: 'relato' },
        ] },
        { text: '¿Me cantas algo tuyo?', when: '!flag:cantante_suelta', run: [
          C('No.'), { wait: 0.6 }, C('…Todavía no. Lo mío no está terminado. Nunca está terminado.'),
          C('¿Otra de las lindas? Tengo muchas.'),
        ] },
        { text: '¿Por qué cantas sola?', run: [
          C('¡No canto sola! Canto para el público que va a venir.'),
          C('Aunque… ¿viste la plaza? Sin copas, sin luz, con las sillas tiradas. Una fiesta medio deprimente.'),
          C('Así nadie va a querer venir a verme.'),
          { note: 'fiesta_triste', text: 'La cantante: la plaza es una fiesta medio deprimente; así nadie va a venir a verla.', cat: 'relato' },
        ] },
        { text: 'Necesito tu capa para una vela.', when: ['flag:vio_plano', 'flag:zapato_propio', '!flag:cantante_suelta'], goto: 'capa' },
        { text: '¿Qué pasó con el espejo de la plaza?', run: [
          C('¿El espejo? Brillaba. Era redondo, creo. Y alto. Más alto que yo con tacos.'),
          C('No me acuerdo de más. Y no me gusta no acordarme.'),
          C('Los que se fueron a las otras islas sí se acordaban de algo. Se les notaba en la cara.'),
          { script: 'decide_irse' },
        ] },
        { text: 'Me voy.', goto: 'end', run: [C('¡Vuelve pronto! ¡Y trae gente!')] },
      ],
    },
    capa: {
      run: [{ if: 'flag:pidio_capa',
        // segundo intento: ella no da la pista (no lo sabe); la voz interior apenas la nombra
        then: [C('Ya te dije. Sin la capa, nadie me reconoce.'),
          { say: 'interior', text: 'Primero debería lograr que suelte lo que no es suyo.', emo: 'pensando' }],
        else: [C('¿Mi capa? ¿MI capa?'), C('Sin la capa, ¿quién me va a reconocer?'),
          { set: 'pidio_capa' },
          C('Ya bastante tengo con esta fiesta que parece un velorio. Así nadie va a venir a verme.'),
          C('Y encima me quieres sacar lo único que brilla.'),
          { say: 'interior', text: 'Si no suelta lo que no es suyo, entiendo que no suelte la capa.', emo: 'pensando' },
          { note: 'devolver_fiesta', text: 'La cantante no suelta la capa. Tampoco suelta lo que juntó de la fiesta.', cat: 'pista' }] }],
      next: 'end',
    },
    // ¿cómo me ves? (después de devolver lo de la fiesta) Hay que acertar tres veces: ni halagar ni criticar, decir lo que se ve
    r1: {
      run: [C('¿Cómo me ves?')],
      options: [
        { text: 'Te ves radiante.', run: [C('¡Lo sabía! ¿Y ahora? ¿Cómo me ves ahora?')] },
        { text: 'Te ves un poco ridícula con tantas cosas.', run: [C('…¿Entonces me voy?'), { wait: 0.6 }, C('No. No me voy. ¿Cómo me ves?')] },
        { text: 'Te veo cansada de cantar para que te miren.', goto: 'r2' },
      ],
    },
    r2: {
      run: [{ wait: 0.6 }, C('…'), C('¿Y ahora? ¿Cómo me ves?')],
      options: [
        { text: 'Te veo con las manos llenas, para no quedarte con las manos vacías.', goto: 'r3' },
        { text: 'Te ves increíble. La mejor de la isla.', run: [C('¡Lo sabía! ¿Y ahora?')] },
        { text: 'Te ves egoísta.', run: [C('…¿Entonces me voy?'), C('No. ¿Cómo me ves?')] },
      ],
    },
    r3: {
      run: [{ wait: 0.6 }, C('Una vez más. La última. ¿Cómo me ves?')],
      options: [
        { text: 'Te veo con miedo de desaparecer si te sacas la capa.', goto: 'soltar', run: [{ wait: 1 }, C('…')] },
        { text: 'Te ves perfecta.', run: [C('¡Lo sabía! ¿Y ahora?')] },
        { text: 'Te ves igual que siempre.', run: [C('…¿Entonces me voy?'), C('No. ¿Cómo me ves?')] },
      ],
    },
    // ya le dijiste lo que ves; ahora hablan de dar
    soltar: {
      run: [C('Nadie me había dicho eso.'), { wait: 0.6 },
        C('¿Y entonces qué? ¿Te doy la capa y listo? Si doy algo, me tienen que dar algo. Así funciona. Si no, lo perdí.'),
        C('Eso lo sé aunque no me acuerde de nada.')],
      options: [
        { text: '¿Y cuando cantas? ¿Qué te dan?', goto: 'soltar2', run: [
          C('Aplausos. Miradas. Que se queden.'), '¿Y si no te dan nada?',
          C('Entonces canté para nada.'), { wait: 1 }, '¿Para nada, o para nadie?', { wait: 1 }, C('…')] },
        { text: '¿Puedes cantar con las manos llenas?', goto: 'soltar2', run: [
          C('Claro que puedo. Mira.'), { wait: 0.8 },
          C('…Bueno. Con las manos llenas no puedo hacer los gestos.'),
          C('Las cantantes cantan con las manos abiertas. Así.'), { wait: 0.8 }, C('…Abiertas.')] },
        { text: '(Mostrarle las manos vacías.)', silent: true, goto: 'soltar2', run: [
          { wait: 1 }, C('¿Qué es eso? ¿Un truco?'), 'No tengo nada.',
          C('¿Y no te da miedo?'), 'Un poco. Pero así puedo agarrar lo que venga.', { wait: 1 }, C('…')] },
      ],
    },
    soltar2: {
      run: [C('Lo que tengo en las manos, lo sé tener. Lo que doy, no sé adónde va.')],
      next: 'resiste',
    },
    // la plaza ya parece una fiesta: no vino nadie
    suelta_manos: {
      run: ['La plaza ya parece una fiesta. Con copas, con luz, con sombreros.',
        C('¿Y? ¿Vino alguien?'), 'Todavía no.', { wait: 1.2 },
        C('…Devolví todo para que vinieran.'), C('Y no vino nadie. Qué mal negocio.'), { wait: 0.8 }],
      // y ahora que no hay nada que mirar alrededor, pregunta por ella
      next: 'r1',
    },
    // EL SEGUNDO MOVIMIENTO: una resistencia clara. Las tres respuestas la destraban; la elegida se registra.
    resiste: {
      run: [{ wait: 0.8 }, C('Si te doy la capa, armas tu balsa y te vas.'),
        C('Me quedo sin capa y sin la única persona que me miró. ¿Y yo qué gano?')],
      options: [
        { text: 'Me quedo un rato más. Canta, que te escucho.', posture: 'A', goto: 'end',
          run: [C('¿Aunque después te vayas?'), 'Aunque después me vaya.', { wait: 0.6 },
            { say: 'cantante', text: 'La, la, laaa…', canto: 'canto_escala_1' }, { wait: 1 },
            C('…Canté sabiendo que te ibas. Y canté igual.'), { script: 'cantante_suelta' }] },
        { text: 'Nada. No ganas nada.', posture: 'E', goto: 'end',
          run: [C('Qué manera de decir las cosas.'), { wait: 1 }, C('…Nada.'), { wait: 0.8 },
            C('Nada. Y no se acaba el mundo.'), { script: 'cantante_suelta' }] },
        { text: '(Dar un paso atrás y esperar.)', silent: true, posture: 'P', goto: 'end',
          run: [{ wait: 1.5 }, C('¿No me vas a pedir nada? ¿No me vas a ofrecer nada?'), { wait: 1.2 },
            C('…Entonces es mío decidirlo. Sin trato.'), { script: 'cantante_suelta' }] },
      ],
    },
    despues: {
      options: [
        { text: '¿Cómo estás?', run: [C('Liviana. Rarísimo. Canto mejor.'), C('Canto y no cuento quién me mira. Antes contaba.')] },
        { text: 'Me voy.', goto: 'end', run: [C('¡Vuelve! Con público o sin él.')] },
      ],
    },
    zapato: {
      run: [
        C('¡Un zapato! Lo quiero. Bueno, en realidad tengo uno igualito…'),
        { wait: 0.5 },
        C('No, igualito no. Este es más chico.'),
        C('Te cambio. El mío por el tuyo. Es un gran negocio. Para mí.'),
        { remove: 'zapato_ajeno' }, { sfx: 'dar' }, { wait: 0.3 },
        { add: 'zapato_propio' }, { set: 'zapato_propio' },
        'Me queda perfecto.',
        C('¿Ves? Te hice un favor. Ahora me debes una mirada.'),
        { note: 'zapato', text: 'Mi otro zapato estaba en la pila de la cantante. Estuve en la fiesta.', cat: 'pista' },
      ],
      next: 'end',
    },
  },
};
