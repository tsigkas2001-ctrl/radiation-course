// Εκτεταμένος ατμοσφαιρικός καταιγισμός (EAS): ποιοτική προσομοίωση με τρεις συνιστώσες.
// Σχηματική εικόνα: δεν αναπαράγει ποσοτικά τη φυσική του καταιγισμού.
import { h, rand } from '../core/dom.js';
import { canvasLoop } from '../core/anim.js';
import { frame } from './frame.js';

const Z0 = 40; // km (ύψος αρχής του σχήματος)
const COMP = {
  h: { name: 'Αδρονική συνιστώσα', col: '#ffb04a', txt: 'νετρόνια, πρωτόνια και πυρηνικά θραύσματα από διαδοχικές πυρηνικές αλληλεπιδράσεις' },
  e: { name: 'Ηλεκτρομαγνητική συνιστώσα', col: '#62d6e8', txt: 'ακτίνες γ, ηλεκτρόνια και ποζιτρόνια, που πολλαπλασιάζονται και στη συνέχεια εξασθενούν' },
  m: { name: 'Μιονική συνιστώσα', col: '#e9eff7', txt: 'μιόνια από τη διάσπαση πιονίων στα ανώτερα στρώματα, τόσο διεισδυτικά ώστε πολλά φτάνουν στο έδαφος' },
};

export default function create() {
  const canvas = h('canvas', { style: { height: '400px' }, role: 'img', 'aria-label': 'Προσομοίωση ατμοσφαιρικού καταιγισμού' });
  const on = { h: true, e: true, m: true };
  let segs = [], parts = [], tStart = -99, tNow = 0;
  const counts = { h: 0, e: 0, m: 0, ground: 0 };
  const readout = h('div', { class: 'readout', 'aria-live': 'polite' }, 'Επιλέξτε «Εκτόξευση πρωτογενούς» για να εμφανιστεί ο καταιγισμός δευτερογενών σωματιδίων που προκαλεί ένα κοσμικό σωματίδιο.');

  function launch() {
    readout.innerHTML = '<span class="big">Καταιγισμός σε εξέλιξη</span>Κάθε εκτόξευση δίνει διαφορετικό αποτέλεσμα. Οι συνιστώσες μπορούν να εμφανιστούν ή να αποκρυφτούν, ώστε να φανεί ο ρόλος της καθεμιάς.';
    segs = []; parts = []; counts.h = counts.e = counts.m = counts.ground = 0;
    const { w } = loop.size();
    parts.push({ x: w * 0.5 + rand(-40, 40), z: Z0, th: rand(-0.08, 0.08), E: 1, type: 'h', v: 12, primary: true, first: rand(27, 34) });
    tStart = tNow;
  }

  function step(dt, w, H) {
    const kx = (H - 50) / Z0;
    const next = [];
    for (const p of parts) {
      const dz = p.v * dt * Math.cos(p.th), dx = p.v * dt * Math.sin(p.th) * kx;
      const z0 = p.z, x0 = p.x;
      p.z -= dz; p.x += dx;
      segs.push([x0, z0, p.x, p.z, p.type, p.primary ? 1 : 0]);
      const rho = Math.exp(-p.z / 8);
      if (p.z <= 0) { counts.ground += 1; counts[p.type] += 1; continue; }
      if (p.type !== 'm') {
        // απορρόφηση: αυξάνεται με την πυκνότητα του αέρα
        if (!p.primary && Math.random() < dt * (p.type === 'e' ? 2.6 : 1.9) * rho * (p.E < 0.1 ? 3 : 1)) continue;
        // αλληλεπίδραση / πολλαπλασιασμός
        const hit = p.primary ? p.z <= p.first : Math.random() < dt * (0.35 + 3.2 * rho) * (p.E > 0.02 ? 1 : 0.2);
        if (hit && p.E > 0.012 && parts.length + next.length < 420) {
          if (p.primary) p.primary = false;
          const kids = 2 + (Math.random() < 0.5 ? 1 : 0);
          for (let k = 0; k < kids; k++) {
            const r = Math.random();
            const type = p.type === 'e' ? 'e' : (r < 0.5 ? 'h' : r < 0.9 ? 'e' : 'm');
            next.push({ x: p.x, z: p.z, th: p.th + rand(-0.5, 0.5), E: p.E * (type === 'm' ? 0.12 : 0.34), type, v: 12 });
          }
          if (p.type === 'h') { p.E *= 0.35; p.th += rand(-0.3, 0.3); }
          else continue; // τα φωτόνια/e± «μετατρέπονται»
        }
        if (p.E < 0.008) continue;
      }
      if (p.type === 'm') p.th += rand(-0.01, 0.01);
      next.push(p);
    }
    parts = next;
  }

  const loop = canvasLoop(canvas, ({ ctx: c, w, h: H, t, dt }) => {
    tNow = t;
    const top = 8, bot = H - 42, span = bot - top;
    const Y = (z) => bot - (z / Z0) * span;
    // Ατμόσφαιρα (πυκνότητα)
    const g = c.createLinearGradient(0, top, 0, bot);
    g.addColorStop(0, '#05080d'); g.addColorStop(0.55, '#0b1522'); g.addColorStop(1, '#1b2e44');
    c.fillStyle = g; c.fillRect(0, top, w, span);
    c.fillStyle = '#12301f'; c.fillRect(0, bot, w, H - bot);
    // Ζώνες αναφοράς
    c.fillStyle = 'rgba(255,176,74,0.10)'; c.fillRect(0, Y(20), w, Y(15) - Y(20));
    c.fillStyle = 'rgba(98,214,232,0.10)'; c.fillRect(0, Y(12), w, Y(9) - Y(12));
    c.font = '500 10.5px "IBM Plex Mono"'; c.textAlign = 'left';
    c.fillStyle = '#ffb04a'; c.fillText('μέγιστο Pfotzer 15–20 km', 8, Y(17.5) + 3);
    c.fillStyle = '#62d6e8'; c.fillText('πτήσεις 9–12 km', 8, Y(10.5) + 3);
    c.fillStyle = '#66788d';
    [0, 10, 20, 30, 40].forEach((z) => { c.fillText(`${z} km`, w - 46, Y(z) - 3); c.fillRect(w - 52, Y(z), 8, 1); });
    c.fillStyle = '#9aaabd'; c.fillText('έδαφος', 8, H - 14);

    if (tNow - tStart < 14 || parts.length) {
      const dts = Math.min(dt, 0.033);
      if (parts.length) step(dts, w, H);
    }
    // Ίχνη
    c.lineCap = 'round';
    for (const s of segs) {
      if (!on[s[4]]) continue;
      c.strokeStyle = COMP[s[4]].col; c.globalAlpha = s[5] ? 1 : 0.55; c.lineWidth = s[5] ? 2.2 : s[4] === 'm' ? 1.2 : 1;
      c.beginPath(); c.moveTo(s[0], Y(s[1])); c.lineTo(s[2], Y(s[3])); c.stroke();
    }
    c.globalAlpha = 1;
    // Πρωτεύον
    for (const p of parts) if (p.primary) { c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 12; c.beginPath(); c.arc(p.x, Y(p.z), 4, 0, 7); c.fill(); c.shadowBlur = 0; }
    c.fillStyle = '#9aaabd'; c.textAlign = 'center';
    if (!segs.length) c.fillText('Πρωτογενές κοσμικό σωματίδιο (π.χ. πρωτόνιο GCR) ↓', w / 2, 24);
    if (counts.ground) { c.fillStyle = '#e9eff7'; c.textAlign = 'right'; c.fillText(`στο έδαφος: ${counts.m} μιόνια · ${counts.h + counts.e} άλλα`, w - 60, H - 14); }
  });

  const launchBtn = h('button', { class: 'btn', type: 'button', onclick: launch }, 'Εκτόξευση πρωτογενούς');
  const tg = Object.entries(COMP).map(([k, v]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true', style: { '--sw': v.col },
    onclick: (e) => { on[k] = !on[k]; e.currentTarget.setAttribute('aria-pressed', String(on[k])); readout.innerHTML = `<span class="big">${v.name}</span>${v.txt}.`; } }, h('span', { class: 'sw' }), v.name));
  return frame({ title: 'Ο ατμοσφαιρικός καταιγισμός', key: 'Προσομοίωση',
    caption: 'Σχηματική, ποιοτική προσομοίωση. Κάθε εκτόξευση δίνει διαφορετικό αποτέλεσμα. Οι τρεις συνιστώσες ενεργοποιούνται ή κρύβονται ξεχωριστά. Οι κίτρινες και οι μπλε ζώνες δείχνουν περιοχές αναφοράς από το [1] και όχι αποτέλεσμα της προσομοίωσης.' },
    canvas, h('div', { class: 'row' }, launchBtn, tg), readout);
}
