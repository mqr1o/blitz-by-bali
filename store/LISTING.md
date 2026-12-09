# Chrome Web Store listings

Upload at https://chrome.google.com/webstore/devconsole. A developer account costs a one-time US$5 fee, which you pay yourself.
Each zip in `dist/` is a separate item: the store does not allow a theme and an extension in one package.

---

## 1. Blitz by BALI (theme)

- **Package:** `dist/blitz-by-bali-theme-1.0.0.zip`
- **Category:** Themes
- **Language:** English
- **Short description** (from the manifest): Black-and-gold browser theme from Blitz Enterprises: gold matrix rain, a storm cloud and the BALI ridgeline.
- **Detailed description:**

  Blitz by BALI turns your browser black and gold.

  • Black window frame with faint gold matrix rain and the BALI ridgeline from aanshbali.com
  • Gold tab text, gold toolbar icons and gold bookmarks
  • Dark omnibox and toolbar that stay easy to read
  • New tab background with the BALI storm scene (browsers that show theme backgrounds)

  Want the animated version? Add the companion extension, Blitz by BALI FX, for live matrix rain, lightning and the moving ridgeline on your new tab, plus forced dark mode for every site.

  BALI · Blitz Enterprises

- **Screenshots (1280×800):** `store/theme/screenshot-1-google.png`, `store/theme/screenshot-2-frame.png`
- **Small promo tile (440×280):** `store/theme/promo-small-440x280.png`
- **Marquee (1400×560, optional):** `store/theme/promo-marquee-1400x560.png`
- **Privacy tab:** "This item does not collect or use user data."

---

## 2. Blitz by BALI FX (extension)

- **Package:** `dist/blitz-by-bali-fx-1.0.0.zip`
- **Category:** a customization category such as "Functionality & UI" (pick the closest one the dashboard offers)
- **Short description** (from the manifest): Animated black-and-gold new tab, forced dark mode for any site, and a Blitz google.com homepage. Companion to the Blitz by BALI theme.
- **Detailed description:**

  The animated half of Blitz by BALI.

  ANIMATIONS
  • Live gold matrix rain, drifting storm clouds, lightning strikes and the BALI ridgeline wave
  • One master switch, LOW or STORM strength, and separate switches for each effect
  • Battery saver (30 fps). Effects pause in background tabs and respect Reduce Motion

  FORCED DARK MODE
  • Makes light websites dark, even ones with no dark theme of their own
  • Photos and video keep their real colors. Already-dark sites are left alone
  • Leave any single site as it is with one switch

  BLITZ GOOGLE HOMEPAGE
  • Gold rain and storm behind the google.com homepage, with a gold search box

  NEW TAB
  • BALI masthead, a gold clock and a search box that uses your default search engine

  No data collection, no analytics, no network requests.

  BALI · Blitz Enterprises

- **Screenshots (1280×800):** `store/fx/screenshot-1-google.png`, `store/fx/screenshot-2-dark-mode.png`, `store/fx/screenshot-3-settings.png`
- **Small promo tile (440×280):** `store/fx/promo-small-440x280.png`

### Privacy tab (required)

- **Single purpose:** Restyles the browser in the black-and-gold Blitz by BALI look: an animated new tab page, a dark version of websites and a restyled google.com homepage.
- **Permission justifications:**
  - `storage`: saves the user's effect, dark-mode and Google-skin switches.
  - `scripting`: registers the forced dark mode script only after the user turns dark mode on, and removes it when they turn it off.
  - `search`: the new tab search box sends the typed text to the user's default search engine.
  - `activeTab`: reads the current site's name so the user can leave that one site undarkened.
  - Host permission `https://www.google.com/*`: restyles the google.com homepage (search results are not changed).
  - Optional host permission `<all_urls>`: requested only when the user turns on "Force dark mode on every site", so the dark style can be applied to every page.
- **Remote code:** No, the extension does not use remote code.
- **Data usage:** collects none of the listed data types. Tick the three certification boxes.
- **Privacy policy URL:** link to `PRIVACY.md` on GitHub once the repository is public.

### Review notes

Broad host permissions (the dark mode `<all_urls>`) can lengthen review. They are optional and requested only on use, which reviewers prefer.
