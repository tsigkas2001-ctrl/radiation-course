// Ζώνες Van Allen σε τομή του διπολικού πεδίου + επιλογή τροχιάς (LEO, MEO, GEO, HEO).
// Οι ζώνες σχεδιάζονται ως κελύφη L (r = L·cos²λ, σε ακτίνες Γης) με τα όρια υψομέτρου του μαθήματος.
import { h } from '../core/dom.js';
import { canvasLoop } from '../core/anim.js';
import { frame, chips } from './frame.js';

const RE = 6371; // km
const alt = (km) => (RE + km) / RE;
const INNER = [alt(1000), alt(12000)];   // ≈ 1,16 – 2,88 Re
const OUTER = [alt(13000), alt(60000)];  // ≈ 3,04 – 10,4 Re

const ORBITS = [
  { id: 'leo', name: 'LEO', r: alt(600), col: '#ffb04a',
    where: '300–1.000 km υψόμετρο, L < 2', src: 'Πρωτόνια της εσωτερικής ζώνης στην περιοχή της Ανωμαλίας του Νότιου Ατλαντικού (SAA), γαλαξιακές κοσμικές ακτίνες, εξασθενημένες από το γεωμαγνητικό πεδίο, και νετρόνια albedo από την ατμόσφαιρα.',
    prob: 'Η γεωμαγνητική θωράκιση είναι ισχυρή, εκτός από τις πολικές περιοχές. Οι πολικές τροχιές και οι τροχιές μεγάλης κλίσης δέχονται περισσότερες GCR και ηλιακά σωματίδια.',
    warn: 'Η χαμηλή τροχιά δεν είναι απαλλαγμένη από ακτινοβολία: η SAA, οι GCR και τα νετρόνια albedo μπορούν να προκαλέσουν TID και SEE.' },
  { id: 'meo', name: 'MEO', r: alt(20000), col: '#62d6e8',
    where: '≈ 20.000 km, L ≈ 3–4', src: 'Ο πυρήνας των ζωνών: παγιδευμένα πρωτόνια της εσωτερικής ζώνης και ηλεκτρόνια της εξωτερικής.',
    prob: 'Υψηλή σωρευτική δόση (TID), κρίσιμη για τους δορυφόρους πλοήγησης (GNSS), οι οποίοι περνούν μεγάλο μέρος της τροχιάς τους σε περιοχές υψηλής ροής.', warn: '' },
  { id: 'geo', name: 'GEO', r: alt(35786), col: '#a56bff',
    where: '35.786 km, L ≈ 6,6', src: 'Ενεργητικά ηλεκτρόνια της εξωτερικής ζώνης (εκατοντάδες keV έως λίγα MeV), περιστασιακά ηλιακά ενεργητικά σωματίδια (SEP) και παγιδευμένα πρωτόνια μόνο χαμηλής ενέργειας (λίγα MeV).',
    prob: 'Ασθενής μαγνητική θωράκιση και υψηλός κίνδυνος επιφανειακής φόρτισης. Τα πρωτόνια πολύ υψηλής ενέργειας (έως ~500 MeV) βρίσκονται πλησιέστερα στη Γη, στον πυρήνα της εσωτερικής ζώνης.', warn: '' },
  { id: 'heo', name: 'HEO', r: null, col: '#ff7a96',
    where: 'Μεταβαλλόμενες L-shells (π.χ. τροχιές τύπου Molniya)', src: 'Όλο το φάσμα: κοντά στο περίγειο, παγιδευμένα πρωτόνια της εσωτερικής ζώνης· σε ενδιάμεσα ύψη, περιοχές πλούσιες σε ηλεκτρόνια· κοντά στο απόγειο και σε μεγάλα γεωγραφικά πλάτη, ασθενέστερη θωράκιση και επομένως περισσότερες GCR και SEP.',
    prob: 'Διασχίζει και τις δύο ζώνες, οπότε συνδυάζει τους κινδύνους τους. Σε μία περιφορά διέρχεται από πολλά κελύφη L.', warn: '' },
];

export default function create() {
  const canvas = h('canvas', { style: { height: '380px' }, role: 'img', 'aria-label': 'Τομή του μαγνητικού πεδίου της Γης με τις ζώνες Van Allen' });
  const info = h('div', { class: 'qcard readout', 'aria-live': 'polite', style: { minHeight: '200px' } });
  let sel = 0, showSAA = false, showField = true;

  function describe() {
    const o = ORBITS[sel];
    info.innerHTML = `<span class="big">${o.name} <span class="en" style="font-size:.6em">${o.where}</span></span>
      <dl><dt>Κύριες πηγές</dt><dd>${o.src}</dd><dt>Συνέπεια</dt><dd>${o.prob}</dd>${o.warn ? `<dt>Προσοχή</dt><dd>${o.warn}</dd>` : ''}</dl>`;
  }
  describe();
  const tabs = chips(ORBITS.map((o) => ({ label: o.name, color: o.col })), { onSelect: (i) => { sel = i; describe(); loop.redraw(); } });
  const tSAA = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', onclick: (e) => { showSAA = !showSAA; e.currentTarget.setAttribute('aria-pressed', String(showSAA)); } }, 'Ανωμαλία Ν. Ατλαντικού (SAA)');
  const tField = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true', onclick: (e) => { showField = !showField; e.currentTarget.setAttribute('aria-pressed', String(showField)); } }, 'Γραμμές πεδίου');

  const loop = canvasLoop(canvas, ({ ctx: c, w, h: H, t }) => {
    const sc = Math.min(w / (2 * 11.4), H / (2 * 4.6));
    const cx = w / 2, cy = H / 2;
    const P = (L, lam, side) => [cx + side * L * Math.cos(lam) ** 3 * sc, cy - L * Math.cos(lam) ** 2 * Math.sin(lam) * sc];
    const shell = (L) => { const l0 = Math.acos(Math.sqrt(1 / L)); const pts = []; for (let k = -40; k <= 40; k++) pts.push(k / 40 * l0); return pts; };
    const fillBand = (L1, L2, col) => {
      for (const side of [1, -1]) {
        const a = shell(L2), b = shell(L1).reverse();
        c.beginPath();
        a.forEach((l, i) => { const [x, y] = P(L2, l, side); i ? c.lineTo(x, y) : c.moveTo(x, y); });
        b.forEach((l) => { const [x, y] = P(L1, l, side); c.lineTo(x, y); });
        c.closePath(); c.fillStyle = col; c.fill();
      }
    };
    // Ζώνες
    fillBand(INNER[0], INNER[1], 'rgba(255,176,74,0.34)');
    fillBand(OUTER[0], OUTER[1], 'rgba(98,214,232,0.20)');
    // Slot
    fillBand(INNER[1], OUTER[0], 'rgba(255,255,255,0.05)');
    // Γραμμές πεδίου
    if (showField) {
      c.lineWidth = 1; c.strokeStyle = 'rgba(154,170,189,0.28)';
      [1.5, 2, 3, 4, 5.5, 7, 9].forEach((L) => {
        for (const side of [1, -1]) { c.beginPath(); shell(L).forEach((l, i) => { const [x, y] = P(L, l, side); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
      });
    }
    // Γη
    const eg = c.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, sc);
    eg.addColorStop(0, '#4f8cc9'); eg.addColorStop(1, '#173a5e');
    c.fillStyle = eg; c.beginPath(); c.arc(cx, cy, sc, 0, 7); c.fill();
    // Άξονας ισημερινού
    c.setLineDash([3, 5]); c.strokeStyle = '#33465c'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, cy); c.lineTo(w, cy); c.stroke(); c.setLineDash([]);
    // SAA
    if (showSAA) {
      const ang = (Math.PI * 1.22);
      const sx = cx + Math.cos(ang) * sc * 1.0, sy = cy - Math.sin(ang) * sc * 1.0;
      c.fillStyle = 'rgba(255,122,150,0.85)'; c.beginPath(); c.arc(sx, sy, 7, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,122,150,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(sx, sy, 7 + 4 + 3 * Math.sin(t * 3), 0, 7); c.stroke();
      c.fillStyle = '#ff7a96'; c.font = '500 11px "IBM Plex Mono"'; c.textAlign = 'right';
      c.fillText('SAA: η εσωτερική ζώνη πλησιάζει τη Γη', sx - 14, sy + 26);
    }
    // Σωματίδια που αναπηδούν (γυρο-κίνηση + αναπήδηση)
    const bouncer = (L, col, side, ph, lamMax) => {
      const l = Math.sin(t * 0.9 + ph) * lamMax;
      const [x, y] = P(L, l, side);
      const gx = Math.cos(t * 14 + ph) * 3.2, gy = Math.sin(t * 14 + ph) * 3.2;
      c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 10; c.beginPath(); c.arc(x + gx, y + gy, 3, 0, 7); c.fill(); c.shadowBlur = 0;
    };
    bouncer(1.9, '#ffb04a', 1, 0, Math.acos(Math.sqrt(1 / 1.9)) * 0.85);
    bouncer(5.5, '#62d6e8', -1, 1.7, Math.acos(Math.sqrt(1 / 5.5)) * 0.85);
    // Τροχιές
    ORBITS.forEach((o, i) => {
      if (o.r === null) return;
      const on = i === sel;
      for (const side of [1, -1]) {
        const x = cx + side * o.r * sc;
        c.fillStyle = o.col; c.globalAlpha = on ? 1 : 0.5;
        c.beginPath(); c.arc(x, cy, on ? 6 : 4, 0, 7); c.fill();
        if (on) { c.strokeStyle = o.col; c.lineWidth = 1.5; c.beginPath(); c.arc(x, cy, 10 + 3 * Math.sin(t * 3), 0, 7); c.stroke(); }
        c.globalAlpha = 1;
      }
      c.fillStyle = on ? '#fff' : '#9aaabd'; c.font = (on ? '600 ' : '500 ') + '11px "IBM Plex Mono"'; c.textAlign = 'center';
      c.fillText(o.name, cx + o.r * sc, cy - 14);
    });
    if (sel === 3) {
      const a = (1.1 + 7) / 2, cc = (7 - 1.1) / 2, b = Math.sqrt(a * a - cc * cc);
      c.setLineDash([6, 5]); c.strokeStyle = ORBITS[3].col; c.lineWidth = 2; c.beginPath();
      c.ellipse(cx - cc * sc, cy, a * sc, b * sc, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      c.fillStyle = ORBITS[3].col; c.font = '500 11px "IBM Plex Mono"'; c.textAlign = 'center';
      c.fillText('HEO (σχηματικά)', cx - cc * sc, cy - b * sc - 8);
    }
    // Ετικέτες ζωνών
    c.textAlign = 'center'; c.font = '600 11px "IBM Plex Mono"';
    c.fillStyle = '#ffb04a'; c.fillText('ΕΣΩΤΕΡΙΚΗ · πρωτόνια', cx - 1.95 * sc, cy - 1.9 * sc - 4);
    c.fillStyle = '#62d6e8'; c.fillText('ΕΞΩΤΕΡΙΚΗ · ηλεκτρόνια', cx + 5.2 * sc, cy - 3.6 * sc);
    c.fillStyle = '#66788d'; c.font = '500 10.5px "IBM Plex Mono"';
    c.fillText('κλίμακα σε ακτίνες Γης (Re)', cx, H - 8);
  });

  return frame({ title: 'Οι ζώνες ακτινοβολίας και οι τροχιές', key: 'Εξερεύνηση',
    caption: 'Τομή του διπολικού πεδίου. Τα όρια των ζωνών (εσωτερική περίπου 1.000–12.000 km, εξωτερική περίπου 13.000–60.000 km ύψος) είναι προσεγγιστικά και μεταβάλλονται με την ηλιακή και τη γεωμαγνητική δραστηριότητα. Ανάμεσά τους βρίσκεται η περιοχή slot, με μειωμένη ροή. Τα κινούμενα σωματίδια δείχνουν τη γυροκίνηση και την αναπήδηση ανάμεσα στα σημεία ανάκλασης. Οι τροχιές (στικτές γραμμές στο επίπεδο του ισημερινού) είναι ενδεικτικές.' },
    h('p', { style: { margin: 0, fontSize: '15.5px', color: 'var(--mute)' } }, 'Επιλέξτε τροχιά για να εμφανιστούν οι κυρίαρχες πηγές και οι συνέπειές τους για τα ηλεκτρονικά.'),
    canvas, h('div', { class: 'row' }, tabs.el, tSAA, tField), info);
}
