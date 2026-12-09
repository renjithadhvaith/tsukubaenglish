# Two Antigravity prompts (10 Dec 2026)

Paste **one prompt per Antigravity task**. Run Prompt 5 (the audit) first if you can: it only looks and writes a report, so nothing can break.
Both prompts expect the repo `renjithadhvaith/tsukubaenglish` (Lovable-synced, branch `main`).

---

## Prompt 1 — Clay pictures for words that have no good emoji (Nano Banana)

```
You are working in the repo renjithadhvaith/tsukubaenglish (a Lovable-synced React + Vite app for English
classes in Tsukuba, Japan: elementary Grades 3–6 and junior high 1–3). Read AGENTS.md first and follow it.

GOAL
Give about 40 vocabulary words their own clay picture, made with Nano Banana, for words whose current emoji
is weak, wrong or missing (Japanese things, school events, abstract words). Nothing else changes.

HOW PICTURES WORK NOW (read these before you start)
- public/vocab/README.md and src/arcade/data/vocabEmoji.ts. VOCAB_ART is the ONLY place that links a word to
  its picture (key = the word as written in src/arcade/data/units.ts, lower-case; `emoji` = the emoji the word
  shows today in units.ts). Every game shows pictures through <Pic p w /> → VocabularyEmoji, so you do not
  touch any game code.
- Today every file is public/vocab/<kind>-<word>.svg. Look at 10 of them (e.g. food-*.svg, school-*.svg,
  event-*.svg) so your pictures match their look.

STEP 1 — choose the words (write the list first, then stop and show it to me)
- Go through src/arcade/data/units.ts (all grades). Pick up to 40 words that are NOT already in VOCAB_ART and
  whose emoji does not clearly show the word. Priority:
  1) Japanese things: natto, onigiri, randoseru, kotatsu, furoshiki, kendama, mochi, kimono/yukata, shrine, etc.
  2) School life: sports day, school trip, chorus contest, evacuation drill, calligraphy, home economics, etc.
  3) JHS abstract words where the emoji is a guess (e.g. "important", "culture", "volunteer", "future").
- Write the list to docs/prompts/clay-words-list.md as a table: word | grade/unit | current emoji | what the
  clay picture will show (one short line). Then STOP and wait for my OK before you generate anything.

STEP 2 — make the pictures (only after my OK)
- One picture per word with Nano Banana. Prompt each one in this style:
  "A single cute 3D clay (plasticine) <thing>, children's picture-book style, soft rounded shapes, visible
  fingerprint-soft clay texture, light from the upper left, soft contact shadow under it, centered,
  3/4 view, NO text, NO letters, NO numbers, on a pure flat magenta #FF00FF background."
- The picture must show the WORD ITSELF clearly to a 9-year-old (a real natto pack with sticky beans and
  chopsticks; a real red randoseru). One subject only. Japanese things must be correct (no Chinese-style
  shrine, no wrong flag). Good manners only (no one throwing food, no unsafe actions).
- Remove the magenta background (chroma key + despill so there is no pink edge), crop to the drawing with a
  small margin, and save as public/vocab/<kind>-<word>.webp, 320 × 320, transparent, under 40 KB.
  Use the existing <kind> prefixes (food, school, event, obj, place, idea, adj, wear, people, play …).
  File names are permanent: never rename or delete an existing file.

STEP 3 — connect them (small, safe code change)
- In src/arcade/data/vocabEmoji.ts add an optional field `ext?: 'svg' | 'webp'` to VocabArt, and build every
  src as VOCAB_BASE + file + '.' + (ext || 'svg') (there are 3 places that build '.svg' today: change all 3).
- Add one VOCAB_ART line per new word with ext: 'webp', the word's current emoji in `emoji`, a correct `kind`,
  and a short `alt` (e.g. 'a pack of natto with chopsticks'). For JHS words add the Japanese meaning(s) in `ja`
  exactly as written in units.ts, as the comments in that file explain.
- Add 2 lines to public/vocab/README.md explaining the new webp pictures.

STEP 4 — check before you finish (all must pass)
- npm test  (pay attention to src/arcade/data/pictureMatch.test.ts and quizAmbiguity.test.ts: a picture must
  never also fit a WRONG answer option. If one fails, change that picture or leave that word out.)
- npm run build
- Open the app (npm run dev) and take a screenshot of 6 of the new pictures in a game (e.g. the Word of the
  Day card or a picture quiz) at 1280×720 and at phone size 390×760. Save them in docs/prompts/clay-words-shots/.

RULES
- Do not change any game, any voice file (public/voice/*), or any existing picture.
- Do not force-push, rebase or amend pushed commits. Make ONE commit:
  "Clay pictures (Nano Banana) for <n> words" and list the words in the commit message.
- If anything is unclear, ask me instead of guessing.
```

---

## Prompt 5 — Look-only screenshot check of every game (no fixing)

```
You are working in the repo renjithadhvaith/tsukubaenglish (a Lovable-synced React + Vite app with many
classroom English games). Read AGENTS.md first.

GOAL
Open every game and activity at three screen sizes, take screenshots, and write ONE report of problems.
DO NOT FIX ANYTHING. Do not change any file in src/ or public/. The only files you may add are the audit
script (scripts/audit/) and the report (docs/audit/).

WHAT TO OPEN
- Stand-alone games: every folder in public/ that has an index.html (claydiner, clocktower, oceanchain,
  memalbum, claymuseum, flowerpark, shapeshop, sentmachine, clayk, ukiyoe, txrush, fireflies, paperboat,
  moonlight, surf, taikotrain, snowball, foodstall, windowtown, kakashi …). Open them directly:
  http://localhost:<port>/<folder>/index.html — press their start button.
- React games and activities: the lists in src/arcade/games/meta.ts (GAMES) and the CLASSIC_GAMES /
  SHAPE_ACTS / Fun Zone maps. The app's own routes need a teacher unlock, so instead build a small throwaway
  test page that mounts one game at a time inside <LocksProvider> (from src/arcade/lib/locks.tsx) with a fake
  ctx = { pool, all, gid, grade, color, record(){}, finish(){} }, using words from src/arcade/data/units.ts
  for that grade. Use a SEPARATE Vite config and cacheDir (e.g. /tmp/auditcache) so you do not disturb the
  real dev server, and keep it in scripts/audit/ (it must not be imported by the app or the build).
- Use Playwright with Chromium.

SIZES
1280×720 (classroom TV), 1024×768 (iPad), 390×760 (phone, upright) and 760×390 (phone, sideways).

WHAT TO LOOK FOR (on the start screen AND after playing about 30 seconds / 3 answers)
1. A character that floats: feet not touching a floor, a seat, or the screen's bottom edge; or a character
   cut in half by the edge.
2. Overlap: a panel, button, card or text covering another one (compare bounding boxes of visible elements
   with role=button, .u-btn, cards, speech bubbles, HUD badges).
3. Pictures that are too small to see: any question picture (.u-pic, .mk-qpic, img in a question) whose
   shorter side is under 48 px at 1280×720, or under 40 px on the phone.
4. A question with no picture in an elementary game (Grades 3–6), or a picture that gives the ANSWER away.
5. Text cut off, text overflowing its box, or a horizontal scroll bar.
6. Anything hanging over a character that does not belong there (an old badge, a stray icon, a rope).
7. Console errors and failed network requests (404 pictures, missing voice files).
8. Loading screens that show a plain "Loading…" instead of the clay loader.
9. Anything a teacher would find confusing for a child (e.g. a colour shown as a circle in a shapes game).

REPORT
Write docs/audit/AUDIT-<date>.md:
- A short summary at the top: how many games checked, how many problems, the 10 worst first.
- Then one table: game | screen size | problem (one plain sentence) | how bad (🔴 breaks the game /
  🟠 looks wrong / 🟡 small) | screenshot file.
- Save the screenshots in docs/audit/shots/ (PNG, named <game>-<size>-<n>.png). Only keep screenshots that
  show a problem, plus one "OK" screenshot per game.
- At the end: a list of games you could NOT open and why.

RULES
- Look only. No fixes, no refactors, no dependency upgrades, no changes to package.json except adding
  Playwright as a devDependency if it is missing.
- Do not force-push, rebase or amend pushed commits. Make ONE commit: "Audit: screenshot check of all games".
- If a game needs a code or a choice to start, use the obvious first choice and note it in the report.
```
