// Un lenguaje mínimo de condiciones, para escribir el guion sin programar.
//
//   'has:farol'               tiene el objeto en la bolsa
//   'flag:cerca_abierta'      la bandera está puesta
//   '!flag:cerca_abierta'     cualquier condición se niega con !
//   'mode:manos'              modo de juego elegido: manos · palabra · ambos
//   'manos:lenadora'          este momento se juega con las manos (en 'ambos', los momentos se alternan)
//   'palabra:lenadora'        este momento se juega con la palabra
//   'follows:ingeniero'       ese personaje te sigue
//   'in:ingeniero@bosque'     ese personaje está en esa sala
//   'room:plaza'              estás en esa sala
//   'note:papeles'            esa línea ya está en el cuaderno
//   'talked:cantante'         ya hubo al menos una elección de postura con ese vecino
//
// Una lista es Y:      ['has:farol', 'flag:cerca_abierta']
// { any: [...] } es O.  { not: ... } niega.

export function check(cond, game) {
  if (cond == null) return true;
  if (Array.isArray(cond)) return cond.every(c => check(c, game));
  if (typeof cond === 'object') {
    if (cond.any) return cond.any.some(c => check(c, game));
    if (cond.not) return !check(cond.not, game);
    throw new Error('Condición desconocida: ' + JSON.stringify(cond));
  }
  let s = String(cond).trim();
  let neg = false;
  if (s.startsWith('!')) { neg = true; s = s.slice(1); }
  const i = s.indexOf(':');
  const k = i < 0 ? s : s.slice(0, i);
  const v = i < 0 ? '' : s.slice(i + 1);
  const st = game.state;
  let r;
  switch (k) {
    case 'has': r = st.has(v); break;
    case 'flag': r = !!st.flags[v]; break;
    case 'mode': r = st.mode === v; break;
    case 'manos': r = conManos(st, v); break;
    case 'palabra': r = st.mode === 'todo' || !st.mode ? true : !conManos(st, v); break;
    case 'follows': r = st.followers.includes(v); break;
    case 'in': { const [a, room] = v.split('@'); r = st.actors[a]?.room === room; break; }
    case 'room': r = st.room === v; break;
    case 'note': r = st.notebook.some(n => n.id === v); break;
    case 'talked': r = !!st.postures[v]?.length; break;
    case 'true': r = true; break;
    default: throw new Error('Condición desconocida: ' + cond);
  }
  return neg ? !r : r;
}

/**
 * ¿Este momento se juega con las manos?
 * Con 'ambos', el primer momento que aparece va con las manos, el siguiente con la palabra, y así.
 * La asignación queda guardada en la partida: un momento no cambia de modo a mitad de camino.
 */
export function conManos(st, momento) {
  // un solo modo (decisión de German, 2026-12-21): todo el contenido está en el camino; quedan las condiciones por compatibilidad
  if (st.mode === 'manos' || st.mode === 'todo' || !st.mode) return true;
  if (st.mode !== 'ambos') return false;
  const k = 'momento:' + momento;
  if (!st.counters[k]) {
    const n = st.counters.ambos_n || 0;
    st.counters[k] = n % 2 === 0 ? 'manos' : 'palabra';
    st.counters.ambos_n = n + 1;
  }
  return st.counters[k] === 'manos';
}

/** Para las herramientas: qué tipos de condición existen. */
export const CONDITION_KINDS = ['has', 'flag', 'mode', 'manos', 'palabra', 'follows', 'in', 'room', 'note', 'talked', 'true'];
