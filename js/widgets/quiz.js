// Quiz πολλαπλής επιλογής: μία ερώτηση κάθε φορά, άμεση ανατροφοδότηση, τελικό σκορ.
import { h } from '../core/dom.js';
import { store } from '../core/store.js';

/** props: {title, questions:[{q, opts:[], a:index, why}]} */
export default function create(props, ctx) {
  const { questions } = props;
  const best = () => store.get('quiz-' + ctx.id, null);
  let i = 0, score = 0, results = [];
  const dots = h('div', { class: 'dots' });
  const body = h('div', { class: 'quiz-body', 'aria-live': 'polite' });
  const head = h('div', { class: 'quiz-head' }, h('span', { class: 'wt' }, props.title || 'Έλεγχος κατανόησης'), dots);
  const root = h('section', { class: 'quiz' }, head, body);

  function paintDots() {
    dots.replaceChildren(...questions.map((_, k) => h('i', { class: results[k] === true ? 'ok' : results[k] === false ? 'bad' : k === i ? 'cur' : '' })));
  }

  function ask() {
    const q = questions[i];
    paintDots();
    const why = h('div', { class: 'why', hidden: true });
    const foot = h('div', { class: 'quiz-foot' });
    const next = h('button', { class: 'btn', type: 'button', hidden: true, onclick: () => { i++; i < questions.length ? ask() : finish(); } },
      i < questions.length - 1 ? 'Επόμενη ερώτηση' : 'Αποτέλεσμα');
    const opts = h('div', { class: 'opts', role: 'group', 'aria-label': 'Επιλογές' });
    q.opts.forEach((o, k) => {
      const b = h('button', { class: 'opt', type: 'button', onclick: () => {
        const right = k === q.a;
        results[i] = right; if (right) score++;
        [...opts.children].forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('ok'); });
        if (!right) b.classList.add('bad');
        why.hidden = false; why.className = 'why ' + (right ? 'ok' : 'bad');
        why.innerHTML = `<b>${right ? 'Σωστά.' : 'Λανθασμένη απάντηση.'}</b> ${q.why}`;
        next.hidden = false; next.focus({ preventScroll: true });
        paintDots();
      } }, h('span', { class: 'k' }, String.fromCharCode(945 + k)), h('span', { html: o }));
      opts.append(b);
    });
    foot.append(h('span', { class: 'status' }, `Ερώτηση ${i + 1} από ${questions.length}`), next);
    body.replaceChildren(h('div', { class: 'quiz-q', html: q.q }), opts, why, foot);
  }

  function finish() {
    const prev = best();
    if (!prev || score > prev) store.set('quiz-' + ctx.id, score);
    store.mark(ctx.id);
    i = questions.length; paintDots();
    const pct = Math.round((score / questions.length) * 100);
    const msg = pct === 100 ? 'Άριστα.' : pct >= 60 ? 'Πολύ καλά. Συνιστάται η μελέτη των εξηγήσεων για τις λανθασμένες απαντήσεις.' : 'Συνιστάται η επανάληψη της υποενότητας και νέα προσπάθεια.';
    body.replaceChildren(h('div', { class: 'score' },
      h('div', { class: 'big' }, String(score), h('small', null, ` / ${questions.length}`)),
      h('div', null, msg),
      h('button', { class: 'btn line', type: 'button', onclick: () => { i = 0; score = 0; results = []; ask(); } }, 'Νέα προσπάθεια')));
  }

  const b = best();
  ask();
  if (b !== null && store.isDone(ctx.id)) {
    const note = h('span', { class: 'status ok' }, `Καλύτερο αποτέλεσμα: ${b}/${questions.length}`);
    head.insertBefore(note, dots);
  }
  return root;
}
