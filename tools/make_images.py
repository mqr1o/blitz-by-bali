"""Draws the Blitz by BALI theme images: frame, new-tab background, wallpaper and store art.

Run from the project root:  python3 tools/make_images.py
Needs Pillow. Uses macOS system fonts (Hiragino, Menlo, Avenir Next).
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "theme" / "images"
STORE = ROOT / "store"

BG = (5, 5, 5)
PANEL = (18, 17, 16)
GOLD = (212, 175, 55)
SOFT = (240, 207, 106)
TEXT = (247, 242, 230)
MUTED = (179, 170, 150)

FONTS = "/System/Library/Fonts/"
KATAKANA = "アイウエオカキクケコサシスセソタチツテト"
LATIN = "0123456789BALI"


def font(name, size, index=0):
    return ImageFont.truetype(FONTS + name, size, index=index)


def avenir(size, heavy=True):
    # Avenir Next.ttc: index 8 is Heavy, 2 is Demi Bold on current macOS.
    return font("Avenir Next.ttc", size, 8 if heavy else 2)


def rain(img, cell, strength, seed, top_fade=False, bottom_fade=True):
    """Gold matrix rain columns, brightest at each head."""
    rnd = random.Random(seed)
    W, H = img.size
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    kata = font("Hiragino Sans GB.ttc", int(cell * 0.85))
    mono = font("Menlo.ttc", int(cell * 0.85), 1)
    for col in range(math.ceil(W / cell)):
        if rnd.random() < 0.35:
            continue
        head = rnd.uniform(-0.2, 1.2) * H
        length = rnd.randint(6, 22)
        for k in range(length):
            y = head - k * cell
            if y < -cell or y > H:
                continue
            a = strength * (1 - k / length)
            if bottom_fade:
                a *= max(0.0, 1 - (y / H) ** 2 * 0.8)
            if top_fade:
                a *= min(1.0, max(0.0, y / (H * 0.3)))
            ch = rnd.choice(KATAKANA + LATIN)
            f = kata if ch in KATAKANA else mono
            colour = (255, 236, 170) if k == 0 else GOLD
            d.text((col * cell, y), ch, font=f, fill=colour + (int(255 * a),))
    glow = layer.filter(ImageFilter.GaussianBlur(cell * 0.25))
    img.alpha_composite(glow)
    img.alpha_composite(layer)


def peak(u):
    return (math.exp(-(((u - 0.72) / 0.16) ** 2)) + math.exp(-(((u - 0.38) / 0.12) ** 2)) * 0.7
            + math.exp(-(((u - 0.1) / 0.1) ** 2)) * 0.4)


def ridgeline(img, box, rows, t=1.7, width=1.2, boost=1.0):
    """The stacked mountain contour lines from aanshbali.com, drawn 2x then scaled down."""
    x0, y0, x1, y1 = box
    W, H = x1 - x0, y1 - y0
    s = 2
    layer = Image.new("RGBA", (W * s, H * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    step = 6
    for i in range(rows):
        base = H * 0.28 + i * (H * 0.72 / rows)
        amp = H * 0.26 * (1 - (i / rows) * 0.55)
        a = min(1.0, (0.07 + (i / rows) * 0.3) * boost)
        pts = []
        for x in range(0, W + step, step):
            u = x / W
            n = math.sin(u * 9 + t * 0.6 + i * 0.5) * 0.08 + math.sin(u * 23 - t * 0.4 + i) * 0.03
            y = base - amp * (peak(u) + n) * (1 - (i / rows) * 0.4)
            pts.append((x * s, y * s))
        # gradient left to right: dark gold -> gold -> pale gold, drawn in segments
        for j in range(len(pts) - 1):
            u = j / (len(pts) - 1)
            if u < 0.6:
                k = u / 0.6
                col = (int(138 + 74 * k), int(109 + 66 * k), int(28 + 27 * k))
                alpha = a * (1 + 0.2 * k)
            else:
                k = (u - 0.6) / 0.4
                col = (int(212 + 43 * k), int(175 + 45 * k), int(55 + 75 * k))
                alpha = a * (1.2 - 0.2 * k)
            d.line([pts[j], pts[j + 1]], fill=col + (int(255 * min(1, alpha)),), width=int(width * s))
    layer = layer.resize((W, H), Image.LANCZOS)
    img.alpha_composite(layer, (x0, y0))


def cloud_and_bolt(img, cx, cy, scale, bolt=True):
    """Storm cloud with a gold glow and a lightning bolt, as on the BALI app icon."""
    parts = [(-307, -57, 250, 250), (-182, -12, 340, 340), (48, -42, 260, 260), (-232, -57, 440, 170)]
    s = scale / 1024
    def box(x, y, w, h, pad=0):
        # icon coordinates have y pointing up; flip for Pillow
        L, T = cx + (x - pad) * s, cy - (y + h + pad) * s
        return [L, T, cx + (x + w + pad) * s, cy - (y - pad) * s]
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    for p in parts:
        g.ellipse(box(*p, pad=18), fill=GOLD + (255,))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(40 * s)))
    img.alpha_composite(glow)
    shape = ImageDraw.Draw(img)
    for p in parts:
        shape.ellipse(box(*p), fill=(18, 16, 10, 255))
    if not bolt:
        return
    pts = [(590, 665), (360, 410), (495, 410), (415, 170), (680, 480), (530, 480)]
    poly = [(cx + (x - 512) * s, cy - (y - 512) * s) for x, y in pts]
    bl = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(bl).polygon(poly, fill=SOFT + (255,))
    img.alpha_composite(bl.filter(ImageFilter.GaussianBlur(55 * s)))
    img.alpha_composite(bl)
    ImageDraw.Draw(img).line(poly + [poly[0]], fill=BG + (255,), width=max(1, int(12 * s)))


def strike(img, x, y_start, y_end, seed, width=3):
    rnd = random.Random(seed)
    pts = [(x, y_start)]
    py, px = y_start, x
    while py < y_end:
        px += rnd.uniform(-35, 35)
        py += rnd.uniform(14, 30)
        pts.append((px, py))
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).line(pts, fill=(255, 241, 176, 200), width=width, joint="curve")
    img.alpha_composite(layer.filter(ImageFilter.GaussianBlur(6)))
    img.alpha_composite(layer)


def spaced(draw, xy, text, f, fill, spacing, anchor_right=False):
    """Draw letter-spaced text; returns the width used."""
    widths = [draw.textlength(c, font=f) for c in text]
    total = sum(widths) + spacing * (len(text) - 1)
    x, y = xy
    if anchor_right:
        x -= total
    for c, w in zip(text, widths):
        draw.text((x, y), c, font=f, fill=fill)
        x += w + spacing
    return total


def wordmark(img, x, y, size, with_tag=True):
    """'BALI' in gold, widely spaced, with BLITZ ENTERPRISES under a gold rule."""
    d = ImageDraw.Draw(img)
    big = avenir(size)
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    w = spaced(ImageDraw.Draw(glow), (x, y), "BALI", big, GOLD + (200,), size * 0.28)
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(size * 0.12)))
    spaced(d, (x, y), "BALI", big, SOFT, size * 0.28)
    if not with_tag:
        return w
    rule_y = y + size * 1.32
    d.line([(x, rule_y), (x + w, rule_y)], fill=GOLD, width=max(1, size // 40))
    tag = avenir(int(size * 0.2), heavy=False)
    spaced(d, (x, rule_y + size * 0.14), "BLITZ ENTERPRISES", tag, TEXT, size * 0.085)
    return w


def vignette(img, strength=0.75):
    W, H = img.size
    mask = Image.new("L", (W // 8, H // 8), 0)
    md = ImageDraw.Draw(mask)
    for i in range(40):
        k = i / 40
        md.ellipse([-W / 8 * 0.25 * (1 - k) - 0, -H / 8 * 0.35 * (1 - k),
                    W / 8 * (1 + 0.25 * (1 - k)), H / 8 * (1 + 0.35 * (1 - k))], fill=int(255 * k))
    mask = mask.resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(W / 40))
    dark = Image.new("RGBA", img.size, BG + (0,))
    dark.putalpha(mask.point(lambda v: int((255 - v) * strength)))
    img.alpha_composite(dark)


def scene(W, H, seed=11, mark=True, mark_scale=1.0):
    """Full BALI storm scene: rain, clouds, a strike, ridgeline and wordmark."""
    img = Image.new("RGBA", (W, H), BG + (255,))
    # warm glow behind the right-hand peak
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([W * 0.5, H * 0.3, W * 0.95, H * 1.1], fill=(212, 175, 55, 40))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(W / 12)))
    rain(img, cell=max(14, W // 110), strength=0.42, seed=seed)
    cx, cy, sc = W * 0.78, H * 0.2, W * 0.17
    cloud_and_bolt(img, cx, cy, scale=sc)
    cloud_and_bolt(img, W * 0.18, H * 0.12, scale=W * 0.08, bolt=False)
    # the strike continues from the bolt's lower tip (icon point 415,170)
    tip_x, tip_y = cx + (415 - 512) * sc / 1024, cy + (512 - 170) * sc / 1024
    strike(img, tip_x, tip_y, H * 0.62, seed=seed + 1, width=max(2, W // 900))
    ridgeline(img, (0, int(H * 0.38), W, H), rows=34 if W > 1000 else 22, width=max(1.2, W / 1600), boost=1.7)
    vignette(img, 0.55)
    if mark:
        size = int(H * 0.11 * mark_scale)
        wordmark(img, int(W * 0.055), int(H - size * 2.35), size)
    return img


def frame(W=3840, H=200, dim=1.0, seed=3):
    """Window frame behind the tabs: dark, with faint rain and a thin ridgeline."""
    img = Image.new("RGBA", (W, H), BG + (255,))
    rain(img, cell=14, strength=0.22 * dim, seed=seed, bottom_fade=False)
    ridgeline(img, (0, 0, W, 110), rows=8, t=2.4, width=1.0, boost=1.6 * dim)
    # thin gold hairline at the very top
    ImageDraw.Draw(img).line([(0, 0), (W, 0)], fill=GOLD + (int(160 * dim),), width=1)
    return img


def promo(W, H, seed):
    img = scene(W, H, seed=seed, mark=False)
    size = int(H * 0.2)
    wordmark(img, int(W * 0.07), int(H * 0.5 - size * 0.9), size)
    d = ImageDraw.Draw(img)
    d.text((int(W * 0.07), int(H * 0.5 + size * 1.05)), "BLACK & GOLD BROWSER THEME", font=avenir(max(12, int(size * 0.17)), False), fill=MUTED)
    return img


def main():
    IMAGES.mkdir(parents=True, exist_ok=True)
    STORE.mkdir(parents=True, exist_ok=True)
    frame().convert("RGB").save(IMAGES / "frame.png", optimize=True)
    frame(dim=0.55).convert("RGB").save(IMAGES / "frame_inactive.png", optimize=True)
    ntp = scene(2560, 1440)
    ntp.convert("RGB").save(IMAGES / "ntp_background.png", optimize=True)
    scene(3840, 2160, mark_scale=0.9).convert("RGB").save(STORE / "wallpaper-3840x2160.png", optimize=True)
    small = promo(440, 280, 21).convert("RGB")
    for listing in ("theme", "fx"):
        (STORE / listing).mkdir(exist_ok=True)
        small.save(STORE / listing / "promo-small-440x280.png")
    promo(1400, 560, 22).convert("RGB").save(STORE / "theme" / "promo-marquee-1400x560.png")
    print("images written")


if __name__ == "__main__":
    main()
