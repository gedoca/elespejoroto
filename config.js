// Lo único que hay que completar para publicar la página. Lo que está vacío no se muestra o aparece como "pronto".
// Si el juego (juego/src/config.js) ya tiene la planilla o el usuario de paypal.me, la página los toma de ahí.
window.PAGINA = {
  // Dónde está el juego en la web propia (una carpeta al lado de esta página). El motor no se toca.
  juego: 'juego/',

  // EL LANZAMIENTO. Vacío: la portada dice "Muy pronto". Con una fecha muestra la cuenta regresiva (hora de Bogotá, -05:00).
  // Ejemplo: '2026-12-31T18:00:00-05:00'. Al llegar a cero el juego no aparece solo:
  // para mostrarlo en la página, poner demoAbierta en true. Mientras tanto se juega solo entrando a /juego/.
  lanzamiento: '',
  demoAbierta: false,

  paypalMe: '',      // tu usuario de paypal.me, sin el https. Ejemplo: 'miusuario'
  paypalCorreo: 'germandoin@gmail.com', // la cuenta de PayPal que recibe los aportes. Se usa si paypalMe está vacío
  montos: [5, 10, 20, 50],
  moneda: 'USD',

  // La barra de recaudación. Se actualiza a mano: cambiar "recaudado" (en dólares) y la fecha.
  recaudado: 0,
  actualizado: '21 de diciembre de 2026',
  // Las metas, de menor a mayor. Montos propuestos por Claude, a confirmar.
  metas: [
    { monto: 500, titulo: 'La demo con voz y música', texto: 'Las voces de los vecinos, la canción original y la música de cada lugar.' },
    { monto: 2000, titulo: 'La primera isla', texto: 'El Faro se abre, con sus lugares y sus primeros habitantes.' },
    { monto: 5000, titulo: 'El juego completo', texto: 'Las tres islas, los nueve personajes y el final de la historia.' },
    { monto: 8000, titulo: 'Más lejos', texto: 'Versión para las tiendas de Android y iPhone, y traducción al inglés.' },
    { monto: 15000, titulo: 'El camino a los 27', texto: 'Empezamos la segunda parte, con todos los personajes que faltan.' },
  ],

  // Otras maneras de aportar. Con "url" aparece un enlace; con "dato", un texto con botón para copiar.
  // Ejemplo: { nombre: 'Mercado Pago', para: 'Argentina', url: 'https://…' }
  //          { nombre: 'Transferencia', para: 'Colombia', dato: 'la llave o el alias' }
  otros: [],

  planilla: 'https://script.google.com/macros/s/AKfycbxI2QrSXywpeuzU3bgzVsjKsWs1_EyHBRvwsJrVc9QRihN_5ExuTsT6dt_LIrg-zM2iiA/exec',      // la dirección de Apps Script que termina en /exec (la misma del juego)
  contacto: '',      // un correo público, para preguntas y para pedir que se borren los datos
};
