// 0 y 1. El recuerdo que se rompe, y el despertar flotando en el mar (sin balsa: decisión de German, 2026-12-18).
// El protagonista ya está definido: no se elige (decisión de German, 2026-12-18).
// Es una escena sin control: solo guion.

export default {
  id: 'mar', name: 'El mar',
  // después del recuerdo, la toma propia: el protagonista flotando visto desde arriba, que deriva sola
  bg: [{ src: 'arte/flotando.jpg', when: 'flag:despierto', mov: 'flotar' }],
  walk: [[800, 760], [1120, 760], [1120, 860], [800, 860]],
  scale: { y0: 600, s0: 1, y1: 1040, s1: 1.15 },
  hotspots: [],
  onEnter: [{ if: '!flag:intro', then: [
    { fx: 'black' },
    { place: 'prota', room: 'mar', at: [960, 840], face: 'right' },
    { anim: 'prota', name: 'idle' },
    { wait: 0.8 },
    { sfx: 'ola' },
    // su propia voz, desde el sueño (la voz interior con eco). Olvidar es su decisión (decisión de German, 2026-12-21)
    { say: 'interior', text: 'Antes de despertar, intento recordar.', eco: true },
    { say: 'interior', text: '¿Quién era?', eco: true },
    { wait: 0.6 },
    { say: 'interior', text: 'Llevaba ropa de fiesta. Y un solo zapato.', eco: true },
    { wait: 0.8 },
    { say: 'interior', text: '…Mejor no. Mejor olvidarlo todo.', eco: true },
    { wait: 0.3 },
    // el despertar: el ojo que se abre (como en Lost) y la vista desde arriba, flotando
    { set: 'despierto' },
    { set: 'toma_propia' },
    { video: 'video/inicio.mp4' },
    { fx: 'fadeIn', dur: 0.01 },
    { say: 'prota', text: 'Hola. Soy…' },
    { say: 'prota', text: 'Eh.' },
    { say: 'prota', text: 'Ya me va a salir.' },
    { wait: 0.5 },
    { say: 'prota', text: 'Ropa de fiesta. Un zapato. Claramente fue una buena noche. O una muy mala.' },
    { wait: 0.6 },
    { say: 'prota', text: 'El agua refleja la luna. Las estrellas.' },
    { say: 'prota', text: 'A mí, no.' },
    { say: 'prota', text: 'Eso no es normal, ¿verdad?' },
    // las olas lo llevan, despacio, hasta la orilla
    { sfx: 'ola' },
    { wait: 3 },
    { fx: 'fadeOut', dur: 1.2 },
    { set: 'intro' },
    // la segunda toma propia: tendido en la arena, visto desde arriba
    { set: 'toma_arena' },
    { goto: 'orilla', at: [1000, 880], face: 'right', fade: false },
    { fx: 'fadeIn', dur: 1.5 },
    { wait: 1.2 },
    'Arena. Bueno. Es un avance.',
    { fx: 'fadeOut', dur: 0.8 },
    { unset: 'toma_arena' },
    { unset: 'toma_propia' },
    { anim: 'prota', name: 'idle' },
    { fx: 'fadeIn', dur: 1 },
  ] }],
};
