// Las placas de los créditos, en orden. Se ven después de "CONTINUARÁ", mientras suena la canción instrumental.
// fondo: una ilustración · foco: hacia dónde se acerca la imagen · figura: un personaje parado al lado del texto.
// lineas: [oficio, nombre]. Una línea con el nombre vacío no se muestra: se completa cuando se sepa quién es.

export const PLACAS = [
  { fondo: 'arte/portada.jpg', foco: '50% 40%', titulo: true },
  { fondo: 'arte/plaza.jpg', foco: '50% 40%', lineas: [['Idea, historia y dirección', 'German Doin']] },
  { fondo: 'arte/escenario.jpg', foco: '50% 45%', figura: 'arte/personajes/cantante_despues.png',
    lineas: [['Canción original', 'Alegra'], ['La voz de la cantante', 'Alegra']] },
  { fondo: 'arte/taller.jpg', foco: '35% 45%', figura: 'arte/personajes/ingeniero_despues.png',
    lineas: [['La voz del ingeniero', ''], ['La voz de la leñadora', ''], ['La voz de la barquera', ''],
      ['Tu voz', 'Una inteligencia artificial.\nEs la única que no recuerda quién es.']] },
  { fondo: 'arte/bosque.jpg', foco: '55% 45%', figura: 'arte/personajes/lenadora_despues.png',
    lineas: [['Ilustraciones', 'Dirigidas por German Doin,\nhechas con Adobe Firefly y Gemini'], ['Programación', 'Hecha con Claude']] },
  { fondo: 'arte/rocas.jpg', foco: '80% 25%', lineas: [['Inspirado en', 'Claudio Naranjo\ny su libro «27 personajes en busca del ser»']] },
  { fondo: 'arte/flotando.jpg', foco: '50% 30%', lineas: [['Dedicado a', 'los niños y adolescentes que están empezando a conocerse,\ny a los que llevamos adentro']] },
  { fondo: 'arte/orilla.jpg', foco: '60% 30%', lineas: [['Gracias', 'a quienes colaboran para que esta historia siga,\ny a ti, por jugar']] },
];
