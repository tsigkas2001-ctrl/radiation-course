// Δακτύλιος επιταχυντή (τύπου LHC): τρεις μηχανισμοί παραγωγής ακτινοβολίας + μίνι «θωράκιση».
import { h } from '../core/dom.js';
import { canvasLoop } from '../core/anim.js';
import { frame } from './frame.js';

const SPOTS = [
  { id: 'gas', name: 'Αλληλεπιδράσεις δέσμης-αερίου', ang: -0.35, col: '#62d6e8',
    txt: 'Παρά το υπερυψηλό κενό, ο σωλήνας της δέσμης περιέχει ακόμη μερικά εκατομμύρια μόρια αερίου ανά cm³. Η σύγκρουση ενός σωματιδίου της δέσμης με κάποιο από αυτά προκαλεί πυρηνική αντίδραση και καταιγισμό (νετρόνια, πρωτόνια, πιόνια, φωτόνια, ηλεκτρόνια). Ο μηχανισμός αυτός είναι από τις κύριες πηγές ακτινοβολίας σε μεγάλο μέρος των σηράγγων· με δέσμες πολλών GeV ή TeV και υψηλό ρεύμα, η ακτινοβολία είναι σημαντική ακόμη και με άριστο κενό [1].' },
  { id: 'coll', name: 'Αλληλεπιδράσεις δέσμης-μηχανής (κατευθυντήρες)', ang: 2.2, col: '#ffb04a',
    txt: 'Ορισμένα σωματίδια απομακρύνονται από τον πυρήνα της δέσμης και σχηματίζουν γύρω της την άλω <span class="en">beam halo</span>. Για τον έλεγχό τους χρησιμοποιούνται κατευθυντήρες <span class="en">collimators</span>, που τα απορροφούν. Επειδή τα απορροφούμενα σωματίδια προκαλούν εκτεταμένους καταιγισμούς, οι κατευθυντήρες γίνονται σημεία έντονης ακτινοβολίας. Λειτουργούν ως αναλώσιμα στοιχεία που προστατεύουν ακριβότερα τμήματα, όπως οι υπεραγώγιμοι μαγνήτες [1].' },
  { id: 'det', name: 'Προϊόντα συγκρούσεων (collision debris)', ang: 0.55, col: '#ff7a96',
    txt: 'Στους συγκρουστήρες οι δέσμες συγκρούονται σκόπιμα, στον LHC με ενέργειες πολλών TeV. Κάθε σύγκρουση παράγει από δεκάδες έως εκατοντάδες νέα σωματίδια. Τα περισσότερα απορροφώνται στους ανιχνευτές (π.χ. ATLAS) και αποτελούν τα πειραματικά δεδομένα, ορισμένα όμως διαφεύγουν και επιβαρύνουν το περιβάλλον της μηχανής. Η ποσότητα αυξάνεται με τη φωτεινότητα <span class="en">luminosity</span>: περισσότερες συγκρούσεις ανά δευτερόλεπτο σημαίνουν περισσότερη ακτινοβολία στα γειτονικά τόξα και σπήλαια [1].' },
];

export default function create() {
  const canvas = h('canvas', { style: { height: '360px' }, role: 'img', 'aria-label': 'Σχηματικός δακτύλιος επιταχυντή με τρία σημεία παραγωγής ακτινοβολίας' });
  const readout = h('div', { class: 'qcard readout', 'aria-live': 'polite', style: { minHeight: '150px' } }, 'Επιλέξτε ένα από τα τρία σημεία του δακτυλίου ή ένα από τα κουμπιά κάτω από το σχήμα.');
  let sel = -1;
  const pick = (i) => { sel = i; const s = SPOTS[i]; readout.innerHTML = `<span class="big">${s.name}</span>${s.txt}`; btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); };
  const geom = (w, H) => ({ cx: w / 2, cy: H / 2 + 6, rx: Math.min(w * 0.36, 300), ry: Math.min(H * 0.34, 120) });
  const pos = (g, a) => [g.cx + g.rx * Math.cos(a), g.cy + g.ry * Math.sin(a)];

  const loop = canvasLoop(canvas, ({ ctx: c, w, h: H, t }) => {
    const g = geom(w, H);
    // Σήραγγα
    c.lineWidth = 26; c.strokeStyle = '#121b26'; c.beginPath(); c.ellipse(g.cx, g.cy, g.rx, g.ry, 0, 0, 7); c.stroke();
    c.lineWidth = 2; c.strokeStyle = '#2d4057'; c.beginPath(); c.ellipse(g.cx, g.cy, g.rx, g.ry, 0, 0, 7); c.stroke();
    // Δέσμη (κινούμενες κουκίδες) + halo
    for (let k = 0; k < 14; k++) {
      const a = t * 1.1 + (k / 14) * Math.PI * 2;
      const [x, y] = pos(g, a);
      c.fillStyle = '#e9eff7'; c.globalAlpha = 0.9; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill();
      const [x2, y2] = pos(g, -a + 0.7);
      c.fillStyle = '#9aaabd'; c.globalAlpha = 0.65; c.beginPath(); c.arc(x2, y2, 2, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    // Σημεία
    SPOTS.forEach((s, i) => {
      const [x, y] = pos(g, s.ang);
      const on = i === sel;
      const pulse = 6 + 3 * Math.sin(t * 3 + i);
      c.fillStyle = s.col + (on ? 'ff' : '99'); c.shadowColor = s.col; c.shadowBlur = on ? 22 : 10;
      c.beginPath(); c.arc(x, y, on ? 11 : 8, 0, 7); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = s.col; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, (on ? 11 : 8) + pulse, 0, 7); c.globalAlpha = 0.4; c.stroke(); c.globalAlpha = 1;
      // ακτίνες καταιγισμού
      for (let k = 0; k < 7; k++) {
        const a = s.ang * 3 + k * 0.9 + t * 0.2;
        const len = 16 + 12 * ((k * 7 + Math.floor(t * 2)) % 3);
        c.strokeStyle = s.col; c.globalAlpha = 0.45; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.lineTo(x + Math.cos(a) * (14 + len), y + Math.sin(a) * (14 + len)); c.stroke(); c.globalAlpha = 1;
      }
      c.fillStyle = '#e9eff7'; c.font = '500 11px "IBM Plex Mono"'; c.textAlign = 'center';
      const lx = x + (x > g.cx ? 0 : 0), ly = y + (y > g.cy ? 36 : -30);
      c.fillText(['beam-gas', 'collimator', 'ATLAS'][i], lx, ly);
    });
    c.fillStyle = '#66788d'; c.font = '500 10.5px "IBM Plex Mono"'; c.textAlign = 'center';
    c.fillText('δέσμες σε αντίθετες κατευθύνσεις · σχηματική άποψη', g.cx, g.cy + 4);
  });
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect(); const { w, h: H } = loop.size(); const g = geom(w, H);
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    SPOTS.forEach((s, i) => { const [x, y] = pos(g, s.ang); if (Math.hypot(mx - x, my - y) < 26) pick(i); });
  });
  const btns = SPOTS.map((s, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', style: { '--sw': s.col }, onclick: () => pick(i) }, h('span', { class: 'sw' }), s.name));
  return frame({ title: 'Πηγές ακτινοβολίας σε έναν επιταχυντή', key: 'Εξερεύνηση',
    caption: 'Σχηματική απεικόνιση, όχι σχέδιο συγκεκριμένου επιταχυντή. Και οι τρεις μηχανισμοί παράγουν καταιγισμούς παρόμοιους με εκείνους των κοσμικών ακτίνων στην ατμόσφαιρα.' },
    canvas, h('div', { class: 'chips' }, btns), readout);
}
