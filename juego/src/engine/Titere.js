// Personajes como títeres: un esqueleto de piezas que giran desde sus articulaciones.
//
// Cada personaje tiene un "aspecto" (src/data/titeres.js): proporciones, colores, peinado,
// objetos en la mano. Cada pieza se dibuja con código mientras no haya ilustración.
// Cuando llegue el arte, cada pieza puede ser una imagen recortada:
//   piezas: { cabeza: { src: 'arte/cantante/cabeza.png', ancla: [60, 140], ancho: 120 } }
// `ancla` es el punto de la imagen que va en la articulación (cuello, hombro, cadera).
//
// Las animaciones también son datos: cada canal es [amplitud, vueltas por segundo, fase 0–1, desvío].
// Se dibuja mirando a la derecha, con los pies en (0, 0); el motor lo da vuelta si mira a la izquierda.

import { check } from './Conditions.js';

const LINEA = '#2a1a10';

// ---------------------------------------------------------------- esqueleto
// at: posición de la articulación respecto de la pieza madre (sin girar), a escala 1.
function esqueleto(a) {
  const L = 112 * a.alto, T = 80 * a.alto, hombro = 30 * a.ancho;
  return [
    { id: 'cadera', parent: null, at: [0, -L], z: 0, sinDibujo: true },
    { id: 'capa', parent: 'torso', at: [0, -T + 6], z: 1 },
    { id: 'brazoAtras', parent: 'torso', at: [-hombro * 0.35, -T + 10], z: 2 },
    { id: 'piernaAtras', parent: 'cadera', at: [-8 * a.ancho, 0], z: 3 },
    { id: 'piernaFrente', parent: 'cadera', at: [8 * a.ancho, 0], z: 4 },
    { id: 'torso', parent: 'cadera', at: [0, 0], z: 5 },
    { id: 'cabeza', parent: 'torso', at: [2, -T - 2], z: 6 },
    { id: 'brazoFrente', parent: 'torso', at: [hombro * 0.35, -T + 10], z: 7 },
  ];
}

// ---------------------------------------------------------------- animaciones
// canal: r (giro en grados), x / y (desplazamiento). Valor = desvío + amplitud · sin(2π(f·t + fase))
export const ANIMACIONES = {
  idle: {
    cadera: { y: [2, 0.5, 0, 0] },
    torso: { r: [1.2, 0.5, 0, 0] },
    cabeza: { r: [1.5, 0.25, 0.3, 0] },
    brazoFrente: { r: [2.5, 0.5, 0.2, 4] },
    brazoAtras: { r: [2.5, 0.5, 0.7, -4] },
    capa: { r: [2, 0.4, 0.1, 0] },
  },
  caminar: {
    cadera: { y: [4, 3.2, 0.25, -2] },
    torso: { r: [2, 1.6, 0, 4] },
    cabeza: { r: [2, 1.6, 0.5, -2] },
    piernaFrente: { r: [26, 1.6, 0, 0] },
    piernaAtras: { r: [26, 1.6, 0.5, 0] },
    brazoFrente: { r: [22, 1.6, 0.5, 0] },
    brazoAtras: { r: [22, 1.6, 0, 0] },
    capa: { r: [5, 1.6, 0.2, -10] },
  },
  // se suma encima de la animación que esté corriendo
  hablar: {
    cabeza: { r: [3, 1.3, 0, 0] },
    brazoFrente: { r: [8, 0.7, 0, -12] },
  },
  // propias de cada personaje
  cortar: {
    cadera: { y: [3, 1.5, 0.5, 0] },
    torso: { r: [6, 1.5, 0, 6] },
    brazoFrente: { r: [75, 1.5, 0, -70] },
    brazoAtras: { r: [40, 1.5, 0, -40] },
    cabeza: { r: [3, 1.5, 0, 0] },
  },
  medir: {
    torso: { r: [1, 0.3, 0, 14] },
    cabeza: { r: [2, 0.3, 0, 18] },
    brazoFrente: { r: [6, 0.6, 0, -55] },
    brazoAtras: { r: [4, 0.6, 0.5, -35] },
  },
  posar: {
    torso: { r: [1.5, 0.4, 0, -6] },
    cabeza: { r: [2, 0.4, 0.2, -12] },
    brazoFrente: { r: [6, 0.5, 0, -150] },
    brazoAtras: { r: [3, 0.5, 0.5, -25] },
    capa: { r: [3, 0.4, 0, 6] },
  },
  quieta: {
    cadera: { y: [1, 0.2, 0, 0] },
    torso: { r: [0.5, 0.2, 0, 2] },
    cabeza: { r: [0.5, 0.2, 0, 8] },
  },
  // tendido boca arriba, flotando en el agua o en la arena
  flotar: {
    cadera: { r: [3, 0.25, 0, -90], y: [5, 0.25, 0.25, 92], x: [0, 0, 0, -30] },
    cabeza: { r: [3, 0.25, 0.3, -10] },
    brazoFrente: { r: [6, 0.25, 0, -100] },
    brazoAtras: { r: [6, 0.25, 0.5, -70] },
    piernaFrente: { r: [3, 0.25, 0.1, 8] },
    piernaAtras: { r: [3, 0.25, 0.6, -6] },
  },
  tendido: {
    cadera: { r: [0, 0, 0, -90], y: [0, 0, 0, 92], x: [0, 0, 0, -30] },
    cabeza: { r: [1, 0.3, 0, -10] },
    brazoFrente: { r: [0, 0, 0, -100] },
    brazoAtras: { r: [0, 0, 0, -70] },
  },
};

function valor(canal, t) {
  const [amp, f, fase, desvio] = canal;
  return desvio + amp * Math.sin(2 * Math.PI * (f * t + fase));
}

/** Pose: { parte: { r, x, y } } sumando la animación base y, si habla, la de hablar. */
function pose(actor, anim, t) {
  const capas = [ANIMACIONES[anim] || ANIMACIONES.idle];
  if (actor.talking) capas.push(ANIMACIONES.hablar);
  const p = {};
  for (const capa of capas) for (const [parte, canales] of Object.entries(capa)) {
    const q = (p[parte] ||= { r: 0, x: 0, y: 0 });
    for (const [k, c] of Object.entries(canales)) q[k] += valor(c, t);
  }
  return p;
}

// ---------------------------------------------------------------- dibujo
const imagenes = {};
function imagen(src) {
  if (typeof Image === 'undefined') return null;
  if (!imagenes[src]) { imagenes[src] = new Image(); imagenes[src].src = src; }
  return imagenes[src];
}

/**
 * Dibuja el títere en (x, y) con escala s. `aspecto` sale de src/data/titeres.js.
 * Devuelve la posición de la cabeza (para los subtítulos).
 */
export function dibujarTitere(ctx, actor, aspecto, s, g, opciones = {}) {
  const a = { alto: 1, ancho: 1, ...aspecto };
  const anim = opciones.anim || (actor.walking ? 'caminar' : actor.anim);
  const p = pose(actor, anim, actor.t);
  const partes = esqueleto(a);
  const porId = Object.fromEntries(partes.map(q => [q.id, q]));
  const mundo = {};
  const base = new DOMMatrix().translate(opciones.x ?? actor.x, opciones.y ?? actor.y).scale(opciones.flip ? -s : s, s);
  const matriz = id => {
    if (mundo[id]) return mundo[id];
    const q = porId[id];
    const padre = q.parent ? matriz(q.parent) : base;
    const pq = p[id] || { r: 0, x: 0, y: 0 };
    const extra = id === 'torso' && a.encorvado && check(a.encorvado, g) ? 16 : 0;
    return (mundo[id] = padre.translate(q.at[0] + pq.x, q.at[1] + pq.y).rotate(pq.r + extra));
  };
  partes.forEach(q => matriz(q.id));

  // sombra en el piso
  if (!opciones.sinSombra) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(opciones.x ?? actor.x, opciones.y ?? actor.y, 34 * s * a.ancho, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const q of [...partes].sort((m, n) => m.z - n.z)) {
    if (q.sinDibujo) continue;
    const pieza = a.piezas?.[q.id];
    ctx.save();
    ctx.setTransform(ctx.getTransform().multiply(mundo[q.id]));
    if (pieza?.src) {
      const im = imagen(pieza.src);
      if (im?.complete && im.naturalWidth) {
        const k = (pieza.ancho || im.naturalWidth) / im.naturalWidth;
        ctx.drawImage(im, -pieza.ancla[0] * k, -pieza.ancla[1] * k, im.naturalWidth * k, im.naturalHeight * k);
        ctx.restore();
        continue;
      }
    }
    PIEZAS[q.id]?.(ctx, a, actor, g, q.id === 'piernaAtras' || q.id === 'brazoAtras');
    ctx.restore();
  }
  const cab = mundo.cabeza.transformPoint(new DOMPoint(0, -54));
  return [cab.x, cab.y];
}

// ---------------------------------------------------------------- piezas provisorias
function trazo(ctx, relleno, ancho = 3.5) {
  ctx.fillStyle = relleno; ctx.fill();
  ctx.lineWidth = ancho; ctx.strokeStyle = LINEA; ctx.lineJoin = 'round'; ctx.stroke();
}
function oscuro(hex, k = 0.25) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.round(v * (1 - k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
// tubo con punta redondeada, de (0,0) hacia abajo
function tubo(ctx, ancho1, ancho2, largo) {
  ctx.beginPath();
  ctx.moveTo(-ancho1 / 2, 0);
  ctx.quadraticCurveTo(-ancho2 / 2 - 2, largo * 0.6, -ancho2 / 2, largo);
  ctx.lineTo(ancho2 / 2, largo);
  ctx.quadraticCurveTo(ancho2 / 2 + 2, largo * 0.6, ancho1 / 2, 0);
  ctx.closePath();
}

const PIEZAS = {
  piernaAtras: (c, a, ac, g) => pierna(c, a, ac, g, true),
  piernaFrente: (c, a, ac, g) => pierna(c, a, ac, g, false),
  brazoAtras: (c, a, ac, g) => brazo(c, a, ac, g, true),
  brazoFrente: (c, a, ac, g) => brazo(c, a, ac, g, false),

  torso(c, a) {
    const T = 80 * a.alto, w = 30 * a.ancho, cintura = 22 * a.ancho;
    if (a.falda) {
      c.beginPath();
      c.moveTo(-cintura * 0.6, -8); c.quadraticCurveTo(-w * 1.1, 40, -w * 1.25, 70 * a.alto);
      c.lineTo(w * 1.25, 70 * a.alto); c.quadraticCurveTo(w * 1.1, 40, cintura * 0.6, -8); c.closePath();
      trazo(c, a.falda);
    }
    c.beginPath();
    c.moveTo(-cintura / 2, 6);
    c.quadraticCurveTo(-w / 2 - 6, -T * 0.5, -w / 2, -T + 4);
    c.quadraticCurveTo(0, -T - 6, w / 2, -T + 4);
    c.quadraticCurveTo(w / 2 + 6, -T * 0.5, cintura / 2, 6);
    c.closePath();
    trazo(c, a.saco);
    if (a.cuadros) {
      c.save(); c.clip();
      c.strokeStyle = oscuro(a.saco, 0.3); c.lineWidth = 3;
      for (let y = -T; y < 10; y += 12) { c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); }
      for (let x = -w; x < w; x += 12) { c.beginPath(); c.moveTo(x, -T); c.lineTo(x, 10); c.stroke(); }
      c.restore();
    }
    if (a.camisa) { c.beginPath(); c.moveTo(-6, -T + 2); c.lineTo(0, -T * 0.55); c.lineTo(6, -T + 2); c.closePath(); trazo(c, a.camisa, 2.5); }
    if (a.faja) { // la faja dorada cruzada en X del traje de fiesta
      c.save(); c.lineCap = 'round';
      for (const [x1, x2] of [[-w / 2 + 2, cintura / 2 - 2], [w / 2 - 2, -cintura / 2 + 2]]) {
        c.strokeStyle = LINEA; c.lineWidth = 11; c.beginPath(); c.moveTo(x1, -T + 8); c.lineTo(x2, 0); c.stroke();
        c.strokeStyle = a.faja; c.lineWidth = 6; c.beginPath(); c.moveTo(x1, -T + 8); c.lineTo(x2, 0); c.stroke();
      }
      c.restore();
    }
    c.beginPath(); c.ellipse(0, 2, cintura / 2 + 1, 5, 0, 0, Math.PI * 2); trazo(c, oscuro(a.pantalon || a.saco, 0.2), 2.5);
  },

  cabeza(c, a, ac, g) {
    const r = 21;
    // cuello
    c.beginPath(); c.roundRect(-6, -14, 12, 18, 4); trazo(c, a.piel, 3);
    // pelo de atrás
    if (a.peinado === 'largo') { c.beginPath(); c.moveTo(-r, -40); c.quadraticCurveTo(-r - 14, 10, -r + 2, 36); c.lineTo(4, 30); c.lineTo(6, -40); c.closePath(); trazo(c, a.pelo); }
    if (a.peinado === 'trenza') { c.beginPath(); c.moveTo(-r + 4, -34); c.quadraticCurveTo(-r - 10, 0, -r - 4, 40); c.lineTo(-r + 6, 42); c.quadraticCurveTo(-r, 0, -r + 10, -30); c.closePath(); trazo(c, a.pelo); }
    if (a.peinado === 'afro') { c.beginPath(); c.arc(-4, -40, r + 15, 0, Math.PI * 2); trazo(c, a.pelo); }
    if (a.peinado === 'coleta') { c.beginPath(); c.ellipse(-r - 6, -36, 9, 18, 0.5, 0, Math.PI * 2); trazo(c, a.pelo); }
    if (a.peinado === 'recogido') { c.beginPath(); c.arc(-r + 2, -50, 11, 0, Math.PI * 2); trazo(c, a.pelo); }
    // cara: óvalo alargado, nariz hacia adelante
    c.beginPath();
    c.ellipse(0, -36, r * 0.9, r * 1.18, 0, 0, Math.PI * 2);
    trazo(c, a.piel);
    c.beginPath(); c.moveTo(r * 0.78, -40); c.quadraticCurveTo(r + 9, -32, r * 0.8, -27); trazo(c, a.piel, 3);
    // pelo de arriba
    c.beginPath();
    switch (a.peinado) {
      case 'rapado': c.ellipse(-2, -50, r * 0.88, 9, 0, Math.PI, 0); break;
      case 'calvoLados': c.moveTo(-r, -36); c.quadraticCurveTo(-r - 4, -50, -r + 8, -54); c.lineTo(-r + 10, -36); break;
      case 'corto': c.moveTo(-r - 2, -30); c.quadraticCurveTo(-r - 4, -62, 2, -62); c.quadraticCurveTo(r + 4, -60, r * 0.8, -48); c.quadraticCurveTo(0, -52, -r + 6, -36); break;
      case 'flequillo': c.moveTo(-r - 2, -26); c.quadraticCurveTo(-r - 6, -64, 4, -62); c.quadraticCurveTo(r + 6, -58, r * 0.9, -40); c.quadraticCurveTo(6, -46, -r + 6, -30); break;
      case 'afro': break;
      default: c.moveTo(-r - 2, -28); c.quadraticCurveTo(-r - 6, -64, 2, -62); c.quadraticCurveTo(r + 2, -60, r * 0.75, -46); c.quadraticCurveTo(-2, -54, -r + 8, -32);
    }
    if (a.peinado !== 'afro') trazo(c, a.pelo);
    if (a.barba) { c.beginPath(); c.moveTo(-r + 6, -32); c.quadraticCurveTo(-4, -4, r * 0.85, -24); c.quadraticCurveTo(r * 0.5, -16, 6, -20); c.quadraticCurveTo(-8, -22, -r + 6, -32); trazo(c, a.barba); }
    // ojos
    const cerrados = a.ojos === 'entrecerrados';
    c.fillStyle = LINEA; c.strokeStyle = LINEA; c.lineWidth = 3;
    for (const x of [4, 14]) {
      if (cerrados) { c.beginPath(); c.moveTo(x - 4, -42); c.quadraticCurveTo(x, -39, x + 4, -42); c.stroke(); }
      else { c.beginPath(); c.ellipse(x, -42, 2.6, 4, 0, 0, Math.PI * 2); c.fill(); }
    }
    if (a.cejas) { c.lineWidth = 3; for (const x of [4, 14]) { c.beginPath(); c.moveTo(x - 4, -50 + (a.cejas === 'fruncidas' ? (x === 14 ? 2 : -1) : 0)); c.lineTo(x + 4, -50 + (a.cejas === 'fruncidas' ? (x === 14 ? -1 : 2) : 0)); c.stroke(); } }
    if (a.anteojos) { c.lineWidth = 2.5; c.strokeStyle = '#1d2733'; c.fillStyle = 'rgba(180,220,240,0.35)'; for (const x of [4, 15]) { c.beginPath(); c.arc(x, -42, 6.5, 0, Math.PI * 2); c.fill(); c.stroke(); } }
    // boca: se abre al hablar
    c.fillStyle = '#5a1f1f'; c.strokeStyle = LINEA; c.lineWidth = 2.5;
    if (ac.talking && ac.mouth) { c.beginPath(); c.ellipse(11, -24, 5, 4.5, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
    else { c.beginPath(); c.moveTo(6, -25); c.quadraticCurveTo(11, a.boca === 'triste' ? -27 : -22, 16, -25); c.stroke(); }
  },

  capa(c, a, ac, g) {
    if (!a.capa || (a.capa.cuando && !check(a.capa.cuando, g))) return;
    const w = 30 * a.ancho, L = 185 * a.alto;
    c.beginPath();
    c.moveTo(-w / 2, 0);
    c.quadraticCurveTo(-w * 1.6, L * 0.5, -w * 2.1, L);
    c.quadraticCurveTo(-w * 0.2, L + 14, w * 1.3, L);
    c.quadraticCurveTo(w * 0.9, L * 0.5, w / 2, 0);
    c.closePath();
    trazo(c, a.capa.color);
    c.save(); c.clip();
    c.strokeStyle = a.capa.borde; c.lineWidth = 7;
    c.beginPath(); c.moveTo(-w * 2.3, L - 10); c.quadraticCurveTo(-w * 0.2, L + 4, w * 1.5, L - 10); c.stroke();
    c.fillStyle = a.capa.borde;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-w * 1.6 + i * 14, L - 34 - (i % 2) * 10, 3, 0, Math.PI * 2); c.fill(); }
    c.restore();
  },
};

function pierna(c, a, ac, g, atras) {
  const L = 112 * a.alto - 10, w = 15 * Math.sqrt(a.ancho);
  const pant = atras ? oscuro(a.pantalon || a.falda || a.saco, 0.22) : (a.pantalon || oscuro(a.falda || a.saco, 0.1));
  tubo(c, w + 2, w - 2, L); trazo(c, pant);
  // pie: el protagonista tiene un solo zapato hasta recuperar el suyo
  const descalzo = a.descalzoAtras && atras && !(a.zapatoRecuperado && check(a.zapatoRecuperado, g));
  c.beginPath(); c.ellipse(8, L + 3, 15, 7, 0, 0, Math.PI * 2);
  trazo(c, descalzo ? a.piel : (atras ? oscuro(a.zapatos, 0.2) : a.zapatos));
}

function brazo(c, a, ac, g, atras) {
  const L = 80 * a.alto, w = 12 * Math.sqrt(a.ancho);
  const manga = atras ? oscuro(a.saco, 0.22) : a.saco;
  if (!atras) objetoEnMano(c, a, ac, g, L, true);
  tubo(c, w + 2, w - 1, L); trazo(c, manga);
  c.beginPath(); c.arc(0, L + 4, 7, 0, Math.PI * 2); trazo(c, a.piel, 3);
  if (!atras) objetoEnMano(c, a, ac, g, L, false);
}

function objetoEnMano(c, a, ac, g, L, detras) {
  const m = a.mano;
  if (!m || (a.manoCuando && !check(a.manoCuando, g))) return;
  if (m === 'hacha' && detras) {
    c.save(); c.translate(0, L + 4); c.rotate(-0.3);
    c.beginPath(); c.roundRect(-4, -70, 8, 110, 3); trazo(c, '#7a5233', 3);
    c.beginPath(); c.moveTo(4, -68); c.quadraticCurveTo(38, -78, 40, -44); c.quadraticCurveTo(26, -52, 4, -44); c.closePath(); trazo(c, '#c9ccd1', 3);
    c.fillStyle = '#e8f6ff'; for (const [x, y] of [[34, -58], [28, -50], [37, -48]]) { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); } // el vidrio en el filo
    c.restore();
  }
  if (m === 'regla' && !detras) { c.save(); c.translate(4, L + 2); c.rotate(-0.4); c.beginPath(); c.roundRect(-3, -6, 7, 62, 2); trazo(c, '#e7d27a', 2.5); c.restore(); }
  if (m === 'planos' && !detras) { c.save(); c.translate(6, L); c.beginPath(); c.roundRect(-8, -30, 18, 50, 8); trazo(c, '#bcd6ee', 2.5); c.restore(); }
  if (m === 'farol' && !detras) { c.save(); c.translate(0, L + 10); c.beginPath(); c.roundRect(-9, 0, 18, 24, 3); trazo(c, '#ffd27a', 3); c.restore(); }
}
