// Ταξινόμηση ιονίζουσα / μη ιονίζουσα: σύρε ή πάτα (για αφή και πληκτρολόγιο).
import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { frame } from './frame.js';

const ITEMS = [
  ['Ραδιοκύματα', 'n', 'Πολύ χαμηλή ενέργεια ανά φωτόνιο.'],
  ['Μικροκύματα', 'n', 'Θερμαίνουν, δεν ιονίζουν.'],
  ['Υπέρυθρη', 'n', 'Διεγείρει, δεν ιονίζει.'],
  ['Ορατό φως', 'n', 'Μη ιονίζουσα ακτινοβολία.'],
  ['Ακτίνες Χ', 'i', 'Φωτόνια υψηλής ενέργειας.'],
  ['Ακτίνες γ', 'i', 'Οι πιο διεισδυτικές ιονίζουσες ακτινοβολίες φωτονίων.'],
  ['Σωματίδια α', 'i', 'Βαριά, ισχυρά ιονίζοντα, αλλά σταματούν εύκολα.'],
  ['Σωματίδια β', 'i', 'Ταχέα ηλεκτρόνια ή ποζιτρόνια.'],
  ['Πρωτόνια', 'i', 'Ιονίζουν και προκαλούν πυρηνικές αλληλεπιδράσεις.'],
  ['Βαρέα ιόντα', 'i', 'Πολύ πυκνό ίχνος ενέργειας: βασική αιτία φαινομένων μεμονωμένου γεγονότος.'],
  ['Νετρόνια', 'i', 'Ιονίζουν έμμεσα: οι πυρηνικές αλληλεπιδράσεις παράγουν φορτισμένα δευτερογενή σωματίδια.'],
];

export default function create(props, ctx) {
  let selected = null;
  const placed = {};
  const msg = h('div', { class: 'readout', 'aria-live': 'polite', style: { minHeight: '60px' } }, 'Σύρετε κάθε στοιχείο στη σωστή κατηγορία ή επιλέξτε το στοιχείο και στη συνέχεια την κατηγορία.');
  const pool = h('div', { class: 'pool' });
  const mkBucket = (id, title) => {
    const drop = h('div', { class: 'drop' });
    const el = h('div', { class: `bucket ${id}`, 'data-b': id },
      h('header', null, h('span', null, title), h('span', { class: 'cnt num' }, '0')), drop,
      h('button', { class: 'btn line small bucket-btn', type: 'button', onclick: () => place(id) }, 'Τοποθέτηση εδώ'));
    el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('over'); });
    el.addEventListener('dragleave', () => el.classList.remove('over'));
    el.addEventListener('drop', (e) => { e.preventDefault(); el.classList.remove('over'); const idx = e.dataTransfer.getData('text/plain'); selected = Number(idx); place(id); });
    return { el, drop };
  };
  const bi = mkBucket('i', 'Ιονίζουσα'), bn = mkBucket('n', 'Μη ιονίζουσα');
  const toks = ITEMS.map(([label], i) => {
    const t = h('button', { class: 'tok', type: 'button', draggable: 'true', onclick: () => select(i) }, label);
    t.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', String(i)); selected = i; });
    return t;
  });
  pool.append(...toks);

  function select(i) {
    if (placed[i]) return;
    selected = i;
    toks.forEach((t, j) => t.classList.toggle('sel', j === i));
  }
  function place(b) {
    if (selected === null || placed[selected]) return;
    const i = selected, [label, truth, why] = ITEMS[i];
    const tok = toks[i];
    if (truth === b) {
      placed[i] = true;
      tok.classList.remove('sel'); tok.classList.add('ok'); tok.draggable = false;
      (b === 'i' ? bi : bn).drop.append(tok);
      msg.innerHTML = `<b class="hl">Σωστά.</b> ${label}: ${why}`;
      const n = Object.keys(placed).length;
      bi.el.querySelector('.cnt').textContent = String([...Object.keys(placed)].filter((k) => ITEMS[k][1] === 'i').length);
      bn.el.querySelector('.cnt').textContent = String([...Object.keys(placed)].filter((k) => ITEMS[k][1] === 'n').length);
      if (n === ITEMS.length) { store.mark(ctx.id); msg.innerHTML += '<br><b class="hl">Ολοκληρώθηκε.</b> Κριτήριο είναι η ενέργεια ανά αλληλεπίδραση και όχι το αν η ακτινοβολία είναι επιβλαβής ή ωφέλιμη.'; }
    } else {
      tok.classList.add('bad'); setTimeout(() => tok.classList.remove('bad'), 400);
      msg.innerHTML = `<b class="hl" style="color:var(--bad)">Όχι ακόμη.</b> Εξετάστε αν ο τύπος «${label}» έχει αρκετή ενέργεια ανά αλληλεπίδραση για να αποσπάσει ηλεκτρόνιο, άμεσα ή έμμεσα.`;
    }
    selected = null;
    toks.forEach((t) => t.classList.remove('sel'));
  }
  return frame({ title: 'Ιονίζουσα ή όχι;', key: 'Δραστηριότητα' },
    h('div', { class: 'sorter' }, pool, h('div', { class: 'buckets', style: { marginTop: '14px' } }, bi.el, bn.el)), msg);
}
