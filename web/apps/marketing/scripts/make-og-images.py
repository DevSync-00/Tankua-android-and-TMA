"""Make a 1200x630 share image for every travel guide.

Reads each guide's slug, title, category and photo from src/lib/travel-guides.ts and writes
public/images/og/<slug>.jpg: the photo cropped to 1.91:1, darkened at the bottom, with the
category, title and site name on top. X, Facebook, LinkedIn, WhatsApp and Telegram all show
this size well, and the JPEGs stay small enough for every preview service.

Run after adding or editing a guide:  python scripts/make-og-images.py
Needs Pillow (pip install pillow). The build checks that every guide has one.
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
GUIDES = ROOT / "src/lib/travel-guides.ts"
PUBLIC = ROOT / "public"
OUT = PUBLIC / "images/og"
FONT = ROOT / "src/app/fonts/PlayfairDisplay.ttf"

W, H = 1200, 630
PAD = 64
GOLD = (255, 184, 0)
WHITE = (255, 255, 255)


def guides():
    text = GUIDES.read_text(encoding="utf-8")
    body = text[text.index("export const travelGuides"):]
    # Each guide object starts with its slug; read the fields that follow it.
    starts = [m.start() for m in re.finditer(r'\n    slug: "', body)]
    for i, start in enumerate(starts):
        chunk = body[start:starts[i + 1] if i + 1 < len(starts) else len(body)]
        field = lambda name: re.search(rf'\n    {name}: "((?:[^"\\]|\\.)*)"', chunk).group(1).replace('\\"', '"')
        yield {"slug": field("slug"), "title": field("title"), "category": field("category"), "image": field("image")}


def font(size, weight):
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_name(weight)
    return f


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=f) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def cover(img):
    # Crop to 1.91:1, keeping a little more of the top, where faces and skylines usually are.
    img = img.convert("RGB")
    scale = max(W / img.width, H / img.height)
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    left = (img.width - W) // 2
    top = round((img.height - H) * 0.4)
    return img.crop((left, top, left + W, top + H))


def shade(img):
    # Dark gradient over the lower part so white text reads on any photo.
    overlay = Image.new("RGBA", (W, H))
    draw = ImageDraw.Draw(overlay)
    start = int(H * 0.15)
    for y in range(start, H):
        alpha = int(245 * min(1, (y - start) / (H * 0.6)) ** 1.1)
        draw.line([(0, y), (W, y)], fill=(8, 18, 32, alpha))
    return Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")


def make(guide):
    img = shade(cover(Image.open(PUBLIC / guide["image"].lstrip("/"))))
    draw = ImageDraw.Draw(img)

    # Title: largest size that fits in three lines.
    for size in (64, 58, 52, 46, 42):
        title_font = font(size, b"Bold")
        lines = wrap(draw, guide["title"], title_font, W - 2 * PAD)
        if len(lines) <= 3:
            break
    line_h = int(size * 1.16)
    site_baseline = H - 48
    title_top = site_baseline - 62 - line_h * len(lines)
    small = font(26, b"Bold")

    # Soft shadow pass, blurred, so text holds up on bright or busy photos.
    shadow = Image.new("RGBA", (W, H))
    sd = ImageDraw.Draw(shadow)
    sd.text((PAD, title_top - 48), guide["category"].upper(), font=small, fill=(0, 0, 0, 200))
    for i, line in enumerate(lines):
        sd.text((PAD, title_top + i * line_h), line, font=title_font, fill=(0, 0, 0, 200))
    sd.text((PAD, site_baseline), "tankua.co", font=font(28, b"Bold"), fill=(0, 0, 0, 200), anchor="ls")
    img = Image.alpha_composite(img.convert("RGBA"), shadow.filter(ImageFilter.GaussianBlur(6))).convert("RGB")
    draw = ImageDraw.Draw(img)

    draw.text((PAD, title_top - 48), guide["category"].upper(), font=small, fill=GOLD)
    for i, line in enumerate(lines):
        draw.text((PAD, title_top + i * line_h), line, font=title_font, fill=WHITE)
    draw.text((PAD, site_baseline), "tankua.co", font=font(28, b"Bold"), fill=GOLD, anchor="ls")

    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{guide['slug']}.jpg"
    img.save(path, "JPEG", quality=84, optimize=True, progressive=True)
    return path


if __name__ == "__main__":
    only = set(sys.argv[1:])
    for g in guides():
        if only and g["slug"] not in only:
            continue
        p = make(g)
        print(f"{p.relative_to(ROOT)}  {p.stat().st_size // 1024} KB")
