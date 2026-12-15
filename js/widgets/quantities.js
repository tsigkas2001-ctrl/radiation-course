// Τα μεγέθη μέτρησης της ακτινοβολίας: κάρτες + «βροχή» που δείχνει flux, fluence και διατομή.
import { h, fmt, rand, sup } from '../core/dom.js';
import { canvasLoop } from '../core/anim.js';
import { frame, slider, chips } from './frame.js';

const Q = [
  { id: 'fluence', name: 'Ολική ροή (fluence) Φ', en: 'Particle fluence', eq: 'Φ = dN/dA', unit: 'σωματίδια·cm⁻²',
    meaning: 'Ο αριθμός των σωματιδίων που διέσχισαν μια επιφάνεια, ολοκληρωμένος στον χρόνο. Είναι σωρευτικό μέγεθος και δεν εξαρτάται από το πόσο γρήγορα έφτασαν τα σωματίδια.',
    why: 'Καθορίζει τη βλάβη εκτόπισης (displacement damage) και τις πιθανότητες φαινομένων μεμονωμένου γεγονότος. Χρησιμοποιείται άμεσα σε δοκιμές ακτινοβόλησης και στον χαρακτηρισμό δεσμών.',
    apps: 'Διαστημικά περιβάλλοντα (πρωτόνια, νετρόνια, βαρέα ιόντα), ατμοσφαιρικά νετρόνια και ήπια σφάλματα, επίγειες δοκιμές.' },
  { id: 'flux', name: 'Ροή (flux) φ', en: 'Particle flux', eq: 'φ = dN/(dA·dt)', unit: 'σωματίδια·cm⁻²·s⁻¹',
    meaning: 'Ο ρυθμός πρόσπτωσης σωματιδίων ανά μονάδα επιφάνειας: η στιγμιαία ένταση του πεδίου ακτινοβολίας. Σχετίζεται με τη fluence μέσω Φ = ∫φ(t)dt.',
    why: 'Καθορίζει τον ρυθμό των συμβάντων (ρυθμός SEU ∝ flux × διατομή). Χρησιμεύει στην παρακολούθηση σε πραγματικό χρόνο και στα φαινόμενα που εξαρτώνται από τον ρυθμό δόσης.',
    apps: 'Μεταβατικά περιβάλλοντα και παρακολούθηση σε πραγματικό χρόνο.' },
  { id: 'let', name: 'Γραμμική Μεταφορά Ενέργειας (LET)', en: 'Linear Energy Transfer', eq: 'LET = dE/dx', unit: 'keV·μm⁻¹ (στο πυρίτιο)',
    meaning: 'Η μέση ενέργεια που εναποθέτει ένα φορτισμένο σωματίδιο ανά μονάδα μήκους διαδρομής μέσα σε ένα υλικό. Μετρά την τοπική πυκνότητα ιονισμού κατά μήκος του ίχνους.',
    why: 'Είναι το βασικό μέτρο για τα φαινόμενα μεμονωμένου γεγονότος (SEE): σωματίδια υψηλού LET αφήνουν πυκνό φορτίο που μπορεί να διαταράξει ή να καταστρέψει μικροηλεκτρονικά. Κεντρική παράμετρος στις δοκιμές με βαρέα ιόντα.',
    apps: 'Εξαρτάται από το είδος και την ενέργεια του σωματιδίου, το υλικό (π.χ. πυρίτιο ή αλουμίνιο) και τη γεωμετρία του ίχνους (κάθετη ή πλάγια πρόσπτωση).' },
  { id: 'dose', name: 'Απορροφούμενη δόση D', en: 'Absorbed dose', eq: 'D = dE/dm', unit: 'Gy = J·kg⁻¹',
    meaning: 'Η ενέργεια που εναποτίθεται από την ακτινοβολία ανά μονάδα μάζας. Δείχνει τη μακροσκοπική εναπόθεση ενέργειας σε ένα υλικό.',
    why: 'Καθορίζει τα φαινόμενα ολικής ιονίζουσας δόσης (TID) στα ηλεκτρονικά και τη μακροχρόνια φθορά υλικών, οξειδίων και διεπιφανειών. Κεντρικό μέγεθος στην ακτινοπροστασία.',
    apps: 'Δεν δίνει πληροφορία για τη χωρική κατανομή της ενέργειας ούτε για τη μικροσκοπική δομή του ιονισμού. Γι’ αυτό χρειάζονται και το LET και τα μεγέθη SEE.' },
  { id: 'dosee', name: 'Ισοδύναμη δόση H', en: 'Dose equivalent', eq: 'H = D × Q', unit: 'Sv',
    meaning: 'Η απορροφούμενη δόση σταθμισμένη με τη βιολογική αποτελεσματικότητα της ακτινοβολίας. Ο παράγοντας ποιότητας Q εξαρτάται από το είδος και την ενέργεια.',
    why: 'Χρησιμοποιείται στην ακτινοπροστασία ανθρώπων, στα όρια επαγγελματικής έκθεσης και στη δοσιμετρία πληρωμάτων διαστήματος.',
    apps: 'Δεν χρησιμοποιείται στην ανάλυση επιδράσεων σε ηλεκτρονικά, αλλά είναι απαραίτητη όταν εξετάζεται η έκθεση ανθρώπων.' },
  { id: 'range', name: 'Εμβέλεια R', en: 'Particle range', eq: 'R', unit: 'μm, mm ή cm',
    meaning: 'Η μέση απόσταση που διανύει ένα σωματίδιο σε ένα υλικό πριν χάσει όλη την κινητική του ενέργεια.',
    why: 'Δείχνει πόσο βαθιά διεισδύει και αν μπορεί να φτάσει σε ευαίσθητες περιοχές μιας διάταξης. Καθοριστική για τη θωράκιση και την αξιολόγηση ευπάθειας εξαρτημάτων.',
    apps: 'Τάξεις μεγέθους: α δεκάδες μm σε στερεά, β mm σε πλαστικά, πρωτόνια mm έως cm. Νετρόνια και ακτίνες γ δεν έχουν σταθερή εμβέλεια και απαιτούν πιθανοτικά μοντέλα εξασθένησης.' },
];

export default function create() {
  const card = h('div', { class: 'qcard readout', style: { minHeight: '260px' }, 'aria-live': 'polite' });
  const tabs = chips(['Fluence', 'Flux', 'LET', 'Απορροφούμενη δόση', 'Ισοδύναμη δόση', 'Εμβέλεια'].map((label) => ({ label })), { onSelect: show });
  function show(i) {
    const q = Q[i];
    card.innerHTML = `<span class="big">${q.name}</span>
      <dl><dt>Ορισμός</dt><dd><span class="eq" style="padding:3px 10px;display:inline-block">${q.eq}</span> <span class="en">${q.en}</span></dd>
      <dt>Μονάδα</dt><dd class="mono">${q.unit}</dd>
      <dt>Νόημα</dt><dd>${q.meaning}</dd>
      <dt>Γιατί μας νοιάζει</dt><dd>${q.why}</dd>
      <dt>Σημείωση</dt><dd>${q.apps}</dd></dl>`;
  }
  show(0);

  // Εργαστήριο «βροχής»
  const canvas = h('canvas', { style: { height: '220px' }, role: 'img', 'aria-label': 'Βροχή σωματιδίων σε επιφάνεια με στόχο' });
  const sFlux = slider({ label: 'Ροή φ', min: 0, max: 6, step: 0.1, value: 2, format: (v) => `${fmt(10 ** v, 2)} cm${sup(-2)}s${sup(-1)}`, onInput: calc });
  const sTime = slider({ label: 'Χρόνος έκθεσης t', min: 0, max: 8, step: 0.1, value: 4, format: (v) => timeFmt(10 ** v), onInput: calc });
  const sSig = slider({ label: 'Διατομή σ (μέγεθος στόχου)', min: -14, max: -8, step: 0.1, value: -11, format: (v) => `${fmt(10 ** v, 2)} cm${sup(2)}`, onInput: calc });
  const out = h('div', { class: 'readout', 'aria-live': 'polite' });
  function timeFmt(s) { return s < 60 ? `${fmt(s, 3)} s` : s < 3600 ? `${fmt(s / 60, 3)} min` : s < 86400 ? `${fmt(s / 3600, 3)} h` : `${fmt(s / 86400, 3)} ημέρες`; }
  function calc() {
    const phi = 10 ** sFlux.value, t = 10 ** sTime.value, sig = 10 ** sSig.value;
    const Phi = phi * t, ev = Phi * sig;
    out.innerHTML = `<span class="num">Ολική ροή <b class="hl">Φ = φ·t = ${fmt(Phi, 3)}</b> σωματίδια·cm${sup(-2)}</span>
      <span class="num">Ρυθμός συμβάντων <b class="hl">φ·σ = ${fmt(phi * sig, 3)}</b> s${sup(-1)} · Αναμενόμενα συμβάντα <b class="hl">Φ·σ = ${fmt(ev, 3)}</b></span>
      <span style="color:var(--mute);font-size:14px">Με σταθερή ροή, η fluence μεγαλώνει με τον χρόνο. Ο ρυθμός συμβάντων προκύπτει από τη ροή και τη διατομή (ρυθμός SEU ∝ flux × cross-section).</span>`;
  }
  calc();

  const drops = [];
  let hits = 0, total = 0, last = 0;
  const loop = canvasLoop(canvas, ({ ctx: c, w, h: H, t, dt }) => {
    const phi = sFlux.value, sig = sSig.value;
    const rate = 4 + (phi / 6) * 90;          // οπτική πυκνότητα (λογαριθμική απεικόνιση, όχι ακριβής αριθμός)
    const tw = 10 + ((sig + 14) / 6) * 44;    // μέγεθος στόχου στην οθόνη
    const surfaceY = H - 40;
    const tx = w / 2 - tw / 2;
    last += dt * rate;
    while (last > 1) { last -= 1; drops.push({ x: rand(8, w - 8), y: -6, v: rand(240, 340) }); }
    // Επιφάνεια και στόχος
    c.fillStyle = '#18222e'; c.fillRect(0, surfaceY, w, 40);
    c.strokeStyle = '#2d4057'; c.beginPath(); c.moveTo(0, surfaceY); c.lineTo(w, surfaceY); c.stroke();
    c.fillStyle = '#ffb04a33'; c.fillRect(tx, surfaceY, tw, 40);
    c.strokeStyle = '#ffb04a'; c.strokeRect(tx + 0.5, surfaceY + 0.5, tw, 39);
    c.fillStyle = '#ffb04a'; c.font = '500 11px "IBM Plex Mono"'; c.textAlign = 'center'; c.fillText('σ', tx + tw / 2, surfaceY + 24);
    c.fillStyle = '#66788d'; c.textAlign = 'left'; c.fillText('επιφάνεια 1 cm²', 8, surfaceY + 24);
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]; d.y += d.v * dt;
      if (d.y >= surfaceY) {
        const hit = d.x >= tx && d.x <= tx + tw; total++; if (hit) hits++;
        if (hit) { c.fillStyle = '#ff7a96'; c.beginPath(); c.arc(d.x, surfaceY, 9, 0, 7); c.fill(); }
        drops.splice(i, 1); continue;
      }
      c.strokeStyle = '#62d6e8'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(d.x, d.y - 12); c.lineTo(d.x, d.y); c.stroke();
    }
    c.fillStyle = '#9aaabd'; c.font = '500 11px "IBM Plex Mono"';
    c.fillText(`πέσανε ${total} · χτύπησαν τον στόχο ${hits}`, 8, 16);
  });
  const reset = h('button', { class: 'btn line small', type: 'button', onclick: () => { hits = 0; total = 0; } }, 'Μηδένισε τον μετρητή');

  return frame({ title: 'Τα εργαλεία μέτρησης', key: '6 μεγέθη',
    caption: 'Η πυκνότητα της «βροχής» και το μέγεθος του στόχου είναι οπτική απεικόνιση σε λογαριθμική κλίμακα και δεν αντιστοιχούν ακριβώς στους αριθμούς. Οι υπολογισμοί κάτω από το σχήμα είναι ακριβείς για σταθερή ροή.' },
    h('p', { style: { margin: 0, fontSize: '15.5px', color: 'var(--mute)' } }, 'Διάλεξε ένα μέγεθος για να δεις τον ορισμό και τη χρήση του.'),
    tabs.el, card,
    h('hr', { style: { border: 0, borderTop: '1px solid var(--line)', width: '100%', margin: '4px 0' } }),
    h('p', { style: { margin: 0, fontSize: '15.5px' }, html: '<b>Εργαστήριο.</b> Βρέχει σωματίδια πάνω σε μια επιφάνεια. Η ροή είναι «πόσο δυνατά βρέχει τώρα». Η fluence είναι «πόσο νερό μαζεύτηκε συνολικά». Το πορτοκαλί ορθογώνιο είναι η διατομή: το μέγεθος του ευαίσθητου στόχου.' }),
    canvas, h('div', { class: 'grid2' }, sFlux.el, sTime.el, sSig.el), out, h('div', { class: 'row' }, reset));
}
