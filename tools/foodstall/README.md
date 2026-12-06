# 🏮 Tsunagi's Wobbly Food Stall: source

Made in Google Labs **Pillowfort** (7 Dec 2026, account renbol2025, Standard engine = Phaser 4.2.1 + Matter.js) and edited for the Hub.
The customers are Renjith's own chibi animal-ninja art (from `public/arena/fighters/`, trimmed to 512 px tall).
Live page: `public/foodstall/` (Fun Zone, in a frame). Change orders in `src/orders.ts` ({who, items, sentence}), rebuild, then
`bun scripts/voice-foodstall.ts scripts/colab/voice-batches/foodstall.tsv` for new voice lines.

```
cd tools/foodstall && npm i --no-save phaser@4.2.1 matter-js esbuild
npx esbuild src/main.ts --bundle --format=iife --target=es2019 --alias:phaser=./shim/phaser.ts --minify --outfile=../../public/foodstall/game.js
```
