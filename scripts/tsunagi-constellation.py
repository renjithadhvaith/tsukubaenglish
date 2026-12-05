# Measures Tsunagi's constellation from her picture (6 Dec 2026). Output pasted into src/arcade/games/skylantern/engine.ts as TSU.
import cv2, numpy as np, json
im = cv2.imread('/home/claude/tsukubaenglish/public/tsunagi/poses/001-wave.webp', cv2.IMREAD_UNCHANGED)
H0, W0 = im.shape[:2]; S = 400.0 / W0
im = cv2.resize(im, (400, int(H0 * S)), interpolation=cv2.INTER_AREA)
h, w = im.shape[:2]
b, g, r, a = [im[:, :, i].astype(int) for i in range(4)]
body = (a > 128).astype(np.uint8)
lum = 0.3 * r + 0.59 * g + 0.11 * b
inside = cv2.erode(body, np.ones((7, 7), np.uint8))
blue = (b > r + 60) & (b > g + 30)

def comps(mask, min_area):
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask.astype(np.uint8))
    return [(lab == i, st[i], cen[i]) for i in range(1, n) if st[i][4] >= min_area]

out = {}
# outline: the largest contour, simplified, then even stars along it
cs, _ = cv2.findContours(body, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
c = max(cs, key=cv2.contourArea)
ap = cv2.approxPolyDP(c, 4.5, True)[:, 0, :]
# add points so no gap is longer than 34 px
ring = []
for i in range(len(ap)):
    p, q = ap[i], ap[(i + 1) % len(ap)]; ring.append(p)
    d = np.hypot(*(q - p)); k = int(d // 34)
    for j in range(1, k + 1): ring.append(p + (q - p) * j / (k + 1))
out['ring'] = [list(map(float, p)) for p in ring]
# eyes: the two biggest dark round parts in the upper face
dark = (lum < 70) & (inside > 0) & ~blue
dc = comps(dark, 6)
round_ = [t for t in dc if t[1][2] < 2.2 * t[1][3] and t[1][4] > 150]
eyes = sorted(sorted(round_, key=lambda t: -t[1][4])[:2], key=lambda t: t[2][0])
feats = []
for m, st, cen in eyes:
    feats.append({'k': 'eye', 'c': [float(cen[0]), float(cen[1])], 'r': float(max(st[2], st[3]) / 2)})
ey = max(e[2][1] for e in eyes); etop = min(e[1][1] for e in eyes)
# eyebrows: thin dark navy strokes just above each eye (navy, so not excluded as blue)
for m, st, cen in comps((lum < 45) & (inside > 0), 6):
    x, y, ww, hh, area = st
    if y + hh < etop and etop - (y + hh) < 45 and ww > 1.3 * hh:
        ys, xs = np.nonzero(m); order = np.argsort(xs); xs, ys = xs[order], ys[order]
        feats.append({'k': 'brow', 'p': [[float(xs[i]), float(ys[i])] for i in (0, len(xs) // 2, len(xs) - 1)]})
# mouth: the dark and red open mouth below the eyes, between them
ex0, ex1 = eyes[0][2][0], eyes[1][2][0]
mouthm = (((r > g + 60) & (r > b + 20) & (lum < 160)) | dark) & (inside > 0)
yy, xx = np.mgrid[0:h, 0:w]
mouthm &= (yy > ey + 10) & (yy < ey + 90) & (xx > ex0) & (xx < ex1)
mc = comps(mouthm, 30)
if mc:
    m, st, cen = max(mc, key=lambda t: t[1][4])
    cc, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    hull = cv2.approxPolyDP(max(cc, key=cv2.contourArea), 2.5, True)[:, 0, :]
    feats.append({'k': 'mouth', 'p': [list(map(float, p)) for p in hull]})
# cheeks: pink flowers
pink = (r > 200) & (g > 120) & (b > 130) & (r - g > 30) & (inside > 0)
for m, st, cen in comps(pink, 40):
    feats.append({'k': 'cheek', 'c': [float(cen[0]), float(cen[1])], 'r': float(max(st[2], st[3]) / 2)})
# badge: the large cream disc
cream = (r > 190) & (g > 170) & (b > 120) & (abs(r - g) < 45) & (inside > 0)
bc = comps(cream, 800)
if bc:
    m, st, cen = max(bc, key=lambda t: t[1][4])
    feats.append({'k': 'badge', 'c': [float(cen[0]), float(cen[1])], 'r': float((st[2] + st[3]) / 4)})
out['feats'] = feats; out['w'] = w; out['h'] = h
json.dump(out, open('/tmp/tc/tsu.json', 'w'))
print(len(ring), [(f['k'], f.get('c') or len(f.get('p', []))) for f in feats])
# preview
can = np.zeros((h, w, 3), np.uint8); can[:] = (60, 25, 25)
R = np.array(ring, int)
cv2.polylines(can, [R], True, (230, 210, 190), 1, cv2.LINE_AA)
for p in R: cv2.circle(can, tuple(p), 2, (255, 255, 255), -1, cv2.LINE_AA)
for f in feats:
    if 'p' in f:
        P = np.array(f['p'], int); cv2.polylines(can, [P], f['k'] == 'mouth', (230, 210, 190), 1, cv2.LINE_AA)
        for p in P: cv2.circle(can, tuple(p), 2, (255, 255, 255), -1)
    else:
        c0 = np.array(f['c']); n = {'eye': 7, 'cheek': 0, 'badge': 16}[f['k']]
        cv2.circle(can, tuple(c0.astype(int)), 3 if f['k'] != 'cheek' else 2, (200, 220, 255), -1)
        if n:
            pts = [(c0 + f['r'] * 1.0 * np.array([np.cos(t), np.sin(t)])).astype(int) for t in np.linspace(0, 2 * np.pi, n, endpoint=False)]
            cv2.polylines(can, [np.array(pts)], True, (230, 210, 190), 1, cv2.LINE_AA)
            for p in pts: cv2.circle(can, tuple(p), 2, (255, 255, 255), -1)
            if f['k'] == 'badge':
                pts2 = [(c0 + f['r'] * 0.42 * np.array([np.cos(t), np.sin(t)])).astype(int) for t in np.linspace(0, 2 * np.pi, 8, endpoint=False)]
                cv2.polylines(can, [np.array(pts2)], True, (230, 210, 190), 1, cv2.LINE_AA)
                for p in pts2: cv2.circle(can, tuple(p), 2, (255, 255, 255), -1)
cv2.imwrite('/tmp/tc/preview.png', can)
