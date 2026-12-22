// El corazón del motor: une el estado, las salas, los personajes, los guiones,
// la interfaz, el audio y los efectos. No sabe nada de la historia: la historia
// está toda en src/data/.

import { State } from './State.js';
import { check } from './Conditions.js';
import { COMMANDS, commandOf } from './Commands.js';
import { Actor } from './Actor.js';
import { AudioSys } from './Audio.js';
import { Fx } from './Fx.js';
import { lineId, readTime, normalize } from './util.js';
import { clampInside } from './Path.js';
import { Nube } from './Nube.js';

import { W, H } from './config.js';
export { W, H };

export class Game {
  constructor({ canvas, data, ui, art, minigames }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.data = data;
    this.state = new State();
    this.audio = new AudioSys(data.manifest);
    this.fx = new Fx(this);
    this.ui = ui; ui.game = this;
    this.art = art;
    this.minigames = minigames;
    this.actors = {};
    this.timers = [];
    this.time = 0;
    this.timeScale = 1;
    this.textSpeed = 1;
    this.busy = 0;
    this.debug = false;
    this.errors = [];
    this.autoChoose = []; // para pruebas automáticas: índices de opciones a elegir
  }

  // ------------------------------------------------------------------ arranque
  newGame(mode) {
    this.state.clear();
    if (mode) this.state.mode = mode;
    this.actors = {};
    this.initActors();
    const st = this.data.characters.prota.start;
    this.state.room = st.room;
    this.ui.refreshBag();
    this.runScript(this.room.onEnter || []);
  }
  continueGame() {
    if (!this.state.load()) return this.newGame();
    this.actors = {};
    this.initActors();
    this.ui.refreshBag();
    this.audio.music(this.room?.music ?? null);
  }
  initActors() {
    for (const [id, def] of Object.entries(this.data.characters)) if (!def.narrator) this.actor(id);
  }

  start() {
    this.last = performance.now();
    const frame = now => {
      const dt = Math.min(0.05, (now - this.last) / 1000) * this.timeScale;
      this.last = now;
      this.update(dt);
      this.render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // ------------------------------------------------------------------ consultas
  actor(id) {
    let a = this.actors[id];
    if (a) return a;
    const def = this.data.characters[id];
    if (!def || def.narrator) throw new Error('Personaje inexistente en escena: ' + id);
    if (!this.state.actors[id]) {
      const st = def.start || {};
      this.state.actors[id] = { room: st.room || null, x: st.at?.[0] ?? 240, y: st.at?.[1] ?? 200, facing: st.face || 'right', anim: st.anim || 'idle' };
    }
    return (this.actors[id] = new Actor(id, def, this));
  }
  roomDef(id) { return this.data.rooms[id]; }
  /** Aspecto del títere de cada personaje (src/data/titeres.js). */
  aspecto(id) { return this.data.aspectos[id]; }
  get room() { return this.roomDef(this.state.room); }
  /** Polígono para caminar. Los vecinos pueden tener uno propio (npcWalk), p. ej. adentro de una cerca. */
  walkPoly(roomId, actorId = 'prota') {
    const r = this.roomDef(roomId);
    if (actorId !== 'prota' && r?.npcWalk) return r.npcWalk;
    const w = r?.walk;
    if (!w) return null;
    if (Array.isArray(w[0])) return w;
    for (const e of w) if (check(e.when, this)) return e.poly;
    return null;
  }
  actorInRoom(id) { return this.state.actors[id]?.room === this.state.room; }
  actorsHere() { return Object.values(this.actors).filter(a => a.room === this.state.room); }
  hotspotsHere() {
    const r = this.room;
    return (r.hotspots || []).filter(h => check(h.when, this) && !this.state.isHidden(r.id, h.id, h.hidden));
  }
  hotspotCenter(h) { const [x, y, w, hh] = h.rect; return [x + w / 2, y + hh / 2]; }
  resolvePoint(p, ctx = {}) {
    if (Array.isArray(p)) return p;
    const [k, v] = String(p).split(':');
    if (k === 'hs') {
      const h = this.room.hotspots.find(h => h.id === v);
      if (!h) throw new Error('Hotspot inexistente: ' + v);
      return h.walkTo || this.hotspotCenter(h);
    }
    if (k === 'actor') { const a = this.actor(v); return [a.x, a.y]; }
    throw new Error('Punto inválido: ' + p);
  }

  // ------------------------------------------------------------------ acciones del mundo
  placeActor(id, room, at, face) {
    const a = this.actor(id);
    a.stop();
    const s = this.state.actors[id];
    s.room = room;
    if (at) {
      const poly = this.walkPoly(room, id);
      const p = poly && id !== 'prota' ? clampInside(at, poly) : at;
      s.x = p[0]; s.y = p[1];
    }
    if (face) s.facing = face;
  }
  faceEachOther(a, b) {
    const A = this.actor(a), B = this.actor(b);
    A.facing = B.x < A.x ? 'left' : 'right';
    B.facing = A.x < B.x ? 'left' : 'right';
  }
  /** Caminar. Si es el protagonista, quienes lo siguen caminan detrás. */
  walkActor(id, p) {
    const a = this.actor(id);
    const done = a.walkTo(p, this);
    if (id === 'prota') {
      this.state.followers.forEach((f, i) => {
        if (!this.actorInRoom(f)) return;
        const side = p[0] < a.x ? 1 : -1;
        this.actor(f).walkTo([p[0] + side * (104 + i * 72), p[1] - 12], this);
      });
    }
    return done;
  }
  wait(sec) { return new Promise(res => this.timers.push({ t: sec, res })); }

  async changeRoom(id, at, face, fade = true) {
    if (!this.roomDef(id)) throw new Error('Sala inexistente: ' + id);
    if (fade) await this.fx.fadeTo(1, 0.3);
    this.placeActor('prota', id, at, face);
    this.state.followers.forEach((f, i) => {
      const side = face === 'left' ? 1 : -1;
      this.placeActor(f, id, [at[0] + side * (104 + i * 72), at[1] - 12], face);
    });
    this.state.room = id;
    this.audio.music(this.room.music);
    Nube.sync(this.state, true);
    if (fade) await this.fx.fadeTo(0, 0.3);
    await this.run(this.room.onEnter || [], {});
  }

  // ------------------------------------------------------------------ guiones
  async run(cmds, ctx = {}) {
    for (const raw of cmds || []) {
      const c = normalize(raw);
      const k = commandOf(c);
      if (!k) throw new Error('Comando desconocido: ' + JSON.stringify(c));
      const r = await COMMANDS[k](c, this, ctx);
      if (r === 'END') return 'END';
    }
  }
  /** Corre un guion bloqueando la interfaz. Al terminar, guarda la partida. */
  async runScript(cmds, ctx = {}) {
    this.busy++;
    this.ui.setBusy(true);
    try { await this.run(cmds, ctx); }
    catch (e) {
      console.error(e);
      this.errors.push(String(e.message || e));
      this.ui.toast('Error en el guion: ' + (e.message || e));
    } finally {
      this.busy--;
      if (!this.busy) { this.ui.setBusy(false); this.ui.hideOptions(); this.state.save(); Nube.sync(this.state); }
    }
  }

  async speak(who, text, id, opts = {}) {
    const def = this.data.characters[who];
    if (!def) throw new Error('Personaje inexistente: ' + who);
    const lid = lineId(who, text, id);
    const oculto = def.oculto && check(def.oculto, this);
    const a = !def.narrator && !oculto && this.actorInRoom(who) ? this.actor(who) : null;
    if (a) a.talking = true;
    this.ui.subtitle({ text, color: def.color, actor: a, narrator: !!def.narrator });
    // una línea cantada (canto) suena como sonido aparte; las demás, con su voz grabada
    const v = opts.canto ? this.audio.playSound(opts.canto)
      : this.audio.playVoice(lid, { eco: !!(opts.eco ?? this.data.voices[def.voz]?.eco) });
    const done = v ? v.done : this.wait(readTime(text) * this.textSpeed);
    await Promise.race([done, this.ui.waitSkip()]);
    v?.stop();
    if (a) a.talking = false;
    this.ui.subtitle(null);
    await this.wait(0.06);
  }

  // ------------------------------------------------------------------ entrada de quien juega
  hitTest(x, y) {
    if (!this.room) return null;
    const actors = this.actorsHere().filter(a => a.id !== 'prota' && a.def.interact).sort((a, b) => b.y - a.y);
    for (const a of actors) {
      const [rx, ry, rw, rh] = a.hitRect();
      if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return { kind: 'actor', id: a.id, name: a.def.name, def: a.def.interact };
    }
    const hs = this.hotspotsHere();
    for (let i = hs.length - 1; i >= 0; i--) {
      const [rx, ry, rw, rh] = hs[i].rect;
      if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return { kind: hs[i].exit ? 'exit' : 'hs', h: hs[i], name: hs[i].name, def: hs[i] };
    }
    return null;
  }

  /** Toque en la escena, en coordenadas del juego. */
  tap(x, y) {
    if (this.busy || !this.room) return;
    const t = this.hitTest(x, y);
    const held = this.ui.held;
    if (!t) {
      if (held) { this.ui.clearHeld(); return; }
      this.walkActor('prota', [x, y]);
      return;
    }
    if (held) { this.ui.clearHeld(); return this.useItemOn(t, held); }
    if (t.kind === 'exit') return this.goExit(t.h);
    this.ui.showVerbs(x, y, t);
  }

  approachPoint(t) {
    if (t.kind === 'actor') {
      const a = this.actor(t.id), p = this.actor('prota');
      if (t.def.approach) return t.def.approach;
      const side = p.x < a.x ? -1 : 1;
      return [a.x + side * 110, a.y + 12];
    }
    return t.h.walkTo || null;
  }

  targetScript(t, verb, item) {
    const def = t.def || {};
    const gen = this.data.generic;
    if (item) return def.con?.[item] ?? def.con?._ ?? [pick(gen.con)];
    return def[verb] ?? [pick(gen[verb])];
  }

  async interact(t, verb) {
    const steps = [];
    const ap = verb === 'mirar' ? null : this.approachPoint(t);
    if (ap) steps.push({ walk: 'prota', to: ap });
    steps.push({ face: 'prota', to: t.kind === 'actor' ? 'actor:' + t.id : this.hotspotCenter(t.h) });
    steps.push(...this.targetScript(t, verb));
    return this.runScript(steps, { hotspot: t.h, target: t });
  }

  async useItemOn(t, item) {
    const steps = [];
    const ap = this.approachPoint(t);
    if (ap) steps.push({ walk: 'prota', to: ap });
    steps.push({ face: 'prota', to: t.kind === 'actor' ? 'actor:' + t.id : this.hotspotCenter(t.h) });
    steps.push(...this.targetScript(t, null, item));
    return this.runScript(steps, { hotspot: t.h, target: t, item });
  }

  async goExit(h) {
    const e = h.exit;
    if (e.blocked && check(e.blocked.when, this)) return this.runScript(e.blocked.run);
    return this.runScript([
      { walk: 'prota', to: h.walkTo || this.hotspotCenter(h) },
      { goto: e.room, at: e.at, face: e.face },
    ]);
  }

  lookItem(id) { return this.runScript(this.data.items[id].mirar || [pick(this.data.generic.mirar)]); }
  combine(a, b) {
    const A = this.data.items[a], B = this.data.items[b];
    return this.runScript(A.con?.[b] ?? B.con?.[a] ?? [pick(this.data.generic.combinar)]);
  }

  // ------------------------------------------------------------------ bucle
  update(dt) {
    this.time += dt;
    if (this.timers.length) {
      const ready = [];
      this.timers = this.timers.filter(t => ((t.t -= dt) > 0) || (ready.push(t), false));
      ready.forEach(t => t.res());
    }
    for (const a of this.actorsHere()) a.update(dt);
    this.fx.update(dt);
    this.ui.update(dt);
  }

  render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = true;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.fx.drawShards(ctx)) { this.fx.drawOverlay(ctx); return; }
    const [ox, oy] = this.fx.offset();
    ctx.setTransform(1, 0, 0, 1, ox, oy);
    const r = this.room;
    if (!r) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
    this.art.paint(ctx, r, this.time, this);
    // los objetos sin base van pegados al fondo; con base (uno sobre una mesa que es capa) entran en la profundidad
    for (const h of this.hotspotsHere()) if (h.prop && h.prop.base == null) this.art.prop(ctx, h.prop, this.time, this, h);
    // Profundidad: personajes y capas de delante, ordenados por la línea del piso.
    // Una capa (una cerca, una mesa, un árbol) tapa a quien tiene los pies más arriba que su base.
    const capas = (r.capas || []).filter(c => !c.when || check(c.when, this));
    const cosas = [
      ...this.actorsHere().map(a => ({ y: a.y, dibujar: () => a.draw(ctx) })),
      ...capas.map(c => ({ y: c.base, dibujar: () => this.art.capa(ctx, r, c, this.time, this) })),
      ...this.hotspotsHere().filter(h => h.prop?.base != null).map(h => ({ y: h.prop.base, dibujar: () => this.art.prop(ctx, h.prop, this.time, this, h) })),
    ].sort((p, q) => p.y - q.y);
    for (const c of cosas) c.dibujar();
    this.art.paintFront?.(ctx, r, this.time, this);
    if (this.debug) this.drawDebug(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.fx.drawOverlay(ctx);
  }

  drawDebug(ctx) {
    const poly = this.walkPoly(this.state.room);
    if (poly) {
      ctx.lineWidth = 3; ctx.strokeStyle = '#0f0'; ctx.beginPath();
      poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath(); ctx.stroke();
    }
    ctx.font = '26px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    for (const h of this.hotspotsHere()) {
      ctx.strokeStyle = h.exit ? '#0ff' : '#ff0';
      ctx.strokeRect(...h.rect);
      ctx.fillStyle = ctx.strokeStyle; ctx.fillText(h.id, h.rect[0] + 4, h.rect[1] + 4);
      if (h.walkTo) ctx.fillRect(h.walkTo[0] - 5, h.walkTo[1] - 5, 10, 10);
    }
    for (const a of this.actorsHere()) {
      ctx.strokeStyle = '#f0f'; ctx.strokeRect(...a.hitRect());
      ctx.fillStyle = '#f0f'; ctx.fillRect(a.x - 8, a.y - 3, 16, 6); // los pies
    }
    // capas de delante: el contorno en rojo y su línea de base punteada
    for (const c of this.room.capas || []) {
      if (c.when && !check(c.when, this)) continue;
      ctx.strokeStyle = '#f33'; ctx.lineWidth = 3; ctx.beginPath();
      c.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
      ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(c.poly.reduce((m, p) => Math.min(m, p[0]), W), c.base);
      ctx.lineTo(c.poly.reduce((m, p) => Math.max(m, p[0]), 0), c.base); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#f33'; ctx.fillText((c.id || 'capa') + ' · base ' + c.base, c.poly[0][0] + 4, c.poly[0][1] + 4);
    }
  }
}

function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
