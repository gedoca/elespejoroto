// Efectos de pantalla y animaciones especiales:
// temblor, destello, fundido a negro, el vidrio que estalla, y los objetos
// que vuelan a la bolsa cuando se agarran.

import { W, H } from './config.js';

export class Fx {
  constructor(game) {
    this.g = game;
    this.fade = 0;          // 0 transparente · 1 negro
    this.fadeAnim = null;
    this.flash = 0;
    this.shakeT = 0; this.shakeAmp = 0;
    this.shards = null;     // el vidrio estallando
    this.flyers = [];
  }

  async play(name, c = {}) {
    const g = this.g;
    switch (name) {
      case 'black': this.fade = 1; return;
      case 'clear': this.fade = 0; return;
      case 'fadeOut': return this.fadeTo(1, c.dur ?? 0.8);
      case 'fadeIn': return this.fadeTo(0, c.dur ?? 0.8);
      case 'flash': this.flash = 1; g.audio.sfx(c.sfx || ''); return g.wait(0.25);
      case 'shake': this.shakeT = c.dur ?? 0.5; this.shakeAmp = (c.amp ?? 3) * 4; return g.wait(this.shakeT);
      case 'shatter': this.shatter(); g.audio.sfx('vidrio'); await g.wait(c.dur ?? 1.8); this.shards = null; this.fade = 1; return;
      default: throw new Error('Efecto inexistente: ' + name);
    }
  }

  fadeTo(v, dur) {
    if (this.fadeAnim) this.fadeAnim.res();
    if (dur <= 0) { this.fade = v; return Promise.resolve(); }
    return new Promise(res => { this.fadeAnim = { from: this.fade, to: v, t: 0, dur, res }; });
  }

  /** Copia la pantalla actual y la parte en triángulos que caen. */
  shatter() {
    const cv = this.g.canvas;
    const snap = document.createElement('canvas');
    snap.width = cv.width; snap.height = cv.height;
    snap.getContext('2d').drawImage(cv, 0, 0);
    const shards = [], cols = 9, rows = 5, cw = cv.width / cols, rh = cv.height / rows;
    const jit = (x, y) => [x + (Math.random() - 0.5) * cw * 0.5, y + (Math.random() - 0.5) * rh * 0.5];
    const pts = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const edge = i === 0 || j === 0 || i === cols || j === rows;
      pts.push(edge ? [i * cw, j * rh] : jit(i * cw, j * rh));
    }
    const P = (i, j) => pts[j * (cols + 1) + i];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      for (const tri of [[P(i, j), P(i + 1, j), P(i, j + 1)], [P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]]) {
        const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        const dx = cx - cv.width / 2, dy = cy - cv.height / 2;
        shards.push({ tri, cx, cy, x: 0, y: 0, vx: dx * 0.6 + (Math.random() - 0.5) * 160, vy: dy * 0.4 - 120 - Math.random() * 160, r: 0, vr: (Math.random() - 0.5) * 4, delay: Math.random() * 0.25 });
      }
    }
    this.shards = { snap, list: shards, t: 0 };
  }

  flyToBag(from, item) {
    this.flyers.push({ from, to: [W - 150, H - 50], t: 0, dur: 0.6, glyph: item?.glyph || '•', icon: item?.icon });
  }

  update(dt) {
    const fa = this.fadeAnim;
    if (fa) {
      fa.t += dt;
      const k = Math.min(1, fa.t / fa.dur);
      this.fade = fa.from + (fa.to - fa.from) * k;
      if (k >= 1) { this.fadeAnim = null; fa.res(); }
    }
    this.flash = Math.max(0, this.flash - dt * 4);
    this.shakeT = Math.max(0, this.shakeT - dt);
    if (this.shards) {
      this.shards.t += dt;
      for (const s of this.shards.list) {
        if (this.shards.t < s.delay) continue;
        s.vy += 1040 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt;
      }
    }
    this.flyers = this.flyers.filter(f => (f.t += dt) < f.dur);
  }

  offset() {
    if (this.shakeT <= 0) return [0, 0];
    return [Math.round((Math.random() - 0.5) * 2 * this.shakeAmp), Math.round((Math.random() - 0.5) * 2 * this.shakeAmp)];
  }

  /** Devuelve true si el vidrio está estallando (la sala no se dibuja). */
  drawShards(ctx) {
    if (!this.shards) return false;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    for (const s of this.shards.list) {
      ctx.save();
      ctx.translate(s.cx + s.x, s.cy + s.y); ctx.rotate(s.r); ctx.translate(-s.cx, -s.cy);
      ctx.beginPath(); ctx.moveTo(...s.tri[0]); ctx.lineTo(...s.tri[1]); ctx.lineTo(...s.tri[2]); ctx.closePath();
      ctx.clip();
      ctx.drawImage(this.shards.snap, 0, 0);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(220,235,255,0.5)'; ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  drawOverlay(ctx) {
    for (const f of this.flyers) {
      const k = f.t / f.dur, e = k * k * (3 - 2 * k);
      const x = f.from[0] + (f.to[0] - f.from[0]) * e;
      const y = f.from[1] + (f.to[1] - f.from[1]) * e - Math.sin(k * Math.PI) * 160;
      if (f.icon) {
        f.im ||= Object.assign(new Image(), { src: f.icon });
        if (f.im.complete && f.im.naturalWidth) {
          const z = 150 - k * 70, w = f.im.naturalWidth >= f.im.naturalHeight ? z : z * f.im.naturalWidth / f.im.naturalHeight;
          const h = w * f.im.naturalHeight / f.im.naturalWidth; ctx.drawImage(f.im, x - w / 2, y - h / 2, w, h); continue;
        }
      }
      ctx.font = `${Math.round(64 - k * 20)}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(f.glyph, x, y);
    }
    if (this.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${this.flash})`; ctx.fillRect(0, 0, W, H); }
    if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${this.fade})`; ctx.fillRect(0, 0, W, H); }
  }
}
