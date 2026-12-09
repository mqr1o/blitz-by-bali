// Forced dark mode for any site, including ones with no dark theme of their own.
// Inverts the page, then inverts pictures and video back so they keep their real colours.
// Pages that are already dark are left alone.
(() => {
  if (window.__blitzDark) return;
  window.__blitzDark = true;
  if (!/^https?:$/.test(location.protocol)) return;

  const ID = 'blitz-dark-style';
  const CSS = `
    html { filter: invert(0.92) hue-rotate(180deg) !important; background: #fff !important; }
    img, video, picture, canvas, iframe, embed, object, svg image,
    [style*="background-image"], [style*="background: url"], [style*="background:url"] {
      filter: invert(1) hue-rotate(180deg) !important;
    }
    picture img, [style*="background-image"] img { filter: none !important; }
  `;
  const host = location.hostname.replace(/^www\./, '');
  let on = false;

  const add = () => {
    if (window.__blitzNoDark || document.getElementById(ID)) return;   // Blitz Google skin is active
    const s = document.createElement('style');
    s.id = ID;
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  };
  const remove = () => document.getElementById(ID)?.remove();

  // Luminance of the colour the page paints behind its content, ignoring our own filter.
  const pageIsDark = () => {
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (!m) continue;
      const [r, g, b, a = 1] = m.map(Number);
      if (a < 0.5) continue;
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.4;
    }
    return false;
  };

  const check = () => {
    if (!on) return;
    remove();                     // measure the page's own colours
    if (!pageIsDark()) add();
  };

  const apply = ({ dark, darkSkip = [] }) => {
    on = dark && !darkSkip.includes(host);
    if (!on) return remove();
    add();                        // early, to avoid a white flash
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check, { once: true });
    else check();
    addEventListener('load', check, { once: true });
  };

  chrome.storage.sync.get({ dark: false, darkSkip: [] }, apply);
  chrome.storage.onChanged.addListener((_, area) => {
    if (area === 'sync') chrome.storage.sync.get({ dark: false, darkSkip: [] }, apply);
  });
})();
