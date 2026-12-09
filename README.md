# Blitz by BALI

Black-and-gold look for Brave (and any Chromium browser), from **BALI · Blitz Enterprises**.

Two parts, because a browser theme can only hold colors and pictures:

| Folder | What it is |
| --- | --- |
| `theme/` | **Blitz by BALI**: the theme. Black window frame with faint gold matrix rain and the BALI ridgeline, gold tab text and toolbar icons. |
| `fx/` | **Blitz by BALI FX**: the companion extension. Animated new tab, effect switches, forced dark mode and a Blitz google.com homepage. |

## Blitz by BALI FX

Click the **FX** button in the toolbar (or on the new tab page) to open the settings panel.

- **Animations**: one master switch, plus LOW / STORM strength and separate switches for matrix numbers, clouds, lightning and the ridgeline wave.
- **Battery saver**: caps effects at 30 fps and draws fewer columns and lines. Effects always pause in background tabs, and stay still when macOS *Reduce Motion* is on.
- **Force dark mode on every site**: makes light sites dark, even ones with no dark theme. Pictures and video keep their real colors, and sites that are already dark are left alone. Brave asks once for permission to change pages on all sites. A per-site switch leaves the current site as it is.
- **Blitz google.com homepage**: gold rain, clouds and wave behind the google.com homepage, with a gold search box and links. Search results pages are not changed.
- **New tab**: BALI masthead, a gold clock and a search box that uses your default search engine. Brave asks "Did you mean to change this page?" the first time; choose **Keep it**.

Settings are saved in browser sync storage, and open pages update right away.

## Install from source (Brave)

1. Open `brave://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the `theme` folder.
3. Click **Load unpacked** again and choose the `fx` folder.

Brave's own new tab page ignores theme backgrounds. Use the FX extension's new tab, or set `store/wallpaper-3840x2160.png` as a custom background in Brave's new tab settings.

## Rebuild the artwork and packages

```bash
python3 tools/make_images.py        # theme images, wallpaper, store tiles (needs Pillow, macOS fonts)
./tools/package.sh                  # dist/*.zip for the Chrome Web Store
```

The 128 px icon comes from `tools/make_icon.swift` (the BALI app's cloud-and-bolt icon):

```bash
swiftc -O tools/make_icon.swift -o /tmp/make_icon && /tmp/make_icon /tmp/icons
```

## Privacy

Neither extension collects, sends or sells any data. See [PRIVACY.md](PRIVACY.md).

---

BALI · Blitz Enterprises · [aanshbali.com](https://aanshbali.com)
