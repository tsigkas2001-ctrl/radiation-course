import { h, s } from './core/dom.js';
import { store } from './core/store.js';
import { renderBlock, checkpointsOf } from './core/render.js';
import { widgets } from './widgets/registry.js';
import { course } from '../content/course.js';
import { enhance } from './core/links.js';
import { glossary } from '../content/glossary.js';
import { sources } from '../content/sources.js';

const app = document.getElementById('app');
const unit = course.units[0];
const sections = unit.sections;
const idOf = (sec) => `${unit.id}-${sec.id}`;
let current = 0;

// ---------- Πρόοδος ----------
function sectionProgress(sec) {
  const cps = checkpointsOf(sec);
  if (!cps.length) return { done: store.isVisited(idOf(sec)) ? 1 : 0, total: 1 };
  return { done: cps.filter((id) => store.isDone(id)).length, total: cps.length };
}
function overall() {
  return sections.reduce((a, sec) => { const p = sectionProgress(sec); return { done: a.done + p.done, total: a.total + p.total }; }, { done: 0, total: 0 });
}

// ---------- Πλαϊνή μπάρα ----------
const ringEls = [];
function ring(label) {
  const C = 2 * Math.PI * 15;
  const fg = s('circle', { class: 'ring-fg', cx: 17, cy: 17, r: 15, fill: 'none', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-dasharray': C, 'stroke-dashoffset': C, transform: 'rotate(-90 17 17)' });
  const bg = s('circle', { class: 'ring-bg', cx: 17, cy: 17, r: 15, fill: '#0b1118', 'stroke-width': 2.4 });
  const tx = s('text', { x: 17, y: 20.6, 'text-anchor': 'middle' }, label);
  return { svg: s('svg', { viewBox: '0 0 34 34', 'aria-hidden': 'true' }, bg, fg, tx), fg, tx, C };
}

const meterFill = h('i');
const meterText = h('strong');
const meterSub = h('span');
const toc = h('ol', { class: 'toc' });
sections.forEach((sec, i) => {
  const r = ring(sec.num);
  const a = h('a', { href: `#${idOf(sec)}`, onclick: () => document.body.classList.remove('rail-open') },
    h('span', { class: 'node' }, r.svg), h('span', null, sec.short || sec.title, h('small', null, sec.tagline || '')));
  ringEls.push({ a, r });
  toc.append(h('li', null, a));
});
let resetArmed = false;
const resetBtn = h('button', { class: 'btn-ghost', type: 'button', onclick: () => {
  if (!resetArmed) { resetArmed = true; resetBtn.textContent = 'Επιβεβαίωση: επιλέξτε ξανά για διαγραφή'; setTimeout(() => { resetArmed = false; resetBtn.textContent = 'Μηδενισμός προόδου'; }, 4000); return; }
  store.reset(); resetArmed = false; resetBtn.textContent = 'Μηδενισμός προόδου'; route();
} }, 'Μηδενισμός προόδου');

const mark = s('svg', { class: 'brand-mark', viewBox: '0 0 40 40', 'aria-hidden': 'true' },
  s('circle', { cx: 20, cy: 20, r: 18, fill: '#0e141c', stroke: '#2d4057' }),
  s('path', { d: 'M6 28 C 14 26, 18 18, 22 8', fill: 'none', stroke: '#ffb04a', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
  s('path', { d: 'M9 33 C 20 30, 26 24, 34 14', fill: 'none', stroke: '#62d6e8', 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
  s('path', { d: 'M4 20 L 36 22', fill: 'none', stroke: '#e9eff7', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0.7 }));

const rail = h('nav', { class: 'rail', 'aria-label': 'Πλοήγηση ενότητας' },
  h('a', { class: 'brand', href: `#${idOf(sections[0])}` }, mark, h('span', null, h('b', null, course.brand), h('small', null, course.brandSub))),
  h('div', { class: 'overall' }, h('div', { class: 'overall-row' }, h('span', null, 'Πρόοδος ενότητας'), meterText), h('div', { class: 'meter' }, meterFill), h('div', { class: 'overall-row' }, meterSub)),
  h('div', null, h('h2', null, `Ενότητα ${unit.num}`), h('div', { class: 'rail-unit-title' }, unit.title), toc),
  h('div', null, h('h2', null, 'Βοηθήματα'), h('ul', { class: 'rail-aux' },
    h('li', null, h('a', { href: '#glossary', 'data-aux': 'glossary', onclick: () => { clearReturn(); document.body.classList.remove('rail-open'); } }, 'Γλωσσάριο')),
    h('li', null, h('a', { href: '#sources', 'data-aux': 'sources', onclick: () => { clearReturn(); document.body.classList.remove('rail-open'); } }, 'Πηγές')))),
  h('div', { class: 'rail-foot' }, resetBtn, h('span', null, 'Η πρόοδος αποθηκεύεται μόνο σε αυτό το πρόγραμμα περιήγησης.')));

const topFill = h('i');
const stage = h('main', { class: 'stage', id: 'stage', tabindex: '-1' });
const menuBtn = h('button', { class: 'menu-btn', type: 'button', 'aria-label': 'Άνοιγμα περιεχομένων', onclick: () => document.body.classList.toggle('rail-open') },
  s('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }, s('path', { d: 'M4 7h16M4 12h16M4 17h10' })));
const scrim = h('div', { class: 'scrim', onclick: () => document.body.classList.remove('rail-open') });
app.replaceChildren(h('div', { class: 'topbar' }, topFill), menuBtn, scrim, h('div', { class: 'app' }, rail, stage));

function paintProgress() {
  ringEls.forEach(({ a, r }, i) => {
    const p = sectionProgress(sections[i]);
    const f = p.done / p.total;
    r.fg.setAttribute('stroke-dashoffset', String(r.C * (1 - f)));
    a.parentElement.classList.toggle('done', f >= 1);
    a.setAttribute('aria-current', i === current ? 'page' : 'false');
    if (f >= 1) r.tx.textContent = '✓'; else r.tx.textContent = sections[i].num;
  });
  const o = overall(); const pct = Math.round((o.done / o.total) * 100);
  meterFill.style.width = pct + '%'; topFill.style.width = pct + '%';
  meterText.textContent = pct + '%';
  meterSub.textContent = `${o.done} από ${o.total} δραστηριότητες`;
}
store.onChange(paintProgress);

// ---------- Σελίδα υποενότητας ----------
function renderSection(i) {
  const sec = sections[i];
  const isIntro = i === 0;
  const cps = checkpointsOf(sec);
  const hero = h('header', { class: 'hero' + (isIntro ? '' : ' small') },
    widgets.tracks(),
    h('div', { class: 'kicker' }, isIntro ? `Ενότητα ${unit.num}` : `Ενότητα ${unit.num} · Υποενότητα ${sec.num}`),
    h('h1', null, isIntro ? unit.title : sec.title),
    h('p', { class: 'subtitle' }, isIntro ? unit.subtitle : sec.subtitle),
    h('div', { class: 'meta-row' },
      h('span', { class: 'pill' }, '⏱ ', h('b', null, `~${sec.minutes} λεπτά`)),
      cps.length ? h('span', { class: 'pill' }, h('b', null, String(cps.length)), ' δραστηριότητες') : null,
      isIntro ? h('span', { class: 'pill' }, h('b', null, String(sections.length - 1)), ' υποενότητες') : null));
  const content = h('div', { class: 'content' }, sec.blocks.map((b) => renderBlock(b, idOf(sec))));
  enhance(content);
  const prev = sections[i - 1], next = sections[i + 1];
  const pager = h('nav', { class: 'pager', 'aria-label': 'Πλοήγηση υποενοτήτων' },
    prev ? h('a', { href: `#${idOf(prev)}`, class: 'prev' }, h('small', null, '← Προηγούμενη'), h('span', null, `${prev.num} ${prev.short || prev.title}`)) : h('span'),
    next ? h('a', { href: `#${idOf(next)}`, class: 'next' }, h('small', null, 'Επόμενη →'), h('span', null, `${next.num} ${next.short || next.title}`)) : h('a', { href: `#${idOf(sections[0])}`, class: 'next' }, h('small', null, 'Τέλος ενότητας'), h('span', null, 'Πίσω στην αρχή')));
  const page = h('div', { class: 'page' }, hero, content, pager);
  // Σήμανση «διαβάστηκε» όταν ο χρήστης φτάσει στο τέλος
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { store.visit(idOf(sec)); io.disconnect(); } }, { threshold: 0.2 });
  io.observe(pager);
  return page;
}

// ---------- Γλωσσάριο, Πηγές και επιστροφή στο κείμενο ----------
// Πριν από ένα κλικ σε όρο ή παραπομπή αποθηκεύεται η υποενότητα και ο σύνδεσμος, ώστε η
// «Επιστροφή» (ή το «Πίσω» του προγράμματος περιήγησης) να φέρει τον αναγνώστη στο ίδιο σημείο.
const RET = 'rad-return';
const getReturn = () => { try { return JSON.parse(sessionStorage.getItem(RET)); } catch { return null; } };
function clearReturn() { sessionStorage.removeItem(RET); }
stage.addEventListener('click', (e) => {
  const a = e.target.closest('a.gl, a.cite');
  if (!a || !stage.contains(a)) return;
  const hash = location.hash.replace('#', '');
  if (hash.startsWith('glossary') || hash.startsWith('sources')) return;
  const all = [...stage.querySelectorAll('a.gl, a.cite')];
  sessionStorage.setItem(RET, JSON.stringify({ hash: hash || idOf(sections[0]), idx: all.indexOf(a), y: window.scrollY }));
});

function returnBar(ret) {
  if (!ret) return null;
  const sec = sections.find((x) => idOf(x) === ret.hash);
  return h('a', { class: 'btn return-btn', href: `#${ret.hash}` }, '← Επιστροφή στο κείμενο',
    sec ? h('small', null, sec.num === '0' ? sec.title : `${sec.num} ${sec.short || sec.title}`) : null);
}

function auxHero(kicker, title, subtitle, ret) {
  return h('header', { class: 'hero small' }, widgets.tracks(),
    h('div', { class: 'kicker' }, kicker), h('h1', null, title), h('p', { class: 'subtitle' }, subtitle),
    ret ? h('div', { class: 'meta-row' }, returnBar(ret)) : null);
}

const strip = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

function renderGlossary(ret, focus) {
  const units = [...new Set(glossary.map((g) => g.unit))].sort();
  let filter = 0; // 0 = όλες
  const list = h('div', { class: 'gloss' });
  const letters = h('nav', { class: 'gloss-letters', 'aria-label': 'Αλφαβητικό ευρετήριο' });
  const abbrList = h('div', { class: 'gloss-abbr' });
  function paint() {
    const items = glossary.filter((g) => !filter || g.unit === filter).sort((a, b) => a.el.localeCompare(b.el, 'el'));
    const groups = new Map();
    items.forEach((g) => { const L0 = strip(g.el)[0]; if (!groups.has(L0)) groups.set(L0, []); groups.get(L0).push(g); });
    list.replaceChildren(...[...groups].map(([L0, gs]) => h('section', { class: 'gloss-group', id: `gl-letter-${L0}` },
      h('h2', { class: 'gloss-letter' }, L0),
      h('dl', null, gs.map((g) => h('div', { class: 'gloss-item', id: `term-${g.id}` },
        h('dt', null, h('span', { class: 'gloss-term' }, g.el),
          g.abbr || g.en ? h('span', { class: 'en' }, [g.abbr, g.en].filter(Boolean).join(' · ')) : null),
        h('dd', null, g.def, h('span', { class: 'gloss-unit' }, `Ενότητα ${g.unit}`))))))));
    letters.replaceChildren(...[...groups.keys()].map((L0) => h('a', { href: `#glossary`, onclick: (e) => { e.preventDefault(); document.getElementById(`gl-letter-${L0}`).scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, L0)));
    const ab = items.filter((g) => g.abbr && g.abbr.replace(/[^A-Za-z]/g, '').length >= 2).sort((a, b) => a.abbr.localeCompare(b.abbr, 'en'));
    abbrList.replaceChildren(h('h2', null, 'Ακρωνύμια'), h('ul', null, ab.map((g) => h('li', null,
      h('a', { href: `#glossary/${g.id}` }, h('b', null, g.abbr)), ' ', g.el))));
  }
  const chipsEl = units.length > 1 ? h('div', { class: 'chips gloss-filter' }, [0, ...units].map((u) => {
    const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(u === 0), onclick: () => {
      filter = u; chipsEl.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint(); } },
      u ? `Ενότητα ${u}` : 'Όλες οι ενότητες');
    return b;
  })) : null;
  paint();
  const content = h('div', { class: 'content' },
    h('p', null, 'Οι τεχνικοί όροι και τα ακρωνύμια της εργασίας, σε αλφαβητική σειρά, με σύντομο ορισμό. Στο κείμενο, οι όροι με διακεκομμένη υπογράμμιση οδηγούν εδώ.'),
    chipsEl, letters, list, abbrList);
  return h('div', { class: 'page aux' }, auxHero('Βοηθήματα', 'Γλωσσάριο', 'Ορισμοί όρων και ακρωνυμίων', ret), content);
}

function renderSources(ret) {
  const content = h('div', { class: 'content' },
    h('p', null, 'Οι πηγές στις οποίες βασίζεται το περιεχόμενο. Οι αριθμοί αντιστοιχούν στις παραπομπές [n] του κειμένου.'),
    h('ol', { class: 'sources' }, sources.map((x) => h('li', { id: `src-${x.n}`, value: x.n },
      h('span', { html: x.html }), x.url ? h('a', { href: x.url, target: '_blank', rel: 'noopener' }, ' Σύνδεσμος ↗') : null))));
  return h('div', { class: 'page aux' }, auxHero('Βοηθήματα', 'Πηγές', 'Κατάλογος πηγών της εργασίας', ret), content);
}

function flash(el) {
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}

let lastWasAux = false;
function route() {
  const hash = location.hash.replace('#', '');
  const [page, arg] = hash.split('/');
  if (page === 'glossary' || page === 'sources') {
    const ret = getReturn();
    current = -1;
    document.title = `${page === 'glossary' ? 'Γλωσσάριο' : 'Πηγές'} | ${course.brand}`;
    stage.replaceChildren(page === 'glossary' ? renderGlossary(ret) : renderSources(ret));
    document.querySelectorAll('.rail-aux a').forEach((a) => a.setAttribute('aria-current', a.dataset.aux === page ? 'page' : 'false'));
    paintProgress();
    lastWasAux = true;
    const target = arg ? document.getElementById(page === 'glossary' ? `term-${arg}` : `src-${arg}`) : null;
    if (target) {
      target.classList.add('current');
      requestAnimationFrame(() => { target.scrollIntoView({ behavior: 'instant', block: 'center' }); flash(target); });
    } else window.scrollTo({ top: 0, behavior: 'instant' });
    stage.focus({ preventScroll: true });
    return;
  }
  document.querySelectorAll('.rail-aux a').forEach((a) => a.setAttribute('aria-current', 'false'));
  let i = sections.findIndex((sec) => idOf(sec) === hash);
  if (i < 0) i = 0;
  current = i;
  document.title = `${sections[i].title} | ${course.brand}`;
  stage.replaceChildren(renderSection(i));
  paintProgress();
  const ret = getReturn();
  if (lastWasAux && ret && ret.hash === idOf(sections[i])) {
    // Επιστροφή από Γλωσσάριο/Πηγές: ακριβώς στον σύνδεσμο που πατήθηκε.
    clearReturn();
    const link = [...stage.querySelectorAll('a.gl, a.cite')][ret.idx];
    requestAnimationFrame(() => {
      if (link) { link.scrollIntoView({ behavior: 'instant', block: 'center' }); flash(link); }
      else window.scrollTo({ top: ret.y || 0, behavior: 'instant' });
    });
  } else window.scrollTo({ top: 0, behavior: 'instant' });
  lastWasAux = false;
  stage.focus({ preventScroll: true });
}
window.addEventListener('hashchange', route);
route();
