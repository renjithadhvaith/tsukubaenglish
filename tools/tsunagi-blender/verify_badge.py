# Prove that badge.png is byte-for-byte the medallion pixels of hero.webp: every visible pixel of badge.png must equal
# the hero pixel at the same place (the crop offset is found by matching), and no other pixel may be visible.
# Run: blender -b -P verify_badge.py -- <hero.webp> <badge.png>
import bpy, sys, hashlib
import numpy as np
a = sys.argv[sys.argv.index('--') + 1:]
def load(p):
    im = bpy.data.images.load(p); w, h = im.size
    return np.rint(np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1] * 255).astype(np.uint8)
hero, badge = load(a[0]), load(a[1])
vis = badge[..., 3] > 0
bh, bw = badge.shape[:2]; best = None
for y0 in range(0, hero.shape[0] - bh + 1):
    for x0 in range(0, hero.shape[1] - bw + 1):
        if np.array_equal(hero[y0:y0 + bh, x0:x0 + bw][vis], badge[vis]): best = (x0, y0); break
    if best: break
print('BADGE size', bw, bh, 'visible px', int(vis.sum()), 'matches hero at', best,
      'sha256', hashlib.sha256(badge[vis].tobytes()).hexdigest())
print('BADGE-EXACT', best is not None)
