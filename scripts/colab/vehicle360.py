# 🔄 Vehicle 360 (Dec 5 2026) — a turntable for every Truck Garage vehicle, made on a Colab GPU.
# Each clay vehicle picture (src/arcade/assets/vehicles/*.webp) is lifted to 3D with TripoSR (VAST-AI + Stability AI,
# MIT licence) and rendered all the way round: FRAMES views at a slight downward angle, with a see-through
# background (the renderer is patched to return its opacity instead of painting white behind the vehicle).
# Out: /content/v360/out/<id>.webp — one strip of FRAMES frames side by side (all frames the same size), plus a
# contact sheet to check the results.  Run from a folder that has TripoSR/ and repo/ (see Vehicle_360_Studio.ipynb).
import os, sys, glob, types
import numpy as np
from PIL import Image, ImageDraw

FRAMES = int(os.environ.get('V360_FRAMES', '24'))
RES = int(os.environ.get('V360_RES', '320'))
ELEV = float(os.environ.get('V360_ELEV', '12'))
OUT_H = int(os.environ.get('V360_H', '240'))
ONLY = [x for x in os.environ.get('V360_ONLY', '').split(',') if x]
SRC = 'repo/src/arcade/assets/vehicles'
OUT = '/content/v360/out'
os.makedirs(OUT, exist_ok=True)

# no marching cubes needed (we only render), so skip compiling torchmcubes
if 'torchmcubes' not in sys.modules:
    stub = types.ModuleType('torchmcubes')
    stub.marching_cubes = lambda *a, **k: (_ for _ in ()).throw(RuntimeError('marching cubes not available'))
    sys.modules['torchmcubes'] = stub

# patch the renderer: give back premultiplied colour + opacity (RGBA) instead of colour on white
p = 'TripoSR/tsr/models/nerf_renderer.py'
src = open(p).read()
if 'comp_rgb += 1 - opacity[..., None]' in src:
    src = src.replace('comp_rgb += 1 - opacity[..., None]\n        comp_rgb = comp_rgb.view(*rays_shape, 3)',
                      'comp_rgb = torch.cat([comp_rgb, opacity[..., None]], dim=-1)\n        comp_rgb = comp_rgb.view(*rays_shape, 4)')
    open(p, 'w').write(src)
sys.path.insert(0, 'TripoSR')

import torch
from tsr.system import TSR
from tsr.utils import resize_foreground

dev = 'cuda' if torch.cuda.is_available() else 'cpu'
model = TSR.from_pretrained('stabilityai/TripoSR', config_name='config.yaml', weight_name='model.ckpt')
model.renderer.set_chunk_size(8192)
model.to(dev)

ids = sorted(os.path.basename(f)[:-5] for f in glob.glob(SRC + '/*.webp'))
if ONLY:
    ids = [i for i in ids if i in ONLY]
sheet_rows = []
for vid in ids:
    im = Image.open(f'{SRC}/{vid}.webp').convert('RGBA')
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im = resize_foreground(im, 0.85)
    a = np.asarray(im).astype(np.float32) / 255.0
    rgb = a[:, :, :3] * a[:, :, 3:4] + (1 - a[:, :, 3:4]) * 0.5
    inp = Image.fromarray((rgb * 255).astype(np.uint8))
    with torch.no_grad():
        codes = model([inp], device=dev)
        views = model.render(codes, n_views=FRAMES, elevation_deg=ELEV, height=RES, width=RES, return_type='np')[0]
    frames = []
    for v in views:
        v = np.clip(v, 0, 1)
        al = v[..., 3:4]
        col = np.where(al > 1e-3, v[..., :3] / np.maximum(al, 1e-3), 0)
        al = np.where(al < 0.04, 0, al)  # drop faint fog
        frames.append(Image.fromarray((np.concatenate([np.clip(col, 0, 1), al], -1) * 255).astype(np.uint8), 'RGBA'))
    # one crop box for all frames, so the vehicle turns on the spot
    boxes = [f.getchannel('A').point(lambda x: 255 if x > 20 else 0).getbbox() for f in frames]
    boxes = [b for b in boxes if b]
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    pad = 4
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(RES, x1 + pad), min(RES, y1 + pad)
    s = OUT_H / (y1 - y0)
    fw = int(round((x1 - x0) * s))
    strip = Image.new('RGBA', (fw * FRAMES, OUT_H), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        strip.paste(f.crop((x0, y0, x1, y1)).resize((fw, OUT_H), Image.LANCZOS), (i * fw, 0))
    strip.save(f'{OUT}/{vid}.webp', 'WEBP', quality=80, alpha_quality=80, method=6)
    print('✓', vid, 'frame', fw, 'x', OUT_H, '→', round(os.path.getsize(f'{OUT}/{vid}.webp') / 1024), 'KB')
    # contact sheet row: input + 6 views
    row = Image.new('RGB', (7 * 170, 170), (111, 205, 178))
    th = Image.open(f'{SRC}/{vid}.webp').convert('RGBA'); th.thumbnail((160, 160))
    row.paste(th, (5, 5), th)
    for k, j in enumerate(range(0, FRAMES, max(1, FRAMES // 6))):
        if k >= 6: break
        fr = strip.crop((j * fw, 0, (j + 1) * fw, OUT_H)); fr.thumbnail((160, 160))
        row.paste(fr, ((k + 1) * 170 + 5, 5), fr)
    ImageDraw.Draw(row).text((4, 2), vid, fill=(0, 0, 0))
    sheet_rows.append(row)
    torch.cuda.empty_cache()

if sheet_rows:
    sheet = Image.new('RGB', (7 * 170, 172 * len(sheet_rows)), 'white')
    for i, r in enumerate(sheet_rows):
        sheet.paste(r, (0, i * 172))
    sheet.save('/content/v360/sheet.jpg', quality=85)
    try:
        from IPython.display import display; display(sheet)
    except Exception:
        pass
