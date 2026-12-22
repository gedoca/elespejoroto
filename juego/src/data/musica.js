// La música del juego sale de una sola canción: la canción original de la cantante,
// compuesta por Cintia (Alegra) para la historia. De ella salen los motivos que acompañan cada escenario.
//
// Cada escenario tiene su cortina en loop. Al cambiar de escenario se funde con la siguiente;
// si dos escenarios usan el mismo archivo, la música sigue sin cortarse.
// Para sumar una pista: poner el archivo en musica/ y escribir su nombre acá. null = sin música.
// Desde un guion: { music: 'tension.mp3' } · { music: null } · { music: 'sala' } (vuelve a la del escenario).
//
// La canción entera (no en loop) se pide con { cancion: 'cancion_completa.mp3', lejos: true }: suena por
// encima de los escenarios hasta terminar, y después vuelve la cortina. { esperarCancion: 300 } espera a que termine.
//
// Cómo se escucha la canción a lo largo de la demo:
//   1. Primer encuentro: la cantante canta un Ave María (de otros). Sonido ave_maria (src/engine/Audio.js).
//   2. Al soltar la capa: unas estrofas de su canción. Sonido cancion_estrofas.
//   3. Al zarpar: la canción completa, desde la orilla, durante la travesía y la niebla (cancion_completa.mp3).
//   4. Créditos: la canción completa, instrumental (MUSICA_CREDITOS).
//   Y los motivos: fragmentos de la misma melodía, instrumentales, uno por escenario.

export const MUSICA = {
  mar: null,        // el recuerdo y el naufragio · motivo_mar.mp3: la melodía apenas insinuada, como un recuerdo
  orilla: null,     // motivo_orilla.mp3: calma, olas; la primera frase de la canción, lenta
  plaza: null,      // motivo_plaza.mp3: la fiesta rota, la melodía en una caja de música desafinada
  escenario: null,  // la glorieta de la cantante · motivo_glorieta.mp3: la melodía teatral, demasiado adornada
  taller: null,     // motivo_taller.mp3: la melodía medida, en pulso exacto, casi mecánica
  bosque: null,     // motivo_bosque.mp3: la melodía con ritmo de hachazo, que no para
  rocas: null,      // la travesía: suena la canción completa (no hace falta motivo; si termina antes, motivo_rocas.mp3)
  faro: null,       // motivo_faro.mp3: la melodía en tono menor, amenazante
};

// La canción del juego, instrumental, para la pantalla final y los créditos.
export const MUSICA_CREDITOS = null; // 'cancion_instrumental.mp3'
