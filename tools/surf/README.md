# 🌊 Sound Wave Surf: source

Made in Google Labs **Pillowfort** (7 Dec 2026, account renbol2025; canvas + Web Audio, no engine) and edited for the Hub.
Live page: `public/surf/` (Fun Zone, in a frame). Sentences are in `src/sentences.ts` as `{text, stress}`: CAPITALS = stressed
syllable, hyphens inside words. Use real English dictionary stress (ky-O-to, pi-A-no, ta-ko-YA-ki); a lone capital "I" is the
weak pronoun. After changing sentences, rebuild and run `bun scripts/voice-surf.ts scripts/colab/voice-batches/surf.tsv`.

```
cd tools/surf && npm i --no-save esbuild
npx esbuild src/main.ts --bundle --format=iife --target=es2019 --minify --outfile=../../public/surf/game.js
```
