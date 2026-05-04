"""
Extract dominant colors from a representative sample of medusa frames.
Output: hex codes ranked by frequency, weighted by chroma (so blacks don't dominate the report).
"""
from PIL import Image
from collections import Counter
from pathlib import Path
import colorsys

FRAMES_DIR = Path("c:/Users/inbou/INFLUENCE-IA-AWARDS-2027/public/frames-vertical/")
# Sample 13 frames across the 361 to capture the full transformation arc
SAMPLE_INDICES = [1, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 361]

def quantize(rgb, bucket=16):
    """Round each channel to nearest bucket so similar shades collapse together."""
    return tuple((c // bucket) * bucket for c in rgb)

def chroma(rgb):
    """How saturated is this color · 0 = grayscale, 1 = max color."""
    r, g, b = [c / 255 for c in rgb]
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    return s

def hex_of(rgb):
    return "#{:02X}{:02X}{:02X}".format(*rgb)

color_counter = Counter()

for idx in SAMPLE_INDICES:
    fname = FRAMES_DIR / f"frame-{idx:04d}.webp"
    if not fname.exists():
        continue
    img = Image.open(fname).convert("RGB")
    img.thumbnail((120, 200))  # downsample for speed
    pixels = list(img.getdata())
    for px in pixels:
        color_counter[quantize(px, 16)] += 1

print("=" * 70)
print("RAW DOMINANT COLORS (top 12 by frequency · all colors including black)")
print("=" * 70)
for rgb, count in color_counter.most_common(12):
    pct = count / sum(color_counter.values()) * 100
    print(f"  {hex_of(rgb)}  ({pct:5.2f}%)  rgb{rgb}")

print()
print("=" * 70)
print("ACCENT COLORS (chromatic only · saturation > 0.4 · the BRAND colors)")
print("=" * 70)
chromatic = [
    (rgb, count) for rgb, count in color_counter.most_common(80)
    if chroma(rgb) > 0.4 and sum(rgb) > 50  # exclude near-black
]
for rgb, count in chromatic[:15]:
    pct = count / sum(color_counter.values()) * 100
    s = chroma(rgb)
    print(f"  {hex_of(rgb)}  sat={s:.2f}  ({pct:5.3f}%)  rgb{rgb}")

print()
print("=" * 70)
print("LIGHT/HIGHLIGHT TONES (luminance > 0.7 · the brand 'bone' / cream zone)")
print("=" * 70)
light = [
    (rgb, count) for rgb, count in color_counter.most_common(120)
    if sum(rgb) / 3 > 180
]
for rgb, count in light[:8]:
    pct = count / sum(color_counter.values()) * 100
    print(f"  {hex_of(rgb)}  ({pct:5.3f}%)  rgb{rgb}")
