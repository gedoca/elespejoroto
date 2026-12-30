// Lo que se configura una sola vez para publicar el juego en una web propia.
// Mientras un campo esté vacío, el juego funciona igual y no envía nada a ningún lado.

export const CONFIG = {
  // El título del juego: va en la pantalla de inicio, en la pestaña y en la última línea de la pantalla final.
  titulo: 'El espejo roto',

  // El número de versión, chiquito abajo a la derecha de la portada (igual que en src/config.js: subirlo en los dos).
  version: 'v1.02',

  // La web del juego: el botón de la pantalla final lleva a su sección para colaborar.
  web: 'https://elespejorotojuego.com/',

  // La planilla de Google Drive que recibe los contactos, los aportes y las partidas guardadas.
  // Es la dirección de la "aplicación web" de Apps Script (termina en /exec). Ver docs/planilla.md.
  planilla: 'https://script.google.com/macros/s/AKfycbxI2QrSXywpeuzU3bgzVsjKsWs1_EyHBRvwsJrVc9QRihN_5ExuTsT6dt_LIrg-zM2iiA/exec',

  // Los aportes para terminar el juego.
  aportes: {
    montos: [5, 10, 20, 50],     // en dólares; también se puede escribir otro monto, desde el primero
    moneda: 'USD',
    paypalClientId: '',          // el "Client ID" de la app de PayPal (modo live). Con esto, el pago se hace sin salir del juego
    paypalMe: '',                // alternativa más simple: tu usuario de paypal.me (sin el https). Abre PayPal en otra pestaña
    paypalCorreo: 'germandoin@gmail.com', // la cuenta de PayPal que recibe los aportes. Se usa si los dos de arriba están vacíos
  },
};
