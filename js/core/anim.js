// Κοινός βρόχος animation για canvas: DPR, resize, παύση εκτός οθόνης, reduced motion.
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * @param {HTMLCanvasElement} canvas
 * @param {(c: {ctx:CanvasRenderingContext2D,w:number,h:number,t:number,dt:number}) => void} draw
 * @param {{static?:boolean}} opts  static: ζωγραφίζει μόνο όταν καλείται redraw()
 */
export function canvasLoop(canvas, draw, opts = {}) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, raf = 0, last = 0, t = 0, visible = true, dirty = true;

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
    if (opts.static || reducedMotion()) frame(performance.now(), true);
  }

  function frame(now, force) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (!reducedMotion() && !opts.static) t += dt;
    if (visible && (force || !opts.static || dirty)) {
      ctx.clearRect(0, 0, w, h);
      draw({ ctx, w, h, t, dt });
      dirty = false;
    }
    if (!opts.static && !reducedMotion() && visible) raf = requestAnimationFrame((n) => frame(n));
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) { last = performance.now(); if (!raf) raf = requestAnimationFrame((n) => frame(n)); }
  });
  io.observe(canvas);
  resize();
  raf = requestAnimationFrame((n) => frame(n));

  return {
    redraw() { dirty = true; if (!raf) raf = requestAnimationFrame((n) => frame(n, true)); },
    size: () => ({ w, h }),
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); },
  };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
