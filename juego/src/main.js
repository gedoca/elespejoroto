import { Game } from './engine/Game.js';
import { UI } from './engine/UI.js';
import { Art } from './engine/Art.js';
import { State } from './engine/State.js';
import { Nube } from './engine/Nube.js';
import { CONFIG } from './config.js';
import { DATA } from './data/index.js';
import { MINIJUEGOS } from './game/minijuegos.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('c');
const ui = new UI(stage);
const game = new Game({ canvas, data: DATA, ui, art: Art, minigames: MINIJUEGOS });
window.juego = game; // para probar desde la consola
const params = new URLSearchParams(location.search);
if (params.has('debug')) game.debug = true;
game.start();

document.title = CONFIG.titulo;
document.querySelector('#start h1').textContent = CONFIG.titulo;

// pantalla de inicio: hace falta un toque para poder reproducir sonido
const start = document.getElementById('start');
const cont = document.getElementById('b-continuar');
if (State.hasSave()) cont.hidden = false;
const salir = fn => {
  game.audio.unlock();
  start.classList.add('gone');
  setTimeout(() => start.remove(), 600);
  fn();
};
const go = fn => e => { e.stopPropagation(); salir(fn); };
let modo = 'todo';

document.getElementById('b-empezar').onclick = e => {
  e.stopPropagation();
  game.audio.unlock();
  // si ya dejó su correo, o si es una prueba automática, se empieza directo
  if (Nube.cuenta()?.email || game.autoChoose.length) return salir(() => game.newGame(modo));
  preguntarCorreo(() => salir(() => game.newGame(modo)));
};
cont.onclick = go(() => game.continueGame());
document.getElementById('b-otro').onclick = e => { e.stopPropagation(); otroEquipo(); };
if (params.get('continuar')) otroEquipo(params.get('continuar'), params.get('clave') || '');

const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
function capa(html) {
  const el = document.createElement('div');
  el.className = 'overlay arriba';
  el.innerHTML = html;
  el.addEventListener('pointerdown', e => e.stopPropagation());
  stage.appendChild(el);
  return el;
}

/** Al empezar: ofrecer guardar el avance con el correo (opcional). */
function preguntarCorreo(seguir) {
  const el = capa(`<h2>¿Guardamos tu avance?</h2>
    <p>Tu partida queda guardada en este equipo. Si dejas tu correo, también podrás seguirla desde otro, y te avisamos cuando el juego esté terminado.</p>
    <form id="f-cuenta">
      <input type="text" id="c-nombre" placeholder="tu nombre" autocomplete="given-name">
      <input type="email" id="c-correo" placeholder="tu correo" autocomplete="email" required>
      <label><input type="checkbox" id="c-ok" required> Acepto que me escriban sobre el juego</label>
      <div class="fila"><button type="submit">Guardar y jugar</button><button type="button" id="c-no">Jugar sin dejar el correo</button></div>
    </form><div class="msg"></div>`);
  el.querySelector('#c-no').onclick = () => { el.remove(); seguir(); };
  el.querySelector('#f-cuenta').onsubmit = e => {
    e.preventDefault();
    const cuenta = { nombre: el.querySelector('#c-nombre').value.trim(), email: el.querySelector('#c-correo').value.trim().toLowerCase(), clave: Nube.nuevaClave() };
    Nube.guardarCuenta(cuenta);
    Nube.enviar('contacto', { nombre: cuenta.nombre, email: cuenta.email, origen: 'inicio', modo, clave: cuenta.clave, consiente: true });
    el.innerHTML = `<h2>Listo${cuenta.nombre ? ', ' + esc(cuenta.nombre) : ''}.</h2>
      <p>Tu clave para seguir desde otro equipo es:</p><div class="clave">${cuenta.clave}</div>
      <p class="fino">${Nube.activa() ? 'También te la mandamos por correo.' : 'Prototipo: el correo todavía no se envía a ningún lado. El avance queda guardado en este equipo.'}</p>
      <button id="c-ya">Empezar</button>`;
    el.querySelector('#c-ya').onclick = () => { el.remove(); seguir(); };
  };
}

/** Seguir desde otro equipo: correo + clave. */
function otroEquipo(email = '', clave = '') {
  const el = capa(`<h2>Seguir desde otro equipo</h2>
    <p>Escribe el correo con el que empezaste y tu clave de 4 letras.</p>
    <form id="f-otro">
      <input type="email" id="o-correo" placeholder="tu correo" required value="${esc(email)}">
      <input type="text" id="o-clave" placeholder="clave" maxlength="4" required value="${esc(clave)}" style="text-transform:uppercase">
      <div class="fila"><button type="submit">Seguir</button><button type="button" id="o-no">Volver</button></div>
    </form><div class="msg"></div>`);
  const msg = el.querySelector('.msg');
  el.querySelector('#o-no').onclick = () => el.remove();
  el.querySelector('#f-otro').onsubmit = async e => {
    e.preventDefault();
    if (!Nube.activa()) { msg.textContent = 'Prototipo: todavía no hay dónde guardar las partidas. Funciona cuando el juego esté en su web.'; return; }
    msg.textContent = 'Buscando tu partida…';
    const em = el.querySelector('#o-correo').value, cl = el.querySelector('#o-clave').value;
    const partida = await Nube.cargar(em, cl);
    if (!partida || !game.state.loadFrom(partida)) { msg.textContent = 'No la encontramos. Revisa el correo y la clave.'; return; }
    Nube.guardarCuenta({ ...(Nube.cuenta() || {}), email: em.trim().toLowerCase(), clave: cl.trim().toUpperCase() });
    el.remove();
    salir(() => game.continueGame());
  };
}
