import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { frame } from './frame.js';

const SUGGEST = ['Ηλιακό φως', 'Ιατρική απεικόνιση', 'Πυρηνικά', 'Διάστημα', 'Κίνδυνος', 'Ακτίνες Χ', 'Κινητό τηλέφωνο', 'Αεροπλάνο'];

function hash(str) { let x = 2166136261; for (const c of str) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return Math.abs(x); }

export default function create(props, ctx) {
  const key = 'wc-' + ctx.id;
  let words = store.get(key, []);
  const cloud = h('div', { class: 'cloud', 'aria-live': 'polite' });
  const input = h('input', { type: 'text', id: 'wc-input-' + ctx.id, placeholder: 'Γράψε μια λέξη και πάτα Enter…', maxlength: 28, 'aria-label': 'Νέα λέξη',
    style: { flex: '1', minWidth: '180px', background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--line-2)', borderRadius: '10px', padding: '10px 14px', font: '400 15px var(--font-body)' } });
  const status = h('span', { class: 'status' });

  function draw() {
    cloud.replaceChildren(...(words.length ? words.map((w) => {
      const hh = hash(w);
      return h('span', { class: 'w', style: {
        left: 4 + (hh % 70) + '%', top: 6 + ((hh >> 8) % 70) + '%', fontSize: 14 + (hh % 11) + 'px',
        animationDelay: -(hh % 70) / 10 + 's' } }, w);
    }) : [h('p', { style: { color: 'var(--dim)', padding: '20px', margin: 0, fontSize: '14px' } }, 'Οι λέξεις σου θα εμφανιστούν εδώ.')]));
    status.textContent = words.length ? `${words.length} λέξ${words.length === 1 ? 'η' : 'εις'} αποθηκεύτηκαν σε αυτή τη συσκευή` : '';
    status.className = 'status' + (words.length ? ' ok' : '');
  }
  function add(w) {
    w = w.trim();
    if (!w || words.includes(w) || words.length >= 14) return;
    words = [...words, w];
    store.set(key, words);
    store.mark(ctx.id);
    draw();
  }
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { add(input.value); input.value = ''; } });
  draw();
  return frame({ title: 'Ξεκίνα από εσένα', key: 'Αυτοαξιολόγηση', caption: 'Δεν υπάρχει σωστή απάντηση. Στο τέλος της ενότητας θα δεις αν οι λέξεις σου άλλαξαν.' },
    h('p', { style: { margin: 0, fontSize: '15.5px' } }, 'Ποιες λέξεις σου έρχονται στο μυαλό όταν ακούς «ακτινοβολία»;'),
    h('div', { class: 'row' }, input, h('button', { class: 'btn small', type: 'button', onclick: () => { add(input.value); input.value = ''; } }, 'Πρόσθεσε')),
    h('div', { class: 'chips' }, SUGGEST.map((s) => h('button', { class: 'chip', type: 'button', onclick: () => add(s) }, s))),
    cloud, status);
}
