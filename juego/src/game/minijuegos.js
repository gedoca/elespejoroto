// Momentos especiales que no se pueden escribir solo con comandos.
// Desde el guion se llaman así: { call: 'mirada' }.
// Cada uno recibe (game, comando, contexto) y devuelve una promesa.

import { esc } from '../engine/UI.js';
import { MUSICA_CREDITOS } from '../data/musica.js';
import { creditos } from './creditos.js';

// Una capa a pantalla completa con su propio HTML. Devuelve el elemento.
function capa(g, html) {
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = html;
  g.ui.stage.appendChild(el);
  return el;
}
import { Nube } from '../engine/Nube.js';
import { CONFIG } from '../config.js';

const auto = g => g.autoChoose.length > 0; // pruebas automáticas: los minijuegos se resuelven solos

export const MINIJUEGOS = {
  creditos, // las placas de los créditos (src/game/creditos.js)

  /**
   * Sostener la mirada. Un vidrio casi refleja algo. El tiempo corre, y en algún
   * momento (entre 4 y 9 segundos, al azar) el protagonista aparta la vista solo.
   * Se puede apartar antes. No se explica. Se registra cuánto se sostuvo.
   */
  async mirada(g) {
    const box = document.createElement('div');
    box.id = 'mirada';
    box.innerHTML = '<canvas width="160" height="90"></canvas><button>Apartar la vista</button>';
    g.ui.stage.appendChild(box);
    const cv = box.querySelector('canvas'), o = cv.getContext('2d');
    const limite = 4 + Math.random() * 5;
    let t = 0, fin = false, solo = true;
    const start = g.time;
    let raf;
    const draw = () => {
      t = g.time - start;
      const k = Math.min(1, t / limite);
      o.fillStyle = '#0a0d18'; o.fillRect(0, 0, 160, 90);
      o.save();
      o.filter = `blur(${Math.max(1.5, 9 - k * 6)}px)`;
      o.fillStyle = `rgba(200,180,160,${0.25 + k * 0.4})`;
      o.beginPath(); o.ellipse(80, 46, 18, 24, 0, 0, 7); o.fill();
      o.fillStyle = `rgba(20,20,30,${k * 0.6})`;
      o.fillRect(70, 40, 5, 3); o.fillRect(86, 40, 5, 3);
      o.restore();
      o.strokeStyle = 'rgba(220,235,255,0.25)'; o.strokeRect(1, 1, 158, 88);
      if (!fin) raf = requestAnimationFrame(draw);
    };
    draw();
    const auto = g.wait(limite);
    const manual = new Promise(res => { box.querySelector('button').onclick = e => { e.stopPropagation(); solo = false; res(); }; });
    await Promise.race([auto, manual]);
    fin = true; cancelAnimationFrame(raf);
    const seg = Math.round((g.time - start) * 10) / 10;
    g.state.stats.mirada.push({ seg, solo, t: Date.now() });
    if (seg > 7) g.state.flags.mirada_larga = true;
    box.classList.add('away');
    await g.wait(0.5);
    box.remove();
    return seg;
  },

  /** Los papeles del rito: a quién pertenece cada uno. Se confirma con los tres asignados. */
  async papeles(g) {
    const PAPELES = [
      { id: 'papel_prolijo', letra: 'letra prolija y apretada', texto: 'Me muestro distante, como si nadie me hiciera falta. Pongo cercas antes de que me dejen afuera.', dueno: 'ingeniero' },
      { id: 'papel_adornos', letra: 'letra grande y con adornos', texto: 'Me muestro brillante, para que me miren. Cuando nadie me mira, siento que desaparezco.', dueno: 'cantante' },
      { id: 'papel_fuerte', letra: 'letra fuerte, que casi rompe la hoja', texto: 'Me muestro fuerte y siempre ocupada. Si me quedo quieta, no sé quién soy.', dueno: 'lenadora' },
    ];
    const VECINOS = [['ingeniero', 'el ingeniero'], ['cantante', 'la cantante'], ['lenadora', 'la leñadora']];
    const el = capa(g, `<h2>Los papeles del rito</h2><p>¿De quién es cada papel? Lo que dicen de sí, y lo que dicen los otros, son las pistas.</p>
      ${PAPELES.map(p => `<div class="papel"><i>${esc(p.letra)}:</i> «${esc(p.texto)}»<div class="fila" data-p="${p.id}">${VECINOS.map(([id, n]) => `<button data-v="${id}">${n}</button>`).join('')}</div></div>`).join('')}
      <div class="msg"></div><div class="fila"><button id="pp-ok">Confirmar los tres</button><button id="pp-x">Ahora no</button></div>`);
    const elegido = {};
    el.querySelectorAll('.fila[data-p] button').forEach(b => b.onclick = () => {
      const fila = b.parentElement; elegido[fila.dataset.p] = b.dataset.v;
      fila.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    });
    const intentos = (g.state.counters.papeles_intentos ||= 0);
    await new Promise(res => {
      el.querySelector('#pp-x').onclick = () => res();
      const ok = () => {
        if (auto(g)) PAPELES.forEach(p => (elegido[p.id] = p.dueno));
        if (PAPELES.some(p => !elegido[p.id])) { el.querySelector('.msg').textContent = 'Falta asignar algún papel.'; return; }
        if (PAPELES.every(p => elegido[p.id] === p.dueno)) {
          g.state.flags.papeles_ok = true;
          g.state.note('papeles_ok', 'Ya sé de quién es cada papel. Ellos todavía no. Devolvérselos.', 'tarea');
          el.querySelector('.msg').textContent = 'Ya sabes de quién es cada papel. Ellos todavía no.';
          setTimeout(res, auto(g) ? 10 : 1800);
          return;
        }
        g.state.counters.papeles_intentos = (g.state.counters.papeles_intentos || 0) + 1;
        el.querySelector('.msg').textContent = g.state.counters.papeles_intentos > 1 ? 'Algo no encaja. Vuelve a leer lo que dicen los otros de cada uno.' : 'Algo no encaja.';
        g.audio.sfx('error');
      };
      el.querySelector('#pp-ok').onclick = ok;
      if (auto(g)) setTimeout(ok, 20);
    });
    el.remove();
  },

  /** [MANOS] Construir con el ingeniero: no deja tocar nada, hasta que la pieza se le resbala. */
  async construir(g) {
    const el = capa(g, `<h2>La pieza de prueba</h2><p class="estado">El ingeniero sostiene la pieza con cuidado.</p><div class="msg"></div><button id="cb">Ayudar</button>`);
    const estado = el.querySelector('.estado'), msg = el.querySelector('.msg');
    let resbala = false, vivo = true;
    (async () => {
      while (vivo) {
        resbala = false; estado.textContent = 'El ingeniero sostiene la pieza con cuidado. No deja tocar nada.';
        await g.wait(2 + Math.random() * 1.5); if (!vivo) break;
        resbala = true; estado.textContent = '¡Se le resbala! Con dos manos no llega.';
        await g.wait(1.3);
      }
    })();
    await new Promise(res => {
      const intento = () => {
        if (resbala || auto(g)) { vivo = false; estado.textContent = 'Sostienes la pieza justo a tiempo.'; msg.textContent = 'El ingeniero te mira. Te pasa una herramienta.'; g.audio.sfx('dar'); setTimeout(res, auto(g) ? 10 : 1600); }
        else { msg.textContent = '«¡No! No toques nada.»'; g.audio.sfx('error'); }
      };
      el.querySelector('#cb').onclick = intento;
      if (auto(g)) setTimeout(intento, 20);
    });
    el.remove();
  },

  /** No hacer: sentarse en un tocón y no tocar nada. Si se toca algo, se corta y vuelve a empezar.
   *  Mientras se sostiene, el bosque se va oyendo y el hacha de la leñadora va más lento, hasta parar. */
  async noHacer(g) {
    const el = capa(g, `<h2>Me siento en un tocón</h2><p class="estado">No hagas nada.</p>
      <canvas width="240" height="240"></canvas><div class="msg" style="min-height:1.6em"></div>`);
    // el bosque se sigue viendo detrás: la leñadora va más lento
    el.style.background = 'linear-gradient(rgba(5,8,15,0.55), rgba(5,8,15,0.15) 45%, rgba(5,8,15,0.55))';
    const cv = el.querySelector('canvas'), o = cv.getContext('2d'), estado = el.querySelector('.estado'), msg = el.querySelector('.msg');
    cv.style.width = cv.style.height = '120px';
    const DUR = 12, TEXTOS = [[0.15, 'El hacha. El hacha. El hacha.'], [0.35, 'Se oye el viento entre las ramas.'], [0.55, 'Un pájaro. No lo había escuchado.'],
      [0.75, 'El hacha va más lento.'], [0.9, 'Más lento.']];
    const CORTES = ['Ella corta más fuerte.', 'Todavía no.', 'Otra vez el hacha, rápido.', 'Quedarse quieto también es difícil.'];
    let t = 0, cortes = 0, vivo = true, ultimo = g.time;
    const tocar = e => { e?.stopPropagation?.(); if (t > 0.2) { t = 0; msg.textContent = CORTES[cortes++ % CORTES.length]; g.audio.sfx('hacha'); } };
    el.addEventListener('pointerdown', tocar); const tecla = e => tocar(e); window.addEventListener('keydown', tecla);
    const dibujar = () => {
      if (!vivo) return;
      const dt = Math.min(0.1, g.time - ultimo); ultimo = g.time;
      t += dt * (auto(g) ? 40 : 1);
      const k = Math.min(1, t / DUR);
      o.clearRect(0, 0, 240, 240);
      o.lineWidth = 10; o.strokeStyle = 'rgba(255,255,255,0.12)'; o.beginPath(); o.arc(120, 120, 90, 0, 7); o.stroke();
      o.strokeStyle = '#cfe8b0'; o.beginPath(); o.arc(120, 120, 90, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); o.stroke();
      const txt = [...TEXTOS].reverse().find(([u]) => k >= u); estado.textContent = txt ? txt[1] : 'No hagas nada.';
      if (k >= 1) { vivo = false; estado.textContent = 'El hacha se detiene.'; msg.textContent = ''; return; }
      requestAnimationFrame(dibujar);
    };
    requestAnimationFrame(dibujar);
    await new Promise(res => { const c = () => (vivo ? setTimeout(c, 100) : setTimeout(res, auto(g) ? 10 : 1400)); c(); });
    window.removeEventListener('keydown', tecla);
    el.remove();
  },

  /** [MANOS] Un momento de destreza corto: tocar cuando el círculo está lleno. */
  async destreza(g, c) {
    const el = capa(g, `<p>${esc(c.texto || 'Toca en el momento justo.')}</p><canvas width="240" height="240"></canvas><div class="msg"></div><button id="dz">Ahora</button>`);
    const cv = el.querySelector('canvas'), o = cv.getContext('2d'), msg = el.querySelector('.msg');
    const t0 = g.time; let vivo = true;
    const k = () => (Math.sin((g.time - t0) * 2.4) + 1) / 2;
    const dibujar = () => {
      if (!vivo) return;
      o.clearRect(0, 0, 240, 240);
      o.lineWidth = 6; o.strokeStyle = '#5a5f86'; o.beginPath(); o.arc(120, 120, 100, 0, 7); o.stroke();
      const v = k(); o.fillStyle = v > 0.82 ? '#ffd27a' : '#9fd3e8';
      o.beginPath(); o.arc(120, 120, 20 + v * 80, 0, 7); o.fill();
      requestAnimationFrame(dibujar);
    };
    dibujar();
    await new Promise(res => {
      const intento = () => {
        if (k() > 0.82 || auto(g)) { vivo = false; g.audio.sfx('agarrar'); res(); }
        else { msg.textContent = 'Todavía no. Espera a que se llene.'; }
      };
      el.querySelector('#dz').onclick = intento;
      if (auto(g)) setTimeout(intento, 20);
    });
    el.remove();
  },

  /** El mapa de las islas: en la demo solo se puede navegar hacia el Faro. */
  /** El plano de la balsa, dibujado por el ingeniero: troncos a medida y una vela en el medio. */
  async plano(g) {
    // la vela se ve de lejos; lo que dice al lado, solo de cerca (tocando la vela)
    const el = capa(g, `<h2>El diseño de la balsa</h2><canvas width="900" height="520" style="cursor:zoom-in"></canvas>
      <p class="pie" style="opacity:.8;margin:.4em 0 0">Junto a la vela hay notas en letra muy chica.</p>
      <div class="fila"><button id="p-ok">Listo</button></div>`);
    const cv = el.querySelector('canvas'), o = cv.getContext('2d'), pie = el.querySelector('.pie');
    const fondo = () => {
      o.fillStyle = '#1d4a78'; o.fillRect(0, 0, 900, 520);
      o.strokeStyle = 'rgba(255,255,255,0.12)'; o.lineWidth = 1;
      for (let x = 0; x < 900; x += 30) { o.beginPath(); o.moveTo(x, 0); o.lineTo(x, 520); o.stroke(); }
      for (let y = 0; y < 520; y += 30) { o.beginPath(); o.moveTo(0, y); o.lineTo(900, y); o.stroke(); }
      o.strokeStyle = '#e8f1ff'; o.fillStyle = '#e8f1ff'; o.lineWidth = 3; o.textAlign = 'left';
    };
    const general = () => {
      fondo();
      for (let i = 0; i < 6; i++) { o.beginPath(); o.ellipse(150 + i * 62, 430, 30, 30, 0, 0, 7); o.stroke(); }
      o.beginPath(); o.moveTo(120, 396); o.lineTo(490, 396); o.stroke();
      o.beginPath(); o.moveTo(305, 396); o.lineTo(305, 90); o.stroke();
      o.beginPath(); o.moveTo(312, 100); o.quadraticCurveTo(450, 210, 312, 370); o.closePath(); o.stroke();
      o.setLineDash([8, 8]); o.beginPath(); o.moveTo(312, 100); o.lineTo(470, 230); o.stroke(); o.setLineDash([]);
      o.font = 'italic 22px Georgia'; o.fillText('VELA', 400, 170);
      // las notas, ilegibles de lejos
      o.font = 'italic 8px Georgia'; o.globalAlpha = 0.7;
      ['algo que el viento pueda empujar.', '¿tela? ¿una capa grande?', 'que no se rompa.'].forEach((t, i) => o.fillText(t, 520, 150 + i * 11));
      o.globalAlpha = 1; o.font = 'italic 22px Georgia';
      o.fillText('mástil: una rama larga y recta', 330, 70);
      o.fillText('troncos: 6 × 120, todos iguales', 520, 440);
      o.fillText('atados (¿con qué? cualquier cosa larga)', 520, 470);
      o.font = 'bold 26px Georgia'; o.fillText('BALSA PARA DOS', 40, 45);
      o.font = 'italic 20px Georgia'; o.fillText('no improvisar', 760, 505);
    };
    const deCerca = () => {
      fondo();
      o.lineWidth = 6;
      o.beginPath(); o.moveTo(160, 40); o.lineTo(160, 500); o.stroke();
      o.beginPath(); o.moveTo(175, 60); o.quadraticCurveTo(470, 260, 175, 480); o.closePath(); o.stroke();
      o.font = 'italic 40px Georgia'; o.fillText('VELA', 250, 270);
      o.font = 'italic 30px Georgia';
      o.fillText('algo que el viento pueda empujar.', 420, 150);
      o.fillText('¿Tela? ¿Una capa grande?', 420, 205);
      o.fillText('Que no se rompa.', 420, 260);
      o.font = 'italic 22px Georgia'; o.globalAlpha = 0.75; o.fillText('(no improvisar)', 420, 320); o.globalAlpha = 1;
      g.state.note('vela', 'El diseño del ingeniero lleva una vela: algo que el viento pueda empujar. ¿Una capa grande?', 'pista');
      g.state.flags.vio_plano = true;
      cv.style.cursor = 'default'; pie.textContent = 'Una capa grande…';
    };
    general();
    cv.onclick = () => { if (!g.state.flags.vio_plano_cerca) { g.state.flags.vio_plano_cerca = true; deCerca(); } };
    if (g.state.flags.vio_plano) { g.state.flags.vio_plano_cerca = true; deCerca(); }
    await new Promise(res => {
      el.querySelector('#p-ok').onclick = res;
      if (auto(g)) setTimeout(() => { cv.onclick(); setTimeout(res, 20); }, 20);
    });
    el.remove();
  },

  async mapa(g) {
    const el = capa(g, `<h2>El mapa de las islas</h2><canvas width="900" height="500"></canvas>
      <div class="fila"><button id="m-faro">⛵ Navegar hacia el Faro</button><button disabled>La feria · niebla</button><button disabled>La cuesta · niebla</button></div>`);
    const o = el.querySelector('canvas').getContext('2d');
    o.fillStyle = '#e9dcc0'; o.fillRect(0, 0, 900, 500);
    o.strokeStyle = '#5a4630'; o.lineWidth = 4; o.strokeRect(10, 10, 880, 480);
    const isla = (x, y, r, nombre, niebla) => {
      o.fillStyle = niebla ? 'rgba(150,150,160,0.6)' : '#c9a26a';
      o.beginPath(); o.ellipse(x, y, r * 1.3, r, 0.2, 0, 7); o.fill(); o.lineWidth = 3; o.stroke();
      o.fillStyle = '#3a2a1a'; o.font = 'italic 26px Georgia'; o.textAlign = 'center'; o.fillText(nombre, x, y + r + 34);
    };
    isla(450, 250, 70, 'la isla central', false);
    isla(170, 120, 45, 'el faro', false);
    isla(740, 130, 50, 'la feria', true);
    isla(720, 390, 45, 'la cuesta', true);
    o.setLineDash([10, 10]); o.beginPath(); o.moveTo(400, 210); o.quadraticCurveTo(280, 120, 215, 125); o.stroke(); o.setLineDash([]);
    g.state.note('mapa', 'El mapa: la isla central, el faro, la feria y la cuesta. Por ahora solo se puede ir al Faro.', 'pista');
    await new Promise(res => { el.querySelector('#m-faro').onclick = res; if (auto(g)) setTimeout(res, 20); });
    el.remove();
  },

  /** La pantalla final: una frase según cómo jugó (el segundo movimiento), el contacto y el aporte. */
  async final(g) {
    const st = g.state;
    // la frase sale del segundo movimiento con cada vecino (la resistencia); si falta, del primero
    let t = st.tally(1);
    if (!t.A && !t.E && !t.P) t = st.tally(0);
    const mas = ['A', 'E', 'P'].reduce((m, k) => (t[k] > t[m] ? k : m), 'A');
    const FRASE = { A: 'Te acercaste a cada uno, aunque no supieras quién eras.', E: 'No soltaste a nadie hasta que se movió.', P: 'Supiste esperar a que cada uno viniera hacia ti.' };
    const PRIMERO = { lenadora: 'Empezaste por quien no podía quedarse quieta.', ingeniero: 'Empezaste por quien no dejaba entrar a nadie.', cantante: 'Empezaste por quien no podía soltar nada.' };
    // los créditos: la canción del juego, instrumental
    g.audio.music(MUSICA_CREDITOS);
    st.stats.final = { mas, primero: st.stats.primerAyudado, t: Date.now() };
    st.save();
    const cuenta = Nube.cuenta() || {};
    const perfil = { mas, primero: st.stats.primerAyudado, modo: st.mode,
      movimientos: Object.fromEntries(Object.entries(st.postures).map(([k, v]) => [k, v.map(x => x.k).join('')])) };
    const ap = CONFIG.aportes;
    const el = capa(g, `
      <h2>${esc(FRASE[mas])}</h2>
      ${st.stats.primerAyudado ? `<p>${esc(PRIMERO[st.stats.primerAyudado])}</p>` : ''}
      <p><i>No supiste qué contestar. Todavía.</i></p>
      <form id="f-correo">
        <div class="fila"><input type="text" id="f-nombre" placeholder="tu nombre" value="${esc(cuenta.nombre || "")}" autocomplete="given-name">
        <input type="email" id="correo" placeholder="tu correo" required value="${esc(cuenta.email || "")}" autocomplete="email">
        <input type="tel" id="f-wa" placeholder="WhatsApp (opcional)" autocomplete="tel"></div>
        <label><input type="checkbox" id="consiento" required> Acepto que me escriban sobre el juego</label>
        <button type="submit">Quiero saber qué contesto</button></form>
      <div class="msg" id="m-correo"></div>
      <p>El archipiélago tiene tres islas y nueve personas que no recuerdan quiénes son. Puedes ayudarnos a terminarlo: quien colabora recibe el juego completo cuando salga.</p>
      <div class="fila montos">${ap.montos.map((m, i) => `<button data-m="${m}" class="${i ? '' : 'on'}">US$${m}</button>`).join('')}
        <input type="number" class="monto" id="f-monto" min="${ap.montos[0]}" step="1" placeholder="otro"></div>
      <div id="paypal" class="fila"><button id="f-aportar" ${ap.paypalClientId || ap.paypalMe || ap.paypalCorreo ? '' : 'disabled title="Falta configurar PayPal"'}>Aportar para terminar el juego${ap.paypalClientId || ap.paypalMe || ap.paypalCorreo ? '' : ' · pronto'}</button></div>
      <div class="msg" id="m-aporte"></div>
      <div class="fila"><button id="f-otra">Volver a empezar</button></div>
      <p class="fino">${esc(CONFIG.titulo)}</p>`);
    const datos = () => ({ nombre: el.querySelector('#f-nombre').value.trim(), email: el.querySelector('#correo').value.trim().toLowerCase(),
      whatsapp: el.querySelector('#f-wa').value.trim() });
    el.querySelector('#f-correo').onsubmit = e => {
      e.preventDefault();
      const d = datos();
      Nube.enviar('contacto', { ...d, origen: 'final', consiente: true, ...perfil });
      Nube.guardarCuenta({ ...cuenta, nombre: d.nombre || cuenta.nombre, email: d.email });
      el.querySelector('#m-correo').textContent = Nube.activa() ? 'Gracias. Te escribimos pronto.' : 'Gracias. Prototipo: todavía no se envía a ningún lado.';
    };
    // el monto
    let monto = ap.montos[0];
    const botones = [...el.querySelectorAll('.montos button')];
    botones.forEach(b => b.onclick = () => { monto = +b.dataset.m; el.querySelector('#f-monto').value = ''; botones.forEach(x => x.classList.toggle('on', x === b)); });
    el.querySelector('#f-monto').oninput = e => { const v = Math.round(+e.target.value); if (v >= ap.montos[0]) { monto = v; botones.forEach(x => x.classList.remove('on')); } };
    el.querySelector('#f-aportar').onclick = () => aportar(g, el, () => monto, datos, perfil);
    await new Promise(res => { el.querySelector('#f-otra').onclick = res; if (auto(g)) setTimeout(res, 20); });
    el.remove();
    if (!auto(g)) g.newGame(st.mode);
  },
};

/** El aporte por PayPal. Con paypalClientId se paga sin salir del juego y queda registrado en la planilla;
 *  con paypalMe se abre PayPal en otra pestaña y se registra que la persona fue a aportar. */
async function aportar(g, el, monto, datos, perfil) {
  const ap = CONFIG.aportes, msg = el.querySelector('#m-aporte');
  const valor = monto();
  if (ap.paypalClientId) {
    msg.textContent = 'Abriendo PayPal…';
    try {
      await cargarPayPal(ap.paypalClientId, ap.moneda);
      const caja = el.querySelector('#paypal');
      caja.innerHTML = '';
      await window.paypal.Buttons({
        style: { layout: 'horizontal', tagline: false },
        createOrder: (d, a) => a.order.create({ purchase_units: [{ amount: { value: String(valor), currency_code: ap.moneda }, description: 'Aporte para terminar ' + CONFIG.titulo }] }),
        onApprove: async (d, a) => {
          const o = await a.order.capture();
          Nube.enviar('aporte', { ...datos(), monto: valor, moneda: ap.moneda, orden: o.id, pagador: o.payer?.email_address || '', estado: o.status, ...perfil });
          caja.innerHTML = '';
          msg.textContent = 'Gracias. Tu aporte llegó. Con esto el archipiélago sigue.';
        },
        onCancel: () => { msg.textContent = 'No se hizo ningún pago.'; },
        onError: () => { msg.textContent = 'PayPal no respondió. Prueba de nuevo en un rato.'; },
      }).render(caja);
      msg.textContent = `Aporte de US$${valor}.`;
    } catch (e) { msg.textContent = 'No se pudo abrir PayPal.'; }
    return;
  }
  if (ap.paypalMe || ap.paypalCorreo) {
    // PayPal avisa a la planilla cuando se paga (notify_url) y confirma la fila que tiene esta referencia
    const referencia = 'juego-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    Nube.enviar('aporte', { ...datos(), monto: valor, moneda: ap.moneda, estado: 'fue a PayPal', referencia, ...perfil });
    window.open(ap.paypalMe ? `https://www.paypal.com/paypalme/${encodeURIComponent(ap.paypalMe)}/${valor}${ap.moneda}`
      : 'https://www.paypal.com/cgi-bin/webscr?' + new URLSearchParams({ cmd: '_xclick', business: ap.paypalCorreo, item_name: `${CONFIG.titulo}: aporte`, amount: valor, currency_code: ap.moneda, no_shipping: 1, charset: 'utf-8', custom: referencia, ...(CONFIG.planilla && { notify_url: CONFIG.planilla }) }),
      '_blank', 'noopener');
    msg.textContent = 'Gracias. Se abrió PayPal en otra pestaña.';
  }
}

function cargarPayPal(id, moneda) {
  if (window.paypal) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(id)}&currency=${moneda}&intent=capture`;
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}
