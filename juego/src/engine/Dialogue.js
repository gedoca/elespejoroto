// Diálogos con opciones, a la manera de LucasArts.
//
// Un diálogo es un conjunto de nodos. Cada nodo puede tener:
//   run:     comandos que se ejecutan al entrar (lo que dice el vecino)
//   options: lo que puede responder quien juega
//   next:    a qué nodo pasar si no hay opciones
//
// Cada opción:
//   text      lo que se ve y lo que dice el protagonista
//   silent    true: se muestra en cursiva y no se dice en voz alta (*Mirar en silencio*)
//   posture   'A' acercarse · 'E' enfrentar · 'P' apartarse (se registra, no se ve)
//   when      condición para que aparezca
//   once      true: desaparece después de elegirla
//   run       comandos después de elegirla
//   goto      nodo siguiente; 'end' termina. Sin goto, se vuelve al mismo nodo (un menú de charla).

import { check } from './Conditions.js';

export async function runDialogue(g, id, startNode) {
  const d = g.data.dialogues[id];
  if (!d) throw new Error('Diálogo inexistente: ' + id);
  let node = startNode || pickStart(d.start, g);
  if (d.actor && g.actorInRoom(d.actor)) g.faceEachOther('prota', d.actor);

  while (node && node !== 'end') {
    const n = d.nodes[node];
    if (!n) throw new Error(`Nodo inexistente: ${id}.${node}`);
    if (n.run) {
      const r = await g.run(n.run, { dialogue: id });
      if (r === 'END') break;
    }
    const opts = (n.options || []).filter(o =>
      check(o.when, g) && !(o.once && g.state.seen[optionKey(id, node, o)]));
    if (!opts.length) { node = n.next || 'end'; continue; }

    const i = await g.ui.choose(opts.map(o => ({
      text: o.text, silent: !!o.silent, seen: !!g.state.seen[optionKey(id, node, o)],
    })));
    const o = opts[i];
    g.state.seen[optionKey(id, node, o)] = true;
    if (!o.silent) await g.speak('prota', o.text, o.id);
    const quien = d.postureOf || d.actor; // un diálogo de grupo registra la postura a nombre del grupo
    if (o.posture && quien) g.state.recordPosture(quien, o.posture, `${id}.${node}`);
    if (o.run) {
      const r = await g.run(o.run, { dialogue: id });
      if (r === 'END') break;
    }
    node = o.goto ?? node;
  }
  g.ui.hideOptions();
}

function pickStart(start, g) {
  if (typeof start === 'string') return start;
  for (const s of start) if (check(s.when, g)) return s.node;
  return 'end';
}

function optionKey(id, node, o) { return `${id}.${node}.${o.key || o.text}`; }
