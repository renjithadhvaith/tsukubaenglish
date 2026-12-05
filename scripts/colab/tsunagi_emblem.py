# 🏅 Tsunagi emblem fix (Dec 2026) — puts the intact chest emblem from Mascot.png onto every pose picture.
# The pose pictures came from hand-cut pose sheets, so the emblem was small and smudged (and upscaling could not
# bring its symbols back). This finds the cream emblem disc on each pose, fits an ellipse to it, and bakes the clean
# emblem (pillar, three people, the letter ring: ɛ 한 中 A α Б ф ñ ඹ) in its place — turned and squashed to match the
# pose, lit like the old one, and only where the old emblem showed (an arm or a prop in front stays in front).
# Runs on CPU or Colab:  python tsunagi_emblem.py <poses dir> <out dir> [--sheet]
import sys, os, re, glob, json
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else 'public/tsunagi/poses'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/emblem_out'
SHEET = '--sheet' in sys.argv
EMB = os.path.join(HERE, 'tsunagi_emblem.png')  # cut from Mascot.png (RGBA, elliptical)
os.makedirs(OUT, exist_ok=True)
OVR = json.load(open(os.path.join(HERE, 'tsunagi_emblem_fix.json'))) if os.path.exists(os.path.join(HERE, 'tsunagi_emblem_fix.json')) else {}

emb = np.asarray(Image.open(EMB).convert('RGBA')).astype(np.float32)
eh, ew = emb.shape[:2]
EW, EH = ew - 10, eh - 10  # the emblem disc inside its picture (5 px margin each side)


def cream_mask(rgb, alpha):
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    cream = (h >= 8) & (h <= 38) & (s < 150) & (v > 120)
    return (cream & (alpha > 200)).astype(np.uint8) * 255


def find_badge(rgb, alpha):
    """the emblem disc: the most round, fairly big cream patch in the middle of her body"""
    H, W = alpha.shape
    ys, xs = np.nonzero(alpha > 128)
    fx0, fx1, fy0, fy1 = xs.min(), xs.max(), ys.min(), ys.max()
    fw, fh = fx1 - fx0, fy1 - fy0
    m = cream_mask(rgb, alpha)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(m)
    best, bs = None, -1
    for i in range(1, n):
        x, y, w, h, area = st[i]
        if area < 0.004 * fw * fh or w < 0.08 * fw:
            continue
        cs, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(cs, key=cv2.contourArea)
        if len(c) < 5:
            continue
        hull = cv2.convexHull(c)
        (ex, ey), (a1, a2), ang = cv2.fitEllipse(hull)
        ell = np.pi * a1 * a2 / 4
        fill = area / max(ell, 1)
        roundness = min(a1, a2) / max(a1, a2)
        # where it sits on the body (the emblem is on her tummy, roughly central)
        rx, ry = (ex - fx0) / fw, (ey - fy0) / fh
        pos = 1 - min(1, abs(rx - 0.5) * 1.6 + abs(ry - 0.6) * 1.2)
        size = min(a1, a2) / fw
        score = fill * 1.2 + roundness + pos * 1.5 + (0.5 if 0.12 < size < 0.45 else 0)
        if score > bs:
            bs, best = score, ((ex, ey), (a1, a2), ang)
    if best is not None:  # keep the emblem upright: turn by the smallest angle (fitEllipse may swap the axes)
        (ex, ey), (a1, a2), ang = best
        ang = ((ang + 90) % 180) - 90
        if ang > 45: a1, a2, ang = a2, a1, ang - 90
        elif ang < -45: a1, a2, ang = a2, a1, ang + 90
        best = ((ex, ey), (a1, a2), ang)
    return best, bs


def rot(deg):
    r = np.deg2rad(deg)
    return np.array([[np.cos(r), -np.sin(r)], [np.sin(r), np.cos(r)]])


def warp_emblem(ell, psi, shape, img=emb, flags=None):
    """the emblem squashed onto the fitted ellipse, with its picture turned by psi degrees inside it"""
    (ex, ey), (a1, a2), ang = ell
    H, W = shape
    A = rot(ang) @ np.diag([a1 / EW, a2 / EH]) @ rot(psi)
    t = np.array([ex, ey]) - A @ np.array([ew / 2, eh / 2])
    Af = np.hstack([A, t[:, None]]).astype(np.float32)
    return cv2.warpAffine(img, Af, (W, H), flags=flags or (cv2.INTER_AREA if a1 < ew else cv2.INTER_CUBIC),
                          borderMode=cv2.BORDER_CONSTANT, borderValue=(0,) * img.shape[2] if img.ndim == 3 else 0)


def hp(g, s):
    return g - cv2.GaussianBlur(g, (0, 0), s)


def best_turn(rgb, ell, vis):
    """which way is 'up' for the old emblem? match its blurry pillar + ring against the clean one"""
    (ex, ey), (a1, a2), ang = ell
    r = int(max(a1, a2) * 0.6)
    H, W = vis.shape
    x0, y0, x1, y1 = max(0, int(ex - r)), max(0, int(ey - r)), min(W, int(ex + r)), min(H, int(ey + r))
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32)[y0:y1, x0:x1]
    inner = np.zeros((H, W), np.uint8)
    cv2.ellipse(inner, (int(ex), int(ey)), (int(a1 * 0.4), int(a2 * 0.4)), ang, 0, 360, 255, -1)
    m = ((inner > 0) & (vis > 0))[y0:y1, x0:x1].astype(np.float32)
    if m.sum() < 200:
        return -ang  # mostly hidden: just keep it upright
    sig = max(1.5, min(a1, a2) / 60)
    go = hp(cv2.GaussianBlur(g, (0, 0), sig), min(a1, a2) / 8)
    eg = cv2.cvtColor(emb[..., :3].astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    best, bv = -ang, -9
    for psi in range(-int(ang) - 24, -int(ang) + 25, 2):
        we = warp_emblem(((ex - x0, ey - y0), (a1, a2), ang), psi, (y1 - y0, x1 - x0), eg, cv2.INTER_AREA)
        we = hp(cv2.GaussianBlur(we, (0, 0), sig), min(a1, a2) / 8)
        a, b = go[m > 0], we[m > 0]
        a, b = a - a.mean(), b - b.mean()
        v = float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-6))
        v -= 0.005 * abs(ang + psi)  # a preference for upright (she rarely leans much)
        if v > bv:
            bv, best = v, psi
    return best


def paste(rgb, alpha, ell, psi=None):
    (ex, ey), (a1, a2), ang = ell
    H, W = alpha.shape
    # only where the old emblem was visible: cream/gold pixels (+ a little grow); arms/props in front are kept
    old = cream_mask(rgb, alpha)
    ell_m = np.zeros((H, W), np.uint8)
    cv2.ellipse(ell_m, (int(ex), int(ey)), (int(a1 / 2) + 2, int(a2 / 2) + 2), ang, 0, 360, 255, -1)
    vis = cv2.morphologyEx(old & ell_m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    vis = cv2.dilate(vis, np.ones((3, 3), np.uint8))
    # fill pin-holes (dark gold lines of the old emblem are not cream) but not real occluders
    cs, _ = cv2.findContours(vis, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    holes = np.zeros_like(vis)
    for c in cs:
        if cv2.contourArea(c) < 0.01 * np.pi * a1 * a2 / 4:
            cv2.drawContours(holes, [c], -1, 255, -1)
    vis = vis | holes
    blue = (rgb[..., 2].astype(int) - np.maximum(rgb[..., 0], rgb[..., 1]).astype(int)) > 60
    vis[blue & (ell_m > 0) & (cv2.erode(vis, np.ones((5, 5), np.uint8)) == 0)] = 0
    if psi is None:
        psi = best_turn(rgb, ell, vis)
    warped = warp_emblem(ell, psi, (H, W))
    wa = warped[..., 3] / 255.0
    k = cv2.GaussianBlur(vis.astype(np.float32) / 255, (0, 0), 1.0)
    m = np.clip(wa * k, 0, 1)
    # light it like the old emblem: big soft shading from the old picture, normalised
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32)
    sel = (m > 0.5)
    if sel.sum() > 50:
        blur = cv2.GaussianBlur(g * (m > 0.2), (0, 0), max(4, a1 / 6)) / np.maximum(cv2.GaussianBlur((m > 0.2).astype(np.float32), (0, 0), max(4, a1 / 6)), 1e-3)
        shade = np.clip(blur / max(np.median(g[sel]), 1), 0.78, 1.12)
    else:
        shade = np.ones_like(g)
    col = np.clip(warped[..., :3] * shade[..., None], 0, 255)
    out = rgb.astype(np.float32) * (1 - m[..., None]) + col * m[..., None]
    return out.astype(np.uint8), m, psi


def main():
    tiles = []
    for f in sorted(glob.glob(SRC + '/*.webp') + glob.glob(SRC + '/*.png')):
        pid, ext = os.path.splitext(os.path.basename(f))
        im = Image.open(f).convert('RGBA')
        a = np.asarray(im)
        rgb, alpha = a[..., :3].copy(), a[..., 3].copy()
        if pid in OVR and OVR[pid] == 'skip':
            ell, sc = None, 0
        elif pid in OVR:  # hand-measured: [[cx, cy], [width, height], turn]
            ell, sc = (tuple(OVR[pid][0]), tuple(OVR[pid][1]), OVR[pid][2]), 9
        else:
            ell, sc = find_badge(rgb, alpha)
        if ell is None:
            print('–', pid, 'no emblem (skipped)')
            continue
        up = OVR.get(pid + ':upright')  # hand-checked: how far the emblem leans (degrees)
        new, m, psi = paste(rgb, alpha, ell, None if up is None else up - ell[2])
        outim = Image.fromarray(np.dstack([new, alpha]))
        if ext == '.png': outim.save(f'{OUT}/{pid}.png', optimize=True)
        else: outim.save(f'{OUT}/{pid}.webp', 'WEBP', quality=92, method=6, alpha_quality=100)
        print('✓', pid, 'emblem at', [round(v) for v in ell[0]], 'size', [round(v) for v in ell[1]], 'upright', round(ell[2] + psi), 'score', round(sc, 2))
        if SHEET:
            (ex, ey), (a1, a2), ang = ell
            r = int(max(a1, a2) * 0.9)
            x0, y0 = max(0, int(ex - r)), max(0, int(ey - r))
            def crop(arr):
                bg = Image.new('RGBA', (arr.shape[1], arr.shape[0]), (111, 205, 178, 255))
                bg.alpha_composite(Image.fromarray(np.dstack([arr, alpha])))
                return bg.crop((x0, y0, x0 + 2 * r, y0 + 2 * r)).convert('RGB').resize((200, 200))
            t = Image.new('RGB', (410, 222), 'white')
            t.paste(crop(rgb), (0, 22)); t.paste(crop(new), (210, 22))
            from PIL import ImageDraw
            ImageDraw.Draw(t).text((4, 4), pid, fill=(0, 0, 0))
            tiles.append(t)
    if SHEET and tiles:
        cols = 3
        rows = (len(tiles) + cols - 1) // cols
        for part in range(0, rows, 6):
            sheet = Image.new('RGB', (cols * 420, 6 * 230), 'white')
            for i, t in enumerate(tiles[part * cols:(part + 6) * cols]):
                sheet.paste(t, ((i % cols) * 420, (i // cols) * 230))
            sheet.save(f'{OUT}/_sheet{part // 6}.jpg', quality=85)


if __name__ == '__main__':
    main()
