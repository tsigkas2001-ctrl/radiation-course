// Αυτόματοι σύνδεσμοι: όροι γλωσσαρίου και αριθμημένες παραπομπές [n] μέσα στο κείμενο.
import { glossary } from '../../content/glossary.js';

const L = '\\p{L}\\p{N}';
const isAcronym = (s) => /^[A-Z][A-Za-z0-9-]*$/.test(s) && s.replace(/[^A-Z]/g, '').length >= 2;

// Ένα regex ανά όρο, με τις μορφές του από τη μεγαλύτερη στη μικρότερη.
const matchers = glossary.filter((g) => g.match && g.match.length).map((g) => {
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const forms = [...g.match].sort((a, b) => b.length - a.length);
  const ci = forms.filter((f) => !isAcronym(f)).map(esc);
  const cs = forms.filter(isAcronym).map(esc);
  return {
    g,
    ci: ci.length ? new RegExp(`(?<![${L}])(?:${ci.join('|')})(?![${L}])`, 'iu') : null,
    cs: cs.length ? new RegExp(`(?<![${L}])(?:${cs.join('|')})(?![${L}])`, 'u') : null,
  };
});

// Στοιχεία κειμένου όπου μπαίνουν σύνδεσμοι (όχι τίτλοι, κουίζ, διαδραστικά σχήματα).
const UNITS = 'p, li, td, .takeaway';
const SKIP = '.widget, .quiz, .reflect, h1, h2, h3, h4, summary, a, .en, sup.cite';

function textNodes(root) {
  const out = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (w.nextNode()) out.push(w.currentNode);
  return out;
}

function firstMatch(re, s) {
  if (!re) return null;
  const m = re.exec(s);
  return m ? { i: m.index, len: m[0].length } : null;
}

/** Μετατρέπει τις παραπομπές [n] σε συνδέσμους προς τον κατάλογο πηγών. */
function linkCitations(root) {
  // Οι παραπομπές συνδέονται παντού, και στα σταθερά κείμενα των διαδραστικών σχημάτων.
  const all = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('a, textarea') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  while (w.nextNode()) all.push(w.currentNode);
  for (const node of all) {
    const s = node.nodeValue;
    if (!/\[\d{1,2}\]/.test(s)) continue;
    const frag = document.createDocumentFragment();
    let last = 0;
    s.replace(/\[(\d{1,2})\]/g, (m, n, i) => {
      frag.append(s.slice(last, i));
      const a = document.createElement('a');
      a.className = 'cite'; a.href = `#sources/${n}`; a.textContent = `[${n}]`;
      a.title = `Πηγή ${n}`;
      frag.append(a);
      last = i + m.length;
      return m;
    });
    frag.append(s.slice(last));
    node.replaceWith(frag);
  }
}

/** Συνδέει την πρώτη εμφάνιση κάθε όρου σε κάθε παράγραφο/στοιχείο λίστας/κελί. */
function linkTerms(root) {
  const units = [...root.querySelectorAll(UNITS)].filter((u) => !u.closest(SKIP) && !u.querySelector(UNITS));
  for (const unit of units) {
    for (const { g, ci, cs } of matchers) {
      for (const node of textNodes(unit)) {
        const s = node.nodeValue;
        const a = firstMatch(ci, s), b = firstMatch(cs, s);
        const m = a && b ? (a.i <= b.i ? a : b) : a || b;
        if (!m) continue;
        const after = node.splitText(m.i);
        after.splitText(m.len);
        const link = document.createElement('a');
        link.className = 'gl'; link.href = `#glossary/${g.id}`; link.dataset.term = g.id;
        link.title = `${g.el}: δες στο Γλωσσάριο`;
        link.textContent = after.nodeValue;
        after.replaceWith(link);
        break;
      }
    }
  }
}

export function enhance(root) {
  linkCitations(root);
  linkTerms(root);
}
