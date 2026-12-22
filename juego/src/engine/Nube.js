// Lo que sale del dispositivo: los contactos, los aportes y la copia de la partida.
// Todo va a una planilla de Google Drive, a través de una aplicación web de Apps Script
// (docs/planilla.md). Si CONFIG.planilla está vacío, no se envía nada y el juego sigue igual.
//
// La partida siempre se guarda en el dispositivo (State.save). Si la persona dejó su correo,
// además se copia en la planilla con una clave de 4 letras, para seguir desde otro equipo.

import { CONFIG } from '../config.js';

const CUENTA = 'archipielago.cuenta';
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const Nube = {
  activa: () => !!CONFIG.planilla,

  cuenta() {
    try { return JSON.parse(localStorage.getItem(CUENTA)) || null; } catch (e) { return null; }
  },
  guardarCuenta(c) {
    try { localStorage.setItem(CUENTA, JSON.stringify(c)); } catch (e) { /* nada */ }
  },
  nuevaClave() {
    let k = '';
    for (let i = 0; i < 4; i++) k += LETRAS[Math.floor(Math.random() * LETRAS.length)];
    return k;
  },

  /** Envía una fila a la planilla. tipo: 'contacto' | 'aporte' | 'partida'. Nunca rompe el juego. */
  async enviar(tipo, datos) {
    if (!CONFIG.planilla) return false;
    try {
      // text/plain evita la consulta previa de CORS; Apps Script lo lee igual en e.postData.contents
      await fetch(CONFIG.planilla, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ tipo, ...datos, juego: CONFIG.titulo }) });
      return true;
    } catch (e) { return false; }
  },

  /** Copia la partida en la planilla, como mucho una vez por minuto (o ya, con forzar). */
  sync(state, forzar = false) {
    const c = this.cuenta();
    if (!c?.email || !c.clave || !CONFIG.planilla) return;
    const ahora = Date.now();
    if (!forzar && ahora - (this._ultima || 0) < 60000) return;
    this._ultima = ahora;
    this.enviar('partida', { email: c.email, clave: c.clave, partida: JSON.stringify(state) });
  },

  /** Trae una partida de la planilla. Devuelve el objeto guardado o null. */
  async cargar(email, clave) {
    if (!CONFIG.planilla) return null;
    try {
      const u = new URL(CONFIG.planilla);
      u.searchParams.set('tipo', 'partida'); u.searchParams.set('email', email.trim().toLowerCase()); u.searchParams.set('clave', clave.trim().toUpperCase());
      const r = await fetch(u.toString());
      const j = await r.json();
      return j.ok && j.partida ? JSON.parse(j.partida) : null;
    } catch (e) { return null; }
  },
};
