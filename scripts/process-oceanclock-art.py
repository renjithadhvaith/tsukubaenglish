#!/usr/bin/env python3
"""
Process raw Google Flow / Nano Banana photos and 2x2 claymation sheets for
Clay Ocean Chain (public/oceanchain/art/) and Clay Clock Tower Day (public/clocktower/art/).

Usage:
  python scripts/process-oceanclock-art.py oceanchain <raw_dir>
  python scripts/process-oceanclock-art.py clocktower <raw_dir>

Follows Section 3 of the art pipeline:
- Photos resized to <=1600 px wide, saved as WebP.
- 2x2 claymation sheets split into 4 cells, keyed on magenta (#FF00FF) or green (#00FF00).
- Exterior background flood-filled; interior holes <= 3000 px refilled via ndimage.binary_fill_holes.
- Despilled, inner semi-transparent pixels made opaque, saved as WebP (~520-600 px tall).
- Generates verification contact sheets on black, white, and real photo strips in docs/concept-art/.
"""
import os, sys, math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def find_file(raw_dir, stem):
    for ext in ('.png', '.jpg', '.jpeg', '.webp'):
        p = os.path.join(raw_dir, stem + ext)
        if os.path.exists(p):
            return p
    return None


def save_photo(src, dst, maxw=1600):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src).convert('RGB')
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(dst, 'WEBP', quality=86, method=6)
    print(f"PHOTO: {dst} {im.size}")


def save_howto_sheet(src, out_dir, prefix):
    os.makedirs(out_dir, exist_ok=True)
    im = Image.open(src).convert('RGB')
    w, h = im.size
    hw, hh = w // 2, h // 2
    cells = [(0, 0, hw, hh), (hw, 0, w, hh), (0, hh, hw, h)]
    for i, box in enumerate(cells, 1):
        c = im.crop(box)
        m = int(min(c.width, c.height) * 0.03)
        c = c.crop((m, m, c.width - m, c.height - m))
        tw = 480
        c = c.resize((tw, round(c.height * tw / c.width)), Image.LANCZOS)
        dst = os.path.join(out_dir, f"{prefix}-{i}.webp")
        c.save(dst, 'WEBP', quality=86, method=6)
        print(f"HOWTO: {dst} {c.size}")


def key_cell(cell_im, key_color='magenta', maxh=600, pad=6, soft=(18, 62)):
    im = cell_im.convert('RGB')
    orig = np.asarray(im).astype(np.float32)
    a = orig.copy()
    r, g, b = a[..., 0], a[..., 1], a[..., 2]

    if key_color == 'green':
        d = g - np.maximum(r, b)
    else:
        d = np.minimum(r, b) - g

    lo, hi = soft
    alpha = 1.0 - np.clip((d - lo) / (hi - lo), 0.0, 1.0)

    # Exterior background flood-fill via connected components touching the border
    bg_cand = alpha < 0.5
    labeled, _ = ndimage.label(bg_cand)
    border_labels = set()
    border_labels.update(labeled[0, :].tolist())
    border_labels.update(labeled[-1, :].tolist())
    border_labels.update(labeled[:, 0].tolist())
    border_labels.update(labeled[:, -1].tolist())
    border_labels.discard(0)

    exterior_bg = np.isin(labeled, list(border_labels))
    fg_mask = ~exterior_bg

    # Refill interior holes up to 3000 px from original pixels
    filled = ndimage.binary_fill_holes(fg_mask)
    holes = filled & (~fg_mask)
    if holes.any():
        h_lab, h_num = ndimage.label(holes)
        h_sizes = ndimage.sum(holes, h_lab, range(1, h_num + 1))
        for idx_h, sz in enumerate(h_sizes, 1):
            if sz <= 3000:
                mask_h = (h_lab == idx_h)
                alpha[mask_h] = 1.0
                a[mask_h] = orig[mask_h]
                fg_mask[mask_h] = True

    # Drop tiny stray specks (<0.4% of largest component)
    fg_lab, fg_num = ndimage.label(alpha > 0.15)
    if fg_num > 1:
        sizes = ndimage.sum(alpha > 0.15, fg_lab, range(1, fg_num + 1))
        max_sz = max(sizes)
        keep_ids = [i for i, sz in enumerate(sizes, 1) if sz >= max(35, max_sz * 0.004)]
        alpha[~np.isin(fg_lab, keep_ids)] = 0.0

    # Unmix screen colour from semi-transparent edges
    bgmask = (d > hi) & exterior_bg
    if bgmask.sum() > 80:
        bg = np.median(orig[bgmask], axis=0)
        al = alpha[..., None]
        part = (alpha > 0.02) & (alpha < 0.98)
        fg = (a - (1.0 - al) * bg) / np.maximum(al, 0.10)
        a = np.where(part[..., None], np.clip(fg, 0, 255), a)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]

    # Despill
    if key_color == 'green':
        lim = np.maximum(r, b)
        a[..., 1] = np.where(g > lim, lim + (g - lim) * 0.02, g)
    else:
        m = np.minimum(r, b)
        spill = np.clip(m - g, 0, None)
        a[..., 0] = np.clip(r - spill * 0.72, 0, 255)
        a[..., 2] = np.clip(b - spill * 0.72, 0, 255)

    # Make inner semi-transparent pixels opaque
    inner = ndimage.binary_erosion(alpha > 0.4, iterations=3)
    alpha = np.where(inner, 1.0, alpha)

    A = Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8))
    A = A.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    A_arr = np.asarray(A).astype(np.uint8).copy()
    A_arr[inner] = 255
    A = Image.fromarray(A_arr)

    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    out.putalpha(A)

    bb = A.point(lambda v: 255 if v > 36 else 0).getbbox()
    if bb:
        out = out.crop((max(0, bb[0] - pad), max(0, bb[1] - pad),
                        min(out.width, bb[2] + pad), min(out.height, bb[3] + pad)))
    if maxh and out.height > maxh:
        out = out.resize((max(1, round(out.width * maxh / out.height)), maxh), Image.LANCZOS)
    return out


def process_sheet(src, out_dir, names, key_color='magenta', maxh=600):
    os.makedirs(out_dir, exist_ok=True)
    im = Image.open(src).convert('RGB')
    w, h = im.size
    hw, hh = w // 2, h // 2
    boxes = [(0, 0, hw, hh), (hw, 0, w, hh), (0, hh, hw, h), (hw, hh, w, h)]
    saved = []
    for box, name in zip(boxes, names):
        if not name:
            continue
        spr = key_cell(im.crop(box), key_color=key_color, maxh=maxh)
        dst = os.path.join(out_dir, f"{name}.webp")
        spr.save(dst, 'WEBP', quality=88, method=6)
        print(f"SPRITE ({key_color}): {dst} {spr.size}")
        saved.append((name, dst))
    return saved


def make_contact_sheet(sprite_paths, bg_photo_path, out_path, title="Contact Sheet"):
    if not sprite_paths:
        return
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    photo = Image.open(bg_photo_path).convert('RGB') if os.path.exists(bg_photo_path) else Image.new('RGB', (400, 300), (40, 110, 140))
    cols = 4
    cell_w, cell_h = 260, 220
    rows = math.ceil(len(sprite_paths) / cols)
    sheet = Image.new('RGB', (cols * cell_w, rows * cell_h + 40), (30, 30, 34))
    draw = ImageDraw.Draw(sheet)
    draw.text((16, 12), title, fill=(240, 240, 245))
    for i, (name, path) in enumerate(sprite_paths):
        r, c = divmod(i, cols)
        x0, y0 = c * cell_w, r * cell_h + 40
        s3 = cell_w // 3
        draw.rectangle([x0, y0, x0 + s3, y0 + cell_h], fill=(12, 12, 16))
        draw.rectangle([x0 + s3, y0, x0 + 2 * s3, y0 + cell_h], fill=(246, 246, 246))
        sheet.paste(photo.resize((cell_w - 2 * s3, cell_h), Image.LANCZOS), (x0 + 2 * s3, y0))

        spr = Image.open(path).convert('RGBA')
        scale = min((cell_w - 24) / spr.width, (cell_h - 36) / spr.height)
        sw, sh = max(1, int(spr.width * scale)), max(1, int(spr.height * scale))
        spr_r = spr.resize((sw, sh), Image.LANCZOS)
        sheet.paste(spr_r, (x0 + (cell_w - sw) // 2, y0 + (cell_h - 22 - sh) // 2), spr_r)
        draw.rectangle([x0, y0 + cell_h - 22, x0 + cell_w, y0 + cell_h], fill=(24, 24, 28))
        draw.text((x0 + 8, y0 + cell_h - 18), f"{name} ({spr.width}x{spr.height})", fill=(235, 235, 240))
    sheet.save(out_path, 'PNG')
    print(f"CONTACT SHEET: {out_path} {sheet.size}")


OCEAN_SHEETS = [
    ('diver-sheet', ['diver-wave', 'diver-point', 'diver-think', 'diver-cheer'], 600),
    ('sheet-turtle-jellyfish', ['turtle-idle', 'turtle-happy', 'jellyfish-idle', 'jellyfish-happy'], 520),
    ('sheet-plankton-krill', ['plankton-idle', 'plankton-happy', 'krill-idle', 'krill-happy'], 480),
    ('sheet-fish-squid', ['fish-idle', 'fish-happy', 'squid-idle', 'squid-happy'], 520),
    ('sheet-crab-octopus', ['crab-idle', 'crab-happy', 'octopus-idle', 'octopus-happy'], 520),
    ('sheet-dolphin-penguin', ['dolphin-idle', 'dolphin-happy', 'penguin-idle', 'penguin-happy'], 520),
    ('sheet-seal-orca', ['seal-idle', 'seal-happy', 'orca-idle', 'orca-happy'], 540),
    ('sheet-shark-bag', ['shark-idle', 'shark-happy', 'bag-idle', 'bag-caught'], 520),
]

CLOCK_SHEETS = [
    ('hana-sheet1', ['hana-wave', 'hana-eat', 'hana-run', 'hana-study'], 600),
    ('hana-sheet2', ['hana-yawn', 'hana-sleep', 'tokei-sit', 'tokei-point'], 600),
    ('tokei-props-extra', ['tokei-happy', 'sky-moon', 'sky-sun', 'sky-cloud'], 520),
    ('props-sheet1', ['prop-breakfast', 'prop-randoseru', 'prop-pencil', 'prop-lunchtray'], 460),
    ('props-sheet2', ['prop-ball', 'prop-snack', 'prop-duck', 'prop-pillow'], 460),
]


def main():
    if len(sys.argv) < 3:
        print("Usage: python scripts/process-oceanclock-art.py <oceanchain|clocktower> <raw_dir>")
        sys.exit(1)
    mode, raw_dir = sys.argv[1], sys.argv[2]
    howto_dir = os.path.join(REPO, 'public', 'clayart', 'howto')

    if mode == 'oceanchain':
        odir = os.path.join(REPO, 'public', 'oceanchain', 'art')
        for p in ('reef', 'open', 'polar'):
            src = find_file(raw_dir, p)
            if src:
                save_photo(src, os.path.join(odir, f"{p}.webp"))
        ht = find_file(raw_dir, 'howto-oceanchain')
        if ht:
            save_howto_sheet(ht, howto_dir, 'oceanchain')
        sprites = []
        for stem, names, maxh in OCEAN_SHEETS:
            src = find_file(raw_dir, stem)
            if src:
                sprites += process_sheet(src, odir, names, 'magenta', maxh)
        # Include any already-processed sprites in contact sheet
        all_sprites = [(n, os.path.join(odir, f"{n}.webp")) for _, names, _ in OCEAN_SHEETS for n in names if os.path.exists(os.path.join(odir, f"{n}.webp"))]
        make_contact_sheet(all_sprites, os.path.join(odir, 'reef.webp'),
                           os.path.join(REPO, 'docs', 'concept-art', 'oceanchain', 'sprites-contact-sheet.png'),
                           'Ocean Chain Clay Sprites (Black | White | Reef Photo)')

    elif mode == 'clocktower':
        odir = os.path.join(REPO, 'public', 'clocktower', 'art')
        for p in ('kitchen', 'gate', 'classroom', 'lunch', 'park', 'living', 'bath', 'bedroom'):
            src = find_file(raw_dir, p)
            if src:
                save_photo(src, os.path.join(odir, f"{p}.webp"))
        ht = find_file(raw_dir, 'howto-clocktower')
        if ht:
            save_howto_sheet(ht, howto_dir, 'clocktower')
        for stem, names, maxh in CLOCK_SHEETS:
            src = find_file(raw_dir, stem)
            if src:
                process_sheet(src, odir, names, 'green', maxh)
        all_sprites = [(n, os.path.join(odir, f"{n}.webp")) for _, names, _ in CLOCK_SHEETS for n in names if os.path.exists(os.path.join(odir, f"{n}.webp"))]
        make_contact_sheet(all_sprites, os.path.join(odir, 'kitchen.webp'),
                           os.path.join(REPO, 'docs', 'concept-art', 'clocktower', 'sprites-contact-sheet.png'),
                           'Clock Tower Clay Sprites (Black | White | Kitchen Photo)')


if __name__ == '__main__':
    main()
