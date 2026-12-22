// Un personaje en escena: camina, mira, habla y tiene animaciones.
// Su posición se guarda en state.actors, así una partida guardada vuelve a ponerlo donde estaba.
//
// Se dibuja como títere en piezas (Titere.js), con el aspecto de src/data/titeres.js.
// Alternativa: si el personaje tiene `sprite` (hoja de cuadros) en personajes.js, se usa esa.

import { findPath } from './Path.js';
import { dibujarTitere } from './Titere.js';
import { clamp } from './util.js';
import { check } from './Conditions.js';

const ALTO = 250; // alto aproximado de un personaje a escala 1, en pixeles de la ilustración

export class Actor {
  constructor(id, def, game) {
    this.id = id;
    this.def = def;
    this.game = game;
    this.path = [];
    this.dist = 0; this.vel = 0; this.giro = 0;
    this.arrive = null;
    this.talking = false;
    this.mouth = 0;
    this.t = Math.random() * 10;
    this.cabeza = null;
    if (def.sprite?.src && typeof Image !== 'undefined') {
      this.img = new Image();
      this.img.src = def.sprite.src;
    }
    // Ilustración entera (una imagen por estado): def.imagenes = [{ src, when?, mira? }]
    if (def.imagenes?.length && typeof Image !== 'undefined') {
      this.imagenes = def.imagenes.map(e => { const im = new Image(); im.src = e.src; return { ...e, im }; });
    }
    // Ciclo de caminata cuadro a cuadro: def.caminar = { src, frames, fps }, una tira horizontal mirando a la derecha
    if (def.caminar?.src && typeof Image !== 'undefined') {
      this.caminarImg = new Image(); this.caminarImg.src = def.caminar.src;
    }
    // Acciones cuadro a cuadro, por nombre de animación: def.acciones = { cortar: { src, frames, fps, alto, when? } }
    this.accionImg = {};
    // Hablar cuadro a cuadro: def.hablar = { src, frames, fps, orden? } o una lista de esos con `when`
    this.hablas = [].concat(def.hablar || []).map(h => {
      if (typeof Image === 'undefined') return { ...h };
      const im = new Image(); im.src = h.src; return { ...h, im };
    });
    for (const [n, a] of Object.entries(def.acciones || {})) {
      if (typeof Image === 'undefined') break;
      const im = new Image(); im.src = a.src; this.accionImg[n] = im;
    }
  }

  get s() { return this.game.state.actors[this.id]; }
  get x() { return this.s.x; } set x(v) { this.s.x = v; }
  get y() { return this.s.y; } set y(v) { this.s.y = v; }
  get room() { return this.s.room; }
  get facing() { return this.s.facing || 'right'; } set facing(v) { this.s.facing = v; }
  get anim() { return this.s.anim || 'idle'; } set anim(v) { this.s.anim = v; }
  get walking() { return this.path.length > 0; }

  scale() {
    const sc = this.game.roomDef(this.room)?.scale;
    if (!sc) return 1;
    const t = clamp((this.y - sc.y0) / (sc.y1 - sc.y0), 0, 1);
    return sc.s0 + (sc.s1 - sc.s0) * t;
  }
  alto() { return ALTO * (this.game.aspecto(this.id)?.alto || 1) * this.scale(); }
  /** Dónde va el subtítulo: sobre la cabeza, tal como quedó en el último dibujo. */
  head() { return this.cabeza || [this.x, this.y - this.alto() - 12]; }
  hitRect() {
    const s = this.scale(), a = this.game.aspecto(this.id) || {}, h = this.alto();
    const w = 70 * (a.ancho || 1) * s;
    return [this.x - w / 2, this.y - h, w, h];
  }

  /** Camina hasta un punto. La promesa se cumple al llegar (o al ser interrumpida). */
  walkTo(p, g = this.game) {
    if (this.arrive) { this.arrive(); this.arrive = null; }
    const poly = g.walkPoly(this.room, this.id);
    this.path = poly ? findPath([this.x, this.y], p, poly) : [p];
    return new Promise(res => {
      if (!this.path.length) return res();
      this.arrive = res;
    });
  }
  /** Se desliza en línea recta, sin animación de caminar, en `dur` segundos. */
  glideTo(p, dur) {
    return new Promise(res => { this.glide = { from: [this.x, this.y], to: p, t: 0, dur, res }; });
  }
  stop() { this.path = []; if (this.arrive) { this.arrive(); this.arrive = null; } }

  update(dt) {
    this.t += dt;
    if (this.talking) {
      this.mouthT = (this.mouthT || 0) - dt;
      if (this.mouthT <= 0) { this.mouth = this.mouth ? 0 : 1; this.mouthT = 0.08 + Math.random() * 0.12; }
    } else this.mouth = 0;
    if (this.glide) {
      const gl = this.glide; gl.t += dt;
      const k = Math.min(1, gl.t / gl.dur), e = k * k * (3 - 2 * k);
      this.x = gl.from[0] + (gl.to[0] - gl.from[0]) * e;
      this.y = gl.from[1] + (gl.to[1] - gl.from[1]) * e;
      if (k >= 1) { this.glide = null; gl.res(); }
    }
    // el giro: al cambiar de lado, la figura se angosta y se da vuelta en un instante (no salta)
    if (this.giro > 0) this.giro = Math.max(0, this.giro - dt);
    if (!this.path.length) { this.vel = 0; this.dist = 0; return; }
    // arranca y frena suave; hacia el fondo avanza menos en pantalla (perspectiva)
    const max = (this.def.speed || 240) * Math.max(0.55, this.scale());
    const resta = this.path.reduce((s, p, i) => s + Math.hypot(p[0] - (i ? this.path[i - 1][0] : this.x), p[1] - (i ? this.path[i - 1][1] : this.y)), 0);
    const frena = Math.min(1, 0.35 + resta / (max * 0.35));
    this.vel = Math.min(max * frena, (this.vel || max * 0.35) + max * dt * 5);
    let step = this.vel * dt;
    while (step > 0 && this.path.length) {
      const [tx, ty] = this.path[0];
      const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 2) { const f = dx < 0 ? 'left' : 'right'; if (f !== this.facing) { this.facing = f; this.giro = 0.12; } }
      const lento = 1 - 0.4 * Math.abs(dy) / (d || 1); // en vertical va más despacio
      const s2 = step * lento;
      if (d <= s2) { this.x = tx; this.y = ty; this.path.shift(); step -= d / lento; this.dist += d; }
      else { this.x += dx / d * s2; this.y += dy / d * s2; this.dist += s2; step = 0; }
    }
    if (!this.path.length && this.arrive) { const r = this.arrive; this.arrive = null; r(); }
  }

  draw(ctx) {
    if (this.def.oculto && check(this.def.oculto, this.game)) return; // en una toma propia no se dibuja
    const s = this.scale();
    if (this.imagenes) {
      const e = this.imagenes.find(e => !e.when || check(e.when, this.game));
      if (e?.im.complete && e.im.naturalWidth) return this.drawImagen(ctx, s, e);
    }
    if (this.img?.complete && this.img.naturalWidth) return this.drawSprite(ctx, s);
    const aspecto = this.game.aspecto(this.id);
    if (!aspecto) return;
    this.cabeza = dibujarTitere(ctx, this, aspecto, s, this.game, { flip: this.facing === 'left' });
  }

  /** Una ilustración entera: se escala al alto del personaje y respira un poco. */
  drawImagen(ctx, s, e) {
    const im = e.im, h = this.alto(), w = im.naturalWidth * h / im.naturalHeight;
    const respira = 1 + Math.sin(this.t * 2.2) * 0.008;
    const paso = this.walking ? Math.abs(Math.sin(this.t * 9)) * 6 * s : 0;
    const habla = this.talking ? Math.sin(this.t * 14) * 0.012 : 0;
    let cam = null, ci = null;
    // una acción con `mantener` (sentado, remando) sigue aunque el personaje hable
    const fija = this.def.acciones?.[this.anim]?.mantener;
    const hablaCuadros = !fija && !this.walking && this.talking && this.hablas.find(h => !h.when || check(h.when, this.game));
    if (hablaCuadros) {
      cam = hablaCuadros; ci = hablaCuadros.im;
    } else if (this.walking) { const c = this.def.caminar; if (c && (!c.when || check(c.when, this.game))) { cam = c; ci = this.caminarImg; } }
    else {
      const ac = this.def.acciones?.[this.anim];
      if (ac && (!ac.when || check(ac.when, this.game))) { cam = ac; ci = this.accionImg[this.anim]; }
    }
    if (cam && ci?.complete && ci.naturalWidth) {
      const fw = ci.naturalWidth / cam.frames, fh = ci.naturalHeight;
      const ch = h * (cam.alto || 1), cw = fw * ch / fh;
      let f;
      if (cam === this.def.caminar && cam.ciclo) {
        // los pies no patinan: el cuadro avanza con la distancia recorrida, no con el reloj.
        // ciclo = cuánto avanza un ciclo completo, en altos del personaje; pesos = cuánto dura cada cuadro
        const pesos = cam.pesos || Array(cam.frames).fill(1), total = pesos.reduce((a, b) => a + b, 0);
        let u = ((this.dist || 0) / (cam.ciclo * ch)) % 1 * total;
        f = 0; while (f < pesos.length - 1 && u >= pesos[f]) { u -= pesos[f]; f++; }
      } else {
        const paso = Math.floor(this.t * (cam.fps || 10));
        f = cam.orden ? cam.orden[paso % cam.orden.length] : paso % cam.frames;
      }
      ctx.save();
      ctx.translate(Math.round(this.x), this.y);
      if (this.facing === 'left') ctx.scale(-1, 1);
      if (this.giro > 0) ctx.scale(0.55 + 0.45 * (1 - this.giro / 0.12), 1);
      ctx.drawImage(ci, f * fw, 0, fw, fh, -cw / 2, -ch, cw, ch);
      ctx.restore();
      this.cabeza = [this.x, this.y - ch - 12];
      return;
    }
    let flip = this.facing === 'left';
    if (e.mira === 'left') flip = !flip;
    if (this.anim === 'flotar' || this.anim === 'tendido') {
      // acostado boca arriba: la cabeza hacia la izquierda
      const ola = this.anim === 'flotar' ? Math.sin(this.t * 1.6) * 6 * s : 0;
      ctx.save();
      ctx.translate(Math.round(this.x), this.y - w * 0.35 + ola);
      ctx.rotate(-Math.PI / 2 + (this.anim === 'flotar' ? Math.sin(this.t * 1.1) * 0.04 : 0));
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
      ctx.restore();
      this.cabeza = [this.x - h / 2, this.y - w - 12];
      return;
    }
    ctx.save();
    ctx.translate(Math.round(this.x), this.y - paso);
    if (flip) ctx.scale(-1, 1);
    if (this.giro > 0) ctx.scale(0.55 + 0.45 * (1 - this.giro / 0.12), 1);
    ctx.rotate(this.walking ? Math.sin(this.t * 9) * 0.03 : habla);
    ctx.drawImage(im, -w / 2, -h * respira, w, h * respira);
    ctx.restore();
    this.cabeza = [this.x, this.y - h - 12];
  }

  /** Hoja de cuadros: def.sprite = { src, fw, fh, anims: { idle: {row, frames, fps}, walk: …, talk: … } } */
  drawSprite(ctx, s) {
    const sp = this.def.sprite;
    const name = this.walking ? 'walk' : this.talking ? 'talk' : this.anim;
    const a = sp.anims[name] || sp.anims.idle;
    const f = Math.floor(this.t * (a.fps || 8)) % a.frames;
    const w = sp.fw * s * (sp.scale || 1), h = sp.fh * s * (sp.scale || 1);
    ctx.save();
    ctx.translate(Math.round(this.x), 0);
    if (this.facing === 'left') ctx.scale(-1, 1);
    ctx.drawImage(this.img, f * sp.fw, a.row * sp.fh, sp.fw, sp.fh, -w / 2, this.y - h, w, h);
    ctx.restore();
    this.cabeza = [this.x, this.y - h - 12];
  }
}
