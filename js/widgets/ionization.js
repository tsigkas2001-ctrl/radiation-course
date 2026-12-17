// Ιονισμός: ένα προσπίπτον σωματίδιο/φωτόνιο συγκρούεται με άτομο.
// Αν η ενέργεια ανά αλληλεπίδραση ξεπεράσει το κατώφλι, εκτινάσσεται ηλεκτρόνιο και το άτομο γίνεται ιόν.
import { h } from '../core/dom.js';
import { canvasLoop, roundRect, reducedMotion } from '../core/anim.js';
import { frame, slider } from './frame.js';

const THRESH = 0.5; // ενδεικτικό κατώφλι (σχηματική κλίμακα)

export default function create(props, ctx) {
  const canvas = h('canvas', { style: { height: '280px' }, role: 'img', 'aria-label': 'Προσομοίωση ιονισμού ατόμου' });
  const readout = h('div', { class: 'readout', 'aria-live': 'polite' });
  let energy = 0.3;
  let phase = 'idle', t0 = 0, now = 0, ionized = false, bit = 0, fired = 0;
  const s = slider({ label: 'Ενέργεια ανά αλληλεπίδραση', min: 0, max: 1, step: 0.01, value: energy, format: (v) => (v < THRESH ? 'χαμηλή' : 'υψηλή') + ` (${Math.round(v * 100)}%)`, onInput: (v) => { energy = v; } });

  function say(html) { readout.innerHTML = html; }
  say('Ρυθμίστε την ενέργεια και επιλέξτε «Εκτόξευση».');

  function fire() {
    if (phase !== 'idle' && phase !== 'after') return;
    phase = 'fly'; t0 = now; ionized = false; fired++;
    if (reducedMotion()) { resolve(now); phase = 'after'; loop.redraw(); }
  }
  function resolve(t) {
    phase = 'hit'; t0 = t; ionized = energy >= THRESH;
    if (ionized) { bit = 1; say(`<span class="big">Ιονισμός</span>Η ενέργεια υπερβαίνει το κατώφλι: το ηλεκτρόνιο αποσπάται και το άτομο μετατρέπεται σε <b class="hl">ιόν</b>. Η μεταβολή μπορεί να διασπάσει χημικούς δεσμούς και να αλλάξει τις ηλεκτρικές ιδιότητες ενός στερεού.`); }
    else { say(`<span class="big">Διέγερση</span>Η ενέργεια δεν επαρκεί για την απόσπαση ηλεκτρονίου. Το άτομο διεγείρεται ή θερμαίνεται και επανέρχεται στην αρχική του κατάσταση: πρόκειται για <b class="hl">μη ιονίζουσα</b> αλληλεπίδραση.`); }
  }
  const btn = h('button', { class: 'btn', type: 'button', onclick: fire }, 'Εκτόξευση');
  const rst = h('button', { class: 'btn line', type: 'button', onclick: () => { phase = 'idle'; ionized = false; bit = 0; say('Ρυθμίστε την ενέργεια και επιλέξτε «Εκτόξευση».'); } }, 'Επαναφορά');

  const loop = canvasLoop(canvas, ({ ctx: c, w, h: H, t }) => {
    now = t;
    const cx = w * 0.46, cy = H / 2;
    const el = t - t0;
    // Άτομο
    const orbits = [34, 58, 84];
    c.lineWidth = 1;
    c.strokeStyle = '#2a3b50';
    orbits.forEach((r) => { c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); });
    const glow = c.createRadialGradient(cx, cy, 0, cx, cy, 24);
    glow.addColorStop(0, ionized ? '#ff7a96' : '#ffb04a'); glow.addColorStop(1, 'transparent');
    c.fillStyle = glow; c.beginPath(); c.arc(cx, cy, 24, 0, 7); c.fill();
    c.fillStyle = ionized ? '#ff7a96' : '#ffb04a';
    c.beginPath(); c.arc(cx, cy, 8, 0, 7); c.fill();

    const speed = (phase === 'hit' && !ionized) ? 3.2 : 1;
    const ang = (i) => t * (1.5 - i * 0.4) * speed + i * 2.1;
    let ejected = null;
    [0, 1, 2].forEach((i) => {
      const a = ang(i);
      let r = orbits[i], x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 2 && ionized && phase !== 'idle') {
        const k = Math.min(1, el / 1.4);
        const dir = -0.35;
        x = cx + Math.cos(a) * r + Math.cos(dir) * k * k * (w * 0.5);
        y = cy + Math.sin(a) * r + Math.sin(dir) * k * k * (H * 0.5) - k * 20;
        ejected = [x, y, k];
        c.strokeStyle = `rgba(98,214,232,${0.4 * (1 - k)})`; c.beginPath(); c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineTo(x, y); c.stroke();
      }
      if (phase === 'hit' && !ionized && i === 2) { r = orbits[2] + 22 * Math.sin(Math.min(1, el) * Math.PI); x = cx + Math.cos(a) * r; y = cy + Math.sin(a) * r; }
      c.fillStyle = '#62d6e8'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
    });
    if (ionized && phase !== 'idle') {
      c.fillStyle = '#ff7a96'; c.font = '600 22px "IBM Plex Mono"'; c.textAlign = 'center'; c.fillText('+', cx, cy - 36);
      c.font = '500 11px "IBM Plex Mono"'; c.fillText('ιόν', cx, cy + 36);
    }

    // Προσπίπτον σωματίδιο
    if (phase === 'fly') {
      const k = Math.min(1, el / 0.9);
      const px = -20 + (cx - 100 - (-20)) * k + (k * k) * 100;
      const py = cy + 6;
      const col = energy >= THRESH ? '#ff7a96' : '#9aaabd';
      c.shadowColor = col; c.shadowBlur = 14; c.fillStyle = col;
      c.beginPath(); c.arc(px, py, 5 + energy * 6, 0, 7); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = col + '88'; c.lineWidth = 2; c.beginPath(); c.moveTo(px - 70 * k, py); c.lineTo(px, py); c.stroke();
      if (k >= 1) {
        resolve(t);
      }
    } else if (phase === 'hit') {
      if (el > 1.6) phase = 'after';
    }

    // Μικρό «κελί μνήμης»
    const bx = w - 118, by = H / 2 - 52;
    c.fillStyle = '#0d141c'; roundRect(c, bx, by, 98, 104, 10); c.fill();
    c.strokeStyle = '#2a3b50'; c.stroke();
    c.fillStyle = '#66788d'; c.font = '500 10px "IBM Plex Mono"'; c.textAlign = 'center';
    c.fillText('ΚΕΛΙ ΜΝΗΜΗΣ', bx + 49, by + 20);
    c.fillStyle = bit ? '#ff7a96' : '#7fdc9a'; c.font = '600 40px "IBM Plex Mono"';
    c.fillText(String(bit), bx + 49, by + 66);
    c.fillStyle = '#66788d'; c.font = '500 10px "IBM Plex Mono"';
    c.fillText(bit ? 'bit αντεστράφη' : 'bit σταθερό', bx + 49, by + 90);
    c.textAlign = 'left';
  });

  return frame({ title: 'Ιονισμός και διέγερση', key: 'Προσομοίωση',
    caption: 'Σχηματική απεικόνιση, όχι υπό κλίμακα. Το κατώφλι είναι ενδεικτικό· στην πράξη εξαρτάται από το άτομο ή το υλικό. Στη μικροηλεκτρονική, ακόμη και μικρό εναποτιθέμενο φορτίο μπορεί να αλλάξει την τιμή ενός bit ή να προκαλέσει παροδική δυσλειτουργία, όπως δείχνει το «κελί μνήμης».' },
    canvas, s.el, h('div', { class: 'row' }, btn, rst), readout);
}
