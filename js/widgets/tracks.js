// Διακοσμητικό «θάλαμος νέφους»: ίχνη σωματιδίων που εμφανίζονται και σβήνουν.
// Ο δείκτης του ποντικιού (ή η αφή) εκτοξεύει νέα σωματίδια.
import { h, rand } from '../core/dom.js';
import { canvasLoop } from '../core/anim.js';

export default function create() {
  const canvas = h('canvas', { class: 'tracks', 'aria-hidden': 'true' });
  const tracks = [];
  let acc = 0;

  function spawn(w, h_, at) {
    const kind = Math.random();
    const edge = Math.random();
    let x, y, a;
    if (at) { x = at.x; y = at.y; a = rand(0, Math.PI * 2); }
    else if (edge < 0.5) { x = rand(0, w); y = -10; a = rand(0.5, 2.6); }
    else { x = w + 10; y = rand(0, h_); a = rand(2.2, 4.1); }
    const t = { pts: [], x, y, a, life: 0 };
    if (kind < 0.18) Object.assign(t, { sp: 140, curv: rand(-0.4, 0.4), len: 70, wd: 3.2, col: '255,176,74', ttl: 2.4 });        // βαρύ ιόν / α
    else if (kind < 0.55) Object.assign(t, { sp: 260, curv: rand(-2.2, 2.2), len: 190, wd: 1.1, col: '98,214,232', ttl: 2.8 });   // ηλεκτρόνιο
    else Object.assign(t, { sp: 420, curv: rand(-0.12, 0.12), len: 360, wd: 1.2, col: '233,239,247', ttl: 3.2 });                 // μιόνιο
    tracks.push(t);
  }

  const loop = canvasLoop(canvas, ({ ctx, w, h: H, dt }) => {
    acc += dt;
    while (acc > 0.34 && tracks.length < 36) { acc -= 0.34; spawn(w, H); }
    if (acc > 0.34) acc = 0;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = tracks.length - 1; i >= 0; i--) {
      const t = tracks[i];
      t.life += dt;
      const travelled = t.pts.length ? t.pts.length * (t.sp * 0.016) : 0;
      if (travelled < t.len) {
        t.a += t.curv * dt;
        t.x += Math.cos(t.a) * t.sp * dt;
        t.y += Math.sin(t.a) * t.sp * dt;
        t.pts.push([t.x, t.y]);
      }
      const k = Math.max(0, 1 - t.life / t.ttl);
      if (k <= 0) { tracks.splice(i, 1); continue; }
      if (t.pts.length < 2) continue;
      ctx.lineCap = 'round';
      ctx.lineWidth = t.wd;
      ctx.strokeStyle = `rgba(${t.col},${(0.55 * k).toFixed(3)})`;
      ctx.shadowColor = `rgba(${t.col},${(0.5 * k).toFixed(3)})`;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(t.pts[0][0], t.pts[0][1]);
      for (let j = 1; j < t.pts.length; j++) ctx.lineTo(t.pts[j][0], t.pts[j][1]);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = 'source-over';
  });

  const parent = () => canvas.parentElement;
  let last = 0;
  function onMove(e) {
    const now = performance.now();
    if (now - last < 140) return;
    last = now;
    const r = canvas.getBoundingClientRect();
    const { w, h: H } = loop.size();
    if (tracks.length < 44) spawn(w, H, { x: e.clientX - r.left, y: e.clientY - r.top });
  }
  queueMicrotask(() => {
    const p = parent();
    if (p) { p.addEventListener('pointermove', onMove); p.addEventListener('pointerdown', onMove); }
  });
  return canvas;
}
