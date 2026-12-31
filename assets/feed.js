/* Reels feed: plays the reel in view, muted by default; likes, anonymous comments preview, share */
(function () {
  const feed = document.getElementById('feed');
  if (!feed) return;
  const reels = [...feed.querySelectorAll('.reel')];
  const root = document.documentElement;
  const header = document.querySelector('.site-h');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* header height drives the reel height */
  const setHH = () => root.style.setProperty('--hh', (header ? header.offsetHeight : 66) + 'px');
  setHH(); if (header && 'ResizeObserver' in window) new ResizeObserver(setHH).observe(header);

  /* motion: no autoplay when the person asked for less motion */
  const osReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => osReduce.matches || root.classList.contains('a11y-motion');
  root.classList.add('fx');   // entrance effects on the intro and drafts screens
  /* opening-screen card loops: play only while that screen shows, never with reduced motion */
  const ocV = [...document.querySelectorAll('.oc-v')];
  const cardVids = () => ocV.forEach(v => {
    if (idx === 0 && !feed.hidden && !reduced() && !document.hidden) { const pr = v.play(); if (pr) pr.catch(() => {}); }
    else v.pause();
  });
  document.addEventListener('visibilitychange', () => cardVids());
  if (osReduce.addEventListener) osReduce.addEventListener('change', () => cardVids());
  new MutationObserver(() => cardVids()).observe(root, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => cardVids()).observe(feed, { attributes: true, attributeFilter: ['hidden'] });

  const ICON = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
  };

  let soundOn = false, current = null;
  const state = new Map();

  reels.forEach((reel, i) => {
    const v = reel.querySelector('video');
    const pp = reel.querySelector('.r-pp'), snd = reel.querySelector('.r-snd'), big = reel.querySelector('.r-big');
    const st = { v, userPaused: false, gate: i === 0 };   // the first video waits for a click
    state.set(reel, st);
    const sync = () => {
      const playing = !v.paused;
      pp.innerHTML = playing ? ICON.pause : ICON.play;
      pp.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
      big.hidden = playing;
      reel.classList.toggle('gated', !!st.gate && !playing);
      snd.innerHTML = soundOn ? ICON.on : ICON.off;
      snd.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
      snd.setAttribute('aria-pressed', String(soundOn));
    };
    st.sync = sync;
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    const seek = reel.querySelector('.r-seek'), wrap = reel.querySelector('.r-seekwrap'), tlab = reel.querySelector('.r-time');
    const fmt = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    let scrubbing = false, wasPlaying = false;
    const showPos = (frac) => {
      seek.style.setProperty('--p', (frac * 100).toFixed(2) + '%');
      const t = frac * (v.duration || 0);
      tlab.textContent = fmt(t) + ' / ' + fmt(v.duration);
      seek.setAttribute('aria-valuetext', fmt(t) + ' of ' + fmt(v.duration));
    };
    v.addEventListener('timeupdate', () => { if (v.duration && !scrubbing) { const f = v.currentTime / v.duration; seek.value = Math.round(f * 1000); showPos(f); } });
    v.addEventListener('loadedmetadata', () => showPos(0));
    const startScrub = () => { if (scrubbing) return; scrubbing = true; wasPlaying = !v.paused; v.pause(); wrap.classList.add('drag'); };
    const endScrub = () => { if (!scrubbing) return; scrubbing = false; wrap.classList.remove('drag'); if (wasPlaying) { st.userPaused = false; play(reel, true); } };
    seek.addEventListener('pointerdown', startScrub);
    seek.addEventListener('input', () => { startScrub(); const f = seek.value / 1000; if (v.duration) v.currentTime = f * v.duration; showPos(f); });
    seek.addEventListener('change', endScrub);
    seek.addEventListener('pointerup', endScrub);
    seek.addEventListener('pointercancel', endScrub);
    seek.addEventListener('keyup', endScrub);
    const toggle = () => {
      if (st.gate) {   // first play of the opening video: start with the voiceover on
        st.gate = false; soundOn = true;
        reels.forEach(r => { const s2 = state.get(r); s2.v.muted = false; s2.sync(); });
      }
      if (v.paused) { st.userPaused = false; play(reel, true); } else { st.userPaused = true; v.pause(); }
    };
    /* touch: tapping the video shows the timeline for a few seconds */
    const media = reel.querySelector('.r-media');
    media.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; media.classList.add('ctl'); clearTimeout(st.ctlT); st.ctlT = setTimeout(() => { if (!wrap.classList.contains('drag')) media.classList.remove('ctl'); }, 3500); });
    pp.addEventListener('click', toggle);
    big.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    snd.addEventListener('click', () => {
      soundOn = !soundOn;
      reels.forEach(r => { const s = state.get(r); s.v.muted = !soundOn; s.sync(); });
      if (soundOn && v.paused) play(reel, true);
    });
    sync();
  });

  function play(reel, byUser) {
    const st = state.get(reel);
    if (!byUser && (st.userPaused || st.gate || reduced())) return;
    reels.forEach(r => { if (r !== reel) state.get(r).v.pause(); });
    st.v.muted = !soundOn;
    const p = st.v.play();
    if (p && p.catch) p.catch(() => { st.v.muted = true; soundOn = false; st.v.play().catch(() => {}); reels.forEach(r => state.get(r).sync()); });
  }

  /* Shorts-style paging: one gesture moves the whole screen to the next reel */
  const track = document.getElementById('track');
  const prevB = document.getElementById('r-prev'), nextB = document.getElementById('r-next');
  const slides = [...track.children];   // the opening screen, the video reels, then the thank-you screen
  const n = slides.length;
  let idx = 0, lockUntil = 0, inView = true;
  const H = () => feed.clientHeight;
  const place = () => { track.style.transform = `translate3d(0, ${-idx * H()}px, 0)`; };
  function go(i, instant) {
    i = Math.max(0, Math.min(n - 1, i));
    if (i === idx && !instant) return;
    const from = idx; idx = i; current = slides[idx].classList.contains('reel') ? slides[idx] : null;
    if (slides[idx].scrollHeight > slides[idx].clientHeight + 2) slides[idx].scrollTop = i >= from ? 0 : slides[idx].scrollHeight;
    arriveDrafts(from);
    try { sessionStorage.setItem('aa-reel', String(idx)); } catch (e) {}   // come back to the same reel
    if (instant) { track.classList.add('drag'); place(); track.offsetHeight; track.classList.remove('drag'); } else place();
    lockUntil = performance.now() + (reduced() ? 250 : 560);
    reels.forEach(r => { if (r !== current) state.get(r).v.pause(); });
    clearTimeout(go.a);
    const settle = () => slides.forEach((r, j) => { const off = j !== idx; if (r.inert !== off) { r.inert = off; r.setAttribute('aria-hidden', String(off)); } });
    slides.forEach((r, j) => r.classList.toggle('on', j === idx));
    if (instant) settle(); else go.a = setTimeout(settle, 460);
    const nx = slides[idx + 1]; if (nx && nx.classList.contains('reel')) nx.querySelector('video').preload = 'auto';
    setBg();
    prevB.disabled = idx === 0; nextB.disabled = idx === n - 1;
    feed.classList.toggle('at-intro', idx === 0 && !slides[0].classList.contains('reel'));
    cardVids();
    clearTimeout(go.t);
    const target = current;
    if (target && inView && !feed.hidden) go.t = setTimeout(() => { if (current === target) play(target, false); }, instant || reduced() ? 0 : 440);
  }
  const atTop = () => window.scrollY <= 2;

  /* Drafts wall: where it fits on screen, each scroll pins one more print; scrolling back takes them down.
     On phones (where the screen scrolls on its own) prints pin as they scroll into view. */
  const drS = document.getElementById('drafts');
  const drLi = drS ? [...drS.querySelectorAll('.dr-wall li')] : [];
  let placed = 0, drIO = null, drT = 0;
  const GROUP = 4;   // prints pinned per scroll
  const shownLi = () => drLi.filter(li => li.offsetParent !== null);
  const scrolls = el => { const o = getComputedStyle(el).overflowY; return (o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 2; };
  const stepMode = () => !!drS && !reduced() && !scrolls(drS);
  function setPlaced(k) {
    if (!drS) return;
    const v = shownLi(); placed = Math.max(0, Math.min(v.length, k));
    v.forEach((li, j) => { const on = j < placed; li.style.setProperty('--gd', (j % GROUP) * 0.09 + 's'); li.classList.toggle('in', on); const b = li.querySelector('.dr-c'); if (b) b.tabIndex = on ? 0 : -1; });
    drS.style.setProperty('--p', v.length ? placed / v.length : 1);
  }
  function arriveDrafts(from) {
    if (!drS) return;
    clearTimeout(drT);
    if (drIO) { drIO.disconnect(); drIO = null; }
    if (slides[idx] !== drS) return;
    if (reduced()) { setPlaced(drLi.length); return; }
    if (stepMode()) {
      if (idx > from) { setPlaced(0); drT = setTimeout(() => setPlaced(GROUP), 450); } else setPlaced(drLi.length);
    } else {
      setPlaced(0);
      drIO = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); const b = en.target.querySelector('.dr-c'); if (b) b.tabIndex = 0; } }), { root: drS, threshold: 0.35 });
      drLi.forEach(li => drIO.observe(li)); drS.style.setProperty('--p', 1);
    }
  }
  const cardsLeft = dir => slides[idx] === drS && stepMode() && (dir > 0 ? placed < shownLi().length : placed > 0);
  function step(dir) {
    if (cardsLeft(dir)) { setPlaced(dir > 0 ? placed + GROUP : Math.ceil(placed / GROUP) * GROUP - GROUP); return 'card'; }
    const to = idx + dir; if (to >= 0 && to <= n - 1) go(to);
    return 'slide';
  }

  /* Wheel and trackpad: one swipe = one reel. A swipe starts once enough distance builds up;
     after a move, the trackpad's momentum tail is ignored until the wheel goes quiet (160ms),
     unless a clearly new swipe starts on top of it once the slide has finished. */
  let wAcc = 0, wLocked = false, wLast = 0, wQuiet = 0, wAnimEnd = 0;
  feed.addEventListener('wheel', e => {
    if (!atTop() || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H() : 1;
    const d = e.deltaY * unit, dir = Math.sign(d);
    if (!dir) return;
    if (!wLocked && ((dir > 0 && idx === n - 1) || (dir < 0 && idx === 0))) return;   // let the page scroll on past the feed
    e.preventDefault();
    const now = performance.now(), mag = Math.abs(d);
    clearTimeout(wQuiet);
    wQuiet = setTimeout(() => { wLocked = false; wAcc = 0; wLast = 0; }, 160);
    if (wLocked) {
      const fresh = now > wAnimEnd && mag > Math.max(14, wLast * 1.8);
      wLast = mag;
      if (!fresh) return;
      wLocked = false; wAcc = 0;
    }
    wLast = mag;
    if (wAcc && Math.sign(wAcc) !== dir) wAcc = 0;
    wAcc += d;
    if (Math.abs(wAcc) >= 34) {
      wAcc = 0; wLocked = true;
      wAnimEnd = now + (step(dir) === 'card' ? 420 : (reduced() ? 200 : 480));
    }
  }, { passive: false });

  let ty0 = null, tt0 = 0, dragging = false, inner = null, cardSwipe = false;
  feed.addEventListener('touchstart', e => {
    if (!atTop() || e.touches.length > 1 || e.target.closest('.cp,.r-seek')) { ty0 = null; return; }
    ty0 = e.touches[0].clientY; tt0 = performance.now(); dragging = false; cardSwipe = false;
    const sc = slides[idx]; inner = sc && scrolls(sc) ? sc : null;   // screens taller than the phone scroll on their own first
  }, { passive: true });
  feed.addEventListener('touchmove', e => {
    if (ty0 === null) return;
    const dy = ty0 - e.touches[0].clientY;
    if (!dragging) {
      if (Math.abs(dy) < 6) return;
      if (inner && ((dy > 0 && inner.scrollTop + inner.clientHeight < inner.scrollHeight - 2) || (dy < 0 && inner.scrollTop > 2))) { ty0 = null; return; }
      if (cardsLeft(dy > 0 ? 1 : -1)) { cardSwipe = true; }
      else if ((dy > 0 && idx === n - 1) || (dy < 0 && idx === 0)) { ty0 = null; return; }
      dragging = true; if (!cardSwipe) track.classList.add('drag');
    }
    e.preventDefault();
    if (cardSwipe) return;
    track.style.transform = `translate3d(0, ${-idx * H() - dy}px, 0)`;
  }, { passive: false });
  feed.addEventListener('touchend', e => {
    if (ty0 === null) return;
    const dy = ty0 - (e.changedTouches[0] ? e.changedTouches[0].clientY : ty0), dt = performance.now() - tt0;
    track.classList.remove('drag'); ty0 = null;
    if (!dragging) return;
    dragging = false;
    if (cardSwipe) { cardSwipe = false; if (Math.abs(dy) > 24) step(dy > 0 ? 1 : -1); return; }
    const flick = Math.abs(dy) > 30 && dt < 300;
    if (Math.abs(dy) > H() * 0.18 || flick) go(idx + (dy > 0 ? 1 : -1)); else place();
  });

  prevB.addEventListener('click', () => step(-1));
  nextB.addEventListener('click', () => step(1));
  document.addEventListener('keydown', e => {
    if (feed.hidden || e.altKey || e.ctrlKey || e.metaKey || !atTop() || document.querySelector('dialog[open]')) return;
    const t = e.target;
    if (t.closest && t.closest('input,textarea,select,[contenteditable],.cp,details,button,a')) { if (!(e.key === 'ArrowDown' || e.key === 'ArrowUp')) return; if (t.closest('input,textarea,.cp')) return; }
    if ((e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'j') && (idx < n - 1 || cardsLeft(1))) { e.preventDefault(); step(1); }
    else if ((e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'k') && (idx > 0 || cardsLeft(-1))) { e.preventDefault(); step(-1); }
  });
  window.addEventListener('resize', () => { track.classList.add('drag'); place(); requestAnimationFrame(() => track.classList.remove('drag')); });

  /* pause when the feed is scrolled out of view or the tab is hidden */
  new IntersectionObserver(es => {
    inView = es[0].intersectionRatio >= 0.5; setBg();
    if (current && inView && !feed.hidden) play(current, false); else reels.forEach(r => state.get(r).v.pause());
  }, { threshold: [0, 0.5, 1] }).observe(feed);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reels.forEach(r => state.get(r).v.pause()); else if (current && inView && !feed.hidden) play(current, false); });
  document.addEventListener('a11ychange', () => { if (reduced()) reels.forEach(r => state.get(r).v.pause()); });
  document.addEventListener('feedview', e => { if (bgfx) bgfx.classList.toggle('list', e.detail.list); requestAnimationFrame(setBg); if (e.detail.list) reels.forEach(r => state.get(r).v.pause()); else requestAnimationFrame(() => go(idx, true)); });

  /* per-reel edge gradient behind the feed */
  const bgfx = document.getElementById('bgfx');
  const bgL = bgfx ? [...bgfx.querySelectorAll('.bg-l')] : [];
  const fl = document.getElementById('r-float'), fls = document.getElementById('r-floats'), tryB = document.getElementById('r-try');
  const setBg = () => {
    const ri = current ? reels.indexOf(current) : -1;   // intro, drafts and thank-you screens get a quiet background
    bgL.forEach((l, j) => l.classList.toggle('on', j === ri));
    if (bgfx) { bgfx.classList.toggle('list', feed.hidden); bgfx.classList.toggle('idle', !inView); bgfx.classList.toggle('quiet', !current); }
    if (fl) {
      const r = current || reels[0], cs = getComputedStyle(r);
      fl.href = r.dataset.case || fl.href;
      fl.setAttribute('aria-describedby', r.id + '-t');
      ['--g1', '--g2', '--glow'].forEach(k => fls.style.setProperty(k, cs.getPropertyValue(k).trim()));
      const rd = current ? current.dataset : {}, tryU = rd.try;
      if (tryB) {
        tryB.hidden = !tryU || feed.hidden;
        if (tryU) {
          tryB.href = tryU;
          tryB.querySelector('.r-try-l').textContent = rd.tryLabel || 'Try it';
          const ext = rd.tryExt !== '0';   // second buttons open in a new tab
          if (ext) { tryB.target = '_blank'; tryB.rel = 'noopener'; } else { tryB.removeAttribute('target'); tryB.removeAttribute('rel'); }
          tryB.querySelector('.r-try-x').textContent = ext ? ' (opens in a new tab)' : '';
          tryB.setAttribute('aria-describedby', current.id + '-t');
        }
      }
      const off = feed.hidden || !current;
      fls.classList.toggle('off', off);
      if (off) fl.setAttribute('tabindex', '-1'); else fl.removeAttribute('tabindex');
    }
  };

  let start = location.hash ? slides.findIndex(r => '#' + r.id === location.hash) : -1;
  if (start < 0) { try { const s = parseInt(sessionStorage.getItem('aa-reel'), 10); if (s >= 0 && s < n) start = s; } catch (e) {} }
  go(start > 0 ? start : 0, true);

  /* opening screen: "Video" jumps to that project's reel and moves focus there */
  feed.addEventListener('click', e => {
    const a = e.target.closest('[data-go]'); if (!a) return;
    const t = document.getElementById(a.dataset.go), j = slides.indexOf(t);
    if (j < 0) return;
    e.preventDefault(); go(j);
    setTimeout(() => { const b = t.querySelector('.r-big:not([hidden])') || t.querySelector('.r-pp'); if (b) b.focus({ preventScroll: true }); }, reduced() ? 260 : 480);
  });

})();
