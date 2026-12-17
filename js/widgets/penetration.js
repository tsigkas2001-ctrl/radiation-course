// Διείσδυση σε υλικά: τα φορτισμένα σωματίδια έχουν σχεδόν καθορισμένη εμβέλεια,
// ενώ νετρόνια και φωτόνια εξασθενούν πιθανοτικά (δεν έχουν σταθερή εμβέλεια).
import { h, rand } from '../core/dom.js';
import { canvasLoop } from '../core/anim.js';
import { frame } from './frame.js';

const SLABS = [
  { x0: 0.2, x1: 0.215, name: 'φύλλο χαρτιού', col: '#d8c9a3' },
  { x0: 0.4, x1: 0.46, name: 'λεπτό μέταλλο', col: '#8fa4bb' },
  { x0: 0.6, x1: 0.8, name: 'παχύ υλικό θωράκισης', col: '#5d7088' },
];

const TYPES = {
  a: { name: 'Σωματίδιο α', col: '#ffb04a', wd: 3, kind: 'charged', range: () => 0.205 + rand(-0.004, 0.004),
    txt: 'Λόγω της μεγάλης μάζας και του φορτίου του αλληλεπιδρά έντονα με την ύλη, χάνει γρήγορα την ενέργειά του και σταματά σε πολύ μικρή απόσταση. Στα στερεά η εμβέλειά του είναι της τάξης μερικών δεκάδων μm.' },
  b: { name: 'Σωματίδιο β', col: '#62d6e8', wd: 1.4, kind: 'charged', range: () => 0.40 + rand(0.01, 0.055),
    txt: 'Ηλεκτρόνιο ή ποζιτρόνιο, πολύ ελαφρύτερο από το σωματίδιο α, οπότε διεισδύει βαθύτερα. Στα πλαστικά η εμβέλειά του είναι της τάξης των mm.' },
  p: { name: 'Πρωτόνιο', col: '#ff7a96', wd: 2, kind: 'charged', range: () => 0.62 + rand(0, 0.16),
    txt: 'Η εμβέλειά του εξαρτάται από την ενέργεια και κυμαίνεται από mm έως cm. Εκτός από ιονισμό, προκαλεί και πυρηνικές αντιδράσεις.' },
  n: { name: 'Νετρόνιο', col: '#e9eff7', wd: 1.2, kind: 'neutral', mean: 0.42,
    txt: 'Ως ουδέτερο σωματίδιο δεν αλληλεπιδρά με τα ηλεκτρόνια του υλικού και διανύει μεγάλη απόσταση μέχρι να συγκρουστεί με κάποιον πυρήνα. Δεν έχει καθορισμένη εμβέλεια· η εξασθένησή του περιγράφεται πιθανοτικά.' },
  g: { name: 'Ακτίνες Χ / γ', col: '#a56bff', wd: 1.2, kind: 'neutral', mean: 0.55,
    txt: 'Φωτόνια υψηλής ενέργειας με μεγάλη διεισδυτικότητα. Όπως τα νετρόνια, δεν έχουν καθορισμένη εμβέλεια και η εξασθένησή τους περιγράφεται πιθανοτικά.' },
};

export default function create() {
  const canvas = h('canvas', { style: { height: '270px' }, role: 'img', 'aria-label': 'Διείσδυση σωματιδίων σε υλικά' });
  const readout = h('div', { class: 'readout', 'aria-live': 'polite' }, 'Επιλέξτε ένα είδος ακτινοβολίας για να εμφανιστεί το βάθος διείσδυσής του.');
  let parts = [], tNow = 0, tStart = 0, current = null;

  function shoot(key) {
    const T = TYPES[key];
    current = key;
    tStart = tNow;
    parts = Array.from({ length: 9 }, (_, i) => {
      let stop;
      if (T.kind === 'charged') stop = T.range();
      else {
        const depth = -Math.log(1 - Math.random()) * T.mean; // εκθετική κατανομή
        stop = depth > 0.95 ? null : 0.12 + depth * 0.85;
      }
      return { y: (i + 0.5) / 9, stop, delay: i * 0.04 };
    });
    const passed = null;
    readout.innerHTML = `<span class="big">${T.name}</span>${T.txt}`;
  }

  const loop = canvasLoop(canvas, ({ ctx: c, w, h: H, t }) => {
    tNow = t;
    const top = 26, bot = H - 20, span = bot - top;
    // Υλικά
    SLABS.forEach((s) => {
      c.fillStyle = s.col + '55'; c.fillRect(s.x0 * w, top - 8, (s.x1 - s.x0) * w, span + 16);
      c.strokeStyle = s.col; c.lineWidth = 1; c.strokeRect(s.x0 * w, top - 8, (s.x1 - s.x0) * w, span + 16);
      c.fillStyle = '#9aaabd'; c.font = '500 10.5px "IBM Plex Mono"'; c.textAlign = 'center';
      const mid = ((s.x0 + s.x1) / 2) * w;
      c.fillText(s.name, Math.min(w - 50, Math.max(50, mid)), H - 4);
    });
    // Πηγή
    c.fillStyle = '#ffb04a'; c.beginPath(); c.arc(18, H / 2, 9, 0, 7); c.fill();
    c.fillStyle = '#9aaabd'; c.textAlign = 'left'; c.fillText('πηγή', 6, 14);

    if (!current) return;
    const T = TYPES[current];
    const el = t - tStart;
    c.lineCap = 'round';
    parts.forEach((p) => {
      const y = top + p.y * span;
      const k = Math.max(0, el - p.delay);
      const reach = Math.min(k * 0.55, p.stop ?? 1.05);
      const x0 = 24, x1 = Math.max(x0, reach * w);
      c.strokeStyle = T.col; c.lineWidth = T.wd; c.globalAlpha = T.kind === 'neutral' ? 0.55 : 0.95;
      if (T.kind === 'neutral') c.setLineDash([6, 5]); else c.setLineDash([]);
      c.shadowColor = T.col; c.shadowBlur = 6;
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      c.setLineDash([]); c.shadowBlur = 0; c.globalAlpha = 1;
      if (p.stop !== null && reach >= p.stop) {
        c.fillStyle = T.col; c.beginPath(); c.arc(x1, y, T.kind === 'neutral' ? 4.5 : 3, 0, 7); c.fill();
        if (T.kind === 'neutral') { c.strokeStyle = T.col; c.lineWidth = 1; c.beginPath(); c.arc(x1, y, 9, 0, 7); c.stroke(); }
      }
    });
  });

  const btns = Object.entries(TYPES).map(([k, T]) => h('button', { class: 'chip', type: 'button', style: { '--sw': T.col }, onclick: () => shoot(k) }, h('span', { class: 'sw' }), T.name));
  return frame({ title: 'Βάθος διείσδυσης', key: 'Προσομοίωση',
    caption: 'Σχηματική εικόνα, όχι υπό κλίμακα. Τα φορτισμένα σωματίδια σταματούν σε μια σχεδόν καθορισμένη απόσταση. Στα νετρόνια και στα φωτόνια, ο κύκλος δείχνει την τυχαία θέση όπου έγινε αλληλεπίδραση. Σε κάθε εκτόξευση οι θέσεις αλλάζουν και μερικά περνούν από όλα τα υλικά. Τα βαρέα ιόντα δεν απεικονίζονται: αφήνουν πολύ πυκνά ίχνη εναπόθεσης ενέργειας.' },
    h('div', { class: 'chips' }, btns), canvas, readout);
}
