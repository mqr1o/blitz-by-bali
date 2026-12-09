// Blitz FX settings panel. Every change is saved to chrome.storage.sync and pages update live.
const ALL = { origins: ['<all_urls>'] };
const save = (o) => chrome.storage.sync.set(o);

async function render() {
  const s = await BlitzFX.load();
  document.querySelectorAll('[data-key]').forEach((el) => { el.checked = !!s[el.dataset.key]; });
  document.querySelectorAll('[data-level]').forEach((b) => b.classList.toggle('on', +b.dataset.level === s.level));
  document.querySelector('.sub').classList.toggle('off', !s.anim);
  document.getElementById('dark').checked = s.dark && (await chrome.permissions.contains(ALL));
  const host = await currentHost();
  const row = document.getElementById('skiprow');
  row.hidden = !host || !s.dark;
  if (host) {
    document.getElementById('site').textContent = host;
    document.getElementById('skip').checked = s.darkSkip.includes(host);
  }
}

async function currentHost() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const u = new URL(tab.url);
    return /^https?:$/.test(u.protocol) ? u.hostname.replace(/^www\./, '') : '';
  } catch { return ''; }
}

document.querySelectorAll('[data-key]').forEach((el) =>
  el.addEventListener('change', () => save({ [el.dataset.key]: el.checked }).then(render)));
document.querySelectorAll('[data-level]').forEach((b) =>
  b.addEventListener('click', () => save({ level: +b.dataset.level }).then(render)));

document.getElementById('dark').addEventListener('change', async (e) => {
  if (e.target.checked) {
    const ok = await chrome.permissions.request(ALL);   // must run inside the click
    await save({ dark: ok });
  } else {
    await save({ dark: false });
  }
  render();
});

document.getElementById('skip').addEventListener('change', async (e) => {
  const host = await currentHost();
  const { darkSkip } = await BlitzFX.load();
  const next = e.target.checked ? [...new Set([...darkSkip, host])] : darkSkip.filter((h) => h !== host);
  save({ darkSkip: next });
});

render();
