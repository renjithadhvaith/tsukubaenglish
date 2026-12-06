# ❄️ Snowball Sentence: source

Made in Google Labs **Pillowfort** (7 Dec 2026, account renbol2025, Standard engine = Three.js 0.186.1 + Howler) and edited for the Hub.
Live page: `public/snowball/` (Fun Zone, in a frame). Change the sentences in `src/sentences.ts` ({chunks, ja}), then rebuild and
run `bun scripts/voice-snowball.ts scripts/colab/voice-batches/snowball.tsv` for the new voice lines.

Build (everything bundled into one file):

```
cd tools/snowball && npm i --no-save three@0.186.1 howler esbuild
npx esbuild src/main.ts --bundle --format=iife --target=es2020 --minify --outfile=../../public/snowball/game.js
```
