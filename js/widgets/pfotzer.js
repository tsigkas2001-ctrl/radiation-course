// Ποιοτική καμπύλη έντασης ακτινοβολίας συναρτήσει υψομέτρου (μέγιστο Pfotzer) και επίδραση γεωγραφικού πλάτους.
import { h, s, fmt } from '../core/dom.js';
import { frame, slider } from './frame.js';

const PEAK = 17.5; // km, μέσα στο εύρος 15–20 km του μαθήματος
const ZMAX = 40;
// Ποιοτική μορφή: αργή πτώση προς τα πάνω (λίγος αέρας για δευτερογενή), ταχεία προς τα κάτω (απορρόφηση).
const rel = (z) => (z >= PEAK ? Math.exp(-(z - PEAK) / 18) : Math.exp(-(PEAK - z) / 3.3));
const latFactor = (lat) => 0.3 + 0.7 * Math.min(1, Math.abs(lat) / 60); // μόνο ποιοτική κλιμάκωση

export default function create() {
  const W = 640, H = 340, L = 56, R = 20, T = 18, B = 40;
  const X = (v) => L + v * (W - L - R), Y = (z) => H - B - (z / ZMAX) * (H - T - B);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Σχετική ένταση ακτινοβολίας ως προς το υψόμετρο', style: 'width:100%;height:auto;display:block;background:#070b10;border:1px solid var(--line);border-radius:12px' });
  // Άξονες και πλέγμα
  [0, 10, 20, 30, 40].forEach((z) => {
    svg.append(s('line', { x1: L, x2: W - R, y1: Y(z), y2: Y(z), stroke: '#1b2837', 'stroke-width': 1 }),
      s('text', { x: L - 8, y: Y(z) + 4, 'text-anchor': 'end', fill: '#66788d', 'font-size': 11, 'font-family': 'IBM Plex Mono' }, String(z)));
  });
  svg.append(s('text', { x: 14, y: H / 2, fill: '#66788d', 'font-size': 11, 'font-family': 'IBM Plex Mono', transform: `rotate(-90 14 ${H / 2})`, 'text-anchor': 'middle' }, 'Υψόμετρο (km)'),
    s('text', { x: (L + W - R) / 2, y: H - 8, fill: '#66788d', 'font-size': 11, 'font-family': 'IBM Plex Mono', 'text-anchor': 'middle' }, 'Σχετική ένταση δευτερογενούς ακτινοβολίας (ποιοτικά)'));
  // Ζώνες
  svg.append(s('rect', { x: L, y: Y(20), width: W - L - R, height: Y(15) - Y(20), fill: '#ffb04a', opacity: 0.1 }),
    s('rect', { x: L, y: Y(12), width: W - L - R, height: Y(9) - Y(12), fill: '#62d6e8', opacity: 0.12 }),
    s('text', { x: W - R - 6, y: Y(17.5) + 4, 'text-anchor': 'end', fill: '#ffb04a', 'font-size': 11, 'font-family': 'IBM Plex Mono' }, 'μέγιστο Pfotzer'),
    s('text', { x: W - R - 6, y: Y(10.5) + 4, 'text-anchor': 'end', fill: '#62d6e8', 'font-size': 11, 'font-family': 'IBM Plex Mono' }, 'πτήσεις'));
  const area = s('path', { fill: 'rgba(255,176,74,0.16)', stroke: 'none' });
  const line = s('path', { fill: 'none', stroke: '#ffb04a', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  const marker = s('g');
  const dot = s('circle', { r: 6, fill: '#fff', stroke: '#ffb04a', 'stroke-width': 3 });
  const lab = s('text', { fill: '#fff', 'font-size': 12, 'font-family': 'IBM Plex Mono' });
  marker.append(dot, lab);
  svg.append(area, line, marker);

  const sAlt = slider({ label: 'Υψόμετρο', min: 0, max: ZMAX, step: 0.5, value: 11, format: (v) => `${fmt(v, 3)} km`, onInput: update });
  const sLat = slider({ label: 'Γεωγραφικό πλάτος', min: 0, max: 80, step: 1, value: 50, format: (v) => (v < 20 ? `${v}° (ισημερινή ζώνη)` : v < 55 ? `${v}° (μεσαία πλάτη)` : `${v}° (υψηλά πλάτη)`), onInput: update });
  const out = h('div', { class: 'readout', 'aria-live': 'polite' });

  function update() {
    const f = latFactor(sLat.value);
    let d = '';
    for (let z = 0; z <= ZMAX; z += 0.5) d += `${z === 0 ? 'M' : 'L'}${X(rel(z) * f).toFixed(1)},${Y(z).toFixed(1)} `;
    line.setAttribute('d', d);
    area.setAttribute('d', d + `L${X(0)},${Y(ZMAX)} L${X(0)},${Y(0)} Z`);
    const z = sAlt.value, v = rel(z) * f;
    dot.setAttribute('cx', X(v)); dot.setAttribute('cy', Y(z));
    lab.setAttribute('x', X(v) + 12); lab.setAttribute('y', Y(z) + 4);
    lab.textContent = 'εδώ';
    const seaRef = rel(0) * f, ratio = v / seaRef;
    const where = z < 1 ? 'στο επίπεδο της θάλασσας' : z < 9 ? 'κάτω από το ύψος πτήσης' : z <= 12 ? 'σε ύψος πτήσης (9–12 km)' : z < 15 ? 'λίγο κάτω από το μέγιστο Pfotzer' : z <= 20 ? 'στο μέγιστο Pfotzer (15–20 km)' : 'πάνω από το μέγιστο Pfotzer';
    const lvl = ratio < 1.5 ? 'περίπου ίδια' : ratio < 10 ? 'μερικές φορές υψηλότερη' : ratio < 100 ? 'δεκάδες φορές υψηλότερη' : 'πολύ υψηλότερη';
    out.innerHTML = `<span class="big">${where}</span>
      <span>Σε σχέση με το επίπεδο της θάλασσας στο ίδιο πλάτος η ένταση είναι <b class="hl">${lvl}</b> (ποιοτική ανάγνωση του σχήματος).</span>
      <span style="color:var(--mute);font-size:14px">Το ύψος καθορίζει τη θέση του μεγίστου της ακτινοβολίας, ενώ το γεωγραφικό πλάτος καθορίζει πόση ακτινοβολία εισέρχεται από το διάστημα: κοντά στον ισημερινό το γεωμαγνητικό πεδίο εκτρέπει περισσότερα φορτισμένα σωματίδια, ενώ κοντά στους πόλους η προστασία είναι ασθενέστερη.</span>`;
  }
  update();
  return frame({ title: 'Υψόμετρο και γεωγραφικό πλάτος', key: 'Διαδραστικό',
    caption: 'Ποιοτικό σχήμα: η μορφή της καμπύλης αποδίδει τον μηχανισμό (μέγιστο στα 15–20 km, μείωση προς το έδαφος), αλλά οι τιμές δεν είναι μετρήσεις. Η εξάρτηση από το γεωγραφικό πλάτος είναι ενδεικτική.' },
    svg, h('div', { class: 'grid2' }, sAlt.el, sLat.el), out);
}
