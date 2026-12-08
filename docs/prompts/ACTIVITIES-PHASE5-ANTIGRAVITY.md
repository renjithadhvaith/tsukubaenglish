# Prompt for Google Antigravity: Activities phase 5 and 6 (clay picture guides for the rest)

Paste everything below the line into Antigravity, with the `tsukubaenglish` repo open as the workspace.

---

## Who you are working for

I am Renjith, an ALT (assistant English teacher) at elementary and junior high schools in Tsukuba, Japan. This repo,
`renjithadhvaith/tsukubaenglish`, is **Renjith's Learning Hub**: English games and classroom activities my students use on
school iPads and Chromebooks, and that I project on the classroom TV. It is built with Lovable (React + TanStack Start) and
published from Lovable at tsukubaenglish.lovable.app. Elementary (ES) grades 3–6 use Let's Try 1–2 and New Horizon Elementary
5–6. Junior high (JHS, grades 7–9 in the code = 中1–中3) uses New Horizon 1–3.

## The goal

The **Activities** tab has speaking activities for the whole class. ES children often don't understand how to start an
activity from the English instructions alone. In phase 4 I fixed that for five activities with a **clay picture guide** and a
**sample round**. Do the same for the activities below, and give each one its own claymation pictures, so every activity is
fun, clear and beautiful for grades 3–6. Work in two batches and push after each one.

## Rules you must follow (read `AGENTS.md` first)

1. The repo is connected to Lovable. **Never force-push, rebase, amend or squash pushed commits.** Push normal commits to
   `main` only. Every pushed commit must build and pass the tests, because it syncs straight into Lovable.
2. **Do not deploy to Netlify.** I publish myself from Lovable (Publish → Update).
3. **Keep the existing interface.** Add to the activities; don't remove or rename their buttons, steps, dialogue, scoring or
   teacher plan. Every new picture must fall back to its emoji if the file is missing (use `ClayImg`, which already does this).
4. English must be correct and at the grade's level (Let's Try / NH5–6 wording for grades 3–6). Japanese must be
   easy (hiragana first, a few common kanji with reading in brackets is fine), friendly and natural for a 9-year-old.
5. After each batch, add a section to `docs/HUB-RECORD.md` (copy the style of "Activities phase 4" at the end of the file).
   If you change how any voice line sounds, also add a line to the **Voice fix log** table in `VOICE-PRONUNCIATION.md`.
6. Commit messages end with these two lines:
   ```
   Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
   Claude-Session: https://claude.ai/code/session_011LrGtsq7hwKy9oaGuPq7MY
   ```
   (or your own Antigravity attribution line if you prefer, but keep the commit otherwise the same style:
   a one-line summary, a blank line, then short bullets).
7. When you finish, tell me in plain words what changed and remind me to **Publish → Update in Lovable**. If you need me to
   make voices in Colab, give me the exact file to upload and which notebook to open (`scripts/colab/Learning_Hub_Voices.ipynb`).

## What already exists (study these before writing code)

- `src/arcade/games/howto.tsx` — the system to reuse:
  - `GUIDES: Record<string, Guide>`, where `Guide = { steps: Step[]; demo: Frame[] }`.
  - `Step = [img, emoji, ja, en]`: exactly **3 steps** per activity.
  - `Frame = { img, e, who, en, ja, say? }`: a **5–7 frame** sample round. `who` is `'🧑‍🏫'` for the teacher or `'A'`/`'B'`/`'C'`
    for children. `say` is what is spoken when `en` holds stage directions (e.g. `en: '(in a sad voice) Really?'`,
    `say: 'Really?'`); otherwise a leading `( … )` is stripped before speaking.
  - `G(name)` → `/clayart/guide/<name>.webp`. Existing guide pictures you can reuse: `act, count, eyes, gacha, hand, pass, peek,
    point, report, talk, team, win` (all in `public/clayart/guide/`).
  - `IMG.feel / weather / spy / gacha / reveal` helpers. Add new helpers the same way (e.g. `IMG.twin(k)`).
  - `HowTo({ id, grade })` renders "🧸 あそびかた (How to play)" + "▶ おためし (Sample round)". It opens by itself the first time
    per device for grade ≤ 6 (`localStorage 'howto.<id>'`).
  - `SampleRound` speaks each line with `speakLine` (Kokoro voice pack if the line exists, else the browser voice).
- Where `<HowTo>` goes in an activity: straight after `<Best ctx={ctx} id="…" />` (or after `<Plan … />` if there is no Best) and
  **before** `<Criteria …>`. Look at `SayItLike` and `Spyfall` in `topacts.tsx`, `MysteryReveal` and `FlashCount` in
  `langacts.tsx`, and `GachaTalk` in `altacts.tsx`. Those are the reference implementations.
- `src/arcade/games/clayart.tsx`: `CLAY = '/clayart/'`, `ClayImg({ src, e, className })` (picture with emoji fallback).
- `src/arcade/games/activities.css`: all activity styles. Phase 4 styles are under the `.ht*`, `.sl-*`, `.sp-*`, `.rv-*`,
  `.fc-*`, `.gc-*` classes. Add new ones in the same way, and give every animation a `@media (prefers-reduced-motion: reduce)`
  rule that turns it off.
- `src/arcade/games/phase4.test.ts`: the test pattern. It checks that every guide has 3 steps and 5–7 frames, that every
  picture a guide uses exists in `public/`, and that `<HowTo id="…"` is wired into each activity. Write `phase5.test.ts` and
  `phase6.test.ts` the same way.
- `src/arcade/games/actfit.ts`: the grades each activity suits. `lvl(ctx)` (used inside the activities) gives the level:
  `L <= 0` is ES.

## How to make the clay pictures

Use your built-in image generation (Nano Banana / Gemini image). If you can't generate images, tell me and stop. Don't use
stock photos or anything with a known character in it.

**One look for everything:** claymation stop-motion photograph, handmade from plasticine clay, visible fingerprints and clay
texture, soft studio lighting, gentle shadow, centered subject, plain pastel background, **no text, no letters, no numbers
written in the picture** (the app adds words itself), square 1:1. Example prompt that worked:

> Claymation stop-motion photograph, handmade from plasticine clay, visible fingerprints, soft studio lighting, small round
> plasticine clay diorama of a RAINY day: a grey clay cloud with blue clay raindrops falling, puddles, a little clay kid with a
> yellow umbrella and yellow rain boots on a green hill, centered, plain pastel cream background. No text.

**The class kid (use this exact description whenever a single child is the subject, so it looks like the same child as the
8 feeling faces in Say It Like):** "the same cute round chibi clay kid: round peach face, short black hair, big expressive eyes,
yellow school hat (Japanese elementary style), blue shirt". For group pictures, the existing guide pictures show a mixed group
of chibi clay children; match that.

**Files:** convert each picture to **webp, 640×640, quality 80** (about 15–40 KB each). For example:
`python3 -c "from PIL import Image; Image.open('in.png').convert('RGB').resize((640,640), Image.LANCZOS).save('out.webp','WEBP',quality=80)"`.
Put them in `public/clayart/<activity>/<name>.webp` (lower-case, hyphens). New guide-step pictures go in `public/clayart/guide/`.
Keep each batch under about 1.5 MB in total.

**Check every picture before you keep it:** one subject only (the model sometimes merges two prompts into one picture),
nothing scary or violent, no text or numbers, faces cute, and the picture clearly shows the word or idea at thumbnail size on
a phone. Remake any that fail.

## Batch A (phase 5): Secret Number, Find Your Twin, Class Spectrum

For each activity: add a `GUIDES` entry (3 steps + 5–7 frames), wire `<HowTo id="…" grade={ctx.grade} />`, and add clay art
inside the activity itself. Read each activity's code first. The ideas below are a starting point; improve them if the code
suggests something better.

1. **🔢 Secret Number** (`id: 'secretnum'`, `SecretNumber` in `src/arcade/games/langacts.tsx`). Dialogue: "Is it twelve?" →
   "No. Higher!" → "Is it fifteen?" → "Yes! My lucky number is fifteen." → "Why?" → "My birthday is May 15th!"
   - Guide: ① a child secretly chooses a number (clay kid hiding a card behind their back), ② the class asks "Is it …?" and the
     child answers "Higher!" / "Lower!", ③ when someone gets it, the child says WHY the number is special.
   - Clay art: `secretnum/secret.webp` (kid hiding a card), `secretnum/higher.webp` (kid pointing up, big clay up-arrow),
     `secretnum/lower.webp` (pointing down, down-arrow), `secretnum/bingo.webp` (confetti celebration). Show the higher/lower
     picture next to the number pad (`.la-pad`) when that hint is given, and the bingo picture when the number is found.
2. **👯 Find Your Twin** (`id: 'twin'`, `FindTwin` in `src/arcade/games/funacts.tsx`). Everyone makes a secret 5-letter code from
   their own A/B choices (e.g. ABBAB), then asks "Which do you like, A or B?" to find a classmate with the same code.
   - Guide: ① choose A or B five times and write your code, ② walk and ask "Which do you like, A or B?", ③ same code = twins,
     high-five!
   - Clay art: `twin/twins.webp` (two identical clay kids high-fiving), `twin/code.webp` (a clay card with five coloured dots
     on it, NO letters), plus a clay picture for each built-in A/B choice the activity offers when it is not using unit pictures
     (check the code for its list; for ES it uses pairs of unit pictures, so only add pictures for the built-in list).
3. **🌈 Class Spectrum** (`id: 'spectrum'`, `ClassSpectrum` in `src/arcade/games/langacts.tsx`). Students give a true answer and
   stand on a line from one end to the other (like / can / how often), then ask "Why?" or a follow-up.
   - Guide: ① listen to the question, ② stand on the line where your true answer is, ③ ask a friend near you "Why?".
   - Clay art: `spectrum/line.webp` (a long clay rainbow road with small clay kids standing at different points), and one
     picture for each end type the activity uses (e.g. `love.webp` hugging a heart / `no.webp` crossed arms;
     `always.webp` / `never.webp`). Put the two end pictures at the ends of the on-screen spectrum.

Then: write `src/arcade/games/phase5.test.ts`, run the checks (below), update `docs/HUB-RECORD.md` ("Activities phase 5"),
commit and push.

## Batch B (phase 6): Class Feud, Secret Strike, Janken Steal, Desert Island, Survey Reporter

1. **🏆 Class Feud** (`id: 'feud'`, `ClassFeud` in `altacts.tsx`). A secret class survey (heads down, hands up), then teams guess
   the top 3 answers. Clay art: `feud/stage.webp` (clay TV game-show stage with two team desks), `feud/buzzer.webp`,
   `feud/strike.webp` (a big red clay ✗ shape; a shape, not a letter). Show the strike picture for each wrong guess.
2. **🎳 Secret Strike** (`id: 'strike'`, `SecretStrike` in `altacts.tsx`). Each team writes one true secret about its members;
   other teams ask Yes/No questions; a correct guess = strike. Clay art: `strike/envelope.webp` (sealed clay envelope),
   `strike/pins.webp` (clay bowling ball knocking down pins) for a correct guess.
3. **✊ Janken Steal** (`id: 'jsteal'`, `JankenSteal` in `altacts.tsx`). Ask a classmate from another team; your teammate REPORTS
   the answer to the class; a correct report earns a janken to steal points. Clay art: `janken/rock.webp`, `janken/paper.webp`,
   `janken/scissors.webp` (clay hands), `janken/report.webp` (a child telling the class). Use the hands in the janken step.
4. **🏝️ Desert Island** (`id: 'island'`, `DesertIsland` in `funacts.tsx`). Groups choose 3 items and justify them, then twist
   cards force creative uses. Clay art: `island/island.webp` (small clay island with a palm tree), one clay picture for each
   of the 15 items in `ISLAND` (rope, pot, guitar, umbrella, smartphone with an empty battery, chocolate, blanket, mirror,
   dictionary, frying pan, soccer ball, cat, flashlight, notebook, sunglasses) and one for each of the 10 `TWISTS` (storm,
   hungry, shark near the beach — friendly cartoon shark, dark night, a ship far away, bored, cold night, monkey steals food,
   smoking volcano — cute, not scary, friend's birthday). File names: `island/item-<word>.webp`, `island/twist-<word>.webp`.
5. **📊 Survey Reporter** (`id: 'survey'`, `Survey` in `src/arcade/games/sentences.tsx`; also `survey2` / `SurveyReport` in
   `src/arcade/games/activities.tsx` — give both the same guide). Ask classmates, count, then report with numbers. Clay art:
   `survey/clipboard.webp` (kid with a clay clipboard asking a friend), `survey/chart.webp` (a clay bar chart, no numbers).

Then: `phase6.test.ts`, checks, `docs/HUB-RECORD.md` ("Activities phase 6"), commit and push.

## Also in Batch B: one level per grade

Secret Strike, Gacha Talk (`GachaTalk` in `altacts.tsx`) and Psychology Test (`PsychTest` in `altacts.tsx`) should give each
grade band its own wording, using `lvl(ctx)` / `ctx.grade` like Psychology Test already does with `mode`:
- grades 3–4 (Let's Try): single words and "I like ___." / "Do you like ___?";
- grades 5–6 (NH Elementary): "I can ___.", "I want to ___.", "What ___ do you like?";
- 中1: present tense and can; 中2: past tense, "When …,"; 中3: "If I were …, I would …".
Gacha Talk: give every capsule mission a version for each band. Keep the old wording as the JHS version so nothing a teacher
relies on disappears.

## Voices for the sample rounds (after both batches)

The sample-round lines currently use the browser voice. Make a list of every line the guides can speak:
write `scripts/voice-howto.ts`, modelled on `scripts/voice-dec8-games.ts`. Import `GUIDES` from `src/arcade/games/howto.tsx`,
take `f.say || f.en` with a leading `( … )` removed, skip lines already in `public/voice/index.json`, and write
`key ⇥ pack ⇥ visible ⇥ speech` rows with `voiceRow` from `src/arcade/lib/pronounce.ts` (pack name `howto`). Run it with
`bun scripts/voice-howto.ts scripts/colab/voice-batches/howto-dec2026.tsv`, commit the TSV, and tell me to upload it in step 6
of `scripts/colab/Learning_Hub_Voices.ipynb` on my renbol2025@gmail.com Pro Colab (keep ONLY_NEW_LINES on; never tick
START_OVER). Don't make the voices yourself unless `scripts/voice-onnx/checked.py` works on your machine (it needs the
Kokoro model files, which are not in git; see `scripts/voice-onnx/README.md`).

## Checks before every push (all must pass)

1. `npx vitest run` — all test files must pass (there are about 137 files / 1146 tests now; it takes about 5 minutes).
2. `npm run build` — must finish without errors.
3. `npx tsc --noEmit -p .` — your new or changed files must have **no** errors. (Some older test files already show errors;
   leave those alone.) Note: `topacts.tsx` starts with `// @ts-nocheck`, so the type checker can't catch mistakes there. Test
   it in the browser.
4. **Look at every changed activity in a browser** at phone width (about 390 px) and at TV width (about 1280 px). Open the
   guide, play the sample round to the end, and play one real round. Check for console errors, pictures that don't load,
   text that overflows, and buttons that don't work. Simple way: run `npm run dev`, open the Activities tab, pick an ES unit
   (e.g. grade 5), and open each activity. Clear `localStorage` keys `howto.*` to see the first-time guide again.
5. `git status` must show no stray files (screenshots, temporary harness folders, `.env`).

## When you are done

Tell me in a short message: which activities changed, what the children will see, how many pictures you added (and the
total size), the commit hashes, and anything you couldn't finish. End with: "Open Lovable on your phone and tap
Publish → Update."
