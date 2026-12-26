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
    const st = { v, userPaused: false };
    state.set(reel, st);
    const sync = () => {
      const playing = !v.paused;
      pp.innerHTML = playing ? ICON.pause : ICON.play;
      pp.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
      big.hidden = playing;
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
      if (v.paused) { st.userPaused = false; play(reel, true); } else { st.userPaused = true; v.pause(); }
    };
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
    if (!byUser && (st.userPaused || reduced())) return;
    reels.forEach(r => { if (r !== reel) state.get(r).v.pause(); });
    st.v.muted = !soundOn;
    const p = st.v.play();
    if (p && p.catch) p.catch(() => { st.v.muted = true; soundOn = false; st.v.play().catch(() => {}); reels.forEach(r => state.get(r).sync()); });
  }

  /* Shorts-style paging: one gesture moves the whole screen to the next reel */
  const track = document.getElementById('track');
  const prevB = document.getElementById('r-prev'), nextB = document.getElementById('r-next');
  const n = reels.length;
  let idx = 0, lockUntil = 0, lastWheel = 0, inView = true;
  const H = () => feed.clientHeight;
  const place = () => { track.style.transform = `translate3d(0, ${-idx * H()}px, 0)`; };
  function go(i, instant) {
    i = Math.max(0, Math.min(n - 1, i));
    if (i === idx && !instant) return;
    idx = i; current = reels[idx];
    if (instant) { track.classList.add('drag'); place(); track.offsetHeight; track.classList.remove('drag'); } else place();
    lockUntil = performance.now() + (reduced() ? 250 : 560);
    reels.forEach((r, j) => { if (j !== idx) state.get(r).v.pause(); });
    clearTimeout(go.a);
    const settle = () => reels.forEach((r, j) => { const off = j !== idx; if (r.inert !== off) { r.inert = off; r.setAttribute('aria-hidden', String(off)); } });
    if (instant) settle(); else go.a = setTimeout(settle, 460);
    const nx = reels[idx + 1]; if (nx) nx.querySelector('video').preload = 'auto';
    prevB.disabled = idx === 0; nextB.disabled = idx === n - 1;
    clearTimeout(go.t);
    const target = current;
    if (inView && !feed.hidden) go.t = setTimeout(() => { if (current === target) play(target, false); }, instant || reduced() ? 0 : 440);
  }
  const atTop = () => window.scrollY <= 2;

  feed.addEventListener('wheel', e => {
    if (!atTop() || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const dir = Math.sign(e.deltaY); if (!dir) return;
    if ((dir > 0 && idx === n - 1) || (dir < 0 && idx === 0)) return;   // let the page scroll on past the feed
    e.preventDefault();
    const now = performance.now(), gap = now - lastWheel; lastWheel = now;
    if (now < lockUntil) { if (gap < 90) lockUntil = Math.max(lockUntil, now + 140); return; }  // swallow trackpad momentum
    if (Math.abs(e.deltaY) < 3) return;
    go(idx + dir);
  }, { passive: false });

  let ty0 = null, tt0 = 0, dragging = false;
  feed.addEventListener('touchstart', e => {
    if (!atTop() || e.touches.length > 1 || e.target.closest('.cp,.r-seek')) { ty0 = null; return; }
    ty0 = e.touches[0].clientY; tt0 = performance.now(); dragging = false;
  }, { passive: true });
  feed.addEventListener('touchmove', e => {
    if (ty0 === null) return;
    const dy = ty0 - e.touches[0].clientY;
    if (!dragging) {
      if (Math.abs(dy) < 6) return;
      if ((dy > 0 && idx === n - 1) || (dy < 0 && idx === 0)) { ty0 = null; return; }
      dragging = true; track.classList.add('drag');
    }
    e.preventDefault();
    track.style.transform = `translate3d(0, ${-idx * H() - dy}px, 0)`;
  }, { passive: false });
  feed.addEventListener('touchend', e => {
    if (ty0 === null) return;
    const dy = ty0 - (e.changedTouches[0] ? e.changedTouches[0].clientY : ty0), dt = performance.now() - tt0;
    track.classList.remove('drag'); ty0 = null;
    if (!dragging) return;
    dragging = false;
    const flick = Math.abs(dy) > 30 && dt < 300;
    if (Math.abs(dy) > H() * 0.18 || flick) go(idx + (dy > 0 ? 1 : -1)); else place();
  });

  prevB.addEventListener('click', () => go(idx - 1));
  nextB.addEventListener('click', () => go(idx + 1));
  document.addEventListener('keydown', e => {
    if (feed.hidden || e.altKey || e.ctrlKey || e.metaKey || !atTop()) return;
    const t = e.target;
    if (t.closest && t.closest('input,textarea,select,[contenteditable],.cp,details,button,a')) { if (!(e.key === 'ArrowDown' || e.key === 'ArrowUp')) return; if (t.closest('input,textarea,.cp')) return; }
    if ((e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'j') && idx < n - 1) { e.preventDefault(); go(idx + 1); }
    else if ((e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'k') && idx > 0) { e.preventDefault(); go(idx - 1); }
  });
  window.addEventListener('resize', () => { track.classList.add('drag'); place(); requestAnimationFrame(() => track.classList.remove('drag')); });

  /* pause when the feed is scrolled out of view or the tab is hidden */
  new IntersectionObserver(es => {
    inView = es[0].intersectionRatio >= 0.5;
    if (inView && !feed.hidden) play(current, false); else reels.forEach(r => state.get(r).v.pause());
  }, { threshold: [0, 0.5, 1] }).observe(feed);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reels.forEach(r => state.get(r).v.pause()); else if (inView && !feed.hidden) play(current, false); });
  document.addEventListener('a11ychange', () => { if (reduced()) reels.forEach(r => state.get(r).v.pause()); });
  document.addEventListener('feedview', e => { if (e.detail.list) reels.forEach(r => state.get(r).v.pause()); else requestAnimationFrame(() => go(idx, true)); });

  const start = location.hash ? reels.findIndex(r => '#' + r.id === location.hash) : -1;
  current = reels[0]; go(start > 0 ? start : 0, true);

  /* likes: kept on this device for now */
  const likes = store.get('aa-likes', {});
  reels.forEach(reel => {
    const b = reel.querySelector('.r-like'), id = reel.id, lbl = b.querySelector('.lb');
    const set = on => { b.setAttribute('aria-pressed', String(on)); lbl.textContent = on ? 'Liked' : 'Like'; };
    set(!!likes[id]);
    b.addEventListener('click', () => { likes[id] = !likes[id]; store.set('aa-likes', likes); set(likes[id]); });
  });

  /* share */
  const toast = document.getElementById('toast');
  let tt;
  const say = msg => { toast.textContent = msg; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => { toast.hidden = true; }, 2200); };
  reels.forEach(reel => {
    reel.querySelector('.r-share').addEventListener('click', async () => {
      const url = location.origin + location.pathname + '#' + reel.id;
      const title = reel.querySelector('.r-t').textContent;
      if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(url); say('Link copied'); } catch (e) { say(url); }
    });
  });

  /* anonymous names, Reddit style */
  const ADJ = ['amber', 'brisk', 'calm', 'copper', 'dewy', 'gentle', 'golden', 'lunar', 'misty', 'quiet', 'rapid', 'silver', 'sunny', 'velvet', 'wild', 'witty'];
  const NOUN = ['heron', 'otter', 'maple', 'pixel', 'falcon', 'fern', 'comet', 'harbour', 'lynx', 'meadow', 'orchid', 'pebble', 'robin', 'thistle', 'willow', 'wren'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const newName = () => `u/${pick(ADJ)}-${pick(NOUN)}-${String(Math.floor(Math.random() * 90) + 10)}`;
  let me = store.get('aa-anon', null); if (!me) { me = newName(); store.set('aa-anon', me); }

  /* comments preview panel */
  const cp = document.getElementById('cp'), back = document.getElementById('cp-back');
  const cpTitle = document.getElementById('cp-for'), cpList = document.getElementById('cp-list'), cpMe = document.getElementById('cp-me-name');
  const cpLbl = document.getElementById('cp-lbl'), cpIn = document.getElementById('cp-in'), cpForm = document.getElementById('cp-f');
  const comments = store.get('aa-comments', {});
  let openFor = null, opener = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function renderComments() {
    const list = comments[openFor] || [];
    cpMe.textContent = me; cpLbl.textContent = 'Comment as ' + me;
    cpList.innerHTML = list.length ? list.map(c => `<li><span class="who">${esc(c.n)}</span><span class="when">only visible to you</span><br>${esc(c.t)}</li>`).join('')
      : '<li class="cp-empty">No comments yet. Comments are in preview: yours stay on this device until they go live.</li>';
  }
  function openCp(reel, btn) {
    openFor = reel.id; opener = btn;
    cpTitle.textContent = reel.querySelector('.r-t').textContent;
    renderComments(); cp.hidden = false; back.hidden = false;
    document.getElementById('cp-x').focus();
  }
  function closeCp() { cp.hidden = true; back.hidden = true; if (opener) opener.focus(); }
  reels.forEach(reel => { const b = reel.querySelector('.r-com'); b.addEventListener('click', () => openCp(reel, b)); });
  document.getElementById('cp-x').addEventListener('click', closeCp);
  back.addEventListener('click', closeCp);
  document.getElementById('cp-new').addEventListener('click', () => { me = newName(); store.set('aa-anon', me); renderComments(); });
  cpForm.addEventListener('submit', e => {
    e.preventDefault();
    const t = cpIn.value.trim(); if (!t) return;
    (comments[openFor] = comments[openFor] || []).push({ n: me, t: t.slice(0, 500) });
    store.set('aa-comments', comments); cpIn.value = ''; renderComments();
  });
  cp.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeCp(); }
    if (e.key === 'Tab') {
      const f = [...cp.querySelectorAll('button,input')].filter(x => !x.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

})();
