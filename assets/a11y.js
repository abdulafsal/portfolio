/* Accessibility panel for abdulafsal.com.
   Settings are saved on this device only (localStorage). */
(function () {
  var KEY = 'aa-a11y';
  var root = document.documentElement;
  var state = { text: 'md', contrast: false, motion: false, font: false, links: false, spacing: false };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function loadFont() {
    if (document.getElementById('a11y-font-css')) return;
    var l = document.createElement('link');
    l.id = 'a11y-font-css'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap';
    document.head.appendChild(l);
  }
  function apply() {
    root.classList.toggle('a11y-text-lg', state.text === 'lg');
    root.classList.toggle('a11y-text-xl', state.text === 'xl');
    root.classList.toggle('a11y-contrast', !!state.contrast);
    root.classList.toggle('a11y-motion', !!state.motion);
    root.classList.toggle('a11y-font', !!state.font);
    root.classList.toggle('a11y-links', !!state.links);
    root.classList.toggle('a11y-spacing', !!state.spacing);
    if (state.font) loadFont();
    if (state.motion) document.querySelectorAll('video[autoplay]').forEach(function (v) { v.pause(); });
    document.dispatchEvent(new CustomEvent('a11ychange', { detail: Object.assign({}, state) }));
  }
  apply();

  var TOGGLES = [
    ['contrast', 'High contrast', 'Pure black background, brighter text and borders'],
    ['motion', 'Reduce motion', 'Stops the 3D carousel and animations, and opens projects as a list'],
    ['font', 'Readable font', 'Switches to Atkinson Hyperlegible, designed for low vision'],
    ['links', 'Underline links', 'Makes every link easy to spot'],
    ['spacing', 'Text spacing', 'More space between lines, letters and words']
  ];

  function build() {
    var d = document.createElement('div');
    d.className = 'a11y-dlg'; d.id = 'a11y-dlg';
    d.innerHTML =
      '<div class="a11y-p" role="dialog" aria-modal="true" aria-labelledby="a11y-t">' +
      '<button class="a11y-x" type="button" aria-label="Close accessibility options">×</button>' +
      '<h2 id="a11y-t">Accessibility</h2>' +
      '<p class="sub">Adjust this site to suit you. Your choices are saved on this device.</p>' +
      '<fieldset><legend>Text size</legend><div class="seg">' +
      '<button type="button" data-text="md">Default</button><button type="button" data-text="lg">Large</button><button type="button" data-text="xl">Larger</button>' +
      '</div></fieldset>' +
      '<fieldset><legend>Display</legend>' +
      TOGGLES.map(function (t) {
        return '<button type="button" class="tog" role="switch" data-k="' + t[0] + '"><span>' + t[1] + '<span class="k">' + t[2] + '</span></span><span class="sw" aria-hidden="true"></span></button>';
      }).join('') +
      '</fieldset>' +
      '<div class="always"><p class="lg">Always on</p><ul>' +
      '<li>Every page works with a keyboard, with a visible focus ring and a "Skip to content" link</li>' +
      '<li>Headings, landmarks and labels for screen readers</li>' +
      '<li>Text descriptions (alt text) on images and charts</li>' +
      '<li>Projects in a plain list as well as the 3D carousel</li>' +
      '<li>Follows your device\'s reduced-motion setting</li>' +
      '<li>Text and background colours meet WCAG AA contrast</li>' +
      '</ul></div>' +
      '<div class="row"><button type="button" class="tog" style="width:auto;margin:0" data-reset>Reset all</button><a href="/accessibility/">Full accessibility statement</a></div>' +
      '</div>';
    document.body.appendChild(d);
    return d;
  }

  function sync(d) {
    d.querySelectorAll('[data-text]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.text === state.text)); });
    d.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-checked', String(!!state[b.dataset.k])); });
  }

  function init() {
    var btn = document.getElementById('a11y-btn');
    if (!btn) return;
    var d = null, last = null;
    function focusables() { return d.querySelectorAll('button, a[href]'); }
    function close() { d.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); (last || btn).focus(); }
    function open() {
      if (!d) {
        d = build();
        d.addEventListener('click', function (e) {
          if (e.target === d) return close();
          var t = e.target.closest('button'); if (!t) return;
          if (t.classList.contains('a11y-x')) return close();
          if (t.dataset.text) state.text = t.dataset.text;
          else if (t.dataset.k) state[t.dataset.k] = !state[t.dataset.k];
          else if (t.hasAttribute('data-reset')) state = { text: 'md', contrast: false, motion: false, font: false, links: false, spacing: false };
          else return;
          save(); apply(); sync(d);
        });
        d.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') { e.preventDefault(); close(); }
          if (e.key === 'Tab') {
            var f = focusables(), first = f[0], lastEl = f[f.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
            else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
          }
        });
      }
      last = document.activeElement;
      sync(d); d.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
      d.querySelector('.a11y-x').focus();
    }
    btn.addEventListener('click', function (e) { e.preventDefault(); (d && d.classList.contains('open')) ? close() : open(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.aaA11y = { get: function () { return Object.assign({}, state); } };
})();

/* "Back" goes to the page the visitor came from on this site; with no such page, to the homepage */
(() => {
  let ref = null;
  try { const u = new URL(document.referrer); if (u.origin === location.origin && u.pathname !== location.pathname) ref = u; } catch (e) {}
  document.querySelectorAll('a.back-l').forEach(a => {
    const sr = a.querySelector('.sr'); if (sr) sr.textContent = ref ? ' to the previous page' : ' to all projects';
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a.back-l');
    if (!a || !ref || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    if (history.length > 1) { e.preventDefault(); history.back(); }
  });
})();
