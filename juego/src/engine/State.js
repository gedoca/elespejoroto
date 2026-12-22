// Todo lo que cambia durante una partida vive acá, y solo acá.
// Se guarda en el dispositivo (localStorage). Si la persona dejó su correo al empezar,
// además se copia en la planilla (ver Nube.js), para poder seguir desde otro equipo.

const KEY = 'archipielago.partida.v3';
const VERSION = 4; // 4: un solo modo y los arcos nuevos (2026-12-21): las partidas viejas no sirven

export class State {
  constructor() { this.reset(); }

  reset() {
    Object.assign(this, {
      version: VERSION,
      room: null,
      flags: {},            // banderas de la historia: { cerca_abierta: true }
      inventory: [],        // ids de objetos en la bolsa, en orden
      hidden: {},           // 'sala.hotspot' -> true/false (objetos que se agarraron, puertas abiertas…)
      notebook: [],         // cuaderno: { id, text, cat, t }
      actors: {},           // posición de cada personaje: { room, x, y, facing, anim }
      followers: [],        // quién te sigue de sala en sala
      postures: {},         // registro de movimientos con cada vecino: { cantante: [{k:'A', where, t}] }
      counters: {},         // contadores internos (once, cycle)
      seen: {},             // opciones de diálogo ya elegidas
      mode: 'todo',         // un solo modo con todo (antes: 'manos' | 'palabra' | 'ambos')
      stats: { mirada: [], primerAyudado: null, inicio: Date.now() },
    });
  }

  // ---- guardado ----
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this)); } catch (e) { /* sin almacenamiento: se juega igual */ }
  }
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return false;
      const o = JSON.parse(raw);
      if (o.version !== VERSION) return false;
      this.reset();
      Object.assign(this, o);
      return true;
    } catch (e) { return false; }
  }
  /** Carga una partida que vino de la planilla y la deja guardada en este dispositivo. */
  loadFrom(o) {
    if (!o || o.version !== VERSION) return false;
    this.reset();
    Object.assign(this, o);
    this.save();
    return true;
  }
  static hasSave() {
    try { return !!localStorage.getItem(KEY); } catch (e) { return false; }
  }
  clear() {
    try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
    this.reset();
  }

  // ---- bolsa ----
  has(item) { return this.inventory.includes(item); }
  addItem(item) { if (!this.has(item)) this.inventory.push(item); }
  removeItem(item) { this.inventory = this.inventory.filter(i => i !== item); }

  // ---- cosas de las salas ----
  isHidden(room, hs, byDefault) {
    const k = room + '.' + hs;
    return k in this.hidden ? this.hidden[k] : !!byDefault;
  }
  setHidden(room, hs, v) { this.hidden[room + '.' + hs] = v; }

  // ---- cuaderno ----
  note(id, text, cat = 'pista') {
    if (this.notebook.some(n => n.id === id)) return false;
    this.notebook.push({ id, text, cat, t: Date.now() });
    return true;
  }

  // ---- postura de quien juega ----
  // A acercarse · E enfrentar · P apartarse. Nunca se muestra en pantalla.
  recordPosture(npc, k, where) {
    (this.postures[npc] ||= []).push({ k, where, t: Date.now() });
  }
  /** n = 0 primer movimiento, n = 1 segundo movimiento */
  movement(npc, n) { return this.postures[npc]?.[n]?.k ?? null; }
  /** Cuenta los primeros (which=0) o segundos (which=1) movimientos con todos los vecinos. */
  tally(which) {
    const c = { A: 0, E: 0, P: 0 };
    for (const list of Object.values(this.postures)) {
      const m = list[which];
      if (m) c[m.k]++;
    }
    return c;
  }
}
