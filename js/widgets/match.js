// Γενική αντιστοίχιση: κάθε γραμμή έχει αναπτυσσόμενη λίστα επιλογών.
import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { frame } from './frame.js';

/** props: {title, intro, rows:[{q, a, why?}], options:[...], caption} */
export default function create(props, ctx) {
  const { rows, options } = props;
  const status = h('div', { class: 'readout', 'aria-live': 'polite', style: { minHeight: '56px' } }, 'Επιλέξτε απάντηση σε κάθε γραμμή και στη συνέχεια «Έλεγχος».');
  const els = rows.map((r, i) => {
    const sel = h('select', { id: `${ctx.id}-${i}`, 'aria-label': r.q },
      h('option', { value: '' }, 'Επιλογή…'), options.map((o) => h('option', { value: o }, o)));
    const row = h('div', { class: 'match-row' }, h('label', { for: `${ctx.id}-${i}`, html: r.q }), sel);
    return { row, sel, r };
  });
  const check = () => {
    let ok = 0, filled = 0; const wrong = [];
    els.forEach(({ row, sel, r }) => {
      row.classList.remove('ok', 'bad');
      if (!sel.value) return;
      filled++;
      if (sel.value === r.a) { ok++; row.classList.add('ok'); } else { row.classList.add('bad'); if (r.why) wrong.push(r.why); }
    });
    if (filled < els.length) { status.innerHTML = `Συμπληρώστε όλες τις γραμμές (${filled}/${els.length}).`; return; }
    if (ok === els.length) { status.innerHTML = '<b class="hl">Όλα σωστά.</b> ' + (props.success || ''); store.mark(ctx.id); }
    else status.innerHTML = `<b class="hl" style="color:var(--bad)">${ok}/${els.length} σωστά.</b> Ελέγξτε ξανά τις γραμμές με κόκκινη σήμανση.${wrong.length ? '<br>' + wrong[0] : ''}`;
  };
  return frame({ title: props.title || 'Αντιστοίχιση', key: 'Δραστηριότητα', caption: props.caption },
    props.intro ? h('p', { style: { margin: 0, fontSize: '15.5px', color: 'var(--mute)' }, html: props.intro }) : null,
    h('div', { class: 'match' }, els.map((e) => e.row)),
    h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: check }, 'Έλεγχος')), status);
}
