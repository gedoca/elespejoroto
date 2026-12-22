// Ilustraciones de las salas.
//
// Cada sala puede tener `bg`: una lista de capas de imagen ({ src, when? }) a 1920 × 1080.
// Mientras no haya ilustraciones, se usa una pintura provisoria hecha con código, en trazo
// de caricatura (formas curvas, colores planos, contorno marrón oscuro), con el mismo
// nombre que la sala. Así se puede jugar la demo entera antes de tener una sola imagen.
//
// Cada pintura tiene dos partes:
//   fondo(c, g)    lo quieto: se dibuja una vez y se guarda (caché), hasta que cambie `clave`
//   anim(c, t, g)  lo que se mueve: estrellas, olas, luces, el haz del faro
//
// Los objetos que se agarran y desaparecen son `prop` de su hotspot.

import { check } from './Conditions.js';
import { W, H } from './config.js';

const LINEA = '#2a1a10';
const imgCache = {};
function img(src) {
  if (!imgCache[src]) { imgCache[src] = new Image(); imgCache[src].src = src; }
  return imgCache[src];
}
function rng(seed) { let s = seed % 2147483647 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

const cache = { key: null, canvas: null };

export const Art = {
  /** Una capa de delante: un pedazo del fondo (o de su propia imagen) recortado con un polígono,
   *  que se dibuja encima de los personajes que están detrás de él (ver Game.render).
   *  capa = { poly: [[x,y]…], base: y, src?, when?, dibujo? } */
  capa(ctx, room, capa, t, g) {
    let src = capa.src;
    if (!src) {
      const fondo = (room.bg || []).find(l => l.x == null && !l.mov && (!l.when || check(l.when, g)));
      if (!fondo) return;
      src = fondo.src;
    }
    const im = img(src);
    if (!(im.complete && im.naturalWidth)) return;
    ctx.save();
    ctx.beginPath();
    capa.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    // un hueco que no tapa (el óvalo vacío del espejo): [cx, cy, rx, ry]
    if (capa.hueco) { const [cx, cy, rx, ry] = capa.hueco; ctx.moveTo(cx + rx, cy); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); }
    ctx.clip('evenodd');
    ctx.drawImage(im, 0, 0, W, H);
    ctx.restore();
  },

  /** Dibujos con código encima del fondo, por nombre: { dibujo: 'puerta_abierta', when } en room.bg */
  dibujo(ctx, nombre, t, g) { DIBUJOS[nombre]?.(ctx, t, g); },

  paint(ctx, room, t, g) {
    if (room.bg?.length) {
      let drew = false;
      for (const layer of room.bg) {
        if (layer.when && !check(layer.when, g)) continue;
        if (layer.dibujo) { DIBUJOS[layer.dibujo]?.(ctx, t, g); continue; }
        const im = img(layer.src);
        if (!(im.complete && im.naturalWidth)) continue;
        if (layer.mov) {
          // una toma propia que se mueve sola: deriva lenta, como llevada por el agua
          const k = layer.mov === 'flotar' ? 1 : 0.35;
          const z = 1.08 + Math.sin(t * 0.33) * 0.012 * k;
          ctx.save();
          ctx.translate(W / 2 + Math.sin(t * 0.21) * 18 * k, H / 2 + Math.cos(t * 0.17) * 12 * k);
          ctx.rotate(Math.sin(t * 0.13) * 0.025 * k);
          ctx.scale(z, z);
          ctx.drawImage(im, -W / 2, -H / 2, W, H);
          ctx.restore();
          if (layer.mov === 'flotar') {
            // brillos de luna que pasan sobre el agua
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 3; i++) {
              const x = ((t * 40 + i * 700) % (W + 600)) - 300, y = 300 + i * 260 + Math.sin(t * 0.5 + i) * 40;
              const gr = ctx.createRadialGradient(x, y, 0, x, y, 260);
              gr.addColorStop(0, 'rgba(120,160,255,0.10)'); gr.addColorStop(1, 'rgba(120,160,255,0)');
              ctx.fillStyle = gr; ctx.fillRect(x - 260, y - 260, 520, 520);
            }
            ctx.restore();
          }
        } else if (layer.x != null) {
          // una pieza encima del fondo (la balsa, la barquera a lo lejos)
          const w = layer.w || im.naturalWidth, h = layer.h || im.naturalHeight * w / im.naturalWidth;
          const dy = layer.ola ? Math.sin(t * 1.4) * layer.ola : 0;
          ctx.save(); ctx.translate(layer.x + w / 2, layer.y + h / 2 + dy);
          if (layer.ola) ctx.rotate(Math.sin(t * 1.1) * 0.02);
          if (layer.flip) ctx.scale(-1, 1);
          ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
        } else if (layer.mov === 'contra') {
          // el plano en contrapicado: se acerca despacio
          const z = 1 + Math.min(t % 1000, 8) * 0.004;
          ctx.save(); ctx.translate(W / 2, H); ctx.scale(z, z); ctx.drawImage(im, -W / 2, -H, W, H); ctx.restore();
        } else ctx.drawImage(im, 0, 0, W, H);
        drew = true;
      }
      if (drew) {
        if (room.niebla) {
          ctx.save();
          for (let i = 0; i < 4; i++) {
            const x = ((t * (18 + i * 6) + i * 600) % (W + 900)) - 450, y = 620 + i * 90 + Math.sin(t * 0.4 + i) * 20;
            const gr = ctx.createRadialGradient(x, y, 0, x, y, 420);
            gr.addColorStop(0, 'rgba(170,190,215,0.22)'); gr.addColorStop(1, 'rgba(170,190,215,0)');
            ctx.fillStyle = gr; ctx.fillRect(x - 420, y - 420, 840, 840);
          }
          ctx.restore();
        }
        return;
      }
    }
    const p = PINTURAS[room.paint || room.id];
    if (!p) { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); return; }
    const key = room.id + '|' + (p.clave ? p.clave(g) : '');
    if (cache.key !== key) {
      cache.canvas ||= document.createElement('canvas');
      cache.canvas.width = W; cache.canvas.height = H;
      const c = cache.canvas.getContext('2d');
      c.clearRect(0, 0, W, H);
      p.fondo(c, g);
      cache.key = key;
    }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); // nada del cuadro anterior se cuela por los huecos
    ctx.drawImage(cache.canvas, 0, 0);
    p.anim?.(ctx, t, g);
  },
  paintFront(ctx, room, t, g) { if (room.bg?.length) return; PINTURAS[room.paint || room.id]?.frente?.(ctx, t, g); },
  prop(ctx, prop, t, g) {
    if (prop.src) {
      const im = img(prop.src); if (!(im.complete && im.naturalWidth)) return;
      const w = prop.w || im.naturalWidth, h = prop.h || im.naturalHeight * w / im.naturalWidth;
      ctx.save(); ctx.translate(prop.x + w / 2, prop.y + h / 2);
      if (prop.swing) ctx.rotate(Math.sin(t * 1.3) * 0.04);
      if (prop.rot) ctx.rotate(prop.rot);
      if (prop.glow) { ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 2.2);
        gr.addColorStop(0, `rgba(255,200,110,${0.22 + Math.sin(t * 3) * 0.03})`); gr.addColorStop(1, 'rgba(255,200,110,0)');
        ctx.fillStyle = gr; ctx.fillRect(-w * 2.2, -w * 2.2, w * 4.4, w * 4.4); ctx.globalCompositeOperation = 'source-over'; }
      if (prop.brillo) { const a = 0.5 + Math.sin(t * 4) * 0.5; ctx.globalAlpha = 0.75 + a * 0.25; }
      ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); return;
    }
    OBJETOS[prop.kind]?.(ctx, prop.x, prop.y, t, g);
  },
};

// ---------------------------------------------------------------- herramientas de dibujo
function trazo(c, relleno, ancho = 4) {
  if (relleno) { c.fillStyle = relleno; c.fill(); }
  c.lineWidth = ancho; c.strokeStyle = LINEA; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
function vertical(c, y0, y1, colores) {
  const gr = c.createLinearGradient(0, y0, 0, y1);
  colores.forEach((col, i) => gr.addColorStop(i / (colores.length - 1), col));
  return gr;
}
function cielo(c, y1, colores = ['#060a1e', '#12204a', '#2a3f78']) {
  c.fillStyle = vertical(c, 0, y1, colores); c.fillRect(0, 0, W, y1);
}
function luna(c, x, y, r = 34) {
  brillo(c, x, y, r * 4, '220,230,255', 0.18);
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); trazo(c, '#f2f0de', 4);
  c.fillStyle = '#d8d6c2';
  for (const [dx, dy, rr] of [[-10, -8, 7], [9, 6, 9], [-4, 14, 5]]) { c.beginPath(); c.arc(x + dx, y + dy, rr, 0, 7); c.fill(); }
}
function brillo(c, x, y, r, col = '255,210,122', a = 0.3) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function estrellas(c, t, seed, n, ymax) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * ymax, f = 1 + r() * 2, tam = 1.5 + r() * 2.5;
    const k = 0.45 + 0.55 * Math.max(0, Math.sin(t * f + i));
    c.fillStyle = `rgba(255,250,230,${k})`;
    c.beginPath(); c.arc(x, y, tam, 0, 7); c.fill();
    if (tam > 3.4) { c.fillRect(x - 7, y - 0.8, 14, 1.6); c.fillRect(x - 0.8, y - 7, 1.6, 14); }
  }
}
function olas(c, t, y0, y1, seed = 7, col = 'rgba(140,180,230,0.55)') {
  const r = rng(seed);
  c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const yy = y0 + r() * (y1 - y0), k = (yy - y0) / (y1 - y0);
    const w = 30 + k * 70, x = (r() * (W + 200) + t * (18 + k * 30)) % (W + 200) - 100;
    c.lineWidth = 2 + k * 3;
    c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + w / 2, yy - 6 - k * 6, x + w, yy); c.stroke();
  }
}
function mar(c, y0, y1) { c.fillStyle = vertical(c, y0, y1, ['#0f2554', '#173a78', '#1f4c8f']); c.fillRect(0, y0, W, y1 - y0); }
// palmera curva en S
function palmera(c, x, y, h, inclina = 1) {
  c.beginPath();
  c.moveTo(x - 12, y);
  c.bezierCurveTo(x - 10, y - h * 0.4, x + inclina * 60 - 10, y - h * 0.6, x + inclina * 40 - 6, y - h);
  c.lineTo(x + inclina * 40 + 6, y - h);
  c.bezierCurveTo(x + inclina * 60 + 10, y - h * 0.6, x + 10, y - h * 0.4, x + 12, y);
  c.closePath(); trazo(c, '#6b4a2b', 4);
  const tx = x + inclina * 40, ty = y - h;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.55, L = 90 + (i % 2) * 30;
    const ex = tx + Math.cos(a) * L * 1.3, ey = ty + Math.sin(a) * L * 0.6 + 50;
    c.beginPath(); c.moveTo(tx, ty);
    c.quadraticCurveTo(tx + Math.cos(a) * L * 0.8, ty + Math.sin(a) * L - 20, ex, ey);
    c.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.4, tx, ty + 6);
    trazo(c, i % 2 ? '#1f5a3c' : '#2a7048', 3.5);
  }
}
function arbol(c, x, y, h, col = '#163a2a', col2 = '#1f4a36') {
  c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x - 6, y - h * 0.4, x - 10, y - h * 0.55); c.lineTo(x + 10, y - h * 0.55); c.quadraticCurveTo(x + 6, y - h * 0.4, x + 14, y); c.closePath(); trazo(c, '#4a321f', 3.5);
  c.beginPath();
  c.moveTo(x, y - h);
  c.bezierCurveTo(x + h * 0.38, y - h * 0.8, x + h * 0.42, y - h * 0.42, x + h * 0.22, y - h * 0.38);
  c.bezierCurveTo(x + h * 0.1, y - h * 0.3, x - h * 0.1, y - h * 0.3, x - h * 0.22, y - h * 0.38);
  c.bezierCurveTo(x - h * 0.42, y - h * 0.42, x - h * 0.38, y - h * 0.8, x, y - h);
  trazo(c, col, 3.5);
  c.beginPath(); c.ellipse(x - h * 0.08, y - h * 0.7, h * 0.08, h * 0.12, -0.4, 0, 7); c.fillStyle = col2; c.fill();
}
function tocon(c, x, y, w = 50) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y - 26); c.lineTo(x + w - 4, y - 26); c.lineTo(x + w, y); c.closePath(); trazo(c, '#6b4a2b', 3.5);
  c.beginPath(); c.ellipse(x + w / 2, y - 26, w / 2 - 4, 9, 0, 0, 7); trazo(c, '#d9b07a', 3.5);
  c.beginPath(); c.ellipse(x + w / 2, y - 26, w / 6, 3, 0, 0, 7); c.strokeStyle = '#a07a4a'; c.lineWidth = 2; c.stroke();
}
function guirnalda(c, x0, x1, y, caida, seed, t = 0, dinamica = false) {
  c.strokeStyle = LINEA; c.lineWidth = 3; c.beginPath();
  for (let x = x0; x <= x1; x += 10) { const k = (x - x0) / (x1 - x0); const yy = y + Math.sin(k * Math.PI) * caida; x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
  c.stroke();
  const r = rng(seed), cols = ['#ffd27a', '#ff8a7a', '#9fe0ff', '#c6f28a', '#f0a3c8'];
  for (let x = x0 + 24; x < x1; x += 46) {
    const k = (x - x0) / (x1 - x0), yy = y + Math.sin(k * Math.PI) * caida;
    const col = cols[Math.floor(r() * cols.length)], on = !dinamica || Math.sin(t * 1.5 + r() * 9) > -0.6;
    if (on && dinamica) brillo(c, x, yy + 12, 26, '255,220,150', 0.25);
    c.beginPath(); c.ellipse(x, yy + 12, 7, 10, 0, 0, 7); trazo(c, on ? col : '#3a3a44', 2.5);
  }
}
function banderines(c, x0, x1, y, caida, cols) {
  c.strokeStyle = LINEA; c.lineWidth = 3; c.beginPath();
  for (let x = x0; x <= x1; x += 10) { const k = (x - x0) / (x1 - x0); const yy = y + Math.sin(k * Math.PI) * caida; x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
  c.stroke();
  let i = 0;
  for (let x = x0 + 20; x < x1 - 20; x += 44) {
    const k = (x - x0) / (x1 - x0), yy = y + Math.sin(k * Math.PI) * caida;
    c.beginPath(); c.moveTo(x - 14, yy); c.lineTo(x + 14, yy); c.lineTo(x, yy + 30); c.closePath(); trazo(c, cols[i++ % cols.length], 2.5);
  }
}

// ---------------------------------------------------------------- las salas
const PINTURAS = {
  mar: {
    clave: g => (g.state.flags.despierto ? 'mar' : 'recuerdo'),
    fondo(c, g) {
      if (!g.state.flags.despierto) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); brillo(c, 960, 760, 380, '210,200,255', 0.18); return; }
      cielo(c, 420); luna(c, 1520, 150, 40);
      mar(c, 420, H);
      c.fillStyle = 'rgba(230,236,255,0.10)';
      for (let i = 0; i < 9; i++) c.fillRect(1490 - i * 8, 440 + i * 70, 60 + i * 14, 6);
    },
    anim(c, t, g) {
      if (!g.state.flags.despierto) {
        const r = rng(3);
        for (let i = 0; i < 50; i++) { const x = r() * W, y = (r() * H + t * (20 + r() * 30)) % H; c.fillStyle = ['#e3c35a', '#b8434a', '#9fd3e8'][i % 3]; c.fillRect(x, y, 6, 12); }
        return;
      }
      estrellas(c, t, 11, 80, 400);
      olas(c, t, 440, H);
    },
  },

  orilla: {
    clave: g => ['balsa_troncos', 'balsa_vela', 'balsa_lista'].map(f => (g.state.flags[f] ? 1 : 0)).join(''),
    fondo(c, g) {
      cielo(c, 360); luna(c, 1640, 110);
      // las tres islas: el faro sobre un peñasco, la de la fiesta, la oscura como un colmillo
      c.beginPath(); c.moveTo(150, 352); c.bezierCurveTo(200, 300, 300, 290, 330, 320); c.bezierCurveTo(360, 300, 420, 320, 470, 352); c.closePath(); trazo(c, '#0b1532', 3.5);
      c.beginPath(); c.moveTo(355, 318); c.quadraticCurveTo(340, 250, 372, 210); c.lineTo(392, 212); c.quadraticCurveTo(402, 260, 392, 318); c.closePath(); trazo(c, '#22305a', 3.5);
      c.beginPath(); c.moveTo(364, 212); c.lineTo(400, 212); c.lineTo(392, 198); c.lineTo(372, 198); c.closePath(); trazo(c, '#ffe9a8', 3);
      c.beginPath(); c.moveTo(820, 352); c.bezierCurveTo(880, 290, 1080, 280, 1160, 352); c.closePath(); trazo(c, '#0b1532', 3.5);
      c.beginPath(); c.moveTo(1520, 352); c.bezierCurveTo(1560, 320, 1600, 200, 1640, 150); c.bezierCurveTo(1660, 220, 1700, 320, 1780, 352); c.closePath(); trazo(c, '#0b1532', 3.5);
      mar(c, 352, 620);
      // la arena, con la orilla en curva
      c.beginPath(); c.moveTo(0, 640); c.bezierCurveTo(400, 600, 900, 660, 1300, 610); c.bezierCurveTo(1600, 580, 1800, 620, W, 600); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      c.fillStyle = vertical(c, 600, H, ['#c9a26a', '#a88250', '#8a6a3e']); c.fill(); c.lineWidth = 4; c.strokeStyle = LINEA; c.stroke();
      c.strokeStyle = 'rgba(230,240,255,0.8)'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(0, 630); c.bezierCurveTo(400, 590, 900, 650, 1300, 600); c.bezierCurveTo(1600, 572, 1800, 610, W, 590); c.stroke();
      const r = rng(9); c.fillStyle = 'rgba(80,55,30,0.35)';
      for (let i = 0; i < 160; i++) { c.beginPath(); c.ellipse(r() * W, 660 + r() * 420, 3 + r() * 5, 1.5 + r() * 2, 0, 0, 7); c.fill(); }
      // el camino que sube a la derecha
      c.beginPath(); c.moveTo(1700, H); c.bezierCurveTo(1760, 900, 1830, 700, W, 560); c.lineTo(W, H); c.closePath(); trazo(c, '#d4b07a', 4);
      palmera(c, 1880, 600, 360, -1); palmera(c, 60, 700, 300, 1);
      // el muelle partido, cortado a hachazos
      for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(1356 + i * 86, 500, 18, 140 - i * 6, 6); trazo(c, '#4a321f', 3.5); }
      c.beginPath(); c.moveTo(1340, 510); c.lineTo(1610, 500); c.lineTo(1640, 486); c.lineTo(1630, 520); c.lineTo(1600, 512); c.lineTo(1340, 530); c.closePath(); trazo(c, '#7a5233', 4);
      // el cartel partido
      c.beginPath(); c.roundRect(1740, 640, 12, 90, 4); trazo(c, '#5a3b24', 3);
      c.beginPath(); c.moveTo(1690, 610); c.lineTo(1800, 600); c.lineTo(1806, 628); c.lineTo(1788, 640); c.lineTo(1694, 646); c.closePath(); trazo(c, '#9a6b3a', 3.5);
      c.fillStyle = LINEA; c.font = 'bold 20px Georgia'; c.fillText('PLAZA DEL ESP', 1702, 632);
      // la balsa a medio armar, en la arena junto al agua
      const f = g.state.flags;
      if (f.balsa_troncos && !f.balsa_lista) balsaDibujo(c, 140, 600, !!f.balsa_vela);
      // guirnaldas enterradas, con los colores de la fiesta
      banderines(c, 380, 770, 900, 30, ['#b8434a', '#e3b23c', '#3a5a9c', '#2f7a5a']);
      // copas tiradas
      for (const [x, y, a] of [[1180, 930, 1.2], [1250, 980, -0.4]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-10, -20); c.lineTo(10, -20); c.lineTo(3, 0); c.lineTo(3, 14); c.lineTo(10, 18); c.lineTo(-10, 18); c.lineTo(-3, 14); c.lineTo(-3, 0); c.closePath(); trazo(c, 'rgba(200,230,245,0.8)', 3); c.restore(); }
    },
    anim(c, t, g) {
      estrellas(c, t, 21, 60, 300);
      // el haz del faro gira
      const ang = t * 0.8, bx = Math.cos(ang) * 320;
      c.fillStyle = `rgba(255,233,168,${0.06 + 0.1 * Math.abs(Math.cos(ang))})`;
      c.beginPath(); c.moveTo(382, 206); c.lineTo(382 + bx, 160); c.lineTo(382 + bx, 252); c.fill();
      // las lucecitas de la fiesta y la luz sola de la isla oscura
      const r = rng(5);
      for (let i = 0; i < 26; i++) { const on = Math.sin(t * 2 + i * 1.7) > -0.3; const x = 880 + r() * 240, y = 318 + r() * 28; if (on) { c.fillStyle = ['#ffd27a', '#ff8a7a', '#9fe0ff'][i % 3]; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }
      brillo(c, 1640, 162, 30, '255,210,122', 0.6); c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(1640, 162, 4, 0, 7); c.fill();
      olas(c, t, 370, 600);
    },
  },

  plaza: {
    fondo(c, g) {
      cielo(c, 300, ['#050819', '#0f1838', '#1c2a58']); luna(c, 300, 90, 30);
      // casas torcidas
      for (const [x, w, h, col] of [[-20, 300, 300, '#2a2340'], [250, 220, 240, '#33284a'], [1260, 260, 280, '#2a2340'], [1500, 440, 330, '#33284a']]) {
        c.beginPath(); c.moveTo(x, 620); c.lineTo(x + 8, 620 - h); c.quadraticCurveTo(x + w / 2, 620 - h - 90, x + w - 8, 620 - h + 10); c.lineTo(x + w, 620); c.closePath(); trazo(c, col, 4);
        for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(x + 40 + i * (w / 3.4), 620 - h + 70, 34, 50, 14); trazo(c, i === 1 ? '#ffd27a' : '#1a1830', 3); }
      }
      // el suelo de piedra
      c.beginPath(); c.moveTo(0, 620); c.bezierCurveTo(600, 600, 1300, 610, W, 620); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      c.fillStyle = vertical(c, 600, H, ['#5a5468', '#4a4558', '#3a3548']); c.fill(); trazo(c, null, 4);
      const r = rng(41); c.strokeStyle = 'rgba(30,25,40,0.5)'; c.lineWidth = 3;
      for (let i = 0; i < 120; i++) { const x = r() * W, y = 650 + r() * 420, w = 40 + r() * 40; c.beginPath(); c.ellipse(x, y, w / 2, 10 + (y - 650) / 40, 0, 0, 7); c.stroke(); }
      // el marco enorme y vacío
      c.beginPath(); c.moveTo(790, 660); c.lineTo(780, 150); c.quadraticCurveTo(960, 40, 1140, 150); c.lineTo(1130, 660); c.closePath(); trazo(c, '#8a6a32', 6);
      c.beginPath(); c.moveTo(820, 640); c.lineTo(812, 170); c.quadraticCurveTo(960, 80, 1108, 170); c.lineTo(1100, 640); c.closePath(); trazo(c, '#06070f', 4);
      c.beginPath(); c.arc(960, 92, 26, 0, 7); trazo(c, '#e3b23c', 4);
      // mesas largas con platos
      for (const [x, w] of [[110, 500], [1320, 510]]) {
        c.beginPath(); c.roundRect(x, 640, w, 30, 8); trazo(c, '#8a5a33', 4);
        for (const lx of [x + 20, x + w - 36]) { c.beginPath(); c.roundRect(lx, 666, 16, 66, 4); trazo(c, '#5a3b24', 3.5); }
        for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(x + 50 + i * (w - 80) / 5, 636, 24, 8, 0, 0, 7); trazo(c, '#ece7da', 3); }
      }
      // mesa caída (le falta una pata)
      c.save(); c.translate(470, 790); c.rotate(-0.22); c.beginPath(); c.roundRect(-130, 0, 260, 26, 8); trazo(c, '#8a5a33', 4); c.beginPath(); c.roundRect(-110, 24, 14, 50, 4); trazo(c, '#5a3b24', 3); c.restore();
      // sillas caídas
      for (const [x, y, a] of [[300, 770, 1.4], [1500, 760, -1.3], [1660, 830, 1.6]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-30, -6, 60, 12, 4); trazo(c, '#6b4a2b', 3); c.beginPath(); c.roundRect(-30, -50, 10, 50, 4); trazo(c, '#6b4a2b', 3); c.restore(); }
      // la silla apartada, de pie, con un plato servido: la que espera a alguien
      c.beginPath(); c.roundRect(646, 640, 14, 120, 4); trazo(c, '#7a5233', 3.5);
      c.beginPath(); c.roundRect(646, 700, 70, 14, 4); trazo(c, '#7a5233', 3.5);
      c.beginPath(); c.roundRect(702, 712, 14, 50, 4); trazo(c, '#7a5233', 3.5);
      c.beginPath(); c.ellipse(682, 694, 26, 8, 0, 0, 7); trazo(c, '#ece7da', 3);
      c.beginPath(); c.ellipse(682, 688, 12, 6, 0, 0, 7); trazo(c, '#c47a3a', 2.5);
    },
    anim(c, t, g) {
      estrellas(c, t, 31, 40, 240);
      guirnalda(c, 0, 800, 110, 90, 1, t, true);
      guirnalda(c, 1120, W, 120, 100, 2, t, true);
    },
  },

  escenario: {
    clave: g => (g.state.flags.cantante_suelta ? 'suelta' : 'pila'),
    fondo(c, g) {
      cielo(c, 620, ['#070b1f', '#151f48', '#2a3a70']); luna(c, 220, 120, 30);
      for (let i = 0; i < 10; i++) arbol(c, 40 + i * 200, 680, 300 + (i % 3) * 60);
      c.beginPath(); c.moveTo(0, 590); c.bezierCurveTo(700, 560, 1300, 600, W, 580); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      c.fillStyle = vertical(c, 560, H, ['#2f4a34', '#27402d', '#1f3324']); c.fill(); trazo(c, null, 4);
      // la glorieta
      c.beginPath(); c.moveTo(980, 720); c.lineTo(1000, 650); c.lineTo(1860, 650); c.lineTo(1880, 720); c.closePath(); trazo(c, '#8a5a33', 4);
      for (const x of [1030, 1290, 1560, 1810]) { c.beginPath(); c.roundRect(x - 9, 340, 18, 312, 6); trazo(c, '#e0d2b0', 3.5); }
      c.beginPath(); c.moveTo(960, 350); c.quadraticCurveTo(1200, 260, 1420, 140); c.quadraticCurveTo(1660, 260, 1900, 350); c.quadraticCurveTo(1420, 380, 960, 350); trazo(c, '#7a2e5c', 4);
      c.beginPath(); c.arc(1420, 132, 16, 0, 7); trazo(c, '#e3b23c', 3.5);
      banderines(c, 1000, 1840, 360, 40, ['#e3b23c', '#b8434a', '#9fd3e8', '#f0a3c8']);
      brillo(c, 1400, 600, 260, '255,190,140', 0.15);
      // la pila del tesoro (desaparece cuando la cantante suelta)
      if (!g.state.flags.cantante_suelta) {
        c.beginPath(); c.moveTo(1560, 650); c.quadraticCurveTo(1640, 470, 1700, 480); c.quadraticCurveTo(1760, 470, 1820, 650); c.closePath(); trazo(c, '#5a3b24', 4);
        const r = rng(71), cols = ['#bfe3f2', '#e3b23c', '#b8434a', '#9fd3e8', '#ece7da', '#7a2e5c', '#2f7a5a'];
        for (let i = 0; i < 26; i++) { const x = 1580 + r() * 220, y = 640 - r() * 140 * (1 - Math.abs(x - 1690) / 140); c.beginPath(); c.ellipse(x, y, 10 + r() * 14, 7 + r() * 8, r() * 3, 0, 7); trazo(c, cols[i % cols.length], 2.5); }
        c.beginPath(); c.moveTo(1650, 500); c.lineTo(1700, 470); c.lineTo(1750, 500); c.lineTo(1700, 510); c.closePath(); trazo(c, '#1c1c28', 3); // un sombrero
      }
    },
    anim(c, t) { estrellas(c, t, 51, 40, 330); },
  },

  taller: {
    clave: g => (g.state.flags.cerca_abierta ? 'abierta' : 'cerrada'),
    fondo(c, g) {
      cielo(c, 600, ['#070b1f', '#101a40', '#1f2e62']); luna(c, 300, 140, 34);
      mar(c, 430, 600);
      // la colina
      c.beginPath(); c.moveTo(0, 600); c.bezierCurveTo(500, 400, 1300, 360, W, 470); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      c.fillStyle = vertical(c, 380, H, ['#3a5a3c', '#2f4a32', '#263d29']); c.fill(); trazo(c, null, 4);
      // la casa torcida, con techo puntiagudo y planos clavados afuera
      c.beginPath(); c.moveTo(1020, 590); c.lineTo(1040, 220); c.lineTo(1600, 240); c.lineTo(1580, 590); c.closePath(); trazo(c, '#5a4a6a', 4);
      c.beginPath(); c.moveTo(980, 240); c.quadraticCurveTo(1300, 120, 1320, 40); c.quadraticCurveTo(1360, 140, 1650, 250); c.closePath(); trazo(c, '#3a2a4a', 4);
      c.beginPath(); c.moveTo(1320, 40); c.lineTo(1320, 0); c.stroke(); // la veleta
      c.beginPath(); c.moveTo(1300, 10); c.lineTo(1340, 10); c.lineTo(1320, -4); c.closePath(); trazo(c, '#e3b23c', 3);
      c.beginPath(); c.roundRect(1100, 320, 90, 80, 24); trazo(c, '#ffd27a', 4);
      brillo(c, 1145, 360, 160, '255,210,122', 0.2);
      c.beginPath(); c.roundRect(1420, 380, 90, 210, 16); trazo(c, '#2a2238', 4);
      for (let i = 0; i < 4; i++) { c.save(); c.translate(1220 + i * 50, 290); c.rotate((i - 1.5) * 0.08); c.beginPath(); c.rect(-20, -26, 40, 52); trazo(c, '#bcd6ee', 3); c.strokeStyle = '#5a7fa8'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -10); c.lineTo(12, -10); c.moveTo(-12, 2); c.lineTo(6, 2); c.stroke(); c.restore(); }
      // la cerca: tres candados cuando está cerrada, la puerta abierta después
      const abierta = !!g.state.flags.cerca_abierta;
      c.beginPath(); c.moveTo(800, 640); c.quadraticCurveTo(1300, 620, 1880, 640); c.lineWidth = 14; c.strokeStyle = LINEA; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#8a5a33'; c.stroke();
      for (let x = 810; x < 1880; x += 42) {
        if (abierta && x > 1140 && x < 1230) continue;
        const h = 120 + Math.sin(x) * 8;
        c.beginPath(); c.moveTo(x, 740); c.lineTo(x, 740 - h); c.lineTo(x + 12, 730 - h - 14); c.lineTo(x + 24, 740 - h); c.lineTo(x + 24, 740); c.closePath(); trazo(c, '#9a6b3a', 3.5);
      }
      if (abierta) { c.save(); c.translate(1236, 740); c.rotate(-0.5); c.beginPath(); c.roundRect(0, -120, 70, 120, 6); trazo(c, '#9a6b3a', 3.5); c.restore(); }
      else for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(1168, 640 + i * 30, 22, 20, 5); trazo(c, '#e3c04a', 3); c.beginPath(); c.arc(1179, 640 + i * 30, 7, Math.PI, 0); c.lineWidth = 3; c.stroke(); }
    },
    anim(c, t) { estrellas(c, t, 81, 60, 380); olas(c, t, 440, 590, 3, 'rgba(140,180,230,0.35)'); },
  },

  bosque: {
    fondo(c, g) {
      c.fillStyle = vertical(c, 0, 720, ['#071410', '#0d2219', '#143024']); c.fillRect(0, 0, W, 720);
      for (let i = 0; i < 16; i++) arbol(c, i * 130 + (i % 2) * 40, 690, 420 + (i % 4) * 80, '#0f2a1e', '#163626');
      // claridad donde estaba el árbol grande
      brillo(c, 650, 520, 380, '200,220,255', 0.1);
      c.beginPath(); c.moveTo(0, 690); c.bezierCurveTo(700, 660, 1300, 700, W, 680); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      c.fillStyle = vertical(c, 660, H, ['#38502f', '#2f4428', '#263821']); c.fill(); trazo(c, null, 4);
      // el árbol caído
      c.beginPath(); c.moveTo(220, 600); c.bezierCurveTo(500, 560, 800, 570, 1060, 560); c.lineTo(1070, 610); c.bezierCurveTo(800, 625, 500, 620, 230, 650); c.closePath(); trazo(c, '#6b4a2b', 4);
      c.beginPath(); c.ellipse(1066, 585, 18, 26, 0, 0, 7); trazo(c, '#d9b07a', 4);
      c.beginPath(); c.ellipse(190, 600, 120, 80, 0.2, 0, 7); trazo(c, '#1f4a36', 4);
      // los tocones, muchos
      for (const [x, y] of [[360, 860], [520, 930], [160, 1000], [1200, 890], [1360, 990], [1680, 860], [840, 1010], [1020, 860]]) tocon(c, x, y, 54);
      // la pila de troncos de todas las medidas
      const r = rng(17);
      for (let i = 0; i < 9; i++) { const w = 90 + r() * 100, x = 1510 + (i % 3) * 20, y = 830 - Math.floor(i / 3) * 28; c.beginPath(); c.roundRect(x, y, w, 26, 12); trazo(c, i % 2 ? '#7a5233' : '#8a6a3e', 3); c.beginPath(); c.ellipse(x + w, y + 13, 8, 13, 0, 0, 7); trazo(c, '#d9b07a', 3); }
    },
    anim(c, t) {
      // luciérnagas
      const r = rng(23);
      for (let i = 0; i < 18; i++) { const x = r() * W + Math.sin(t * 0.7 + i) * 30, y = 300 + r() * 400 + Math.cos(t * 0.9 + i) * 20; const k = Math.max(0, Math.sin(t * 2 + i * 3)); if (k > 0.2) brillo(c, x, y, 14, '220,255,150', 0.5 * k); }
    },
    frente(c) { c.fillStyle = 'rgba(6,16,12,0.55)'; for (const x of [-30, 880, 1860]) { c.beginPath(); c.roundRect(x, 0, 60, H, 20); c.fill(); } },
  },

  rocas: {
    clave: g => (g.state.flags.luces_apagadas ? 'apagadas' : 'fiesta'),
    fondo(c, g) {
      cielo(c, 400, ['#04071a', '#0c1535', '#182650']);
      luna(c, 1620, 120, 34);
      mar(c, 400, H);
      // la isla central, que queda atrás, con tres lucecitas
      c.beginPath(); c.moveTo(60, 402); c.bezierCurveTo(140, 340, 300, 330, 380, 402); c.closePath(); trazo(c, '#0b1532', 3.5);
      for (const x of [170, 215, 260]) { brillo(c, x, 384, 16, '255,210,122', 0.7); }
      // la isla de la fiesta, a lo lejos: la mitad de las luces se apagan después de la campanada
      c.beginPath(); c.moveTo(1180, 402); c.bezierCurveTo(1240, 360, 1400, 350, 1460, 402); c.closePath(); trazo(c, '#0b1532', 3.5);
      const r = rng(13);
      for (let i = 0; i < 18; i++) { const x = 1220 + r() * 200, y = 382 + r() * 16; if (!g.state.flags.luces_apagadas || i % 2) { c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }
      // rocas que asoman del agua
      for (const [x, y, w, h] of [[200, 760, 220, 150], [1380, 640, 180, 120], [1620, 860, 260, 170], [520, 560, 140, 80]]) {
        c.beginPath(); c.moveTo(x, y + h); c.bezierCurveTo(x + 10, y + 20, x + w * 0.4, y - 20, x + w * 0.6, y + 10); c.bezierCurveTo(x + w * 0.8, y + 20, x + w, y + h * 0.5, x + w, y + h); c.closePath(); trazo(c, '#2a3340', 4);
        c.strokeStyle = 'rgba(230,240,255,0.7)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 10, y + h); c.quadraticCurveTo(x + w / 2, y + h - 14, x + w + 10, y + h); c.stroke();
      }
      // la balsa, debajo del protagonista
      balsaDibujo(c, 800, 640, true);
    },
    anim(c, t, g) {
      estrellas(c, t, 61, 50, 360);
      olas(c, t, 410, H, 9);
      if (g.state.flags.niebla) { for (let i = 0; i < 5; i++) { const x = (t * 30 + i * 420) % (W + 600) - 300; c.fillStyle = 'rgba(200,210,230,0.28)'; c.beginPath(); c.ellipse(x, 500 + i * 90, 520, 120, 0, 0, 7); c.fill(); } }
      if (g.state.flags.faro_luz) {
        const k = Math.max(0, Math.sin(t * 1.5));
        c.fillStyle = `rgba(255,240,190,${0.12 + 0.25 * k})`;
        c.beginPath(); c.moveTo(W, 160); c.lineTo(500, 520); c.lineTo(1300, 860); c.closePath(); c.fill();
      }
    },
  },

  faro: {
    fondo(c, g) {
      cielo(c, 520, ['#04071a', '#0e1838', '#1c2b5a']);
      mar(c, 500, 760);
      // el peñasco y el faro, a la derecha
      c.beginPath(); c.moveTo(1300, 780); c.bezierCurveTo(1360, 600, 1520, 560, 1620, 600); c.bezierCurveTo(1760, 620, 1860, 700, W, 760); c.lineTo(W, 800); c.closePath(); trazo(c, '#2a3340', 4);
      c.beginPath(); c.moveTo(1560, 600); c.lineTo(1580, 150); c.lineTo(1660, 150); c.lineTo(1690, 600); c.closePath(); trazo(c, '#e8e0d0', 4);
      for (const y of [260, 380, 500]) { c.beginPath(); c.moveTo(1576, y); c.lineTo(1676, y); c.lineTo(1680, y + 40); c.lineTo(1572, y + 40); c.closePath(); trazo(c, '#b8434a', 3); }
      c.beginPath(); c.rect(1570, 100, 100, 54); trazo(c, '#ffe9a8', 4);
      c.beginPath(); c.moveTo(1560, 100); c.lineTo(1620, 60); c.lineTo(1680, 100); c.closePath(); trazo(c, '#2a2238', 4);
      // la playa
      c.beginPath(); c.moveTo(0, 760); c.bezierCurveTo(500, 730, 1100, 770, W, 760); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      c.fillStyle = vertical(c, 740, H, ['#c9a26a', '#a88250', '#8a6a3e']); c.fill(); trazo(c, null, 4);
      // la balsa, recién llegada
      balsaDibujo(c, 160, 780, true);
      // la barquera, de lejos: una silueta sobre el peñasco, delante del faro, a contraluz
      c.fillStyle = '#05060c';
      c.beginPath(); c.ellipse(1618, 512, 14, 17, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(1596, 530); c.lineTo(1640, 530); c.lineTo(1660, 640); c.lineTo(1576, 640); c.closePath(); c.fill();
      c.lineWidth = 9; c.strokeStyle = '#05060c'; c.beginPath(); c.moveTo(1600, 540); c.lineTo(1570, 488); c.stroke();
    },
    anim(c, t, g) {
      estrellas(c, t, 71, 50, 480);
      olas(c, t, 510, 750, 5);
      const ang = t * 0.8, bx = Math.cos(ang) * 700;
      c.fillStyle = `rgba(255,233,168,${0.08 + 0.12 * Math.abs(Math.cos(ang))})`;
      c.beginPath(); c.moveTo(1620, 128); c.lineTo(1620 + bx, 40); c.lineTo(1620 + bx, 220); c.fill();
      // el farol de la barquera
      brillo(c, 1568, 484, 40, '255,240,190', 0.8);
      if (g.state.flags.luz_encima) {
        c.fillStyle = 'rgba(255,248,215,0.3)';
        c.beginPath(); c.moveTo(1568, 484); c.lineTo(600, 640); c.lineTo(820, 1020); c.closePath(); c.fill();
        brillo(c, 740, 800, 300, '255,248,215', 0.45);
      }
    },
    // El plano en contrapicado: la barquera desde abajo, enorme, con el faro detrás. No se le ve la cara.
    frente(c, t, g) {
      if (!g.state.flags.contrapicado) return;
      contrapicado(c, t);
    },
  },
};

// la balsa: troncos atados, y la vela si ya está
// Dibujos con código que van encima de un fondo ilustrado.
const DIBUJOS = {
  // el portón del taller, abierto: el hueco con el patio en sombra y la hoja vista de canto, contra el poste
  puerta_abierta(c, t, g) {
    const fondo = img('arte/taller.jpg');
    if (!(fondo.complete && fondo.naturalWidth)) return;
    const sx = fondo.naturalWidth / W, sy = fondo.naturalHeight / H;
    c.save();
    c.beginPath(); c.moveTo(790, 600); c.quadraticCurveTo(880, 540, 965, 590); c.lineTo(965, 812); c.lineTo(790, 812); c.closePath(); c.clip();
    // el patio de adentro: el sendero de tierra que sigue hacia la casa, en sombra
    c.drawImage(fondo, 815 * sx, 815 * sy, 150 * sx, 90 * sy, 790, 548, 175, 266);
    const gr = c.createLinearGradient(0, 548, 0, 812);
    gr.addColorStop(0, 'rgba(8,10,22,0.8)'); gr.addColorStop(0.55, 'rgba(8,10,22,0.5)'); gr.addColorStop(1, 'rgba(8,10,22,0.2)');
    c.fillStyle = gr; c.fillRect(780, 540, 200, 280);
    c.restore();
    // la hoja del portón, de canto contra el poste de la derecha
    c.save();
    c.drawImage(fondo, 785 * sx, 555 * sy, 180 * sx, 258 * sy, 948, 548, 44, 266);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(948, 548, 44, 266);
    c.restore();
  },
};

function contrapicado(c, t) {
  c.fillStyle = vertical(c, 0, H, ['#1a2a58', '#0c1430', '#03050c']); c.fillRect(0, 0, W, H);
  estrellas(c, t, 91, 40, 500);
  // el faro visto desde abajo: las paredes se juntan hacia arriba
  c.beginPath(); c.moveTo(1180, H); c.lineTo(1080, 120); c.lineTo(1240, 120); c.lineTo(1620, H); c.closePath();
  c.fillStyle = vertical(c, 120, H, ['#3a3a48', '#20202c', '#0c0c14']); c.fill();
  for (const [y, w] of [[300, 0.35], [560, 0.6], [840, 0.85]]) {
    const x0 = 1080 - (1080 - 1180) * w, x1 = 1240 + (1620 - 1240) * w;
    c.fillStyle = 'rgba(120,30,40,0.55)'; c.fillRect(x0, y, x1 - x0, 46 * (0.6 + w));
  }
  // la luz del faro, justo detrás de la cabeza: la deja a contraluz
  const pulso = 0.85 + 0.15 * Math.sin(t * 2.2);
  brillo(c, 1160, 150, 520, '255,236,170', 0.55 * pulso);
  brillo(c, 1160, 150, 180, '255,250,225', 0.9 * pulso);
  const ang = t * 0.8;
  c.fillStyle = `rgba(255,240,190,${0.12 + 0.18 * Math.abs(Math.cos(ang))})`;
  c.beginPath(); c.moveTo(1160, 150); c.lineTo(1160 + Math.cos(ang) * 2200, 60); c.lineTo(1160 + Math.cos(ang) * 2200, 300); c.fill();
  // la barquera: piernas abiertas que salen del cuadro, el cuerpo que se angosta hacia arriba
  const sombra = '#020308';
  c.save();
  c.shadowColor = 'rgba(255,236,180,0.9)'; c.shadowBlur = 26; // el borde iluminado por detrás
  c.fillStyle = sombra;
  c.beginPath();
  c.moveTo(560, H + 20); c.lineTo(820, 560); c.lineTo(900, 360); c.lineTo(1040, 300); c.lineTo(1250, 300);
  c.lineTo(1360, 370); c.lineTo(1420, 570); c.lineTo(1660, H + 20); c.lineTo(1300, H + 20); c.lineTo(1120, 700); c.lineTo(960, H + 20);
  c.closePath(); c.fill();
  // la capa que flamea
  const v = Math.sin(t * 1.7) * 30;
  c.beginPath(); c.moveTo(1360, 370); c.quadraticCurveTo(1560 + v, 600, 1720 + v, 980); c.lineTo(1500, 980); c.lineTo(1420, 570); c.closePath(); c.fill();
  // la cabeza, chica y lejos, con sombrero de ala
  c.beginPath(); c.ellipse(1150, 230, 70, 82, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(1150, 178, 170, 34, -0.05, 0, 7); c.fill();
  // el brazo que señala hacia abajo, hacia quien mira
  c.lineCap = 'round'; c.lineWidth = 70; c.strokeStyle = sombra;
  c.beginPath(); c.moveTo(980, 380); c.lineTo(760, 620); c.lineTo(620, 760); c.stroke();
  // el brazo en alto con el farol
  c.lineWidth = 64; c.beginPath(); c.moveTo(1300, 380); c.lineTo(1480, 230); c.lineTo(1540, 110); c.stroke();
  c.restore();
  brillo(c, 1550, 80, 120, '255,240,190', 0.9);
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.ellipse(1550, 80, 18, 24, 0, 0, 7); c.fill();
  // viñeta
  const vg = c.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.65)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}

function balsaDibujo(c, x, y, conVela) {
  for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(x + i * 54, y + 90, 50, 58, 14); trazo(c, '#8a6a3e', 3.5); }
  c.strokeStyle = '#e3b23c'; c.lineWidth = 6;
  for (const yy of [y + 106, y + 132]) { c.beginPath(); c.moveTo(x - 4, yy); c.lineTo(x + 324, yy); c.stroke(); }
  if (conVela) {
    c.beginPath(); c.roundRect(x + 156, y - 140, 12, 236, 4); trazo(c, '#6b4a2b', 3);
    c.beginPath(); c.moveTo(x + 168, y - 130); c.quadraticCurveTo(x + 280, y - 60, x + 168, y + 60); c.closePath(); trazo(c, '#7a2e5c', 4);
    c.fillStyle = '#e0b04a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + 186 + (i % 2) * 14, y - 90 + i * 30, 3.5, 0, 7); c.fill(); }
  }
}

// ---------------------------------------------------------------- objetos que se agarran
const OBJETOS = {
  // provisorio, hasta que haya ilustración: un destornillador apoyado en la mesa
  destornillador(c, x, y, t) {
    c.save(); c.translate(x, y); c.rotate(-0.35);
    c.lineCap = 'round';
    c.strokeStyle = '#2a1a10'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(62, 0); c.stroke();
    c.strokeStyle = '#b9c2c9'; c.lineWidth = 5; c.beginPath(); c.moveTo(2, 0); c.lineTo(60, 0); c.stroke();
    c.fillStyle = '#c0392b'; c.strokeStyle = '#2a1a10'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(-44, -9, 46, 18, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-38, -6, 32, 4);
    const b = 0.5 + Math.sin(t * 3) * 0.5; c.fillStyle = `rgba(255,240,200,${0.25 * b})`; c.beginPath(); c.arc(58, 0, 6, 0, 7); c.fill();
    c.restore();
  },
  farol(c, x, y, t) {
    brillo(c, x + 14, y + 20, 110 + Math.sin(t * 6) * 6, '255,210,122', 0.35);
    c.beginPath(); c.roundRect(x + 10, y + 50, 8, 60, 3); trazo(c, '#4a321f', 3);
    c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x + 28, y + 10); c.lineTo(x + 24, y + 50); c.lineTo(x + 4, y + 50); c.closePath(); trazo(c, '#ffd27a', 3.5);
    c.beginPath(); c.moveTo(x + 2, y + 10); c.quadraticCurveTo(x + 14, y - 8, x + 26, y + 10); trazo(c, '#3a2f22', 3.5);
  },
  zapato(c, x, y) {
    c.beginPath(); c.moveTo(x, y + 26); c.lineTo(x + 6, y + 8); c.quadraticCurveTo(x + 22, y, x + 30, y + 10); c.quadraticCurveTo(x + 56, y + 12, x + 60, y + 26); c.closePath(); trazo(c, '#1c1c28', 3.5);
    c.beginPath(); c.ellipse(x + 40, y + 16, 6, 3, 0, 0, 7); c.fillStyle = '#9a9ac0'; c.fill();
  },
  pata(c, x, y) {
    c.save(); c.translate(x, y); c.rotate(-0.1);
    c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(30, -4, 60, 14, 90, 4); c.bezierCurveTo(110, -2, 120, 8, 124, 14); c.lineTo(120, 22); c.bezierCurveTo(90, 18, 40, 26, 0, 20); c.closePath(); trazo(c, '#b07a45', 3.5);
    c.strokeStyle = '#e0b880'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 12); c.quadraticCurveTo(60, 8, 100, 12); c.stroke();
    c.restore();
  },
  papeles(c, x, y) {
    for (const [dx, dy, a, col] of [[0, 0, -0.2, '#f2ecdf'], [54, 18, 0.15, '#efe3c8'], [104, -10, -0.05, '#f5efe4']]) {
      c.save(); c.translate(x + dx, y + dy); c.rotate(a); c.beginPath(); c.rect(0, 0, 40, 30); trazo(c, col, 3);
      c.strokeStyle = '#6a6a7a'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(6, 8 + i * 7); c.lineTo(32, 8 + i * 7); c.stroke(); }
      c.restore();
    }
  },
  rama(c, x, y) {
    c.beginPath(); c.moveTo(x, y + 8); c.quadraticCurveTo(x + 60, y - 2, x + 130, y + 6); c.lineTo(x + 130, y + 14); c.quadraticCurveTo(x + 60, y + 8, x, y + 16); c.closePath(); trazo(c, '#7a5233', 3);
    c.beginPath(); c.ellipse(x + 40, y - 6, 12, 6, -0.5, 0, 7); trazo(c, '#2a7048', 2.5);
  },
  troncos(c, x, y) {
    for (let i = 0; i < 6; i++) { const xx = x + (i % 3) * 8, yy = y + 36 - Math.floor(i / 3) * 24; c.beginPath(); c.roundRect(xx, yy, 170, 24, 11); trazo(c, '#8a6a3e', 3); c.beginPath(); c.ellipse(xx + 170, yy + 12, 7, 12, 0, 0, 7); trazo(c, '#d9b07a', 3); }
  },
  balsa(c, x, y) { balsaDibujo(c, x, y, true); },
  vidrioCasi(c, x, y, t) {
    const k = (Math.sin(t * 1.3) + 1) / 2;
    brillo(c, x + 16, y + 8, 60, '200,220,255', 0.15 + k * 0.25);
    c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x + 10, y); c.lineTo(x + 34, y + 4); c.lineTo(x + 28, y + 18); c.closePath(); trazo(c, '#c4dcf4', 3);
    c.fillStyle = '#fff'; c.fillRect(x + 12, y + 6, 10, 3);
  },
};
