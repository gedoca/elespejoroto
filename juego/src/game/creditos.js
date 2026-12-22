// Los créditos: una placa detrás de otra mientras suena la canción. Los textos están en src/data/creditos.js.
// Desde el guion: { call: 'creditos' }. Un toque pasa a la placa siguiente; "Saltar" va a la pantalla final.
// Cuando exista la canción (MUSICA_CREDITOS), las placas se reparten a lo largo de lo que dura.

import { PLACAS } from '../data/creditos.js';
import { MUSICA_CREDITOS } from '../data/musica.js';
import { CONFIG } from '../config.js';

const CSS = `
#creditos { position: absolute; inset: 0; z-index: 4; background: #000; overflow: hidden; cursor: pointer; font-family: Georgia, serif; }
#creditos .placa { position: absolute; inset: 0; opacity: 0; transition: opacity 1.2s; }
#creditos .placa.on { opacity: 1; }
#creditos .fondo { position: absolute; inset: 0; background-size: cover; animation: acercar var(--dur) linear both; }
#creditos .fondo::after { content: ''; position: absolute; inset: 0; background: rgba(5, 9, 28, 0.62); }
#creditos .titulo .fondo::after { background: linear-gradient(transparent 45%, rgba(5, 9, 28, 0.9) 88%); }
#creditos .texto { position: absolute; inset: 8% 10%; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 1.5em; text-align: center; }
#creditos .titulo .texto { justify-content: flex-end; }
#creditos .figura .texto { left: 40%; align-items: flex-start; text-align: left; }
#creditos .figura img { position: absolute; left: 24%; bottom: -4%; height: 86%; transform: translateX(-50%); }
#creditos p { margin: 0; white-space: pre-line; line-height: 1.3; text-shadow: 0 0 8px #000; }
#creditos .oficio { color: #ffd27a; font-style: italic; font-size: 1.05em; margin-bottom: 0.25em; }
#creditos .nombre { font-size: 1.6em; }
#creditos .titulo .nombre { font-size: 3.2em; }
#creditos button { position: absolute; right: 2.5%; bottom: 4%; background: rgba(12, 14, 28, 0.7); border: 1px solid #5a5f86; border-radius: 2em; padding: 0.5em 1.3em; font-family: 'Trebuchet MS', sans-serif; font-size: 0.9em; }
@keyframes acercar { from { transform: scale(1); } to { transform: scale(1.1); } }
@media (prefers-reduced-motion: reduce) { #creditos .fondo { animation: none; } }`;

const nodo = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; };

export async function creditos(g) {
  if (g.autoChoose.length) return; // pruebas automáticas
  const lista = PLACAS.map(p => ({ ...p, lineas: (p.lineas || []).filter(([, n]) => n) })).filter(p => p.titulo || p.lineas.length);
  lista.forEach(p => { new Image().src = p.fondo; });
  g.audio.music(MUSICA_CREDITOS);

  const el = nodo('div'); el.id = 'creditos';
  el.append(nodo('style', '', CSS));
  const saltar = nodo('button', '', 'Saltar'); el.append(saltar);
  g.ui.stage.appendChild(el);
  let fin = false, pasar = () => {};
  el.onclick = e => { e.stopPropagation(); pasar(); };
  el.onpointerdown = e => e.stopPropagation();
  saltar.onclick = e => { e.stopPropagation(); fin = true; pasar(); };

  // cuánto dura cada placa: con canción, se reparten en su duración (entre 5 y 14 segundos)
  const pista = g.audio.track;
  if (pista && !(pista.duration > 0)) await Promise.race([new Promise(r => { pista.onloadedmetadata = r; }), new Promise(r => setTimeout(r, 1500))]);
  const larga = pista?.duration > 0 ? pista.duration / lista.length : 7;
  const seg = Math.max(5, Math.min(14, larga));

  let anterior = null;
  for (const p of lista) {
    if (fin) break;
    const placa = nodo('div', 'placa' + (p.titulo ? ' titulo' : '') + (p.figura ? ' figura' : ''));
    const fondo = nodo('div', 'fondo');
    fondo.style.cssText = `background-image:url(${p.fondo});background-position:${p.foco};transform-origin:${p.foco};--dur:${seg + 2}s`;
    placa.append(fondo);
    if (p.figura) { const i = nodo('img'); i.src = p.figura; i.alt = ''; placa.append(i); }
    const texto = nodo('div', 'texto');
    if (p.titulo) texto.append(nodo('p', 'nombre', CONFIG.titulo));
    for (const [oficio, nombre] of p.lineas) { const d = nodo('div'); d.append(nodo('p', 'oficio', oficio), nodo('p', 'nombre', nombre)); texto.append(d); }
    placa.append(texto);
    el.insertBefore(placa, saltar);
    placa.getBoundingClientRect(); // para que el fundido arranque desde cero
    placa.classList.add('on');
    const vieja = anterior; anterior = placa;
    if (vieja) setTimeout(() => vieja.remove(), 1300);
    await new Promise(res => { const t = setTimeout(res, seg * 1000); pasar = () => { clearTimeout(t); res(); }; });
  }
  el.style.transition = 'opacity 0.8s'; el.style.opacity = 0;
  await new Promise(r => setTimeout(r, 800));
  el.remove();
}
