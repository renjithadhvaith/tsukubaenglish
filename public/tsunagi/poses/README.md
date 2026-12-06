Tsunagi poses (2026-11-10). 66 Tsunagi poses cut from Renjith's pose sheets (his 50 approved, cleaned with remove.bg, + 16 more), upscaled 3×
(alpha-safe Lanczos + a light sharpen). Never redrawn, mirrored or stretched. File name = pose id in
src/arcade/data/tsunagiPoses.ts (which also holds each pose's measurements, line, sound and where it is used).
Used by 🏠 Tsunagi's House (a new pose every visit) and the island's Tsunagi (a pose at every stop).

2026-11-13 — L-nose fix. 64 of the 66 poses only had a faint dot where the nose should be. Tsunagi's L-shaped clay nose
(the L of A-L-T) was copied from hero.webp and baked straight into each pose's pixels: scaled to that pose's eye distance,
turned with the eye line, and tinted to that pose's own blue. Nothing is overlaid at run time, so the nose and the body
always arrive together (unlike the chest-badge overlay in the comic panels). Left as they were: 009-watching-tv (seen
from behind) and 095-sleeping-on-pillow (face on the pillow). Tool: scratch script, not kept in the repo.

2026-12-06 — 114-thinking-chin added (67 poses). Renjith's own 3D render of Tsunagi thinking, finger on her chin. The
picture came with a checkerboard drawn into it (not real transparency); it was cut out with rembg (isnet-general-use),
edges checked on a dark background, nothing redrawn. Its nose is the modelled nose of the new render (kept as it is).
Also used, small, in 🪟 Window Town (public/windowtown/tsunagi.png).
