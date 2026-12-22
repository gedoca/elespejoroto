// El cerrojo del juego. Los archivos publicados están cifrados (carpeta c/): este código los abre en el
// navegador de quien puso la clave, a medida que el juego los pide. Sin la clave no hay nada que leer.
const BASE = new URL('./', self.location).href;
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg', mp4: 'video/mp4', woff2: 'font/woff2' };
let llave = null, indice = null;
const recientes = new Map(); // los últimos videos abiertos: el navegador los pide por pedazos

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

function base(modo, f) {
  return new Promise((si, no) => {
    const a = indexedDB.open('espejo-cerrojo', 1);
    a.onupgradeneeded = () => a.result.createObjectStore('k');
    a.onerror = () => no(a.error);
    a.onsuccess = () => { const t = a.result.transaction('k', modo), r = f(t.objectStore('k')); t.oncomplete = () => { a.result.close(); si(r.result); }; t.onerror = () => no(t.error); };
  });
}

async function abrir(k, nombre, opciones) {
  const r = await fetch(BASE + 'c/' + nombre, opciones);
  if (!r.ok) throw new Error('No se pudo bajar ' + nombre);
  const b = new Uint8Array(await r.arrayBuffer());
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k, b.subarray(12));
}

async function preparar(nuevo) {
  llave ??= await base('readonly', s => s.get('llave')).catch(() => null);
  if (!llave) return false;
  if (!indice || nuevo) indice = JSON.parse(new TextDecoder().decode(await abrir(llave, 'indice', { cache: 'no-store' })));
  return true;
}

self.addEventListener('message', e => {
  if (!e.data?.llave) return;
  e.waitUntil((async () => {
    llave = e.data.llave; indice = null; recientes.clear();
    await base('readwrite', s => s.put(llave, 'llave'));
    e.ports[0]?.postMessage('listo');
  })());
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), dir = u.origin + u.pathname;
  if (e.request.method !== 'GET' || !dir.startsWith(BASE)) return;
  let ruta = decodeURIComponent(dir.slice(BASE.length));
  if (ruta === 'sw.js' || ruta === 'llave.json' || ruta.startsWith('c/') || ruta.startsWith('app/')) return; // app/ va sin cifrar: el ícono y la ficha
  const entrada = ruta === '' || ruta === 'index.html';
  if (entrada) ruta = 'index.html';
  e.respondWith(servir(e.request, ruta, entrada));
});

async function servir(pedido, ruta, entrada) {
  try {
    if (!await preparar(entrada)) return fetch(pedido);
  } catch (err) {
    if (err?.name === 'OperationError') { llave = indice = null; await base('readwrite', s => s.delete('llave')).catch(() => {}); } // cambió la clave
    return fetch(pedido);
  }
  const nombre = indice[ruta];
  if (!nombre) return new Response('No está', { status: 404 });
  const tipo = TIPOS[ruta.split('.').pop().toLowerCase()] || 'application/octet-stream';
  let datos = recientes.get(nombre);
  if (!datos) {
    datos = abrir(llave, nombre);
    if (tipo.startsWith('video') || tipo.startsWith('audio')) {
      recientes.set(nombre, datos);
      datos.catch(() => recientes.delete(nombre));
      if (recientes.size > 6) recientes.delete(recientes.keys().next().value);
    }
  }
  try { datos = await datos; } catch (err) { return new Response('No se pudo abrir', { status: 503 }); }
  const cab = { 'Content-Type': tipo, 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(pedido.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return new Response(datos, { headers: { ...cab, 'Content-Length': datos.byteLength } });
  const total = datos.byteLength;
  const desde = m[1] ? +m[1] : Math.max(0, total - +m[2]), hasta = m[1] && m[2] ? Math.min(+m[2], total - 1) : total - 1;
  if (desde >= total || desde > hasta) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  return new Response(datos.slice(desde, hasta + 1), { status: 206, headers: { ...cab, 'Content-Range': `bytes ${desde}-${hasta}/${total}`, 'Content-Length': hasta - desde + 1 } });
}
