// Διαδραστικό ηλεκτρομαγνητικό φάσμα: ενέργεια φωτονίου → περιοχή, μήκος κύματος, συχνότητα.
import { h, fmt } from '../core/dom.js';
import { frame, slider } from './frame.js';

const MIN = -8, MAX = 7; // log10(E / eV)
// Ενδεικτικά όρια σε eV. Οι περιοχές στην πράξη επικαλύπτονται.
const REGIONS = [
  { id: 'radio', name: 'Ραδιοκύματα', to: -5.92, col: '#5b6cff', ion: false, ex: 'Ραδιοφωνία, τηλεπικοινωνίες', note: 'Πολύ μικρή ενέργεια ανά φωτόνιο.' },
  { id: 'micro', name: 'Μικροκύματα', to: -2.92, col: '#4a9bff', ion: false, ex: 'Ασύρματα δίκτυα, φούρνος μικροκυμάτων', note: 'Μεταφέρουν ενέργεια κυρίως ως θερμότητα, χωρίς να διασπούν δεσμούς.' },
  { id: 'ir', name: 'Υπέρυθρη', to: 0.217, col: '#e9594b', ion: false, ex: 'Θερμική απεικόνιση, τηλεχειριστήρια', note: 'Προκαλεί διέγερση ατόμων και μορίων, όχι ιονισμό.' },
  { id: 'vis', name: 'Ορατό φως', to: 0.513, col: '#ffd24a', ion: false, ex: 'Το ηλιακό φως· το ανθρώπινο μάτι λειτουργεί ως ανιχνευτής του', note: 'Πολύ στενή περιοχή του φάσματος.' },
  { id: 'uv', name: 'Υπεριώδης', to: 2.093, col: '#a56bff', ion: null, ex: 'Ηλιακή ακτινοβολία UV', note: 'Περιοχή μετάβασης: ανάλογα με την ενέργεια και το υλικό, ο ιονισμός γίνεται δυνατός.' },
  { id: 'x', name: 'Ακτίνες Χ', to: 5.08, col: '#62d6e8', ion: true, ex: 'Ιατρική απεικόνιση, ορισμένα περιβάλλοντα ακτινοβολίας', note: 'Διαπερνούν την ύλη και ιονίζουν.' },
  { id: 'g', name: 'Ακτίνες γ', to: MAX, col: '#e9eff7', ion: true, ex: 'Ραδιενεργές διασπάσεις, κοσμικές πηγές', note: 'Τα φωτόνια με τη μεγαλύτερη ενέργεια, με πολύ μεγάλη διεισδυτικότητα.' },
];
const BOUNDS = REGIONS.map((r, i) => [i ? REGIONS[i - 1].to : MIN, r.to]);

const si = (m) => {
  const units = [['m', 1], ['mm', 1e-3], ['μm', 1e-6], ['nm', 1e-9], ['pm', 1e-12], ['fm', 1e-15]];
  for (const [u, f] of units) if (m >= f) return `${fmt(m / f, 3)} ${u}`;
  return `${fmt(m / 1e-15, 3)} fm`;
};
const hz = (f) => (f >= 1e12 ? `${fmt(f / 1e12, 3)} THz` : f >= 1e9 ? `${fmt(f / 1e9, 3)} GHz` : f >= 1e6 ? `${fmt(f / 1e6, 3)} MHz` : `${fmt(f, 3)} Hz`);
const eV = (e) => (e >= 1e6 ? `${fmt(e / 1e6, 3)} MeV` : e >= 1e3 ? `${fmt(e / 1e3, 3)} keV` : e >= 1 ? `${fmt(e, 3)} eV` : e >= 1e-3 ? `${fmt(e * 1e3, 3)} meV` : `${fmt(e * 1e6, 3)} μeV`);

export default function create() {
  const bar = h('div', { style: { display: 'flex', height: '54px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--line-2)', position: 'relative' } });
  REGIONS.forEach((r, i) => {
    const [a, b] = BOUNDS[i];
    bar.append(h('div', { style: { flex: `${b - a} 0 0`, background: `linear-gradient(180deg, ${r.col}55, ${r.col}22)`, borderRight: '1px solid #0008', display: 'grid', placeItems: 'center', font: '500 10.5px var(--font-mono)', color: '#fff', overflow: 'hidden', textOverflow: 'clip', whiteSpace: 'nowrap', minWidth: 0 } },
      (b - a) > 1.3 ? r.name : ''));
  });
  // Ενδεικτική ζώνη ιονισμού: περίπου 4–25 eV (ενεργειακά κατώφλια ιονισμού ατόμων)
  const pos = (lg) => ((lg - MIN) / (MAX - MIN)) * 100;
  const band = h('div', { style: { position: 'absolute', top: 0, bottom: 0, left: pos(Math.log10(4)) + '%', width: (pos(Math.log10(25)) - pos(Math.log10(4))) + '%', background: 'repeating-linear-gradient(135deg, #ff7a9655 0 6px, transparent 6px 12px)', borderLeft: '1px dashed var(--bad)', borderRight: '1px dashed var(--bad)' } });
  const cursor = h('div', { style: { position: 'absolute', top: '-6px', bottom: '-6px', width: '3px', background: '#fff', boxShadow: '0 0 12px #fff', transform: 'translateX(-1px)' } });
  bar.append(band, cursor);

  const readout = h('div', { class: 'readout', 'aria-live': 'polite' });
  const s = slider({ label: 'Ενέργεια φωτονίου', min: MIN, max: MAX, step: 0.01, value: 0.1,
    format: (v) => eV(10 ** v), onInput: update });

  function update() {
    const lg = s.value, E = 10 ** lg;
    cursor.style.left = pos(lg) + '%';
    const i = REGIONS.findIndex((r, k) => lg <= BOUNDS[k][1]);
    const r = REGIONS[i];
    const lam = 1.23984e-6 / E; // μήκος κύματος σε m: hc = 1239,84 eV·nm
    const f = E / 4.135667696e-15; // συχνότητα σε Hz: f = E / h
    const ionTxt = r.ion === true ? '<b class="hl" style="color:var(--bad)">Ιονίζουσα</b>' : r.ion === false ? '<b class="hl" style="color:var(--em)">Μη ιονίζουσα</b>' : '<b class="hl" style="color:var(--track)">Περιοχή μετάβασης</b>';
    readout.innerHTML = `<span class="big">${r.name} · ${ionTxt}</span>
      <span class="num">Μήκος κύματος <b>${si(lam)}</b> · Συχνότητα <b>${hz(f)}</b></span>
      <span>${r.note} <span style="color:var(--mute)">Παραδείγματα: ${r.ex}.</span></span>`;
  }
  update();
  const quick = h('div', { class: 'chips' }, [['Ραδιοκύματα', -7], ['Ορατό φως', 0.4], ['Ακτίνες Χ', 3.5], ['Ακτίνες γ', 6]].map(([n, v]) =>
    h('button', { class: 'chip', type: 'button', onclick: () => { s.set(v); update(); } }, n)));
  return frame({ title: 'Το φάσμα των φωτονίων', key: 'Διαδραστικό',
    caption: 'Κλίμακα λογαριθμική. Η γραμμωτή ζώνη δείχνει ενδεικτικά τις ενέργειες ιονισμού ατόμων (από λίγα eV έως δεκάδες eV): το ακριβές κατώφλι εξαρτάται από το υλικό. Τα όρια των περιοχών είναι προσεγγιστικά και οι περιοχές επικαλύπτονται.' },
    h('p', { style: { margin: 0, fontSize: '15.5px', color: 'var(--mute)' } }, 'Μετακινήστε τον δείκτη. Τα ραδιοκύματα διαφέρουν από τις ακτίνες γ μόνο ως προς την ενέργεια ανά φωτόνιο.'),
    bar, s.el, quick, readout);
}
