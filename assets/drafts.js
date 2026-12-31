/* "From messy to polished": open any draft full size, flip with arrows or swipe */
(function () {
  const lb = document.getElementById('dr-lb');
  if (!lb || typeof lb.showModal !== 'function') return;
  const D = [
    ['wireframe-1', 'Wireframe 1', 'Low-fi'], ['wireframe-4', 'Wireframe 4', 'Low-fi'],
    ['interaction-1', 'Interaction study 1', 'Low-fi'], ['interaction-2', 'Interaction study 2', 'Low-fi'],
    ['conflict', 'Conflict view', 'Hi-fi'], ['check-in', 'Check-in 1.0', 'Hi-fi'],
    ['b2b-card-view', 'B2B shipments, card view', 'Hi-fi'], ['shipments-dark', 'Shipments in dark mode', 'Hi-fi'],
    ['filters', 'Order filters', 'Hi-fi'], ['market-store-amazon', 'Market stores', 'Hi-fi'],
    ['buying-tool', 'Buying tool', 'Hi-fi'], ['products-publishing', 'Publishing to marketplaces', 'Hi-fi'],
    ['buying-analytics', 'Buying team analytics', 'Hi-fi'], ['create-bundle', 'Create a bundle', 'Hi-fi'],
    ['product-page', 'Product page', 'Hi-fi'], ['macbook-29', 'Website hero', 'Hi-fi']
  ];
  const img = document.getElementById('dr-img'), cap = document.getElementById('dr-cap');
  let i = 0, opener = null;
  const src = k => '/assets/drafts/' + String(k + 1).padStart(2, '0') + '-' + D[k][0] + '.webp';
  const show = k => {
    i = (k + D.length) % D.length;
    img.src = src(i);
    img.alt = 'Draft ' + (i + 1) + ' of ' + D.length + ': ' + D[i][1] + ', ' + D[i][2] + ' design that never shipped';
    cap.innerHTML = '';
    const n = document.createElement('span'); n.className = 'dr-n'; n.textContent = (i + 1) + ' / ' + D.length;
    const t = document.createElement('span'); t.textContent = D[i][1];
    const s = document.createElement('em'); s.textContent = D[i][2];
    cap.append(n, t, s);
    new Image().src = src((i + 1) % D.length);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.dr-c,.dr-open'); if (!b) return;
    opener = b; show(+b.dataset.i || 0); lb.showModal();
    lb.querySelector('.dr-next').focus();
  });
  lb.querySelector('.dr-prev').addEventListener('click', () => show(i - 1));
  lb.querySelector('.dr-next').addEventListener('click', () => show(i + 1));
  lb.querySelector('.dr-x').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    e.stopPropagation();
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1);
  });
  lb.addEventListener('close', () => { if (opener) opener.focus({ preventScroll: true }); });
})();
