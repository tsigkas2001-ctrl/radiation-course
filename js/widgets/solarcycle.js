// Ηλιακός κύκλος (~11 έτη): ποιοτική σχέση ηλιακής δραστηριότητας, SEP και γαλαξιακών κοσμικών ακτίνων (GCR).
import { h, s } from '../core/dom.js';
import { frame, slider, chips } from './frame.js';

const W = 640, H = 300, L = 44, R = 16, T = 20, B = 38, YEARS = 11;
const X = (y) => L + (y / YEARS) * (W - L - R), Y = (v) => H - B - v * (H - T - B);
// Ποιοτικά σχήματα (κανονικοποιημένα 0–1), χωρίς πραγματικά δεδομένα.
const act = (y) => 0.5 - 0.5 * Math.cos((2 * Math.PI * y) / YEARS);
const sep = (y) => act(y) ** 2.2;
const gcr = (y) => 1 - 0.6 * act(y);

const lvl = (v) => (v < 0.34 ? 'χαμηλή' : v < 0.67 ? 'μέτρια' : 'υψηλή');

export default function create() {
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Ποιοτικές καμπύλες ηλιακού κύκλου', style: 'width:100%;height:auto;display:block;background:#070b10;border:1px solid var(--line);border-radius:12px' });
  for (let y = 0; y <= YEARS; y += 1) {
    svg.append(s('line', { x1: X(y), x2: X(y), y1: T, y2: H - B, stroke: '#142030' }));
    svg.append(s('text', { x: X(y), y: H - B + 16, 'text-anchor': 'middle', fill: '#66788d', 'font-size': 11, 'font-family': 'IBM Plex Mono' }, String(y)));
  }
  svg.append(s('text', { x: (L + W - R) / 2, y: H - 6, 'text-anchor': 'middle', fill: '#66788d', 'font-size': 11, 'font-family': 'IBM Plex Mono' }, 'Έτη μέσα στον κύκλο (σχηματικά)'));
  const curve = (f, col, dash) => {
    let d = ''; for (let y = 0; y <= YEARS; y += 0.1) d += `${y === 0 ? 'M' : 'L'}${X(y).toFixed(1)},${Y(f(y)).toFixed(1)} `;
    return s('path', { d, fill: 'none', stroke: col, 'stroke-width': 2.4, 'stroke-dasharray': dash || 'none' });
  };
  svg.append(curve(act, '#ffb04a'), curve(sep, '#ff7a96', '6 5'), curve(gcr, '#62d6e8'));
  const cur = s('line', { y1: T, y2: H - B, stroke: '#fff', 'stroke-width': 1.5 });
  const dots = [s('circle', { r: 5, fill: '#ffb04a' }), s('circle', { r: 5, fill: '#ff7a96' }), s('circle', { r: 5, fill: '#62d6e8' })];
  svg.append(cur, ...dots);
  const out = h('div', { class: 'readout', 'aria-live': 'polite' });
  const sl = slider({ label: 'Έτος του κύκλου', min: 0, max: YEARS, step: 0.05, value: 5.5, format: (v) => `${v.toFixed(1)} / ${YEARS}`, onInput: update });
  function update() {
    const y = sl.value;
    cur.setAttribute('x1', X(y)); cur.setAttribute('x2', X(y));
    [act, sep, gcr].forEach((f, i) => { dots[i].setAttribute('cx', X(y)); dots[i].setAttribute('cy', Y(f(y))); });
    const a = act(y);
    const phase = a > 0.8 ? 'Ηλιακό μέγιστο' : a < 0.2 ? 'Ηλιακό ελάχιστο' : y < YEARS / 2 ? 'Ανοδική φάση' : 'Φθίνουσα φάση';
    out.innerHTML = `<span class="big">${phase}</span>
      <span>Ηλιακή δραστηριότητα: <b class="hl">${lvl(a)}</b> · Πιθανότητα μεγάλων γεγονότων SEP: <b class="hl" style="color:var(--bad)">${lvl(sep(y))}</b> · Ροή GCR κοντά στη Γη: <b class="hl" style="color:var(--em)">${lvl(gcr(y))}</b></span>
      <span style="color:var(--mute);font-size:14px">Κατά τα ενεργά έτη του κύκλου τα γεγονότα SEP είναι πολύ συχνότερα από ό,τι κοντά στο ελάχιστο [1], με κάπως μεγαλύτερη πιθανότητα στη φθίνουσα φάση [3]. Ταυτόχρονα, το ισχυρότερο και πιο τυρβώδες ηλιοσφαιρικό μαγνητικό πεδίο εκτρέπει τις GCR, οι οποίες είναι περισσότερες κοντά στο ελάχιστο [1].</span>`;
  }
  update();
  const quick = h('div', { class: 'chips' }, [['Ελάχιστο', 0], ['Μέγιστο', 5.5]].map(([n, v]) => h('button', { class: 'chip', type: 'button', onclick: () => { sl.set(v); update(); } }, n)));
  const legend = h('div', { class: 'legend' },
    h('span', null, h('i', { style: { background: '#ffb04a' } }), 'Ηλιακή δραστηριότητα'),
    h('span', null, h('i', { style: { background: '#ff7a96' } }), 'Πιθανότητα SEP'),
    h('span', null, h('i', { style: { background: '#62d6e8' } }), 'Ροή GCR'));
  return frame({ title: 'Ο ηλιακός κύκλος των ~11 ετών', key: 'Διαδραστικό',
    caption: 'Ποιοτικό σχήμα: δείχνει τη γενική τάση (ανάλογη για τα SEP, αντίστροφη για τις GCR) και όχι μετρημένες τιμές. Ο πραγματικός κύκλος δεν είναι συμμετρικός ούτε ίδιος σε κάθε περίοδο, και ένα μεγάλο γεγονός SEP μπορεί να συμβεί σε οποιαδήποτε φάση [3].' },
    svg, legend, sl.el, quick, out);
}
