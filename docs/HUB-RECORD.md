# 📒 Learning Hub record — one place for everything

**For Renjith and for any AI working on this repo: read this file first.** It says where every other record is,
how a change reaches the live app, everything about sound and voice in one section, the rules that must not be
broken, and (at the bottom) a dated list of **every change ever made** to the Hub.

- Live app: https://tsukubaenglish.lovable.app (Lovable). Repo: `renjithadhvaith/tsukubaenglish`, branch `main`.
- Keep it up to date: add a line to the right section when a rule or a process changes, and run
  `node scripts/hub-record.mjs` to refresh the change log at the bottom (needs the full git history:
  `git fetch --unshallow` or a full clone).

---

## 1. Where the other records are

| File | What is in it |
|---|---|
| `docs/HUB-RECORD.md` | **this file**: map, processes, audio essentials, rules, full change log |
| `NEXT-CHAT-PROMPT.md` | the prompt to start the next AI chat ("our database") |
| `NEXT-CHAT-PROMPT-ADD.md` | long hand-off notes, feature by feature (Blunder Radar, cinema, theatre…) |
| `VOICE-PRONUNCIATION.md` | how the American voice is made to say things right (pronounce.ts rules, redo, short words) |
| `CRITTER-SOUNDS.md` | the 186 tap-to-hear character sounds and how to change them |
| `docs/PICTURE-STYLE-GUIDE.md` | the three picture families (emoji / drawings / 3D clay) and their style specs |
| `docs/PRONUNCIATION-STUDIO.md`, `docs/hidden-english-audio-production-list.md` | pronunciation section, Hidden English audio list |
| `public/tsunagi/poses/README.md` | Tsunagi's poses: where they came from, the L-nose fix, new poses |
| `QUIZ-PICTURE-AUDIT.md` | the quiz picture audit |
| `AGENTS.md` | hard rules for any AI (Lovable sync, no force push, client rules) |
| Claude project "VS CODE" → `claude/*.md` | Claude's own hand-offs (window-town, tsunagi-arena, kakashi-film, game-cinema…) |

---

## 2. How a change reaches the live app

1. Code goes to GitHub `main` (upload in the browser, or a push). **Never force-push or rewrite pushed history**
   (Lovable keeps its own copy of the history).
2. Lovable syncs `main` by itself within a minute (the commit shows in the Lovable chat panel).
3. In Lovable: **Publish → Publish changes**. The update takes about 3–6 minutes ("Updating…"), then the live site
   has it. No Lovable AI prompt is needed (saves credits).
4. Netlify (`.github/workflows/deploy.yml`) deploys **only when started by hand** ("Deploy to Netlify"), so a push
   does not spend Netlify credits. The backend is Renjith's own Supabase project.
5. GitHub Actions on push: only **Voice list repair** (when `public/voice/**` changes, ~1 min). CI is manual.

Checks before pushing (in a clone):
- `npm install --no-save --no-package-lock` (the `bun.lock` points at Lovable's private npm cache, which an
  outside machine cannot reach; this installs from npm without touching the lock file).
- `npx vitest run <the tests near what you changed>`, `npx tsc --noEmit` (no NEW errors), `npx vite build`.
- Pages: check in a real browser (Chromium/Playwright) at TV size and 390 px phone size.

---

## 3. 🔊 Audio essentials (everything about sound, in one place)

### 3.1 The American voice (the one voice of the app)
- **Voice**: Kokoro-82M, voice `af_heart` (Apache-2.0), made in Google Colab. Default everywhere, including the
  Fun Zone, with a teacher voice switch (🎙️ American ↔ 📱 tablet voice). The "Mr. Renjith" voice pack was removed in v28.
- **Files**: `public/voice/index.json` + `public/voice/<pack>-<hash>.mp3` (307 packs, 9,578 lines on 8 Dec 2026),
  `public/voice/trims.json` (ms to skip at the start of a clip: a click left by the carrier word "Next."; made by
  `scripts/voice-trims.py`), `public/voice/phonics/*.mp3` (letter sounds).
- **index.json**: `{ v, voice, made, packs: [file names], lines: { key: [packIndex, startMs, durMs, words?] } }`;
  `words` = flat triples `[start, end, stress]` in ms from the clip start (stress −1 = weak word) for karaoke highlighting.
- **The key**: `vkey(visible text)` in `src/arcade/lib/voicepack.ts` — lower case, curly quotes straightened, every
  character except letters, digits, `'` and `?` becomes a space ("Yes, she is!" → `yes she is`). A single letter → `letter:A`.
- **Playing**: `say()` in `src/arcade/lib/speech.ts` → `vpPlay` (voicepack.ts): plays 80 ms before and 120 ms after
  the clip, keeps at most 4 decoded packs in memory, rate is locked to 1.0. A missing line, pack or any error → the
  tablet's en-US voice. While a word is spoken, speech.ts sends `ua-speech`, so game music ducks and interface
  sounds wait (pronunciation is never interrupted).
- **Pages outside React** (e.g. `public/windowtown/index.html`, `public/txrush/`, `public/sentmachine/`, `public/clayk/`, `public/claymuseum/`, `public/ukiyoe/`) read the same `../voice/index.json` and packs with a
  small copy of the player (same `vkey`, same 80/200 ms padding), tablet voice for anything missing.

### 3.2 Making new voice lines (the whole route, as done for Window Town on 6 Dec 2026)
1. **List the lines** with a script: `bun scripts/voice-<feature>.ts <out.tsv>` (they read the lines from the
   game's own data, so nothing is missed, and skip lines the pack already has). Row = `key ⇥ pack ⇥ visible ⇥ speech`
   (`voiceRow()` in `src/arcade/lib/pronounce.ts`).
2. **Put the TSV where Colab can fetch it**: `scripts/colab/voice-batches/<name>.tsv`, push to `main`.
   ⚠️ Do not name it `voice-lines-*.tsv`: `.gitignore` drops those.
3. **Open the notebook fresh from the repo** (old copies undo pronunciation fixes):
   `https://colab.research.google.com/github/renjithadhvaith/tsukubaenglish/blob/main/scripts/colab/Learning_Hub_Voices.ipynb`
   Runtime → T4 GPU. Run: Step 1 (keep ONLY_NEW_LINES and SHORT_LINE_FIX on) → the `%%writefile` cell → Step 2
   (install, ~2 min) → Step 6 with **LINES_URL** = the raw.githubusercontent.com link of the TSV → Step 6b (shows each
   pronunciation fix with its phonemes; saves nothing) → Step 7 (82 lines ≈ 40 s on a T4).
   Step 6c mounts Google Drive (needs an "Allow"); to skip it, run a cell `OUT='/content/out'; import os; os.makedirs(OUT, exist_ok=True)` instead.
4. **Getting the zip out**: in the Claude desktop app's browser pane, Colab's own downloads (notebook and Files
   panel) are blocked. Serve `/content` from the runtime instead: a cell
   `subprocess.Popen(['python3','-m','http.server','8000','--directory','/content'])` +
   `print(eval_js('google.colab.kernel.proxyPort(8000)'))`, open that link, and save the zip from that page.
5. **Merge** into `public/voice/`: copy the new `<pack>.mp3` files, append their names to `packs`, and add each new
   line with its pack number shifted by the old pack count (never overwrite an existing key). Run the voice script
   again: it must say "0 to record".
6. Push. **Voice list repair** (`scripts/voice-merge.mjs`, Action) then re-merges all versions of the list and
   commits "🎙️ Voice list repair" — normal, expected.

### 3.3 Pronunciation (what Kokoro reads)
- Visible text never changes for the voice; `toSpeech()` in `pronounce.ts` makes the speech text; the clip is still
  found by the visible text. Details: `VOICE-PRONUNCIATION.md`.
- Misaki inline phonemes work: `[word](/phonemes/)` (one word stays one word, so highlighting still fits).
  Japanese names in Window Town: Yui `jˈui`, Sota `sˈOtə`, Tama `tˈɑmə`, Gama `ɡˈɑmə`, Pochi `pˈOʧi`, Pon `pˈɔn`.
- 1–3-word lines are made inside a carrier ("Next. <line>") and cut (SHORT_LINE_FIX); `WORD_PHONEMES` fixes
  live/read; remake old lines with `bun scripts/voice-redo.ts` + REDO_UPLOADED. Never tick START_OVER.
- Short lines that start with an h sound use "Oh, <line>" instead (7 Dec 2026: "hall" sounded like "t-hall"). Every carrier
  version and every voice fix is listed in `VOICE-PRONUNCIATION.md` → **Voice fix log** — add a line there for each fix.
- Game pages outside React (Pillowfort games, Window Town) use small copies of the player; since 7 Dec they read
  `trims.json` too. Change all copies together: `tools/*/src/hubvoice.ts` (shared source), `tools/paperboat/src/audio.ts`,
  `public/windowtown/index.html`, `public/txrush/index.html`, `public/sentmachine/index.html`, `public/clayk/index.html`, `public/claymuseum/index.html`, `public/ukiyoe/index.html`.

### 3.4 Sound effects and music
- `src/arcade/lib/sfx.ts`: interface + learning sounds, teacher switch 🎻 Classic (default) / ✨ Premium (soft keys,
  guard times, voice first). Game sounds (boom, croak, splash…) are the same in both.
- `src/arcade/lib/critters.ts` + `public/sfx/critters/` (186 clips): word → character sound (`CRITTER-SOUNDS.md`).
- `src/arcade/games/gamemusic.tsx`: a live Web Audio band for every game (no files), starts after the first tap,
  pauses when the tab is hidden, ducks for speech. Games with their own sound are in `OWN_MUSIC`
  (beat, ibaraki, blockquest, recrev, lanterns, arena, windowtown).
- Own-sound pages: Sky Lantern Night (pentatonic bell lanterns), Kakashi film (scored from its own schedule),
  Window Town (knock, shoji slide, bells, soft wind, light-off click — all Web Audio in the page).
- Phonics letter sounds: `public/voice/phonics/` (cut by `scripts/phonics_cut*.py`).

### 3.5 Sound rules (Renjith's decisions)
- American voice by default everywhere; the tablet voice only as a fallback or a teacher choice.
- Voice first: pronunciation is never interrupted; music and interface sounds duck or wait.
- Sound starts only after the first tap (tablet autoplay rules); teacher volume and a classroom quiet mode exist.
- Tsunagi reacts to success only (3 / 5 / 10 in a row), never to wrong answers.

### 3.6 Voice scripts (scripts/)
`voice-arena.ts` · `voice-audit.ts` · `voice-dec2026.ts` · `voice-kakashi.ts` · `voice-matchcut.ts` ·
`voice-numberworld.ts` · `voice-planet.ts` · `voice-redo.ts` · `voice-redo-onsets.ts` · `voice-short.ts` ·
`voice-skylantern.ts` · `voice-trucks.ts` · `voice-tsunagi.ts` · `voice-windowtown.ts` · `voice-merge.mjs` (Action) ·
`voice-trims.py` · notebook `scripts/colab/Learning_Hub_Voices.ipynb` · line batches `scripts/colab/voice-batches/`.

---

## 4. Pictures and Tsunagi (rules)
- Tsunagi (she) is Renjith's clay mascot. Her pictures are **never redrawn, mirrored or stretched**; every part
  (body, L-shaped nose, chest badge) is baked into the picture, nothing laid over it at run time. No AI-generated
  Tsunagi in videos (Window Town uses her clay picture).
- Poses: `public/tsunagi/poses/<id>.webp` + `src/arcade/data/tsunagiPoses.ts` (67 poses; 114-thinking-chin added
  6 Dec 2026). Her colour may follow the app skin.
- Three picture families, never mixed on one screen: 😀 Emoji / ✏️ Drawings / 🧊 3D clay (`docs/PICTURE-STYLE-GUIDE.md`).
- Skins: Light, Dark, Sunny Town, Snowy Town, Deep Space, Starry Night, Desert Planet; text readable on every skin.
- Keep the current interface (Home layout, grade cards, Fredoka, palette, navigation); new ideas are enhancements.

## 5. Other standing decisions
- Teacher code: 6 digits, cloud locks (Supabase); students see only open grades/units; code-only student sign-in.
- Grade/unit pickers: carousel by default, grid switch. Full-screen games show only the game and its controls.
- Share links (not the whole site) for other teachers; the Lovable site is "anyone with the link".
- Deploy in batches (one Publish for many changes); Netlify by hand only.

## 6. Recent features worth knowing
- **🍱 Picture Sudoku boxes fixed + polish on the 4 new Dojo puzzles** (17 Dec 2026, Renjith's photo: no visible
  boundaries). Cause: the Dojo's `.pd-cell{border:0!important}` and the clay theme's card colours erased the lines.
  Sudoku now draws each box as its own framed group (slate board, grey box frames, white squares with a 1 px line,
  yellow given squares, "N empty" counter) and no longer uses `.pd-cell`. Also: Island Bridges board got a margin so
  edge islands aren't cut; Detective Grid fits phone width; Detective squares + fruit buttons have a fixed border
  colour that shows in dark mode. Checked with the real clay look (light, dark, phone).
- **🥷 Puzzle Dojo: 4 more puzzles (16 now)** (17 Dec 2026, ideas from puzzle-bridges.com, puzzles.twistymaze.com,
  logic.puzzlebaron.com — puzzle types only, all code our own, `puzzledojo/logic2.ts` + `boards2.tsx` + `puzzledojo2.css`).
  🕵️ **Detective Grid**: logic grid with simple English clues ("Ken doesn't have the cat.", "The person with the dog
  likes red."), tap to hear + tick off; Easy 3 people × 1 group, Medium 3 × 2 (pet + color), Hard 4 × 2 (pet + food);
  ✓ fills ✗ in its row/column. 🚢 **Sea Battle** (Battleships): 6/7/8 grids, row/column counts, orange-framed givens,
  says the square ("B 4", 🔊 toggle). 🌉 **Island Bridges** (Hashi): tap island → island in line = 1 → 2 → 0 bridges,
  crossing refused, green/red islands. 🍱 **Picture Sudoku**: 4×4 (Easy) / 6×6 (Medium, Hard) with fruits
  (apple, banana, grapes, orange, strawberry, peach), says each fruit. Every generator is checked by a solver: exactly
  ONE answer (tests: `logic.test.ts` "one fair answer each"). Full EN/JA rules in `rules.ts`. freegen.app images were
  NOT used (the cloud workspace can't bring images back from it); the boards use the app's 3D emoji. Clue sentences
  use the tablet voice (too many combinations to pre-record).
- **🛑 No more frozen browser (Living Art + gate sky)** (17 Dec 2026, Renjith: the gallery froze the whole browser
  on his school PC). Cause: no real graphics chip (software WebGL) and/or Windows compiling the big shaders, so one
  frame took seconds. Now `ArtCanvas.tsx` never draws live without a real chip (`failIfMajorPerformanceCaveat` +
  `softwareGpu()` renderer check), compiles in the background (`KHR_parallel_shader_compile`), speed-tests on a
  64×48 picture before anything bigger, grows 256→640 only while frames are fast, and stops at once on a 120 ms
  frame. Otherwise the still picture stays with a gentle CSS drift. `KizunaSky.tsx` (gate) got the same chip check and
  a first-frame time limit (keeps the CSS orbs). Test hook: `localStorage['la.forceLive']='1'`.
- **🎨 Tsunagi's Living Art Gallery** (17 Dec 2026, Fun Zone, 31 games now): 31 moving pictures that are live code —
  real-time WebGL2 shaders from gokayfem/glsl-studies (MIT; `public/livingart/LICENSE.txt` + `THIRD_PARTY_NOTICES.md`
  copied with them; credit line in the game). Comet, galaxy, honey, soap bubble, icicle, water dragon, sunflower,
  strawberry, nautilus shell, crystals, latte, desert, waterfall… in 9 groups. 🖼️ **Look & Say**: open a picture, hear
  “It's a comet!”, pick 2 of 3 describing words → “It's bright and fast.” (tap to hear) → ⭐ I said it! (+20, once per
  picture, remembered on the device). 🎯 **What is it?**: 8 pictures open through a round window over 12 s; 3 names
  (one from another group); ⭐⭐⭐ early / ⭐⭐ half / ⭐ late / 0 after a wrong try. Files:
  `src/arcade/games/livingart/` (data.ts strict, ArtCanvas.tsx, index.tsx, livingart.css, tests),
  `public/livingart/shaders/*.glsl` (348 KB, fetched one at a time) + `thumbs/*.webp` (400×300, 456 KB).
  Speed: thumbnail shows at once, the live picture fades in; drawing size steps down 640→480→360→256 if frames are
  slow (heavy pictures start at 360 and 24 fps), and stays the still thumbnail on very slow devices; paused when the
  tab is hidden; GPU context released on close. Reduce motion: still pictures, guess window half open.
  Voice: 252 new lines in `scripts/colab/voice-batches/livingart.tsv` (`bun scripts/voice-livingart.ts`); until they
  are recorded, missing lines use the tablet voice.
- **🎨 Tsunagi's Living Art Gallery** (17 Dec 2026, Fun Zone, 31 games now): 31 moving pictures that are live code —
  real-time WebGL2 shaders from gokayfem/glsl-studies (MIT; `public/livingart/LICENSE.txt` + `THIRD_PARTY_NOTICES.md`
  copied with them; credit line in the game). Comet, galaxy, honey, soap bubble, icicle, water dragon, sunflower,
  strawberry, nautilus shell, crystals, latte, desert, waterfall… in 9 groups. 🖼️ **Look & Say**: open a picture, hear
  “It's a comet!”, pick 2 of 3 describing words → “It's bright and fast.” (tap to hear) → ⭐ I said it! (+20, once per
  picture, remembered on the device). 🎯 **What is it?**: 8 pictures open through a round window over 12 s; 3 names
  (one from another group); ⭐⭐⭐ early / ⭐⭐ half / ⭐ late / 0 after a wrong try. Files:
  `src/arcade/games/livingart/` (data.ts strict, ArtCanvas.tsx, index.tsx, livingart.css, tests),
  `public/livingart/shaders/*.glsl` (348 KB, fetched one at a time) + `thumbs/*.webp` (400×300, 456 KB).
  Speed: thumbnail shows at once, the live picture fades in; drawing size steps down 640→480→360→256 if frames are
  slow (heavy pictures start at 360 and 24 fps), and stays the still thumbnail on very slow devices; paused when the
  tab is hidden; GPU context released on close. Reduce motion: still pictures, guess window half open.
  Voice: 252 new lines in `scripts/colab/voice-batches/livingart.tsv` (`bun scripts/voice-livingart.ts`); until they
  are recorded, missing lines use the tablet voice.
- **✨ Word of the Day in the stars (Home)** (17 Dec 2026, Renjith chose “inside the Word of the Day card”): Home's
  📖 Word of the Day card is now a small night sky. When Home opens (and on every tap, which also says the word) the
  stars pop in letter by letter and lines join them to spell the word (≈4.6 s), then the picture and word fade in and
  the constellation stays faint behind them. Two-word phrases go on two rows in narrow (phone) cards. Works in
  Minimize all (the default). Reduce motion: no show, faint still constellation. Files: `components/WordConstellation.tsx`
  (`WodStars`, `ConstellationSvg`, `rowsFor`), `components/starFont.ts` (A–Z star font), `components/wodsky.css`;
  mounted in `pages/main.tsx`. The gate does NOT have it (Renjith: the gate is already wonderful).
- **Tried and taken off (17 Dec 2026)**: snow/sakura/fireflies/leaves on the gate sky, and a Word of the Day
  constellation (first on the gate, then in Home's Word of the Day card). Renjith: snow makes no sense in a space
  scene, and the constellation didn't work well. Don't bring these back.
- **🪐 Live Planet Kizuna sky on the welcome gate** (17 Dec 2026): one small WebGL shader
  (`src/arcade/components/KizunaSky.tsx`, colours in `kizunaSkyPalette.ts`) paints a slow banded gas giant with a ring
  and a little moon in the top-right corner, twinkling stars and a soft aurora low on the screen. Nothing new is
  downloaded. The sky follows the clock (morning 5–10 peach, day 10–16 blue, evening 16–19 lilac, night) and the theme;
  the light theme stays pale so the dark gate text reads easily, and the dark theme gets a real starry night. Gate
  layout, heading, film reel, Tsunagi and button are unchanged. Safety: no WebGL → the old CSS orbs stay; reduce motion
  → one still frame; 30 fps cap, at most ~650k pixels, paused while the tab is hidden, GPU context released on Enter.
  Noise/band ideas adapted from gokayfem/glsl-studies (MIT, credit in the file header). Test: `kizunasky.test.tsx`.
- **📖 Puzzle Dojo full rules** (17 Dec 2026): ❓ Rules now shows numbered steps, picture examples and a tip for all 12
  puzzles, with a 🇯🇵 日本語 switch (`src/arcade/games/puzzledojo/rules.ts`). Picture Logic: clue line under the board and wider
  spacing so “1 1” no longer looks like “11” (the Fredoka space is very narrow; rules text uses an em space).
  Clues are now tappable: the tapped clue turns yellow, its row/column lights up, and a box explains it in English + Japanese
  with a mini picture (`explainClue` in rules.ts); it starts on the first 2-number column so children see one explained.
- **🪐 Planet Kizuna photo in Tsunagi's House** (16 Dec 2026): a framed photo under "Kerala ♡ Renji" ("Planet Kizuna ✨").
  Tap → her welcome video big: clay Tsunagi waving at her blue house (matches the app's planet house) on a photoreal
  sci-fi Planet Kizuna, 8 s seamless loop, made in Google Flow (renbol2025). Sound: Tsunagi's existing Kokoro line
  "Hi! Welcome to Planet Kizuna!" + a Lyria instrumental from Google Vids (14 s, soft fades, loops; softer while she speaks;
  🎵/🔇 remembered on the device; Classroom quiet plays it at 22%). Reduced motion shows the still. Room bubble and idle
  chatter pause while it is open. Files: `public/tsunagi/kizuna/home-planet.mp4` (0.67 MB, no audio), `home-planet.webp`,
  `home-planet-thumb.webp`, `home-planet-music.mp3`. Notes: project doc `claude/tsunagi-gate-video.md`. Test: `planet.test.tsx`.
- **❓ Who is Tsunagi? fix** (16 Dec 2026): with Minimize all on, the button opened her story but a Minimize-all CSS rule
  (`src/arcade/lib/fold.tsx`) hid it, so the button looked dead. Now only the speech bubble hides; the story shows when tapped.
  Test: `src/arcade/lib/fold.story.test.ts`.
- **🥷 Tsunagi's Puzzle Dojo** (16 Dec 2026, Fun Zone): 12 logic puzzles inspired by Simon Tatham's Portable Puzzle
  Collection (ideas only, all code our own): 🏮 Lantern Flip (Flip), 🔤 Word Slide (Fifteen, spells the grade/unit words),
  🍬 Candy Pop (Same Game), 🥷 Ninja Mines (Mines, first tap safe, long-press flag), 🎨 Paint Flood (Flood, says the colour
  words), 🧶 Yarn Untangle (Untangle), ⚡ Power Town (Net), 🪵 Peg Jump (Pegs, 5 boards all proven solvable), 🔮 Color Code
  (Guess/Mastermind, colour words), 🖼️ Picture Logic (Pattern/nonogram, 12 hand-drawn pictures that are English words),
  ⛺ Camp Tsukuba (Tents), 💡 Lantern House (Light Up). 3 levels each; a new random puzzle every time (seeded generators).
  English: 💡 Hint = answer one question; ⭐ bonus question (+50) after each solve; hints cap the stars (0 → ★★★, 1–2 → ★★,
  3+ → ★). Stars per puzzle/level and the belt (white → … → black → Puzzle Master, 108 stars max) live on the device
  (`pdojo.prog`). Tsunagi cheers on a win only. Every word it says already has a Kokoro clip (a test checks this), so
  **no new voice lines were needed**. Files: `src/arcade/games/puzzledojo/` (logic.ts = rules + generators, strict TS;
  boards.tsx; index.tsx; puzzledojo.css; tests). Checkers test the RULES, so any correct solution wins. Lazy-loaded.
- **🌊 Sound Wave Surf** (7 Dec 2026, Fun Zone): fourth Pillowfort game. Each sentence becomes the sea: stressed syllables
  are big glowing waves, weak ones small ripples; listen first (Hub voice), then tap on each BIG crest. Sunset → night
  finale. Pillowfort's start list had Japanese-style stress (KYO-to, PI-a-no, TA-ko-YA-ki); fixed to English dictionary
  stress (ky-O-to, pi-A-no, ta-ko-YA-ki) and a single capital syllable now counts as stressed (only the pronoun I stays weak).
  Page `public/surf/` (300 KB), source `tools/surf/`, voice batch `scripts/colab/voice-batches/surf.tsv`.
- **🏮 Tsunagi's Wobbly Food Stall** (7 Dec 2026, Fun Zone): third Pillowfort game (Phaser + Matter.js). Festival stall; the
  8 customers are Renjith's chibi ninja art (Gama, Kitsune, Usagi, Hoot, Tora, Pan, Kame, Shiba). Hear "I'd like two takoyaki,
  please.", drag food onto a springy wobbly tray; too much topples (no penalty); 8 orders (1 → 2 items → up to 5), then
  fireworks. Page `public/foodstall/`, source `tools/foodstall/`, voice batch `scripts/colab/voice-batches/foodstall.tsv`.
- **📱 Pillowfort games on phones + fixes** (7 Dec 2026): one `FramedGame` frame for all four (funzone.tsx). On a phone
  (coarse pointer, small screen) it shows a ▶ Play cover; Play fills the screen (fixed layer + fullscreen and landscape lock
  where allowed) with ✕ bottom-left. Every game page has a "Turn your phone sideways / 横向きにしてね" screen (Play anyway).
  Sound Wave Surf: overlays now use visibility:hidden too (Renjith saw the title card stay on top, hiding the summary card,
  so only "I want to go to Kyoto." ever played). Hub voice v2 (`tools/*/src/hubvoice.ts`): unlocks on any tap, a still-
  suspended audio context means tablet voice, clips always finish. Paper Boat River: Go straight / Turn left / Turn right
  missions (the boat's own left/right, L/R signs on the boat), 10 missions + home, the word to do now glows in the instruction.
- **❄️ Snowball Sentence** (7 Dec 2026, Fun Zone): second Pillowfort game (Three.js 3D). Drag to roll a snowball over word
  chunks in order (Japanese hint on top); wrong chunks bounce away, no lives lost; each finished sentence becomes a snowman and
  is read in the Hub voice; 6 sentences, then the snowmen line up. Page `public/snowball/` (all code in `game.js`, 1.5 MB),
  source `tools/snowball/`, voice batch `scripts/colab/voice-batches/snowball.tsv`.
- **Getting Pillowfort / Colab files out of the desktop app's browser pane** (7 Dec 2026): pane downloads never reach the
  computer. Pillowfort: hook `URL.createObjectURL` in the page, press Download project (.zip), unzip in the page, re-encode
  (PNG→WebP, WAV→22 kHz mono), and read it out in ~240k-character base64 chunks. Built game code goes in `game.js`, never
  in a `dist/` folder (`.gitignore` drops those). Colab voice batches: `scripts/colab/run-batch.py` runs the notebook in one
  cell (`BATCH = "<name>"`); its zip still has to be saved by hand from Colab's Files panel.
- **⛵ Paper Boat River** (7 Dec 2026, Fun Zone): first game made in **Google Labs Pillowfort** (labs.google/pillowfort,
  account renbol2025, Standard engine = Phaser 4.2.1; free promo until 14 Dec 2026, weekly limits). Night river near Mt. Tsukuba;
  you never touch the boat: swipe the water for currents, tap for ripples. 7 single missions (under the bridge, through the
  torii gate, next to the frog, between the two rocks, around the island, to the lantern, follow the koi) in a new order each
  voyage + one two-step mission + "Go home to the dock." → sky lanterns. No timer, no penalty. Page: `public/paperboat/`
  (Phaser vendored, WebP pictures, MP3 sounds, 2.6 MB; Pillowfort storage + CDN scripts removed); source + build in
  `tools/paperboat/`; built game `public/paperboat/game.js`. Export route: avatar menu → Download project (.zip) (stop play first with Ctrl+P). Voice: Hub pack per
  sentence, tablet voice until `scripts/colab/voice-batches/paperboat.tsv` (16 lines, `scripts/voice-paperboat.ts`) is recorded.
- **🪟 Window Town** (6 Dec 2026, Fun Zone): street + 9 window clips made in Google Flow (Nano Banana 2.1 picture;
  Omni 1.2 Flash 8 s clips, Frames mode with the same picture as start AND end frame → seamless loop; 24 credits a
  clip, pictures free). Shadows = rembg u2net masks of each clip (crop the room first; the bath needed a tighter crop).
  Page: `public/windowtown/` (index.html + v/ s/ m/ p/ street.jpg tsunagi.png); 87 voice lines. Flow downloads take
  1–2 min to prepare and are cancelled if you leave the page; right-click a tile → Download works.
  6 Dec evening: the paper screens cover the WHOLE window (room + side panels, `DOOR` in the page), so nothing shows
  in colour beside them (the tanuki's tail did). Shadows remade (`m/*.mp4`): u2net on the room + anything that is not
  paper on the side panels (compared with that panel's usual look over the loop) + a bridge over the wooden bar,
  smoothed over 3 frames (the clip loops, so it wraps round), firm edges. Asleep windows hide the picture completely.
  Tsunagi: thinking (114) → yawning at bedtime (008) → asleep on her pillow at the end (095), from the Hub's pose list.
- **🎞️ Welcome gate photo slider** (6 Dec 2026, evening): every photo of the word stays mounted and only crossfades
  (class `is-on`); the multiply blend is on one wrapper; ready photos and the 3 s hold belong to one word. This ended
  the flicker (earlier: rebuilt `<img>` every 1.3 s, blend switch on the outgoing photo, a class flip 0.38 s after
  each cut, and a jump when a late photo finished loading). Heading "Renjith's Learning Hub", subheading
  "English activities and games for Tsukuba classrooms".
- **🎞️ Welcome gate: rolling photo reel** (7 Dec 2026, replaces the crossfade above; Renjith: "photos aren't rolling
  smoothly… we tried many times"). Why the crossfade never looked smooth on his Pixel: each fade made Android repaint
  masked photos inside a `mix-blend-mode: multiply` layer every frame, and a 0.3 s fade every 1.3 s reads as blinking.
  Now (idea: obsidianui.dev "Parallax Slider"): the word's photos sit side by side on one strip (`.wg-reel`) that slides
  one frame left every 2.4 s (0.9 s ease); each picture trails its frame a little (parallax, `--i - --pos`); the strip
  ends with a copy of photo 1 and jumps back invisibly on `transitionend` (`is-jump`). Only transforms animate (one
  composited layer, rasterised once); no blend mode; still edge fades on `.wg-pics::after`. Reduced motion: one still
  photo. Subheading: English and Japanese are separate spans and each gets its own line under 700 px (it was one
  `nowrap` line, cut off on the Pixel). Test: `welcomegate.test.tsx` "photo reel".
- **🚦 Stop & Go v3 + 🚂 Pattern Train parade** (6 Dec 2026, Little Explorer → Truck Play, after Renjith's son played):
  the duck family is on the grass from the start, waddling back and forth by the zebra crossing; when the truck comes
  they hop at the kerb and WAIT; only STOP (red light) lets them walk down the crossing one by one (CSS `mtg-pace`,
  `mtg-hop`, `mtg-cross`; `CROSS_MS` 4.2 s). The light's green lamp glows while GO is wanted, GO says "Green light!
  Go!", GO during the crossing says "Wait! The ducks are still crossing." and flashes the red lamp.
  Pattern Train: before the puzzle a parade shows A B A B A B (each vehicle 3 times, one car at a time, names spoken,
  each A-B pair framed as one carriage), then "What comes next?" and the short A B A ? puzzle. It plays for the first
  2 rounds of a visit, after a wrong pick ("Let's watch again!") and from 👀 Watch the parade; ▶ Play skips it.
  6 Dec evening (v4, after "light pulses green instead of turning green; ducks come back and walk over the truck; the
  duck has no legs"): the light shows ONLY its real colour (the soft green glow hint is gone; the pulsing GO button is
  the hint). The ducks cross once per round (`ducksGone`): they used to reappear on the drive home, and if STOP was
  tapped before the stop line they were triggered a second time. Ducks are drawn (`DuckArt` SVG: mallard mother + two
  ducklings) with stepping legs, behind the vehicle (z-index). Two whole-round tests (with and without STOP).
  6 Dec night (v5, Renjith: "when the light is red, how can a vehicle go? It should turn green, then you press GO"):
  THE LIGHT LEADS, the child follows it; the child never changes the light (it is a signal, no longer a button).
  Round: red → green by itself (1.2 s) → GO drives → ducks come → yellow → red, the vehicle brakes by itself at the
  stop line (STOP welcome, not needed) → ducks cross → green by itself → GO → home ⭐. GO on red/yellow only says
  "Red means stop!" (or "Wait! The ducks are still crossing.") + red flash. STOP on green pauses; GO goes on.
  Voice lines: `scripts/voice-trucks.ts` (5 new Kokoro lines, batch `trucks-dec6-2026.tsv`, pack
  `truck-moving-551ef2eb.mp3`; hand trims in trims.json for "Green light! Go!" 40 ms and "Watch the parade!" 12 ms —
  the carrier click; set in MANUAL in voice-trims.py, since the voice-list bot remakes trims.json). Colab note: the zip from Step 7 lands in Downloads by itself
  (files.download works now); the Downloads folder is connected, so stage it from there.

---

## 7. Every change, by date (newest first)

<!-- LOG:START — made by scripts/hub-record.mjs; do not edit by hand -->

_1201 changes from 2026-10-16 to 2026-12-06. Each line = commit id + its title; `git show <id>` shows the full note and the files._

### 2026-12-06 (43)
- `29de5c5` 🎞️ Welcome gate: photos roll on a film reel (smooth slide + parallax) instead of crossfading; subheading never cut off on phones
- `7246513` 🚦 Stop & Go v5: the traffic light leads — it turns green by itself, then GO drives; red at the ducks brakes the vehicle; green again, GO, home
- `e7175fb` 📒 HUB-RECORD: log refreshed
- `ff75bb8` 🚦 Stop & Go v4: light shows only its real colour; ducks cross once (never back on the drive home); drawn ducks with walking legs
- `b91886d` ✂️ Voice trims: keep the carrier-click trims for 'Green light! Go!' and 'Watch the parade!' (MANUAL list)
- `a5a9bf0` 🎙️ Voice list: date 2026-12-06 (re-sync the list so the Truck Play lines go live)
- `f3b90b5` 📒 HUB-RECORD: log refreshed
- `2a15dc0` 🎙️ Voice list repair: merge all voice lines
- `48db130` 📒 HUB-RECORD: log refreshed
- `27359df` 🎙️ Truck Play voices: 5 Kokoro lines (Green light! Go!, ducks still crossing, parade intro) + record notes
- `f31fa01` 🚦 Stop & Go: ducks wait until STOP, then cross; green lamp glows for GO · 🚂 Pattern Train parade intro (each vehicle ×3)
- `1c3d947` 📒 HUB-RECORD: log refreshed
- `c884799` 🪟 Window Town: screens cover the whole window (no tail in colour), firmer shadows, dark windows when asleep, Tsunagi yawns then sleeps
- `d03e29f` 📒 HUB-RECORD: log refreshed
- `8a78d23` 🎞️ Welcome gate: the outgoing photo waits until the new one is mostly in (no dip in brightness during a cut)
- `7adbadf` 📒 docs/HUB-RECORD.md: one record for everything (map of records, how changes go live, audio essentials, rules, every change by date) + scripts/hub-record.mjs to refresh the log
- `9d2ea45` 🎞️ Welcome gate: flicker-free photo slider; 🧸 pose 114 thinking-chin; 🪟 Window Town: small thinking Tsunagi
- `cf08338` 🎞️ Welcome gate: heading back to Renjith’s Learning Hub; subheading 'English activities and games for Tsukuba classrooms'
- `56e4905` 🎞️ Welcome gate: stop the photo flicker; title 'English Activities and Games'
- `e14579b` 🎙️ Voice list repair: merge all voice lines
- `8416f5d` 🪟 Window Town in the Fun Zone (Google Flow street + 9 window clips, shadow play, Kokoro voice)
- `a5aabb5` 🪟 Window Town: voice lines for the American voice (82 new lines)
- `32c72ff` ⚔️ Tsunagi Arena: 2 big choices by default, bigger pictures, smaller text, shorter stage
- `efa3fa6` ⚔️ Arena test: the game bar player steps aside for the arena's own music
- `d015430` ⚔️ Tsunagi Arena: phone layout + its own soundtrack
- `1db2846` 🎙️ Voice list repair: merge all voice lines
- `423d5bc` 🎙️ Tsunagi Arena voices: 16 Kokoro lines (names, K.O.!, win lines)
- `ede68df` 🎙️ Tsunagi Arena voice lines (16) for the Colab voice notebook
- `5fcac15` ⚔️ Tsunagi Arena: Renjith's chibi animal-ninja fighters + select cards + voice calls
- `8e58a54` ⚔️ Tsunagi Arena: two-player word battle (Fun tab)
- `da7ad7c` 🔄 Spark refresh: teacher button shows a prompt to add new papers/questions
- `45aa642` 🌐 Question Spark: Live mode — real recent Stack Exchange questions
- `a997e98` 💬 Question Spark: teacher-only card — English puzzle + article prompt
- `5c56556` 🔬 Research Spark: teacher-only card — random real paper + ready Claude prompt
- `05d307c` Sky Lantern: back to the soft painted Milky Way (Gaia map off by default)
- `217f20a` Sky Lantern: Milky Way mix, tilt button fix, deeper parallax; phone carousel ghosting fix
- `32671f4` Sky Lantern: the stories are spoken, and the real Milky Way from ESA's Gaia survey
- `62b2e27` Milky Way script: ask Gaia in four quarters (the archive answers at most 50,000 rows)
- `563f949` Sky Lantern: the lantern thread leaves with its lanterns; voice list for the stories; Gaia Milky Way script
- `689ea81` Sky Lantern: dusk and dawn, a truly full screen, tonight's real sky over Tsukuba, tilt to look around
- `84e399f` Sky Lantern: tap the town for a word with tappable letter sounds; 8 new letter sounds; 35 more pictures
- `d0b2952` Sky Lantern: pictures that meet, and 50 more word pictures
- `1a2d780` Sky Lantern: 70+ new word pictures, clearer Tsunagi constellation, letter sounds off, one moon; light theme by default; iPad keeps the American voice

### 2026-12-05 (29)
- `8989987` 🎙️ Voice list repair: merge all voice lines
- `0432433` Voices: fix 'mask' (d-mask) and restore all click trims; Sky Lantern: one voice at a time, varied praise
- `d62e29c` Sky Lantern Night: Tsunagi visits as a constellation
- `c9df009` Sky Lantern Night in the Learning Hub (Sounds tab)
- `9838726` Phonics sounds: 17 single letter sounds in the American voice
- `e81ac8c` phonics_sounds v2: cut every sound at edges found in the audio
- `a9c8c27` Colab: phonics_sounds.py — single letter sounds in the American voice
- `73d2722` Share links v2: up to end of term, who-is-it-for name, open count, QR code
- `57d3775` Remove the unused 360° viewer and its 14 picture strips (about 1.8 MB)
- `33ce001` Truck Garage: remove the 360° view; Color Garage: Monster Truck is orange
- `5bb5733` 🎙️ Voice list repair: merge all voice lines
- `70c3870` Voice: the 9 'Tap GO!' truck lines, remade as 'Tap go!' (Whisper: 9/9 exact)
- `e37b23f` 🎙️ Voice list repair: merge all voice lines
- `412648e` American voice for the truck games: 199 Whisper-checked clips
- `284c836` Truck Garage: 360° turntable view for every vehicle
- `7906fd7` voice_check: run Whisper on the CPU (Colab CUDA libs mismatch)
- `7cd4a58` Colab: voice_check.py — Whisper listens to every new clip and flags any that differ from their line
- `b5c0c37` Vehicle 360 Studio: install onnxruntime and pin transformers 4.46.3 (TripoSR checkpoint layer names)
- `603823c` Voices + 360: line list for the truck games, URL option in the voice notebook, Vehicle 360 Studio
- `02ffe3a` Little Explorer: no repeated numbers; Stop & Go made clear; new Car Wash counting game
- `dba461c` Truck Play: three moving-truck games with clay scenery from Colab Pro
- `94724a4` Colab: lighter cut-out step for Truck Town Studio
- `e2742a1` Tsunagi: intact chest emblem on 52 poses + gate video; a little smaller on the planet
- `450eab6` Tsunagi HD: all 66 pose pictures redone on a Colab GPU (gentle Real-ESRGAN)
- `f615bbd` Colab: gentler Tsunagi HD script (realesr-general-x4v3 + denoise mix, keeps felt and badge)
- `56d76a2` Security: neutralise formulas in result CSVs; require a real reset link before changing a password
- `8ea1934` Little Explorer: tidy Pattern Train boxes, funny vehicle sounds, car-track trail; planet: twin moons, sharper Tsunagi
- `1b83119` Make Tsunagi and Gama-chan crisp on the World Gateway map
- `52c301b` Update Tsunagi pose cut-outs and Pixar clay monster truck sprites

### 2026-12-04 (15)
- `befce8e` Add Little Explorer Activity Hub, silence entry auto-audio, remove garbage bin, and add 19 Pixar clay animal/fruit/toy sprites
- `9516ed9` Update remaining 11 vehicle sprites to cohesive Pixar clay style
- `4582e52` Update Tow Truck and Crane to Pixar clay sprites matching reference shapes
- `2597736` Round 2 clay vehicle sprites, lightweight thumbs, SVG placeholders, and idle preloading
- `4e314af` Bundle Colab 3D vehicle sprites, add 3D/Cartoon toggle, fix missing card icons
- `c6c3934` Regenerate 8 right-facing vehicle sprites and upgrade Little_Explorer_Studio.ipynb
- `884f6c9` Add Little Explorer Colab GPU vehicle sprites, MusicGen loops, and AudioLDM SFX
- `101fba3` feat(explorer): 8 toddler vehicle logic games, 3-track kids music jukebox, and full-GPU Colab Pro Studio
- `b216a07` fix(planet360): fix runaway SVG tag hover, add landmark animations and rotatable telescope to Earth
- `29d1e58` feat(explorer): expand to 14 moving vehicles + add Count, Shadow Logic, Pattern & ABC Truck Play games
- `551a7e6` fix(planet360): remove hill seam wedge, replace blobs with floating tags, lock aspect ratio, and fix drag-then-click
- `843aded` feat(explorer): rename to Little Explorer World with animated Truck Garage, ABC Parade, music, and Colab GPU Studio
- `812f79d` feat(kizuna): 360 rotatable Planet Explore + Colab 360 generator + Kokoro phonics rules & anchor audio
- `32ec38e` feat(kizuna): add phonics blend tiles, sight-word underlines, comic speed/word tap, planet explore mode, and printable Kizuna card
- `98ea140` fix(planet): keep Tsunagi's Planet top bar title and Island button unclipped on phones

### 2026-12-03 (29)
- `3d42321` fix(scroll): remove Lenis wheel hijack on Home to eliminate Surface scroll ghosting; harden Colab notebook
- `ab731fb` fix(colab): fetch poses from live site and use ungated SVD-XT model
- `e4bb402` feat(welcome): ship Phase 2 alpha VP9 Tsunagi loop, poster, and Safari-safe guard
- `1b352a7` feat(welcome): add swipe, soundwave, date tick, Tsunagi tap, and Phase 2 motion loop + Colab notebook
- `7f63ecf` style(welcome): lift mobile Let's go button above bottom gesture bar
- `ea47d87` feat(welcome): redesign WelcomeGate as calm museum-poster launch screen
- `e6e63c2` 🎙️ Voice list repair: merge all voice lines
- `6ca8ca8` Add files via upload
- `c0db65a` Voices: also skip the softer 't' click a few ms in (t-help, t-house) on clips remade with carrier2
- `5e1df90` Voices: skip the carrier click ('t-hotel') on 232 short clips; notebook carrier3 cuts at the end of the silence
- `d397108` 🎙️ Voice list repair: merge all voice lines
- `a14b11a` Add files via upload
- `ce32b8c` Colab Step 2: install spaCy from ready-made wheels (building it from source failed, so kokoro never installed)
- `c96454a` Voices: fix cut-off first sounds (hotel → otel) and spelled-out words in Oops! Theater
- `33507d8` Oops! Theater: first play uses the same voice as Listen again; Tsunagi's tip of the day on the welcome screen
- `eb2f2d7` Opening: no word flash before the welcome screen; right arrow spaced like the left
- `25d64ea` Welcome gate: the icon shows alone for 3 s on each word before the pictures start
- `2687a89` Welcome gate: words sized to fit (no overlap with picture or Japanese), soft photo edges, one-line header on phones
- `c7bd105` Welcome gate: emoji crossfades into the first picture; no stray previous frame on the first cut
- `f666454` 🎙️ Voice list repair: merge all voice lines
- `3e9e39b` Add files via upload
- `ba128bc` Welcome gate: steady picture cycle, new header; Colab Step 2 safety checks
- `fe76b77` Welcome gate: clean crossfade, home-screen background, rounded-square stage, crisp smaller Tsunagi; match-cut voice script
- `5450832` Welcome gate: slower cuts, no blank frames, clear tap badge, American voice; 31 words
- `3d8e062` Welcome gate: Word of the Day with Tsunagi before entering; 26 match-cut words
- `7abc5de` Match-Cut: Word of the Day opening screen + Match-Cut Mystery game
- `d92ac40` Help me repair loop, person-judged Said it right / Not yet, and Sound Check
- `004c8e2` Oops! Theater: funny disaster scenes for s/sh, l/r, th/s, v/b, f/h, ear/year
- `dc5c67f` Echo Runner game; fix invisible Share and New sentences button text

### 2026-12-02 (11)
- `55fa75b` Chin-Tap Rocket: touchscreen beat counter for every grade
- `9af2d27` Peer Listen for presentations, Studio design pass, Pin the Tail 3D room
- `3d2b372` 🎙️ Voice list repair: merge all voice lines
- `caab788` Add files via upload
- `4b81557` Monkey Directions: no repeated last line after success; Peer Listen word lookup; voice lines script
- `08a1514` Monkey Directions: real city blocks; laptop game cards line up
- `36b91ad` Monkey Directions video-game makeover + Delivery mode
- `9dded8e` Dragonfly drawing redraw, Beat Count top toolbar, card titles wrap, Monkey Escape boss + answer timing, Monkey Directions back in units
- `a91e358` Faster voices in Katakana games, Beat Count undo/reset, Peer Listen whole-class default
- `cc0e30d` Fix dragonfly drawing: mirror the right-hand wings
- `19d6739` Pronunciation Studio, katakana trap games, fixed 3D dragonfly

### 2026-12-01 (8)
- `68d1e65` Home 'Minimize all': keep Daily Challenge flame next to its title, grade buttons on their own row
- `bee94cc` 🎙️ Voice list repair: merge all voice lines
- `139b435` Add files via upload
- `d78830e` Require six-digit local teacher codes and reset incompatible saved credentials
- `ecedba1` Use the existing external project through an app-owned Supabase client
- `d9629f5` Add project north star
- `8a48fbb` Update @lovable.dev/vite-tanstack-config to 2.28.0
- `1527f9d` Work in progress

### 2026-11-27 (6)
- `e563a0f` 🚀 deploy: fix 3D Ride freeze, Grammar Roots return, fast iPhone voice, Fun Zone games in search [deploy]
- `41e4bb0` Audit fixes: fast voice on iPhone, Fun Zone games in Home search
- `fdce3d5` Fix Tsukuba 3D Ride freeze after Start; Grammar Roots Exit returns to Learning Universe
- `ea1a63f` 🚀 deploy: publish everything uploaded so far
- `f00d2ec` 🚀 deploy: Part A fixes, 60fps Monkey Escape, Part B classroom suite, Home search & Tsukuba 3D Ride place editor [deploy]
- `a611557` 🚀 deploy: Part A fixes, 60fps Monkey Escape, Part B classroom suite, Home search & Tsukuba 3D Ride place editor [deploy]

### 2026-11-26 (44)
- `789bfb3` 🎙️ Voice list repair: merge all voice lines
- `500df69` 🚀 deploy: PR #43 — clean 'Go straight' voice, World Gateway water/tree/bubble fixes, ride side buttons, man's tie, new games Build-a-Tree + Bug Hunt
- `1a6ed63` New games: 🌸 Build-a-Tree (Grammar Roots in reverse: grow "I like cats." piece by piece up to a JHS 3 sentence; free grow + 🎯 target; forest of JHS 3 flowers) and 🐽 Bug Hunt Writing Check (the 20 Bug Zoo creatures sniff your own writing, jars light up, tips, fixed bugs fly away, practise in the zoo)
- `8084d8e` [deploy] preview
- `61acb53` Pictures: the man's tie now starts under his chin (drawn between body and head like the boss picture), with a small white collar
- `b1c7d11` [deploy] preview
- `eb1cc75` Gateway: the farmhouse tree keeps its trunk on the river bank (it stood in the water on phones); 3D Ride: both side buttons show the hand first, then the words
- `2abdb51` [deploy] preview
- `a6e8e47` Voice: silence the leftover "t" inside 21 short-fix packs (the player plays 80 ms before each clip, so the earlier trim still caught it); Gateway: water masked behind houses, trees and stones, waterfall drops removed; Gama-chan's bubble only when tapped or on arrival
- `7bba371` [deploy] preview: voice trim + gateway life
- `04a55e8` Voice: trim the leftover carrier 't' from 47 short clips ('go straight' no longer sounds like 'to go straight'); Gateway: river born only at the waterfall (ripples too), bicycle and bus ride in and out past the edges, Gama-chan's bubble flips with the signboards; living waterfall, jumping koi, dusk shooting stars
- `8159eec` 🚀 deploy: Ride signs + arrival, Gateway waterfall + Tsunagi fix, Grammar Roots linguist notes
- `3358541` [deploy] preview for review: ride, gateway, Grammar Roots notes
- `e8d0109` Ride: signs always visible, arrival + soft fade, friendlier town; Gateway: Tsunagi off the tree, waterfall river source; Grammar Roots: linguist notes for all 44 patterns and 59 branches
- `b71f0ed` 🎙️ Voice list repair: merge all voice lines
- `d75ebeb` Add files via upload
- `e3e059b` 🚀 deploy: Grammar Roots, Bug Zoo, Mystery on Tom's Street, Hidden English 150, World Gateway full screen, professional button sounds
- `e190028` [deploy] preview: Grammar Roots, Bug Zoo, Tom's Street
- `2602666` Grammar Roots, Bug Zoo, Mystery on Tom's Street; Professional button sounds; no centre puff in Puff Balloons
- `ae9d377` Merge remote-tracking branch 'origin/main' into more-hidden
- `9be0d0c` 🎙️ Voice list repair: merge all voice lines
- `664c6b5` Add files via upload
- `56053d6` [deploy] preview: gateway full screen, ride stars, Hidden English 150
- `25bb6cd` World Gateway full screen; Tsukuba ride stars in a row; Hidden English 150 (+18, perfect-tense focus); Colab list
- `0cf17ba` 🚀 deploy: 8 new games, Hidden English 132 (conditionals & JHS grammar), smooth Home scroll, steady top bar
- `b8bddfb` [deploy] preview: merge main (new Kokoro clips) into hidden-grammar
- `515a284` 🎙️ Voice list repair: merge all voice lines
- `a6bd65d` Add files via upload
- `8ca4d13` [deploy] preview: smooth Home scroll + steady top bar
- `f9d3305` Home: Lenis smooth scrolling (wheel only, off for reduced motion); stop the top bar shaking (no size change on scroll, on/off gap)
- `4902c29` [deploy] preview: Hidden English 132 + 8 new games
- `ad294ab` Hidden English: 24 more junior-high mysteries (#109–#132, 8 on conditionals & wishes); one 🔊 button per sentence; combined Colab voice list
- `a6c3928` [deploy] preview of Hidden English grammar + 8 new games
- `c8705db` Five more games: Grammar Detective, Tense Time Machine, Polite-o-Meter, Mystery Doer, Classroom Courier; one combined Colab voice list
- `a1aba32` Voice list for Colab: 3 new games + Hidden English grammar (183 new lines)
- `191983d` [deploy] preview of Hidden English grammar + 3 new games
- `61796a5` Three new games: Tissue Flutter Olympics, Statue vs Actor, Chunk Dominoes
- `34a62f0` [deploy] preview of Hidden English grammar
- `995f94f` Hidden English: 24 grammar mysteries (#85–#108)
- `2b6dd54` 🚀 deploy: World Gateway seasons, intro, village life and faster loading
- `23aeb05` Merge pull request #39 from renjithadhvaith/world-seasons
- `8860d90` chore(world): merge origin/main into world-seasons
- `e8ec580` [deploy] preview of world village life
- `1eb92db` feat(world): add tap surprises, village travellers, Gama-chan outfits, and seasonal sounds

### 2026-11-25 (10)
- `6f403dd` [deploy] preview of world seasons
- `a786058` feat(world): replay pop-up intro on open & tab return, cycle seasons, and add teacher picker
- `2a03d98` feat(world): add four seasonal palettes, paper props, and chunked build slices
- `b7096b2` [deploy] preview of world intro
- `d672cba` feat(world): add pop-up book intro, Gama-chan & Tsunagi hop dance, and staggered sign reveal
- `bc733f3` perf(world): cache pre-lit paper cards and progressive standing layer for 60fps folds
- `bced07b` perf(cache): add Netlify Cache-Control headers and SSR HTML no-cache
- `04cd8fd` fix(build): use explicit .tsx for RadarHeadCoach and RadarMastery on Windows
- `285b302` Merge pull request #37 from renjithadhvaith/actions-save
- `725c23c` Save GitHub Actions minutes: CI by hand only, voice repair only for voice uploads

### 2026-11-24 (4)
- `f282959` 🚀 deploy: publish everything uploaded so far
- `931b3dc` Add files via upload
- `d7418e8` Add files via upload
- `b424e6d` Add files via upload

### 2026-11-21 (26)
- `968c22f` 🚀 deploy: publish everything uploaded so far
- `68653d5` 🚀 deploy: publish everything uploaded so far
- `9d1ecf4` 🚀 deploy: publish everything uploaded so far
- `115ed25` fix(gateway): restore atomic papercraft closed-book reveal with decode & readiness gate
- `bbf5f71` 🚀 deploy: publish everything uploaded so far
- `dae529c` Merge pull request #32 from renjithadhvaith/feat/perf-gateway-hidden-english
- `97446f1` feat: integrate Hidden English Kokoro voices, expand to 84 discoveries, optimize World Gateway
- `0b83b93` 🚀 deploy: publish everything uploaded so far
- `5bc5ed3` Merge pull request #31 from renjithadhvaith/feat/world-gateway
- `8aa0325` Polish the World Gateway: one reveal, a sharp map, anchored signs, Gama-chan's walk, life and sound
- `f91f7ad` 🚀 deploy: publish everything uploaded so far
- `31e276c` Merge pull request #30 from renjithadhvaith/feat/world-gateway
- `c72afb0` Stop the World Gateway tests from loading the real Fun Zone
- `9b50ddf` Move the World Gateway into the Learning Universe as a paper pop-up world
- `3ef96dc` Add the Tsukuba English World Gateway map below Tsunagi's island
- `a4636d5` 🚀 deploy: publish everything uploaded so far
- `688f615` Merge pull request #29 from renjithadhvaith/ci-netlify-fix
- `bc49939` Fewer skins, fixed short-word voices, readable buttons, Onset & Rime start
- `ede022f` Deploy only when asked; fix CI and the code-zip storage
- `ba495ee` Add files via upload
- `709a139` Add files via upload
- `a0e249a` Add files via upload
- `fe4ca32` Add files via upload
- `b9885ef` Add files via upload
- `458057f` Add files via upload
- `14890ce` Add files via upload

### 2026-11-22 (8)
- `e73bdb0` Merge pull request #36 from renjithadhvaith/fix/littlenumberworld-late-timers
- `360b33e` Little Number World: cancel delayed voice lines when the screen closes
- `23e206a` Merge pull request #35 from renjithadhvaith/fix/gateway-calm-arrival
- `82e3202` World Gateway: a calm, quick arrival and small signs of life
- `d32d10b` Merge pull request #34 from renjithadhvaith/fix/gateway-smooth-nav
- `49c35f7` World Gateway: smooth navigation, Gama-chan at the door, a bubble that fits on phones
- `91018b6` Merge pull request #33 from renjithadhvaith/feat/perf-gateway-hidden-english
- `7e75eda` fix(townskin): track and dispose pending timers on teardown to prevent post-unmount document access

### 2026-11-20 (6)
- `c78ccbd` Merge branch 'feat/schwa-heist'
- `512d415` feat(release): combined Schwa Heist, Living Learning Rivers (Gama-chan), and 107 Hidden English Kokoro voice lines
- `7b88920` Add files via upload
- `15f5c05` Add files via upload
- `fa8f4ad` Merge pull request #28 from renjithadhvaith/feat/hidden-english-discovery-expansion
- `96e08a7` feat(universe): expand Hidden English from 14 to 32 discoveries via Google Drive research, Explorer categories, Elementary/JHS levels & Kokoro-only audio

### 2026-11-19 (35)
- `215ebd3` Merge pull request #27 from renjithadhvaith/feat/curriculum-intelligence-expansion
- `4e94287` feat(universe): Grade 7 depth (keySentences + supplementary), g8/u0 verified bridge, 6-stage skill progression & river validation
- `6fdfe6d` fix(universe): satisfy exactOptionalPropertyTypes for UnitActivityLink.isSpecial
- `98f5eb2` test(universe): add DAG cycle, mapping status, comic matching & Curriculum Map filter tests
- `ae1e327` feat(universe): upgrade Teacher Curriculum Map with filters, status badges & progressive-disclosure evidence drawer
- `a60c750` feat(universe): expand skill taxonomy (12->22), map 61/63 units with status & provenance, fix comic matching
- `a542b6b` Merge pull request #26 from renjithadhvaith/feat/tsukuba-learning-universe
- `cc11163` feat(universe): add Tsukuba Learning Universe (Grades 3–9) and English Under the Microscope
- `1f661c6` Merge pull request #25 from renjithadhvaith/feat/numberworld-elephant-prototype
- `35ac75c` feat(number-world): upgrade full 3D cast to sculpted Blender GLBs and fix hollow basket placement
- `09c22cc` feat(number-world): add sculpted & animated Blender 4.5 Elephant GLB prototype
- `5a2fd6d` Merge pull request #24 from renjithadhvaith/feat/little-number-world
- `e0888e1` chore(voice): merge uploaded Kokoro af_heart voice packs from main into feat/little-number-world
- `288cc23` 🎙️ Voice list repair: merge all voice lines
- `d7e473a` Add files via upload
- `5d1391f` refactor(number-world): make Little Number World baby-only, relocate Grade 3 activities to units & add voice audit
- `b33fb9d` fix(number-world): remove 'stars' from train audio, add gentle SFX & Colab voice extractor
- `225f360` feat(number-world): upgrade Baby Little Number Train with 3D locomotive and 10 distinct colourful coaches
- `a3c6958` feat(number-world): add Little Number World 3D counting adventure for Baby Explorer and Grade 3
- `1986f13` Merge branch 'feat/zombie-how-to-play-guide' into main
- `162169f` feat(zombie): expand bilingual How to Play into 5-section student game guide
- `c82f06b` Merge branch 'feat/zombie-powerup-guide' into main
- `acea1c7` feat(zombie): separate Power-Up Shop instructions from full-width bilingual Power-Up Guide
- `c647670` Merge branch 'fix/fullscreen-clipping-audit' into main
- `c01abe6` fix(arcade): fix Tsunagi Escape full-screen clipping and Karuta/Memory viewport fit
- `056fba1` Merge branch 'feat/zombie-outbreak' into main (Tsunagi Escape UI, Zombie projector & Power-Up Shop guide)
- `a733bec` fix(arcade): polish Tsunagi Escape cards, fix Zombie projector window & add Power-Up Shop guide
- `06b3f05` Merge branch 'feat/zombie-outbreak' into main (fix Glass Carousel Grade 9 flip flash)
- `37ee6dd` fix(carousel): prevent off-screen Grade 9 flashing during card flip
- `ee2b2fe` Merge pull request #23 from renjithadhvaith/feat/zombie-outbreak
- `03d6785` feat(arcade): add Glass Carousel unit flip, Zombie Outbreak timer & bilingual instructions
- `90283ca` feat(arcade): improve Zombie Outbreak mobile UX and home transitions
- `cec3846` chore: ignore .env and stop tracking it in Git
- `fd7829a` Merge pull request #22 from renjithadhvaith/feat/zombie-outbreak
- `b1125b0` feat(arcade): add Zombie Outbreak classroom game

### 2026-11-18 (5)
- `ec7f3ec` Merge pull request #20 from renjithadhvaith/netlify-setup
- `f6f59d0` Rebuild preview against the new Supabase project
- `4fb2107` Trigger Netlify branch deploy
- `0003446` Netlify: install with --legacy-peer-deps (clean npm install fails without it)
- `5cbbbee` Add Netlify config (SSR build via Nitro netlify preset)

### 2026-11-16 (2)
- `b1691f4` Merge pull request #19 from renjithadhvaith/fix/align-buttons-clock
- `3fa9245` Align header buttons, clock and Start buttons

### 2026-11-15 (56)
- `53a9154` Add files via upload
- `4e7d035` Add files via upload
- `8f42708` Add files via upload
- `53e0b76` Add files via upload
- `5067896` Add files via upload
- `77742c1` Add files via upload
- `980b48f` Add files via upload
- `7b3c9d1` Add files via upload
- `1f19473` Add files via upload
- `9641698` Add files via upload
- `8a26b70` Add files via upload
- `0b085aa` Add files via upload
- `016b6c5` Add files via upload
- `5caa6b9` Add files via upload
- `f9efeed` Add files via upload
- `109b1b7` Add files via upload
- `5881a06` Add files via upload
- `2ca4530` Add files via upload
- `157d960` Add files via upload
- `a559de4` Add files via upload
- `3dcde82` Add files via upload
- `da156b5` Add files via upload
- `3b397b5` Add files via upload
- `c622253` Add files via upload
- `6829ec1` Add files via upload
- `c7881ef` Add files via upload
- `8205f41` Add files via upload
- `87d9098` Add files via upload
- `f9cbbe2` Add files via upload
- `7a29c1c` Add files via upload
- `14030c2` Merge pull request #18 from renjithadhvaith/design/picture-system
- `79b41b7` Fix flaky Criss Cross test: find the answer whether the question shows an emoji, a clay picture or a colour swatch
- `6ff8e69` Merge pull request #17 from renjithadhvaith/design/picture-system
- `66d372c` Batch 16: clay pictures for the last 3D groups (talk tools, people, world, landmarks, saving nature, town, school places, sports, events, food, clothes, bugs) and JHS past forms
- `e4c4cf4` Merge pull request #16 from renjithadhvaith/design/picture-system
- `f8334d4` 🖼️ Batch 15: seven small groups all clay in 3D
- `d880e02` Merge pull request #15 from renjithadhvaith/design/picture-system
- `47cd5e8` 🖼️ Batch 14: Grade 5 Food, Japanese food and Personality
- `39eba42` 🎈 Balloon Pop: a colour word is a balloon of that colour
- `5c02f93` Merge pull request #14 from renjithadhvaith/design/picture-system
- `d490e89` 🖼️ Batch 13: Size and speed (Grade 5) and Directions (Grades 4–5)
- `f4bea85` Merge pull request #13 from renjithadhvaith/design/picture-system
- `e51b45f` 🖼️ Batch 12: School supplies (Grade 4) and School events (Grade 6)
- `a130457` Merge pull request #12 from renjithadhvaith/design/picture-system
- `e6133a6` 🖼️ Batch 11: Body and Fun and play (Grade 5)
- `b530fc7` 🖼️ Batch 10: My things (Grade 5) and Places (Grade 4)
- `51445fa` Merge pull request #11 from renjithadhvaith/design/picture-system
- `5c86855` 🖼️ Batch 9: Action words (Grades 5–6) all clay in 3D
- `245c595` 🖼️ Batch 8: Jobs as one set in 3D and drawings
- `e647f2a` Merge pull request #10 from renjithadhvaith/design/picture-system
- `e403b71` 🖼️ Batch 7: "How was it?" (感想・様子) as one character in 3D and drawings
- `2f0d76d` Merge pull request #9 from renjithadhvaith/design/picture-system
- `25e9301` 🖼️ Picture system: one style at a time, the Feelings set, Home picture strips, gallery
- `b89a04e` Add files via upload
- `35af98f` Add files via upload
- `b69c634` Add files via upload

### 2026-11-14 (55)
- `b819cc0` 🎙️ Voice list repair: merge all voice lines
- `98cea97` 🎙️ Voice list repair: merge all voice lines
- `64f18be` Add files via upload
- `d8877be` 🎙️ Voice list repair: merge all voice lines
- `32a4b64` Add files via upload
- `790ecd4` 🎙️ Voice list repair: merge all voice lines
- `5c2034f` Add files via upload
- `65774c8` 🎙️ Voice list repair: merge all voice lines
- `1dd1b20` Add files via upload
- `4283cdc` Remove pictures uploaded to the wrong folder
- `64d61a0` Add files via upload
- `c87319c` Add files via upload
- `6e5cabf` Add files via upload
- `4ef9933` Add files via upload
- `3a7f3d6` Add files via upload
- `063f9fb` Add files via upload
- `9eaf36c` Add files via upload
- `1a873c1` Add files via upload
- `bebae94` Add files via upload
- `b7b5496` Add files via upload
- `d620ae0` 🎙️ Voice list repair: merge all voice lines
- `98bef11` Add files via upload
- `647d72b` Add files via upload
- `57582fa` Add files via upload
- `bd0d453` Add files via upload
- `a8f82bf` Add files via upload
- `6025b74` Add files via upload
- `fe4ad8b` Add files via upload
- `393cb2c` Add files via upload
- `e52e11c` Add files via upload
- `ea4996d` Add files via upload
- `69b61ec` Add files via upload
- `9519333` Add files via upload
- `00fc4d1` Add files via upload
- `c89766d` Add files via upload
- `ee6edd7` Add files via upload
- `32dcdc2` Add files via upload
- `4411088` Add files via upload
- `1dda711` Add files via upload
- `453f4c5` 🎙️ Voice list repair: merge all voice lines
- `b6d3c6b` Add files via upload
- `7b4e085` Add files via upload
- `dc7ab88` Add files via upload
- `77041d9` Add files via upload
- `be3c97f` Add files via upload
- `1b13c3c` Add files via upload
- `f87df37` Add files via upload
- `d314c69` Add files via upload
- `8f4ecad` Add files via upload
- `b6d2c6d` Add files via upload
- `49ce5a4` Add files via upload
- `379e909` Add files via upload
- `b232989` Add files via upload
- `8462656` Add files via upload
- `eef8d35` Add files via upload

### 2026-11-13 (23)
- `c30b82b` Add files via upload
- `07dd5b7` Add files via upload
- `bba2dde` Add files via upload
- `59e619c` Add files via upload
- `f52eec7` Add files via upload
- `ae3f541` Add files via upload
- `f4d27cc` Add files via upload
- `c01d997` Add files via upload
- `3d401ba` Add files via upload
- `1856630` Add files via upload
- `cdcc4aa` Add files via upload
- `4ffa654` Add files via upload
- `df876eb` Add files via upload
- `0b227b5` Add files via upload
- `9d9a3a3` Add files via upload
- `f49938f` Add files via upload
- `3954b8f` Add files via upload
- `69d1452` Add files via upload
- `5ab3d1f` Add files via upload
- `704e327` Add files via upload
- `4c2d5bc` Add files via upload
- `17a80e0` Add files via upload
- `6a664bc` Add files via upload

### 2026-11-12 (22)
- `59011a9` Add files via upload
- `94f0d6f` Add files via upload
- `de3ff63` Add files via upload
- `f5d511a` Add files via upload
- `697d885` Add files via upload
- `7026f11` 🎙️ Voice list repair: merge all voice lines
- `ee51f98` Add files via upload
- `4a4443d` Add files via upload
- `e6247c6` Add files via upload
- `ccbc913` Add files via upload
- `9a1c620` Add files via upload
- `e87fab5` Delete src/arcade/games/ibaraki.tsx
- `a532ed4` Add files via upload
- `bc3cbfd` Add files via upload
- `db2cd94` Add files via upload
- `7b28486` Add files via upload
- `8ce4f15` Add files via upload
- `61a64a2` Add files via upload
- `a598a3a` Add files via upload
- `b9250bf` Add files via upload
- `b2e5b14` Add files via upload
- `7b3d23c` Add files via upload

### 2026-11-11 (37)
- `d5aeb0c` Add files via upload
- `f014b78` Add files via upload
- `f399d6b` Add files via upload
- `42fdc15` Add files via upload
- `799560b` Add files via upload
- `7361202` Add files via upload
- `a4466e3` Add files via upload
- `978547b` Add files via upload
- `0461223` Add files via upload
- `bc2c365` Add files via upload
- `22b4124` Add files via upload
- `5bc5492` Add files via upload
- `d8f6a2b` Add files via upload
- `439c69b` Add imports check step to CI workflow
- `4df5ab3` Add files via upload
- `d613776` Add files via upload
- `e917126` Add files via upload
- `d6139fb` chore: remove stray root copies
- `faa4a1e` Add files via upload
- `14dc067` Refactor CI workflow with improved job definitions
- `a973110` Add CI workflow for data checks, linting, and tests
- `dbb1fe2` Add files via upload
- `74b4f29` Add files via upload
- `9f713b9` Add files via upload
- `0f613b1` Add files via upload
- `1e15e00` Add files via upload
- `0d1b8ac` Add files via upload
- `6248a76` Add files via upload
- `59d03c7` Add files via upload
- `107bfef` Add files via upload
- `0bf960e` Add files via upload
- `1ea4447` Add files via upload
- `92e1245` Add files via upload
- `3f4c827` Add files via upload
- `a4b557f` Add files via upload
- `78490d6` Add files via upload
- `8755424` Add files via upload

### 2026-11-10 (31)
- `9da5c83` Add files via upload
- `f338845` Add files via upload
- `4cfac70` Add files via upload
- `fd7a22b` Add files via upload
- `7500789` Add files via upload
- `1d43ad8` Add files via upload
- `9da72c0` Add files via upload
- `11ddf3f` Add files via upload
- `5b528fa` Add files via upload
- `f74692f` Add files via upload
- `a56e52a` Add files via upload
- `d3b7a71` Add files via upload
- `62c694a` Add files via upload
- `06bcc59` Add files via upload
- `f2a1026` Add files via upload
- `eb77819` Add files via upload
- `9b02911` Add files via upload
- `5ccd5a2` Add files via upload
- `fb95c5c` Add files via upload
- `6c0d874` Add files via upload
- `09327bf` Add files via upload
- `9c899a2` Add files via upload
- `0036023` Add files via upload
- `04cb2d9` Add files via upload
- `7993d36` Add files via upload
- `54a9f84` Add files via upload
- `85ffcc5` Add files via upload
- `5c6508b` Add files via upload
- `5584e02` Add files via upload
- `34bb62b` Add files via upload
- `24dd057` Add files via upload

### 2026-11-09 (66)
- `b1f16e0` 🎙️ Voice list repair: merge all voice lines
- `4330c0c` 🎙️ Voice list repair: merge all voice lines
- `1934ef2` Add files via upload
- `2af2ae1` Add files via upload
- `f4494b1` Quiz: fix questions where a wrong option was also right (textbook/notebook and 26 more)
- `0bee314` Add files via upload
- `5e92564` Add files via upload
- `c9980f9` 🎙️ Voice list repair: merge all voice lines
- `2e8e104` Add files via upload
- `10120c1` Test: no arm poking out behind the back
- `20a1ce6` Paper Peek: no arm twisted behind the back (Mr. Renji at table tennis + 15 more panels)
- `7252a56` Add files via upload
- `b94d7d5` Add files via upload
- `74d4bf1` Add files via upload
- `52f2ec4` Add files via upload
- `1f65822` Add files via upload
- `b4e9fb7` Add files via upload
- `dd02e91` Paper Peek: natural arms (no arm through the name tag, no hand on the tummy)
- `9747229` Tsukuba Stage: tap Tsunagi's house twice to go inside
- `96404f8` Island: dragons fly one way; Tsunagi's house (blue door) is tappable
- `4acbb67` Storybook: dragons and sparrows fly the same way
- `0c6ba5c` Tsunagi's House: paper-cut room with a view of Mt. Tsukuba + Renji's English Show TV
- `99b1d15` Paper Peek: every character shows both hands (back arm swings out, never hidden)
- `3780fbd` Tsunagi's House: Renji's English Show data + tests
- `75323d1` 🎙️ Voice list repair: merge all voice lines
- `e7a1634` Add files via upload
- `3dbfb67` Tsukuba Stage: tap a flying dragon
- `55f2d6a` Island: dragons are tappable (barrel roll + tale)
- `3257f6c` Storybook: The Purple Dragons tale (dragonPic, bigCloud)
- `34d5721` Fun Zone, Quiz Rally, Classic: picture questions by word type; names are written, not meant
- `80eb766` Picture questions: Who / What color / What sport … (whatQ uses quizFix)
- `14021c2` Quiz wording fixes (quizFix) + dragon tale data
- `d6d5892` Add files via upload
- `96a0eac` Add files via upload
- `44380a4` Add files via upload
- `3e2a793` Add files via upload
- `74b91df` Add files via upload
- `24b4fca` 🎙️ Voice list repair: merge all voice lines
- `3385044` Add files via upload
- `123d08d` Add files via upload
- `28bf75f` Add files via upload
- `6d19c0e` Add files via upload
- `8171098` Add files via upload
- `26c6bbe` 🎙️ Voice list repair: merge all voice lines
- `f9b6451` Add files via upload
- `25a7f3c` Merge pull request #6 from renjithadhvaith/feat/kokoro-pronunciation
- `78b5fd7` Add files via upload
- `a18a5e2` Add files via upload
- `0cbd0d7` Add files via upload
- `8d18de0` Add files via upload
- `4d29575` Add files via upload
- `9131d5d` 🎙️ Voice list repair: merge all voice lines
- `01520d1` Update index.json
- `cdf4e02` 🎙️ Voice list repair: merge all voice lines
- `4dce8f6` Add files via upload
- `0bebeb5` Add files via upload
- `65f1165` 🎙️ Voice list repair: merge all voice lines
- `77b1192` Add files via upload
- `36d51a6` Add files via upload
- `33ea7f3` Add files via upload
- `eaf4857` Add files via upload
- `8a34585` Add files via upload
- `a01f8fd` Add files via upload
- `caa2fb1` Add files via upload
- `e6242ea` Add files via upload
- `20af85f` Add files via upload

### 2026-11-08 (28)
- `fdd3574` Add files via upload
- `1619313` Add files via upload
- `e330bc2` Add files via upload
- `38dccc8` Add files via upload
- `c264812` Add files via upload
- `3488b03` Add files via upload
- `7bd0f74` Add files via upload
- `7a38da6` 🎙️ Voice list repair: merge all voice lines
- `060a42a` Add files via upload
- `79baf7a` Add files via upload
- `cb3384f` Delete src/arcade/components/tsunagiday/TsunagiDay_1.tsx
- `bf93d1c` Add files via upload
- `2420fd3` Add files via upload
- `8a94ef6` 🎙️ Voice list repair: merge all voice lines
- `ea91ab0` Add files via upload
- `7e920d7` Add files via upload
- `133444b` Add files via upload
- `37b1737` Add files via upload
- `82d9c5a` Add files via upload
- `b478a3c` Add files via upload
- `56042b0` Add files via upload
- `4b5cef5` Add files via upload
- `417c1ef` Merge pull request #8 from renjithadhvaith/feat/tsunagi-island
- `3bbe987` Finish the "Two Tsunagis" clay comic with Blender-rendered panels and its voice
- `e653aa8` Merge main (the new tsunagi-day voice pack) into feat/tsunagi-island
- `dd703a2` 🎙️ Voice list repair: merge all voice lines
- `3e0d3fa` Add files via upload
- `9430831` Bring Tsunagi to life on the island and add the pilot clay comic "Two Tsunagis"

### 2026-11-07 (32)
- `111695b` Merge pull request #7 from renjithadhvaith/feat/clay-vocabulary-visuals
- `ce6166e` Add 90 custom clay vocabulary illustrations
- `4645410` 🎙️ Voice list repair: merge all voice lines
- `2d60571` Add files via upload
- `21f46a1` Make notebook step 6 read the 4-column redo file reliably
- `a655ca2` Merge pull request #5 from renjithadhvaith/feat/kokoro-pronunciation
- `114ec9d` Tighten the voice redo list and the Read Along copy format
- `3a043d0` Fix natural-voice pronunciation of abbreviations, phonics and sound words
- `b96edf9` Merge pull request #4 from renjithadhvaith/fix/dark-skin-panels
- `486a0b2` Make the Daily Challenge streak readable in dark town skins
- `9c717a6` Make panels and controls readable in dark town skins
- `765cf8b` Merge pull request #3 from renjithadhvaith/fix/tsunagi-bubble-dark-skins
- `ee65441` Make Tsunagi's speech bubble readable in dark skins
- `1ac690a` Merge pull request #2 from renjithadhvaith/fix/tsukuba-stage-layout
- `e10a0e4` Fix speech box overlapping island and reshape Mount Tsukuba
- `dbb2a31` Merge pull request #1 from renjithadhvaith/fix/clay-production-build
- `0f95d3d` Update startup test for default grade carousel
- `632a665` Fix clay look missing from production build
- `6bf6944` Add files via upload
- `785f963` Add files via upload
- `2f2f05a` Add files via upload
- `76520cd` Add files via upload
- `d244a81` Add files via upload
- `bb91eb8` Add files via upload
- `ea84e63` Add files via upload
- `439d913` Add files via upload
- `721c727` Add files via upload
- `924c887` Add files via upload
- `06e3c5b` Add files via upload
- `036d529` Add files via upload
- `cc2cf2e` Add files via upload
- `5e2ca3f` Add files via upload

### 2026-11-06 (69)
- `b560769` Add files via upload
- `ed16f6a` Add files via upload
- `f4db6ca` 🎙️ Voice list repair: merge all voice lines
- `707e1ed` Add files via upload
- `7d1743a` Add files via upload
- `ea962f3` Add files via upload
- `3e0a79b` 🎙️ Voice list repair: merge all voice lines
- `e9f85a6` Add files via upload
- `3176ba2` Add files via upload
- `cf4461a` Add files via upload
- `23e0826` 🎙️ Voice list repair: merge all voice lines
- `c29a162` Add files via upload
- `fe91452` Add files via upload
- `d74bf01` Add files via upload
- `dfbec83` 🎙️ Voice list repair: merge all voice lines
- `d566566` Add files via upload
- `b11b425` Add files via upload
- `9999e7c` Add files via upload
- `5a8c2b3` 🎙️ Voice list repair: merge all voice lines
- `63562a6` Add files via upload
- `4617d1b` Add files via upload
- `b95e749` Add files via upload
- `19f6347` 🎙️ Voice list repair: merge all voice lines
- `23ad76d` Add files via upload
- `51bb586` Add files via upload
- `7f18f32` Add files via upload
- `dbbc471` 🎙️ Voice list repair: merge all voice lines
- `679c534` Add files via upload
- `b778c5d` Add files via upload
- `91939b7` 🎙️ Voice list repair: merge all voice lines
- `22a6158` Add files via upload
- `2932c5b` Add files via upload
- `1c25510` Add files via upload
- `3a14db3` 🎙️ Voice list repair: merge all voice lines
- `91e75dd` Add files via upload
- `310919f` Add files via upload
- `22c905c` Add files via upload
- `0c9bdd3` 🎙️ Voice list repair: merge all voice lines
- `deb3e5a` Add files via upload
- `d3d230a` Add files via upload
- `1d44667` Add files via upload
- `1101a6b` 🎙️ Voice list repair: merge all voice lines
- `834eafb` Add files via upload
- `d34db02` Add files via upload
- `b9b1775` Add files via upload
- `0d632d7` Add files via upload
- `7d3201d` Add files via upload
- `e97bed4` Add files via upload
- `b62c3ac` Add files via upload
- `c182dbe` Add files via upload
- `00006c2` Add files via upload
- `8b01a6d` Add files via upload
- `c32ec4e` Add files via upload
- `57d0615` Add files via upload
- `e681270` Add files via upload
- `c7e7c57` Add files via upload
- `2c3e068` Add files via upload
- `2f709eb` Add files via upload
- `b0f3c01` Add files via upload
- `a0ff18c` Add files via upload
- `020da6f` Add files via upload
- `49e103a` Add files via upload
- `2c51245` Add files via upload
- `54831ba` Add files via upload
- `ac2755d` Add files via upload
- `54ce8d4` Add files via upload
- `9284eef` Add files via upload
- `ac732f7` Add files via upload
- `8e1372b` Add files via upload

### 2026-11-05 (42)
- `57657e6` 🎙️ Voice list repair: merge all voice lines
- `6686ff7` 🎙️ Voice list repair: merge all voice lines
- `31d83c7` 🎙️ Voice list repair: merge all voice lines
- `bb2e6df` 🎙️ Voice list repair: merge all voice lines
- `477012e` 🎙️ Voice list repair: merge all voice lines
- `214b761` 🎙️ Voice list repair: merge all voice lines
- `48ce2af` 🎙️ Voice list repair: merge all voice lines
- `37f7619` 🎙️ Voice list repair: merge all voice lines
- `92eb1a6` Add files via upload
- `0bd34b7` Add files via upload
- `a9f950e` Add files via upload
- `a09e72a` 🎙️ Voice list repair: merge all voice lines
- `cd28959` Add files via upload
- `a80f26a` Add files via upload
- `98a51c3` Add files via upload
- `a067d28` 🎙️ Voice list repair: merge all voice lines
- `8c52ace` Add files via upload
- `cb04381` Add files via upload
- `b29ea0d` Add files via upload
- `1845dc6` 🎙️ Voice list repair: merge all voice lines
- `0c694ce` Add files via upload
- `f7fa88e` Add files via upload
- `ce799b9` Add files via upload
- `222b3ef` 🎙️ Voice list repair: merge all voice lines
- `b94574d` Add files via upload
- `da2fd1c` Add files via upload
- `aa09e62` Add files via upload
- `62bee32` 🎙️ Voice list repair: merge all voice lines
- `8c9dd86` Add files via upload
- `90bfd87` Add files via upload
- `9fe7196` Add files via upload
- `52fbcae` Add files via upload
- `4e61e85` Add files via upload
- `92e4458` Add files via upload
- `416b2b1` Add files via upload
- `2574c33` Add files via upload
- `6e3cf46` Add files via upload
- `395c8e2` Add files via upload
- `49768da` Add files via upload
- `2f59970` Add files via upload
- `8eeae95` Add files via upload
- `984c6de` Add files via upload

### 2026-11-04 (48)
- `34b3165` 🎙️ Voice list repair: merge all voice lines
- `a5ac4d4` 🎙️ Voice list repair: merge all voice lines
- `ecea41a` 🎙️ Voice list repair: merge all voice lines
- `0d43d4d` 🎙️ Voice list repair: merge all voice lines
- `1a76bbe` Update print statement from 'Hello' to 'Goodbye'
- `f926f41` 🎙️ Voice list repair: merge all voice lines
- `5facd34` Add files via upload
- `be15e09` 🎙️ Voice list repair: merge all voice lines
- `ad40775` Update index.json
- `4afa7db` 🎙️ Voice list repair: merge all voice lines
- `f88532a` Update index.json
- `f3ae813` 🎙️ Voice list repair: merge all voice lines
- `abb4468` Update index.json
- `316f8f1` 🎙️ Voice list repair: merge all voice lines
- `d9b9b98` Update index.json
- `91a9a14` 🎙️ Voice list repair: merge all voice lines
- `1f93a62` Add files via upload
- `85f0e89` 🎙️ Voice list repair: merge all voice lines
- `bff35a4` Add files via upload
- `2c4d054` Add files via upload
- `6a9b46b` Add files via upload
- `c81111a` 🎙️ Voice list repair: merge all voice lines
- `835ec88` Add files via upload
- `67f3be0` Add files via upload
- `78c336d` Add files via upload
- `218a36f` 🎙️ Voice list repair: merge all voice lines
- `03ae917` Add files via upload
- `e5606c2` Add files via upload
- `d029f25` Add files via upload
- `8c6b960` Add files via upload
- `6961fd5` Add files via upload
- `be206c1` Add files via upload
- `be863b5` Add files via upload
- `92f54d1` 🎙️ Voice list repair: merge all voice lines
- `b559a24` Add files via upload
- `37e6c46` Add files via upload
- `263f760` Add files via upload
- `dc6a51f` 🎙️ Voice list repair: merge all voice lines
- `f42d603` Add files via upload
- `d905c0e` Add files via upload
- `f345820` Add files via upload
- `34335fa` Add files via upload
- `720c2e7` Add files via upload
- `c027452` Add files via upload
- `beeeada` Add files via upload
- `db474f5` Add files via upload
- `b992aa4` Add files via upload
- `c6aaa1c` Add files via upload

### 2026-11-03 (40)
- `4a6e2fb` 🎙️ Voice list repair: merge all voice lines
- `718e2b4` 🎙️ Voice list repair: merge all voice lines
- `c69fca6` 🎙️ Voice list repair: merge all voice lines
- `315ffdd` Add files via upload
- `a67e8f6` Add files via upload
- `2b47601` Add files via upload
- `80fa9f5` Add files via upload
- `aa3c067` Add files via upload
- `dae650c` 🎙️ Voice list repair: merge all voice lines
- `e8486b1` Add files via upload
- `3a1ac99` Add files via upload
- `e3e3178` Add files via upload
- `6cb04e1` Add files via upload
- `c4c0eba` Add files via upload
- `0ce3f31` Add files via upload
- `e45e062` Add files via upload
- `24feff7` Add files via upload
- `1aac748` Add files via upload
- `24b57fc` Add files via upload
- `7a5b276` Delete public/plan.webp
- `0e6100b` Delete public/plan-m.webp
- `6fcfc12` Delete public/lanyard.webp
- `ae72180` Delete public/lanyard-m.webp
- `444f7b7` Delete public/hero.webp
- `85a8bed` Delete public/hero-m.webp
- `ed964ee` Delete public/globe.webp
- `67d7954` Delete public/globe-m.webp
- `1d3c8df` Delete public/chalk.webp
- `56e19ff` Delete public/chalk-m.webp
- `81feafa` Delete public/teacher-m.webp
- `5830dd3` Delete public/teacher.webp
- `39e17b0` Delete public/tote-m.webp
- `794839b` Delete public/tote.webp
- `babefc3` Add files via upload
- `d6a64bd` Add README.md for Tsunagi pictures
- `dc643d2` Add files via upload
- `d982bb0` Add files via upload
- `c865f57` Add files via upload
- `78e2c3d` Add files via upload
- `ae0cb7e` Add files via upload

### 2026-11-02 (91)
- `7093572` 🎙️ Voice list repair: merge all voice lines
- `41ad2c5` Add files via upload
- `50532b5` Add files via upload
- `49b1a74` 🎙️ Voice list repair: merge all voice lines
- `9c6168c` Add files via upload
- `8574e63` Add files via upload
- `5c66c8f` Add files via upload
- `71ba178` Add files via upload
- `edd6efa` Add files via upload
- `8f148d7` Add files via upload
- `e6bb523` Add files via upload
- `efbcb21` 🎙️ Voice list repair: merge all voice lines
- `9ead20e` Create voice-merge.yml
- `02db8b8` Add files via upload
- `24f0eb5` Add files via upload
- `dda04f6` Add files via upload
- `6d13f95` Add files via upload
- `7093903` Add files via upload
- `577d40d` Add files via upload
- `47ea128` Add files via upload
- `7f5f3d7` Fixed missing panel utils
- `31ee676` Changes
- `0e8dbda` Changes
- `90e3c64` Delete public/g9-quiz-opt-575b4b76.mp3
- `10c2c0a` Delete public/g9-quiz-098f4287.mp3
- `ae06dc8` Delete public/g7-quiz-972af529.mp3
- `880c580` Delete public/g8-quiz-ecc5a400.mp3
- `ae4f3b7` Delete public/g7-quiz-fa9bd5dd.mp3
- `0715fff` Delete public/g9-quiz-opt-4865d0ce.mp3
- `4af9fd7` Delete public/g7-quiz-7455cd20.mp3
- `eb6fec9` Delete public/g7-u3-60239c74.mp3
- `aafb73e` Delete public/g9-quiz-59e4c471.mp3
- `acd502e` Delete public/g8-quiz-opt-78312152.mp3
- `d584bf2` Delete public/g8-quiz-opt-973b5edb.mp3
- `cd6b3f0` Delete public/g7-u8-6cde6a15.mp3
- `76b5f74` Delete public/g8-quiz-52f7e067.mp3
- `11425f6` Delete public/g9-quiz-08f3c5da.mp3
- `eebbf95` Delete public/g7-quiz-opt-fa2ccbad.mp3
- `a3b0d93` Delete public/g8-u3-4493fd7e.mp3
- `9226ce5` Delete public/g8-quiz-opt-b836d475.mp3
- `49a743c` Delete public/g7-quiz-opt-a73427ea.mp3
- `e22a7f1` Delete public/g7-quiz-opt-5f947313.mp3
- `7dd2776` Delete public/g7-quiz-fd713fd0.mp3
- `1582737` Delete public/g9-quiz-opt-494b7daf.mp3
- `a58b554` Delete public/g6-u3-6ddec006.mp3
- `c2e628b` Delete public/g6-quiz-opt-839e4e9e.mp3
- `f4b3592` Delete public/g6-quiz-opt-71211c0b.mp3
- `064b3d0` Delete public/g6-quiz-opt-3c070986.mp3
- `5d857a4` Delete public/g6-quiz-9ea01941.mp3
- `b502a57` Delete public/g6-quiz-14684c47.mp3
- `dc3503b` Delete public/g5-u6-8e63918c.mp3
- `723272e` Delete public/g5-u3-bd0442c3.mp3
- `6976163` Delete public/g5-quiz-opt-55019452.mp3
- `e4801b7` Delete public/g5-quiz-249cc200.mp3
- `7816466` Delete public/g9-u1-8c6c31bd.mp3
- `721fbb5` Delete public/g4-u3-ea35f7e5.mp3
- `e55f2a0` Delete public/g4-quiz-4c5cf7af.mp3
- `13c78bf` Delete public/g3-u1-b26e68ba.mp3
- `65f057f` Delete public/app-26a73761.mp3
- `982095b` Delete public/g3-quiz-opt-4b1be5c3.mp3
- `85e3aaa` Add files via upload
- `95d5942` Delete public/voice-me directory
- `3b9f64b` Add files via upload
- `0cf6b1d` Add files via upload
- `4c15c29` Add files via upload
- `d704a90` Add files via upload
- `8d57c6d` Add files via upload
- `8e04e03` Add files via upload
- `f5c5064` Add files via upload
- `b5aea25` Add files via upload
- `b72d42e` Add files via upload
- `1d2cec4` Add files via upload
- `7bef00b` Add files via upload
- `b50e25d` Add files via upload
- `86f5c46` Add files via upload
- `f2dc3f1` Add files via upload
- `358e05b` Add files via upload
- `62be4be` Add files via upload
- `c3872d4` Add files via upload
- `982436d` Add files via upload
- `f59f537` Add files via upload
- `d8f4a84` Add code-only zip workflow for GitHub Actions
- `92b3bd7` Add files via upload
- `7545e88` Add files via upload
- `49e966e` Add files via upload
- `4bba537` Add files via upload
- `ec45ac1` Add files via upload
- `8bd4bf1` Add files via upload
- `66d729e` Add files via upload
- `33908b2` Add files via upload
- `323c8ce` Add files via upload

### 2026-11-01 (59)
- `51e833d` Added trophy scores & stickers
- `4a640db` Changes
- `3b79430` Changes
- `f101937` Add files via upload
- `2c118aa` Add files via upload
- `deda484` Add files via upload
- `69bb98e` Add files via upload
- `fa43815` Add files via upload
- `e8fe297` Add files via upload
- `0313fc8` Add files via upload
- `67793b1` Delete public/voice directory
- `f9ca508` Add files via upload
- `75cface` Add files via upload
- `ea1dd7c` Add files via upload
- `9a2472c` Add files via upload
- `8b7de8e` Delete public/g9-it-to.mp4
- `97941c3` Delete public/g9-have-done.mp4
- `c1e2599` Delete public/g8-when-if.mp4
- `553304d` Delete public/g8-passive.mp4
- `69c4bcb` Delete public/g8-going-to.mp4
- `545483f` Delete public/g8-compare.mp4
- `46efdd6` Delete public/g7-past-did.mp4
- `fed9d5f` Delete public/g7-is-question.mp4
- `4612d64` Delete public/g7-ing-now.mp4
- `3ffda37` Delete public/g9-know-where.mp4
- `eb5d624` Delete public/g7-he-plays.mp4
- `496bd61` Delete public/g7-do-question.mp4
- `3be68eb` Add files via upload
- `5e2652d` Add files via upload
- `29f70aa` Add files via upload
- `8287152` Add files via upload
- `89fb417` Add files via upload
- `bdf72ed` Add files via upload
- `b3a4915` Add files via upload
- `911ae6e` Add files via upload
- `485c1e6` Delete sfx.ts
- `494c4e0` Delete sentences.tsx
- `ca7e2a8` Delete ride3d.tsx
- `0e88b74` Delete ride3d.css
- `83dbb47` Delete readalong.tsx
- `a14241b` Delete readalong.css
- `3e76b8d` Delete play.tsx
- `596005c` Delete meta.ts
- `1ddefa9` Delete knobs.tsx
- `d54a59e` Delete knobs.css
- `4cc5cea` Delete speech.ts
- `078f5b3` Delete voicepack.ts
- `0505c04` Delete juice.ts
- `a17edd8` Delete help.tsx
- `a3bb44c` Delete appmode.tsx
- `8e41ce6` Add files via upload
- `507f894` Add files via upload
- `c33adbd` Add files via upload
- `1e0cf46` Add files via upload
- `7c4d486` Add files via upload
- `b19c657` Add files via upload
- `9c2358e` Add files via upload
- `e213b46` Add files via upload
- `929c638` Add files via upload

### 2026-10-31 (8)
- `bfaa1e0` Add files via upload
- `e672680` Add files via upload
- `82e5be6` Add files via upload
- `5fabb03` Add files via upload
- `5b92846` Add files via upload
- `f60211d` Add files via upload
- `45aceeb` Add files via upload
- `d29d59f` Add files via upload

### 2026-10-30 (13)
- `ee79013` Add files via upload
- `c402949` Add files via upload
- `4b66ff5` Add files via upload
- `c5e4227` Add files via upload
- `50c6187` Add files via upload
- `5d65439` Add files via upload
- `03e8a17` Add files via upload
- `546b8cd` Add files via upload
- `a9fbd46` Add files via upload
- `46dfd02` Add files via upload
- `76e2931` Add files via upload
- `95f4fa8` Add files via upload
- `90d23b0` Add files via upload

### 2026-10-29 (45)
- `946453c` Add files via upload
- `225a65e` Add files via upload
- `ed5f26d` Add files via upload
- `f3483fe` Add files via upload
- `abeb69b` Add files via upload
- `a9ad260` Add files via upload
- `d41bccc` Add files via upload
- `d33340d` Add files via upload
- `5554ef1` Add files via upload
- `69cadd9` Add files via upload
- `38f19bd` Add files via upload
- `158aab4` Add files via upload
- `aabb732` Add files via upload
- `d2d8f1d` Add files via upload
- `a88cf9b` Add files via upload
- `9616d6e` Add files via upload
- `4e041c5` Add files via upload
- `569e3a5` Add files via upload
- `69e0649` Add files via upload
- `e679f18` Add files via upload
- `98952c6` Add files via upload
- `d7a6cfd` Add files via upload
- `6ecd253` Add files via upload
- `f48d509` Add files via upload
- `506ddd2` Add files via upload
- `9ba780f` Add files via upload
- `e56ae02` Add files via upload
- `dc07bf1` Add files via upload
- `e6b479b` Add files via upload
- `a714553` Add files via upload
- `9b79a40` Add files via upload
- `cb1bc96` Add files via upload
- `ac11687` Add files via upload
- `5b06806` Add files via upload
- `b0c277d` Add files via upload
- `b0d79bd` 🧠 Teacher questions: 878 (saved from the app)
- `1806b12` Implement quiz-to-GitHub function for teacher questions
- `4165a07` Moved quiz-to-github to correct path
- `0de66ca` Changes
- `8ff42c8` Add files via upload
- `b90f620` Add files via upload
- `5a5898e` Add files via upload
- `f49d5d8` Add files via upload
- `92a133c` Add files via upload
- `a8adba0` Add files via upload

### 2026-10-28 (33)
- `1b30d00` Add files via upload
- `b139ee7` Add files via upload
- `bbd32b5` Add files via upload
- `0b4d74f` Add files via upload
- `8536a97` Add files via upload
- `977976c` Create README.md
- `16a84f8` Add files via upload
- `6188b65` Add files via upload
- `239e9f6` Add files via upload
- `3a86573` Add files via upload
- `2522c9e` Add files via upload
- `2ef8052` Add files via upload
- `7c40875` Add files via upload
- `2ba0e36` Add files via upload
- `daf4920` Add files via upload
- `d2e7353` Add README for Fluent Emoji 3D pictures
- `174d807` Add files via upload
- `366bae4` Add files via upload
- `db31aca` Add files via upload
- `fe43b87` Add files via upload
- `af7a462` Add files via upload
- `dbb6eac` Add files via upload
- `17f473a` Add files via upload
- `dfd3590` Add files via upload
- `ca186a4` Add files via upload
- `d70cbb5` Add files via upload
- `2120ccb` Add files via upload
- `d8018a0` Add files via upload
- `f005066` Add files via upload
- `c8255b0` Add files via upload
- `5ac6d1a` Add files via upload
- `519f10b` Add files via upload
- `fa15af2` Add files via upload

### 2026-10-27 (11)
- `e6ec329` Applied SQL migrations
- `c7ac0cb` Changes
- `dd6b6d9` Changes
- `6e2a065` Changes
- `23c698e` Add files via upload
- `c2a9e75` Add files via upload
- `40c8125` Add files via upload
- `0b4aa73` Add files via upload
- `b9d856b` Add files via upload
- `64ad6da` Add files via upload
- `03fd908` Add files via upload

### 2026-10-26 (11)
- `73a0c2e` Add files via upload
- `662ca52` Add files via upload
- `cceb75f` Add files via upload
- `952e7a0` Add files via upload
- `e39a00a` Add files via upload
- `f3043d5` Add files via upload
- `643ef26` Add files via upload
- `bd46ea9` Add files via upload
- `720178a` Add files via upload
- `499f3df` Add files via upload
- `82da869` Add files via upload

### 2026-10-25 (37)
- `02b8730` Added quiz questions table
- `684e741` Changes
- `7e939c1` Changes
- `c5860e0` Changes
- `7a96734` Changes
- `4965b07` Changes
- `7106eab` Changes
- `acfbcbe` Changes
- `5af0287` Changes
- `da5b18d` Changes
- `5926feb` Changes
- `08356ca` Changes
- `070f1ac` Changes
- `e799a8a` Changes
- `eee2881` Add files via upload
- `ff4a6fc` Delete public/3 - upload into public directory
- `dd7a063` Add files via upload
- `ba15b61` Delete src/routes/2 - upload into src-routes directory
- `e5f05d2` Add files via upload
- `b08d018` Delete src/arcade/games/1 - upload into src-arcade-games directory
- `8ba172e` Add files via upload
- `141fcf3` Add files via upload
- `35c7853` Add files via upload
- `21f9eb1` Delete src/src directory
- `e8990ff` Add files via upload
- `bc7ab88` Add files via upload
- `0eef748` Add files via upload
- `c23424d` Add files via upload
- `88ba90e` Add files via upload
- `b6cd9a1` Add files via upload
- `b87e4d3` Add files via upload
- `4a65e7b` Add files via upload
- `229c4ee` Add files via upload
- `56e8883` Add files via upload
- `b492b78` Add files via upload
- `d9b5f68` Add files via upload
- `f55b045` Add files via upload

### 2026-10-24 (20)
- `595d754` Add files via upload
- `4a7b91c` Add files via upload
- `976b4d9` Add files via upload
- `284a1a2` Applied 0004 sections migration
- `78bf6d5` Changes
- `e8bba82` Add files via upload
- `cadeb92` Add files via upload
- `288af64` Add files via upload
- `6a06a26` Add files via upload
- `ed60be8` Add files via upload
- `372b87a` Fixed build errors
- `f98da1f` Changes
- `15a1f4e` Add files via upload
- `d1065ec` Add files via upload
- `d606c36` Add files via upload
- `d198572` Add files via upload
- `bb67bbf` Add files via upload
- `9c0be1a` Add files via upload
- `1e163b9` Add files via upload
- `b4eea3a` Add files via upload

### 2026-10-23 (10)
- `5c78ea3` Add files via upload
- `b97c35c` Add files via upload
- `eb095c6` Add files via upload
- `fb17e20` Delete src/unit-arcade-slowmo-mouth/arcade directory
- `e264091` Add files via upload
- `1d0215e` Add files via upload
- `188efb0` Add files via upload
- `ef59884` Add files via upload
- `79c45c2` Add files via upload
- `2719806` Add files via upload

### 2026-10-22 (13)
- `2b6a88c` Add files via upload
- `1e11f49` Add files via upload
- `eb5fb15` Add files via upload
- `f37d634` Add files via upload
- `08ce041` Delete src/unit-arcade-jhs directory
- `c58083b` Add files via upload
- `543ec6b` Fixed new files type errors
- `e668f8a` Changes
- `09e6230` Changes
- `48f25eb` Changes
- `1f11268` Changes
- `cbffee7` Changes
- `0161afb` Add files via upload

### 2026-10-21 (19)
- `fd6a5f9` Wired up new tracking files
- `5d9b598` Changes
- `009554a` Changes
- `67944a5` Changes
- `2f022cf` Work in progress
- `146ea8d` Fixed preview routing and build
- `2cd45c8` Changes
- `d57e810` Changes
- `e02a2ea` Changes
- `9c83a2e` Changes
- `631d223` Changes
- `e257140` Changes
- `a2d1e2b` Add files via upload
- `3c1573c` Add project README
- `5882517` Added email/password auth
- `4d38b71` Changes
- `63ab03c` Changes
- `fb8933f` Changes
- `34baccb` Work in progress

### 2026-10-16 (1)
- `dad00cb` template: tanstack_start_ts_current-3341755609d5
<!-- LOG:END -->

## Dec 2026 — Snowball Sentence + Sound Wave Surf follow the Fun Zone's grade / unit
- `src/arcade/lib/pillowData.ts` turns the picked grade's (all units + key sentences) or unit's sentences into Snowball chunks and Surf stress (dictionary stress, little words weak, STRESS_FIXES for loan words). FunZone passes them to the iframe as `#s=<json>`; each game's `fromHub()` reads it, else falls back to its built-in list.
- Snowball: no Japanese for Hub sentences → hint pill says "🔊 Listen! 聞いてみよう", reads the sentence, tap to replay. On short screens (max-height 520px) the chunk tray sits under the hint so it does not cover the snowball.

## Dec 2026 — 🌾 Firefly Rice Fields + 🥁 Taiko Festival Train (Pillowfort)
- Two pronunciation games made in Pillowfort, packaged like the other four (tools/fireflies, tools/taikotrain READMEs). Fun Zone ids `fireflies` and `taikotrain` (`firefly` is the older maze game). FUN_GAME_COUNT 23.
- Firefly: minimal pairs L/R, B/V, S/TH, SI/SHI, F/H; every word already has a Hub voice clip.
- 7 Dec (night): Home is lighter for teachers: 🖼️ Pictures & look, 🎧 Focus sounds, 🔗 Class link that expires, 🔬 Research Spark and 💬 Question Spark moved from Home into 🔑 Teacher → ⚙️ Teacher tools & settings (`TeacherTools` in pages/extra.tsx). 👀 Preview as student and the share list stay on Home.
- 7 Dec (night): 🎸 Moonlight Encore, a musical journey from Renjith's concept art (docs/concept-art/), made in Pillowfort; Fun Zone id `moonlight` (FUN_GAME_COUNT 24), takes the grade / unit sentences like Surf; its 8 built-in sentences recorded (pack moonlight-a2b023ef, Colab CPU — the GPU daily limit was reached). Pillowfort downloads now land in the computer's Downloads folder (stage them from there with the device tools). tools/moonlight/README.md.
- 7 Dec (late): 🎸 Moonlight Encore v2 — Pillowfort redrew the world to match Renjith's concept art (moon over a torii, waterfall cliffs, wisteria canopy, floating islands, glowing flowers, stone lanterns); Rin now runs on the cliff path instead of floating. Merged with the Hub changes (hub voice, stress fixes). Same day: Pictures & look, Focus sounds, Class link, Research Spark and Question Spark moved off Home into ⚙️ Teacher tools & settings (Extra page).
- 7 Dec (evening): 🎸 Moonlight Encore — removed the thin see-through line across the middle of the screen. Cause: the wisteria canopy layer repeats on the GPU, so its last screen row sampled the picture's top row again; the layer now stops 4 rows short. React error #418 (4 Dec, 2:51 am) checked: no errors on the live Home today; the Hub itself renders only in the browser, so it was most likely a translate/extension change to the page text, and React recovers on its own.
- 7 Dec (evening): visual upgrade of both games in Pillowfort (Renjith: "not as great as Sound Wave Surf"). Firefly: sunset → night sky, layered parallax, water reflections, child in yukata, heart finale. Taiko: firework sky, cheering crowd, bigger train with steam, spotlit drum with shockwave. Merged 3-way so the Hub fixes stay (tools/*/README.md). Lesson: keep Pillowfort backgrounds at their native 2048×1024 when converting to WebP (Taiko tiles them by height / 1024).
- 7 Dec: voice fix "t-hall" → see VOICE-PRONUNCIATION.md (h-breath carrier, 61 short h-clips remade, game players read trims.json).
- Taiko: linking; 22 phrases, 10 per game, all in the Hub voice (12 recorded Dec 7 with Kokoro af_heart, pack taikotrain-3d030fc1). Stall banners redrawn by Pillowfort with correct kana.
- 7 Dec (night): ⛵ Paper Boat River — Ponyo / Studio Ghibli isometric 3D diorama upgrade (`art/paperboat`, `tools/paperboat/ART.md`): full-bleed hand-painted Mt. Tsukuba twin peaks + crescent moon sky (`ponyo_tsukuba_sky.webp`), wavy gouache aquamarine waterways with submerged stones & cascading cliff waterfall, layered rocky cliff islands with 5-petal wildflowers & swaying reeds/willows, Fujimoto-inspired red/brass/cerulean mechanical water wheel & channel sluice gate reacting to mission progress, candle-lit origami boat with smooth turn banking, and Snowball-style staggered `Back.easeOut` word-chunk HUD with 65 ms hit-stop. Total package 2.57 MB (< 6 MB budget); all 11 missions, Kokoro `af_heart` voice (`../voice/` + `trims.json`), and `window.game` hooks preserved.

## Dec 2026 — 🚆 Tsukuba Express Rush (prototype, not in the Fun Zone yet)
- 8 Dec: `public/txrush/index.html`, one self-contained page modelled on ReadRash (formykid.org): three signs over three tracks, read one word aloud and the train switches to that track. Hardest word = ⚡ NITRO, middle = ✓ CLEAR, easiest = 🐢 SLOW; a lane only counts if its word was read (voice) or tapped (tap mode). The listener only has to tell which of the 3 words was said (fuzzy match with Japanese-learner folds l/r, b/v, th/s, sh/s, extra final o/u), so accents are forgiven.
- Route Tsukuba → Kenkyu-gakuen → Moriya → Akihabara, 5 signal gantries per leg, station stops with chime; time of day runs morning → golden → dusk (neon city). A "timetable" ghost train (110% of normal speed, same stops) sets the early/late clock and the 1–3 stars. Seasons spring/summer/autumn/winter (petals, rice gold, snow, fireflies at dusk).
- Words: `#s=<json array>` from the Hub (same as Snowball/Surf), else teacher ⚙️ sets (food, animals, countries, sports, jobs, months) or pasted words. Teacher settings: voice/tap, season, speed, volume, model voice. Tsunagi's poses come from `../tsunagi/poses/` with small embedded copies; she reacts to success only.
- Art (8 Dec, same night): 13 paintings made in Google Flow (Nano Banana 2.1, Renjith's account) from the prompts in `docs/TX-RUSH-ART.md`: three skies (morning / golden / dusk, cross-faded along the ride), Mt. Tsukuba, a distant tree line, camphor / cherry / cedar trees, farmhouse / family house / corner shop, the Akihabara skyline and the train's rear. White backgrounds removed by a flood-fill + white un-mix script (soft edges, no white halo), saved as WebP in `public/txrush/art/` (1.0 MB total), all listed in `ART_HAVE`. Paintings darken with the evening (`dusk()` canvas filter); cherry trees only in spring, cedars only in winter; in the city the painted houses replace the drawn blocks and the skyline grows as the train nears Akihabara. Ground, tracks, gantries, stations and weather are still drawn in code.
- To wire into the Fun Zone later: FramedGame needs `allow="autoplay; fullscreen; microphone"` on the iframe, plus a registry/FUN_GAMES entry. Speech recognition needs Chrome or iPad Safari and an https page; the speechSynthesis voice is a stand-in for Kokoro clips.

## Dec 2026 — 🔧 Sentence Machine Workshop (Fun Zone game 26)
- 8 Dec: `public/sentmachine/index.html`, claymation word-order game in a handmade stop-motion style (muted sepia/grey, original designs). A lumpy clay machine with big eyes (they follow your finger) rolls in carrying a sentence made of chunk parts. Pull each part off (it stretches on a clay string, then pops and says its chunk), the parts land shuffled on the bench, snap them back in order (wrong place = boing back; after 2 tries the socket glows), then pull the clay lever and it drives off saying the sentence. Workshop sentences have spare parts to swap in (to Italy → to Kenya, He → She…).
- Sentences: the Fun Zone's grade / unit sentences as Snowball chunks (`snowballData` → `#s=`), else 10 built-in Grade 5–6 sentences. 6 machines a game, then a list to tap and hear. Teacher ⚙️: source, voice, music box.
- Look: clay drawn in code (fingerprints, specks, 3-frame "boil" at 8 fps, machine moves on twos at 12 fps, exposure flicker, sepia grade); the workshop is a Google Flow painting (`art/workshop.webp`, bench front edge pinned to design y 609). Sounds made in Web Audio (plop, squish, thunk, boing, lever, putt-putt) plus an original music-box waltz. Tsunagi only cheers.

## Dec 2026 — 🎙️ Kokoro voice for TX Rush + Sentence Machine
- 8 Dec: `scripts/voice-dec8-games.ts` lists every line both games can say (TX Rush word sets + station calls + every grade/unit word the Fun Zone can send; Sentence Machine chunks, whole sentences and swap results, built-in and for every grade's Hub sentences). 428 new lines (batch `scripts/colab/voice-batches/dec8-games.tsv`), made on Renjith's Colab Pro T4 (notebook fresh from the repo, steps 1→2→6→7 run from one cell, Drive step skipped), zip fetched through the runtime's port-8000 page, merged into `public/voice/` (8 packs: `txrush-*`, `sentmachine-hub-*`), `voice-trims.py` re-run (+29 trims). Script now reports 0 to record.
- Both pages got the small Hub voice player (same `vkey`, 80/200 ms padding, trims.json; tablet voice only for a missing line). Checked in Chrome: sentences, words and the station call play from the packs.

## Dec 2026 — 🔧 Sentence Machine v2: answer blob, noun swaps, easier lever
- 8 Dec (Renjith's feedback): the lever was hard to pull with a mouse, especially in full screen → big grab area, a click or half a pull finishes it by itself, Enter/Space/↓ also work, the pointer shows grab/grabbing.
- The Fun Zone's ⛶ Full screen button covered games' corner buttons → it now sits under the frame for every framed game; in browser full screen a small ✕ (top-left) leaves it. The workshop's 👂/⚙️ moved to the top-right.
- 🟤 Answer blob: after a question machine is built, a clay blob pops up in front of the bench and says an answer; its last part can be changed for another answer (What did you eat? → I ate fried chicken ↔ a hamburger). Statements also get spare parts from sibling sentences (I went | to the stadium ↔ to the park).
- Data (`sentMachineAll` / `sentMachineData` in `lib/pillowData.ts`): only REAL sentences of the list are used, so every swap is textbook English. A question's answer comes from the one-blank key-sentence template next to it that shares a real word with it (eat↔ate, go↔went, like…), filled by the unit's real sentences; "Why/How" questions are skipped; "What sport…?" keeps only sports. The game now gets `smSentsFor()` (unit sentences + key sentences in order, blanks kept). 14 built-in sentences (6 questions with answers).
- Taps: a part says itself, the machine's face giggles and reads the sentence, the blob repeats its answer. Voice: batch `dec8b-games.tsv` (101 lines) for every answer / swap line.

### 🧩 Fun Zone: Mix units (8 Dec 2026)
- The Fun Zone "Questions" menu now offers **Whole grade · one unit · 🧩 Mix units…**. Mix opens tickable unit chips with **Last 2 / Last 3 / All / Clear**.
- The scope is stored per grade (`fun.scope.<gid>`) as `grade` | `<uid>` | `mix:u3,u5,u6`. Helpers in funzone.tsx (`mixUnits`, `itemsForScope`, `sentsForScope`, `quizForScope`, `smSentsFor`) join each ticked unit's data and remove duplicates, so every game (quiz bank, Key Grab, Snowball, Surf, Moonlight, TX Rush, Sentence Machine) uses the mix. The Sentence Machine still pairs questions with answers inside each unit.
- Students only see open units; locked units drop out of a saved mix. With nothing ticked, the whole grade is used. While a game is open, a small tag shows the units (e.g. "Unit 3 + Unit 5").
- The teacher card uses the same picker and shows "These units" counts. A mixed set's 🔗 Share link opens the Grade Mix page.
- Tests: src/arcade/games/funzonemix.test.tsx.

## Dec 2026 — 🍔 Clay Kitchen: Order Up! (Fun Zone game 27)
- 8 Dec: `public/clayk/index.html`, stop-motion claymation English diner game in a warm-melancholic plasticine style (browns, mustard, dusty teal, cream; 3-frame 8 fps clay boil, fingerprints, gentle WebAudio music box). Five original clay customers (tired salaryman, grandma, kid in school hat, tanuki, robot) waddle in and order food aloud via `hubSay` (Hub Kokoro voice with tablet fallback).
- Gameplay: pinch hand-sculpted clay foods (14 items: hamburger, fries, pizza, onigiri, ramen, curry, ice cream, cake, orange juice, milk, tea, apple, banana, salad) out of counter jars onto the tray and ring the clay bell (or press Space/Enter). 5 levels (6 customers each): 1 food → 2 foods → numbers (`two`/`three`) → `How much is it?` with ¥100/¥10 clay coins & price cards → listening-only (tap 👂 twice to peek). Wrong trays give a friendly hint; no one fails.
- Hub wiring & voice: `ClayKitchenFZ` in `funzone.tsx` filters `itemsForScope(gid, dsc)` to matching clay foods via `hashFor` (falls back to built-in menu when < 6 match), `FUN_GAME_COUNT = 27`, `'clayk'` in `OWN_MUSIC`, registry search entry (ねんど/レストラン/注文), Colab voice batch `scripts/colab/voice-batches/clayk.tsv` (180 lines), optional painted backdrop slot `public/clayk/art/diner.webp` (with drawn fallback), and tests in `src/arcade/games/clayk/clayk.test.ts`.
- 8 Dec (voice fix): Antigravity's 180-line list missed the two-food orders and some hints. `scripts/voice-clayk.mjs` now lists every line from the game's own `orderSentence`/`checkTray` (1390 lines: all food pairs × 3 styles, every hint, prices ¥100–1500) and writes `clayk.tsv`.

## Dec 2026 — 🖼️ Night at the Clay Museum (Fun Zone game 28)
- 8 Dec: `public/claymuseum/index.html`, `public/ukiyoe/index.html`. At night a cheeky clay raccoon (tiny striped shirt) takes a piece of each famous painting and hides it in one of the sacks on the gallery floor. The clue ("It's **under** the bench.") is spoken and shown; tap the right sack, then drag the piece (or tap it) back into the painting, which comes alive for a few seconds (the sea rolls, stars swirl, petals fall, ripples, sparkles).
- Paintings (public-domain works, remade as clay in Google Flow, Nano Banana 2.1): The Great Wave (Hokusai, the boat), The Starry Night (Van Gogh, the moon), Girl with a Pearl Earring (Vermeer, the pearl earring), Sunflowers (Van Gogh, the vase), the Mona Lisa (Leonardo, her smile), The Water Lily Pond (Monet, the bridge). Art in `public/claymuseum/art/` (gallery.webp 1280×720 + six 800×450 paintings). Flow prompts: "A plasticine claymation recreation of … made of hand-sculpted modelling clay with visible fingerprints … flat front view filling the whole image, no frame, no wall, no text"; gallery: "Stop-motion claymation miniature set: the inside of a grand old art museum gallery hall at night … big empty plain wall … no paintings".
- How the art was brought over (the browser pane no longer allows downloads): each image was shown full-size in the Flow tab and captured with the pane's zoom screenshot (800×450; the gallery from four 2× quadrants, stitched).
- Hiding places: on/under the bench, in the vase, on the box, behind the plant, in front of the box, next to the statue, between the bench and the box. Levels: 1 on·under·in (3 sacks) · 2 behind·in front of·next to · 3 between and all · 4 listening only. A wrong sack holds a sock, banana, rubber duck, cookie or toothbrush ("Oh, it's a sock!") and the raccoon giggles. ⭐ = found on the first try. Flashlight darkness (setting), music box, number keys 1–4 pick sacks left→right, Enter puts the piece back.
- Hub: `ClayMuseumFZ` (no unit data: prepositions are the English), FUN_GAMES/FUN_JA/FZ_INFO, `FUN_GAME_COUNT = 28`, `OWN_MUSIC`, registry entry. Voice list: `scripts/voice-claymuseum.mjs` → `claymuseum.tsv` (37 lines). Tests: `src/arcade/games/claymuseum/claymuseum.test.ts`.
- Voices for 🍔 and 🖼️ (8 Dec) were made in the cloud workspace, not Colab, because the browser pane can no longer download the Colab zip: kokoro-onnx 0.6.1 with the same Kokoro v1.0 weights and af_heart voice, misaki 0.9.4 for the phonemes, speed 0.9, and the notebook's own `voicepack_maker.py` (same loudness, gaps, 48k mp3 packs). The ONNX model gives no word timing, so these lines have no word highlights, and the short-line carrier cut ("Next. <word>.") finds the pause from the sound itself (the longest quiet stretch, −45 dB).
- 8 Dec (later): the start sheet now has a big **▶ Start · Level N** button (it remembers the last level). The four level cards stay below it under "or choose a level". On short screens (≤ 520 px high) the steps and Japanese lines hide, so the button is always visible.

## Dec 2026 — 🚂 Ukiyo-e Express (Fun Zone game 29)
- 8 Dec: `public/ukiyoe/index.html`. A clay steam train (indigo locomotive, pine-green and vermilion carriages) rides through five clay ukiyo-e views painted in Google Flow (`public/ukiyoe/art/`, 1280×720, each captured from four 2× quadrant screenshots and stitched): Red Fuji (after Hokusai), Rainy Bridge (after Hiroshige's Sudden Shower), Cherry River (with Fuji), Snow Village (after Hiroshige's Kambara), Mt. Tsukuba over autumn rice fields. The views slide past between stations, with animated rain and snow on top.
- At each station a clay traveller in Edo clothes (straw kasa, hair bun, tenugui, a cat in a kimono…) holds up a card: a picture (elementary words) or the Japanese meaning (junior-high words). Three clay tickets lie on the counter; the two wrong ones come from the same word group when possible. The right ticket flies to the traveller, gets a red 乗車 stamp, and the traveller boards and shows in a carriage window. After two misses, the right ticket glows.
- All grades: `UkiyoeFZ` sends `itemsForScope(gid, dsc)` (grade, unit or 🧩 mixed units), ≤ 3 words each, as `#s=[{w, p, g}]&g=<grade>`. Grades 3–6 hear the word first (listening); 中1–3 read the Japanese and hear the word after. ⚙️ changes this, and the journey length (6 / 8 / 12). Without class words it uses 24 travel words with pictures.
- Voice: every unit word was already recorded. The 8 new fixed lines are in `scripts/colab/voice-batches/ukiyoe.tsv` and were made with `scripts/voice-onnx/`; "Ukiyo-e" and "Tsukuba" use misaki phoneme markup in the speech column. Tests: `src/arcade/games/ukiyoe/ukiyoe.test.ts`. `FUN_GAME_COUNT = 29`.

## 8 Dec 2026 — phone layout, Fun Zone page, speed audit
- **Phone overflow fixed.** In the Fun Zone, the "Questions" menu (long unit names, and the new 🧩 mixed-units label) made the page wider than the phone, so the whole Hub slid sideways. `.u-sel` and its `<select>` may now shrink (`min-width:0; max-width:100%`, long names end in "…"), and `.fz-scope` stays inside the card. Checked at 390 px wide: page width = screen width.
- **Home toolbar spacing.** 👀 Preview as student sits on its own row (`.ua-pvrow`), and ▾ Expand all and あ 日本語 now have a 0.6–0.7 rem gap, wrap neatly, and keep 0.75 rem from the rows above and below.
- **🎮 The Fun Zone opens on its own page**, like 🚛 Little Explorer World and 🌌 the Learning Universe, instead of growing inside Home. The address is `#/funzone`, and each game is `#/funzone/<game>`, so a phone's back gesture goes from a game to the list, then Home. Play ▶ on Home, the World Gateway's Fun Zone button and the Home search all go there (`requestFunZone(game)` now just changes the address). ← Close goes Home. Students still see "Opens when your teacher opens a grade" when nothing is open. Code: `FunZonePage` in `games/homecards.tsx`, route in `Arcade.tsx`, prefetch in `lib/prefetch.ts`, `FunZone({ onGame })` in `games/funzone.tsx`.
- **Speed audit.** The script Home downloads before it can run went from **2.3 MB to 1.4 MB (−39 %)**. The Home search box imported the whole search index, and with it every Hidden English discovery (≈600 KB), all the comics (≈180 KB) and the quiz bank (≈90 KB). `HomeSearch` now loads the index when the box is touched or typed in, or quietly 4 s after Home appears, so search still answers at once. What Home still loads first: React and the router (≈330 KB), Home itself (≈260 KB), the shared game UI (≈225 KB), core data (≈115 KB) and Tsunagi (≈100 KB). The next candidates are the town-ride skin (`ride3d`, `townskin`, ≈95 KB together, only needed when a ride skin is on) and the drawing layer (`drawmode`, ≈45 KB).

## 8 Dec 2026 — 🚂🍔 Ukiyo-e steam, Clay Kitchen voice and English, Activities review
- **🚂 Ukiyo-e Express: steam came out far in front of the engine.** `puff()` added `LOCO_W − 20` (230 px) to the engine's left
  edge and then the chimney's own offset too. Steam now starts at the chimney (194 px into the engine sprite) and drifts back.
- **🍔 Clay Kitchen: the mouth moved before the voice.** `cust.talk` was set when the line was asked for, but the clip starts
  only after the voice index and pack load. Now `custSay()` keeps the mouth shut until `hubSay` really starts the clip
  (`onStart`, also for the tablet voice) and moves it for the clip's length. Checked in Chromium: mouth opens 0.1 s after the voice.
- **🍔 Uncountable foods take a container** (`unit` in `FOODS`): a bowl of ramen, a plate of curry (Japanese curry rice is
  served on a plate), a glass of milk / orange juice, a cup of tea, a piece of cake. "A salad" and "two salads" stay: salad is
  countable. Hints: "Oops! Too many bowls of ramen.", "Hmm… I didn't order any hamburgers / any milk." (was "I didn't order
  hamburger."). Tests in `clayk.test.ts`. 858 new voice lines + 28 remade ("sta pizza" fix: see VOICE-PRONUNCIATION.md),
  all heard by Whisper before they were kept (`scripts/voice-onnx/checked.py`).
- **Activities review** (all 32 activities, every grade): 11 wrong-English fixes — Secret Number ordinals ("3th" → "3rd") and
  only true sentences; Class Spectrum topics fit the scale (no "Can you apple?"); Class Feud real questions (no "Which my thing…");
  Flash Count countable things only; "I like dogs." in Mystery Reveal; Secret Sentence "Do you want to be a teacher?";
  Where's Mewo answers in the question's tense; Spyfall Grades 3–4 "Can you eat it?"; Zoom Detective ES without comparatives;
  Order Up! Grades 5–6 "What would you like?"; Janken Steal ES report without third-person -s. Tests:
  `src/arcade/games/activities/actfixes.test.ts`. 61 new voice lines (`activities-dec8.tsv`, Lower!/Higher! remade).
  Open grade-fit problems and the three.js / Flow / clay upgrade plan are in the review doc (Claude Docs, "Learning Hub
  Activities Review — Dec 2026").
- **🎯 Activities grade fit (second pass, 8 Dec).** `src/arcade/games/actfit.ts`: every activity has the grades it suits
  (`ACT_FIT`, e.g. Alibi 6+, Fortunately 6+, Advice Hotline 5+, Flash Count 3–6, Find Someone Who 中1+). A unit's Activities tab
  shows only those (teacher: "👀 Show all N activities"; off-grade cards then carry a grey "🔼 Above / below this grade" badge)
  and puts three ⭐ "Best for this unit" picks first, chosen by `recommendActs()` from the unit's key sentences (past tense →
  Alibi, there is → Spot the Difference, would like → Order Up!…). Every unit of every grade gets three picks (tested).
  The hand-picked `BEST` list moved from `langacts.tsx` to `actfit.ts`.
- **Wording that was above the grade:** Escape Room elementary clues are first person ("Ken: “I like apples.”"); Name the
  Monster ES frame "This is ___. It’s ___ and ___."; Dream Friend ES "She has a big hat on her head." and natural 中3 lines;
  Find Someone Who 中1 Unit 3 ("likes P.E. the best") and Unit 5 (no "who" clauses: report "Yui’s pet sleeps on the bed." via
  a third `{n}` report field), 中2 Unit 4 ("has to"), Unit 7 ("songs sung in Korean", past tense instead of present perfect),
  中3 Unit 4 (makes/makes). Advice Hotline shows Japanese under the problem and the secret for elementary. Fortunately skips
  uncountable cards ("found a rain"). Say It Like: "in love" → "excited". Spyfall shows "pass the tablet" between peeks.
  Speed Talk / Janken Steal read a blank as a pause, not "something". Class Feud's Finish keeps the real score. Order Up!
  "fries", "a glass of orange juice". Flash Count has Japanese for "Enough?" in Grades 3–4.
- **Voices:** 242 more activity lines (Haunted House scenes, Mewo questions at every level, Desert Island twists, Alibi
  questions, ghost questions, Magic Stick calls) in `scripts/colab/voice-batches/activities-dec8b.tsv`, made with `checked.py`.
- **Lowercase "i" at the start of a sentence:** reported in "some games"; not found in any built-in data (≈39,000 strings and
  every grade's sentences scanned). Waiting for the game name / a screenshot.

## 8 Dec 2026 — 🧊📜 Activities phase 2: Where's Mewo? in 3D, Haunted House papercraft
- **🐱🧊 Where's Mewo? 3D room** (`src/arcade/games/mewo3d.tsx`, loaded lazily; three.js 0.170 from the same CDNs as
  Tsukuba 3D Ride, so no new dependency). A soft clay room (plank floor, rug, window, picture) with the round's six pieces
  built from rounded clay shapes (bed, desk, box, sofa, piano, bag, potted tree, toy car, big cup). Mewo is a cream clay cat
  with ginger patches. The hider's tap shows Mewo at that spot; "Hidden!" hides her. Each question glides the camera to the
  piece: wrong → the piece wobbles and a ring puffs where the class asked; right → Mewo pops up with a spin. "Under" a solid
  thing (box, bag, cup, car, sofa, bed) puts her half out from the front edge so she is always visible when found. Drag to
  pan a little. 3D is the default when WebGL works (remembered per device, `mewo.view`); 📋 Classic view keeps the old
  chips-only screen, and the chips stay the controls in both. Reduced-motion: no idle sway or bounce.
- **🏚️📜 Haunted House papercraft diorama** (`PaperScene` in `topacts.tsx`, CSS `.pp-*` in `activities.css`): each of the
  12 scenes is a framed paper diorama: a sky gradient per room, three layers of white-edged paper cut-outs that move with the
  pointer (parallax), a paper ground strip, a swaying main cut-out (ghost scenes shake and get a floating 👻), the scene text
  on a paper card below. The choices are wooden doors; the chosen door swings open and the stage darkens before the next
  scene. **Google Flow slot:** a painting at `public/haunted/<scene>.webp` (start, hall, garden, music, kitchen, well, shed,
  zombie, curry, cat, attic, end; 16:9) appears behind the cut-outs automatically.
- Checked in Chromium (WebGL via SwiftShader): all 24 piece × preposition spots show Mewo; doors readable; tests in
  `src/arcade/games/activities/phase2.test.ts`.
- **🔐🧊 Escape Room in 3D** (`src/arcade/games/escape3d.tsx`, lazy; shared clay helpers moved to `src/arcade/games/clay3d.ts`):
  a small clay room with a locked wooden door (golden padlock), a cork board where every clue is a numbered paper note, a table
  with books and a warm lamp. Tap a note (in 3D or its button) to peek: the camera leans in, the note lifts and the clue shows on
  a paper card (holder only, as before); seen notes get a green tick. Wrong unlock: the padlock shakes. Right: the padlock drops,
  the door swings open on a bright room. 3D by default when WebGL works (`escape.view`), 📋 Classic view kept.
- **Google Flow paintings for Haunted House (done 8 Dec):** all 12 rooms now have a cut-paper painting in
  `public/haunted/<scene>.webp` (1280×720, 57–109 KB each, ~970 KB total): start (house under a full moon), hall (candlelit
  staircase, music notes), garden (owl, well, shed), music (attic piano with floating sheets), kitchen (bubbling pot, black-cat
  table), well (looking down into moonlit water), shed (tools, map on the wall), zombie (shed glowing green, pumpkins), curry
  (dreamy swirling sky), cat (secret door behind the fridge), attic (chests, round moon window), end (open treasure chest).
  Made in Flow project "Dec 08 - 17:20" (renjithadhvaith@gmail.com). Captured as four 2× quadrant zoom screenshots per image in
  the desktop browser pane and stitched with PIL. PaperScene shows the painting and hides its emoji back layer once it loads;
  if a file is missing it falls back to the papercraft layers. To replace one: export from Flow at 16:9, save as WebP 1280×720
  with the same scene name.
### Activities phase 3: clay art (8 Dec 2026)
- **🎨🧊 Dream Friend in clay** (`src/arcade/games/dreamfriend3d.tsx`, lazy three.js, same loader as Mewo 3D): on Reveal the friend is
  sculpted from the card: body (monster / robot / cat / alien / penguin / dragon), the exact number of eyes (1–5, two rows for 4–5) and
  legs (in a row across the front so they can be counted on a TV), hair colour (with a fringe so it shows under any hat), hat
  (big hat / crown / cap / flower) and the thing it holds (guitar / ice cream / book / soccer ball / pizza). Parts pop on in order
  (body → eyes → hair → legs → hat → hand) so the class checks drawings part by part; drag to turn; "can" adds a move (dance, fly, swim,
  sing, cook). Clay by default when WebGL works (`friend.view`); "📋 Emoji picture" keeps the old card.
- **Google Flow clay photos** (`public/clayart/`, ~0.6 MB; list and fallbacks in `src/arcade/games/clayart.tsx`). Made in Flow
  project "Dec 08 - 18:45" on the renbol2025 Pro account (Nano Banana 2.1, 0 credits), captured with the browser pane's zoom
  screenshots (square: one 800×800 shot; wide: four 2× quadrants). Every picture falls back to its emoji if the file is missing.
  - **👾 Name the Monster:** 12 clay monster cards (cyclops, dino, frog, ghost, hedgehog, octopus, potato, robot, sheep, snail,
    star, yeti), 8 per game; the card pops in; the name list shows small clay thumbnails.
  - **🔍 Zoom Detective:** 16 clay objects at 800 px (apple, banana, strawberry, watermelon, pineapple, rice ball, cat, dog, panda,
    elephant, octopus, penguin, umbrella, bicycle, guitar, soccer ball), so zooming in stays sharp. ES grades (3–6) start with the
    clay pictures (the unit's own words that have one, or the whole set); JHS starts with the unit's words. A button swaps.
  - **🔍 Spot the Difference:** the 3×3 room is now a clay cubby shelf in a clay bedroom; each cubby shows the word's picture
    n times (Learning Hub picture family) with its label.
  - **🍔 Order Up!:** the waiter builds the order on a clay plate on the clay diner counter (with the clay chef); Check shows
    the order and the served plate as two clay plates.
- Tests: `src/arcade/games/activities/phase3.test.ts` (eye/leg counts, every clay file exists, plate positions, lazy load).


### Activities phase 4: picture guides and sample rounds (8 Dec 2026)
Five activities that ES classes found hard to start now explain themselves with clay pictures.
- **🧸 あそびかた (How to play)** — `src/arcade/games/howto.tsx` (`GUIDES`, `HowTo`, `SampleRound`, `IMG`). Three numbered clay
  picture steps in easy Japanese (hiragana-first) with a short English line under each. Opens by itself the first time on a device
  for grades 3–6 (`localStorage howto.<id>`); a button opens and closes it any time.
- **▶ おためし (Sample round)** — a 6-frame clay comic of one real round: speech bubble (who says it, the English, the Japanese),
  each line spoken (Kokoro pack, else the browser voice), auto-advances after the line ends, dots, ⏭ Next, Watch again /
  Let's play. Good for the TV before the class plays.
- **😢 Say It Like:** 8 clay feeling faces of one kid (angry, surprised, sad, sleepy, excited, scared, very happy, bored) on the
  cards and on the actor's secret peek; on Reveal the other cards dim.
- **🎁 Mystery Reveal:** the hidden card is a clay gift that shakes on Spin and bursts open on Reveal; weather units show 5 clay
  weather scenes (sunny, rainy, cloudy, snowy, windy) on the reveal and in the options.
- **⚡ Flash Count:** pictures flash on a clay picnic blanket (with a light veil so they stay easy to count).
- **🎰 Gacha Talk:** clay gachapon machine; the capsule shows a clay common / rare / legendary capsule.
- **🕵️ Spyfall:** clay detective spy card; 16 clay place dioramas (school cafeteria … music room) on the peek card and the
  "Possible places" grid. Unit mode keeps the unit's own pictures.
- Pictures: `public/clayart/{guide,feel,weather,reveal,gacha,spy}/` + `picnic.webp` (~1.1 MB, 640 px webp), Google Flow project
  "Dec 08 - 18:45" (renbol2025 Pro, Nano Banana 2.1, 0 credits). Every picture falls back to its emoji.
- Checked in a Playwright harness (all 5 render, guides open, sample round plays, peek / pull / spin / reveal / flash work, no
  page errors). Tests: `src/arcade/games/phase4.test.ts` (5 guides × 3 steps, every picture exists, all 16 Spyfall places,
  HowTo wired into all 5).
- Next batch suggestion: Secret Number, Find Your Twin, Class Spectrum.

### Activities phase 5: picture guides and clay art for Secret Number, Find Your Twin, Class Spectrum (8 Dec 2026)
Three more ES/JHS speaking activities now have a 3-step clay picture guide (`🧸 あそびかた`), a 6-frame clay sample round (`▶ おためし`), and clay art inside the activity itself.
- **🔢 Secret Number** (`src/arcade/games/langacts.tsx`): clay kid hiding a secret card (`secretnum/secret.webp`) during choosing, `higher.webp` / `lower.webp` beside the number pad after each guess, and `bingo.webp` confetti celebration when found.
- **👯 Find Your Twin** (`src/arcade/games/funacts.tsx`): clay secret-code card (`twin/code.webp`), high-fiving twins (`twin/twins.webp`) on the mingle screen, and 12 clay A/B choice cards for the built-in `WYR[1]` set (summer, winter, cats, dogs, rice, bread, dragon, robot, morning, night, moon, sea-floor); ES units continue using pairs of unit pictures, and any other choice falls back cleanly to its emoji via `ClayImg`.
- **🌈 Class Spectrum** (`src/arcade/games/langacts.tsx`): clay rainbow line (`spectrum/line.webp`) in the guide and sample round, plus matching clay end pictures (`love`/`no`, `never`/`always`, `yes`/`no`, `yes`/`sorry`, `can`/`cant`) flanking the two ends of the on-screen spectrum bars.
- Pictures: `public/clayart/{secretnum,spectrum,twin}/` (27 files, 640×640 WebP quality 80, ~425 KB total; Google Flow project "Dec 08 - 18:45" on renbol2025 Pro + Nano Banana 2.1).
- Tests: `src/arcade/games/phase5.test.ts` (3 guides × 3 steps, 6-frame sample rounds, every picture exists, `HowTo` wired into all 3). All 138 test files (1,177 tests) and production build pass; `tsc --noEmit` clean on all changed files.

### Activities phase 6: picture guides, clay art, grade-band wording, and sample-round voices (8 Dec 2026)
Six more speaking activities now have clay picture guides (`🧸 あそびかた`), 6-frame sample rounds (`▶ おためし`), and inline clay art, plus grade-band wording across elementary and junior high.
- **🏆 Class Feud** (`src/arcade/games/altacts.tsx`): clay game-show stage (`feud/stage.webp`), buzzer (`feud/buzzer.webp`), and red clay X strikes (`feud/strike.webp`) for each wrong guess.
- **🎳 Secret Strike** (`src/arcade/games/altacts.tsx`): clay sealed envelope (`strike/envelope.webp`) and bowling-pins strike (`strike/pins.webp`) on hits; grade-banded frames and questions across Let's Try (G3–4), NH Elementary (G5–6), 中1, 中2, and 中3.
- **✊ Janken Steal** (`src/arcade/games/altacts.tsx`): clay reporter kid (`janken/report.webp`) on the report step and clay rock/scissors/paper hands (`janken/{rock,scissors,paper}.webp`) on the janken step.
- **🏝️ Desert Island** (`src/arcade/games/funacts.tsx`): clay island (`island/island.webp`), all 15 built-in `ISLAND` items (`island/item-*.webp`), and all 10 `TWISTS` (`island/twist-*.webp`); unit words keep using `VocabularyEmoji`.
- **📊 Survey Reporter** (`Survey` in `src/arcade/games/sentences.tsx` and `SurveyReport` / `survey2` in `src/arcade/games/activities.tsx`): both share the same clay picture guide (`survey` / `survey2`) and show clay clipboard (`survey/clipboard.webp`) and bar chart (`survey/chart.webp`) art.
- **One level per grade:** `SecretStrike`, `GachaTalk` (all common, rare, and legendary missions), and `PsychTest` now adapt wording across all 5 bands (G3–4 Let's Try, G5–6 NH Elementary, 中1 present/can, 中2 past/When, 中3 If I were… would), keeping JHS wording intact.
- **Sample-round voices:** `scripts/voice-howto.ts` exports every sample-round line in `GUIDES` (pack `howto`) to `scripts/colab/voice-batches/howto-dec2026.tsv` (69 new lines of 78 total, 9 already in `public/voice/index.json`).
- Pictures: `public/clayart/{feud,strike,janken,survey,island}/` (37 files, 640×640 WebP quality 80, ~579 KB total; Google Flow project "Dec 08 - 18:45" on renbol2025 Pro, Nano Banana 2.1).
- Tests: `src/arcade/games/phase6.test.ts` (6 ids, shared survey guide, 3 steps + 6 frames, all 37 clay files exist, `HowTo` wired into all 6). Full test suite, production build, and `tsc --noEmit` on changed files pass.
- **Voices made (8 Dec 2026, evening):** all 69 lines of `howto-dec2026.tsv` made with `scripts/voice-onnx/checked.py` (same Kokoro
  `af_heart` voice as the Colab notebook, Whisper listens to every take) → packs `public/voice/howto-4685047d.mp3` +
  `howto-2b7677cc.mp3`, merged into `public/voice/index.json` (12,335 lines), `voice-trims.py` re-run. Every sample-round line of
  all 16 guides now has a natural voice clip (checked by a test that looks up each line's `vkey`). No word timing (not needed in
  the sample rounds).

## 8 Dec 2026 (late night): legs, cuter clay, and a painted Moonlight Encore
Google Flow project "Dec 08 - 23:03" on renbol2025 Pro (Nano Banana 2.1, 0 credits).
- **Legs for the clay kid:** Class Spectrum `public/clayart/spectrum/{always,cant,love,no,sorry,yes}.webp` and Secret Number
  `secretnum/{higher,lower}.webp` were half-body figures sitting on the floor. Remade full body (hat to red shoes), same kid
  (round peach face, yellow school hat, blue sweater, black shorts), same background colours, 640×640.
- **Night at the Clay Museum:** the drawn props and raccoon are now Flow clay photos cut out of a green screen
  (`public/claymuseum/art/props/`): a colourful painted vase, wooden bench, honey box, potted plant, smiling bust statue, burlap
  sacks, and a cuter baby raccoon in three poses (run with the sack, giggle, caught/surprised). `drawPhoto()` draws them;
  the old drawn clay versions stay as a fallback if a picture fails to load.
- **Clay Kitchen: Order Up!:** every customer now has clay legs, shoes (kid: socks + red shoes, grandma: skirt) and arms; they
  walk in with a walk cycle, wave while ordering and cheer when served. They stand on a new checker floor behind the counter
  (`FEET_Y = 432`, drawn at `CUST_S = 0.76`).
- **🎸 Moonlight Encore world rebuilt from paintings:** new layers in `public/moonlight/assets/backgrounds/`: moonlit sky with a
  giant turquoise moon and milky way, cosmic aurora sky, Melody Castle finale, hazy far islands, mid islands (torii, shrine
  lantern, waterfalls), mossy stone cliff path (grass line at row 178 of 506) and a wisteria + cherry blossom canopy with paper
  lanterns. Added drifting mist (`fog.webp`), moonbeams (`ray.webp`) and twinkling stars, a soft vignette; the halo follows the
  painted moon. Layer sizes are read from each texture (`texSize()`), so new paintings can be swapped in. The owl now stands on
  the path (the flat perch sprite is off) and the flat corner wisteria is hidden. Ground and canopy are mirror-tiled (≤ 4096 px).
  Test hook `window.game.peekWorld(x, finale)` moves the view for screenshots.
- How the pictures came in: Flow downloads worked at first (1K via an in-page fetch + link, 2K via Download → 2K Upscaled),
  then the browser pane stopped saving downloads, so the last three were captured as 800-px PNG zoom screenshots at native size
  and stitched (`ml_sky`, `ml_mid`, `ml_ground`). Green-screen cut-outs: `scripts/chroma-key.py` (screen colour unmixed from
  soft edges, then despill).

## 9 Dec 2026 (morning): face vase, cinematic Moonlight cast, storybook Firefly, painted Monkey Escape
Google Flow project "Dec 09 - 06:22" on renbol2025 Pro (Nano Banana 2.1, 0 credits). Pictures were brought in as native-size
zoom screenshots of the Flow image URL (`…=s0` gives the original size; downloads from the browser pane need the user's
"allow downloads" prompt).
- **Night at the Clay Museum:** the vase is now a clay face vase with little arms (sleepy eyes, lavender lips), modelled on the
  photo Renjith sent (`claymuseum/art/props/vase.webp`, drawn 172 wide); the "in the vase" sack sits 20 px higher so it peeks out.
- **🎸 Moonlight Encore cast:** Rin and all creatures repainted in a cinematic, realistic fantasy-film style: Rin playing
  (`rin_hero_idle.webp`) and a new 6-frame painted run cycle (`rin_hero_run_6x1.webp`, 512×512 cells, 11 fps; the old 8×4 sheet
  was removed), moon owl idle + singing, crystal-antler stag, nine-tailed fox, star-spotted sky whale, coiled sky dragon,
  red-crowned crane, opal fantail koi, moon moth. `world.ts` opaqueHeight values match the new pictures.
- **🌾 Firefly Rice Fields:** hand-painted storybook night (swirly clouds, big moon, mirror paddies, lantern shrine) as one backdrop
  (`paddy_painted.webp`, depth 5.35 over the drawn sky/water/dikes; live fireflies, frogs, rice, jar stay above it), new painted
  rice foreground, a straw-hat yukata child (4 poses in `child_keeper_sheet_4x1.webp`) and a smiling frog on a lily pad.
- **🐒 Monkey Escape:** each level is a painted panorama (`public/monkeyescape/bg-1..3.webp`: morning jungle, sunlit bamboo gorge,
  sunset Mt. Tsukuba ridge; picture + mirror = seamless strip, own scroll counter so it never jumps), a painted jungle trail
  (`trail.webp`), a 3D-film-style monkey with run / leap / swing / cheer pictures switched by the game state, and Kong-Dōji
  painted running (`boss-run.webp`). The dashed yellow ring around the monkey was the **Banana Shield**; it is now a soft golden
  glow with a 🍌 badge (×n when more than one).

## 9 Dec 2026 (07:00): TX Rush reversed + landmarks, easier Sentence Machine, museum vase sack + no repeated prepositions
- **🚆 Tsukuba Express Rush now runs Akihabara → Moriya → Kenkyu-gakuen → Tsukuba** (`public/txrush/index.html`). The
  electric-town skyline is behind you at the start (`cityAt(d)`), the river bridge comes after the city, and Mt. Tsukuba rises
  ahead and grows as you near Tsukuba at sunset (the real view from the train). Last stop line "Tsukuba. This is the last stop."
  made with `scripts/voice-onnx/checked.py` (pack `txrush2-40586b7c.mp3`, Whisper heard "Suquba, this is the last stop", 0.94).
- **Things to spot on the way** (`LANDMARKS`, Google Flow paintings in `public/txrush/art/`): giant robot statue and capsule-toy
  machines in Akihabara, a rainbow hot air balloon and a flock of egrets in the sky, sunflowers, a scarecrow, a village shrine,
  the JAXA rocket and the Gama toad near Tsukuba. Each one pops a "Look! …" chip at the top right (no voice, so it never talks
  over a child reading into the mic). Test hook `__tx.peek(d)` jumps along the line for screenshots.
- **🧩 Sentence Machine Workshop:** parts are much easier to put back. The catch area around each socket is ~2× bigger and
  forgiving up/down (`SNAP_R = 175`, vertical distance counts 55%), the socket glows gold while you hover over the right spot,
  and a part dropped in the wrong place or in mid-air **glides back to where it was picked up** (`state: 'home'`) instead of
  bouncing and falling to the floor.
- **🖼️ Clay Museum:** the sack "in the vase" is now a small sack sitting inside the vase with only its tied top peeking out
  (`sc: 0.62`, tap area `hy/hr` on the vase). The hidden place never uses the same preposition twice in a row (no "under,
  under"), and usually not the one before that either (`prevPreps`). Checked over 120 rounds: 0 repeats.

## 9 Dec 2026 (08:30): museum hiding places made clear + Activities phase 7 picture guides
- **🖼️ Night at the Clay Museum hiding places:**
  - The face vase is now **clear glass** (Google Flow, `art/props/vase-glass.webp`, keyed with soft see-through alpha; the
    lavender lips stay solid). A sack "in the vase" sits inside and is seen through the glass.
  - The **bench has tall legs** (the photo's legs, rows 130→221, are drawn 2.2× taller in `drawProp`), so a sack sits clearly
    ON the seat and a smaller one sits clearly UNDER it between the legs.
  - Sacks have a size per place (`sc`): smaller under the bench, between the bench and the box, and in the vase. The bench
    moved left (x 430) and the box right (x 715) so "between" has a real gap.
- **🧸 Activities phase 7:** clay picture guides (あそびかた, 3 steps) + spoken sample rounds (おためし) for **Where’s Mewo?,
  Zoom Detective, Name the Monster, Order Up!, Dream Friend Dictation and Speed Talk** (`howto.tsx`, wired after each `Plan`).
  24 new sample-round lines made with `checked.py` (pack `howto-2fc21b9b.mp3`; all 113 guide lines now have Kokoro clips).
  Test: `phase7.test.ts`. 20 of 32 activities now have picture guides; still without: spotdiff, builder, escape, hotline,
  psych, haunted, magicstick, recrev, alibi, fortunately, fsw, opinion, hotseat.

## 9 Dec 2026: Activities phase 8 (Antigravity)
- **🧸 Picture guides + sample rounds for the remaining 13 activities:** added 3-step clay picture guides (`あそびかた`) and
  5–6 frame sample rounds (`おためし`) in `src/arcade/games/howto.tsx` (using only existing clay / haunted artwork) and wired
  `<HowTo>` into **Spot the Difference (`spotdiff`), Secret Sentence (`builder`), Escape Room (`escape`), Advice Hotline (`hotline`),
  Psychology Test (`psych`), Haunted House (`haunted`), Magic Stick (`magicstick`), Record → Replay → Revise (`recrev`), Alibi (`alibi`),
  Fortunately / Unfortunately (`fortunately`), Find Someone Who (`fsw`), Opinion Line (`opinion`), and Hot Seat (`hotseat`)**.
  All 32 activities (33 ids, with `survey`/`survey2` sharing one guide) now have `🧸 あそびかた` and `▶ おためし`.
- **Voices TSV:** exported new sample-round lines via `bun scripts/voice-howto.ts scripts/colab/voice-batches/howto-phase8.tsv`
  (audio clips left for `scripts/voice-onnx/checked.py`).
- **Tests:** `src/arcade/games/phase8.test.ts` passes; `tsc --noEmit` clean on all touched files.
- 9 Dec 2026 (Claude check of phase 8): tests pass; four sample rounds made clearer (Secret Sentence: "Everyone, close your
  eyes! B, build…"; Escape Room names the three fruits so the clue logic works; Alibi starts with "Detective A, ask the
  suspects."; Find Someone Who adds B's answer "It was beautiful!"). 69 voice lines made with `checked.py` (Whisper-checked,
  2 packs `howto-*.mp3`); all 185 sample-round lines in all 33 guides now have Kokoro clips.

## 9 Dec 2026 (afternoon): Activities phase 9 — Flow pictures + teacher notes + useful English
Google Flow project "Dec 09 - 12:44" (renbol2025; Nano Banana 3 for the first 21 pictures until its usage limit, then Nano Banana 2.1).
- **36 new clay pictures** in `public/clayart/howto/<id>-<n>.webp` (640×640 WebP q80, 1.1 MB): each of the 12 phase-8 guides
  (spotdiff, builder, escape, hotline, psych, magicstick, recrev, alibi, fortunately, fsw, opinion, hotseat) now has its own
  three step pictures instead of the shared `guide/` ones, and the sample rounds use them too; Haunted House got a class-vote
  picture (`haunted-vote.webp`). Spot the Difference step 3 keeps `room.webp`. Captured as native-size zoom screenshots of the
  `=s0` image URL (overlay sized to the pane width); the made-up sign letters on the festival stalls are blurred.
- **📘 先生メモ (Teacher notes)** and **💬 つかう えいご (Useful English)** buttons under every picture guide (all 32 activities,
  `src/arcade/games/howto-extra.ts`): time and grouping, prep, the teacher's flow (English + Japanese for the JTE), support for
  stuck students and the usual mistake, and a level-up idea; the useful-English buttons speak each line.
- Voices: `bun scripts/voice-howto.ts` now also lists the useful-English lines; 72 new Kokoro lines made with `checked.py`
  (packs `howto-9d4926a4.mp3`, `howto-7ecc4d75.mp3`; low Whisper scores were only names: Janken, Inky, Mewo, Tsukuba).
- Test: `src/arcade/games/phase9.test.ts` (own pictures for the 12 guides, every picture exists, notes complete and bilingual).

## 9 Dec 2026 (afternoon, 2): Haunted House fix, ⛶ for activities, friend pass, Clay Shape Workshop
- **Haunted House:** the painting now covers the whole frame (Tailwind's `img{max-width:100%}` stopped the 108 % parallax
  image short, leaving a dark strip on the right; `.pp-art` now has `max-width:none`). The paper cut-outs (house emoji,
  grave, leaves, sprigs) were only the stand-in for a missing painting; they no longer sit on top of a painting (the 👻 for
  ghost rooms stays). `.pp-stage` gets `isolation:isolate` so its layers can never paint over the game bar.
- **⛶ Full screen** button next to every activity's 🧸 guide (`FullBtn` in howto.tsx, same switch as the game bar's ⛶);
  in full screen the picture stages may use 72 vh.
- **Advice Hotline** step 1 picture remade in Flow with the whole red rotary phone on a table (the cord now goes somewhere).
- **🎟️ Friend pass** (`src/arcade/lib/pass.tsx`, SQL `drizzle/migrations/0011_friend_pass.sql`): Teacher panel → 🎟️ Friend
  pass → name + 1 week / 1 month / 3 months / 1 year → link `#/pass/<id>` + QR. The friend's device opens every grade, unit,
  activity and the Learning Universe until the end date; 🔑 Teacher and 📈 Statistics are hidden there (and their pages show a
  friendly note). ⛔ Close now ends it: the app re-checks at start and every hour. **The SQL still has to be run once** (the
  panel shows the one-line Lovable prompt until it is).
- **🔺 Clay Shape Workshop** (new activity, Grade 3–4, Let's Try 1 Unit 7): `public/shapeshop/index.html` in the Sentence
  Machine's clay workshop (same painting, clay code, music box and voice player). The class asks “A red triangle, please.”,
  taps colour then shape, and the clay press squishes it out; it flies into one of 7 pictures (house, rocket, cat, robot,
  ice cream, boat, Mt. Tsukuba). Wrong shapes plop on the bench and go back. Each picture comes alive, then “How many
  triangles?” (1–6). Free make: drag, turn, resize, throw away, then 🎁 “This is for you!” → Tsunagi “Thank you!”.
  ⚙️: “The press asks” (listening mode), 3/5/7 pictures, voice, music. In the Hub: `shapeact.tsx` (iframe + ⛶ Full screen),
  guide pictures `clayart/howto/shapes-1..3.webp` (Flow), notes + useful English, ⭐ pick for units with shape words.
  Voices: 141 Kokoro lines (`scripts/voice-shapeshop.ts`, packs `shapes-*.mp3`).
- Image check: every picture the app references exists; the only “missing” ones are optional art slots with drawn
  fallbacks (arena background, Planet 360 panorama, Clay Kitchen painted backdrop).
- Tests: `phase9.test.ts` (+ shapes registered for Grade 3–4, pass expiry). All 89 game/lib test files pass.

## 9 Dec 2026 (evening): Grade 5 Clay Diner + Grade 6 Memory Album, real photos + clay characters; friend pass live; jug
- **Shape Workshop:** empty outlines are now drawn on top of the clay already placed (the robot's eyes, mouth and heart
  were hidden under its head), with a light halo so the dashes read on any colour.
- **🍜 The Clay Diner** (`public/claydiner`, G5, NH Elementary 5 Unit 6 At a restaurant): a real ramen-shop photo (Flow,
  16:9) with a clay tanuki chef behind the counter and clay customers (rabbit Momo, fox Kota, Grandma Pan) walking in.
  The order shows in a bubble → the class says “I’d like … and …, please.” → tap the dishes (they fly to the counter) →
  “How much is it?” choose the total → coins, “It’s delicious!”. ⚙️ listening mode (the customer speaks, no bubble),
  🧾 My order (1,000-yen lunch). Own music: a café bossa (marimba, bass, brushes). Clay food: 11 dishes from one Flow
  green-screen sheet (salad dropped: it keyed out with the green).
- **📒 My Best Memory Album** (`public/memalbum`, G6, NH Elementary 6 Unit 7): six real photos (classroom with cherry
  blossoms, Kiyomizu-dera in autumn, sports day, lake camp, school gym stage, aquarium tunnel) and a clay boy, Sota
  (wave / jump / point). Three questions per page; clay stickers (15, one Flow sheet) fly onto a scrapbook page that
  writes itself into a speech; after 2/3/5 pages the album shows every page and 🎤 reads the whole speech with
  highlighting. ⚙️ listening mode (Sota talks). Own music: a gentle 6/8 graduation piano.
- Flow captures: the browser pane is at zoom 1.4 × DPR 2 = **2.8 screen pixels per CSS pixel**; draw the `=s0` image in
  an overlay at 800/2.8 CSS px per tile and take 800-px zoom screenshots (measured with a gradient probe). Earlier
  captures that assumed 2.5 lost edges.
- Hub: `shapeact.tsx` (ClayFrame iframe + ⛶), meta/actfit/help/GUIDES/EXTRA for `claydiner` and `memalbum`; guide pictures
  are crops of the games (`clayart/howto/claydiner-*.webp`, `memalbum-*.webp`). Voices: 150 Kokoro lines
  (`scripts/voice-claywork56.ts`, packs `clay56-*.mp3`; all orders, every price, every album line).
- **🎟️ Friend pass:** `drizzle/migrations/0011_friend_pass.sql` applied to Supabase project evtzpttsqccfazdgwyhu
  (the app's database), so the Teacher panel can make passes now. The long SQL prompt no longer runs off the card.
- **Jug:** 🫗 is a pouring glass. The home page word card now shows our own clay jug (`public/vocab/obj-jug.svg`,
  `MCSet.img`). Not added to the vocab registry, because “jug” is not a unit word.

## 9 Dec 2026 (evening, 2): Diner manners, solid clay mouths, voices load first
- **Clay Diner paying:** no more coins flying through the air. The customer bows, says “Here you are.” and places coins
  one by one on a little wooden tray on the counter; the chef bows: “Thank you very much!”; then “Itadakimasu!”,
  “It’s delicious!”, a bow and “Thank you. Goodbye!”. All scene steps now wait for each line to finish.
- **See-through mouths:** the green-screen cutter took the dark, green-tinted inside of open mouths (and some shading) as
  background. Characters (chef, rabbit, fox, panda, Sota ×3) were re-cut: enclosed holes up to 3,000 px are filled back
  from the original photo (green removed), and half-transparent pixels inside the body are made solid.
- **Kokoro voice from the first word:** both pages now load every voice pack they need, plus all pictures, before
  ▶ starts (`vPreload`); the start card shows a loader — the chef hopping over a noodle progress bar (“Boiling the
  ramen… 🍜”) and Sota over a film strip whose six photos develop one by one (“Developing the photos… 🎞️”). 20 s safety
  timeout. `speak()` now returns a promise that ends when the clip ends; the album says each line separately (before, the
  joined page text was not a recorded line, so the tablet voice read it) and 🎤 Play my speech waits for each line (before,
  lines were cut by the next one). With the voice off, the same pacing is kept. `__cd.missing()` / `__ma.missing()` list
  lines without a clip: both are empty.
- New clip: “Thank you. Goodbye!” (pack clay56b).

## 9 Dec 2026 (evening) — Japanese words in a Japanese voice; Shape Workshop + Sentence Machine load their voices first
- `scripts/voice-onnx/japanese.py` makes the few Japanese words the app says (itadakimasu, gochisosama(deshita), ittekimasu, oyasumi(nasai), tadaima) with Kokoro's Japanese voice **jf_alpha** from kana (misaki JAG2P; needs pyopenjtalk-plus). Pack `japanese-9edd732d.mp3`; its keys replace the American clips, so the Clay Diner's "Itadakimasu!" and the quiz answers sound Japanese.
- `public/shapeshop` and `public/sentmachine` got the Diner/Album voice player: `vPreload` + `allLines()` load every pack before ▶ appears (20 s safety), `hubSay` waits up to 12 s and returns a promise. Loaders: six clay shapes that pop up one by one over a striped clay bar (Shape Workshop); two turning gears and a 🚂 riding a wooden track (Sentence Machine). `__ss.missing()` / `__sm.missing()` return [].

## 9 Dec 2026 (night): Grade 6 Clay Ocean Chain + Grade 4 Clay Clock Tower Day
- **🐢 Clay Ocean Chain** (`public/oceanchain`, G6, NH Elementary 6 Unit 6 *Save the animals.*): three real underwater photographs (coral reef, open ocean, polar sea) with 13 claymation sea creatures (2 poses each), a clay diver kid (4 poses), and a crumpled clay plastic bag (all keyed on magenta `#FF00FF`, hole-filled, despilled, verified in `docs/concept-art/oceanchain/sprites-contact-sheet.png`). Students drag a stretchy glowing bubble-string (or tap) to link real marine food-chain pairs from a strict 18-pair real-life fact table, build a living food-chain pyramid with a depth gauge, catch the drifting plastic bag to save the sea turtle, pick from the 4Rs (brightening the sea and bringing in happy fish), play back the full chain with `sayAll`, and download a 1280×720 "Save the sea" PNG poster. Own music: dreamy 6/8 underwater lullaby (marimba, glassy bell, water-pad, bubbles, ducking to 40% under voice). Fun turtle wave loader + `vPreload` + `window.__oc`.
- **🕰️ Clay Clock Tower Day** (`public/clocktower`, G4, Let's Try 2 Unit 4 *What time is it?*): handmade clay clock tower with swinging pendulum, cuckoo door, Tokei the clay cat (3 poses), Hana (6 poses), sky clay sun/moon/cloud, and 8 daily-life clay props (all keyed on green `#00FF00`, verified in `docs/concept-art/clocktower/sprites-contact-sheet.png`) across 8 real Japanese daily-life photographs (kitchen, school gate, classroom, lunch, park, living room, bath, bedroom). Dragging the minute hand turns the hour hand proportionally with o'clock / :30 snapping, big −1h / +1h / ✔ clay buttons, and a smooth day-to-night sky turn (sunrise → day → golden evening → starry night with rising clay moon). Includes 🧑 My Day mode and a clay timeline ribbon played with `sayAll`. Own music: bouncy music-box + pizzicato loop whose tempo and celesta timbre follow the time of day (ducking to 40% under voice). Fun Tokei clock-face loader + `vPreload` + `window.__ct`.
- **Hub wiring & tests:** `shapeact.tsx` (`OceanChain`, `ClockTower`, `SHAPE_ACTS`), `meta.ts`, `actfit.ts` (G6–7 & G4–5 + grammar regexes), `help.tsx`, `gamemusic.tsx` (`OWN_MUSIC`), `howto.tsx` (`GUIDES` + `public/clayart/howto/oceanchain-1..3.webp`, `clocktower-1..3.webp`), `howto-extra.ts` (`EXTRA`), and `src/arcade/games/phase10.test.ts`.
- **Voice TSV:** `scripts/voice-oceanclock.ts` → `scripts/colab/voice-batches/oceanclock.tsv` (246 lines: 229 new lines ready for Colab/Kokoro `af_heart`; 17 already in `public/voice/index.json`).
- **Playwright review loop:** 2+ rounds at 1280×720 and 1024×768; fixed `source-atop` sprite tint boxes, pendulum/digital-pill overlap, 1024×768 Clock Tower full-bleed sky backdrop, net hoop path clipping, and night pill contrast. Final screenshots saved in `docs/concept-art/oceanchain/` and `docs/concept-art/clocktower/`.

## 9 Dec 2026 (late): Ocean Chain + Clock Tower check, voices made
- **Voices:** all 229 lines in `scripts/colab/voice-batches/oceanclock.tsv` made locally with `scripts/voice-onnx/checked.py` (Kokoro af_heart, Whisper-checked, 0 failed) → packs `oceanclock-{0db38016,858b387c,81bde2fb,690a8708}.mp3`, merged into `public/voice/index.json`, then `voice-trims.py`. `__oc.missing()` and `__ct.missing()` return [] (Diner, Album, Shape Workshop and Sentence Machine still [] too).
- **Clock Tower fixes after a play-through:**
  - The "12" was hidden: the minute hand's golden knob sat exactly on the numbers at every o'clock. The minute hand now stops inside the number ring (0.62 R) with its knob at 0.56 R; it is still longer than the hour hand (0.52 R). Dragging still works anywhere on the face.
  - Bedtime: `hana-sleep` is a lying-down figure but was drawn standing in mid-air. It is now laid on the futon (rotated −90°) with her head on the pillow, the pillow drawn first.
- Checked with screenshots: start sheets, a food-chain link, the plastic-bag twist, the 4Rs, the 7 o'clock breakfast scene, the 9 p.m. night sky, and 1024×768. No page errors. Arcade tests: 1216 pass.

## 9 Dec 2026 (night): Ocean Chain and Clock Tower fixes from Renjith's play-test
- **🐢 Ocean Chain panel:** links in the same tier were drawn on top of each other, so the first link ("Krill eat plankton.") disappeared behind the next. The panel now has **one row per link**, read like the sentence — `[eater] eat [food]` — built from the bottom (plankton eaters) up; the recap and the poster use the same order. The "happy" shark looked like a dolphin, so the shark keeps its idle look (gills, pointed snout). "Sharks eat seals." is true and stays.
- **♻️ 4Rs:** the class now taps **all four** (Refuse, Reduce, Reuse, Recycle). Each says its line, turns into ✅, makes the sea a little brighter and brings two more fish; after the fourth: "We can start from the 4Rs." "Thank you! The ocean is clean!". The poster says "We can refuse, reduce, reuse and recycle!".
- **🕰️ Clock Tower, reworked:**
  - *The game made no sense:* the next scene appeared before the time was set, so setting the clock changed nothing. Now the day starts at 6:00 in the kitchen; a **"Next ▶ つぎは…" card** shows a photo of the next place and the time to set (👂 ? in listening mode); the class says "It's seven o'clock." and turns the hands; only the right time moves Hana into the new scene. Wrong: "Hmm, it's six o'clock. Try again!" (no capital It's).
  - *Floating / huge Hana:* she was 370 px tall and stood or sat inside the photo's furniture (sitting on the lunch desk, a desk on a desk). She now stands on a **clay stage in front of the photo** (`STAGE_Y`), one size per pose (`POSE_H`, 258–300 px); bedtime lies on the stage with the pillow under her head.
  - *Giant props:* breakfast tray, lunch tray, pencil and randoseru are not drawn again (they are already in the photo or on Hana); only the dorayaki, duck and ball, at about a third of Hana's height.
  - *Sun in the kitchen ceiling:* the sky band, sun, cloud and stars are drawn only over outdoor photos (school gate, park); indoors the photo just gets the time-of-day colour. A small sun and moon move in the sky beside the clock tower in every scene. 12:00 says "Noon"; the time pill widens to fit.
- Checked by playing a whole Ocean round (5 links, plastic bag, 4Rs, recap, poster) and a whole Clock Tower day (6 stops, ribbon). No page errors; arcade tests 1217 pass.

## 9 Dec 2026 (late night): Clock Tower, how it plays (second rework)
Renjith: "It asks What time is it?, the sentence and the clock both show 6, ✔ says try again; set 7 and it passes. What is this game?" The question asked about the clock, but the game wanted the *next* time. Now:
- **🗣️ Read the clock (default):** Tokei turns the clock to the new time (ticks, cuckoo), asks "What time is it?", and three answer cards appear ("It's six / seven / eight o'clock."). The class says it together, a helper taps; right → Hana goes to the new place ("It's seven o'clock. It's breakfast time!"), wrong → the card shakes and greys, "Hmm, try again!" with a hint to look at the short hand. No ±1h/✔ buttons in this mode.
- **👂 Listen to Hana and turn the clock** (⚙️): Hana says the time, the class turns the hands and taps ✔.
- **🧑 My Day:** the place is shown first ("Breakfast time! Set your clock, then ✔"), pairs set their own time, then "How about you?".
- **📺 Hana in a round "wipe" window** (bottom-right, like the reaction cameras on Japanese variety shows) instead of standing in the photo: the photo stays clean and nothing is out of proportion. A ♪ bubble shows while she talks. The "Next" card and the clay stage are gone.
- How-to guide, teacher notes, plan, help and menu text updated to match; `__ct.pickRight()` / `pickWrong()` test hooks.

## 9 Dec 2026 (21:00): scenes match the time, grounded characters, cute loaders everywhere
- **🕰️ Clock Tower:** when Tokei stops the clock, the place and Hana's pose change *with* it, so "What time is it?" is asked over the right picture (8:00 → school gate, Hana running with her randoseru). Snack time is now at home in the kitchen (Hana eating), not in the park; breakfast (toast + miso) and the dorayaki are drawn on the kitchen table, sized against the teapot. 12:00 now says "Noon" (the label used the still-moving clock value).
- **🍜 Clay Diner floating animals:** the photo covers the screen but characters live in the 1280×720 area, so on taller screens (iPad, Renjith's browser) customers' feet at design y 760 showed above the stools. `custFeet()` puts their feet just under the real screen edge; Sota in the Memory Album gets the same fix. Checked at 1280×720, 1024×768 and 1190×784.
- **📋 New rule doc `docs/CLAY-ACTIVITY-CHECKLIST.md`:** grounding (four allowed ways), non-16:9 screenshots, the picture matches the question, the place fits the activity, true-size props, manners and facts, nothing hidden, loaders, and a "before you say done" list. Linked from `PICTURE-STYLE-GUIDE.md` §6 and the Antigravity prompt.
- **🍡 Cute loaders:**
  - `public/shared/cute-loader.js` is a bouncing clay mochi with the game's emoji riding a striped bar and themed lines ("Checking the tickets…", "Lighting the lanterns…"). It shows only if loading takes over 0.2 s, follows Phaser's loader, and gives up after 15 s.
  - Added to clayk, claymuseum, fireflies, foodstall, kakashi, moonlight, paperboat, snowball, surf, taikotrain, txrush, ukiyoe and windowtown.
  - React fallbacks now use `components/CuteLoader.tsx` (the same mochi): the page loader, lazy games, Mewo 3D, Dream Friend 3D, Escape 3D, the party room, Monkey Escape, Blunder Radar, the Lesson Theatre, Game Cinema, the Fun Zone card and the World Gateway.

## 9 Dec 2026 (22:30): new Flow pictures for the Clock Tower, and a clay icon for every loader
- **Google Flow, project "Dec 09 - 21:41"** (Nano Banana 2.1, 16:9). The pictures were captured from the Browser pane with full-size zoom tiles: show the image at 1/2.8 CSS px per image px, take two zooms (800 + 576 px wide), then stitch. The sources are in `docs/concept-art/clocktower/` and `docs/concept-art/loader-icons/`.
- **🕰️ Clock Tower, new pictures:**
  - `kitchen-breakfast.webp`: the table is set properly for breakfast (a tray with toast, miso soup, rice and milk).
  - `kitchen-snack.webp`: afternoon light, with dorayaki, strawberries and green tea.
  - `house-gate.webp` (8:00, "It's time to go!"): the gate and garden of a Japanese house, with Hana leaving with her randoseru, instead of the school gate.
  - `hana-bath.webp`: bath time is Hana in pyjamas with a towel wrapped round her head, holding a rubber duck (instead of yawning). `hana-towel.webp` (waving) is a spare.
  - The pasted food props on the table are gone.
- **🍡 Loader icons:** 24 clay icons in `public/shared/icons/` (keyed on magenta, holes filled; the museum's odd spotlight cone was removed by mirroring its clean half).
  - **Stand-alone pages:** `cute-loader.js` takes `data-icon="<game>"`. The game's icon bounces and a small copy rides the striped bar; the mochi shows until the icon arrives.
  - **React parts:** `<CuteLoader icon="…">` shows randoseru (page), game (lazy games and the Fun Zone card), mewo, dreamfriend, escape, party, monkey, blunder, theatre, cinema or world.

## 9 Dec 2026 (23:00): Night at the Clay Museum, a crisp Great Wave and eight new rooms
- **The Great Wave "moved and looked pixelated":** when it came alive, the painting was cut into 24 strips that moved up and down, which made jagged steps. All paintings also had a slight "breathing" zoom. Both are gone: paintings now stay crisp and still, drawn with high-quality smoothing, and the wave comes alive only through the foam and spray drawn on top.
- **Eight new rooms** (clay remakes made in Google Flow, 1366×768, sources in `docs/concept-art/claymuseum/`). Each has a stolen piece and its own "comes alive" effect:
  - **The Milkmaid** (Vermeer), the jug, with milk drops pouring.
  - **Still Life with Apples** (Cézanne), the red apple, with bouncing fruit.
  - **A Sunday on La Grande Jatte** (Seurat), the monkey, with twinkling dots.
  - **Tiger in a Tropical Storm** (Henri Rousseau), the tiger, with rain and lightning.
  - **Hunters in the Snow** (Bruegel), the hunter, with snow.
  - **Vertumnus** (Arcimboldo), his nose, with bouncing fruit.
  - **A cubist painting, like Picasso**, the fish, with floating shapes. This is an ORIGINAL picture in the cubist style.
  - **A dream painting, like Dalí**, the door, with bubbles. This is an ORIGINAL picture in the surrealist style.
- **Why Picasso and Dalí are originals:** their real paintings are still under copyright, so their rooms use original pictures in their styles, and the plaque and voice say "like Picasso" or "like Dali".
- **Six random rooms each night:** the game now has 14 paintings, and each night visits 6 of them at random (`ROOMS = 6`), so every visit is different.
- **Voices:** 24 new lines made with `checked.py` (pack `claymuseum2`) and merged. `scripts/colab/voice-batches/claymuseum.tsv` has been regenerated, and no line is missing.

## Dec 9 2026 — Monkey Escape: real running
- The monkey and Kong-Dōji now run with true run cycles (6 and 8 frames, painted in Google Flow on a green screen, keyed into `public/monkeyescape/monkey-runcycle.webp` and `boss-runcycle.webp`). Frames flip at 12 fps / 10 fps; every frame's feet sit on the same ground line (checked per frame), so nothing floats or jitters.
- The vine is hidden unless the monkey is swinging (it used to hang above the monkey all the time).

## Dec 9 2026 — 🌷 Ibaraki Flower Park (new activity, Grade 5 – JHS 3)
- `public/flowerpark/index.html`, wired like the other clay activities (shapeact `FlowerPark`, meta, actfit min 5 / max 9 + a "mistake" rule, howto GUIDES + 3 how-to pictures, howto-extra, help, OWN_MUSIC, phase10 test).
- Spot the mistake: every garden sign has exactly one mistake — a wrong word, an extra word (✂️ take it out) or a missing word (tap the gap between words). Then choose one of three seed packets. 49 sentences in six gardens, one grammar step each; three come from the class reports in Drive (I can baseball. / I can speaking English. / It is from myself.).
- Only the corrected sentence is ever read aloud (60 new Kokoro lines, pack `flowerpark-d03532d4.mp3`, all Whisper-checked).
- Six real garden photos painted in Google Flow (nemophila, tulips, roses, plum with a bridge, sunflowers, kochia + cosmos) and a dusk garden with lanterns for the finale. Inspired by "The Story of Flowers": a soil cross-section shows each flower's roots grow, then stem, leaves, bud and bloom (sunflower seeds on the golden angle; plum flowers on a bare twig because plums bloom before their leaves). First-try answers bring a bee or butterfly. At the end dusk falls, fireflies rise and every flower glows, then the class reads the review list.
- Facts checked: Hitachi Seaside Park nemophila (late April) and kochia (red in October), Kairakuen plums (February, before cherry blossoms), Ibaraki Flower Park roses in Ishioka (May and autumn).
- Tested at 1280×720, 1024×768 and 1190×784; no page errors.

## Dec 10 2026 — 🐚 Echo Reef and 🌷 Word Snake in real gardens
- **Echo Chain → Echo Reef** (`classics.tsx`, `classics.css` `.er-*`): the four word pads are now four clay sea friends (turtle, crab, dolphin, octopus — the Flow sprites from Clay Ocean Chain) on the real reef photo. Swimmers swim in mid-water with the card below; the crab and octopus stand on the sand with a contact shadow and the card above. A sung word: the friend changes to its happy pose and hops, the card glows, echo rings and bubbles spread. Shells count the chain to 8. Sound-only mode unchanged. Cute loader while the pictures download.
- **Word Snake**: each word now happens in a different real Ibaraki garden (the six Flower Park photos), shown as a frame around a clay lawn bed with little clay flowers in that garden's colours on the rim; the garden's name shows for 3 s at the start of each word. The lawn squares are unchanged, so letters stay easy to read.
- Google Flow could not be reached this time (the browser pane was offline), so both use Flow art already in the Hub. Checked at 1280×800 and 390×760.

## Dec 10 2026 — Monkey Escape: no banana over the monkey; every elementary question has a picture
- The Banana Shield is counted only in the corner badge (🍌🛡️ ×n, top right). The glow and the 🍌 that hung over the monkey are gone.
- A question with no picture now shows no picture. Before, the game showed a banana, or looked up a picture from the ANSWER word (which could give the answer away).
- All 299 elementary quiz questions that had no picture now have one (`esQuiz.ts` G3–G6, `quizExtra.ts` G3–G5). Rule: the picture shows what the question is about, never the answer — "How many legs does an insect have?" 🐜, "This person flies a plane." ✈️ (not a pilot), "This animal says moo." 🔊 (not a cow), sums 🧮. The existing picture tests (no picture that fits a wrong option, no look-alikes under a picture) pass; "You look up words in it." keeps no picture because a book picture would fit "comic book" too. "Where is pizza from?" lost its 🇮🇹 flag (it gave away Italy).
- JHS grammar questions stay without pictures (the sentence is the question).

## Dec 10 2026 — 🔍 Bigger pictures, clay Word Snake, paint pots
- **Tap a picture to see it big** (`src/arcade/lib/picZoom.ts`, started in `Arcade.tsx`): tap a question picture (Monkey Escape, Fun Zone questions, Live Quiz, Quiz Rally…) and it opens large in the middle of the screen; tap anywhere or press Esc to go back. Pictures inside answer buttons or tappable cards are left alone, so tapping an answer still answers.
- **🎛️ Knobs → 🖼️ Pictures: Normal / Big / Bigger** (saved on the device) makes every game picture 1.35× or 1.7× bigger. Monkey Escape's question picture is also bigger by default (4.4 rem, was 3.3 rem).
- **Word Snake**: the snake now has a clay head painted in Google Flow (seen from above; normal and happy-closed-eyes faces, `public/snake/`), with a matte clay-green body and lime spots to match.
- **Clay Shape Workshop**: colours are paint pots with a drip instead of round blobs (a round blob looked like the "circle" shape).

## Dec 10 2026 — smoother running, loaders without the mochi flash, no lock flash for the teacher
- **Monkey Escape**: the run looked glitchy because frame 1 of both Flow sheets is a crouch and the frames flicked at 12/10 fps. Now the monkey steps through a stride order without the crouch (0 → 5 → 3 → 4 → 2) at 9 fps, and the boss skips its crouch frame at 8 fps.
- **Loaders**: stand-alone pages showed the pink mochi and then swapped to the game's own clay icon. `shared/cute-loader.js` now puts the game icon in from the first frame (an empty spot waits for it; the mochi only comes back if the icon fails). `lazyGame()` takes the game's icon too (Monkey Escape shows the monkey from the start instead of 🎮 first).
- **Locks**: on a phone, coming back to the tab reloaded the page and the Grade 5 lock showed for a second until the cloud said "teacher". The last confirmed teacher answer is now remembered (`teacher.cache`), but only while the device still holds a signed-in session; a failed owner check keeps the last answer instead of locking. Student devices that never signed in start locked as before.

## Dec 10 2026 — Haunted House page turns; Flower Park sentences for every unit
- **Haunted House**: turning a page showed the paper cut-out emoji for a second (the last page's "painting loaded" state carried over, then the cut-outs showed while the new painting loaded). Each scene now mounts fresh (`key={at}`), shows only its sky while the painting fades in, uses the cut-outs only if there is no painting, and all 12 paintings preload when the house opens.
- **Ibaraki Flower Park**: the bank moved to `public/flowerpark/bank.js` and grew from 49 to **259 sentences, at least 6 for every unit** of NH5, NH6, NH1, NH2 and NH3, each built on that unit's grammar and words (units.ts goals and key sentences). Every unit grows in one garden: G5–6 Nemophila Hills · JHS1 U1–5 Tulip Fields · JHS1 U6–10 Rose Garden · JHS2 U1–3 Plum Garden · JHS2 U4–7 Sunflower Field · JHS3 Kochia Hills.
- Opened from a unit (#/g7/u5/…), Flower Park shows a gold **🌷 This unit** card first ("JHS 1 · Unit 5 · My Brother in Hawaii · 7 sentences") and "Open the gate" plays that unit, topped up from its garden. 133 new corrected-sentence voices (Whisper-checked). Test: every sentence has one marked mistake and three different seeds; every unit has ≥ 6.

## Dec 10 2026 — fixes from Antigravity's screenshot audit (191 games × 4 screen sizes)
- **Tsukuba Express Rush**: pressing Depart at once crashed ("reading 'height'") when the second house picture was still loading; a loading house now falls back to the other one.
- **Sound Lab**: the embedded tools may use the motion sensors (`allow="… accelerometer; gyroscope"`). The negative circle radius and clipped title are inside the external Sound Garden pages, not in this repo.
- **Karuta Duel**: card pictures grow with the card (were 29 px in an 80 px card on a phone, now 40 px); on a phone held sideways the two players sit side by side with Again in the middle instead of two tiny stacked boards.
- **Map Directions**: the 5 columns always share the width (`minmax(0,1fr)`); long place names wrap inside their square, so the map can never run off the right edge.
- **Shell Shuffle**: cards shrink to fit 5 across a phone (were a fixed 7 rem and overlapped); names wrap at word breaks.
- **Clay Shape Workshop**: on a narrow phone the task pill moves left and stops before the 👂 and ⚙️ buttons.
- **App-mode bar**: the space at the top of the page follows the bar's real height every time it changes (ResizeObserver), so a Fit chip ("72%") or bigger TV buttons never cover the Team Quiz scores.
- Checked and fine: Kakashi, Memory Album and Moonlight Encore load (the audit's timeouts were its browser waiting on blocked Google Fonts; the loader gives up waiting after 15 s). Most "under the top bar" findings were screenshots taken after the page had scrolled; at load every game clears the bar at 390×760, 760×390, 1024×768 and 1280×720. Ibaraki's Tsunagi runs in from the left edge, the audit caught her mid-run.
- Also fixed three strict type errors from 10 Dec (picZoom.ts, phase10.test.ts).

## Dec 10 2026 — carousel ghosting when a grade is tapped (filmed frame by frame)
- **Glass frame ghost:** when the middle card flipped, the empty glass frame grew 6 % while fading for 0.25 s, so a pale card outline hung behind the turning card. It now vanishes at once (`.gc-isopen .gc-lens`).
- **Colour leaking:** the soft coloured lights behind the middle card (`.gc-amb`) showed as yellow blotches once the card turned edge-on. They switch off for the flip and while the card is open (`gc-isflip`), and fade back when it closes.
- **Colour bloom removed:** opening a grade or unit no longer grows a tinted copy of the card over the new page (`lib/enter.ts`); the page appears and its title settles in. The ✨ Premium chime stays.

## Dec 10 2026 — 📖 Clay Grammar Comics: "Whose Park Is It Anyway?"
- New: clay grammar comics, one per grammar article (Renjith's pronoun doc), in a Mary and Max claymation look made in
  Google Flow. First one: "Whose Park Is It Anyway?" (your / we / the, G5), 8 panels with English + Japanese bubbles.
- Same clay cast every time: Tsunagi, Gama-chan, Professor Hoot, Kitsune, Usagi, Mayor Kame, Shiba (new speakers in
  `data/tsunagiDays.ts`). Character sheet, prompts and steps: `docs/CLAY-COMICS.md`.
- They open in the Tsunagi's Day reader (`openTsunagiDay(onClose, episodeId)`); data `data/clayComics.ts`, panels
  `public/tsunagi/days/whose-park/`. Find them in Home search ("clay comic", the title, or the grammar).
- Tsunagi's medallion is baked into these pictures (made with badge.png as reference), so no badge overlay.
- Voice: lines are `new` (silent until recorded); `scripts/voice-tsunagi.ts` now includes them.

## Dec 10 2026 (night) — 📖 Clay comics: bubbles at the speaker, あ Japanese toggle, 💡 grammar card, voices
- **Bubbles:** every "Whose Park" bubble now sits over its speaker with the tail pointing at them (new `tx` = tail
  position in % of the bubble; `anchor: "b"` keeps tall bubbles inside the frame). Two Tsunagis' photo panel is now
  marked by `photo: true` instead of "any panel called p6".
- **あ toggle (reader header):** Japanese under the bubbles is off by default and remembered per device (`tdy.ja`).
  With あ on, 🔊 reads each English bubble and then its Japanese line in the Japanese voice.
- **💡 Grammar card:** every clay comic starts with a short explanation (English + Japanese, `intro` in
  `data/clayComics.ts`); 🔊 reads it (English, then Japanese); "Start the comic ▶" opens panel 1; 💡 shows it again.
- **Voices:** `bun scripts/voice-claycomics.ts` writes `voice-batches/claycomics.tsv` (English, made in Colab with
  LINES_URL) and `claycomics-ja.tsv` (Japanese, made with `scripts/voice-onnx/claycomics_ja.py`, Kokoro jf_alpha).
  Packs `claycomics-1d34cac4.mp3`, `claycomics-ja-0bdf49a9.mp3` merged; `voice-trims.py` run.

## Dec 11 2026 — 📖 "Whose Park": ✕ on the 💡 card, priming page and panels 9–10
- ✕ closes the 💡 grammar card (back to the panel you were on).
- The 💡 card can have more pages (`intro.more`, "Next ▶ · つぎへ"). Page 2 of "Whose Park" explains Renjith's
  "The Question That Shapes the Answer" (priming) for ES: say "silk" five times → cows drink "milk"?, and the
  ピザって10回言って game (ひじ → "ひざ!"); so "I have a nice park." is OK too — check the question first.
- Panels 9–10 (Google Flow, same cast refs + badge): Hoot asks Kitsune "What do you have in your town?" → "I have a
  nice park!"; Gama-chan: "You heard 'you have', so you said 'I have'. That's priming!"
- Voices: 9 English (Colab, pack claycomics-5b88dd65) + 10 Japanese (jf_alpha, new keys "ja whose-park intro1 n",
  p9/p10); readings for 「you have」「I have」「we have」 OK, 10回 added to READ in scripts/voice-claycomics.ts.

## Dec 11 2026 — 📍 Home search: the place chip takes you there
- The place chip on every search result ("Grade 5 (New Horizon 5) · Activities", "G7 Unit 6 · Paper Peek Comic"…) is
  now a button (📍). It opens the place that holds the item, so it can be found again without search:
  a game/activity → its unit, on the right tab (Activities, Games…), and its button flashes; a unit → its grade;
  a grade → "Pick your grade" on Home; Fun Zone games → the Fun Zone; island items → the island on Home;
  Tsunagi's House items → the house; clay comics → the list of all clay comics.
- Code: `placeOf` / `openPlace` in `lib/registry.ts`, chip in `components/HomeSearch.tsx`, game buttons carry
  `data-game`; tests `lib/registryPlace.test.ts`. Tapping the rest of the row still opens the item itself.

## Dec 11 2026 — 📖 "Whose Park" panel order: the bench scene is the ending again
- Order now: p1–p6, p9 (Hoot asks Kitsune "What do you have in your town?"), p10 (priming), p7 ("I have" / "WE
  have", new caption "Both are OK! 'I' is just me. 'We' is all of us."), p8 (bench at sunset, the ending).
  Panel ids (and voice keys) are unchanged; only the order in `data/clayComics.ts` moved.
- Voices: caption made in Colab (pack claycomics-491add45, only that pack merged) + Japanese (jf_alpha).

## Dec 11 2026 — 📖 Clay comics get a home; 🕰️ gate pictures in time order
- Each clay comic now has a `grade`; the grade page shows a "📖 Clay Grammar Comics" shelf under the units
  ("Whose Park" → Grade 5). The search 📍 chip for a clay comic opens that grade and flashes the shelf
  (before, it only re-ran the search, so nothing seemed to happen). Search place text: "Grade 5 · Clay Comics · …".
- World Gateway / Match Cut: each word's museum pictures now go oldest → newest (`yearOf()` +
  sorted `MATCH_SETS` in `data/matchcut.ts`; B.C. dates, "4th–7th century", "late 1400s", "about 1813" all read).
  Tests: `data/matchcutYear.test.ts`.

## Dec 11 2026 — 🕰️ gate reel in time order (for real); Word of the Day letter centred
- The World Gateway reel showed photos in the order they finished **loading**, not the data order, so the
  oldest → newest sort did not show. `WelcomeGate.tsx` now keeps the ready list sorted. The last photo of the reel
  is the first one again on purpose (the reel loops).
- Word of the Day: a picture with a letter label (south → compass + "S") keeps the letter centred under it.
- Checked the live Lovable build (Dec 11, 06:30): clay comic panel order p1–p6, p9, p10, p7, p8 and the bubble
  positions are live; an old tab or the Netlify copy (not redeployed) shows the older comic.

## Dec 11 2026 — 🐛 comic pictures follow the panel, not its position; Kame's gate moves to 8; gate: each object once
- Bug: the Tsunagi's Day reader picked the picture file by the panel's position (`p${i+1}.webp`), so after
  re-ordering "Whose Park", positions 9–10 showed the p9/p10 pictures under the p7/p8 bubbles. `stillUrl()` now
  takes the panel id (`/tsunagi/days/<ep>/<id>.webp`); Two Tsunagis is unchanged (its ids are in order).
- "Whose Park" order: p1 p2 p3 p4 p6 p9 p10 p7 **p5** p8 (Dec 11 06:51: Kame opens the park, then the bench ending) — Mayor Kame opens the park ("everyone's park") right
  before "I have / WE have" and the bench ending.
- World Gateway: `uniqueObjects()` shows each museum object once (other angles "…s1/s2", "(2)/(3)", and matching
  pairs such as the two pricket candlesticks sf41-190-120/121). Match Cut keeps every photo (it needs 4+ a word).

## Dec 11 2026 — 🖼️ World Gateway / Match Cut: one photo per object, 36 photos replaced
- Checked every word's photos by eye. 36 photos were other angles of an object already shown (or the matching twin
  of a pair): rooster aquamanile ×3 views, longcase clock ×3, frog amulet ×4, oil lamps, bottles, duck, helmet…
  They were removed and replaced with **different** objects from the same source (The Met's public-domain / CC0
  photos on Wikimedia Commons), each with its date and an object box measured in the browser:
  frog (lotus-pad frog, 10.130.1928, jasper frog), rooster (Etruscan askos, Chelsea porcelain, US figure), clock
  (mirror clock c.1565, musical clock c.1625), vase (Sèvres c.1778, Aladdin vase, Water Lily vase), lamp
  (Rothschild lamp, mosque lamp c.1285, Tiffany-style "Lotus, Pagoda"), duck, fish, turtle, mask, mirror, bottle,
  box, spoon, bowl, cow, candlestick, helmet, comb. Every word now has 5+ photos, all different objects, oldest → newest.
- `sameObject()` now only flags the same museum number with another view suffix (safety net for future additions);
  test `data/matchcutYear.test.ts` checks the whole list.
- "Whose Park" order: … p10, p7 ("I have / WE have"), p5 (Kame opens the park), p8 (bench ending).

## Dec 12 2026 — 📖 Clay comic 2: "The Wish That Couldn't" (Grade 9)
- From Renjith's article "The Wish That Couldn't" (wish + could vs hope + can). 8 panels at a winter shrine at the
  foot of Mt. Tsukuba: Kitsune writes "I wish I could pass the test." on a wish plaque, Tsunagi hears giving up,
  Usagi tries "I wish I can…", Professor Hoot's question ("you can't fly. What do you say?") brings back could,
  Gama-chan: wish is for things far from real, so change wish to hope, not could to can → "I hope I can pass the
  test!"; Mayor Kame: "I wish I had studied more when I was young."; spring ending (Kitsune passed).
- 💡 card: 3 pages (wish/could vs hope/can and "change wish, not could"; hope or wish? with insights: real chance vs far from real, wish moves one step back, the verb tells what you believe, goal vs dream; more patterns: wish I had, wish you would, "I wish you a Happy New Year", wish to).
- Grade 9 page shelf (`grade: "g9"`). New `mute` on a bubble: a wrong sentence on purpose is shown but never read
  aloud (`playable()`, `scripts/voice-claycomics.ts` skips it). READ: could / can / wish / hope / had in Japanese lines.
- Tests: `data/clayComics.test.ts` (pictures exist for every panel, bubbles inside the panel, card pages paired,
  the wrong sentence is mute); `lib/registryPlace.test.ts` (wish-could → g9 shelf).
- Dec 12 (later): panels p9–p10 (Renjith's "Wishes, Goodwill, and Hope"), the same New Year's visit, shown 7th and 8th
  (order p1–p6, p9, p10, p7, p8; ids kept so files keep their names): Usagi "I wish you a Happy New Year!", Kitsune over-uses her new rule: "Change wish to hope! I hope you a Happy New Year!" (wrong, mute),
  Tsunagi "Isn't wish for things far from real?"; Hoot: does this wish look inside you, or out to a friend?; Gama-chan:
  personal wish looks inside, "I wish you luck!" goes out like a gift; Tsunagi: here wish works like hope.
  💡 card page 4 "Wishes for other people": personal vs greeting wish, hope + person + verb, goodwill vs well-wishes,
  Japanese 願い・望み vs お祝い・あいさつ. Page 3 no longer has the New Year line. Spring caption
  adds "I wish you luck! (a gift of words)". READ: have.

## Dec 12 2026 — 📖 Clay comic 3: "The Empty Plate" (Grade 9 stretch)
- From Renjith's "Why Both...And Fails in Negation" and the chat on either. 10 panels at a winter fruit stand by the
  school gate, where what you say decides your plate: Kitsune "I like both apples and oranges!"; Usagi "I don't like
  both apples and oranges." (correct but unclear: she means not both) and Tsunagi hears neither, so she gets nothing;
  Hoot's four plates = the four rows of the truth table ("not both" fits three); Usagi "I like oranges, but I don't
  like apples."; Mayor Kame "I like neither apples nor oranges. Tea, please!"; Gama-chan "I don't like apples, and I
  don't like oranges either."; Usagi's wrong "I don't like apples too!" (mute); Hoot: after not, too changes to
  either; "I do too!" / "I don't either!"; "you can have either an apple or an orange." "Either is fine."
- 💡 card: 3 pages (both / neither / not both + table; either + table; and or or after not, the Japanese
  とも/は trap, も = too and either, De Morgan's law). New `table` on a card page (`DayTable`, shown in `TsunagiDay.tsx`
  as a ○× table, not read aloud); `clayComics.test.ts` checks every cell with `TRUTH`.
- READ: neither / either / both / too / not / 1つ・3つ・4つ. Grade 9 shelf (`grade: "g9"`); registryPlace test.

## 2026-12-12 · 🎵 Y Groove (Sounds tab, every grade)
- New game `ygroove` (src/arcade/games/ygroove.tsx): 1 Groove (Web Audio bounce beat + 3 karaoke lines, one per Y job), 2 Mouth Lab (side cutaway + front lips; layers Lips / Tongue / Jaw / All together / Fun mode: Tongue Elevator, Jaw Yo-yo, Smile Meter; words yes, ear, year, my, happy; speed 0.25–1×), 3 Y Has Three Jobs (10 rounds, /j/ 🧢 Gama, /aɪ/ 🤠 Kitsune, /i/ 🥳 Usagi; rounds 6–10 are silent, mouth only; 9/10 unlocks the Y Party).
- Mouth movements are code-drawn (accurate, slowable); Google Flow makes only the clay title art: public/ygroove/title.webp (Flow project "Dec 10 - 20:39", made with Tsunagi-badge.png + Tsunagi-L-nose.png references). The page hides the picture if the file is missing.
- Voice lines (Kokoro, Colab): the three song lines and the 24 game words, plus yes/ear/year/my/happy.
- Y Groove title picture (12 Dec): Flow edit with Tsunagi-L-nose.png + Tsunagi-badge.png refs fixed her fingers (peace sign + open five-finger wave; the first version had mittens) but not the badge, so the real emblem (scripts/colab/tsunagi_emblem.png) was baked on with `scripts/colab/ygroove_emblem.py` → public/ygroove/title.webp (1280 px).
- Y Groove voices: 10 new lines in pack `ygroove-4d989ce6.mp3` (other 18 were already recorded); `bun scripts/voice-ygroove.ts` says 0 to record. Colab warned "no silence found" for candy and party (short-line carrier cut between the words): listen to those two.
- Y Groove song (12 Dec): sung with ACE-Step 1.5 XL SFT (MIT) via `scripts/colab/ygroove_song.py` on Colab Pro L4, bfloat16 (on the free T4: fp16 gave NaN latents → flat noise; XL through CPU ran out of RAM). 3 takes; take 3 (seed 42) follows the lyrics best → public/ygroove/song.mp3 + song.json (faster-whisper word timings, CPU). Groove screen is now a karaoke stage: current line big, sung words darken, Y words light up in their hat colour with the hat bouncing on top; no underlines. Lyrics in `LYRICS` (ygroove.tsx) must match the script.
- Mouth Lab v2 (12 Dec, Renjith's notes): each part has a 0–10 scale (tongue height, jaw opening, lip spread) with "ee" and "ah" reference marks; a sound timeline with ▶ START / END ■, coloured sound segments and a moving playhead ("Getting ready (no sound yet)" before the start); ⚖️ Compare: year vs ear side by side on one clock; each word shows its Y job (yes/year 🧢 /j/, my 🤠 /aɪ/, happy 🥳 /i/, ear = no Y); "Play: Y Has Three Jobs" is a real big button.

## 2026-12-12 · 🎧 Dub Phonics (Sounds tab, every grade)
- New game `dubphonics` (src/arcade/games/dubphonics.tsx): 1 Dub Song karaoke (the stage colour and a code-drawn side-view mouth switch to each sung sound: 🟢 /ð/ tongue between the teeth + air, 🔴 /d/ tap on the ridge + pop, ⚪ /ə/ lazy, 🟠 /ɑː/ open; ✋ FREEZE! on "STOP"), 2 Sound Lab (the four mouths + THE vs DA side by side, Japanese tips), 3 Games: Buzzy or Bouncy? (they/day, then/den, though/dough, there/dare, those/doze, breathe/breed, than/Dan, lather/ladder) and Thuh or Thee? (the cat / the apple), with 🔥 streaks.
- Lyrics: Renjith's Dub Phonics Chant, edited for accuracy (/ə/ is in the middle, /ð/ buzzes, /d/ taps behind the teeth) and for kids (sudden stutters "the-the-the-THE!", "STOP!", call and response). Spec: scripts/colab/songs/dubphonics.json; generic singer: scripts/colab/sing.py (ACE-Step 1.5 XL SFT, Colab Pro L4 — the A100 was busy; a T4 fallback is far too slow in bfloat16).
- Song = take 1 cut to its clean parts (0–40.1 s, 59.85–73.15 s, 99.9–110 s, 0.25 s crossfades → 63 s): the take improvised "dah-dah" in the bridge where it should say "the", so the bridge and second chorus are left out (`SUNG` in the game file). Takes 2 and 3 sang "Da-da-da" for "The-the-the" and were rejected.
- Dub Phonics fixes (12 Dec, Renjith): the stumble after "Tap behind your teeth" was the splice landing off the beat. Re-cut so each removed stretch is a whole number of bars (beat 0.7338 s, 81.8 bpm): 0–40.1 s, then 57.592 s (exactly 6 bars on; a short dub instrumental break before verse 2), then 99.448 s (9 bars on), 0.12 s crossfades → 66 s. Added a draggable seek bar with time, ⏪ 5 s and 🔁 line-again buttons, tap any lyric line to jump to it, and 📺 Big screen (fullscreen, mouth and lyrics scale to the TV).
- Dub Phonics final cut (12 Dec, made with Renjith in the "Dub Phonics song cutter" page, artifact 487b0375): his settings A1=40.927 A2=75.581, fade out/in 0.115/0.212 s (join 1) and 0.492/1.14 s (join 2), no silence; starts snapped to whole beats so the groove stays even: B1 — Renjith preferred his own join 1 by ear, so B1=60.327 as he set it, B2=99.304 (33 beats). Equal-power fades, 66.7 s. Join 2 keeps the bridge's "Say uh-HAH! Uh-HAH!" (karaoke line added). The tiny unevenness at "Before" is in the raw take itself.

## Dec 12 2026 — 📖 Clay comic 4: "A Cup of the Sea?" (Grade 6 · Save the animals)
- From Renjith's "Sea Turtles live in sea. Why \"Sea\" Resists the Bare Generic" (substance vs domain mass nouns).
  10 panels on a clay beach: Kitsune's sea turtle report "Sea turtles live in sea. Birds fly in sky." (mute: shown,
  never read aloud); "But we say, Fish live in water. No the!"; Hoot's cup of seawater ("Is the sea in my cup
  now?" "That's just seawater!"); Gama-chan: water and rice are stuff; Usagi: the sea is one big place, like the sun;
  the sky and the ground; extra angle: Mayor Kame is a tortoise ("I live on land!"), Gama-chan "born in water, now I
  live on land", set phrases with no the (on land, at sea, by sea, like at school / by bus); ending: baby turtles go
  to the sea.
- 💡 card: 3 pages (stuff vs one big place + word table with the cup test; water or the sea, in the water, this the
  is "the only one" not "that one", idea words; set phrases at sea / by sea / on land and kame = tortoise / sea
  turtle). New `rowHead` word table (`DayTable`, `TsunagiDay.tsx`), checked by `WORDS` in `clayComics.test.ts`.
- READ: at sea / by sea / on land / the / 1ぱい. Grade 8 shelf (`grade: "g8"`, its first comic); registryPlace test.
- Dub Phonics v3 (12 Dec, Renjith): after "Now you know!" one bar of "Say uh-HAH-HAH! Uh-HAH-HAH!" (source 73.12–76.055 s) is played twice (bar-exact, so the beat holds) with a gentle 3 dB fade across both, ending ~3.5 dB below the outro; outro starts 32 beats later (99.045 s) with Renjith's fade-in. Karaoke now shows what is actually sung (A-ha! A-ha! Ha! Ha! Ha!, Ooh-ha!, the six Dub!s, uh-HAH-HAH). Build script: /tmp-only (recipe above); 70 s.
- Dub Phonics v4 (12 Dec, Renjith, in the song cutter): the last "HAH" goes straight into "Buzzy the… bouncy da…" with no music between. The repeated bridge bar now ends at 75.70 s (right where "HAH" ends, before the next tune starts at ~75.86 s); the outro starts at 100.63 s, Renjith's pick by ear. 0.015 s equal-power joins (sharp, like join 1). Join 1 unchanged (40.927 → 60.327, fades 0.115/0.212). Karaoke: "Buzzy" kept on the outro line (word timing starts 100.38 s, so it is pinned to the join). Recipe: pieces [0–40.927] [60.327–76.055] [73.12–75.70] [100.63–end], 3 dB dB-linear dip from the first "Say" to the end of the repeat, 1.5 s end fade, normalise 0.97.
- Dub Phonics karaoke fix (12 Dec, Renjith): the lyrics jumped to "The is buzzy, let it go!" while "No, no, NO!" was still being sung. Cause: Whisper heard "The" as "Thea's", so the unmatched word borrowed the time of the previous "NO". Fix in buildToks: a word Whisper missed now takes the time of the NEXT heard word (never the previous one), plus aliases "thea's"/"theas" → the and "na" → not (the singer sings "Na-da"). "The is buzzy" now lights at 34.2 s instead of 32.3 s; no other line moved.

## 2026-12-13 · 🥁 Riddim Drum (Sounds tab, every grade)
- New game `riddimdrum` (src/arcade/games/riddimdrum.tsx), Renjith's "Reggae Drum & Tongue Chant (ES Edition)": 1 Reggae Song karaoke with a code-drawn mouth for /j/ yeah, /r/ riddim·rum, /p/ pum·pop, /m/ hum, /l/ la, /n/ na, and a big action badge per line (☝️ finger UP on la, 👃 tap your NOSE on na, 🙌 hands UP on yeah, 🥁 air drums, 🌀 curl it back, 🧊 FREEZE on STOP). 2 Sound Lab: each mouth + L vs N (same tongue spot; air round the sides vs out the nose) and R vs L (curl back, touch nothing vs tip touches). 3 Games: Finger UP or NOSE? (light/night, low/no, lead/need, lock/knock, line/nine, lap/nap, lot/not, lit/knit) and Curl or Touch? (right/light, rock/lock, red/led, read/lead, grass/glass, fry/fly, rain/lane, road/load). Shares Dub Phonics' CSS (exported `CSS`).
- Lyric corrections (agreed with Renjith): English /r/ is not a tongue tap and doesn't roll ("Roll-it" → "Curl it back"; the tap in "riddim" is the /d/); L and N share the tongue spot, the difference is the air ("close your tongue and hum your nose" → "Same spot, now hum it through your nose", "behind your top teeth"); bridge "Kids: Your turn!" → "My turn! Listen! Your turn!"; action cues are shown, not sung.
- Song: scripts/colab/songs/riddimdrum.json (roots reggae, 75 bpm, G major, seeds 7/21/42), made with sing.py on Colab Pro L4. Renjith liked takes 1 and 2 and a joined version didn't work, so both are in the app: 🎵 Song 1 (take 1, seed 7) and 🎵 Song 2 (take 2, seed 21), picked with buttons on the karaoke (remembered in localStorage 'riddim-song'). Files: public/riddimdrum/song1.mp3/json, song2.mp3/json. Whisper lost track in take 1 0–34 s and take 2 72–125 s, so those parts were re-timed in 10 s chunks (scripts/colab/retime_chunks.py). Each song has its own word-for-word SUNG lyrics; all 37 lines of each checked against the timings.
- Song loading (13 Dec, Renjith: "some noise was interrupting the first time"): the sung songs were streaming and stalled/crackled while still downloading. New src/arcade/lib/songload.tsx: `useSong(src)` downloads the WHOLE mp3 first (with % progress) and plays it from a blob URL kept for the visit; `SongLoading` covers the karaoke stage with a bouncing icon (🎤 Y Groove, 🎧 Dub Phonics, 🥁 Riddim Drum), changing "Tuning the guitars… / Warming up the drums…" lines, a progress bar and %, and a 🔁 Try again button if the download fails. ▶ does nothing until the song is fully here. Riddim Drum also fetches the other song in the background once the first is ready, so switching Song 1/2 is instant. Tests: src/arcade/lib/songload.test.ts.

## Dec 13 2026 — 📖 Clay comic 5: "One Plastic?" (Grade 6 · Save the animals)
- From Renjith's "Plastic Is A Big Problem" (mass noun, zero article, kind-level vs token-level). The textbook's own
  G6 U6 sentence. 10 panels on the same clay beach as "A Cup of the Sea?", a beach clean-up: a plastic bag floats next
  to the sea turtle ("A plastic bag looks like a jellyfish!"); Kitsune's poster "A plastic is a big problem!" (mute:
  shown, never read aloud); "But "a plastic bottle" has a!"; Hoot's made-of test (a bottle, a bag, a straw, a cup...
  "What are they all made of?" "Plastic!"); Gama-chan: a bottle is one thing, plastic is the stuff; extra angles:
  glass / a glass (ガラス and グラス both come from glass), "I like chicken!" vs "A chicken is a bird!", Mayor Kame:
  "a big problem" HAS a because we can count problems; trash / global warming (the textbook's problem chips); ending:
  "We can use eco-friendly bags!" "Eat jellyfish, not plastic!"
- 💡 card: 3 pages (plastic / a plastic bottle + made-of word table: word | stuff: no a | one thing: a, with the
  Japanese for each; "a big problem", slogans, plastic is useful, the plastic in this bag; why English has two ideas:
  cut test, Japanese counters 本・まい, ガラス / グラス, ニワトリ / チキン). Word table checked by `KIND` in
  `clayComics.test.ts`. READ: glass / a / 2つ. Grade 6 shelf (`grade: "g6"`); registryPlace test.
## 2026-12-13 · 🎺 See or She? (Sounds tab, every grade)
- New game `seashe` (src/arcade/games/seashe.tsx): Renjith's s vs sh dub-reggae call-and-response (Japanese し sits between the two, so kids say "she" for "see"). Cue: 😁 SMILE for /s/ (thin, cool air) vs 🎺 TRUMPET lips for /ʃ/ (wide, warm air). 1 Reggae Song karaoke: side-view mouth (tongue, teeth, air line vs puffs) + front-view lips, action badges per line (🪑 seat · 📄 sheet, 🥤 sip · 🚢 ship, 🪙 sell · 🐚 shell, ✍️ sign · ✨ shine), full-screen 🧊 FREEZE on "Show me SSS!/SHH!". 2 Sound Lab: both mouths, the ☝️ finger air check, 8 tappable pairs. 3 Games: Smile or Trumpet? (10 rounds: see/she, seat/sheet, sip/ship, sell/shell, sign/shine, sort/short, save/shave, sigh/shy) and Dub Freeze (teacher-led: call, 3-2-1, freeze, the right mouth appears).
- Lyric changes (agreed): "See? It's she!" → "She can see! / Can she see? / Yes! She sees!"; "Sea/She" (sea = see, and a repeat of the chorus) → "Sell/Shell"; chorus repeated after the freeze. Note given: the tongue is the real difference (s: tip up near the bump, teeth nearly closed; sh: tongue back and wider).
- Song: scripts/colab/songs/seashe.json (72 bpm, D major, claps on 2 and 4), take 3 (seed 42) chosen by Renjith → public/seashe/song.mp3/json. Take 3 sings the Dub Freeze twice; SUNG_3 lists what is sung (intended S/SH shown where Whisper mis-heard hiss). Whisper loses its place in long sss/shh runs, so the song has pinned line starts (AT_3) and buildToks matches words only inside each line's window (`at` option), spreading the rest evenly. Uses the full-download loader (🎺 icon).

## 2026-12-13 · 🤏 Squeeze It! (Sounds tab, every grade)
- New game `squeeze` (src/arcade/games/squeeze.tsx): consonant BLENDS without the extra vowels Japanese kids add (flag ≠ フ・ラ・ッ・グ, stop ≠ ス・ト・ッ・プ, jump ≠ ジャ・ン・プ). Lyrics by Claude from Renjith's brief (blend chart: fl cr st tw str, -mp -nd -lk -nch; "groovy, reggae, Rihanna & Chris Brown-like"; the AI cannot copy real singers, so the style is a male/female R&B duet over caribbean reggae-pop dancehall, 88 bpm, A minor). Ideas: stretch-then-squeeze ("Fffff-lag! FLAG!"), naming the mistake ("Not fu-ra-gu! Just FLAG!"), an action for each ending blend, extra blends in the filler words (squeeze, spin, stomp, street, clap, drink).
- 1 Squeeze Song karaoke: blend letters drawn glued together (teal = start blend, red = end blend) and a card per word: letter boxes that squeeze together + ✅ FLAG = 👏 1 clap vs ❌ フ・ラ・ッ・グ = 4 beats; action badges (🚩 wave, 🦀 pinch, 🛑 STOP, 💪 muscles, 🦘 jump, 👏 clap, 🥛 drink…). 2 Squeeze Machine: 15 words to tap. 3 Games: Fill the Blend (🚩 __ag → fl/cr/st…, and end blends ju__ → mp) and How many claps? (English syllables vs katakana beats: flag 1, sticker 2, strawberry 3).
- Song: scripts/colab/songs/squeeze.json, take 1 (seed 7) chosen by Renjith → public/squeeze/song.mp3/json; pinned line starts (AT_1) because Whisper hears "str-str-STRONG" as "strict, strict…"; the improvised part at 1:24–1:33 shows as "🎶 Dance break! 🎶".

## Dec 13 2026 — 📖 Clay comic 6: "The Kanto?" (Grade 6 · My Best Memory)
- From Renjith's "Let's go to the Kanto Area" (proper noun vs proper noun + common noun, The + Name + Category, the
  head noun, the dropped category word, capital Area). Grade 6 Unit 7: "My best memory is our school trip." 10 panels:
  speech practice in class, with memories of the school trip around the Kanto area (top of Mt. Tsukuba, the beach on
  the Pacific, the Tone River). Kitsune's speech "We went to the Kanto!" (mute: shown, never read aloud); "But Kame
  said the Kanto area!"; Hoot: what is the last word?; Gama-chan: the last word is the boss word (the head noun), area
  is a boss word, so the; Kanto is just a name like Tokyo. Extra angles: pacific means peaceful (and Kitsune gets hit by
  a wave), the hiding boss word (the Tone, the Pacific), Mount / Lake come first so the last word is the name (Mt.
  Tsukuba, Lake Kasumigaura), "Fuji in the west, Tsukuba in the east". Card page 1 has a last-word table checked by
  BOSS in clayComics.test.ts; page 3 has Kanto facts checked Dec 13 (関東 = east of the checkpoints, Tokyo + 6
  prefectures, Kanto Plain biggest plain, Tone River 2nd longest and Bando Taro, Kasumigaura 2nd biggest lake, Mt.
  Tsukuba 877 m, Magellan 1520). Flow: docs/prompts/KANTO-AREA-FLOW.md (four sets: classroom, Mt. Tsukuba, beach,
  river). Voice list 39 EN / 43 JA (READ: Kanto, area, ocean, River, Tone, Pacific, Mt., Mount, Lake, 2番目).
- Squeeze It! fix (13 Dec, Renjith): the first chorus sings "Str-str-…-STREET!", not STRONG — on-screen lyric changed (CHORUS_1). Song unchanged.

## 2026-12-13 · 🦁 Tongue Zoo (Sounds tab, every grade)
- New game `tonguezoo` (src/arcade/games/tonguezoo.tsx) from Renjith's tongue-target chart (R, L, CH, S, SH): one animal per tongue spot — 🐰 Rabbit R "Curl it back — don't touch!", 🦁 Lion L "Tip up — touch the top!", 🐆 Cheetah CH "Tap and push!", 🦭 Seal S "Smile wide!", 🦈 Shark SH "Round lips!". Every sound has a SIDE view (target dot + tip like "curl up — no touch", "touch here", "press, then pop") and a FRONT view of the lips (Renjith: the front-lips view in See or She? was really helpful); the karaoke holds the line's own animal between sound words.
- Lyrics by Claude (style brief "Drake & Rihanna collab": the AI can't copy real singers, so a smooth male rap-singer + female R&B duet over chill dancehall-pop, 96 bpm, F minor). Switch bridge drills right/light, sea/she, chip/ship, chair/share; rude near-pairs avoided.
- 2 Zoo Lab: five mouths + R vs L, S vs SH, CH vs SH side by side. 3 Games: Which animal? (hear right/light, rock/lock, sea/she, sip/ship, chip/ship, chair/share, chop/shop… pick between the two animals) and Tongue Detective (see side + front view, pick one of 5 animals).
- Song: scripts/colab/songs/tonguezoo.json, take 1 (seed 7) chosen by Renjith → public/tonguezoo/song.mp3/json; the hook comes 4 times and the cheetah sings "ch-ch"; pinned line starts AT_1 (38 lines).
- Karaoke timing + repeat (13 Dec, Renjith: "on my Pixel the lyrics light up / move on before the line is sung"): phones and Bluetooth speakers play the sound after audio.currentTime, so all six sung karaokes (Y Groove, Dub Phonics, Riddim Drum, See or She?, Squeeze It!, Tongue Zoo) now run the lyrics `delay` s behind the clock — 0.3 s by default on touch devices, 0 on computers — and the early line switch (-0.15 s) is now -0.05 s. New `useLyricDelay` + `KaraokeTools` in src/arcade/lib/songload.tsx: ⏱ lyric timing −/+ (0.05 s steps, remembered per device in 'karaoke-delay') and 🔂 Repeat (loops the whole song). The existing 🔁 line button still replays the current line.

## Dec 13 2026 — 📖 Clay comic 7: "Which Left?" (Grade 5 · Let's go to the zoo.), the first comic with moving panels
- From Renjith's "To Your Left, On the Left: Two Ways of Pointing" and his new Section 2.3 ("On your left": a
  viewer-anchored location; "To your left tells you where to look. On your left tells you where something is."). Grade 5
  Unit 5 has the textbook sentence "You can see it on your left." 10 panels at the zoo: Kitsune's directions "You can see
  it in your left!" (mute: shown, never read aloud) make Usagi hold up the carrot in her left hand; Hoot: in is inside;
  Gama-chan "Look to your left!" and Tsunagi "The panda is on my left!" (Kame: where to look / where it is); the
  turn-around test (Kitsune's left turns with her); Usagi's photo keeps its own left; Kitsune's new directions (Go
  straight. Turn left. You can see it on your left!); Shiba on the left of the stage; the bus drives on the left.
  Panel 4 faces us, so the panda is on the picture's right but on Tsunagi's left (the card points this out).
- Card: page 1 to / on with a table (sentence | where to look | where it is | Japanese, checked by the new POINT rule);
  page 2 on the left (whose left?, the turn-around test, the towards / in the left part diagnostic); page 3 left facts
  (the L hand, Tsunagi's L nose, Japan drives on the left with about a third of the world's people, stage left = the
  actors' left = 上手, said "on the right" from the seats in Japan; checked on worldstandards.eu and Columbia's JAANUS).
- Moving panels: `DayPanel.motion` + one muted H.264 loop per panel (pN.mp4, 960×536, ≤ 600 KB), made in Google Flow
  with Veo 3.1 Lite frames to video (the still as first and last frame, 4 s). The reader plays it over the still (poster
  and fallback), not under reduce motion or Data Saver. docs/CLAY-COMICS.md "Moving panels".
- Lyric timing default changed to 0 on every device (13 Dec): Renjith found the early lyrics were Bluetooth delay only — with Bluetooth off the timing is right. With a Bluetooth speaker, press ⏱ + to about +0.30 s (remembered on that device).

## 2026-12-13 · 🥁 Big Beat, Small Beat (Sounds tab, every grade)
- New game `bigbeat` (src/arcade/games/bigbeat.tsx), from Renjith's English folder ("Phonological Awareness/Phonics 1": English is stress-timed — content words loud on the beat, helper words quick; "Sound Engineering": katakana gives every syllable the same beat). Renjith asked for a groovy ES hip-hop song "based on the English folder"; Claude offered 4 (Schwa Sneak Attack, Big Beat Small Beat, Katakana Detox, Pop or Buzz?) and recommended this one.
- 1 Hip-hop Song karaoke: CAPITALS = stressed (drawn BIG, gold when sung; word stress inside words too: PIZza, jaPAN, ENGlish), lowercase small; a 🦶 card stomps on each big word with a ● · ● beat meter; 🧊 FREEZE on STOP. 2 Beat Machine: a kick drum per beat, each beat lights one chunk ("the CATS | eat the | FISH" = still three stomps), sets from the ES units (I want to go…, questions, my day), 🐢–🐇 speed. 3 Games: Find the BIG words (16 unit sentences: tap the stressed words) and Where's the BIG beat? (PIZza, baNAna, jaPAN, KANgaROO, guiTAR… vs flat katakana).
- Song: scripts/colab/songs/bigbeat.json (kids hip-hop, 92 bpm boom bap, male rapper + kids crew), take 2 (seed 21) chosen by Renjith → public/bigbeat/song.mp3/json; take 2 sings two intros and the chorus 3 times (one with an extra "BIG beat! STOMP!" round), pinned line starts AT_2 (38 lines). Colab note: when the L4 is unavailable Colab silently gives a T4 — switch the runtime type (A100/L4) before generating.
- Big Beat lyric fix (13 Dec, Renjith): the chorus opens with "BIG, BIG, BIG, BIG BEAT!" (Whisper heard "beep beep…"), not "BIG beat! STOMP! small beat! shh!" — fixed at 0:31, 0:38, 0:41; the 1:17 and 1:27 chorus openers are "(Hey!) BIG beat! SMALL beat! AHHH!". Song unchanged.

## Dec 13 2026 — 📖 Clay comic 8: "Bring or Take?" (Grade 8 · What is important in a homestay?)
- From Renjith's "“Bring” vs. “Take”" and "Malayalam: Actor-Based Direction" sections of his Verbs doc: bring = movement
  toward the speaker or listener (deixis), take = away to another place; Malayalam koṇḍu varuka (take and come) / koṇḍu
  pōkuka (take and go), Japanese 持ってくる / 持っていく. Grade 8, next to the Bring / take slip (g8) and Unit 4's homestay
  (gifts for the host). 10 still panels around Mayor Kame's Sunday party: Kame "Please bring your favorite food!";
  Kitsune "Gama-chan! Take that box here, please!" (mute: shown, never read aloud); Hoot "Is the box coming toward you,
  or going away from you?"; Gama-chan "Bring is carry and come. Take is carry and go." (the come or go test); Kitsune
  sends Tsunagi to take a letter to Mayor Kame, who says "You brought me a letter!" (one trip, two words: the speaker's
  place); Usagi on the phone "I'll bring cookies to your party!" (bring toward the listener, like "I'm coming!" =
  今行きます); the party (everyone brought food, Shiba brought the ball back); "Please take some cake home".
- Card: page 1 bring / take with a table (sentence | toward me / you | away to another place | Japanese, checked by the
  new MOVE rule; row 3 is English bring where Japanese says 持っていく); page 2 the speaker's and listener's place (one
  letter, two words; use English come / go for the test; bring for where you will be); page 3 other languages (Japanese
  motte kuru / motte iku / motte kaeru, Malayalam kondu varuka / kondu pokuka, fetch). Flow:
  docs/prompts/BRING-TAKE-FLOW.md (four sets: Kame's front door, classroom, Usagi's kitchen, the party). Voice list
  43 EN / 45 JA (READ: I'm coming!, bring, take, come).
- Pictures (13 Dec): made in Google Flow (renbol2025, project "Dec 10 - 20:39", Nano Banana 2.1, 16:9) by Claude from
  docs/prompts/BRING-TAKE-FLOW.md. Fixes: p7 came out with a plain medallion (edited with Tsunagi-badge.png); p3's nose
  was a straight cone (edited with Tsunagi-L-nose.png), p8's phone dial had a letter-like mark and p9 had a scribbled
  wall board. For p3 / p8 / p9 only the fixed patch (nose, dial, board) was pasted into the first picture, because the
  p8 edit had wiped the middle of the medallion. Bubbles placed from the pictures and checked at 390×760, 768×1024,
  1024×768 and 1440×900 (p6: the thought bubble sits between the two speakers so it never meets Tsunagi's speech
  bubble on phones; p10: the tip caption runs full width across the top so it never covers Usagi's bubble).
- Voices (13 Dec): 43 EN (claycomics-a1825be9.mp3, Kokoro af_heart, Learning_Hub_Voices opened fresh from GitHub in
  Colab Pro on renbol2025, step 6 LINES_URL = raw claycomics.tsv, Drive "No thanks") + 45 JA (claycomics-ja-4bcd575b.mp3,
  Kokoro jf_alpha). The JA lines were made in the same Colab session with two extra cells that do what
  scripts/voice-onnx/claycomics_ja.py does (pip kokoro-onnx misaki[ja], unidic download, model-files-v1.0): unidic's
  download host is blocked in Claude's sandbox. "Take that box here" (mute) is not in either pack.
- Big Beat v2 (13 Dec, Renjith): the first song had "Japan" sung as "Yapan" and the AI spelling ALL-CAPS words ("B… stomp"), so new simpler echo lyrics (rapper says a line, kids repeat): Big beat, small beat / I like dogs, I like cats, I want pizza, I want cake / chorus Big words stomp, small words quick / Good morning, How are you?, I'm fine thank you, See you / Dogs run fast → The dogs run fast → The dogs can run fast (still three stomps). The singer gets lowercase lyrics (scripts/colab/songs/bigbeat2.json); CAPITALS (the big beat) are on screen only. Take 1 (seed 7, made on an A100 — L4/G4 were unavailable and Colab fell back to T4 three times) chosen by Renjith → replaces public/bigbeat/song.mp3/json; 45 pinned lines (AT_1). New action badges: 🔁/👋 Say it back!, 👏 Clap, 🤫 Quick and small!, 🐕 Still THREE stomps!
- Big Beat fixes (13 Dec, Renjith): Beat Machine "Same three stomps" rows had "eat" small by mistake — EAT is a content word and stays BIG in every row (the CATS | EAT the | FISH → the CATS have been | EATing the | FISH): three beats, only the small words grow. New BigSmallBrief card (what BIG vs small words are, with the WANT… GO… PARK test and a Japanese line) on the song tab before ▶ and at the top of the Beat Machine.


## Dec 13 2026 — 📖 Clay comic 9: "Five-Year-Old Shiba" (Grade 9 · Help each other in a disaster?)
- Compound modifiers: a five-year-old child / the child is five years old, a red car / the car is red, no hyphen after
  -ly (a beautifully made cake). From the "Adjectives" doc (Compound Modifiers vs. Adjectives; Compound Modifiers And
  Adjectival Compounds; One-Bited Chicken). Grade check: G9 Unit 4 (past participle as modifier, reduced relative
  clause) is the noun-describing unit, so grammar reads "(G9 · Help each other in a disaster?)"; Unit 5 (relative
  clauses) was the other candidate. Kitsune's card "a five-years-old dog" (p2) is mute. Card: 3 pages with a hyphen table
  (sentence | before the noun? | hyphens? | Japanese) checked by the new COMPOUND rule. Voice list 42 EN / 44 JA.
- First MIXED look: the same clay cast in real photographed places (park with ginkgo trees, bakery café, red mamachari).
  Made by Claude in Flow (renbol2025, "Dec 10 - 20:39", Nano Banana 2.1) from docs/prompts/FIVE-YEAR-OLD-FLOW.md; the
  style block plus a panel needs < 2000 characters or the end gets cut. Fixes: p3 failed once (made again); Tsunagi's nose
  came out as a cone in p1, p2, p4, p6 (edited with Tsunagi-L-nose.png); p9 medallion plain (edited with the badge);
  p6 bike frame had faint lettering (edited away); the two chalkboards on the bakery shelves had chalk-like lines, painted
  plain dark in p2, p3, p4, p5, p7 (same pixels in all bakery panels). p10 came out in daytime light, not sunset (kept).
  Bubbles checked at 390×760, 768×1024, 1024×768, 1440×900 (p6: Hoot's bubble is wide so it stays above him on phones).
- Voices (13 Dec): 42 EN (claycomics-3a95ba93.mp3, Kokoro af_heart, Learning_Hub_Voices opened fresh from GitHub in
  Colab Pro, LINES_URL = raw claycomics.tsv) + 44 JA (claycomics-ja-e3b15251.mp3, Kokoro jf_alpha, one extra Colab cell
  doing what claycomics_ja.py does). Kitsune's "a five-years-old dog" (mute) is in neither pack.

## Dec 13 2026 — 📖 Clay comic 10: "Who Ate the Cake?" (Grade 9 · How do you choose your clothes?)
- Tense as "truth at a time", simplified for G9: every sentence has a speaking time, an event time and a viewpoint
  (Reichenbach's S, E, R), and the viewpoint is a camera. Simple past = the camera goes back to the event (yesterday,
  ago); present perfect = the camera stays now and looks back (now, just, yet); past perfect = E, then R (three
  o'clock), then S. From Renjith's "Semantic Perspective, Sense-1" doc ("Tense (Truth at a Time)", "More on Tense",
  "Reference Times", modals as possible worlds). No ready-made package: Claude wrote the script. Grade check: G9 "How do
  you choose your clothes?" teaches the present perfect with just / yet / for (Kitsune's "I have just made a new one",
  Kame's "Have you made a new one yet?"). Story: Kitsune eats Mayor Kame's birthday cake and confesses "I have eaten
  the cake yesterday!" (p2, mute); Tsunagi tries to stand on two chairs at once ("one camera can't stand in two
  places"); Kitsune bakes a leaning new cake. Card: 3 pages (the camera + a camera table checked by the new VIEW rule;
  S/E/R; Hanako "truth at a time", Japanese ta for both, might / could = another world). Voice list 45 EN / 46 JA;
  new kana readings for ate / have eaten / yesterday / now / just at the front of READ.
- All-clay look, one set (Usagi's kitchen). Made by Claude in Flow (renbol2025, "Dec 10 - 20:39", Nano Banana 2.1) from
  docs/prompts/TRUTH-TIME-FLOW.md, every panel with the cast sheet, Tsunagi-L-nose, Tsunagi-badge and the fixed p1 as
  ingredients. Fixes: p1 and p3 had a plain cream disc instead of the badge (Renjith spotted p1); both edited with the
  badge picture. All noses came out as the short L. Bubbles checked at 390×760, 768×1024, 1024×768, 1440×900.
- Voices (13 Dec): 45 EN (claycomics-ee3cea95.mp3, Kokoro af_heart, Learning_Hub_Voices opened fresh from GitHub in
  Colab Pro, LINES_URL = raw claycomics.tsv) + 46 JA (claycomics-ja-9a1b21d5.mp3, Kokoro jf_alpha, one extra Colab cell
  doing what claycomics_ja.py does). Kitsune's "I have eaten the cake yesterday!" (mute) is in neither pack.
- First Kling moving panel (13 Dec): p8 "Three o'clock" now has a loop (motion: true) where the wall clock's hands spin
  once and land back on three, so the reference time (three o'clock, between the eating and now) moves on screen. Made
  on Renjith's free Kling account with Kling 2.5 Turbo, Keyframes, p8 as first and last frame (25 credits). The free
  plan's two watermarks were covered with the still's own corners; encoded 960×536, 24 fps, crf 28 (47 KB).
- p8 back to a still (13 Dec, Renjith: the Kling clip was "not great"): motion removed and p8.mp4 deleted. The Kling
  recipe stays in docs/CLAY-COMICS.md for reference.

## 2026-12-13 · 🎵 Song Hub (Sounds tab, every grade)
- New `songhub` (src/arcade/games/songhub.tsx): all seven sung songs as big colourful cards (emoji, title, sound chips, style, one-line tip) — Big Beat, Tongue Zoo, Squeeze It!, See or She?, Riddim Drum, Dub Phonics, Y Groove. One tap opens the song's own game inside the hub (karaoke, lab, games), "← All songs" returns and pauses the audio; 🎲 Surprise me! picks one; the last song played gets a gold "▶ last time" badge (localStorage 'songhub-last'). 2 cards per row on phones. Add new songs to HUB_SONGS.
- Sounds tab tidy (14 Dec, Renjith: "as we have Song Hub, put all the songs under it"): the seven sung songs are no longer listed on their own in the Sounds tab — only 🎵 Song Hub. IN_SONG_HUB in meta.ts (filtered in pages/main.tsx); their GAME_META entries stay so direct links, trophies and the hub still work. New songs: add to IN_SONG_HUB and HUB_SONGS.

## 2026-12-14 · 🍌 Schwa Sneak Attack! (Song Hub, Grade 5+)
- New `schwa` (src/arcade/games/schwa.tsx), from the English folder ("Phonics, Cases": Schwa-Sneak Attack) and a follow-on from Big Beat. Dance-party song (112 bpm dance-pop/hip-hop, male + female singers + kids crowd): "shh…" = crouch and creep (screen dims), "SCHWA!/UH!" = JUMP UP (giant UH! flash, stage bounce), lazy uh = flop like a noodle, BIG beat = jump; 🧊 FREEZE in the bridge.
- 1 Party Song karaoke: a syllable card per word (BIG pink box for the stressed beat, sleepy 😴 boxes for the schwa, spelling with the lazy parts underlined, ❌ katakana "every beat the same"); sung syllables like buh-NA-nuh drawn big/small. 2 Schwa Spotter: what schwa is + 16 words (banana, panda, pizza, family, gorilla, lemon, pencil, sofa, zebra, tomato, computer, camera, seven, lion, koala, Canada). 3 Games: Find the Sneaky Schwa (tap the lazy syllables) and Lazy Small Words (tap the small words that become uh: a, of, to, the, and, can).
- Song: scripts/colab/songs/schwa.json, take 1 (seed 7, made on an L4 at 5 am — the night before only T4s were free) chosen by Renjith → public/schwa/song.mp3/json; take 1 shouts "SCHWA!" for the first jump and sings the chorus 4 times; 43 pinned lines (AT_1). In the Song Hub (first card) and IN_SONG_HUB, not listed alone in the Sounds tab.
- Panel 7 update (14 Dec, Renjith asked for a video-replay explanation and more weight on adverbials): kept the two-chair
  gag and added, by one Flow edit, a little floating clay TV beside Gama-chan playing a sepia replay of Kitsune eating
  the cake (p5 as the reference). New lines: Gama-chan "Look at the replay! Yesterday: I ate it." / Tsunagi "Have eaten
  keeps me now. I can't stand on both chairs!" / Kitsune "So, looking back from now: I have eaten it." + a tip caption
  (yesterday, ago → I ate it; just, already, yet → I have eaten it). Claude advised against labelling the present
  perfect's event time "yesterday" (E is "before now", unpinned), which would have taught the p2 mistake. The panel's
  text was cut twice so the TV stays clear on phones (the panel crops its sides on narrow screens). The three old
  Japanese p7 clips were taken out of index.json (Japanese voices are keyed by position, not text) so the new lines get
  recorded. Card page 4 "Time words pick the tense": Renjith's A / B / C table (finished past → past; connected to now →
  present perfect, plus for / since; open or closed → it depends: this week, today, this morning), with notes on
  recently / just with the past. New TIMEWORD test rule.
- Voices for the panel 7 / card page 4 update (14 Dec): 10 EN (claycomics-e7c98780.mp3) + 10 JA (claycomics-ja-78af0af8.mp3).
  Note: Japanese voice keys are by position (ja <comic> p7 0…), and the Voice list repair bot merges every old version
  of index.json (newest wins), so deleting a stale key does not stick: re-record the changed line instead, and the new
  pack wins. Video test (14 Dec): one 8 s Flow clip ("Omni 1.2 Flash", 720p, 24 credits) from the new p7 as start
  frame: the camera pushes into the little TV until the sepia replay of Kitsune eating the cake fills the screen.
  Clean result, characters on-model. Not in the app yet.
- Card page 5 + panel 7 loop (14 Dec, Renjith: "add the diagram on card page 5 with a small slider … changes the
  adverbials … and tenses above and below the slider", "English sentences change … with tense words like have, ate,
  had marked clearly", "keep playing in the TV … with a pointer from Gama-chan"). New TimeSlider: a timeline with NOW
  and the comic's camera (📷 goes back for a finished time, stays at NOW for one that reaches now, stands at three
  o'clock for the past perfect); 12 stops from "in 2019" to "this week", moving toward and past NOW; above the slider
  the time word and its group, below the sentence with have / has / had and the verb form coloured, the time word
  underlined, the tense, and the Japanese; 🔊 plays it. The reader's ← → and swipes no longer reach the slider. Panel 7:
  Gama-chan now points at the TV with a pointer stick (Flow edit), and the panel is a moving panel: a 4 s Flow loop
  (12 credits) where the replay plays on the TV and Gama-chan taps it (p7.mp4, 86 KB).
- Voices for card page 5 (14 Dec): 15 EN (claycomics-c38f044f.mp3) + 15 JA (claycomics-ja-f8534f10.mp3): the page's
  three lines and the twelve slider sentences.

## 2026-12-14 · ⛰️ Ma-Ma-Mountain! (Song Hub, Grade 5–6)
- New `mountain` (src/arcade/games/mountain.tsx): a summer funk-dub party song for hard NH5–6 words (mountain, vegetable, chocolate, strawberry, Wednesday, February, favorite, library, restaurant, world, girl). The idea is "clap the beats": katakana adds sounds (マ・ウ・ン・テ・ン = 5), English has fewer beats (MOUN-tn = 👏👏). Each word is stuttered first (veg, veg, vegetable!), then said whole.
- 1 Party Song karaoke: a clap card per word (English beats as boxes, clap dots that light up in turn, the katakana crossed out with its sound count) and move prompts (⛰️ make a mountain, 🧗 climb, 👏 clap N, 😋 rub your tummy, 💃 twirl, 🐢 slow motion, 🚀 FAST!). 2 Word Gym: hear a word, 🐢 slow clap, a tip for the hard part (EN + JA). 3 Games: Clap Count (1–4 claps), Katakana Trap (English way vs katakana way), Speed Twister (30-second listen-and-tap race).
- Song: scripts/colab/songs/mountain.json, take 1 (seed 7, L4, 14 Dec morning; the reference vibe was a breezy summer funk party, sound-alike style only) → public/mountain/song.mp3/json. Take 2 ended in a long mountain loop and take 3 mixed up the words. Take 1 sings a short first chorus, dub stutters "M-m-m-m-mountain!", the favorite line twice, "girl, girl, girl…", "la, la… mountain" after FAST!, and three "up, up, up" endings (no outro line); 36 pinned lines (AT_1). Whisper heard "February" as "fender" — check it by ear. Listed in the Song Hub only (IN_SONG_HUB).

## Dec 14 2026 — 📖 Clay comic 11: "Some of Them" (Grade 8 · How can we make a good presentation?)
- Scalar implicature for G8, picked by Renjith (#4 of six topics from his English Folder index: Semantic Perspective
  and Logical Forms tabs). Words stand on ladders (some → most → all, good → better → the best, warm → hot); the lower
  word hints "not the higher one", but that is a hint you can take back, not a promise (Grice 1975, cancel test).
  Story: Kitsune eats all ten of Usagi's picnic melon pans and says "I ate some of them"; Mayor Kame holds court on
  the steps of Tsukuba Center; Hoot's ladder of melon-pan stacks; Kitsune flatters Kame ("your speech was good!" →
  "Only good? Not the best?!"); verdict "you told the truth, but not the whole truth"; Kitsune bakes twenty; picnic
  under Mt. Tsukuba. Card: 3 pages, with a ladder table checked by the new LADDER rule.
- First mixed look, as Renjith asked ("make the background, objects real… clay characters in Tsukuba"): the clay cast
  as stop-motion puppets photographed in real places — a bakery (p1–p3, p9), Tsukuba Center's sunken stone plaza and
  cascade (p4–p8), a park with Mt. Tsukuba (p10). Made by Claude in Flow (renbol2025, Nano Banana 2.1) from
  docs/prompts/SOME-OF-THEM-FLOW.md; every Tsunagi panel had the nose and badge pictures as ingredients, and every
  Tsunagi came out with the badge. Downloaded as one tar (one Save click).
- Bubbles placed in one row per panel where possible, because three stacked bubbles crowd a phone; p2's "Only some?
  Phew!" sits over Tsunagi with no tail, and Kitsune's "Yes, Your Honor..." in p8 was cut (her lowered head says it).
  Checked at 390×760, 768×1024, 1024×768, 1440×900. Seen in passing (not this comic): on a 390 px phone the last panel's
  Replay / Close row makes the frame wider than the screen in every comic.
- The txrush heading / rails tests time out at 5 s on the slow build box with or without this change.
- Voices (14 Dec): 41 EN (claycomics-3169276d.mp3, Kokoro af_heart, LINES_URL = raw claycomics.tsv) + 41 JA
  (claycomics-ja-1a45d4a8.mp3, Kokoro jf_alpha, an extra Colab cell doing what claycomics_ja.py does). That cell needed
  `python -m unidic download` first this time (fugashi found no MeCab dictionary).

## Dec 14 2026 — 📱 Comic reader: last panel no longer wider than a phone
- On the last panel ↻ Replay + Close replace ▶, and on a 390 px phone ◀ + ten dots + both buttons were wider than
  the screen, so the whole reader slid off the right edge (every comic). Under 600 px the dots may now shrink and wrap,
  on the last panel they make two even rows of five, and the end buttons are tighter. Under 360 px (iPhone SE size)
  the title row's tool buttons are smaller too; it overflowed by 10 px. Measured with Playwright: the reader now ends
  inside the screen at 320×640, 390×760, 844×390 and 1440×900.
- "Some of Them" p10: the tip caption is shorter ("Tip: some hints 'not all'. Say all when it's all!") because on a
  phone it covered Mayor Kame's bubble. Its Japanese is re-recorded through the new REDO_JA list in
  scripts/voice-claycomics.ts (empty it once merged).

## Dec 14 2026 — 📖 Clay comic 12: "The Question You Can't Ask" (Grade 9 · A Rakugo Performer from the UK)
- Syntactic islands, Renjith's pick from the six (the nerdiest, for strong G9 classes). Question words are little
  climbers: they jump to the front (What is Kitsune eating?), and is / does / did jump in front of the subject. Inside
  Do you know …? the climber stops early and nothing else jumps: Do you know where she lives? (the G9 indirect question).
  Some places are islands a climber can never leave: "and" (Dango and what? is fine; "What are you eating dango and?"
  is impossible and is p2's mute line) and a question inside a question (John Ross 1967). Card: 3 pages, with a climber
  table (where / what / when / who / where / how much) checked by the new INDIRECT rule; page 3 covers echo questions
  ("You ate what?") and Can you tell me …?. Japanese question words "stay at home", which is why English feels upside down.
- Story: Kitsune hides Mayor Kame's sakura mochi behind dango ("Dango and what?"); Hoot shows the climbers on the
  stepping stones; Kame learns to ask "Do you know where my mochi is?"; Shiba finds the leaf; Kitsune escapes to the
  tiny island ("You can't ask me anything!" / "Islands stop question words, not mayors."); Hoot ends it as rakugo.
- Mixed look again: a real Tsukuba park pond with stepping stones and a tiny grassy island, plus tiny yellow clay
  climbers with red backpacks (no letters on them). Made by Claude in Flow from docs/prompts/ISLANDS-FLOW.md; p1 was the
  place ingredient for the rest, and every Tsunagi panel had the nose and badge pictures. All ten were kept as made.
  Bubbles checked at 390×760 and 1440×900; p3's two Hoot lines became one bubble so the phone view is not crowded.
- Voices (14 Dec): 41 EN (claycomics-d9f57503.mp3) + 42 JA (claycomics-ja-de565c67.mp3: the 41 new lines and the
  re-recorded "Some of Them" p10 tip). REDO_JA is empty again.

## Dec 14 2026 — 📖 Clay comic 13: "The Walking Tree" (Grade 9 · Help each other in a disaster?)
- Present participles, made from Renjith's own article "Mastering Present Participles". -ing means doing, active, at
  the same time; only one verb tells the time ("walked"), the -ing words ride along (Gama: "Like a train!"); three jobs
  (part of a tense / describes a noun: "The girl dragging the bag is Usagi.", matching the unit's "The woman smiling in
  a kimono is Taylor." / adds an action: "She walked home, dragging her bag."); falling vs fallen; who is walking?
  ("Walking down the street, the tree fell!" is p7's mute line; p8 shows the imagined walking tree; Gama fixes it:
  "Walking down the street, I saw a fallen tree!"). Usagi's "Like nagara in Japanese, too!" links to 〜ながら.
  Card: 3 pages; the -ing table is checked by the new PARTICIPLE rule.
- Unit: in units.ts the -ing/-ed-after-a-noun key sentences are G9 Unit 4 "Help each other in a disaster?" (which
  also has the indirect questions). Note: "A Rakugo Performer from the UK" (used for "The Question You Can't Ask" at
  Renjith's request) is Grade 7 Unit 6 in units.ts; raised with him, not changed.
- Mixed look: a real ginkgo avenue in Tsukuba in late autumn (p1–p6, p8, p10) and a real bus shelter in the rain (p7,
  p9). Made by Claude in Flow from docs/prompts/WALKING-TREE-FLOW.md; all ten kept as made. Bubbles checked at 390×760
  and 1440×900; p8's Hoot line and p10's tip were shortened for the phone, and their voices re-recorded.
- Voices: 39 + 2 EN (claycomics-c29b7f57.mp3, claycomics-ff53d957.mp3) + 40 + 2 JA (claycomics-ja-b900e8b5.mp3,
  claycomics-ja-f5aba5d7.mp3). Made in Colab while Renjith was away: the runtime had restarted, so the Drive step (it
  needs his click) was skipped with OUT=/content/out, and the voice lists were read from temporary branches
  (walking-tree-voices, walking-tree-voices-2; deleted afterwards). Downloads from the app's browser need a Save click
  on his computer, so the zips waited for him.

## Dec 14 2026 — 🈁 Japanese "pictures" stay inside their boxes (Daily Challenge and every game)
- Renjith's screenshot: Daily Challenge, Grade 9 (also Grade 8), "Listen and choose.": コーナー / 今まで、かつて /
  もちろん / もう、すでに ran far outside the answer boxes. Cause: Grade 8–9 words with no picture use their Japanese as
  the picture, but `Pic` (components/ui.tsx) only treated text starting with a Latin letter, digit or ¥ as text, so
  Japanese got the emoji style: emoji size (up to 5.2rem), one line that never wraps. sentences.tsx and picgallery.tsx
  had the same test.
- New `lib/textpic.ts` (isTextPic, isJaPic, tested in textpic.test.ts): Japanese is text, and gets an extra .u-ja class.
  arcade.css: .u-ja wraps after 、 or between words (word-break:keep-all, overflow-wrap:anywhere for long words), is never
  wider than its box, and has one readable size everywhere (the doubled class beats each game's emoji size); answer
  buttons, the big question picture, odd-one-out and Criss Cross question pictures get bigger sizes.
- Checked with Playwright at 1280×720, 1920×1080, 768×1024 and 390×760: every answer box and card type keeps the text
  inside (コーナー, 今まで、かつて, もちろん, もう、すでに, 環境, 経験、体験する, 意思を伝え合う、通信する).

## Dec 14 2026 — 🎬 Memory Movie Director (Grade 6, NH Elementary 6 Unit 7 My Best Memory, Activities tab)
- New stand-alone page `public/moviedir/index.html` (+ `lines.js`, every word list and voice line), framed by
  `MovieDir` in `src/arcade/games/shapeact.tsx`; registered in meta.ts, actfit.ts (Grade 6–7, ⭐ first pick for
  “best memory / we went to”), howto.tsx (`clayart/howto/moviedir-1..3.webp`), howto-extra.ts, help.tsx, gamemusic.tsx.
- What students do: cast 1–3 clay kids (6 kids, 3 boys + 3 girls; 2 hairstyles × 4 outfits = 48 Flow pictures in
  `art/cast/<kid>_<a|b>_<0..3>.webp`; 0 hoodie, 1 sports-day gym clothes, 2 yukata, 3 winter), then build 4 scenes.
  Each scene is one target sentence and the sentence fills itself from what they drag in:
  1 “My best memory is ___.” (8 memories) · 2 “We went to ___.” (12 real-place Flow photos in `art/bg/`) ·
  3 “We ate ___.” (12 clay foods, first two dragged go in the sentence) · 4 “It was ___.” (8 feelings → screen effect).
  Plus 12 clay props, 4 camera moves (still, zoom in, pan, tilt down), 4 cast actions, flip / size / clothes per item.
- 🎙️ Each line can be recorded in the student's own voice (MediaRecorder, max 7 s, kept only on the tablet);
  otherwise the Kokoro clip plays. ⚙️ “Record our voices: No” hides the mic for schools that don't allow it.
  The Hub's ClayFrame iframe now allows `microphone`.
- 🍿 Premiere on one canvas: film-leader countdown, title card, 4 scenes with camera move, clay "boil", hop-in,
  karaoke subtitles in the black bar, effects, The End, rolling credits. Then 🏆 Film Festival (6 awards), a third-person
  Retell card (“Ken’s best memory is the school trip. They went to …”) and the 4 stills. 💾 Save as a video
  (canvas + sound → mp4/webm), 🍿 Class Theater (IndexedDB on the tablet), ▶ sample movie by Tsunagi Studio.
- Rules kept: feet always above the film's bottom bar (FLOOR 628; the studio shades the bars), contact shadows,
  perspective scale by depth, sports ground → gym clothes, festival → yukata, ski slope → winter clothes automatically.
- Voices: 111 new Kokoro af_heart lines (packs `moviedir-97a975ea.mp3`, `moviedir-d952cc31.mp3`), Whisper-checked with
  `scripts/voice-onnx/checked.py`; list made by `node scripts/voice-moviedir.mjs`. Test: `moviedir.test.ts`.
- Flow project “Dec 14 - 20:30” (renbol2025 / u/1, Nano Banana 3). Checked with Playwright at 1280×720, 1024×768,
  760×390 and 390×760; recording with a fake mic, video export (h264 mp4) and the Theater all worked.

## Dec 14 2026 (later) — 🎬 Memory Movie Director 2.0: poses, a real table, close-ups, Mystery premiere, TV Film Festival
- **Poses** (Flow edits of each kid's sheet): sit on a stool with chopsticks, cheer (jumping, arms up), lie on the tummy —
  `art/cast/<kid>_<a|b>_<0..3>_<sit|cheer|lie>.webp` (144 new). Same head size as standing: sit ×0.95, cheer ×0.90, lie ×0.47.
  Cast tab → Pose, or the 🧍 button on a selected kid.
- **Furniture** `art/set/table|stall|blanket.webp` (modern oak table, festival stall, picnic mat). Each has its top mapped
  (`SETS[id].top`); food dropped on it snaps on (u, v on the top), moves with it, gets a contact shadow and real size
  (`CM` sizes, a bowl of ramen ≈ 20 cm next to a 145 cm child), no pile-ups. Scene 3 opens already set: table indoors,
  stall at the festival, picnic mat outdoors (`EAT_AT`); kids sit behind the table / stand behind the stall / lie on the mat.
- **New Flow food and props** without sticker outlines, seen from the table's angle (replaced `art/stick/*`).
- **Feel real:** clay layer tinted by each photo's light (`TINT`, stronger at night and in the aquarium); steam over hot
  food and a glitter on shaved ice / ice cream; squash "plop" when things land; soft sounds for each place (waves, birds,
  temple bell, festival drum, wind, bubbles, crowd) under the music.
- **Premiere:** while a line is spoken the camera cuts to a close-up of the star, who moves with the voice (AnalyserNode).
  🤫 **Mystery premiere** (`opt.mystery`): the film holds before each line, “What’s the line?” card, the class says it,
  🔊 Reveal plays it with the subtitle.
- 🏆 **Class Film Festival (TV)** — no database: each tablet's 📤 Send to the TV draws the movie as one QR code
  (`packMovie`, ~500 chars; `vendor/qrcode.js` MIT); the TV page reads it with the camera (`vendor/jsQR.js`, Apache-2.0)
  or adds 🍿 movies saved on that device. Plays every film (⚙️: model voice / live voices / mystery), 👏 clap-o-meter
  (5 s of microphone; buttons if no mic), then a podium ceremony with confetti. ClayFrame iframe now allows `camera`.
- 5 new Kokoro lines (pack `moviedir-fbacfd1e.mp3`). Checked with Playwright: table, stall and picnic scenes, close-ups,
  mystery hold/reveal, QR pack → QR → jsQR → unpack round trip, festival → clap meter → ceremony; 4 screen sizes.

## Dec 15 2026 — 🎬 Memory Movie Director 2.1: fixes from the class test (Renjith's 12/25 notes)
- **Names start blank.** The director name was saved on the tablet (`moviedir.director`) so the next pair saw "Momo".
  Every new movie now starts empty; saved 🍿 movies still keep their own names.
- **Scene 1 is the classroom** (`art/bg/classroom.webp`, Flow; `PLACES` appended at the end so old QR codes still open):
  "Unit 7 · My Best Memory · a film by …" and today's date drawn in dusty chalk on the board (`chalkBoard`), the kids
  standing on both sides of the board. Choosing the memory no longer sets a photo (school trip ≠ always Kyoto).
- **A real class:** the classroom photo (Flow edit) has clay classmates at their desks seen from behind, the clock at
  10:10, an illustrated Tsukuba map (Mt. Tsukuba, rocket) by the door, and a clay Renjith (the ALT, from his photo)
  standing in the front-left corner, arms folded, listening. `classroom_front.webp` is the class cut out (difference
  from the empty room); clay standing behind them (`FRONT.y`) has its legs hidden by their heads, so the presenters
  stand *in* the room. In the classroom the cast is drawn ×0.72 (`ROOM_S`) and stands by the board, clear of the ALT.
- **Group directors:** the box takes "Ken & Yui" or "Team Sakura"; 👥 *We all directed it* fills in the cast names
  ("Haruto, Yui & Sota"). Left empty with 2+ kids, the group is the credit. The chalk credit shrinks to fit.
- **Places follow scene 2.** Picking "We went to …" fills scenes 3–4 and keeps them in step when it changes
  (`bgAuto`); a photo picked by hand in scene 3 or 4 stays.
- **Food sentence:** each food once, up to three, in menu order — "We ate ramen, sushi, and takoyaki." Every
  one/two/three-food sentence now has its own Kokoro clip (no more tablet TTS fallback); credits list foods once.

## Dec 15 2026 (later) — 🎯 Activities: only each unit's own; 🎬 Movie Director 2.2
- **Activities per unit** (`src/arcade/data/unitActs.ts`, test `unitacts.test.ts`). Renjith found many irrelevant
  activities in every unit (the tab filtered by grade only: 1,756 activity cards across 63 units). Now every unit lists
  only the activities for ITS key sentences, best first (first three ⭐): 193 in all, 0–5 per unit. Alphabet units show
  "This unit's practice is in the Games tab". The teacher "Show all" button is gone for listed units. Shared activities
  whose examples were per grade now take the unit's own (`UNIT_LINES`: Say It Like, Zoom Detective, Spyfall, Haunted
  House, Alibi, Advice Hotline, Class Feud with answer cards, Name the Monster frames; `UNIT_TWIN` for Find Your Twin);
  Secret Strike / Janken Steal use only the unit's own questions when it has 4+. A unit not in the list falls back to
  the old grade fit. Escape Room moved to 中3 U5 (relative clauses), its clue grammar.
- **Movie Director 2.2:** calmer clay — no stop-motion tilt, smaller bounces, smooth (not 12 fps) motion; 🎤 one line
  each — with 2–3 kids, scene i is said (and recorded, and close-upped) by kid i (`spkOf`); 👏 the clay ALT
  (`art/alt/alt_fold|clap|thumb.webp`, Flow from Renjith's photo, second Google account after the first hit its limit)
  stands in the classroom corner in scene 1 and, after the last scene, the camera moves in: he claps, "Great job,
  everyone!", thumbs up (⚙️ can turn it off); 🖼️ Movie poster — an A4 PNG with the title, a big still, three small
  scenes, cast, director, the ALT's review and the TV QR code; Print or Download. The classroom photo no longer has
  the ALT baked in (he is a sprite, drawn behind the seated class).

## Dec 15 2026 (evening) — 🎬 Movie Director 2.3 (Renjith: 18/25)
- **Fix:** a feeling's effect (e.g. "wonderful" bubbles) kept floating into the next movie and into other scenes: the
  studio preview effect is now always the current scene's own (`fxOf`).
- **Eating:** a food stall is the default for scene 3 everywhere (table in the aquarium, classroom and stage; the
  picnic mat in Things). Kids stand in FRONT of the stall at its sides, like customers (`standAtStall`). On the picnic
  mat only the star lies down; friends sit beside the mat.
- **Places that move:** fireworks over the summer festival, bubbles in the aquarium (unless a feeling effect is chosen).
- **🙋 Question time** (after the premiere): a classmate in the classroom raises a hand and asks about the film in the
  Kokoro voice ("Where did you go?" "Who did you go with?" "What was your favorite food?" …); the directors answer
  live in 10 s, then 👂 hear a model answer built from their own film. 6 new Kokoro lines.

## Dec 15 2026 (night) — 🎬 Movie Director 2.4: a real day out
- **Not floating:** in the classroom the presenters now stand on the floor just in front of the first row (y 534–542),
  their legs behind the seated class — before, their feet were above the floor line, in front of the wall and door.
- **Default places for every scene:** 1 the classroom, 2 their own place, 3 a new **food park** (`foodpark`, Flow: an
  open park with yatai stalls, the kids stand at a picnic table in the middle), 4 a new **cheering classroom**
  (`classclap`, Flow edit: the class claps and cheers; `classclap_front.webp` cut-out; the clay ALT claps / thumbs up).
  Scenes 3–4 no longer copy scene 2's place (they still can be changed). PLACES appended at the end (old QR codes work).
- **Blackboard date:** the day and date in words, from the tablet's clock ("Tuesday, December 15").

## Dec 15 2026 (afternoon) — 🎬 Movie Director 2.5: solo or group
- Renjith asked: is it individual or a group activity? **Both:** one student (the ⭐ star) alone, or a group of up
  to 3 (star + 2 friends). The cast screen now says so: "⭐ You + up to 2 friends" with a live hint — solo film:
  "**I** went to… **I** ate…"; group film: each friend says one line, "**We** went to… **We** ate…".
- **I / We:** scenes 2–3 say "I went to / I ate" when the star is alone, "We …" with friends (`subj`); the retell
  card says He / She / They. 302 new Kokoro "I …" lines (all places, every 1–3 food combination).
- **"Quiet on the set!"** (a film-set call for silence before filming) replaced by the clearer
  "Lights, camera, action!" with a Japanese toast (さつえい スタート！).

## Dec 15 2026 (evening) — 🎬 Movie Director 2.6: fair groups + a full-screen finale
- **Solo by default, groups all equal** (Renjith: "the ⭐ makes one student stand out"). The cast screen opens on
  🎬 **My film** (one child, their own memory, all four lines, "I …"). 👥 **Our film** is for a memory the class shared
  (school trip, sports day): 2–3 children, seats "Cast 1, 2, 3", no star anywhere (name tag, seats, credits), each
  says a line ("We …"), and the opening line goes to a different child each film (`movie.lead`). Old saved movies
  pick their mode from their cast. Teacher plan text updated.
- **Finale fills the screen:** the film big on the left (2 × 2 or 4 across, whichever is bigger — `fitStills`),
  retell and awards (3 across) on the right, all 8 buttons in one row; text sized by the screen (vw + vh). Before, on
  Renjith's 16:10 laptop it sat in the top half with tiny text.
- **Explained to Renjith:** 🍿 Save to the Theater = this tablet only (IndexedDB, with the kids' recordings); 📤 Send to
  the TV = a QR code the TV laptop's camera reads into its Film Festival (that browser only, no server, no recordings).
  Ideas 1–3 (living backgrounds, faces + speech bubbles, red-carpet premiere) wait until he is back with Flow.

## Dec 15 2026 (night) — 🎬 Movie Director 3.0: the class decides + things to play with
- **🗳️ Live class vote** (Renjith: "I shouldn't rate my own movie"). The self-awards card is replaced by "The class
  decides!". Lobby → 🗳️ Class vote: the teacher's TV opens a room (4-digit number) and shows a live board; each
  group's finale → Join the class vote → type the number: their team joins and they star every OTHER team 1–3 ⭐ on
  🗣️ clear voice · 👄 pronunciation · 🙌 gestures · 🎨 creative film · 🤝 teamwork/effort (Renjith's criteria);
  🏆 Show the winners names the best team per criterion. Supabase (project evtzpttsqccfazdgwyhu): tables md_rooms /
  md_films / md_votes with RLS on and no policies, used only through SECURITY DEFINER functions md_open, md_join,
  md_vote (scores checked 1–3, one vote per tablet per film, editable), md_results; rooms deleted after a day; limits
  500 rooms, 40 films, 3000 votes. Only numbers, team names and stars are sent — no pictures, no recordings.
  Record: `supabase/migrations/20261215120000_moviedir_class_vote.sql`.
- **📷 My own photo** — as a scene background (Places → "Use my own photo", with "Where is it?" for the sentence) or
  a photo sticker (✨ Fun). Shrunk on the tablet and kept only in that movie on that tablet (memory / the tablet's
  Class Theater); never uploaded to Lovable or Supabase. A film sent to the TV by QR carries the place name, not the
  photo.
- **➕ My own scene** — up to 2 extra scenes (5–6) with any English sentence the students write; it plays in the
  premiere (their recording, else the tablet voice), the stills and the QR.
- **✨ Fun tab** — 💬 speech bubbles (own dialogue; quick words Wow!/Yummy!/Look!…), 😀 emoji stickers, 🔊 sound
  stickers that play in the film (applause, drum roll, ta-da, boing, whoosh, sparkle), 🎨 filters (old film, night,
  dreamy, comic), 🌦️ weather (rain, snow, petals, leaves, twinkles, bubbles).
- **🌿 Living backgrounds** — cherry petals (Kyoto, Nara, food park), maple leaves (Nikko), sea sparkles
  (Miyajima, Okinawa), birds (Fuji, Tsukuba, camp, Tokyo), fish shadows (aquarium), sunbeam dust (classroom).
- **🎞️ Red-carpet arrival** — the premiere opens on a Flow red carpet; the cast walk towards the camera, flashes pop,
  the marquee reads MY BEST MEMORY · a film by … (⚙️ can turn it off). 7 new Kokoro lines.
- Not done: kids' face expressions (would need ~48 Flow edits per face).

## Dec 15 2026 (night, later) — 🎬 Movie Director 3.1: My film = one director, up to 3 characters
- Renjith (after re-reading the idea): the children make a film, they are not the film. So **🎬 My film** (default) is
  one student's film: the ⭐ star plus up to 2 friends are clay *characters* (seats ⭐ Star / ＋ Friend), and the
  director says every line ("I went to…" alone, "We went to…" with friends; no 🎤 line chips, no line sharing).
  **👥 Our film** stays the equal group mode (Cast 1–3, no star, one line each, 👥 We all directed it). Switching
  mode no longer removes characters. The mode now travels in the TV QR (4th packed field).

## Dec 15 2026 (night, 20:00) — 🎬 Movie Director 3.2: polish from Renjith's review
- **Director wording follows the mode:** My film "🎬 Director — that's you! (監督は あなた)", placeholder "Your name";
  Our film "🎬 Directors — your group", placeholder "Ken, Yui & Sota · or Team Sakura".
- **Photo upload and full screen:** the browser leaves full screen when its file picker opens (it can't be stopped),
  so after a photo is chosen a big "⛶ Back to full screen / 全画面に もどる" button appears; one tap puts the Hub's frame
  back in full screen (the iframe's tap counts as the user gesture for the parent).
- **Fun tab looks professional:** one clean tile style (`.funTile`) for stickers (4 across), sounds, filters and
  weather (3 across, emoji over label over Japanese, chosen = gold); headings with Japanese on its own line; photo
  buttons as wide dashed cards. The orange blobs were the `.big` button class leaking into the icons.
- **Emoji on the scene are solid:** they were drawn with a half-transparent fill left from earlier drawing; now full
  colour with a soft shadow, using the colour-emoji fonts.
- The ➕ own-scene box in the film strip is slimmer so 🍿 Premiere always fits.

## Dec 15 2026 (night, last) — 🎬 Movie Director 3.3: world-class places, “We enjoyed ___ing.”, no photo upload
- **📷 Photo upload removed** (it kept leaving full screen on tablets). Old films that had a photo still show the place name.
- **🏞️ 14 new Flow places** (Nano Banana, 16:9, empty ground in the middle for the kids): school sports ground with
  tents and flags, the national stadium, a concert hall with organ, an open-air music festival at dusk, a riverside
  fireworks festival, a shrine festival with lanterns, a mountain lake, a mountain trail above a sea of clouds, a ski
  resort, a snow festival at night, a zoo, a science museum with a dinosaur, an amusement park, a snowy hot-spring
  town. Each has its own living background (birds, snow, fireworks, glints, motes, stars) and the right clothes
  (sports kit, yukata, winter).
- **✨ Places for your memory first** — the Places tab shows “For our sports day” (etc.) first, then “More places”.
- **🎉 What did you do there?** (scene 2, optional): 40 activities from Let's Try / NH5–6 verbs — running the relay,
  tug of war, dodgeball, playing the recorder, watching the fireworks, catching goldfish, hiking, fishing, making a
  snowman, watching the animals, walking my dog, riding a roller coaster… The memory's own ones come first (➕ More
  for the rest). The line becomes “We went to the stadium. We enjoyed running the relay.” Retell: “They / He / She
  enjoyed … his / her dog.” Two Kokoro clips are joined into one for the premiere and the video. 222 new Kokoro lines.
- **🎒 Things tiles**: picture no longer under the label; English name + Japanese (soccer ball / サッカーボール).

## Dec 15 2026 (night, very last) — 🎬 Movie Director 3.4: eat where the memory was, things that write sentences
- **Curry and rice** is one dish, so with other food it gets a comma: “We ate ramen, and curry and rice.” /
  “We ate ramen, curry and rice, and sushi.” (Oxford comma). 134 Kokoro lines remade with the pause after the dish.
- **🍽️ Scene 3 matches the memory** (until the student picks a place): ski trip → a lantern-lit restaurant in a snowy
  town; summer festival → food-stall street at night; school trip → Kyoto tatami room with a garden; music festival →
  school lunch room; family trip → family restaurant; sports day → picnic on the sports-ground lawn; summer camp →
  campsite kitchen; field trip → the food park. All 7 Flow photos have an empty floor in the front middle and no
  people, so our clay table/stall/mat stands there naturally.
- **🍵 Low table (ちゃぶ台)** for the tatami room and the snowy-town restaurant: the kids sit on the floor behind it
  (drawn from the waist up, no stool).
- **🎒 12 new clay things** (Flow, cut from magenta): dog, bike, fishing rod, tent, drum, snowman, skates,
  snowboard, binoculars, shopping bag, jump rope, tug-of-war rope — plus 22 sticker things (frying pan, piano,
  microphone, medal, megaphone, giraffe, fish, temple gate, roller coaster, fireworks…).
- **✍️ Every thing writes its sentence** in scenes 2–4: drop the dog → “I enjoyed walking my dog.” (toast + American
  voice). Scene 2 “We went to …. We enjoyed ….”, scene 3 “We ate …. We enjoyed ….”, scene 4 “We enjoyed …. It was
  fun.” A chosen activity chip wins over the things. The retell changes it to They / He / She … his / her dog.

## Dec 15 2026 (night, 3.5) — 🎬 Movie Director: Bring to front / Send to back, even marquee bulbs
- **⬆️ Bring to front / ⬇️ Send to back** in every thing's toolbar (like Word): a dish behind a child or a table comes
  forward in one tap. Food on a table stays on it (it moves front/back among the dishes there). Saved in the QR.
- **Tap again = the thing behind**: a second tap on the same spot selects what's hidden underneath.
- **💡 Lobby marquee bulbs** placed evenly all round the rounded frame (the CSS dot grid missed the left side and corners).

## Dec 16 2026 (morning) — 🎬 Movie Director 3.6: fast on slow networks, sharper poster, activity things
- **⚡ Faster loading** (measured with Chrome on simulated slow 4G, 1.6 Mb/s, 150 ms):
  before — the lobby waited for every voice pack and picture: **36.7 MB, 180 files, ~3 min** of downloading
  (the doors opened at the 20 s safety timeout while it was still going). After — **lobby ready in 3.3 s, 0.5 MB**;
  the sample film starts **5.9 s** after the tap (1 MB); the studio's Places tab **0.8 s** (80 KB of thumbnails).
  How: the film's 915 Kokoro lines are cut into one ~15 KB file each in `public/moviedir/voice/`
  (`python3 scripts/moviedir-voice-split.py` — re-run after making new lines), fetched only when a line is said and
  prefetched just before a film plays; backgrounds resized to the stage (1280×720), every picture under 200 KB
  (backgrounds 7.4 → 5.0 MB); Places tiles use 320 px thumbnails (`art/bg/t/`); hidden pictures load lazily.
- **🖼️ Poster at 300 dpi** (2480×3508 JPEG): crisp text, the script on its own lines at a readable size (it used to
  shrink to 18 px on one line), a darker panel behind it, the full date.
- **🏂 Tapping an activity puts its thing on the set** (snowboarding → the clay snowboard, dancing → 💃 …); choosing
  another swaps it.
- **(3.6.1) Things stand still**: the gate, dog, piano… stickers no longer bob, and clay things on the floor no longer
  hop; only the cast move. A thing put in by an activity stands on the ground, not in the air.
- **(3.7) A clay thing for every activity** (Renjith: “for hiking, why this school bag?”). 20 new clay things from
  Flow: hiking rucksack, running shoes (logo painted out), ball, megaphone, pom-poms, microphone, keyboard,
  sparklers, water yo-yo, yukata, swim ring, frying pan, telescope, snowballs, fish bowl, map, shrine gate,
  roller-coaster car, hot-spring bucket, red-and-white cap. `DO_PICK` in index.html names each activity's thing; the
  randoseru no longer stands for hiking. The emoji “More things” stickers are gone, so every Thing is clay (one art
  family); old films with them still play. Test: every activity has a clay thing with its art.

## 2026-12-17 · 🦘 Y Jump Party! (Song Hub, every grade)
- New Song Hub card `yjump` (src/arcade/games/yjump.tsx + test), added next to Y Groove (Y Groove is unchanged). /j/ Y words: yellow, yo-yo, yummy, yogurt, yak, yawn, yell, yard, yarn, yes, yeah, you're.
- Song: Google Lyria 4 in AI Studio (renbol2025), funk-pop 123 BPM, 100 s, with a real FREEZE silence (~73 s) and JUMP drop → public/yjump/song.mp3. The lyrics sing "Y Groove, all day!"; the card is called Y Jump Party! so the two songs don't clash.
- Pictures: 12 Google Flow images (Nano Banana 3, images only, 0 credits; project "Dec 17 - 20:10" on renbol2025) → public/yjump/*.webp, one per lyric line (standup, bigy, yoyo, yogurt, yak, yes, jump, lion, yell, yarn, star, freeze). yell.webp was remade: in the first version the far-away friend was tiny and had no face.
- Stage: big picture per line (pulses on the beat), Y words in white chips, kids' echo bubble ("Yo-yo!", "Yum!"), action badge EN+JA (🧍 stand, 📣 shout, 🌀 spin, 🥱 yawn, 🥶 freeze = picture goes icy and still, 🦘 jump = whole stage hops), 🥶 Freeze game button jumps to the break, usual KaraokeTools.
- Timing: LINES[].t are ESTIMATES (beat + loudness) until Renjith taps the lines in the "Y Jump Party timing tapper" artifact (code YJP:…). Whisper could not run (Hugging Face blocked in the cloud workspace).

## 2026-12-18 · 🎤 Exact karaoke timing for every sung song
- Antigravity (on Renjith's PC) ran Demucs `htdemucs` (vocals stem) + stable-ts `align()` (medium.en) of each song's exact lyrics: yjump, ygroove, dubphonics, riddimdrum 1+2, seashe, squeeze, tonguezoo, bigbeat, schwa, mountain. Hyphenated words were split into the pieces the screen shows (A-ha! → A- + ha!), with times shared out between the word's start and end.
- Checked against the vocals stems before switching: on every song, more word starts land on real singing than with the old Whisper-on-the-full-mix files (e.g. squeeze 80% → 95%, riddimdrum 1 82% → 94%, ygroove 73% → 83%); none got worse. All public/<id>/song*.json replaced.
- Hand-set line times (AT_ arrays in schwa, seashe, bigbeat, mountain, squeeze, tonguezoo): a line moves to its aligned start − 0.1 s when the two agree within 1 s; 2–4 lines per song where they disagree by more keep the old time (the stems could not tell which is right). Y Jump Party! now lights each word and echo when it is sung (public/yjump/song.json, lineWords()).
- New test src/arcade/games/songtiming.test.ts: every line gets a start in order, and over 85% of words get their own sung time.

## 2026-12-18 · 📺 Y Jump Party! video button
- 📺 Video on the Y Jump Party! card opens the 720p music video (public/yjump/video.mp4, 13 MB, H.264+AAC, 100 s; poster video-poster.webp). Made in code by Antigravity with cinecode (MIT) from the 12 Flow pictures, the song and the aligned song.json. The 1080p copy stays on Renjith's PC (Videos/y-jump-party).

## 2026-12-18 · 🔧 Stacked word times repaired
- Renjith heard "Jump up high and shout hooray!" come up late in Y Jump Party! chorus 1 (0:28). Cause: stable-ts stacked 8 words on one time (30.34 s). Fixed from the beat grid (bar at 28.04 s) and the vocals-stem onsets: Yuh ×3 27.18–27.65, Jump 27.98 … hooray 30.05; that line now starts at 27.88.
- Same glitch (3–5 words on one time) spread over the sung onsets in schwa (66.7 s), tonguezoo (55.4 s) and mountain (107 s).

## 2026-12-18 · 📺 Video button removed
- Renjith: the video button was redundant (same as the karaoke stage). Removed the button and public/yjump/video.mp4 + poster. The videos stay on his PC (Videos/y-jump-party) for TV use.

## 2026-12-18 · 🕵️ R or O? Sound Detective (Song Hub)
- New card `rosong` (src/arcade/games/rosong.tsx + test). Roots-reggae/dub duet from Google Lyria 4 (AI Studio, renbol2025), take 2 of 3 chosen by Renjith, 120 s → public/rosong/song.mp3. Trains the EAR on the letter names R "arr" (wide) vs O "oh" (round); R and O get equal sung time (test).
- 9 Google Flow pictures (Nano Banana 3, images only, 0 credits): detective, wide, round, car, snow, listen, dub, party, sunset.
- Letters drawn in code as chunky clay R (red) and O (blue): R stretches WIDE when an R word is sung, O squeezes ROUND on O words, the other letter dims; in the dub break they leave echo copies and a ❓ appears on "Which one?". Katakana line (アール / オー) is struck through on screen.
- Teaching-round song: never play before an audio-only baseline test (Alphabet Perception Universe).
- Timing: public/rosong/song.json (Antigravity: Demucs + stable-ts align, 177/177 words, katakana aligned as aaru / oo). Three stacked spots at "R or O? (echo) Arr is wide," in each chorus (30.8 / 62.4 / 94.0 s) re-spread over the vocals-stem syllable starts.

## 2026-12-18 · 🎤 Lyrics check (Antigravity: Whisper large-v3-turbo + Gemini on vocals clips)
- 249 of 370 lines were flagged, mostly noise (made-up phonics sounds, clips running into the next line). Re-scored by how many SHOWN words both listeners hear in order: only 18 lines miss in both, and most of those are deliberate spellings (PAN-duh, LEM-un) or empty Gemini answers.
- Fixed: Mountain stutter is sung "Ma-ma-ma-ma-ma-mountain!" (Renjith heard it; Gemini agrees). song.json pieces renamed to match; clap card and ⛰️ action still work (mountain.stutter.test.ts).
- Left for Renjith to hear: yjump "Yes! Yeah!" (63.9 s), bigbeat "BIG WORDS... STOMP on the WORDS!" (28.1 s), tonguezoo "Chair! Share!" (76.2 s), seashe "Dub-a-dub-a-dub! WOY!" (58.5 s), schwa "Pizza! Pizza! PEET-suh!" (22.6 s).

## 2026-12-18 · 🔬 Alphabet Perception Universe — engine + recordings (branch feat/alphabet-perception)
- src/arcade/lib/perception/engine.ts: balanced seeded schedules (equal R/O, max 3 in a row, recordings used evenly, answer side balanced), phases baseline / teach / post / retention (feedback, hints and the song ONLY in teach), retention after 14 days (Renjith), one record per tap (stimulus id/source/voice, target, response, correct, RT from sound start and end, replays, playback condition, attempt, answer position).
- analysis.ts: accuracy, per letter, confusion matrix, R→O / O→R, RT (correct trials, 200 ms–10 s kept, rest counted), grade/class groups, paired pre/post per student, formula-safe CSV (raw + summary). Observed performance only.
- Recordings: Kokoro American (Renjith: Kokoro only, American only), 72 made, checked by loudness, formants and Whisper (docs/perception-stimuli.md); 30 kept in public/perception (af_heart 1.0/1.08, am_michael 0.92/1.0/1.08 for every letter).
- Not yet: game screens, cloud tables (ask first), teacher dashboard tab.

## 2026-12-18 · 🕵️ Game 1: R or O? The Sound Detective (branch feat/alphabet-perception)
- src/arcade/games/rodetective.tsx (Sounds tab, id rodetect, help entry, no background music). Web Audio playback so RT starts at the real sound onset; 2 replays max; speaker/headphones choice recorded.
- Phase order from the student's own history (lib/perception/store.ts): Detective test (baseline) → Practice (opens only after it) → Detective test 2 (after 16 practice taps) → Two-week test (14 days after test 2). Tests: grey cards, no right/wrong, no pictures, no score. Practice: feedback, "Hear R again", mouth picture (R open WIDE / O lips ROUND), stars.
- ES 16 trials (R/O), JHS 24 (R/O + A K S T fillers, 6 cards, 20 scored). Every record keeps prior_teach (practice taps before it). Results on the device only until the cloud table is approved. Teacher device can try any part (saved as "teacher").
- Tests: rodetective.test.tsx plays whole sessions (no feedback in the baseline, 16 records, practice feedback + pictures on every trial), store.test.ts (phase order).

## 2026-12-18 · ☁️ Perception cloud tables (approved by Renjith)
- Lovable Cloud project evtzpttsqccfazdgwyhu: perception_sessions + perception_trials (supabase/migrations/20261218090000_perception_trials.sql). RLS like attempts/answers: a student inserts only own rows (not while blocked, trial must belong to their own session) and reads only own; the teacher (is_owner) reads and deletes all; no UPDATE, no TRUNCATE, nothing for anon. Value checks on every column; unique (session, trial). Checked with a rolled-back test: own insert ok, other user blocked, other cannot read, bad phase refused, no update, anon denied.
- lib/perception/cloud.ts: offline queue → upsert ignoring duplicates (sends queue one after another); only signed-in students (uuid) are sent; a student's own cloud taps merge in on another tablet so the phase order holds. Class comes from the students table (class_name) in the dashboard.
- Found, not changed (older tables): anon/authenticated have TRUNCATE on 16 tables (locks, owners, students, attempts, answers, quiz_questions…). The REST API cannot run TRUNCATE, so not open now; tidy-up = revoke truncate on all tables in schema public from anon, authenticated.

## 2026-12-18 · 🔤 Teacher stats: Letter listening tab
- pages/perceptionstats.tsx, new tab in 📈 Class statistics: choose the test (Test 1 / Practice / Test 2 / Two-week), grade, class; KPIs (students, scored taps, right %, R heard as O, O heard as R, median answer time on right answers); each letter; mix-up table; answer-time histogram (0.25 s bins, 0.2–10 s, rest counted); Test 1 → 2 per student (n, average change, spread, higher/same/lower); Test 2 → two-week; grades and classes; CSV: all taps, summary, Test 1 → 2 per student. Class = students.class_name.
- "Leave out Test 1 taken after practice" (on by default) uses prior_teach. Text says plainly: observed answers only, not a diagnosis, no reason for a change; small groups vary by chance.
- Deleting a student on the stats page also deletes their perception rows.

## 2026-12-18 · 🔒 TRUNCATE removed
- Revoked TRUNCATE on every public table from anon and authenticated, and from future tables (default privileges). Checked: 0 tables left with it. supabase/migrations/20261218100000_revoke_truncate.sql.
- feat/alphabet-perception merged into main.

## 2026-12-18 · 🧪📡 Alphabet Perception games 2 & 3 (branch feat/alphabet-games-2-3)
- Shared Web Audio player (`src/arcade/lib/perception/audio.ts`): reuses the 30 checked Kokoro clips (`stimuli.json`), supports clean playback, 0.75× slow-motion practice rate, Web Audio radio effect (300–3000 Hz bandpass + light waveshaper crackle, `channel: 'radio'`), and generated pink noise (`channel: 'noise'`), reporting real `AudioContext` sound onset/offset times for RT.
- **Game 2 — 🧪 The Alphabet Sound Lab** (`src/arcade/games/soundlab.tsx`, registered as `rolab` so the existing `soundlab` Sound Garden/Forge/StressScope launcher stays intact): Explore & Compare bench (clay R/O buttons, live SVG clay mouth wide/round animation + `wide.webp` / `round.webp`, same-voice R → O Compare, 0.75× slow toggle) + scored Test Tube Challenge (`phase: 'teach'`, `channel: 'clean'`, ES 12 R/O trials / 2 tubes, JHS 16 trials: 12 scored R/O + 4 unscored A/K fillers / 4 tubes, bubbles on right, auto-replay + mouth cue on wrong).
- **Game 3 — 📡 Alphabet Transmission Rescue** (`src/arcade/games/transmission.tsx`, id `transmission`): Planet Kizuna clay sci-fi rescue with Tsunagi (`public/tsunagi/poses/` + `home-planet.webp`), code-drawn clay rescue ship moving closer on right answers (crew beam-up every 4 correct) and wobbling + clean replay on wrong answers. 3 balanced waves via `schedule()`: ES 3×6 (18, `'radio'`), JHS 3×8 (24: 18 scored R/O + 6 unscored A/K; waves 1–2 `'radio'`, wave 3 `'noise'`).
- Science & teacher rules: listening only, `phase: 'teach'` only, locked until Detective Test 1 (`planFor().practiceOpen`), teacher mode bypasses lock and saves as `"teacher"` (never sent to cloud), scored taps count toward opening Test 2 (16 taps). Registered in `SOUND_GAMES`, `GAME_META` (`Sounds`), `HELP` (EN + JA), and `OWN_MUSIC`.
- Tests: `soundlab.test.tsx` (5 tests) + `transmission.test.tsx` (5 tests); full Vitest suite passes (`171/171` files, `1,474/1,474` tests). Screenshots saved in `~/Videos/alphabet-games-2-3/`.

## Dec 23 2026 — 📒 My Best Memory Album: Hana (a girl) as well as Sota
- Students pick **Sota or Hana** on the start screen (remembered on that device), so girls don't have to use the boy
  avatar. Hana is a new Flow clay girl in the same style and the same three poses (wave, jump, point) with the same
  camera (`public/memalbum/art/girl-*.webp`). Every text follows the choice: “Hana is making a memory album… Answer
  her questions”, “What’s Hana’s best memory?”, ハナ in Japanese, and the teacher setting “Hana talks (listening)”.
