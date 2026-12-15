// Δακτύλιος επιταχυντή (τύπου LHC): τρεις μηχανισμοί παραγωγής ακτινοβολίας + μίνι «θωράκιση».
import { h } from '../core/dom.js';
import { canvasLoop } from '../core/anim.js';
import { frame } from './frame.js';

const SPOTS = [
  { id: 'gas', name: 'Αλληλεπιδράσεις δέσμης-αερίου', ang: -0.35, col: '#62d6e8',
    txt: 'Ο σωλήνας δέσμης έχει υπερυψηλό κενό, αλλά δεν είναι ποτέ τέλεια άδειος: μένουν μερικά εκατομμύρια μόρια αερίου ανά cm³. Όταν σωματίδιο της δέσμης συγκρούεται με ένα από αυτά, προκαλείται πυρηνική αντίδραση και καταιγισμός (νετρόνια, πρωτόνια, πιόνια, φωτόνια, ηλεκτρόνια). Είναι από τις βασικές πηγές ακτινοβολίας σε μεγάλα τμήματα των σηράγγων. Ακόμη και άριστο κενό δίνει σημαντική ακτινοβολία με δέσμες πολλών GeV ή TeV και μεγάλο ρεύμα.' },
  { id: 'coll', name: 'Αλληλεπιδράσεις δέσμης-μηχανής (collimators)', ang: 2.2, col: '#ffb04a',
    txt: 'Μερικά σωματίδια ξεφεύγουν από τον πυρήνα της δέσμης και σχηματίζουν το halo της δέσμης. Για να ελεγχθούν, οι επιταχυντές χρησιμοποιούν collimators που τα συλλαμβάνουν. Αυτά τα στοιχεία γίνονται θερμά σημεία ακτινοβολίας, επειδή τα σωματίδια που συλλαμβάνουν δημιουργούν μεγάλους καταιγισμούς. Είναι «θυσιαζόμενα» εξαρτήματα: απορροφούν την καταπόνηση ώστε να επιβιώσουν ακριβά στοιχεία, όπως οι υπεραγώγιμοι μαγνήτες.' },
  { id: 'det', name: 'Θραύσματα συγκρούσεων (collision debris)', ang: 0.55, col: '#ff7a96',
    txt: 'Στους συγκρουστήρες οι δέσμες συγκρούονται σκόπιμα, με ενέργειες πολλών TeV στον LHC. Κάθε σύγκρουση παράγει δεκάδες έως εκατοντάδες νέα σωματίδια. Τα περισσότερα απορροφώνται στους ανιχνευτές (π.χ. ATLAS) και γίνονται φυσικά δεδομένα, αλλά μερικά διαφεύγουν και προσθέτουν ακτινοβολία στο περιβάλλον της μηχανής. Η ποσότητα κλιμακώνεται με τη φωτεινότητα (luminosity): περισσότερες συγκρούσεις ανά δευτερόλεπτο σημαίνουν περισσότερη ακτινοβολία στα γειτονικά τόξα και σπήλαια.' },
];

export default function create() {
  const canvas = h('canvas', { style: { height: '360px' }, role: 'img', 'aria-label': 'Σχηματικός δακτύλιος επιταχυντή με τρία σημεία παραγωγής ακτινοβολίας' });
  const readout = h('div', { class: 'qcard readout', 'aria-live': 'polite', style: { minHeight: '150px' } }, 'Πάτα ένα από τα τρία σημεία πάνω στον δακτύλιο ή στα κουμπιά κάτω από το σχήμα.');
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
  return frame({ title: 'Πού γεννιέται η ακτινοβολία σε έναν επιταχυντή;', key: 'Εξερεύνηση',
    caption: 'Σχηματική εικόνα, όχι σχέδιο κάποιου πραγματικού επιταχυντή. Και οι τρεις μηχανισμοί παράγουν καταιγισμούς παρόμοιους με εκείνους που δημιουργούν οι κοσμικές ακτίνες στην ατμόσφαιρα.' },
    canvas, h('div', { class: 'chips' }, btns), readout);
}
