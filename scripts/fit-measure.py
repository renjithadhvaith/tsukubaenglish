# Measure clay pictures for the FIT table in scripts/vocab-art.py (bounds of pixels with alpha > 10 in the 160 box).
# Run: py scripts/fit-measure.py job-doctor job-nurse …   → prints FIT lines to paste (needs rsvg-convert + Pillow)
import os, re, subprocess, sys, tempfile
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'vocab')
for name in sys.argv[1:]:
    svg = open(os.path.join(OUT, name + '.svg'), encoding='utf-8').read()
    svg = re.sub(r'viewBox="[^"]*"', 'viewBox="0 0 160 160"', svg, count=1)
    with tempfile.TemporaryDirectory() as d:
        src, png = os.path.join(d, 'a.svg'), os.path.join(d, 'a.png')
        open(src, 'w', encoding='utf-8').write(svg)
        subprocess.run(['rsvg-convert', '-w', '640', '-h', '640', src, '-o', png], check=True)
        im = Image.open(png).convert('RGBA'); a = im.split()[3].point(lambda v: 255 if v > 10 else 0); b = a.getbbox()
    x0, y0, x1, y1 = (round(v / 4 * 2) / 2 for v in b)
    print(f"    '{name}': ({x0:g}, {y0:g}, {x1:g}, {y1:g}),")
