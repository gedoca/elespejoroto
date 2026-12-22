// Las rocas (guion v1, sección 10). Decisión de German (2026-12-19): las opciones son acciones
// concretas, no los nombres de los gestos. Una es el gesto aprendido; otra es una trampa que se
// parece a otro gesto. Al acertar, la voz interior reconoce el gesto y a quién se lo debe.
// Al equivocarse, el protagonista recuerda lo que ese vecino dijo en su momento más hondo:
// esa es la pista, emocional y no técnica.
// [MANOS] la acción correcta pide además un momento de destreza corto.

const destreza = texto => ({ call: 'destreza', texto });
const VI = (text, emo = 'pensando') => ({ say: 'interior', text, emo });
const accion = (text, run, goto) => ({ text, silent: true, run, ...(goto ? { goto } : {}) });

export default {
  id: 'rocas', actor: null,
  start: 'p1',
  nodes: {
    // 1. La roca que traba la balsa: la fuerza, pero puesta al servicio (la leñadora).
    p1: {
      run: ['La balsa se trabó contra una roca. No se mueve.', 'Las olas suben y bajan. Suben y bajan.'],
      options: [
        accion('Golpear la roca con el remo.', [
          { sfx: 'hacha' }, 'La roca ni se entera. El remo sí: se astilló un poco.',
          VI('Pienso en ella cortando tan rápido que nunca veía caer los árboles.'),
          VI('Hasta que cayó el que le daba sombra. La fuerza sola no ve lo que rompe.'),
        ]),
        accion('Saltar al agua y tirar de la balsa.', [
          { fx: 'shake', dur: 0.2, amp: 2 }, 'El agua está helada. La balsa no se mueve. Vuelvo a subir, temblando.',
          VI('«Si me quedo quieta, no sé quién soy», me dijo.'),
          VI('Y yo acá, moviéndome para no pensar. No es más fuerza. Es para qué. Y cuándo.'),
        ]),
        accion('Apoyar el remo en la roca y empujar cuando suba la ola.', [
          destreza('Apoya el remo y empuja cuando la ola levante la balsa.'),
          'Apoyo el remo. Espero la ola. Y empujo, sin golpear.', '…¡Salió!',
          VI('La fuerza, pero puesta al servicio de algo. Eso me lo enseñó ella.', 'tierno'),
        ], 'p2'),
        accion('Esperar a que el mar la saque sola.', [
          'Espero. El mar sube y baja. La balsa cruje contra la roca. Cruje más.',
          VI('Ella se sentó al sol por primera vez y sintió el calor. Pero esto no es sentarse al sol.'),
          VI('Esto es mirar cómo se rompe algo y no hacer nada.'),
        ]),
      ],
    },
    // 2. La niebla: confiar en otro (el ingeniero). La cantante canta desde la orilla.
    p2: {
      run: [{ fx: 'fadeOut', dur: 0.4 }, { set: 'niebla' }, { fx: 'fadeIn', dur: 0.8 },
        'Niebla. No veo nada.', 'Y las rocas no están donde dice el plano.',
        { wait: 0.6 }, 'Desde la isla, muy lejos, llega su canción.'],
      options: [
        accion('Seguir el plano al pie de la letra.', [
          'Remo hacia donde dice el plano… ¡Una roca! La esquivo por un dedo.',
          VI('Él dibujó el puente más perfecto del mundo y nunca lo construyó.'),
          VI('Prefería tener razón en el papel antes que llegar al otro lado. El plano no sabe que hay niebla.'),
        ]),
        accion('Remar con todas mis fuerzas para salir rápido.', [
          { fx: 'shake', dur: 0.3, amp: 3 }, '¡Casi choco!',
          VI('Él subía la cerca cuanto menos veía. Yo remo más fuerte cuanto menos veo.'),
          VI('Es lo mismo: protegerse de no saber.'),
          VI('Y con el ruido de los remos no escucho nada. Alguien está cantando.'),
        ]),
        accion('Dejar de remar hasta que se levante la niebla.', [
          'Dejo el remo. La corriente me lleva igual, despacio, hacia las rocas.',
          VI('Del otro lado del río alguien lo saludaba todos los días. Él nunca supo quién era.'),
          VI('Alguien me está llamando ahora. No quiero quedarme sin saber quién es.'),
        ]),
        accion('Dejar el plano y seguir la voz que canta.', [
          destreza('Sigue la canción: toca cuando la voz suene más cerca.'),
          'Dejo el plano. Sigo su voz.', 'Pasé.',
          VI('Confiar en otro, aunque no lo vea. Eso me lo enseñó él.', 'tierno'),
          VI('Y ella sigue cantando. No sabe que pasé. No me ve. Canta igual.', 'tierno'),
          { wait: 1 }, VI('Cierro los ojos. La escucho.', 'tierno'), { wait: 1.2 },
          VI('Yo sabía. Qué fuerza tiene. Y cuando se conecta con lo suyo… guía.', 'tierno'),
        ], 'p3'),
      ],
    },
    // 3. El remolino: soltar a tiempo (la cantante).
    p3: {
      run: [{ unset: 'niebla' }, '¡Un remolino!', 'La vela se infla y tira de la balsa hacia adentro.'],
      options: [
        accion('Agarrar la soga de la vela con todas mis fuerzas.', [
          'Tiro de la soga y el remolino tira más. Me arden las manos.',
          VI('Ella juntaba aplausos en un frasco. Cuando se llenaba, compraba uno más grande.'),
          VI('Agarrar más fuerte nunca la llenó. Hay cosas que se sostienen mejor con la mano abierta.'),
        ]),
        accion('Remar contra el remolino.', [
          'Remo y remo. El remolino gira igual, como si yo no estuviera.',
          VI('«Si te doy la capa, ¿yo qué gano?», me preguntó, con la capa puesta.'),
          VI('Tenía miedo de dar y quedarse sin nada. Creo que yo también.'),
        ]),
        accion('Tirar la vela al agua.', [
          'La desato… y me freno. Sin vela no llego a ningún lado.',
          VI('Ella no tiró la capa. Me la dio sin pedirme nada, y siguió siendo ella.'),
          VI('Soltar no es tirar. Es abrir la mano un momento.'),
        ]),
        accion('Aflojar la vela un momento.', [
          destreza('Afloja la vela justo cuando el viento empuje.'),
          'Aflojo la capa un momento…', '…y la balsa sale.',
          VI('Soltar a tiempo. Eso me lo enseñó ella.', 'tierno'),
        ], 'end'),
      ],
    },
  },
};
