/* Fancy cursor: a soft spotlight in the page's colours, plus a dot and ring that snaps around buttons.
   Mouse/trackpad only. Off when the OS or the site's Accessibility panel asks for reduced motion. */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const osReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const MAG = '.gbtn,.cta,.cta-b,.r-float,.r-float2,.r-big-first,.tbtn,.site-nav a,.r-navb,.ty-links a,.pl-sub a,.r-btn';
  const NO_LEAN = '.r-float,.r-float2,.r-btn,.r-big-first';
  let glow, dot, ring, on = false, mx = -300, my = -300, gx = -300, gy = -300;
  const ring$ = { x: -300, y: -300, w: 34, h: 34, r: 17 };
  let leaned = null, seen = false;

  const wanted = () => fine.matches && !osReduce.matches && !root.classList.contains('a11y-motion');
  const mk = cls => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); document.body.appendChild(d); return d; };

  function start() {
    if (on) return; on = true;
    glow = mk('cur-glow'); dot = mk('cur-dot'); ring = mk('cur-ring');
    root.classList.add('fancy-cursor');
    requestAnimationFrame(loop);
  }
  function stop() {
    if (!on) return; on = false;
    [glow, dot, ring].forEach(e => e && e.remove());
    root.classList.remove('fancy-cursor');
    if (leaned) { leaned.style.translate = ''; leaned = null; }
  }
  const sync = () => (wanted() ? start() : stop());

  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; if (!seen) { seen = true; gx = mx; gy = my; ring$.x = mx; ring$.y = my; root.classList.add('cur-seen'); } }, { passive: true });
  document.addEventListener('mouseleave', () => { seen = false; mx = my = -300; root.classList.remove('cur-seen'); });
  [fine, osReduce].forEach(m => m.addEventListener && m.addEventListener('change', sync));
  document.addEventListener('a11ychange', sync);

  const lerp = (a, b, t) => a + (b - a) * t;
  function nearest() {
    let best = null, bd = 1e9;
    document.querySelectorAll(MAG).forEach(el => {
      if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return;
      const r = el.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = Math.max(r.left - mx, 0, mx - r.right), dy = Math.max(r.top - my, 0, my - r.bottom);
      const d = Math.hypot(dx, dy);
      if (d < 26 && d < bd) { bd = d; best = { el, r, cx, cy }; }
    });
    return best;
  }
  function loop() {
    if (!on) return;
    const vis = seen ? 1 : 0;
    gx = lerp(gx, mx, 0.1); gy = lerp(gy, my, 0.1);
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    const t = seen ? nearest() : null;
    let x = mx, y = my, w = 34, h = 34, rad = 17;
    if (t) {
      const lean = !t.el.matches(NO_LEAN);
      const ox = lean ? (mx - t.cx) * 0.18 : 0, oy = lean ? (my - t.cy) * 0.25 : 0;
      if (lean) { if (leaned && leaned !== t.el) leaned.style.translate = ''; t.el.style.translate = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`; leaned = t.el; }
      else if (leaned) { leaned.style.translate = ''; leaned = null; }
      w = t.r.width + 14; h = t.r.height + 14; x = t.cx + ox; y = t.cy + oy;
      rad = Math.min(h / 2, parseFloat(getComputedStyle(t.el).borderRadius) + 7 || h / 2);
    } else if (leaned) { leaned.style.translate = ''; leaned = null; }
    ring$.x = lerp(ring$.x, x, 0.22); ring$.y = lerp(ring$.y, y, 0.22);
    ring$.w = lerp(ring$.w, w, 0.25); ring$.h = lerp(ring$.h, h, 0.25); ring$.r = lerp(ring$.r, rad, 0.25);
    ring.style.width = ring$.w + 'px'; ring.style.height = ring$.h + 'px'; ring.style.borderRadius = ring$.r + 'px';
    ring.style.transform = `translate3d(${ring$.x - ring$.w / 2}px, ${ring$.y - ring$.h / 2}px, 0)`;
    ring.classList.toggle('snap', !!t);
    glow.style.opacity = dot.style.opacity = ring.style.opacity = vis;
    requestAnimationFrame(loop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
})();
