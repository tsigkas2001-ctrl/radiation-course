import { h } from '../core/dom.js';

/** Κοινό πλαίσιο διαδραστικού στοιχείου. */
export function frame({ title, key, caption }, ...body) {
  return h('section', { class: 'widget' },
    h('div', { class: 'widget-head' },
      h('span', { class: 'wt' }, title),
      key ? h('span', { class: 'wk' }, key) : null),
    h('div', { class: 'widget-body' }, ...body),
    caption ? h('div', { class: 'widget-caption', html: caption }) : null);
}

/** Ρυθμιστικό με ετικέτα και τιμή. */
export function slider({ label, min, max, step = 1, value, format = (v) => v, onInput }) {
  const out = h('output', null, format(value));
  const input = h('input', { type: 'range', min, max, step, value, 'aria-label': label });
  const paint = () => {
    const p = ((input.value - min) / (max - min)) * 100;
    input.style.setProperty('--p', p + '%');
    out.textContent = format(Number(input.value));
  };
  input.addEventListener('input', () => { paint(); onInput && onInput(Number(input.value)); });
  paint();
  const el = h('div', { class: 'slider' }, h('label', null, h('span', null, label), out), input);
  return { el, input, get value() { return Number(input.value); }, set(v) { input.value = v; paint(); } };
}

export function chips(items, { onSelect, selected = 0, role = 'tab' } = {}) {
  const wrap = h('div', { class: role === 'tab' ? 'tabs' : 'chips', role: role === 'tab' ? 'tablist' : undefined });
  const btns = items.map((it, i) => {
    const b = h('button', { class: 'chip', type: 'button', role: role === 'tab' ? 'tab' : undefined,
      style: it.color ? { '--sw': it.color } : undefined,
      'aria-selected': role === 'tab' ? String(i === selected) : undefined,
      'aria-pressed': role !== 'tab' ? String(i === selected) : undefined,
      onclick: () => select(i) }, it.color ? h('span', { class: 'sw' }) : null, it.label);
    return b;
  });
  function select(i) {
    btns.forEach((b, j) => {
      b.setAttribute(role === 'tab' ? 'aria-selected' : 'aria-pressed', String(i === j));
    });
    onSelect && onSelect(i);
  }
  wrap.append(...btns);
  return { el: wrap, select };
}
