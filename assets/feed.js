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
    const pp = reel.querySelector('.r-pp'), snd = reel.querySelector('.r-snd'), big = reel.querySelector('.r-big'), bar = reel.querySelector('.r-prog i');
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
    v.addEventListener('timeupdate', () => { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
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

  /* play the reel that is mostly on screen */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const st = state.get(e.target);
      if (e.isIntersecting && e.intersectionRatio >= 0.6) {
        current = e.target;
        if (!st.v.getAttribute('preload') || st.v.preload === 'none') st.v.preload = 'auto';
        play(e.target, false);
        const next = reels[reels.indexOf(e.target) + 1];
        if (next) next.querySelector('video').preload = 'auto';
      } else if (!st.v.paused) st.v.pause();
    });
  }, { threshold: [0, 0.6] });
  reels.forEach(r => io.observe(r));
  document.addEventListener('visibilitychange', () => { if (document.hidden) reels.forEach(r => state.get(r).v.pause()); else if (current && !feed.hidden) play(current, false); });
  document.addEventListener('a11ychange', () => { if (reduced()) reels.forEach(r => state.get(r).v.pause()); });
  document.addEventListener('feedview', e => { if (e.detail.list) reels.forEach(r => state.get(r).v.pause()); });

  /* keyboard: up and down arrows move between reels */
  document.addEventListener('keydown', e => {
    if (feed.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t.closest && (t.closest('input,textarea,select,[contenteditable],.cp,details') || (t.tagName === 'VIDEO'))) return;
    const idx = current ? reels.indexOf(current) : -1;
    if ((e.key === 'ArrowDown' || e.key === 'j') && idx < reels.length - 1) {
      if (idx === -1 && window.scrollY > feed.offsetTop + feed.offsetHeight - 100) return;
      e.preventDefault(); reels[idx + 1].scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
    } else if ((e.key === 'ArrowUp' || e.key === 'k') && idx > 0) {
      e.preventDefault(); reels[idx - 1].scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
    }
  });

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

  /* deep link to a reel */
  if (location.hash && document.querySelector(location.hash + '.reel')) {
    requestAnimationFrame(() => document.querySelector(location.hash).scrollIntoView());
  }
})();
