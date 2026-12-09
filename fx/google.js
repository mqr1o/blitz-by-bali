// Blitz skin for the google.com homepage (only the homepage, not search results).
(() => {
  if (!['/', '/webhp'].includes(location.pathname)) return;

  const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number);

  // Google's class names are generated, so restyle by what elements look like instead.
  const recolor = (root) => {
    const q = document.querySelector('textarea[name="q"], input[name="q"]');
    for (const el of root.querySelectorAll('*')) {
      if (el.dataset.blitz || el.tagName === 'CANVAS') continue;
      el.dataset.blitz = '1';
      const cs = getComputedStyle(el);
      const [r, g, b, a = 1] = parse(cs.backgroundColor);
      if (r === undefined || a < 0.4) continue;
      const round = parseFloat(cs.borderTopLeftRadius) >= 8;
      // Works for Google's light and dark themes: every painted surface is replaced.
      if (b > r + 60 && b > 150) el.classList.add('blitz-gold');                   // Google-blue buttons
      else if (q && el.contains(q) && round) el.classList.add('blitz-box');         // the search box
      else if (round || el.getAttribute('role') === 'listbox') el.classList.add('blitz-chip');
      else el.style.setProperty('background-color', 'transparent', 'important');
    }
    for (const logo of root.querySelectorAll('img[alt="Google"][src*="googlelogo"], svg[aria-label="Google"]')) logo.classList.add('blitz-logo');
    // keep only the outermost search box highlighted
    const boxes = [...document.querySelectorAll('.blitz-box')];
    boxes.forEach((b) => { if (boxes.some((o) => o !== b && b.contains(o))) b.classList.remove('blitz-box'); });
  };

  const start = () => {
    // The skin is already dark: tell forced dark mode (same extension, same script world) to stay off.
    window.__blitzNoDark = true;
    document.getElementById('blitz-dark-style')?.remove();
    document.documentElement.classList.add('blitz-g');
    BlitzFX.start(document.body, { z: 0 });
    const mark = document.createElement('div');
    mark.id = 'blitz-g-mark';
    mark.textContent = 'BLITZ BY BALI';
    document.body.appendChild(mark);
    recolor(document);
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; recolor(document); });
    }).observe(document.body, { childList: true, subtree: true });
  };

  chrome.storage.sync.get({ google: true }, ({ google }) => {
    if (!google) return;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'sync' && c.google && c.google.newValue !== c.google.oldValue) location.reload();
  });
})();
