// Τα μεγέθη μέτρησης της ακτινοβολίας: κάρτες + «βροχή» που δείχνει flux, fluence και διατομή.
import { h, fmt, rand, sup } from '../core/dom.js';
import { canvasLoop } from '../core/anim.js';
import { frame, slider, chips } from './frame.js';

const Q = [
  { id: 'fluence', name: 'Ολική ροή (fluence) Φ', en: 'Particle fluence', eq: 'Φ = dN/dA', unit: 'σωματίδια·cm⁻²',
    meaning: 'Το πλήθος των σωματιδίων που διέσχισαν μια επιφάνεια ανά μονάδα εμβαδού, αθροισμένο στον χρόνο. Είναι σωρευτικό μέγεθος, ανεξάρτητο από τον ρυθμό άφιξης των σωματιδίων.',
    why: 'Από αυτήν εξαρτώνται η βλάβη εκτόπισης και η πιθανότητα φαινομένων μεμονωμένου γεγονότος. Χρησιμοποιείται άμεσα στις δοκιμές ακτινοβόλησης και στον χαρακτηρισμό των δεσμών.',
    apps: 'Διαστημικά περιβάλλοντα (πρωτόνια, νετρόνια, βαρέα ιόντα), ατμοσφαιρικά νετρόνια και παροδικά σφάλματα, εργαστηριακές δοκιμές.' },
  { id: 'flux', name: 'Ροή (flux) φ', en: 'Particle flux', eq: 'φ = dN/(dA·dt)', unit: 'σωματίδια·cm⁻²·s⁻¹',
    meaning: 'Ο ρυθμός με τον οποίο προσπίπτουν σωματίδια ανά μονάδα επιφάνειας, δηλαδή η στιγμιαία ένταση του πεδίου. Συνδέεται με την ολική ροή μέσω της σχέσης Φ = ∫φ(t)dt.',
    why: 'Καθορίζει τον ρυθμό των συμβάντων (ρυθμός SEU ∝ ροή × διατομή). Είναι χρήσιμη στην παρακολούθηση σε πραγματικό χρόνο και στα φαινόμενα που εξαρτώνται από τον ρυθμό δόσης.',
    apps: 'Μεταβατικά περιβάλλοντα και παρακολούθηση σε πραγματικό χρόνο.' },
  { id: 'let', name: 'Γραμμική Μεταφορά Ενέργειας (LET)', en: 'Linear Energy Transfer', eq: 'LET = dE/dx', unit: 'keV·μm⁻¹ (στο πυρίτιο)',
    meaning: 'Η μέση ενέργεια που εναποθέτει ένα φορτισμένο σωματίδιο ανά μονάδα μήκους της διαδρομής του σε ένα υλικό. Εκφράζει την τοπική πυκνότητα ιονισμού κατά μήκος του ίχνους.',
    why: 'Είναι το βασικό μέγεθος για τα φαινόμενα μεμονωμένου γεγονότος (SEE): τα σωματίδια υψηλού LET δημιουργούν πυκνό φορτίο, ικανό να διαταράξει ή να καταστρέψει μικροηλεκτρονικές διατάξεις. Αποτελεί κεντρική παράμετρο στις δοκιμές με βαρέα ιόντα.',
    apps: 'Εξαρτάται από το είδος και την ενέργεια του σωματιδίου, το υλικό (π.χ. πυρίτιο ή αλουμίνιο) και τη γεωμετρία του ίχνους (κάθετη ή πλάγια πρόσπτωση).' },
  { id: 'dose', name: 'Απορροφούμενη δόση D', en: 'Absorbed dose', eq: 'D = dE/dm', unit: 'Gy = J·kg⁻¹',
    meaning: 'Η ενέργεια που εναποθέτει η ακτινοβολία ανά μονάδα μάζας. Περιγράφει τη μακροσκοπική εναπόθεση ενέργειας σε ένα υλικό.',
    why: 'Καθορίζει τα φαινόμενα ολικής ιονίζουσας δόσης (TID) στα ηλεκτρονικά και τη μακροχρόνια υποβάθμιση υλικών, οξειδίων και διεπιφανειών. Είναι επίσης κεντρικό μέγεθος στην ακτινοπροστασία.',
    apps: 'Δεν δίνει πληροφορία για τη χωρική κατανομή της ενέργειας ούτε για τη μικροσκοπική δομή του ιονισμού. Γι’ αυτό χρειάζονται και το LET και τα μεγέθη SEE.' },
  { id: 'dosee', name: 'Ισοδύναμη δόση H', en: 'Dose equivalent', eq: 'H = D × Q', unit: 'Sv',
    meaning: 'Η απορροφούμενη δόση σταθμισμένη με τη βιολογική αποτελεσματικότητα της ακτινοβολίας. Ο παράγοντας ποιότητας Q εξαρτάται από το είδος και την ενέργεια της ακτινοβολίας.',
    why: 'Χρησιμοποιείται στην ακτινοπροστασία ανθρώπων, στα όρια επαγγελματικής έκθεσης και στη δοσιμετρία πληρωμάτων διαστήματος.',
    apps: 'Δεν χρησιμοποιείται στην ανάλυση επιδράσεων σε ηλεκτρονικά, αλλά είναι απαραίτητη όταν εξετάζεται η έκθεση ανθρώπων.' },
  { id: 'range', name: 'Εμβέλεια R', en: 'Particle range', eq: 'R', unit: 'μm, mm ή cm',
    meaning: 'Η μέση απόσταση που διανύει ένα σωματίδιο σε ένα υλικό πριν χάσει όλη την κινητική του ενέργεια.',
    why: 'Δείχνει το βάθος διείσδυσης και αν το σωματίδιο φτάνει σε ευαίσθητες περιοχές μιας διάταξης. Είναι καθοριστική για τη θωράκιση και την αξιολόγηση της ευπάθειας των εξαρτημάτων.',
    apps: 'Τάξεις μεγέθους: σωματίδια α, δεκάδες μm σε στερεά· σωματίδια β, mm σε πλαστικά· πρωτόνια, mm έως cm. Τα νετρόνια και οι ακτίνες γ δεν έχουν καθορισμένη εμβέλεια και η εξασθένησή τους περιγράφεται πιθανοτικά.' },
];

export default function create() {
  const card = h('div', { class: 'qcard readout', style: { minHeight: '260px' }, 'aria-live': 'polite' });
  const tabs = chips(['Fluence', 'Flux', 'LET', 'Απορροφούμενη δόση', 'Ισοδύναμη δόση', 'Εμβέλεια'].map((label) => ({ label })), { onSelect: show });
  function show(i) {
    const q = Q[i];
    card.innerHTML = `<span class="big">${q.name}</span>
      <dl><dt>Ορισμός</dt><dd><span class="eq" style="padding:3px 10px;display:inline-block">${q.eq}</span> <span class="en">${q.en}</span></dd>
      <dt>Μονάδα</dt><dd class="mono">${q.unit}</dd>
      <dt>Σημασία</dt><dd>${q.meaning}</dd>
      <dt>Χρήση</dt><dd>${q.why}</dd>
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
      <span style="color:var(--mute);font-size:14px">Με σταθερή ροή, η ολική ροή αυξάνεται γραμμικά με τον χρόνο. Ο ρυθμός συμβάντων προκύπτει από τη ροή και τη διατομή (ρυθμός SEU ∝ ροή × διατομή).</span>`;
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
  const reset = h('button', { class: 'btn line small', type: 'button', onclick: () => { hits = 0; total = 0; } }, 'Μηδενισμός μετρητή');

  return frame({ title: 'Μεγέθη περιγραφής της ακτινοβολίας', key: '6 μεγέθη',
    caption: 'Η πυκνότητα της «βροχής» και το μέγεθος του στόχου είναι οπτική απεικόνιση σε λογαριθμική κλίμακα και δεν αντιστοιχούν ακριβώς στους αριθμούς. Οι υπολογισμοί κάτω από το σχήμα είναι ακριβείς για σταθερή ροή.' },
    h('p', { style: { margin: 0, fontSize: '15.5px', color: 'var(--mute)' } }, 'Επιλέξτε ένα μέγεθος για να εμφανιστούν ο ορισμός και η χρήση του.'),
    tabs.el, card,
    h('hr', { style: { border: 0, borderTop: '1px solid var(--line)', width: '100%', margin: '4px 0' } }),
    h('p', { style: { margin: 0, fontSize: '15.5px' }, html: '<b>Προσομοίωση.</b> Σωματίδια προσπίπτουν σε μια επιφάνεια, όπως οι σταγόνες της βροχής. Η ροή αντιστοιχεί στην ένταση της βροχής κάθε στιγμή και η ολική ροή στη συνολική ποσότητα νερού που συγκεντρώθηκε. Το πορτοκαλί ορθογώνιο παριστάνει τη διατομή, δηλαδή το μέγεθος του ευαίσθητου στόχου.' }),
    canvas, h('div', { class: 'grid2' }, sFlux.el, sTime.el, sSig.el), out, h('div', { class: 'row' }, reset));
}
