import { h, s } from './core/dom.js';
import { store } from './core/store.js';
import { renderBlock, checkpointsOf } from './core/render.js';
import { widgets } from './widgets/registry.js';
import { course } from '../content/course.js';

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
  if (!resetArmed) { resetArmed = true; resetBtn.textContent = 'Σίγουρα; Πάτα ξανά για διαγραφή'; setTimeout(() => { resetArmed = false; resetBtn.textContent = 'Μηδένισε την πρόοδο'; }, 4000); return; }
  store.reset(); resetArmed = false; resetBtn.textContent = 'Μηδένισε την πρόοδο'; route();
} }, 'Μηδένισε την πρόοδο');

const mark = s('svg', { class: 'brand-mark', viewBox: '0 0 40 40', 'aria-hidden': 'true' },
  s('circle', { cx: 20, cy: 20, r: 18, fill: '#0e141c', stroke: '#2d4057' }),
  s('path', { d: 'M6 28 C 14 26, 18 18, 22 8', fill: 'none', stroke: '#ffb04a', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
  s('path', { d: 'M9 33 C 20 30, 26 24, 34 14', fill: 'none', stroke: '#62d6e8', 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
  s('path', { d: 'M4 20 L 36 22', fill: 'none', stroke: '#e9eff7', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0.7 }));

const rail = h('nav', { class: 'rail', 'aria-label': 'Πλοήγηση ενότητας' },
  h('a', { class: 'brand', href: `#${idOf(sections[0])}` }, mark, h('span', null, h('b', null, course.brand), h('small', null, course.brandSub))),
  h('div', { class: 'overall' }, h('div', { class: 'overall-row' }, h('span', null, 'Πρόοδος ενότητας'), meterText), h('div', { class: 'meter' }, meterFill), h('div', { class: 'overall-row' }, meterSub)),
  h('div', null, h('h2', null, `Ενότητα ${unit.num}`), h('div', { class: 'rail-unit-title' }, unit.title), toc),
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

function route() {
  const hash = location.hash.replace('#', '');
  let i = sections.findIndex((sec) => idOf(sec) === hash);
  if (i < 0) i = 0;
  current = i;
  document.title = `${sections[i].title} | ${course.brand}`;
  stage.replaceChildren(renderSection(i));
  paintProgress();
  window.scrollTo({ top: 0, behavior: 'instant' });
  stage.focus({ preventScroll: true });
}
window.addEventListener('hashchange', route);
route();
