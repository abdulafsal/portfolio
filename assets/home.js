/* Homepage: 3D carousel + list view. Projects come from projects.js */
(function () {
  const PROJECTS = window.PROJECTS || [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- placeholder artwork ---------- */
  const ART = {
    agent: `<rect x="22" y="38" width="96" height="26" rx="13" fill="#fff" opacity=".9"/><rect x="62" y="76" width="96" height="26" rx="13" fill="#fff" opacity=".35"/><rect x="22" y="114" width="70" height="26" rx="13" fill="#fff" opacity=".9"/><circle cx="142" cy="150" r="22" fill="#ffd84d"/>`,
    form: `${[0, 1, 2, 3].map(i => `<rect x="26" y="${32 + i * 36}" width="70" height="7" rx="3" fill="#fff" opacity=".55"/><rect x="26" y="${43 + i * 36}" width="128" height="16" rx="4" fill="#fff" opacity=".9"/>`).join('')}<rect x="26" y="180" width="60" height="18" rx="9" fill="#5fb0ff"/>`,
    camp: `<rect x="20" y="40" width="58" height="44" rx="6" fill="#fff" opacity=".9"/><rect x="102" y="30" width="58" height="44" rx="6" fill="#fff" opacity=".6"/><rect x="60" y="118" width="58" height="44" rx="6" fill="#fff" opacity=".85"/><path d="M78 62 L102 52 M131 74 L100 118 M49 84 L76 118" stroke="#9ff0cf" stroke-width="2.5" fill="none"/><path d="M40 196 L90 150 L140 196 Z" fill="#9ff0cf" opacity=".9"/>`,
    talent: `<rect x="34" y="34" width="112" height="150" rx="10" fill="#fff" opacity=".92"/><circle cx="90" cy="74" r="18" fill="#e0773a"/>${[0, 1, 2, 3].map(i => `<rect x="52" y="${106 + i * 16}" width="${76 - i * 10}" height="7" rx="3" fill="#2e1a0c" opacity="${.7 - i * .12}"/>`).join('')}`
  };
  const placeholder = p => `<svg class="ph" viewBox="0 0 180 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="g${p.art}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.hue[1]}"/><stop offset="1" stop-color="${p.hue[0]}"/></linearGradient></defs><rect width="180" height="225" fill="url(#g${p.art})"/><g transform="translate(0,-6)">${ART[p.art] || ''}</g></svg>`;
  const media = p => p.video ? `<video src="${esc(p.video)}"${p.img ? ` poster="${esc(p.img)}"` : ''} muted loop playsinline preload="none" aria-hidden="true"></video>`
    : p.img ? `<img src="${esc(p.img)}" alt="" draggable="false" loading="lazy">` : placeholder(p);

  /* ---------- list view ---------- */
  const list = document.getElementById('plist');
  list.innerHTML = PROJECTS.map((p, i) => `
    <li class="pl-item">
      <a class="pl-main" href="${esc(p.href)}">
        <span class="pl-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}/</span>
        <span class="pl-thumb" aria-hidden="true">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : placeholder(p)}</span>
        <span class="pl-txt"><span class="pl-meta">${esc(p.meta)}</span><span class="pl-t">${esc(p.title)}</span><span class="pl-s">${esc(p.summary || '')}</span></span>
        <span class="pl-go" aria-hidden="true">→</span>
      </a>
      ${p.sub ? `<div class="pl-sub"><span class="pl-sub-l" id="sub${i}">Case studies inside</span><ul aria-labelledby="sub${i}">${p.sub.map(s => `<li><a href="${esc(s.href)}">${esc(s.title)}</a></li>`).join('')}</ul></div>` : ''}
    </li>`).join('');

  /* ---------- list view: first four, then Show more / Show less ---------- */
  const LIMIT = 4, extra = [...list.children].slice(LIMIT);
  if (extra.length) {
    const more = document.createElement('button');
    more.type = 'button'; more.className = 'pl-more';
    more.setAttribute('aria-controls', 'plist');
    const setMore = open => {
      extra.forEach(li => { li.hidden = !open; });
      more.setAttribute('aria-expanded', String(open));
      more.innerHTML = open ? 'Show less' : `Show more <span>(${extra.length})</span>`;
    };
    setMore(false);
    more.addEventListener('click', () => {
      const open = more.getAttribute('aria-expanded') !== 'true';
      setMore(open);
      if (open) { const a = extra[0].querySelector('a'); if (a) a.focus(); }
    });
    list.after(more);
  }

  /* ---------- reels feed mode (no carousel on the page) ---------- */
  if (!document.getElementById('stage')) {
    const btn = document.getElementById('view-btn'), lbl = btn.querySelector('.lbl'), listWrap = document.getElementById('listview'), feed = document.getElementById('feed');
    const KEY = 'aa-view-feed';
    const setView = (v, save) => {
      const isList = v === 'list';
      feed.hidden = isList; listWrap.hidden = !isList;
      btn.setAttribute('aria-pressed', String(isList));
      lbl.textContent = isList ? 'Video view' : 'List view';
      btn.setAttribute('aria-label', isList ? 'Show projects as videos' : 'Show projects as a list');
      if (save) { try { localStorage.setItem(KEY, v); } catch (e) {} }
      document.dispatchEvent(new CustomEvent('feedview', { detail: { list: isList } }));
    };
    let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
    setView(saved || 'feed', false);
    btn.addEventListener('click', () => {
      const toList = btn.getAttribute('aria-pressed') !== 'true';
      setView(toList ? 'list' : 'feed', true);
      window.scrollTo(0, 0);
      (toList ? listWrap.querySelector('h2') : feed.querySelector('.reel:not([inert])')).focus({ preventScroll: true });
    });
    return;
  }

  /* ---------- carousel ---------- */
  const stage = document.getElementById('stage'), ring = document.getElementById('ring');
  const ROWS = 3, PER = PROJECTS.length;
  const cards = [];
  for (let r = 0; r < ROWS; r++) {
    for (let i = 0; i < PER; i++) {
      const p = PROJECTS[(i + r * 2) % PER];
      const el = document.createElement('a');
      el.className = 'card'; el.href = p.href;
      el.innerHTML = media(p) + `<span class="txt"><span class="meta">${esc(p.meta)}</span><span class="t">${esc(p.title)}</span></span><span class="dim"></span>`;
      if (r > 0) { el.setAttribute('aria-hidden', 'true'); el.tabIndex = -1; }
      ring.appendChild(el);
      cards.push({ el, dim: el.lastElementChild, row: r, base: (i / PER) * Math.PI * 2 + r * (Math.PI * 2 / PER) / ROWS, delay: (r * PER + i) * 45 });
    }
  }

  let R, W, H, GAP;
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    W = Math.max(120, Math.min(250, w * .145, h * .21)); H = W * 1.3; GAP = H * 1.08;
    R = Math.max(220, Math.min(w * .34, 640));
    stage.style.setProperty('--w', W + 'px'); stage.style.setProperty('--h', H + 'px');
  };
  new ResizeObserver(size).observe(stage); size();

  const osReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const a11y = () => (window.aaA11y ? window.aaA11y.get() : {});
  const reduced = () => osReduce.matches || !!a11y().motion;
  let rot = -1.4, vel = 0, auto = !reduced(), hover = false, visible = true, dragging = false;
  let tiltX = 0, tiltY = 0, mx = 0, my = 0, running = false;
  let t0 = performance.now();
  const SPEED = 0.0016;

  function frame(now) {
    const t = reduced() ? 1e6 : now - t0;
    if (!dragging) { if (auto && !hover && !reduced()) vel += (SPEED - vel) * .04; else vel *= .92; rot += vel; }
    const ease = 1 - Math.pow(1 - Math.min(1, t / 2200), 3);
    tiltX += (my - tiltX) * .05; tiltY += (mx - tiltY) * .05;
    ring.style.transform = `rotateX(${-7 + tiltX * -4}deg) rotateZ(${-4 + tiltY * 2}deg) rotateY(${tiltY * 6}deg)`;
    for (const c of cards) {
      const a = c.base + rot + (1 - ease) * (1.2 + c.row * .4);
      const s = Math.sin(a), co = Math.cos(a), rr = R * (0.55 + 0.45 * ease);
      c.el.style.transform = `translate3d(${s * rr}px,${(c.row - 1) * GAP + s * GAP * .12}px,${co * rr - rr * .35}px) rotateY(${s * 48}deg)`;
      c.el.style.zIndex = Math.round(1000 + co * 500);
      c.dim.style.opacity = (0.72 - ((co + 1) / 2) * 0.72).toFixed(3);
      c.el.style.opacity = Math.max(0, Math.min(1, (t - c.delay) / 600)).toFixed(3);
    }
    const settled = reduced() && Math.abs(vel) < 1e-4 && !dragging;
    if (visible && !settled && !stage.hidden) requestAnimationFrame(frame); else running = false;
  }
  const kick = () => { if (!running && visible && !stage.hidden) { running = true; requestAnimationFrame(frame); } };
  new IntersectionObserver(e => { visible = e[0].isIntersecting && !document.hidden; kick(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; kick(); });
  requestAnimationFrame(() => stage.classList.add('ready'));

  let lastX = 0, moved = 0;
  stage.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; moved = 0; vel = 0; stage.classList.add('drag'); kick(); });
  addEventListener('pointermove', e => {
    if (stage.hidden) return;
    const b = stage.getBoundingClientRect();
    mx = ((e.clientX - b.left) / b.width - .5) * 2; my = ((e.clientY - b.top) / b.height - .5) * 2;
    if (!reduced()) kick();
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    const d = dx / (R * 1.6); rot += d; vel = d;
  });
  const up = () => { dragging = false; stage.classList.remove('drag'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  stage.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  stage.addEventListener('dragstart', e => e.preventDefault());
  for (const c of cards) {
    const v = c.el.querySelector('video');
    c.el.addEventListener('pointerenter', () => { hover = true; if (v && !reduced()) v.play().catch(() => {}); });
    c.el.addEventListener('pointerleave', () => { hover = false; if (v) { v.pause(); v.currentTime = 0; } });
    c.el.addEventListener('focus', () => { hover = true; }); c.el.addEventListener('blur', () => { hover = false; });
  }

  const pp = document.getElementById('pp');
  const PAUSE = pp.innerHTML, PLAY = '<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3 1.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 3 1.5z"/></svg>';
  const setPP = () => { pp.innerHTML = auto ? PAUSE : PLAY; pp.setAttribute('aria-label', auto ? 'Pause rotation' : 'Play rotation'); };
  pp.addEventListener('click', () => { auto = !auto; setPP(); kick(); });
  setPP();
  if (matchMedia('(hover: none)').matches) document.getElementById('hint').textContent = 'Swipe to explore · tap a card to open';

  /* ---------- view toggle ---------- */
  const btn = document.getElementById('view-btn'), lbl = btn.querySelector('.lbl'), listWrap = document.getElementById('listview');
  const KEY = 'aa-view';
  function setView(v, save) {
    const isList = v === 'list';
    stage.hidden = isList; listWrap.hidden = !isList;
    btn.setAttribute('aria-pressed', String(isList));
    lbl.textContent = isList ? 'Carousel view' : 'List view';
    btn.setAttribute('aria-label', isList ? 'Show projects as a 3D carousel' : 'Show projects as a list');
    if (save) { try { localStorage.setItem(KEY, v); } catch (e) {} }
    if (!isList) { size(); kick(); }
  }
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  setView(saved || (reduced() ? 'list' : 'carousel'), false);
  btn.addEventListener('click', () => {
    const toList = btn.getAttribute('aria-pressed') !== 'true';
    setView(toList ? 'list' : 'carousel', true);
    (toList ? listWrap.querySelector('h2') : stage).focus({ preventScroll: false });
  });
  document.addEventListener('a11ychange', e => {
    auto = !e.detail.motion && !osReduce.matches; setPP();
    if (e.detail.motion && btn.getAttribute('aria-pressed') !== 'true') setView('list', false);
    kick();
  });
})();
