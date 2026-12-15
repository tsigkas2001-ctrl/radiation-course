// Μετατρέπει τα «blocks» περιεχομένου σε DOM. Κάθε block είναι απλό αντικείμενο { t: τύπος, ... }.
import { h } from './dom.js';
import { store } from './store.js';
import { widgets } from '../widgets/registry.js';

const CALLOUT_TAG = { tip: 'Συμβουλή μηχανικού', fact: 'Το ήξερες;', pitfall: 'Συνηθισμένο λάθος', design: 'Συμβουλή σχεδίασης', note: 'Σημείωση' };

/** Επιστρέφει τα id των σημείων ελέγχου (checkpoints) μιας υποενότητας. */
export function checkpointsOf(section) {
  return section.blocks.filter((b) => b.t === 'quiz' || b.t === 'reflect' || (b.t === 'widget' && b.checkpoint)).map((b) => b.id);
}

export function renderBlock(b, sectionId) {
  switch (b.t) {
    case 'lead': return h('p', { class: 'lead', html: b.html });
    case 'h2': return h('h2', { id: b.id }, b.num ? h('span', { class: 'sec' }, b.num) : null, h('span', { html: b.text }));
    case 'h3': return h('h3', { html: b.text });
    case 'p': return h('p', { html: b.html });
    case 'list': return h(b.ordered ? 'ol' : 'ul', null, b.items.map((x) => h('li', { html: x })));
    case 'callout': return h('aside', { class: `callout ${b.kind || 'tip'}` }, h('span', { class: 'tag' }, b.title || CALLOUT_TAG[b.kind || 'tip']), h('p', { html: b.html }));
    case 'cards': return h('div', { class: 'cards wide' }, b.items.map((c) => h('article', { class: 'card' }, c.tag ? h('span', { class: 'tag' }, c.tag) : null, h('h4', { html: c.title }), h('p', { html: c.html }))));
    case 'table': return h('div', { class: 'table-wrap wide' }, h('table', null,
      h('thead', null, h('tr', null, b.head.map((x) => h('th', { html: x })))),
      h('tbody', null, b.rows.map((r) => h('tr', null, r.map((x) => h('td', { html: x })))))));
    case 'story': return h('article', { class: 'story wide', 'data-year': b.year },
      h('span', { class: 'tag' }, b.tag || 'Πραγματικό παράδειγμα'), h('h3', { html: b.title }),
      ...b.paras.map((x) => (x.startsWith('<ul') ? h('div', { html: x }) : h('p', { html: x }))),
      b.takeaway ? h('div', { class: 'takeaway', html: b.takeaway }) : null);
    case 'keypoints': return h('div', { class: 'keypoints' }, h('h3', null, b.title || 'Κρατάμε'), h('ul', null, b.items.map((x) => h('li', { html: x }))));
    case 'reveal': return h('details', { class: 'reveal' }, h('summary', null, b.summary), h('div', { html: b.html }));
    case 'reflect': {
      const key = 'reflect-' + b.id;
      const ta = h('textarea', { id: key, placeholder: b.placeholder || 'Γράψε εδώ τη σκέψη σου…' });
      ta.value = store.get(key, '');
      const st = h('span', { class: 'status' }, ta.value ? 'Αποθηκευμένο σε αυτή τη συσκευή' : '');
      let timer;
      ta.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => { store.set(key, ta.value); if (ta.value.trim().length > 8) { store.mark(b.id); st.textContent = 'Αποθηκεύτηκε σε αυτή τη συσκευή'; st.className = 'status ok'; } }, 500);
      });
      return h('div', { class: 'reflect' }, h('label', { for: key, html: b.prompt }), ta, st);
    }
    case 'widget': {
      const make = widgets[b.name];
      if (!make) return h('p', { class: 'status' }, `Λείπει το στοιχείο «${b.name}».`);
      const el = make(b.props || {}, { id: b.id || `${sectionId}-${b.name}` });
      if (b.wide !== false) el.classList.add('wide');
      return el;
    }
    case 'quiz': {
      const el = widgets.quiz(b, { id: b.id });
      el.classList.add('wide');
      return el;
    }
    case 'wcrecap': {
      const words = store.get('wc-' + b.ref, []);
      return h('div', { class: 'callout note wide' }, h('span', { class: 'tag' }, 'Οι λέξεις σου στην αρχή'),
        h('p', { html: words.length ? `Στην αρχή της ενότητας έγραψες: <b>${words.join('</b>, <b>')}</b>. Θα τις διάλεγες ίδιες τώρα;` : 'Στην αρχή της ενότητας δεν είχες γράψει λέξεις. Μπορείς να γυρίσεις στην Εισαγωγή και να δοκιμάσεις τώρα.' }));
    }
    default: return h('p', { class: 'status' }, `Άγνωστος τύπος περιεχομένου: ${b.t}`);
  }
}
