// Αντίδραση ¹⁰B + n → ⁷Li + α μέσα σε τρανζίστορ, με αναστροφή bit.
import { h } from '../core/dom.js';
import { canvasLoop, roundRect } from '../core/anim.js';
import { frame } from './frame.js';

export default function create() {
  const canvas = h('canvas', { style: { height: '300px' }, role: 'img', 'aria-label': 'Νετρόνιο συλλαμβάνεται από βόριο-10 και παράγει α και λίθιο' });
  const readout = h('div', { class: 'readout', 'aria-live': 'polite' }, 'Πάτα «Στείλε νετρόνιο». Ένα αργό (θερμικό) νετρόνιο πλησιάζει ένα άτομο ¹⁰B μέσα σε ένα τσιπ.');
  let phase = 'idle', t0 = 0, now = 0, bit = 0;
  const fire = () => { phase = 'in'; t0 = now; bit = 0; readout.innerHTML = 'Το νετρόνιο πλησιάζει…'; };

  const loop = canvasLoop(canvas, ({ ctx: c, w, h: H, t }) => {
    now = t;
    const el = t - t0;
    const bx = w * 0.46, by = H * 0.5;
    // Κύκλωμα (σχηματικό τρανζίστορ)
    c.fillStyle = '#0d141c'; roundRect(c, 14, 40, w - 28, H - 90, 14); c.fill();
    c.strokeStyle = '#2a3b50'; c.stroke();
    c.fillStyle = '#16212e'; roundRect(c, w * 0.12, H * 0.62, w * 0.26, 36, 6); c.fill();
    roundRect(c, w * 0.62, H * 0.62, w * 0.26, 36, 6); c.fill();
    c.fillStyle = '#66788d'; c.font = '500 10px "IBM Plex Mono"'; c.textAlign = 'center';
    c.fillText('ευαίσθητος κόμβος', w * 0.75, H * 0.62 + 56);
    c.fillText('στρώμα BPSG (περιέχει βόριο)', w * 0.5, 58);
    // Άτομο 10B
    const present = !(phase === 'split' || phase === 'done');
    if (present) {
      c.fillStyle = '#ffb04a'; c.shadowColor = '#ffb04a'; c.shadowBlur = 16; c.beginPath(); c.arc(bx, by, 17, 0, 7); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#1a1004'; c.font = '600 11px "IBM Plex Mono"'; c.fillText('¹⁰B', bx, by + 4);
    }
    // Νετρόνιο
    if (phase === 'in') {
      const k = Math.min(1, el / 1.4);
      const nx = 40 + (bx - 40 - 28) * k, ny = by - 90 + 90 * k;
      c.fillStyle = '#e9eff7'; c.beginPath(); c.arc(nx, ny, 8, 0, 7); c.fill();
      c.fillStyle = '#9aaabd'; c.font = '500 10px "IBM Plex Mono"'; c.fillText('n', nx, ny - 14);
      if (k >= 1) { phase = 'split'; t0 = t; readout.innerHTML = '<span class="big">Σύλληψη νετρονίου</span>Το ¹⁰B έχει μεγάλη διατομή σύλληψης θερμικών νετρονίων: ακόμη και ένα πολύ αργό νετρόνιο μπορεί να «καταποθεί».'; }
    }
    if (phase === 'split' || phase === 'done') {
      const k = Math.min(1, el / 1.2);
      const ease = 1 - (1 - k) ** 3;
      const ax = bx + 130 * ease, ay = by + 90 * ease;   // α προς τον ευαίσθητο κόμβο
      const lx = bx - 70 * ease, ly = by - 40 * ease;    // λίθιο
      c.strokeStyle = 'rgba(255,122,150,0.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by); c.lineTo(ax, ay); c.stroke();
      c.strokeStyle = 'rgba(165,107,255,0.55)'; c.beginPath(); c.moveTo(bx, by); c.lineTo(lx, ly); c.stroke();
      c.fillStyle = '#ff7a96'; c.shadowColor = '#ff7a96'; c.shadowBlur = 12; c.beginPath(); c.arc(ax, ay, 9, 0, 7); c.fill();
      c.fillStyle = '#a56bff'; c.shadowColor = '#a56bff'; c.beginPath(); c.arc(lx, ly, 11, 0, 7); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#fff'; c.font = '600 11px "IBM Plex Mono"'; c.fillText('α', ax, ay + 4); c.fillText('⁷Li', lx, ly + 4);
      if (k >= 1 && phase === 'split') {
        phase = 'done'; bit = 1;
        readout.innerHTML = '<span class="big">Ήπιο σφάλμα (soft error)</span>Η αντίδραση ¹⁰B + n → ⁷Li + α (+ γ) παράγει δύο έντονα ιονίζοντα φορτισμένα σωματίδια μέσα στο ίδιο το τσιπ. Αν εναποθέσουν αρκετό φορτίο σε ευαίσθητο κόμβο, ένα bit αντιστρέφεται από 0 σε 1 ή αντίστροφα.';
      }
    }
    // Bit
    const bxx = w * 0.75, byy = H * 0.62 + 18;
    c.fillStyle = bit ? '#ff7a96' : '#7fdc9a'; c.font = '600 22px "IBM Plex Mono"'; c.fillText(String(bit), bxx, byy + 8);
  });

  // Ισοτοπική αφθονία
  const bars = h('div', { style: { display: 'grid', gap: '8px' } },
    h('div', null, h('div', { class: 'row', style: { justifyContent: 'space-between', fontSize: '13px', color: 'var(--mute)', fontFamily: 'var(--font-mono)' } }, h('span', null, '¹⁰B σε φυσικό βόριο'), h('span', null, '≈ 20%')), h('div', { class: 'bar' }, h('i', { style: { '--w': '20%', '--c': 'var(--bad)' } }))),
    h('div', null, h('div', { class: 'row', style: { justifyContent: 'space-between', fontSize: '13px', color: 'var(--mute)', fontFamily: 'var(--font-mono)' } }, h('span', null, '¹¹B σε φυσικό βόριο'), h('span', null, '≈ 80%')), h('div', { class: 'bar' }, h('i', { style: { '--w': '80%', '--c': 'var(--ok)' } }))));

  return frame({ title: 'Πώς ένα νετρόνιο αναποδογυρίζει ένα bit', key: 'Προσομοίωση',
    caption: 'Σχηματική εικόνα. Οι αποστάσεις και τα μεγέθη δεν είναι υπό κλίμακα. Το φυσικό βόριο περιέχει δύο ισότοπα: το ¹¹B είναι σταθερό ως προς τα νετρόνια, ενώ το ¹⁰B έχει πολύ μεγάλη διατομή σύλληψης θερμικών νετρονίων.' },
    canvas, bars, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: fire }, 'Στείλε νετρόνιο')), readout);
}
