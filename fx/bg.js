// Keeps the forced dark mode script registered only while it is switched on and allowed.
const DARK = 'blitz-dark';
const ALL = { origins: ['<all_urls>'] };

async function syncDark() {
  const { dark } = await chrome.storage.sync.get({ dark: false });
  const allowed = await chrome.permissions.contains(ALL);
  const have = (await chrome.scripting.getRegisteredContentScripts({ ids: [DARK] })).length > 0;
  if (dark && allowed && !have) {
    await chrome.scripting.registerContentScripts([{
      id: DARK, matches: ['<all_urls>'], js: ['dark.js'], runAt: 'document_start', allFrames: true, persistAcrossSessions: true,
    }]);
    // reach tabs that are already open
    for (const tab of await chrome.tabs.query({})) {
      chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ['dark.js'] }).catch(() => {});
    }
  } else if ((!dark || !allowed) && have) {
    await chrome.scripting.unregisterContentScripts({ ids: [DARK] });
  }
}

chrome.runtime.onInstalled.addListener(syncDark);
chrome.runtime.onStartup.addListener(syncDark);
chrome.permissions.onAdded.addListener(syncDark);
chrome.permissions.onRemoved.addListener(syncDark);
chrome.storage.onChanged.addListener((c, area) => { if (area === 'sync' && 'dark' in c) syncDark(); });
