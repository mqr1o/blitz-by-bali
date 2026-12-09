// Blitz new tab: effects backdrop, clock, and a search box that uses the browser's default search engine.
BlitzFX.start(document.body, { z: 0 });

const clock = document.getElementById('clock'), date = document.getElementById('date');
const tick = () => {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
  date.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
};
tick();
setInterval(tick, 1000);

document.getElementById('search').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = document.getElementById('q').value.trim();
  if (text) chrome.search.query({ text, disposition: 'CURRENT_TAB' });
});
