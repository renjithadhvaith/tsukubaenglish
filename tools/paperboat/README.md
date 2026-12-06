# ⛵ Paper Boat River: source

Made in Google Labs **Pillowfort** (7 Dec 2026, account renbol2025, project "Paper Boat River", Standard engine = Phaser 4.2.1)
from the prompt in `docs/HUB-RECORD.md`, exported with avatar menu → Download project (.zip), then edited for the Hub.
The live page is `public/paperboat/` (shown in the Fun Zone in a frame, like Window Town).

- `src/missions.ts` is the easy place to change the sentences. `buildVoyageList()` shuffles the 7 single missions each voyage,
  adds one two-step mission ("Go to the lantern. Then go under the bridge.") and "Go home to the dock."
- `src/audio.ts` `speak()` plays each sentence from the Hub voice pack (`../voice/index.json`, same `vkey` rule), tablet voice if missing.
- New sentences need voice lines: add them to `scripts/voice-paperboat.ts`, run it, then the Colab notebook (HUB-RECORD §3.2).

Build (Phaser stays a global from `public/paperboat/vendor/phaser.min.js`):

```
cd tools/paperboat && npm i --no-save phaser@4.2.1 esbuild
npx esbuild src/main.ts --bundle --format=iife --target=es2019 --alias:phaser=./shim/phaser.ts --minify --outfile=../../public/paperboat/dist/bundle.js
```
