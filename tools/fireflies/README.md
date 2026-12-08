# 🌾 Firefly Rice Fields (Fun Zone, Dec 2026)

Made in Google Labs Pillowfort (Phaser 4.2.1, Standard engine), then made self-contained for the Hub:

- `public/fireflies/`: `index.html` (no CDN / Pillowfort scripts, rotate-your-phone note), `game.js` (esbuild bundle), `vendor/phaser.min.js`, WebP pictures, the koto music (MP3), OFL fonts.
- Words are read with the Hub's recorded voice (`src/hubvoice.ts` → `../voice/index.json`); the tablet voice only if a word has no clip.
- Word pairs: `src/data/wordPairs.ts` (L/R, B/V, S/TH, SI/SHI, F/H; "food / who'd" replaced by "fit / hit").
- Saves (best score, music on/off) use browser storage only.

Build: copy `src/` next to a `shim/phaser.ts` (`export default (globalThis as any).Phaser;`), then
`npx esbuild src/main.ts --bundle --format=iife --target=es2020 --minify --alias:phaser=./shim/phaser.ts --outfile=out/game.js`
and copy `out/game.js` to `public/fireflies/game.js`. `index.html.pillowfort` is the original page.

## Visual upgrade (7 Dec 2026)
Renjith: "visuals are not as great as Sound Wave Surf". Pillowfort was asked for a visual-only upgrade: the sky moves from
sunset to starry night over the 10 rounds (`src/visuals/SkyPalette.ts`), layered parallax (new `layer_mountains`,
`layer_shrine_hill`, `moon_painted`, `cloud_wisp`), mirrored shimmering water reflections and glowing firefly trails
(`LivingWorldRenderer.ts`, `PooledVfx.ts`), and a clay-style child in a yukata who holds the jar and cheers / worries
(`ChildKeeper.ts`, `child_keeper_sheet_4x1`). Finale: the fireflies make a heart of light.
Merged 3-way onto the Hub version (base = first export, mine = Hub changes, theirs = upgrade): Hub voice, fit/hit pair and
browser-only saves are kept. Backgrounds stay 2048×1024 (WebP): the code sizes layers from the picture size.

## Storybook paint-over (9 Dec 2026)
`paddy_painted.webp` (Google Flow, 1376×768) is drawn by `LivingWorldRenderer` at depth 5.35, cover-fit, over the procedural sky, water, mountains, shrine and dikes. New `rice_foreground.webp`, `child_keeper_sheet_4x1.webp` (same 4 frame meanings) and `frog.webp`.
