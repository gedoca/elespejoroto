// El cuaderno por páginas. Lo pendiente va primero; lo que ya se hizo pasa a la última hoja.
//
// HECHO: cuándo una nota deja de estar pendiente (una tarea cumplida, una pista que ya se usó).
// La clave es el id de la nota; el valor, una condición como las del guion.
// Las notas que no están acá no se vencen: los relatos, los cuentos y los misterios de fondo.

const todos = ['flag:reconoce_lenadora', 'flag:reconoce_ingeniero', 'flag:reconoce_cantante'];

export const HECHO = {
  // tareas
  balsa: 'flag:balsa_lista',
  troncos_medida: 'flag:ingeniero_confia',
  medida: 'flag:ingeniero_confia',
  troncos: { any: ['has:troncos', 'has:troncos_atados', 'flag:balsa_troncos'] },
  falta_luz: 'flag:encuentro_bosque',
  ingeniero_bosque: 'flag:encuentro_bosque',
  llevar_lenadora: 'flag:lenadora_ve',
  lenadora_ve: 'flag:lenadora_ve',
  volver_cantante: 'flag:cantante_suelta',
  balsa_lista: 'flag:despedida',
  papeles: todos,
  cerrar: 'flag:cerrado',
  cerrado: 'room:rocas',
  farol_atornillado: 'has:farol',
  devolver_destornillador: 'flag:devolvio_destornillador',
  bosque_zapato: 'flag:zapato_propio',
  devolver_fiesta: ['flag:dev_copas', 'flag:dev_candelabro', 'flag:dev_sombreros'],
  // pistas que ya se usaron
  cerca: 'flag:cerca_abierta',
  muelle_hacha: 'flag:lenadora_ve',
  hacha_vidrio: 'flag:lenadora_ve',
  rastro: 'flag:lenadora_ve',
  sin_mastil: { any: ['has:mastil', 'has:vela', 'flag:balsa_lista'] },
  plano_balsa: 'flag:balsa_lista',
  capa_guirnaldas: 'flag:balsa_lista',
  vela: { any: ['has:vela', 'flag:balsa_vela', 'flag:balsa_lista'] },
  lenadora_falta: 'flag:reconoce_lenadora',
  ingeniero_falta: 'flag:reconoce_ingeniero',
  cantante_falta: 'flag:reconoce_cantante',
};

// Las hojas, en orden. La primera es la que se ve al abrir.
export const HOJAS = [
  { id: 'ahora', titulo: 'Ahora', vacia: 'Nada pendiente. Mira alrededor.' },
  { id: 'dicen', titulo: 'Lo que dicen' },
  { id: 'aprendi', titulo: 'Cuentos y gestos' },
  { id: 'hecho', titulo: 'Ya hecho' },
];
