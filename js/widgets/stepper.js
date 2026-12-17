// Βήμα-βήμα οδηγός (π.χ. προδιαγραφή περιβάλλοντος ακτινοβολίας).
import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { frame } from './frame.js';

/** props: {title, key, steps:[{title, html}], caption} */
export default function create(props, ctx) {
  const steps = props.steps;
  let cur = 0; const visited = new Set([0]);
  const list = h('div', { class: 'stepper' });
  function render() {
    list.replaceChildren(...steps.map((st, i) => {
      const next = i < steps.length - 1
        ? h('button', { class: 'btn small', type: 'button', style: { marginTop: '10px' }, onclick: () => go(i + 1) }, 'Επόμενο βήμα')
        : h('span', { class: 'status ok', style: { display: 'block', marginTop: '10px' } }, 'Η προδιαγραφή είναι πλήρης και μπορεί να χρησιμοποιηθεί στην ανάλυση επιδράσεων.');
      return h('div', { class: 'step' + (i === cur ? ' on' : '') + (visited.has(i) && i !== cur ? ' done' : '') },
        h('div', { class: 'n' }, visited.has(i) && i !== cur ? '✓' : String(i + 1)),
        h('div', null, h('button', { class: 'title', type: 'button', onclick: () => go(i), 'aria-expanded': String(i === cur) }, st.title),
          h('div', { class: 'detail', html: st.html }), i === cur ? next : null));
    }));
  }
  function go(i) { cur = i; visited.add(i); if (visited.size === steps.length) store.mark(ctx.id); render(); }
  render();
  return frame({ title: props.title, key: props.key, caption: props.caption }, list);
}
