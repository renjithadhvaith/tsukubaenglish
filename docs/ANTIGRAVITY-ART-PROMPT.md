# Prompt for Google Antigravity: art upgrade of the Learning Hub games

Paste everything below the line into Antigravity, with the `tsukubaenglish` repo open as the workspace.

---

## Who you are working for

I am Renjith, an ALT (assistant English teacher) at junior high and elementary schools in Tsukuba, Japan. This repo, `renjithadhvaith/tsukubaenglish`, is **Renjith's Learning Hub**: English games my students play on school iPads, Chromebooks and phones, and that I project in class. It is built with Lovable (React + TanStack Start) and published from Lovable at tsukubaenglish.lovable.app.

## The goal

Raise the art of every game to the level of the games best known for their art: hand-painted, illustrated, storybook-quality worlds where every frame could be a poster. Think of the craft in *Everdell*, *Wingspan*, *Dixit*, *Root*, *Ori and the Will of the Wisps*, *Hollow Knight*, *Gris*, *Okami*, *Spiritfarer* and *The Artful Escape*: one strong art direction per game, a deliberate colour palette, depth through layered parallax, soft light and glow, and small living details (wind, sparkles, birds, water) that make the world breathe.

**No game in this repo is the benchmark yet.** Moonlight Encore (`public/moonlight`) is only about 60% of what I want, so treat it as a starting point to beat, not a target. Aim for the games named above.

What I do like, and want more of: the **sentence animation in Snowball** (`public/snowball`, source `tools/snowball/src`). The way the word chunks fly, bounce and snap into place is the feel I want for words, sentences and answers in every game. Study how it is done and bring that motion to the other games.

## Games to upgrade (do them one at a time, in this order)

Phaser 3 games (source in `tools/<name>/src`, built output in `public/<name>/`):
1. `paperboat`: **Paper Boat river game — start here.** Students steer a paper boat with Go straight / Turn left / Turn right. It needs to feel smooth: the boat should glide and turn on curved, eased paths, the water should flow and ripple around it, and nothing should jump or stutter.
2. `fireflies`: Firefly Rice Fields
3. `taikotrain`: Taiko Festival Train
4. `foodstall`: festival food stall
5. `surf`: Sound Wave Surf
6. `snowball`: snowball sentence builder (keep its sentence animation; upgrade the world around it)
7. `moonlight`: Moonlight Encore (take it from 60% to 100%)
8. `public/windowtown/index.html`: Window Town

React/canvas Fun Zone games (in `src/arcade/games/`, listed in `FUN_GAMES` in `funzone.tsx`): catapult, slicer, wave, skyfour, reels, turtles, lily, swapsquad, firefly (maze), paint, snowfort.

## Art direction for each game

Before you change any code, write a short **art bible** for the game in `tools/<name>/ART.md`:
- the mood in one sentence
- a palette of 6–8 hex colours: a dark base, two mid tones, a glow colour and an accent
- the light source and time of day
- the layers from back to front, for example: sky → far → mid → play ground → foreground framing → particles
- 3 "living details" that move, for example wind in the rice, lantern flicker, koi ripples

Then generate a concept frame with your image tool (Nano Banana / Imagen, if available in this workspace) and show it to me **before you build**. Japanese settings fit the students: rice fields, festivals, shrines, snowy towns, seasons in Tsukuba (Mt. Tsukuba, cherry blossom, autumn leaves).

## Use agent skills from GitHub first

Before you start, look on GitHub for agent skills (folders with a `SKILL.md`) that will make this work smoother, and install the useful ones into `.agent/skills/` in this workspace. Antigravity reads skills from there. Good places to start:
- the official Phaser skills in the `phaserjs/phaser` repo (particles, tweens, render textures, cameras, input, performance). They are written for Phaser 4. **This repo uses Phaser 3**, so use the ideas that apply to Phaser 3 and do not upgrade Phaser without asking me.
- web game and game development skills, e.g. `vudovn/antigravity-kit` (web-games, game-development) and `sickn33/antigravity-awesome-skills`
- skills for image generation, animation and game feel, front-end design, and browser testing (Chrome DevTools / Playwright) to check fps and take screenshots

Read each skill before installing it. Install only skills from repos with real use (stars and recent updates), and none that run unknown scripts or ask for keys. Tell me which skills you installed and why. Commit the `.agent/skills/` folder so the next session has them.

## Technical ways to get there

- **Painted assets**: 2048×1024 backgrounds per parallax layer, with transparent edges where a layer must show the one behind. Characters as sprite sheets (idle, run, react) with a consistent outline and lighting. Export as WebP: quality 80–82 for backgrounds, 90 for sprites, at native size. Audio as MP3 112k.
- **Depth**: at least 5 parallax layers. Darker, bluer and blurrier further back, plus atmospheric haze between layers.
- **Light**: Phaser 3.80+ WebGL FX (`preFX` / `postFX`): Bloom, Glow on interactive objects, a soft Vignette, colour-grading tints between scenes; additive-blend glow sprites for lamps, moons and fireflies; optionally Light2D with normal maps for torch light on stone.
- **Life**: particle emitters (petals, snow, embers, dust motes, fireflies), tweened sway on plants, idle "breathing" on characters, water shimmer from scrolling tile offsets.
- **Smooth motion**: move everything with tweens and easing curves (sine, cubic, back), never with jumps. Turns follow curves (Bézier or spline paths), and speed changes ease in and out. Use delta-time in update loops so motion is the same at 30, 60 or 120 fps.
- **Feel (juice)**: squash and stretch on taps, hit-stop for 60–80 ms on a correct answer, a small camera shake, a burst of particles, sound for every touch, an eased UI with soft shadows and rounded glassy panels.
- **Typography**: one display font per game for titles, and the Hub's rounded UI font for English and Japanese text. Japanese text must render correctly (kana and kanji, no tofu boxes).

## Hard rules (do not break these)

1. **Never deploy to Netlify.** Never make a commit whose message starts with "🚀 deploy". I publish from Lovable myself.
2. **Keep the learning content and game logic.** The words, sentences, stress patterns, scoring, `window.game` test hooks and how a game reads `#s=` sentence data from the Hub must keep working exactly as now.
3. **Keep the voice system.** Games speak through `hubvoice.ts` and the recorded Kokoro American voice packs (`af_heart`) plus `trims.json`. Do not swap in browser speech or another TTS voice. New lines must be recorded with the same voice (see `VOICE-PRONUNCIATION.md`).
4. **Phones and school iPads first.** Test at 844×390, 915×412, 740×360 (landscape phone) and 1180×820 (iPad), with a "turn your phone sideways" screen in portrait. Keep 50–60 fps on a mid-range Android phone. Keep each game's assets under about 6 MB, lazy-load later scenes, and do not use textures larger than 2048 px.
5. **The build pattern stays the same.** Phaser is loaded globally from `vendor/phaser.min.js` and bundled through the `shim/phaser.ts` alias with esbuild (see each `tools/<name>/README.md`). Copy `out/game.js` into `public/<name>/game.js`.
6. **Watch tiled layers for seams.** Some games turn on GPU hardware repeat for tile sprites. A tile sprite must never be taller than its texture's opaque area, or its edge row will sample the opposite edge and draw a thin line across the screen. Moonlight had this bug on 7 Dec 2026.
7. **Tests must pass**: `npx vitest run` and `npm run build`. Each game has a test (for example `fireflies.test.ts`).
8. **Keep records.** After each game, add a dated line to `docs/HUB-RECORD.md` and update `tools/<name>/README.md`. If you change any voice or pronunciation, add a row to the Voice fix log in `VOICE-PRONUNCIATION.md`.
9. **Original art only.** No copyrighted characters, logos or likenesses. Tsunagi, the Hub's clay bear mascot, may appear in her existing style.

## How to work

For each game, one at a time:
1. Read its source and README, then play it in the browser and take "before" screenshots at the phone and iPad sizes above.
2. Write `ART.md` and a concept frame, then **stop and show me** both.
3. After I say OK, make the assets and code changes on a branch named `art/<name>`.
4. Play the whole game through to the results screen. Take "after" screenshots at the same sizes, and check the console for errors and the fps.
5. Show me before/after side by side, and list what changed and the asset size.
6. When I approve, merge to `main` and push. Do not deploy. I will publish in Lovable.

First, find and install the GitHub skills (see above) and tell me which ones you chose. Then start with **Paper Boat**: read it, play it, take the before screenshots and show me its art bible and concept frame.
