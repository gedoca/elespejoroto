// Caminar: cada sala tiene un polígono por donde se puede caminar.
// Se busca el camino más corto que no salga del polígono (grafo de visibilidad).
// Alcanza para salas de aventura gráfica y no necesita grillas ni librerías.

export function inside(p, poly) {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}

function closestOnSeg(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy || 1;
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return [a[0] + t * dx, a[1] + t * dy];
}

function centroid(poly) {
  let x = 0, y = 0;
  for (const p of poly) { x += p[0]; y += p[1]; }
  return [x / poly.length, y / poly.length];
}

/** Si el punto está afuera, lo trae al borde más cercano, un poquito hacia adentro. */
export function clampInside(p, poly) {
  if (inside(p, poly)) return p;
  let best = null, bd = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const q = closestOnSeg(p, poly[i], poly[(i + 1) % poly.length]);
    const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
    if (d < bd) { bd = d; best = q; }
  }
  const c = centroid(poly);
  for (let k = 1; k <= 8; k++) {
    const t = k * 0.01;
    const q = [best[0] + (c[0] - best[0]) * t, best[1] + (c[1] - best[1]) * t];
    if (inside(q, poly)) return q;
  }
  return best;
}

function orient(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
function properCross(a, b, c, d) {
  const o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

function visible(a, b, poly) {
  for (let i = 0; i < poly.length; i++) {
    if (properCross(a, b, poly[i], poly[(i + 1) % poly.length])) return false;
  }
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return inside(m, poly);
}

// Vértices corridos 8 px hacia adentro: son los puntos donde el camino puede doblar.
const insetCache = new WeakMap();
function insetVertices(poly) {
  if (insetCache.has(poly)) return insetCache.get(poly);
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], a = poly[(i - 1 + poly.length) % poly.length], b = poly[(i + 1) % poly.length];
    const v1 = norm([p[0] - a[0], p[1] - a[1]]), v2 = norm([b[0] - p[0], b[1] - p[1]]);
    let n = norm([-(v1[1] + v2[1]), v1[0] + v2[0]]);
    for (const s of [8, -8]) {
      const q = [p[0] + n[0] * s, p[1] + n[1] * s];
      if (inside(q, poly)) { out.push(q); break; }
    }
  }
  insetCache.set(poly, out);
  return out;
}
function norm(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

/** Devuelve la lista de puntos a recorrer (sin incluir el de partida). */
export function findPath(from, to, poly) {
  const a = clampInside(from, poly);
  const b = clampInside(to, poly);
  if (visible(a, b, poly)) return [b];
  const nodes = [a, b, ...insetVertices(poly)];
  const n = nodes.length;
  const distTo = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false);
  distTo[0] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || distTo[i] < distTo[u])) u = i;
    if (u < 0 || distTo[u] === Infinity) break;
    if (u === 1) break;
    done[u] = true;
    for (let v = 0; v < n; v++) {
      if (done[v] || v === u) continue;
      if (!visible(nodes[u], nodes[v], poly)) continue;
      const d = distTo[u] + Math.hypot(nodes[u][0] - nodes[v][0], nodes[u][1] - nodes[v][1]);
      if (d < distTo[v]) { distTo[v] = d; prev[v] = u; }
    }
  }
  if (prev[1] < 0) return [b];
  const path = [];
  for (let v = 1; v !== 0; v = prev[v]) path.unshift(nodes[v]);
  return path;
}
