// Los comandos del guion. Cada escena, objeto y diálogo es una lista de estos.
// La primera clave del objeto dice qué comando es: { say: 'cantante', text: '…' }.
// Un texto suelto es una línea del protagonista: 'Me queda perfecto.'
//
// Cada comando es una función async: el guion espera a que termine
// (que alguien termine de hablar, de caminar, de desvanecerse…).

import { check } from './Conditions.js';
import { runDialogue } from './Dialogue.js';

export const COMMANDS = {
  // ---- hablar ----
  /** { say: 'cantante', text: '¡Al fin! ¡Público!', id?, emo?, canto? } · emo: la emoción para grabar · canto: un sonido de Audio.SFX_FILES en lugar de voz */
  async say(c, g) { await g.speak(c.say, c.text, c.id, c); },

  // ---- moverse ----
  /** { walk: 'prota', to: [x,y] | 'hs:farol' | 'actor:ingeniero', face? } */
  async walk(c, g, ctx) {
    await g.walkActor(c.walk, g.resolvePoint(c.to, ctx));
    if (c.face) g.actor(c.walk).facing = c.face;
  },
  /** { face: 'prota', dir: 'left'|'right' }  o  { face: 'prota', to: 'cantante' } */
  face(c, g) {
    const a = g.actor(c.face);
    if (c.dir) a.facing = c.dir;
    if (c.to) { const p = g.resolvePoint(c.to); a.facing = p[0] < a.x ? 'left' : 'right'; }
  },
  /** { place: 'ingeniero', room: 'bosque', at: [x,y], face? } */
  place(c, g) { g.placeActor(c.place, c.room, c.at, c.face); },
  /** { llevar: 'lenadora', a: 'orilla', at: [x,y], face, prota: [x,y], protaFace }
   *  El vecino acepta ir: fundido a negro y los dos aparecen en el lugar nuevo. Los vecinos no caminan
   *  de sala en sala; solo el protagonista camina. No corre el onEnter de la sala: la escena de llegada
   *  se escribe después, en el mismo guion. */
  async llevar(c, g) {
    await g.fx.fadeTo(1, 0.45);
    g.state.followers = g.state.followers.filter(f => f !== c.llevar);
    g.placeActor(c.llevar, c.a, c.at, c.face);
    g.placeActor('prota', c.a, c.prota, c.protaFace || c.face);
    g.state.room = c.a;
    g.audio.music(g.room.music);
    await g.fx.fadeTo(0, 0.6);
  },
  /** { follow: 'ingeniero' } a partir de ahora te sigue */
  follow(c, g) { if (!g.state.followers.includes(c.follow)) g.state.followers.push(c.follow); },
  unfollow(c, g) { g.state.followers = g.state.followers.filter(f => f !== c.unfollow); },
  /** { glide: 'prota', to: [x,y], dur: 4 } se desliza sin caminar (flotar a la deriva, ser arrastrado) */
  async glide(c, g, ctx) { await g.actor(c.glide).glideTo(g.resolvePoint(c.to, ctx), c.dur ?? 2); },
  /** { anim: 'lenadora', name: 'cortar' | 'quieta' | 'idle' … } */
  anim(c, g) { g.actor(c.anim).anim = c.name; },

  // ---- objetos ----
  /** { pick: 'farol' } agarrar: vuela a la bolsa y desaparece de la sala */
  async pick(c, g, ctx) {
    const from = ctx.hotspot ? g.hotspotCenter(ctx.hotspot) : g.actor('prota').head();
    g.fx.flyToBag(from, g.data.items[c.pick]);
    g.audio.sfx('agarrar');
    g.state.addItem(c.pick);
    if (ctx.hotspot && !c.keep) g.state.setHidden(g.state.room, ctx.hotspot.id, true);
    g.ui.refreshBag();
    await g.wait(0.4);
  },
  /** { add: 'zapato_propio' } aparece en la bolsa sin animación */
  add(c, g) { g.state.addItem(c.add); g.ui.refreshBag(); g.ui.bump(); },
  /** { remove: 'zapato_ajeno' } */
  remove(c, g) { g.state.removeItem(c.remove); g.ui.refreshBag(); },
  /** { hide: 'farol', room? }  { show: 'farol', room? } */
  hide(c, g) { g.state.setHidden(c.room || g.state.room, c.hide, true); },
  show(c, g) { g.state.setHidden(c.room || g.state.room, c.show, false); },

  // ---- estado ----
  /** { set: 'cerca_abierta' }  { set: 'x', to: 3 } */
  set(c, g) { g.state.flags[c.set] = c.to ?? true; },
  unset(c, g) { delete g.state.flags[c.unset]; },
  /** { note: 'id', text: '…', cat: 'tarea' | 'relato' | 'pista' | 'cuento' } */
  note(c, g) {
    if (g.state.note(c.note, c.text, c.cat)) { g.ui.toast('→ cuaderno'); g.audio.sfx('pluma'); }
  },
  /** { posture: 'cantante', k: 'A' | 'E' | 'P' } (los diálogos lo hacen solos) */
  posture(c, g) { g.state.recordPosture(c.posture, c.k, c.where || ''); },
  /** { stat: 'primerAyudado', value: 'lenadora', ifEmpty: true } */
  stat(c, g) {
    if (c.ifEmpty && g.state.stats[c.stat] != null) return;
    g.state.stats[c.stat] = c.value;
  },

  // ---- control ----
  /** { if: condición, then: [...], else: [...] } */
  async if(c, g, ctx) { return g.run(check(c.if, g) ? c.then || [] : c.else || [], ctx); },
  /** { once: 'clave', then: [...], else: [...] } la primera vez then, después else */
  async once(c, g, ctx) {
    const k = 'once:' + c.once;
    const first = !g.state.counters[k];
    g.state.counters[k] = (g.state.counters[k] || 0) + 1;
    return g.run(first ? c.then || [] : c.else || [], ctx);
  },
  /** { cycle: 'clave', of: [[...], [...]], stick?: true } respuestas que van rotando; stick se queda en la última */
  async cycle(c, g, ctx) {
    const k = 'cycle:' + c.cycle;
    const n = g.state.counters[k] || 0;
    g.state.counters[k] = n + 1;
    const i = c.stick ? Math.min(n, c.of.length - 1) : n % c.of.length;
    return g.run(c.of[i], ctx);
  },
  /** { script: 'lenadora_muelle' } corre un guion con nombre de src/data/guiones.js (para no repetirlo) */
  async script(c, g, ctx) {
    const s = g.data.scripts[c.script];
    if (!s) throw new Error('Guion inexistente: ' + c.script);
    return g.run(s, ctx);
  },
  /** { end: true } corta el guion en curso */
  end() { return 'END'; },
  /** { wait: 0.5 } segundos */
  async wait(c, g) { await g.wait(c.wait); },

  // ---- escena ----
  /** { goto: 'orilla', at: [x,y], face?, fade?: true } */
  async goto(c, g) { await g.changeRoom(c.goto, c.at, c.face, c.fade !== false); },
  /** { dialogue: 'cantante', node? } */
  async dialogue(c, g) { return runDialogue(g, c.dialogue, c.node); },
  /** { fx: 'shake' | 'flash' | 'fadeOut' | 'fadeIn' | 'black' | 'shatter', dur?, amp? } */
  async fx(c, g) { await g.fx.play(c.fx, c); },
  /** { sfx: 'campana' } */
  sfx(c, g) { g.audio.sfx(c.sfx); },
  /** { music: 'tension.mp3' } cambia la cortina · { music: null } la apaga · { music: 'sala' } vuelve a la del escenario */
  music(c, g) { g.audio.music(c.music === 'sala' ? g.room.music : c.music); },
  /** { cancion: 'cancion_completa.mp3', lejos: true } suena entera, por encima de los escenarios · { cancion: null } la apaga con un fundido */
  cancion(c, g) { g.cancion = g.audio.cancion(c.cancion, { lejos: !!c.lejos }); },
  /** { esperarCancion: 300 } espera a que termine la canción (como mucho, esos segundos) */
  async esperarCancion(c, g) {
    if (!g.audio.cancionActual) return;
    await Promise.race([g.cancion, new Promise(res => g.timers.push({ t: c.esperarCancion || 300, res }))]);
  },
  /** { card: 'CONTINUARÁ', dur? } cartel a pantalla completa */
  async card(c, g) { await g.ui.card(c.card, c.dur || 2.5); },
  /** { call: 'mirada' } minijuegos y momentos especiales escritos en código */
  async call(c, g, ctx) {
    const f = g.minigames[c.call];
    if (!f) throw new Error('Minijuego inexistente: ' + c.call);
    return f(g, c, ctx);
  },
  // una toma en video a pantalla completa; un toque la saltea
  video(c, g) {
    if (typeof document === 'undefined') return;
    return new Promise(res => {
      const v = document.createElement('video');
      v.src = c.video; v.playsInline = true; v.autoplay = true;
      v.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:contain;background:#000;z-index:50';
      let done = false;
      const fin = () => { if (done) return; done = true; v.remove(); res(); };
      v.onended = fin; v.onerror = fin; v.onclick = fin;
      document.body.appendChild(v);
      v.play().catch(() => { v.muted = true; v.play().catch(fin); });
    });
  },
};

export const COMMAND_NAMES = Object.keys(COMMANDS);

/** Qué comando es: la primera clave que sea un comando. */
export function commandOf(c) {
  if (typeof c === 'string') return 'say';
  for (const k of Object.keys(c)) if (k in COMMANDS) return k;
  return null;
}
