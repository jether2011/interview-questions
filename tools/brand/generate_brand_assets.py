#!/usr/bin/env python3
"""Generate local JInterview Lab brand assets from the source portrait."""
from pathlib import Path
from io import BytesIO
import base64
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
BRAND = ROOT / "app" / "assets" / "brand"
SRC = BRAND / "jether-portrait-400.jpg"
DARK = "#0c0f13"
DARK_2 = "#151b23"
ORANGE = "#ff6a2b"
AMBER = "#dda466"
IVORY = "#f5f1e7"


def rounded_mask(size, radius):
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def circle_mask(size):
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    return mask


def portrait_crop(size):
    im = Image.open(SRC).convert("RGB")
    # Focus on the head/shoulders rather than the office background edges.
    crop = im.crop((36, 0, 364, 328)).resize((size, size), Image.Resampling.LANCZOS)
    crop = ImageEnhance.Contrast(crop).enhance(1.08)
    crop = ImageEnhance.Color(crop).enhance(0.9)
    return crop


def hex_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i:i+2], 16) for i in (0, 2, 4))


def font(size):
    return ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf", size)


def make_portrait_icon(size):
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    radius = int(size * 0.22)
    bg = Image.new("RGBA", (size, size), hex_rgb(DARK) + (255,))
    canvas.paste(bg, (0, 0), rounded_mask(size, radius))
    draw = ImageDraw.Draw(canvas)
    inset = max(2, int(size * 0.018))
    draw.rounded_rectangle((inset, inset, size-inset-1, size-inset-1), radius=max(1, radius-inset), outline=hex_rgb(ORANGE)+(255,), width=max(1, int(size*.018)))

    psize = int(size * 0.74)
    p = portrait_crop(psize)
    px = (size - psize)//2
    py = int(size * 0.10)
    ring = max(2, int(size * 0.018))
    draw.ellipse((px-ring, py-ring, px+psize+ring-1, py+psize+ring-1), fill=hex_rgb(ORANGE)+(255,))
    canvas.paste(p, (px, py), circle_mask(psize))

    # A small monogram badge anchors the personal brand at larger sizes.
    bs = int(size * 0.28)
    bx = size - bs - int(size * 0.08)
    by = size - bs - int(size * 0.08)
    draw.rounded_rectangle((bx, by, bx+bs, by+bs), radius=int(bs*.28), fill=hex_rgb(DARK_2)+(245,), outline=hex_rgb(ORANGE)+(255,), width=max(1,int(size*.012)))
    f = font(int(bs*.64))
    text = "J"
    bbox = draw.textbbox((0,0), text, font=f)
    draw.text((bx+(bs-(bbox[2]-bbox[0]))/2, by+(bs-(bbox[3]-bbox[1]))/2-int(bs*.05)), text, font=f, fill=hex_rgb(ORANGE)+(255,))
    return canvas


def make_favicon(size):
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    radius = int(size * 0.24)
    bg = Image.new("RGBA", (size, size), hex_rgb(DARK)+(255,))
    canvas.paste(bg, (0,0), rounded_mask(size, radius))
    draw = ImageDraw.Draw(canvas)
    if size >= 32:
        # Large enough for the portrait origin to remain visible.
        psize = int(size * .68)
        p = portrait_crop(psize).filter(ImageFilter.GaussianBlur(.15))
        ring = max(1, int(size*.045))
        x0 = int(size*.16)-ring; y0 = int(size*.13)-ring
        draw.ellipse((x0,y0,x0+psize+ring*2,y0+psize+ring*2), fill=hex_rgb(ORANGE)+(255,))
        canvas.paste(p,(int(size*.16),int(size*.13)),circle_mask(psize))
        overlay = Image.new("RGBA",(size,size),(0,0,0,0))
        od=ImageDraw.Draw(overlay)
        od.rectangle((0,int(size*.56),size,size),fill=(7,8,10,132))
        canvas.alpha_composite(overlay)
        draw=ImageDraw.Draw(canvas)
    f=font(int(size*.76))
    bbox=draw.textbbox((0,0),"J",font=f)
    x=(size-(bbox[2]-bbox[0]))/2-int(size*.025)
    y=(size-(bbox[3]-bbox[1]))/2-int(size*.075)
    draw.text((x+max(1,size//32),y+max(1,size//32)),"J",font=f,fill=(0,0,0,140))
    draw.text((x,y),"J",font=f,fill=hex_rgb(ORANGE)+(255,))
    return canvas


def make_svg():
    p = portrait_crop(160)
    buf=BytesIO(); p.save(buf,format='JPEG',quality=82,optimize=True)
    b64=base64.b64encode(buf.getvalue()).decode()
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="JInterview Lab">
  <defs>
    <clipPath id="sq"><rect width="128" height="128" rx="28"/></clipPath>
    <clipPath id="portrait"><circle cx="64" cy="55" r="42"/></clipPath>
  </defs>
  <g clip-path="url(#sq)">
    <rect width="128" height="128" fill="{DARK}"/>
    <rect x="3" y="3" width="122" height="122" rx="25" fill="none" stroke="{ORANGE}" stroke-width="4"/>
    <circle cx="64" cy="55" r="45" fill="{ORANGE}"/>
    <image href="data:image/jpeg;base64,{b64}" x="22" y="13" width="84" height="84" clip-path="url(#portrait)"/>
    <rect x="76" y="78" width="38" height="38" rx="10" fill="{DARK_2}" stroke="{ORANGE}" stroke-width="3"/>
    <text x="95" y="105" text-anchor="middle" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-size="27" font-weight="800" fill="{ORANGE}">J</text>
  </g>
</svg>'''
    (BRAND/'jinterview-mark.svg').write_text(svg)


def main():
    BRAND.mkdir(parents=True, exist_ok=True)
    for size in (64,180,192,512):
        make_portrait_icon(size).save(BRAND/f'jinterview-icon-{size}.png',optimize=True)
    for size in (16,32,48):
        make_favicon(size).save(BRAND/f'favicon-{size}.png',optimize=True)
    make_favicon(32).save(BRAND/'favicon.ico',sizes=[(16,16),(32,32),(48,48)])
    make_svg()
    print('generated brand assets in',BRAND)

if __name__=='__main__':
    main()
