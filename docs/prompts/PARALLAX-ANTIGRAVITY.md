# Prompt for Antigravity: 2.5D clay parallax with Google's "nano-banana-parallax" skill

Paste everything below the line into Antigravity with the `tsukubaenglish` repo open.

**Before you start:** Antigravity needs a Gemini API key with billing turned on. Put it in a `.env` file in the repo root as `GEMINI_API_KEY=...`. `.env` is git-ignored, so the key is never committed or published.

---

You are working in my repo **renjithadhvaith/tsukubaenglish** (branch `main`). It is a Vite + React + TypeScript learning hub for English at Japanese elementary schools. Lovable publishes it from GitHub, so **never force-push, rebase or amend pushed commits** (read `AGENTS.md`).

Google's skill is copied into **`.agents/skills/nano-banana-parallax/`**. Read its `SKILL.md`, `references/prompt-recipes.md` and `scripts/layer_pipeline.mjs` first. The reason we want it is **native transparency**: `layer_pipeline.mjs generate --background transparent` returns real RGBA layers. Until now we have made clay characters on green or magenta screens and keyed them out, which caused coloured fringes, see-through mouths and floating characters.

**Read and follow `docs/CLAY-ACTIVITY-CHECKLIST.md`.** It is the quality bar for everything below.

Use the skill's planning, layer and QA method, but adapt it to our app as follows:
- It is a classroom app, not a marketing microsite, so skip the skill's rules about navbars, CTAs and copywriting.
- **Size limits:** school Wi-Fi and old iPads can't load 4K pictures. Generate at 4K if you like, but **ship WebP at 2560 px wide at most** (1600 px for mid and near layers that cover less of the frame). Keep each layer **under 350 KB** and each scene **under 1.2 MB**. Load scenes one at a time.
- Use the existing loaders: `public/shared/cute-loader.js` with its own clay icon, or `vPreload` on pages with voice.
- Run the skill's `npm install` inside its `scripts/` folder only. Don't add its packages to the app's `package.json`. Raw renders go in `work/`, which is git-ignored.

## Part 1, a pilot: "Hana's Day", a clay picture-book story in 2.5D (Grade 4, Let's Try 2 Unit 4)

Make a new stand-alone page `public/hanastory/index.html`, wired into the Hub as an activity in the same way as `clocktower` (`shapeact.tsx` `ClayFrame`, `meta.ts`, `actfit.ts`, `howto.tsx`, `howto-extra.ts`, `help.tsx`, tests).

**The story (6 scenes),** using the Clock Tower's world:
- 7:00 breakfast in the kitchen
- 8:00 leaving home through the house gate
- 12:00 school lunch
- 3:00 snack at home
- 7:00 bath time, with a towel on her head and a rubber duck
- 9:00 bedtime with the moon

Hana and Tokei the cat must match the existing sprites in `public/clocktower/art/` (`hana-*.webp`, `tokei-*.webp`). Pass those files as `--ref`.

**Layers in each scene:**
- `z-scene`: the room or place, with food and objects already set properly on the furniture.
- `z-mid`: Hana, **standing on the floor in the right perspective**, bleeding off the bottom edge if her feet would otherwise float.
- `z-near`: a foreground frame that bleeds off one or two edges, such as a curtain, a plant, the edge of a table, or the gate post.

**How it moves:** on the classroom TV the page plays by itself like a picture book. ▶ moves to the next scene with a smooth 2.5D camera push and the layers move at different speeds. On a tablet the class can also swipe or scroll.

**English:** each scene shows and says two lines with the Hub voice (`hubSay` / `vPreload`, as in `public/clocktower`), for example "What time is it?" and "It's seven o'clock. It's breakfast time!". Hana's clock is drawn on screen. At the end, a "Your turn!" page asks "What time is breakfast?" so pairs can talk.

**Quality bar:**
- At least 3 real planes in every scene.
- No floating characters.
- No pasted props.
- Text stays readable on every background (use the skill's `qa_capture.mjs` contrast check).
- Smooth on an iPad at 1024×768.

## Part 2, using it in an existing game: the Clay Diner counter

In `public/claydiner/` the customers stand in front of the counter, and only the screen edge hides their feet.

1. Generate a **`z-near` transparent layer of just the counter front and its stools** from `art/diner.webp` (`--ref`).
2. Draw it **over** the customers, so they stand naturally behind the counter and their legs are hidden by real wood.
3. Keep `custFeet()` as a fallback.
4. Check every customer at 1280×720, 1024×768 and 1190×784.

## Part 3, only if Parts 1 and 2 pass: re-make the keyed sprites

Re-generate the Clay Diner animals and the Clock Tower Hana poses as **native transparent PNGs**, so there is no chroma key, no fringes and no hole filling.

- Keep the same file names and the same look.
- Put before and after contact sheets in `docs/concept-art/parallax/`.

## Finish

- **Tests:** add `src/arcade/games/phase11.test.ts`. It must check that the activity is registered, that every image the pages name exists and is under the size limits, and that the voice hooks `__hs.missing()` return `[]`.
- **Checks:** run `npx vitest run src/arcade`, `npx tsc --noEmit -p .` (no new errors) and `npx vite build`.
- **Review:**
  1. Play the whole story and the diner on all three screen sizes.
  2. Take screenshots and save them in `docs/concept-art/parallax/`.
  3. Critique them honestly against the checklist, and fix what you find.
  4. Do this twice.
- **Record and push:** add a section to `docs/HUB-RECORD.md`, then commit and push to `main`. If `public/voice/index.json` conflicts, take the remote file and merge your pack again.
- **Final message to me:** list what you made, roughly how many images you generated (it costs API credit), anything still below the bar, and what I must do (record voices, press Publish in Lovable).
