# 🧸 Tsunagi HD (Dec 2026) — run in Colab after the setup cell of Tsunagi_HD.ipynb (repo cloned to ./repo).
# Gentle upscale that keeps her felt and her chest-badge symbols: realesr-general-x4v3 mixed with its
# "weak denoise" twin (DENOISE 0 = keep every grain, 1 = smoothest), then a light blend with the original
# so nothing is invented. Usage:  %run tsunagi_hd.py --test   (6 sample poses + before/after sheet)
#                                 %run tsunagi_hd.py          (all 66 poses -> /content/tsunagi_hd + zip)
import os, re, glob, sys, zipfile, urllib.request
import numpy as np, torch
from PIL import Image, ImageFilter
from spandrel import ModelLoader

DENOISE = float(os.environ.get('TSU_DENOISE', '0.35'))
KEEP = float(os.environ.get('TSU_KEEP', '0.25'))  # share of the original (Lanczos) picture kept in the mix
TEST = '--test' in sys.argv
SAMPLES = ['001-wave', '002-peace-wink', '017-thumbs-up', '021-popcorn', '085-pointing', '112-cheer-jump']
BASE = 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/'
for n in ('realesr-general-x4v3.pth', 'realesr-general-wdn-x4v3.pth'):
    if not os.path.exists(n): urllib.request.urlretrieve(BASE + n, n)

def sd(path):
    d = torch.load(path, map_location='cpu')
    return d.get('params', d.get('params_ema', d))
a, b = sd('realesr-general-x4v3.pth'), sd('realesr-general-wdn-x4v3.pth')
mix = {k: DENOISE * a[k] + (1 - DENOISE) * b[k] for k in a}  # Real-ESRGAN's own "dni" denoise control
dev = 'cuda' if torch.cuda.is_available() else 'cpu'
model = ModelLoader().load_from_state_dict(mix).to(dev).eval()

SRC = 'repo/public/tsunagi/poses'
OUT = '/content/tsunagi_hd'; os.makedirs(OUT, exist_ok=True)
tbl = open('repo/src/arcade/data/tsunagiPoses.ts', encoding='utf-8').read()
SIZE = {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r"id: '([^']+)', w: (\d+), h: (\d+)", tbl)}

@torch.no_grad()
def up4(rgb):
    t = torch.from_numpy(rgb).permute(2, 0, 1)[None].float().div(255).to(dev)
    o = model(t).clamp(0, 1)[0].permute(1, 2, 0).cpu().numpy()
    return (o * 255 + 0.5).astype(np.uint8)

def bleed(im):  # fill see-through pixels with nearby colour so the edge has no dark halo
    a = np.asarray(im.split()[3], dtype=np.float32) / 255
    rgb = np.asarray(im.convert('RGB'), dtype=np.float32)
    acc = Image.fromarray((rgb * a[..., None]).clip(0, 255).astype(np.uint8)); w = Image.fromarray((a * 255).astype(np.uint8))
    out = rgb.copy()
    for r in (40, 16, 6, 2):
        ba = np.asarray(acc.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32)
        bw = np.asarray(w.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255
        fill = ba / np.maximum(bw[..., None], 1e-4)
        ok = (bw > 0.02)[..., None]
        out = np.where(ok, fill, out)
    out = rgb * a[..., None] + out * (1 - a[..., None])
    return out.clip(0, 255).astype(np.uint8), (a * 255).astype(np.uint8)

def make(pid):
    w, h = SIZE[pid]
    im = Image.open(f'{SRC}/{pid}.webp').convert('RGBA')
    if im.size != (w, h): im = im.resize((w, h), Image.LANCZOS)
    rgb, al = bleed(im)
    big = Image.fromarray(up4(rgb)).resize((w * 3, h * 3), Image.LANCZOS)
    lz = Image.fromarray(rgb).resize((w * 3, h * 3), Image.LANCZOS)
    col = Image.blend(big, lz, KEEP)
    alpha = Image.fromarray(al).resize((w * 3, h * 3), Image.LANCZOS)  # her outline: smooth, never invented
    an = np.asarray(alpha).copy(); an[an < 6] = 0; an[an > 250] = 255
    out = col.convert('RGBA'); out.putalpha(Image.fromarray(an))
    out.save(f'{OUT}/{pid}.webp', 'WEBP', quality=92, method=6, alpha_quality=100)
    return out

ids = [p for p in (SAMPLES if TEST else sorted(SIZE)) if os.path.exists(f'{SRC}/{p}.webp')]
for pid in ids: make(pid); print('✓', pid)

rows = []
for pid in SAMPLES:
    w, h = SIZE[pid]; pair = []
    for path in (f'{SRC}/{pid}.webp', f'{OUT}/{pid}.webp'):
        im = Image.open(path).convert('RGBA').resize((w * 3, h * 3), Image.LANCZOS)
        bg = Image.new('RGBA', im.size, (111, 205, 178, 255)); bg.alpha_composite(im)
        pair.append(bg.crop((w * 3 // 4, h * 3 // 8, w * 9 // 4, h * 15 // 8)).convert('RGB').resize((360, 360)))
    r = Image.new('RGB', (730, 360), 'white'); r.paste(pair[0], (0, 0)); r.paste(pair[1], (370, 0)); rows.append(r)
sheet = Image.new('RGB', (730, 370 * len(rows)), 'white')
for i, r in enumerate(rows): sheet.paste(r, (0, i * 370))
sheet.save('/content/tsunagi_hd_compare.jpg', quality=88)
try:
    from IPython.display import display; display(sheet)
except Exception: pass

if not TEST:
    with zipfile.ZipFile('/content/tsunagi_hd.zip', 'w', zipfile.ZIP_STORED) as z:
        for pid in ids: z.write(f'{OUT}/{pid}.webp', f'{pid}.webp')
        z.write('/content/tsunagi_hd_compare.jpg', 'compare.jpg')
    print(len(ids), 'pictures;', round(os.path.getsize('/content/tsunagi_hd.zip') / 1e6, 1), 'MB zip ready')
