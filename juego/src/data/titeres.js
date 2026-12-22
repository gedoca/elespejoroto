// El aspecto de cada personaje-títere: proporciones, colores, peinado y lo que lleva en la mano.
// Mientras no haya ilustraciones, el motor dibuja las piezas con estos datos.
// Cuando lleguen las piezas de Firefly, se agrega `piezas`, por ejemplo:
//   piezas: { cabeza: { src: 'arte/cantante/cabeza.png', ancla: [64, 150], ancho: 130 } }
//
// alto, ancho: 1 = proporción base (unos 240 px de alto en la ilustración, a escala 1)
// peinado: corto · largo · flequillo · rapado · afro · trenza · coleta · recogido · calvoLados
// Las condiciones (cuando, manoCuando, encorvado) usan el mismo lenguaje que el guion.

export const ASPECTOS = {
  // El protagonista (decisión de German, 2026-12-18): un solo personaje ya definido, de 18 años,
  // ligero, que no denota género. El rasgo exacto de la cara, el pelo y los colores es propuesta de Claude.
  // Traje de fiesta: chaqueta, faja dorada en X y un solo zapato hasta recuperar el suyo.
  prota: {
    alto: 1.0, ancho: 0.82, piel: '#c99470', pelo: '#2e1f18', peinado: 'flequillo',
    saco: '#2f6f73', pantalon: '#2b2a3a', zapatos: '#2a1c14',
    faja: '#e3b23c', descalzoAtras: true, zapatoRecuperado: 'flag:zapato_propio',
  },
  cantante: {
    alto: 1.04, ancho: 1.05, piel: '#e0a77e', pelo: '#7a2e1c', peinado: 'largo', ojos: 'entrecerrados',
    saco: '#d9c6b0', falda: '#c9b29a', zapatos: '#3b2233',
    capa: { color: '#7a2e5c', borde: '#e0b04a', cuando: '!flag:cantante_suelta' },
  },
  ingeniero: {
    alto: 1.28, ancho: 0.8, piel: '#d8b48f', pelo: '#8d8d8d', peinado: 'calvoLados', anteojos: true, cejas: 'fruncidas',
    saco: '#4c5a70', camisa: '#dfe6ee', pantalon: '#2b2f3a', zapatos: '#151515',
    mano: 'regla', encorvado: '!flag:ingeniero_confia',
  },
  lenadora: {
    alto: 0.98, ancho: 1.38, piel: '#b5835a', pelo: '#a0522d', peinado: 'recogido', cejas: 'fruncidas',
    saco: '#3f6b3a', cuadros: true, pantalon: '#5a3b24', zapatos: '#24170e',
    mano: 'hacha', manoCuando: '!flag:lenadora_quieta',
  },
  barquera: {
    alto: 1.0, ancho: 1.1, piel: '#c79a72', pelo: '#d9d2c3', peinado: 'recogido',
    saco: '#5f6f7a', pantalon: '#2f3b44', zapatos: '#151515', mano: 'farol',
  },
};
