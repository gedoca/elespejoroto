// Los personajes. `voz` apunta al perfil de voz (voces.js) que se le pide a la IA de voces.
// El dibujo es un títere en piezas: su aspecto está en titeres.js. Alternativa, una hoja de cuadros (`sprite`):
//   sprite: { src: 'arte/cantante.png', fw: 48, fh: 96, anims: { idle: {row:0, frames:4, fps:4}, walk: {row:1, frames:8, fps:10}, talk: {row:2, frames:4, fps:8} } }
// `interact` define qué pasa al mirar, tocar, hablar o usar un objeto con el personaje.
//   con: { zapato_ajeno: [...], _: [...] }   ( _ = cualquier otro objeto)

export const PERSONAJES = {
  prota: {
    name: 'Tú', color: '#f2ecd8', voz: 'prota', speed: 288,
    imagenes: [{ src: 'arte/personajes/prota_quieto.png' }],
    oculto: { any: ['flag:toma_propia', 'flag:contrapicado'] },
    hablar: { src: 'arte/personajes/prota_habla.png', frames: 4, fps: 8, alto: 1.0, orden: [0, 1, 2, 1, 2, 1, 0, 3, 3, 1, 2, 1] },
    caminar: { src: 'arte/personajes/prota_camina.png', frames: 8, ciclo: 1.3, alto: 1.03 },
    // sentado en un tocón (el segundo movimiento con la leñadora) y remando en la balsa (las rocas)
    acciones: {
      sentado: { src: 'arte/personajes/prota_sentado.png', frames: 4, fps: 0.7, alto: 0.8, mantener: true, orden: [0, 0, 1, 0, 0, 2, 0, 0, 1, 3, 3, 0] },
      remar: { src: 'arte/personajes/prota_rema.png', frames: 8, fps: 5, alto: 1.35, mantener: true },
    },
    start: { room: 'mar', at: [960, 800], face: 'right' },
  },
  voz: { name: 'Voz', color: '#c9d4f2', voz: 'voz', narrator: true },
  interior: { name: 'Voz interior', color: '#d9cff5', voz: 'interior', narrator: true },

  cantante: {
    name: 'La cantante', color: '#f0a3c8', voz: 'cantante', speed: 240,
    imagenes: [{ src: 'arte/personajes/cantante_despues.png', when: 'flag:cantante_suelta' }, { src: 'arte/personajes/cantante.png' }],
    hablar: [{ src: 'arte/personajes/cantante_despues_habla.png', frames: 4, fps: 8, orden: [0, 1, 2, 1, 2, 1, 0, 3, 3, 1, 2, 1], when: 'flag:cantante_suelta' }, { src: 'arte/personajes/cantante_habla.png', frames: 4, fps: 8, orden: [0, 1, 2, 1, 2, 1, 0, 3, 3, 1, 2, 1] }],
    acciones: { posar: { src: 'arte/personajes/cantante_posar.png', frames: 6, fps: 1.6, alto: 1.05, when: '!flag:cantante_suelta' } },
    caminar: { src: 'arte/personajes/cantante_camina.png', frames: 8, fps: 9, alto: 1.0, when: '!flag:cantante_suelta' },
    start: { room: 'escenario', at: [880, 690], face: 'right', anim: 'posar' },
    approach: [1080, 880],
    interact: {
      mirar: [{ cycle: 'mirar_cantante', of: [
        ['Una mujer con una capa bordada enorme. Ensaya una pose. Para nadie.'],
        ['Sigue posando. Creo que la pose es para mí.'],
      ] }],
      tocar: [{ say: 'cantante', text: '¡Sin tocar! Se mira, no se toca. Bueno, un poquito sí. No. No.' }],
      hablar: [{ dialogue: 'cantante' }],
      con: {
        zapato_ajeno: [{ dialogue: 'cantante', node: 'zapato' }],
        farol: [{ say: 'cantante', text: '¡Luz! Ponlo aquí, apuntándome. No, más. Ahí.' }, { wait: 0.4 }, { say: 'cantante', text: '…Ahora no veo nada.' }],
        pata: [{ say: 'cantante', text: '¿Un micrófono? Ah, no. Una pata.' }, { say: 'cantante', text: 'Igual me la quedo.' }, 'Mejor no.'],
        papel_prolijo: [{ say: 'cantante', text: 'Qué letra tan fea. No es mía. Yo escribiría con más adornos.' }],
        papel_fuerte: [{ say: 'cantante', text: 'Qué letra tan fea. No es mía. Yo escribiría con más adornos.' }],
        papel_adornos: [{ if: ['flag:cerrar', '!flag:reconoce_cantante'], then: [{ script: 'reconocer_cantante' }],
          else: [{ say: 'cantante', text: 'Qué letra tan… linda. Llena de adornos.' }, { say: 'cantante', text: 'No sé de quién es. Pero tiene buen gusto.' }] }],
        _: [{ say: 'cantante', text: 'Si me lo regalas, lo pongo en la pila. Si no, no me lo muestres.' }],
      },
    },
  },

  ingeniero: {
    name: 'El ingeniero', color: '#9fd3e8', voz: 'ingeniero', speed: 200,
    imagenes: [{ src: 'arte/personajes/ingeniero_despues.png', when: 'flag:ingeniero_confia' }, { src: 'arte/personajes/ingeniero.png' }],
    hablar: [{ src: 'arte/personajes/ingeniero_despues_habla.png', frames: 4, fps: 8, orden: [0, 1, 2, 1, 2, 1, 0, 3, 3, 1, 2, 1], when: 'flag:ingeniero_confia' }, { src: 'arte/personajes/ingeniero_habla.png', frames: 4, fps: 8, orden: [0, 1, 2, 1, 2, 1, 0, 3, 3, 1, 2, 1] }],
    acciones: { medir: { src: 'arte/personajes/ingeniero_medir.png', frames: 6, fps: 2.2, alto: 1.04, when: '!flag:ingeniero_confia' } },
    caminar: { src: 'arte/personajes/ingeniero_camina.png', frames: 8, fps: 9, alto: 1.0, when: '!flag:ingeniero_confia' },
    // pegado al portón, del lado de adentro: el portón le tapa las piernas
    start: { room: 'taller', at: [880, 792], face: 'left', anim: 'medir' },
    approach: [760, 860],
    interact: {
      mirar: [{ if: 'flag:cerca_abierta',
        then: ['Mide todo dos veces. Después lo mide una tercera, por las dudas.'],
        else: ['Un hombre mide algo con mucho cuidado, detrás de una cerca con tres candados. No levanta la vista.'] }],
      tocar: [{ say: 'ingeniero', text: 'No.' }, 'Ni siquiera había estirado la mano.', { say: 'ingeniero', text: 'Ibas a estirarla. Lo calculé.' }],
      hablar: [{ dialogue: 'ingeniero' }],
      con: {
        pata: [{ if: 'flag:cerca_abierta', then: [{ say: 'ingeniero', text: 'Ya la vi. Sigue siendo perfecta. Me sigue molestando.' }],
          else: [{ if: 'has:destornillador', then: [{ script: 'primero_lo_mio' }], else: [{ dialogue: 'ingeniero', node: 'pata' }] }] }],
        destornillador: [{ script: 'devolver_destornillador' }],
        zapato_ajeno: [{ say: 'ingeniero', text: 'Un zapato. Talla treinta y nueve. No me lo voy a poner. ¿Para qué me lo das?' }],
        papel_adornos: [{ say: 'ingeniero', text: 'No es mi letra. Mi letra es más… recta.' }],
        papel_fuerte: [{ say: 'ingeniero', text: 'No es mi letra. Mi letra es más… recta.' }],
        papel_prolijo: [{ if: ['flag:cerrar', '!flag:reconoce_ingeniero'], then: [{ script: 'reconocer_ingeniero' }],
          else: [{ say: 'ingeniero', text: '…Esta letra es muy recta.' }, { say: 'ingeniero', text: 'Demasiado recta para ser de alguien de esta isla.' }] }],
        farol: [{ say: 'ingeniero', text: 'Un farol. Útil. Si alguien fuera a algún lado. Yo no voy a ningún lado.' }],
        _: [{ say: 'ingeniero', text: 'No toco nada de nadie. Así nadie toca nada mío.' }],
      },
    },
  },

  lenadora: {
    name: 'La leñadora', color: '#c6f28a', voz: 'lenadora', speed: 340,
    imagenes: [{ src: 'arte/personajes/lenadora_despues.png', when: 'flag:lenadora_quieta' }, { src: 'arte/personajes/lenadora.png' }],
    hablar: [{ src: 'arte/personajes/lenadora_despues_habla.png', frames: 4, fps: 8, orden: [0, 1, 2, 1, 2, 1, 0, 3, 3, 1, 2, 1], when: 'flag:lenadora_quieta' }, { src: 'arte/personajes/lenadora_habla.png', frames: 4, fps: 8, orden: [0, 1, 2, 1, 2, 1, 0, 3, 3, 1, 2, 1] }],
    acciones: { cortar: { src: 'arte/personajes/lenadora_cortar.png', frames: 6, fps: 7, alto: 1.28, when: '!flag:lenadora_quieta' } },
    caminar: { src: 'arte/personajes/lenadora_camina.png', frames: 8, fps: 12, alto: 1.0, when: '!flag:lenadora_quieta' },
    start: { room: 'bosque', at: [1180, 860], face: 'left', anim: 'cortar' },
    interact: {
      mirar: [{ if: 'flag:lenadora_ve', then: ['Está quieta. Las manos le quedan raras sin el hacha.'], else: [{ once: 'mirar_hacha', then: [
        'Una mujer corta sin parar. El hacha tiene astillas brillantes.',
        'De vidrio.',
        { note: 'hacha_vidrio', text: 'La leñadora tiene vidrio en el hacha.', cat: 'pista' },
      ], else: ['Sigue cortando. No para ni para respirar. Respira cortando.'] }] }],
      tocar: [{ say: 'lenadora', text: '¡Cuidado! ¡Que corto!' }, 'Siempre está cortando.'],
      hablar: [{ dialogue: 'lenadora' }],
      con: {
        pata: [{ say: 'lenadora', text: '¡Ah! Esa la hice yo. Creo. Me salió bien, ¿no?' }, { say: 'lenadora', text: 'No importa. ¡A cortar!' }],
        papel_fuerte: [{ if: ['flag:cerrar', '!flag:reconoce_lenadora'], then: [{ script: 'reconocer_lenadora' }],
          else: [{ say: 'lenadora', text: '¿Un papel? ¿Se corta? No. Esa letra es fuerte, eso sí.' }] }],
        farol: [{ say: 'lenadora', text: '¿Luz? Yo corto igual con luz o sin luz.' }],
        _: [{ say: 'lenadora', text: '¿Eso se corta? ¡Dámelo!' }, 'Mejor me lo quedo.'],
      },
    },
  },

  barquera: {
    name: 'La barquera', color: '#ffe9a8', voz: 'barquera',
    start: { room: null, at: [960, 800] },
  },
};
