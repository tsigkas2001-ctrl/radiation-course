// Κάρτες όρων (flashcards): ελληνικός όρος μπροστά, αγγλικός όρος και ορισμός πίσω.
import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { frame } from './frame.js';

/** props: {terms:[{el, en, def}]} */
export default function create(props, ctx) {
  const terms = props.terms;
  let i = 0;
  const seen = new Set(store.get('flash-' + ctx.id, []));
  const card = h('div', { class: 'flash-card', tabindex: '0', role: 'button', 'aria-label': 'Γύρνα την κάρτα' });
  const faceF = h('div', { class: 'flash-face' });
  const faceB = h('div', { class: 'flash-face back' });
  card.append(faceF, faceB);
  const count = h('span', { class: 'status' });
  const flip = () => { card.classList.toggle('flip'); if (card.classList.contains('flip')) { seen.add(i); store.set('flash-' + ctx.id, [...seen]); update(); if (seen.size === terms.length) store.mark(ctx.id); } };
  card.addEventListener('click', flip);
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  function show(k) {
    i = (k + terms.length) % terms.length;
    card.classList.remove('flip');
    const t = terms[i];
    faceF.replaceChildren(h('span', { class: 'hint' }, 'Όρος · πάτα για να γυρίσει'), h('span', { class: 'term' }, t.el));
    faceB.replaceChildren(h('span', { class: 'hint' }, 'English'), h('span', { class: 'term', style: { fontSize: '1.25rem', color: 'var(--track)' } }, t.en), h('span', { class: 'def' }, t.def));
    update();
  }
  function update() { count.textContent = `Κάρτα ${i + 1}/${terms.length} · ${seen.size} από ${terms.length} είδες την πίσω όψη`; count.className = 'status' + (seen.size === terms.length ? ' ok' : ''); }
  show(0);
  return frame({ title: 'Λεξιλόγιο της ενότητας', key: `${terms.length} όροι` },
    h('div', { class: 'flash' }, card),
    h('div', { class: 'row', style: { justifyContent: 'space-between' } },
      h('button', { class: 'btn line small', type: 'button', onclick: () => show(i - 1) }, '← Προηγούμενη'), count,
      h('button', { class: 'btn small', type: 'button', onclick: () => show(i + 1) }, 'Επόμενη →')));
}
