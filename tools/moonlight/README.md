# 🎸 Moonlight Encore (Fun Zone, Dec 2026)

A musical journey made in Google Labs Pillowfort (Phaser 4.2.1, Standard engine), in the spirit of dreamy musical adventures
but with original characters. Art direction: Renjith's own concept paintings (`docs/concept-art/moonlight-encore-world1.jpg`,
`-world2.jpg`), described to Pillowfort in words (its upload button opens a file window inside its own frame).

- Rin (yellow scarf, crystal guitar) walks through the moonlit Sky Garden; 8 cosmic creatures (owl, deer, fox, lantern-whale,
  dragon, crane, koi, moth) each sing a sentence shown as stress orbs; the player taps ▶ on the STRESSED beats; 2 tries, then
  the path opens anyway. Finale: concert at the Melody Castle.
- Sentences: `src/sentences.ts` (`{ text, stress }`, built-in 8). The Fun Zone sends the picked grade / unit sentences in `#s=…`
  using `surfData()` from `src/arcade/lib/pillowData.ts` (same format as Sound Wave Surf).
- Hub page `public/moonlight/`: no CDN / Pillowfort scripts, WebP pictures at native size, MP3 music (from a 5.9 MB WAV),
  Hub voice (`src/hubvoice.ts`, reads trims.json too), browser-only saves, rotate-your-phone note.
- Fixed from the Pillowfort version: stress of "can you SEE the MOON?" and "I can PLAY the gui-TAR."

Build: copy `src/` next to `shim/phaser.ts` (`export default (globalThis as any).Phaser;`), then
`npx esbuild src/main.ts --bundle --format=iife --target=es2020 --minify --alias:phaser=./shim/phaser.ts --outfile=out/game.js`
and copy `out/game.js` to `public/moonlight/game.js`. `index.html.pillowfort` is the original page.

## v2 (7 Dec)
New Pillowfort export redrawn from the concept art: layers sky_planet_bg, far/mid_islands_layer, cliff_path_ground, top_blossom_canopy; sprites rin_hero_idle/run_8x4, moon_owl_idle/sing, cliff_perch, pedestal_lantern. Rin's feet sit on the cliff path. Merged 3-way with the Hub edits; unused v1 assets removed.

## v3 (8 Dec, painted world)
Backgrounds redrawn in Google Flow from the concept-art brief (see docs/HUB-RECORD.md, 8 Dec late night). Sizes: skies and castle
2376×1008 (opaque), far islands 3200×794, mid islands 3096×768, cliff path 4080×506 (walkable grass row 178), canopy 4080×506
(flowers reach row ~404), all transparent WebP cut from a green screen with `scripts/chroma-key.py`. `layoutAll()` reads each
texture's own size. New: `fog.webp` (two mist bands, SCREEN blend), `ray.webp` (moonbeams), twinkling stars, vignette.

## v4 (9 Dec, cinematic cast)
Rin (`rin_hero_idle.webp`, `rin_hero_run_6x1.webp` 6×512 cells) and every creature repainted in Google Flow and cut from a green screen; `opaqueHeight` in `world.ts` = each new picture's height.
