# Truck Town Studio, step 2 (after the SDXL cell): see-through backgrounds + numbered contact sheet.
# Uses the lighter IS-Net cut-out on the CPU (the 1 GB BiRefNet model crashed a Colab session on Dec 5 2026).
from pathlib import Path
from PIL import Image, ImageDraw
from rembg import remove, new_session
OUT = Path('/content/town')
CUT = {'road': False, 'tunnel': True, 'house': True}
N = 4
sess = new_session('isnet-general-use', providers=['CPUExecutionProvider'])
tiles = []
for name, cut in CUT.items():
    for i in range(N):
        f = OUT / 'cand' / f'{name}_{i}.png'
        if not f.exists():
            continue
        im = Image.open(f).convert('RGBA')
        if cut:
            im = remove(im, session=sess)
            im.save(OUT / 'cand' / f'{name}_{i}_cut.png')
        t = Image.new('RGBA', (400, 300), (111, 205, 178, 255))
        th = im.copy(); th.thumbnail((400, 280)); t.alpha_composite(th, ((400 - th.width) // 2, 20))
        ImageDraw.Draw(t).text((6, 4), f'{name} {i}', fill=(0, 0, 0))
        tiles.append(t)
        print('✓', name, i)
sheet = Image.new('RGB', (1600, 300 * ((len(tiles) + 3) // 4)), 'white')
for k, t in enumerate(tiles):
    sheet.paste(t.convert('RGB'), ((k % 4) * 400, (k // 4) * 300))
sheet.save('/content/town_sheet.jpg', quality=85)
try:
    from IPython.display import display; display(sheet)
except Exception:
    pass
