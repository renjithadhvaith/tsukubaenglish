# ⛵ Paper Boat River: source

Made in Google Labs **Pillowfort** (7 Dec 2026, account renbol2025, project "Paper Boat River", Standard engine = Phaser 4.2.1)
from the prompt in `docs/HUB-RECORD.md`, exported with avatar menu → Download project (.zip), then edited for the Hub.
The live page is `public/paperboat/` (shown in the Fun Zone in a frame, like Window Town).

- `src/missions.ts` is the easy place to change the sentences. `buildVoyageList()` shuffles the 7 single missions each voyage,
  adds one two-step mission ("Go to the lantern. Then go under the bridge.") and "Go home to the dock."
- `src/audio.ts` `speak()` plays each sentence from the Hub voice pack (`../voice/index.json`, same `vkey` rule), tablet voice if missing.
- New sentences need voice lines: add them to `scripts/voice-paperboat.ts`, run it, then the Colab notebook (HUB-RECORD §3.2).
- **Art & Isometric Ponyo Diorama (7 Dec 2026)**: See `ART.md`, `colab/Moonlit_River_Asset_Pipeline.ipynb`, and modular world renderers under `src/world/` (`IsometricDepthSorter`, `WaterRenderer`, `IslandTerrainRenderer`, `VegetationAnimator`, `MechanicalObjectAnimator`, `PaperBoatController`) and `src/hud/LanternSentenceHud.ts`. Features hand-painted Mt. Tsukuba sky (`ponyo_tsukuba_sky.webp`), Ponyo-style gouache water ribbons & waterfall, layered rocky cliff islands, interactive red/brass/cerulean water wheel & sluice gate, and Snowball-style staggered word-chunk animation with 65 ms hit-stop.

Build (Phaser stays a global from `public/paperboat/vendor/phaser.min.js`):

```
npx esbuild tools/paperboat/src/main.ts --bundle --format=iife --target=es2019 --alias:phaser=./tools/paperboat/shim/phaser.ts --minify --outfile=public/paperboat/game.js
```
