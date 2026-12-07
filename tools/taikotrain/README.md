# 🥁 Taiko Festival Train (Fun Zone, Dec 2026)

Made in Google Labs Pillowfort as "Lantern Beat Express" (Phaser 4.2.1, Standard engine), then made self-contained for the Hub:

- `public/taikotrain/`: `index.html` (no CDN / Pillowfort scripts, rotate-your-phone note), `game.js`, `vendor/phaser.min.js`, WebP pictures, festival music (MP3), OFL fonts.
- Phrases are read with the Hub's recorded voice (`src/hubvoice.ts`); the tablet voice only if a phrase has no clip.
- Phrases: `src/data/phrases.ts`. 22 phrases (10 from Pillowfort + 12 classroom phrases; all 22 have Hub voice clips); `dealPhrases()` picks 10 per game, at least 3 with a gap that does not link.
- Finale parade: one-line labels, each car as wide as its phrase.
- Stall banners redrawn by Pillowfort (Dec 2026) so the kana are correct: たこ焼き, かき氷, 金魚すくい, わたあめ, やきそば, りんごあめ.

Build: as tools/fireflies/README.md, output to `public/taikotrain/game.js`.
