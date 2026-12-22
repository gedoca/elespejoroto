// Utilidades compartidas por el motor y por las herramientas de Node.
// No tocan el DOM: así tools/voces.mjs y tools/validar.mjs pueden importarlas.

/** Hash FNV-1a corto y estable. */
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/**
 * Identificador de una línea de voz.
 * Si el guion le da un `id` explícito, se usa ese.
 * Si no, sale de quién habla + el texto: cuando el texto cambia, cambia el id,
 * y la herramienta de voces avisa que esa línea hay que volver a grabarla.
 */
export function lineId(actor, text, explicit) {
  if (explicit) return explicit;
  return `${actor}.${hash(actor + '|' + text)}`;
}

/** Segundos que una línea queda en pantalla cuando todavía no tiene voz grabada. */
export function readTime(text) {
  const n = String(text).replace(/[*_]/g, '').length;
  return Math.max(1.3, 0.8 + n / 16);
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lerp = (a, b, t) => a + (b - a) * t;

/** Normaliza un comando: un texto suelto es algo que dice el protagonista. */
export function normalize(cmd) {
  if (typeof cmd === 'string') return { say: 'prota', text: cmd };
  return cmd;
}
