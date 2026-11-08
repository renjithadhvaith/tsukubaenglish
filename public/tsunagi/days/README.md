# Tsunagi's Day: clay comic panels

`two-tsunagis/p1…p6.webp` (1600×1000) and `p1-lite…p6-lite.webp` (960×600, light mode) are miniature clay sets rendered
in Blender 4.5 by `tools/tsunagi-blender/comic.py`. Tsunagi in them is the approved v11 clay model
(`tools/tsunagi-blender/tsunagi-v11.py`), posed per panel from a small pose library. Pon, Kyu and Murasaki's eye are
original clay characters built in the same script.

## The medallion is never rendered

Tsunagi's chest carries a plain disc in every render. The reader lays `/tsunagi/badge.png` over it at the place Blender
measured from the camera (`badge` in `src/arcade/data/tsunagiDays.ts`). `badge.png` is the medallion cut unchanged from
`hero.webp`: every visible pixel equals the hero pixel at offset (192, 295). Visible-pixel SHA-256:
`a2820b0a396af2b2c81f75f29435963c7e8f80732d78557a8f3f120e2ceed9f3`. Check it again with
`blender -b -P tools/tsunagi-blender/verify_badge.py -- public/tsunagi/hero.webp public/tsunagi/badge.png`.

## Re-rendering a panel

```
blender -b -P tools/tsunagi-blender/comic.py -- p3 <out_dir> 64 100
blender -b -P tools/tsunagi-blender/towebp.py -- <out_dir>/p3.png public/tsunagi/days/two-tsunagis p3
```

`comic.py` prints the panel's badge position (and any object that would cover it, `blocked_by`, which must be empty);
copy it into the panel's `badge` in `tsunagiDays.ts`.
