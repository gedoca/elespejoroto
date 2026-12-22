// La despedida en la orilla (guion v1, sección 9). Diálogo de grupo: la postura se registra a nombre de "grupo".

const L = (text, emo) => ({ say: 'lenadora', text, emo });
const I = (text, emo) => ({ say: 'ingeniero', text, emo });
const C = (text, emo) => ({ say: 'cantante', text, emo });

export default {
  id: 'despedida', actor: null, postureOf: 'grupo',
  start: 'discusion',
  nodes: {
    discusion: {
      run: [
        I('Dos lugares. Uno es tuyo. El otro…'),
        L('¡Mío! Alguien tiene que remar.'),
        C('¿Remar? Alguien tiene que llegar a las otras islas y presentarse. Con estilo.'),
        I('Alguien tiene que llevar el plano. Y el plano no se presta.'),
        L('¡Recién lo prestaste!'),
        I('Fue una excepción. Ya me arrepentí un poco.'),
        C('¡Las otras islas tienen que verme!', 'grita'),
        L('¡Yo no aguanto quedarme quieta en esta isla!', 'grita'),
        I('¡Y yo no aguanto que ustedes dos se queden solos con mis planos!', 'enojado'),
        { fx: 'shake', dur: 0.4, amp: 2 },
        C('¡Tú decides!'), L('¡Eso!'), I('Eso.'),
      ],
      next: 'elegir',
    },
    elegir: {
      options: [
        { text: 'Que venga la leñadora.', posture: 'A', run: [C('¿Y yo?'), I('¿Y yo?'), L('¿Y si me eliges porque no te importan los otros?')] },
        { text: 'Que venga el ingeniero.', posture: 'A', run: [L('¿Y yo?'), C('¿Y yo?'), I('¿Y si me voy y ellos rompen todo?')] },
        { text: 'Que venga la cantante.', posture: 'A', run: [I('¿Y yo?'), L('¿Y yo?'), C('¿Y si allá nadie me mira?')] },
        { text: 'No voy a elegir yo. Decidan ustedes.', posture: 'P', goto: 'decision' },
        { text: '¿Y quién se queda a cuidar la isla?', posture: 'E', goto: 'decision' },
      ],
    },
    decision: {
      run: [
        { wait: 2.5 },
        L('Yo me quedo. Hay un muelle que rearmar. Y esta vez sé para qué corto.', 'tierno'),
        I('Yo me quedo.'), { face: 'ingeniero', to: 'actor:prota' },
        I('Te dejo ir. Eso también es confiar, supongo. Me duele un poco.', 'triste'),
        C('Yo me quedo. Me cuesta. Pero si te agarro muy fuerte, no te vas nunca. Y tienes que irte.', 'rie y llora'),
        I('Entonces está decidido.'),
        L('¿Lo decidimos los tres?'),
        C('Es la primera vez.', 'emocionado'),
        I('Que yo recuerde. Que no es mucho.'),
        { note: 'lugar_libre', text: 'La balsa tiene un lugar libre. Alguien va a necesitarlo.', cat: 'pista' },
        // los regalos para el viaje
        I('El plano del paso entre las rocas. Y esto.'),
        I('El mapa de las islas cercanas. Lo dibujé yo, aunque no me acuerdo cuándo. Es una copia. El original me lo quedo.'),
        { add: 'plano_rocas' }, { add: 'mapa' }, { sfx: 'dar' },
        '¿Qué hay en las otras islas?',
        I('Según el mapa: un faro, una feria y una cuesta. Según mi memoria: nada. Confía en el mapa.'),
        C('Cuando haya niebla, escucha. Voy a cantar desde aquí hasta que llegues.', 'tierno'),
        C('No para que me mires. Para que encuentres el paso.', 'tierno'),
        { set: 'cancion' },
        L('Lo tallé yo. A medida.', 'tierno'),
        { add: 'remo' }, { sfx: 'dar' },
        { set: 'despedida' },
        { note: 'regalos', text: 'Para el viaje: el plano de las rocas, el mapa de las islas, el remo de la leñadora y la canción de la cantante.', cat: 'pista' },
        { script: 'antes_de_zarpar' },
      ],
      next: 'end',
    },
  },
};
