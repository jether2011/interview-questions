#!/usr/bin/env python3
"""Generate JInterview Lab brand assets from the flat-style avatar SVG.

The avatar is a hand-crafted flat vector illustration (Hipsters-inspired:
amber circle badge, thick dark outlines, rectangular glasses, suit and tie)
derived from the source portrait jether-portrait-400.jpg.

Pipeline: SVG -> headless Chrome raster at 2048px -> circular alpha mask ->
downscaled PNGs + multi-size favicon.ico.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
BRAND = ROOT / "app" / "assets" / "brand"
SVG_SRC = ROOT / "tools" / "brand" / "jinterview-avatar.svg"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
RENDER = 2048


def circle_mask(size):
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    return mask


def rasterize_svg():
    """Render the avatar SVG at 2048px with headless Chrome."""
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        (tmp / "avatar.svg").write_text(SVG_SRC.read_text())
        (tmp / "r.html").write_text(
            "<!doctype html><html><head><style>html,body{margin:0;padding:0}</style></head>"
            f"<body><img src=\"avatar.svg\" width=\"{RENDER}\" height=\"{RENDER}\"></body></html>"
        )
        out = tmp / "render.png"
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", f"--screenshot={out}",
             f"--window-size={RENDER},{RENDER}", "--hide-scrollbars",
             f"file://{tmp}/r.html"],
            check=True, capture_output=True, timeout=60,
        )
        im = Image.open(out).convert("RGBA").crop((0, 0, RENDER, RENDER))
        return im


def badge(master, size):
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    scaled = master.resize((size, size), Image.Resampling.LANCZOS)
    out.paste(scaled, (0, 0), circle_mask(size))
    return out


def main():
    if not Path(CHROME).exists():
        sys.exit(f"Chrome not found at {CHROME}")
    print("rasterizing avatar svg...")
    master = rasterize_svg()

    # Sync the canonical SVG into the app for direct scalable use.
    (BRAND / "jinterview-avatar.svg").write_text(SVG_SRC.read_text())

    sizes = {
        "jinterview-icon-64.png": 64,
        "jinterview-icon-180.png": 180,
        "jinterview-icon-192.png": 192,
        "jinterview-icon-512.png": 512,
        "favicon-16.png": 16,
        "favicon-32.png": 32,
        "favicon-48.png": 48,
    }
    for name, size in sizes.items():
        badge(master, size).save(BRAND / name)
        print(f"  {name} {size}x{size}")

    # Multi-resolution ICO: 16/32/48 in one file.
    icons = [badge(master, s) for s in (16, 32, 48)]
    icons[2].save(
        BRAND / "favicon.ico", format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
        append_images=icons[:2],
    )
    print("  favicon.ico 16/32/48")
    print("brand assets generated")


if __name__ == "__main__":
    main()
