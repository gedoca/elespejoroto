// Voces, efectos y música.
//
// VOCES: cada línea del guion tiene un id (ver util.lineId). La herramienta
// tools/voces.mjs genera el guion para la IA de voces y, cuando los archivos
// ya existen en voces/es/, escribe src/data/voces-manifest.js con la lista.
// Si una línea no tiene audio, el subtítulo queda el tiempo de lectura y la boca
// del personaje se mueve igual. El juego nunca pide un archivo que no existe.
//
// MÚSICA: una cortina en loop por escenario (src/data/musica.js, archivos en musica/).
// Al cambiar de escenario se funde con la siguiente; si es el mismo archivo, sigue sin cortarse.
//
// EFECTOS: por ahora se sintetizan con Web Audio (no hay archivos). Cuando haya
// sonidos reales, basta con agregarlos a SFX_FILES con el mismo nombre.

export const SFX_FILES = {
  // agarrar: 'sfx/agarrar.ogg',
  // Lo que canta la cantante va como sonido, no como voz grabada: la idea es usar la canción
  // original de Alegra. Se nombra en el guion con { say: 'cantante', text: '♪', canto: '…' }.
  // { file, lejos: true } la hace sonar lejana (más baja, con eco y reverberación): la niebla.
  // ave_maria: 'sfx/ave_maria.mp3',                                     // la primera vez que le canta: una canción de otros
  // cancion_estrofas: 'sfx/cancion_estrofas.mp3',                       // al soltar la capa: unas estrofas de su canción
  // La canción completa (al zarpar) y la instrumental (créditos) van en musica/: ver src/data/musica.js.
  // canto_escala_1: { file: 'sfx/canto_escala_1.mp3', lejos: true },  // un momento corto (acercarse en la resistencia)
};

export class AudioSys {
  constructor(manifest = {}, base = 'voces/es/') {
    this.manifest = manifest;
    this.base = base;
    this.ctx = null;
    this.vol = { voz: 1, sfx: 0.5, musica: 0.5 };
    this.muted = false;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { /* sin audio */ }
  }

  hasVoice(id) { return !!this.manifest[id]; }

  /** Devuelve { done: Promise, stop() } o null si la línea todavía no tiene voz.
   *  opts.eco: la grabación viene seca y el eco se le agrega acá (la voz del comienzo). */
  playVoice(id, opts = {}) {
    const file = this.manifest[id];
    if (!file || this.muted || typeof window === 'undefined') return null;
    const a = new window.Audio(this.base + file);
    a.volume = this.vol.voz;
    if (opts.eco && this.ctx) this.conEco(a);
    const done = new Promise(res => { a.onended = res; a.onerror = res; });
    a.play().catch(() => {});
    return { done, stop: () => { a.pause(); } };
  }

  /** Eco: la voz seca más dos repeticiones que se apagan, con un poco de reverberación. */
  conEco(a) {
    try {
      const c = this.ctx, src = c.createMediaElementSource(a);
      src.connect(c.destination);
      const d = c.createDelay(1.5); d.delayTime.value = 0.32;
      const fb = c.createGain(); fb.gain.value = 0.38;
      const filtro = c.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 2600;
      const salida = c.createGain(); salida.gain.value = 0.5;
      src.connect(d); d.connect(filtro); filtro.connect(fb); fb.connect(d); filtro.connect(salida); salida.connect(c.destination);
      const n = Math.floor(c.sampleRate * 1.6), ir = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
      const rev = c.createConvolver(); rev.buffer = ir;
      const mojado = c.createGain(); mojado.gain.value = 0.25;
      src.connect(rev); rev.connect(mojado); mojado.connect(c.destination);
    } catch (e) { /* si no se puede, suena seca */ }
  }

  /** Un sonido con nombre que dura lo que dura el archivo (lo que la cantante canta a lo lejos). */
  playSound(name) {
    const e = SFX_FILES[name], file = typeof e === 'string' ? e : e?.file;
    if (!file || this.muted || typeof window === 'undefined') return null;
    const a = new window.Audio(file);
    a.volume = this.vol.sfx * (e.lejos ? 0.6 : 1);
    if (e.lejos && this.ctx) this.conEco(a);
    const done = new Promise(res => { a.onended = res; a.onerror = res; });
    a.play().catch(() => {});
    return { done, stop: () => { a.pause(); } };
  }

  /** Cambia la cortina musical con un fundido. null la apaga. */
  music(file, base = 'musica/') {
    if (typeof window === 'undefined') return;
    // mientras suena una canción entera, la música del escenario espera su turno
    if (this.cancionActual) { this.musicaEnEspera = file; return; }
    if (file === this.currentMusic) return;
    this.currentMusic = file;
    const vieja = this.track;
    this.track = null;
    if (vieja) this.fadeTrack(vieja, 0, 1.2).then(() => vieja.pause());
    if (!file) return;
    const a = new window.Audio(base + file);
    a.loop = true; a.volume = 0;
    a.onerror = () => { if (this.track === a) this.track = null; }; // si el archivo no está, no pasa nada
    this.track = a;
    if (!this.muted) { a.play().catch(() => {}); this.fadeTrack(a, this.vol.musica, 1.5); }
  }

  /** Una canción que se escucha entera, sin loop, aunque se cambie de escenario.
   *  Al terminar (o con cancion(null)) vuelve la música del escenario. Devuelve una promesa que se cumple al terminar.
   *  lejos: más baja, con eco y reverberación (la que llega desde la orilla). */
  cancion(file, { lejos = false, base = 'musica/' } = {}) {
    if (typeof window === 'undefined') return Promise.resolve();
    const vieja = this.cancionActual;
    if (!file) {
      if (!vieja) return Promise.resolve();
      this.cancionActual = null;
      return this.fadeTrack(vieja.a, 0, 2).then(() => { vieja.a.pause(); vieja.fin(); this.reponer(); });
    }
    if (vieja) { vieja.a.pause(); vieja.fin(); }
    if (this.track) { const t = this.track; this.musicaEnEspera = this.currentMusic; this.track = null; this.currentMusic = null; this.fadeTrack(t, 0, 1.2).then(() => t.pause()); }
    else if (this.musicaEnEspera === undefined) this.musicaEnEspera = this.currentMusic;
    const a = new window.Audio(base + file);
    let fin; const done = new Promise(res => { fin = res; });
    const actual = { a, fin, file };
    const termina = () => { if (this.cancionActual === actual) { this.cancionActual = null; fin(); this.reponer(); } };
    a.onended = termina; a.onerror = termina; // si el archivo no está, sigue como si hubiera terminado
    a.volume = this.muted ? 0 : this.vol.musica * (lejos ? 0.7 : 1);
    if (lejos && this.ctx) this.conEco(a);
    this.cancionActual = actual;
    if (!this.muted) a.play().catch(termina);
    return done;
  }
  reponer() { const m = this.musicaEnEspera; this.musicaEnEspera = undefined; this.currentMusic = null; this.music(m ?? null); }

  fadeTrack(a, to, dur) {
    const from = a.volume, t0 = performance.now();
    return new Promise(res => {
      const paso = () => {
        const k = Math.min(1, (performance.now() - t0) / (dur * 1000));
        a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
        if (k < 1) setTimeout(paso, 50); else res();
      };
      paso();
    });
  }

  setMuted(v) {
    this.muted = v;
    const c = this.cancionActual?.a;
    if (c) { if (v) c.pause(); else { c.volume = this.vol.musica; c.play().catch(() => {}); } }
    if (!this.track) return;
    if (v) this.track.pause(); else { this.track.play().catch(() => {}); this.fadeTrack(this.track, this.vol.musica, 1); }
  }

  sfx(name) {
    if (this.muted || !this.ctx) return;
    if (SFX_FILES[name]) { this.playSound(name); return; }
    const f = SYNTH[name];
    if (f) f(this);
  }

  // ---- síntesis mínima para los efectos provisorios ----
  tone(freq, dur, { type = 'sine', gain = 0.2, at = 0, slide = 0 } = {}) {
    const c = this.ctx, t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain * this.vol.sfx, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, { freq = 3000, gain = 0.2, at = 0, type = 'highpass' } = {}) {
    const c = this.ctx, t = c.currentTime + at;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = c.createGain(); g.gain.value = gain * this.vol.sfx;
    s.connect(f).connect(g).connect(c.destination);
    s.start(t);
  }
}

const SYNTH = {
  agarrar: a => { a.tone(660, 0.08, { type: 'triangle' }); a.tone(990, 0.12, { type: 'triangle', at: 0.07 }); },
  pluma: a => { a.noise(0.08, { freq: 5000, gain: 0.08 }); },
  dar: a => { a.tone(520, 0.1, { type: 'triangle' }); a.tone(390, 0.14, { type: 'triangle', at: 0.08 }); },
  vidrio: a => { a.noise(0.6, { freq: 4000, gain: 0.35 }); for (let i = 0; i < 6; i++) a.tone(2000 + Math.random() * 3000, 0.25, { at: Math.random() * 0.4, gain: 0.05 }); },
  campana: a => { [110, 220, 275, 330, 440].forEach((f, i) => a.tone(f, 4 - i * 0.5, { gain: 0.18 / (i + 1) })); },
  hacha: a => { a.noise(0.12, { freq: 400, gain: 0.4, type: 'lowpass' }); a.tone(120, 0.15, { type: 'square', gain: 0.08, slide: 0.5 }); },
  candado: a => { a.tone(1400, 0.05, { type: 'square', gain: 0.06 }); a.tone(900, 0.06, { type: 'square', gain: 0.06, at: 0.06 }); },
  ola: a => { a.noise(1.6, { freq: 600, gain: 0.12, type: 'lowpass' }); },
  error: a => { a.tone(220, 0.12, { type: 'triangle', gain: 0.1 }); },
};
