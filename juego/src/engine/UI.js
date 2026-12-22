import { check } from './Conditions.js';
// La interfaz, en HTML encima del lienzo: subtítulos, las tres acciones
// (mirar, tocar, hablar), opciones de diálogo, la bolsa, el cuaderno y el menú.
// Pensada primero para el dedo en el teléfono; con mouse funciona igual.

const VERBS = [
  { v: 'mirar', label: 'Mirar', icon: '👁' },
  { v: 'tocar', label: 'Tocar', icon: '✋' },
  { v: 'hablar', label: 'Hablar', icon: '💬' },
];
import { W, H } from './config.js';

const CATS = { tarea: 'Por hacer', relato: 'Lo que dicen', pista: 'Lo que noté', gesto: 'Gestos aprendidos', cuento: 'Cuentos' };

export class UI {
  constructor(stage) {
    this.stage = stage;
    this.held = null;
    this.skipWaiters = [];
    this.lastSub = null;
    const $ = (tag, id, parent = stage) => { const e = document.createElement(tag); if (id) e.id = id; parent.appendChild(e); return e; };
    this.el = {
      subs: $('div', 'subs'),
      label: $('div', 'label'),
      verbs: $('div', 'verbs'),
      options: $('div', 'options'),
      hud: $('div', 'hud'),
      held: $('div', 'held'),
      toast: $('div', 'toast'),
      panel: $('div', 'panel'),
      card: $('div', 'card'),
    };
    for (const k of ['verbs', 'options', 'held', 'panel', 'card']) this.el[k].hidden = true;
    this.el.hud.innerHTML = `
      <button id="b-bolsa" title="Bolsa"><span>🎒</span><b id="bag-count"></b></button>
      <button id="b-cuaderno" title="Cuaderno"><span>📓</span></button>
      <button id="b-menu" title="Menú"><span>☰</span></button>`;
    this.el.hud.querySelector('#b-bolsa').onclick = e => { e.stopPropagation(); this.openBag(); };
    this.el.hud.querySelector('#b-cuaderno').onclick = e => { e.stopPropagation(); this.openNotebook(); };
    this.el.hud.querySelector('#b-menu').onclick = e => { e.stopPropagation(); this.openMenu(); };

    this.resize();
    window.addEventListener('resize', () => this.resize());
    const canvas = stage.querySelector('canvas');
    stage.addEventListener('pointerdown', e => this.onPointer(e, canvas));
    stage.addEventListener('pointermove', e => this.onHover(e, canvas));
    window.addEventListener('keydown', e => {
      if (e.key === 'd' && e.altKey) this.game.debug = !this.game.debug;
      if (e.key === ' ' || e.key === 'Escape') this.skip();
    });
  }

  // ---------------------------------------------------------------- tamaño
  resize() {
    const ar = W / H;
    let w = window.innerWidth, h = window.innerHeight;
    if (w / h > ar) w = h * ar; else h = w / ar;
    this.stage.style.width = w + 'px';
    this.stage.style.height = h + 'px';
    this.stage.style.setProperty('--u', (w / 480) + 'px'); // 1 u = un 480avo del ancho
  }
  toLogical(e, canvas) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
  }

  // ---------------------------------------------------------------- entrada
  modalOpen() { return !this.el.panel.hidden || !this.el.card.hidden; }
  onPointer(e, canvas) {
    if (e.target.closest('button, #panel, #options, #start, #mirada')) return;
    // algunos navegadores mandan el mismo toque dos veces (touch y mouse): se ignora el repetido
    const now = performance.now();
    if (this.lastDown && now - this.lastDown.t < 300 && Math.abs(e.clientX - this.lastDown.x) < 8 && Math.abs(e.clientY - this.lastDown.y) < 8) return;
    this.lastDown = { t: now, x: e.clientX, y: e.clientY };
    this.game.audio.unlock();
    if (!this.el.verbs.hidden) { this.hideVerbs(); return; }
    if (this.game.busy) { this.skip(); return; }
    if (this.modalOpen()) return;
    const [x, y] = this.toLogical(e, canvas);
    if (this.game.debug) this.toast(`${Math.round(x)}, ${Math.round(y)}`);
    this.game.tap(x, y);
  }
  onHover(e, canvas) {
    if (e.pointerType !== 'mouse' || this.game.busy || this.modalOpen()) { this.el.label.textContent = ''; return; }
    const [x, y] = this.toLogical(e, canvas);
    const t = this.game.hitTest(x, y);
    const held = this.held ? `Usar ${this.game.data.items[this.held].name} con ` : '';
    this.el.label.textContent = t ? held + t.name : (held ? held + '…' : '');
  }
  skip() {
    const now = performance.now();
    const ready = this.skipWaiters.filter(w => now - w.t > 180);
    this.skipWaiters = this.skipWaiters.filter(w => now - w.t <= 180);
    ready.forEach(w => w.res());
  }
  waitSkip() { return new Promise(res => this.skipWaiters.push({ res, t: performance.now() })); }

  setBusy(b) {
    this.stage.classList.toggle('busy', b);
    if (b) { this.hideVerbs(); this.el.label.textContent = ''; }
    else this.skipWaiters = [];
  }

  // ---------------------------------------------------------------- acciones
  showVerbs(x, y, t) {
    const v = this.el.verbs;
    v.innerHTML = `<div class="vt">${esc(t.name)}</div>`;
    for (const { v: verb, label, icon } of VERBS) {
      const b = document.createElement('button');
      b.innerHTML = `<span>${icon}</span>${label}`;
      // el "click" que sigue al toque cae justo sobre el menú recién abierto: se ignora
      b.onclick = e => { e.stopPropagation(); if (performance.now() - this.verbsAt < 350) return; this.hideVerbs(); this.game.interact(t, verb); };
      v.appendChild(b);
    }
    v.hidden = false;
    this.verbsAt = performance.now();
    const px = Math.min(Math.max(x / W * 100, 16), 84), py = Math.min(Math.max(y / H * 100, 18), 78);
    v.style.left = px + '%'; v.style.top = py + '%';
  }
  hideVerbs() { this.el.verbs.hidden = true; }

  // ---------------------------------------------------------------- subtítulos
  subtitle(s) {
    this.lastSub = s;
    const el = this.el.subs;
    if (!s) { el.hidden = true; return; }
    el.hidden = false;
    el.textContent = s.text;
    el.style.color = s.color || '#fff';
    el.className = s.narrator ? 'narrator' : '';
    this.placeSub();
  }
  placeSub() {
    const s = this.lastSub, el = this.el.subs;
    if (!s) return;
    if (!s.actor) { el.style.left = '50%'; el.style.top = s.narrator ? '12%' : '8%'; return; }
    const [x, y] = s.actor.head();
    el.style.left = Math.min(Math.max(x / W * 100, 24), 76) + '%';
    el.style.top = Math.max(y / H * 100, 14) + '%';
  }
  update() { if (this.lastSub?.actor) this.placeSub(); }

  // ---------------------------------------------------------------- opciones de diálogo
  choose(opts) {
    return new Promise(res => {
      const g = this.game;
      if (g.autoChoose.length) {
        // pruebas automáticas: un número es la posición; un texto, la opción que empieza así
        let i = g.autoChoose.shift();
        if (typeof i === 'string') { const k = opts.findIndex(o => o.text.startsWith(i)); i = k < 0 ? opts.length - 1 : k; }
        i = Math.min(i, opts.length - 1);
        (g.autoLog ||= []).push(opts[i].text);
        return setTimeout(() => res(i), 10);
      }
      const el = this.el.options;
      el.innerHTML = '';
      opts.forEach((o, i) => {
        const b = document.createElement('button');
        b.textContent = o.text;
        if (o.silent) b.classList.add('silent');
        if (o.seen) b.classList.add('seen');
        b.onclick = e => { e.stopPropagation(); el.hidden = true; res(i); };
        el.appendChild(b);
      });
      el.hidden = false;
    });
  }
  hideOptions() { this.el.options.hidden = true; }

  // ---------------------------------------------------------------- bolsa
  refreshBag() {
    const n = this.game.state.inventory.length;
    this.el.hud.querySelector('#bag-count').textContent = n ? n : '';
  }
  bump() {
    const b = this.el.hud.querySelector('#b-bolsa');
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  openBag() {
    if (this.game.busy) return;
    const g = this.game, items = g.state.inventory;
    const heldName = this.held ? g.data.items[this.held].name : null;
    const body = items.length
      ? `<div class="grid">${items.map(id => {
          const it = g.data.items[id];
          return `<button class="item${id === this.held ? ' on' : ''}" data-id="${id}"><span>${it.icon ? `<img src="${it.icon}" alt="" style="width:1.9em;height:1.9em;object-fit:contain;vertical-align:middle">` : it.glyph}</span>${esc(it.name)}</button>`;
        }).join('')}</div>`
      : '<p class="empty">La bolsa está vacía. Bueno, casi: hay arena.</p>';
    this.openPanel(heldName ? `Usar ${heldName} con…` : 'Bolsa', body + '<div class="acts" id="item-acts"></div>');
    this.el.panel.querySelectorAll('.item').forEach(b => b.onclick = () => {
      const id = b.dataset.id;
      if (this.held && this.held !== id) { const h = this.held; this.clearHeld(); this.closePanel(); g.combine(h, id); return; }
      const acts = this.el.panel.querySelector('#item-acts');
      acts.innerHTML = `<b>${esc(g.data.items[id].name)}</b>`;
      const mk = (label, fn) => { const x = document.createElement('button'); x.textContent = label; x.onclick = fn; acts.appendChild(x); };
      mk('👁 Mirar', () => { this.closePanel(); g.lookItem(id); });
      mk('✋ Usar con…', () => { this.setHeld(id); this.closePanel(); });
    });
  }
  setHeld(id) {
    this.held = id;
    const it = this.game.data.items[id];
    this.el.held.innerHTML = `<span>${it.icon ? `<img src="${it.icon}" alt="" style="width:1.6em;height:1.6em;object-fit:contain;vertical-align:middle">` : it.glyph}</span> Usar ${esc(it.name)} con… <button>✕</button>`;
    this.el.held.hidden = false;
    this.el.held.querySelector('button').onclick = e => { e.stopPropagation(); this.clearHeld(); };
  }
  clearHeld() { this.held = null; this.el.held.hidden = true; }

  // ---------------------------------------------------------------- cuaderno
  /** El cuaderno por hojas: primero lo pendiente; lo que ya se hizo, en la última. Lo nuevo lleva ✦. */
  openNotebook(hoja = 0) {
    if (this.game.busy) return;
    const g = this.game, st = g.state, cfg = g.data.cuaderno || { hecho: {}, hojas: [] };
    const hecha = n => cfg.hecho[n.id] !== undefined && check(cfg.hecho[n.id], g);
    const nuevas = n => n.t > (st.stats.cuadernoVisto || 0);
    const notas = [...st.notebook].reverse(); // lo último primero
    const li = (n, tachar) => `<li class="${tachar ? 'tachada' : ''}">${nuevas(n) && !tachar ? '<b class="nueva">✦</b> ' : ''}${esc(n.text)}</li>`;
    const lista = (titulo, ns, tachar) => ns.length ? `${titulo ? `<h3>${titulo}</h3>` : ''}<ul>${ns.map(n => li(n, tachar)).join('')}</ul>` : '';
    const de = (...cats) => notas.filter(n => cats.includes(n.cat || 'pista'));
    const papeles = ['papel_prolijo', 'papel_adornos', 'papel_fuerte'].some(p => st.has(p)) && !st.flags.papeles_ok;
    const contenido = {
      ahora: (papeles ? '<button class="rito" id="nb-papeles">📜 Los papeles del rito: ¿de quién es cada uno?</button>' : '')
        + lista(CATS.tarea, de('tarea').filter(n => !hecha(n))) + lista(CATS.pista, de('pista').filter(n => !hecha(n))),
      dicen: lista('', de('relato')),
      aprendi: lista(CATS.cuento, de('cuento')) + lista(CATS.gesto, de('gesto')),
      hecho: lista('', notas.filter(hecha), true),
    };
    // las hojas sin nada no aparecen, salvo la primera
    const hojas = cfg.hojas.filter((h, i) => i === 0 || contenido[h.id]);
    if (!st.notebook.length) { this.openPanel('Cuaderno', '<p class="empty">Páginas en blanco. Como tu memoria.</p>', 'notebook'); return; }
    hoja = Math.max(0, Math.min(hoja, hojas.length - 1));
    const h = hojas[hoja];
    const puntos = hojas.map((x, i) => `<button class="punto ${i === hoja ? 'on' : ''}" data-i="${i}" title="${esc(x.titulo)}">${i === hoja ? '●' : '○'}</button>`).join('');
    this.openPanel('Cuaderno · ' + h.titulo,
      `<div class="hoja">${contenido[h.id] || `<p class="empty">${esc(h.vacia || '')}</p>`}</div>
       <div class="hojas"><button class="flecha" id="nb-ant" ${hoja ? '' : 'disabled'}>‹</button>${puntos}<button class="flecha" id="nb-sig" ${hoja < hojas.length - 1 ? '' : 'disabled'}>›</button></div>`, 'notebook');
    const p = this.el.panel;
    p.querySelector('#nb-ant').onclick = () => this.openNotebook(hoja - 1);
    p.querySelector('#nb-sig').onclick = () => this.openNotebook(hoja + 1);
    p.querySelectorAll('.punto').forEach(b => b.onclick = () => this.openNotebook(+b.dataset.i));
    const b = p.querySelector('#nb-papeles');
    if (b) b.onclick = () => { this.closePanel(); this.game.runScript([{ call: 'papeles' }]); };
    // al cerrar, lo nuevo deja de ser nuevo
    const cerrar = this.panelClosed;
    this.panelClosed = () => { st.stats.cuadernoVisto = Date.now(); st.save(); cerrar?.(); };
  }

  // ---------------------------------------------------------------- menú
  openMenu() {
    const g = this.game, st = g.state;
    this.openPanel('Menú', `
      <div class="menu">
        <p>Forma de jugar</p>
        <div class="seg"><button data-m="manos" class="${st.mode === 'manos' ? 'on' : ''}">Con las manos</button><button data-m="palabra" class="${st.mode === 'palabra' ? 'on' : ''}">Con la palabra</button><button data-m="ambos" class="${st.mode === 'ambos' ? 'on' : ''}">Con las dos</button></div>
        <p class="fine">Se puede cambiar en cualquier momento. Un momento que ya empezaste sigue como lo empezaste.</p>
        <p>Texto</p>
        <div class="seg"><button data-s="1.4" class="${g.textSpeed === 1.4 ? 'on' : ''}">Lento</button><button data-s="1" class="${g.textSpeed === 1 ? 'on' : ''}">Normal</button><button data-s="0.7" class="${g.textSpeed === 0.7 ? 'on' : ''}">Rápido</button></div>
        <div class="seg"><button id="m-sound">${g.audio.muted ? '🔇 Sonido apagado' : '🔊 Sonido'}</button><button id="m-debug">${g.debug ? '▣ Ocultar zonas' : '▢ Ver zonas'}</button></div>
        <div class="seg"><button id="m-new" class="danger">Nueva partida</button></div>
        <p class="fine">La partida se guarda sola, solo en este dispositivo.</p>
      </div>`);
    const p = this.el.panel;
    p.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.mode = b.dataset.m; st.save(); this.openMenu(); });
    p.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { g.textSpeed = +b.dataset.s; this.openMenu(); });
    p.querySelector('#m-sound').onclick = () => { g.audio.setMuted(!g.audio.muted); this.openMenu(); };
    p.querySelector('#m-debug').onclick = () => { g.debug = !g.debug; this.openMenu(); };
    p.querySelector('#m-new').onclick = () => {
      const b = p.querySelector('#m-new');
      if (b.dataset.sure) { this.closePanel(); g.newGame(); return; }
      b.dataset.sure = 1; b.textContent = '¿Seguro? Se borra lo jugado. Toca de nuevo.';
    };
  }

  // ---------------------------------------------------------------- paneles genéricos
  openPanel(title, html, cls = '') {
    const p = this.el.panel;
    p.className = cls;
    p.innerHTML = `<div class="ph"><h2>${esc(title)}</h2><button class="x">✕</button></div><div class="pb">${html}</div>`;
    p.hidden = false;
    p.querySelector('.x').onclick = () => this.closePanel();
    return new Promise(res => { this.panelClosed = res; });
  }
  closePanel() {
    this.el.panel.hidden = true;
    const r = this.panelClosed; this.panelClosed = null; r?.();
  }

  toast(text) {
    const t = this.el.toast;
    t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }

  card(text, dur) {
    const c = this.el.card;
    c.textContent = text; c.hidden = false; c.classList.add('show');
    return this.game.wait(dur).then(() => { c.classList.remove('show'); c.hidden = true; });
  }
}

export function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
