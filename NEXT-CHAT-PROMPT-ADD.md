## 10 Nov 2026: quiz and picture audit (add this to NEXT-CHAT-PROMPT.md)

- All 1,722 quiz questions were checked for a second right option. Fixes for Teacher-page questions are in `src/arcade/data/quizFix.ts` (FIXES, by id). The database rows stay unchanged; the app corrects them when it reads them. One built-in question was fixed in `esQuiz.ts`.
- New test `src/arcade/data/quizAmbiguity.test.ts` fails when a new question has two right options. It checks for:
  - words that mean the same thing
  - look-alike things under a picture
  - open questions with no picture
  - "meet someone" not answered with "Nice to meet you"
  - an "I ___" sentence that has present and past options but no time word
  - "I take a bath" as a wrong answer for a time of day
- 18 new clay pictures in `public/vocab/obj-*.svg`: calculator, pencil case, stapler, eraser, glue, marker, pencil sharpener, mug, present, glass, tablet, bat, racket, harmonica, dragonfly, potato chips, sausage, lettuce. They are drawn in `scripts/vocab-art.py` and linked in `src/arcade/data/vocabEmoji.ts`.
- Some emoji in `units.ts` were changed so that no two words in one unit share a picture. `wordEmoji.ts` was cleaned (it had finger 🖕, mark 💋, machine 🎰 and others).
- New test `src/arcade/data/pictureMatch.test.ts`. It needs no React, so it also runs with `bun test`.
- The full list of changes is in QUIZ-PICTURE-AUDIT.md.
- Still to do:
  - weak pictures for temple 🛕, fried noodles 🥡, salmon 🍣, desk 📝🪑, police box 🚓
  - decide whether to delete the old copies `src/arcade/data/1-data-quizFix.ts` and `2-data-quizFix.test.ts`

## 10 Nov 2026 (later): Ship or Sheep pictures

- Problem: only the 29 "bank" pairs had pictures. Every partner word from PAIRS (grew, brew, crowd …) showed the 👂 ear.
- New `PAIR_PIC` in `src/arcade/data/phonics.ts`: all 305 pair words have [picture, Japanese]. 260 have a picture (clay where vocabEmoji.ts has one). 45 abstract words (but, then, than, much …) show the Japanese meaning big in the picture slot. Every card also shows the Japanese under the word.
- Removed rare or wrong partner words from PAIRS: vie, lac, rite, beck, lest, vat, rye, legion, musk, novice, lattice, latter, fatty, fat, pun, per, haul, flea, sheen, toll, wick, min, mum, gut, grad, bunk, cuff, plight, pact, fest, lag, dense, expansive, summon, been, bass, leaves, mass, tense, youth, loot. Also lead / red, lead / lad, read / led, read / rad, red / lead (not true l / r pairs).
- Bank fixes: pull no longer shows 🫸 (a pushing hand), right shows ➡️, thing shows もの.
- `sounds.tsx`: `pairCard()` builds every card from PAIR_PIC. New CSS `.sd-jabig`, `.sd-pairja` in `sounds.css`.
- New test `src/arcade/data/pairPics.test.ts` (runs with `bun test`): every pair word has a card, the two words of a pair never share a picture or meaning, no ear, no rare words.

## 10 Nov 2026 (evening): 🛡️ Blunder Radar (chess trainer, stage 1)

- New Fun Zone game `radar` ("Play Chess: Train Your Blunder Radar"). Folder `src/arcade/games/` (flat, no subfolder). It is lazy-loaded from `funzone.tsx` (`BlunderRadarFZ`), so the main bundle stays light (about 25 KB gzip, only when opened).
- No new packages and no GPL code. Our own chess rules (`chess.ts`, perft-tested), PGN reader (`pgn.ts`: clocks `%clk`, evals `%eval`, variations, several games), small engine (`engine.ts`: alpha-beta, depth 4–5, about 0.4 s per position), coach (`coach.ts`), importers (`importers.ts`), board (`RadarBoard.tsx`), screen (`BlunderRadar.tsx`), `radar.css`, tests `radar.test.ts` (`bun test`).
- Flow: answer English questions (🎟️ 3; 5 for Critical) → load a game (chess.com username or game link, Lichess username or link, paste PGN, .pgn file, 3 offline sample games) → "Which color did you play?" → replay stops on each of the student's moves → glowing "PAUSE — RUN CCT-L CHECK" → What changed? / Checks / Captures / Threats (chips) / Loose pieces (tap) / your move (tap) / their best reply (tap or "No danger") → reveal (label, eval, better move, best reply, error type, simple-English explanation, one-line lesson with 🔊, Japanese glossary).
- Every student move gets a badge (CCT-L ✅ 👍 🟡 🟠 🔴). Double-tap a move for the "why" card. "🛡️ Radar save" (+30) when the student's checked move was safe but the game move was a mistake.
- Modes: 🧭 Guided (every move), ⚡ Rapid (3 prompts), 🎯 Critical moments (stops on checks, captures, queen and king moves, pawn breaks, loose pieces, big swings).
- After the game: 2 more questions → Blunder Report (counts, each mistake with before/after boards, error types) → "You often…" patterns across games (`radar.stats` on the device) → 🔁 Fix my blunders deck (`radar.deck`, spaced repetition 0/1/3/7/16/35 days).
- "Played too quickly" comes from chess.com / Lichess clock times. Online, the first 30 plies also ask the free Lichess cloud eval (stronger numbers in openings); after one network failure it stops asking for 10 minutes.
- Help text in `help.tsx` (radar), FUN_JA and FZ_INFO in `funzone.tsx`.
- Not tested here: real chess.com / Lichess downloads (this sandbox has no internet). The browser test used sample and pasted games at Pixel and laptop size.
- Next stages: Openings tab (Understand → Memorize → Play), repertoire tracker, "unlock after N English questions" button on the lesson-complete screen.

## 10 Nov 2026 (night): publish fix + deeper "why"

- Publish was blocked after stage 1. Most likely cause: strict TypeScript errors in two test files (`radar.test.ts`, `pairPics.test.ts`; `noUncheckedIndexedAccess`). Both fixed (`pairPics` typed properly, `radar.test.ts` has `@ts-nocheck` like the game files). A strict `tsc` run on the changed non-React files now gives 0 errors.
- If Lovable still says "Fix build errors": check that https://github.com/renjithadhvaith/tsukubaenglish/tree/main/src/arcade/games/radar has the 9 radar files (not loose in `games/`), then copy the error text from Lovable's "Try to fix".
- Deeper "why" (`coach.ts` → `review.deep`): 🤔 why the move looked good (`moveFeatures`), 🧠 the thinking trap, 😱 what went wrong, 🎬 the punishing line played out on a mini board (`LineStepper`, ◀ ▶ ▶▶, material count at the end), ✅ the better move's line and why it works, 🛡️ which CCT-L step would have caught it (question + answer), 🔁 "Next time" habit, 🇯🇵 one Japanese line.
- The same card appears in: the reveal, double-tap on a move badge, each Blunder Report row ("👀 Show me why"), and wrong answers in 🔁 Fix my blunders.

## 10 Nov 2026 (late): REAL publish blocker found
- GitHub had no `src/arcade/games/radar/` folder (the folder upload did not happen), so `funzone.tsx` → `import('./radar/BlunderRadar')` could not resolve and the build failed.
- Fix: the radar files now live FLAT in `src/arcade/games/` (chess.ts, pgn.ts, engine.ts, coach.ts, importers.ts, BlunderRadar.tsx, RadarBoard.tsx, radar.css, radar.test.ts). `funzone.tsx` imports `./BlunderRadar`. Checked with an esbuild bundle of funzone.tsx + sounds.tsx: every import resolves.
- Lesson: avoid new subfolders in upload packages (GitHub web upload loses them easily); always run an import-resolution check before packaging.

## 10 Nov 2026 (17:00): where to find Blunder Radar
- Published OK. It was the LAST card in the Fun Zone list, so it was hard to find. Now it is the FIRST card (🆕) in the Fun Zone (Home → 🎮 Fun Zone → Play ▶).
- Also added to the unit 🎮 Fun tab for JHS only (`meta.ts` id `radar`, `need` checks the hash for g7–g9; `FUN_UNIT_GAMES.radar`).

## 10 Nov 2026 (19:00): beautiful pieces + phone fit
- iPhone showed white pawns as BLACK emoji (iOS draws ♟ as an emoji). All Unicode chess glyphs are gone: new `RadarPieces.tsx` = original classic SVG set (viewBox 45, ivory/dark gradients `rbp-w`/`rbp-b` from `PieceDefs`).
- Board jutted out on phones (width used 96vw). Now `.rb-frame` = `min(100%, 34rem, 62vh+1.1rem)`; coordinates outside the board (ranks left, files bottom) like printed diagrams; 🎨 themes Gold (default, like Renjith's sample) / Wood / Green / Blue (`radar.theme.v`).
- New English bits: 🔊 say the move (`sanWords`: "Nxf7+" → "Knight takes f7, check") on the why card and in the line stepper; tapping a piece shows "White knight on g1".
- Fallback for old Safari without `aspect-ratio`. Checked at 390 px: page scrollWidth 390 (no sideways scroll).

## 10 Nov 2026 (20:00): v4 — eval bar, accuracy, punish-it, teacher profile
- Bug fixed: pieces tapped in the L (loose) step stayed marked in later steps (`picked` now cleared in `nextStep` and only drawn in the loose step).
- New `RadarInsights.tsx`: background whole-game analysis (`useGameEvals`, cached per game), `EvalBar` (left of the board; shows "?" while the student does the CCT-L check), `GameGraph` (white area = White's chances, coloured dots = mistakes, tap to jump), `AccuracyPanel` (Lichess accuracy formula; Best/Good/Inaccuracy/Mistake/Blunder per side; numbers are buttons).
- Tap YOUR mistake → Play in `single` mode at that move: redo the CCT-L check ("This time you chose …"). Tap the OPPONENT's mistake → "😈 Punish it!" at your next move. Back button returns to the report.
- Report: 🔀 turning point (biggest swing, tappable), 🏅 Radar rank (Cadet → Scout → Captain → Admiral from games + CCT-L % + saves; `rankOf` in coach.ts), 📋 Copy summary, 🔁 "CCT-L again here" on each mistake row.
- 📚 My games: last 12 reviewed games per profile (`radar.games` / `radar.t.games`), reopen the full report.
- 👨‍🏫 Teacher profile: shown only when `useLocks().teacher`; keys `radar.t.*` (stats, deck, games, usernames); no English questions. Students never see it.

## 10 Nov 2026 (21:00): v5 — Openings tab + threat fix
- Bug (Renjith's screenshot): "Bb4 would pin" was shown although a3xb4 just wins the bishop. New `landSafe()` in coach.ts: a move-made threat (fork, pin, skewer) only counts if the piece is not simply taken on its square.
- New `openings.ts` (12 openings: Italian, London, Queen's Gambit, King's Indian, Caro-Kann, Scandinavian, French, Sicilian, Ruy López, Vienna, Pirc, Slav; main line + 1 variation + 1 trap each, a "why" for every move, overview fields). `book()`, `bookMove()`, `leftBook()`.
- New `RadarOpenings.tsx`: 📖 Openings tab (4 questions, teacher 0). Search, ★ repertoire, status 🌱 Learning / 🔁 Needs review / 🏆 Mastered, progress %. Study: 💡 Understand (overview + move stepper with Purpose/Plan/Watch out + 🔊 + 🪤 traps), 🧠 Memorize (wrong move → "Why is this move wrong?" chips → main-line move + why + engine verdict; missed positions repeat at the end and are kept as weak until a later 🎯 Review), ♟️ Play (app deviates: TRAP moves first, then the other line, engine only at advanced; ⚡ quick CCT-L button), 🎯 Review (weak positions). Storage `radar.rep` / `radar.t.rep`.
- Blunder Radar: 📖 badge on book moves; book moves are never labelled inaccuracy/mistake (the shallow engine called 2.c4 an inaccuracy); report "📖 Opening check" (which opening, where theory ended, who left it, verdict, "Practise the … ▶").
- Content fixes found by the engine sweep: Italian 3…Nd4 advice (4.Nxe5 is good; the trap is 5.Nxf7??), London …Qb6 line (now 4.Nc3 Qxb2 5.Nb5 Na6 6.Rb1).

## 10 Nov 2026 (late night): v6 — Batch A (thinking routine), Batch B (report + dashboard), 22 openings, teacher Stockfish
- All files FLAT in `src/arcade/games/` (no subfolders). New: `radarThink.ts`, `RadarCheck.tsx`, `radarStats.ts`, `RadarDash.tsx`, `sfEngine.ts`.
- Batch A (`RadarCheck.tsx` cards + `radarThink.ts` logic, wired in `BlunderRadar.tsx` Play):
  - Pause button: "PAUSE — What changed? / CCT-L — Opponent's best reply?". Guided steps: 👀 What changed (7 tick boxes; colour layers on the board: opened lines blue, removed defenders orange, new attacks red, loose yellow, king risk/tactic purple) → 🎯 Their idea (`oppIdea`) → C → C → T → L (+ 🟣 pinned, 🟠 overloaded) → your move (+ simple-move reminder for sacrifice / queen / king move / pawn break, "Show simple safe moves") → their best reply → 🛡️ Safe? (red warning "Your move may give your opponent a tactical resource…" with 🔄 Change my move / ✔ Confirm anyway / 🎬 Confirm and see the line).
  - 🧠 Deep Think (purple button) when `deepTriggers` fires (in check, pieces attacked, king exposed, tactic for either side, big eval swing, low clock): my weaknesses → their weaknesses → what changed → 2–3 candidates → results (their best reply, eval, solves my problem?, creates a threat?, gives them a tactic?, one-line why). Not in Rapid.
  - ⚡ Rapid: Threat → move → reply → Safe? with a 10-second bar (habit, not punishment). 🎯 Critical uses the full check + Deep Think.
  - Checklist streak `K('streak')` {cur,best}; PlayResult now has `checked` and `deep`.
- Batch B (`radarStats.ts`, report rework in `BlunderRadar.tsx`, `RadarDash.tsx`):
  - 12 categories (`CATS`): missed check, missed capture, missed fork/pin/skewer/discovered, loose piece, removed defender, king safety, time pressure (<30 s or <10 % of base), attention (<3 s on a mistake), tunnel vision (aggressive move + their threat exploited), overcomplication, opening knowledge, strategic.
  - Report order: 🗣️ ONE Blunder Coach message (+ "Across your games…" summary sentence after 2+ games) → ⭐ instructive moments (`keyMoments`: first collapse, your move before, your move after; before/after mini boards, best reply, better move, what was missed, error type, lesson) → graph → opening check → accuracy → checklist used n/N → all mistakes folded.
  - Mistake records saved to `K('mistakes')` (newest 400; replaced per game id). 📈 My mistake dashboard replaces "My patterns": tiles (type, motif, phase, piece, area, winning/losing, time trouble %, missed vs overrated), bars (tap to filter), filters (color, opening, time control, result, type, motif, phase), list of mistakes, old pattern list folded.
  - Opening Play: each wrong move gets a class (`openClass`): 📖 knowledge / 💥 blunder (checked but missed) / ⚡ attention (no CCT-L) / 🧭 strategic; tally at the end. The quick CCT-L card now shows loose pieces and their idea.
- Openings: 22 (new Scotch, English, King's Gambit, Catalan, Four Knights, Nimzo-Indian, Grünfeld, Petrov, Dutch, Alekhine). Every line legal (test); raw engine sweep: no book move drops >1.4 pawns; every trap's final position checked with the engine (trapper ahead or mate). The Rubinstein trap was dropped (engine disagreed), Scotch-Gambit trap replaced (material was equal).
- 🐟 Teacher-only Stockfish (`sfEngine.ts`): GPL, so NOT bundled. Loaded at runtime as a Web Worker over UCI, only when `useLocks().teacher` + 👨‍🏫 profile + toggle ON (`radar.t.sf`). Order: `/stockfish-18-lite-single.js` in the app's public root (HEAD check) → jsDelivr CDN blob worker (experimental). Used for move reviews (`sfPair` → Ext 'sf') and the game graph (`useGameEvals`, cache key `sf|`). Falls back to the Radar engine if nothing loads in 12 s.
  - Reliable setup: download `stockfish-18-lite-single.js` and `stockfish-18-lite-single.wasm` from https://github.com/nmrugg/stockfish.js/releases (v18.0.0) and upload both to https://github.com/renjithadhvaith/tsukubaenglish/upload/main/public . Keep the GPL licence text with them (e.g. upload `Copying.txt` too). Not tested here (no internet in the sandbox).
- Tests: `bun test src/arcade/games/radar.test.ts src/arcade/data/pairPics.test.ts` → 32 pass (new: what changed, idea, confirm warning text, Deep Think triggers, categories, key moments, coach, summary sentence, opening classes, fake-UCI Stockfish gating + white-view mapping). Browser (Chromium, 390 px): guided + Deep Think + confirm warning + report + dashboard + filters, rapid with timer, openings list (22) and the opening error class — no page errors.

## 10 Nov 2026 (22:30): Stockfish check on the live app
- Renjith uploaded stockfish-18-lite-single.js (20 KB) + .wasm (7.3 MB) to public/. Verified on https://tsukubaenglish.lovable.app from his computer: both served (text/javascript, application/wasm), worker answers uciok in ~3 s, and in Blunder Radar → 👨‍🏫 My own games the button turned "ON (this app)"; a review showed "Evaluation … · 🐟 Stockfish". His "could not load" was most likely an attempt before the deploy finished (reload + tap fixes it).
- v6.1 patch: `sfEngine.ts` gives the reason when loading fails (`sfWhy()`: file not found / app page came back / no answer after 45 s / worker error), HEAD check uses cache: 'no-store', timeout 12 s → 45 s; BlunderRadar shows the reason under the button.

## 11 Nov 2026 (early morning): v7 — Danger Map + shapes + one question (parts 1–3 of 6)
- Renjith's idea doc: "Personal Tactical Radar" (name-free shapes, Danger Map, one-question coach, Radar Sparring, Why-did-I-miss-it, holes). He chose to do parts 1–3 first. STILL TO DO: 4 Radar Sparring (live game vs the engine, tap one danger + one chance before each move; "Nemesis bot" picks, among near-equal moves, the one that sets up the shape you miss most), 5 Why did I miss it? (blind spot naming the exact shape, defender miscount, back door) + Shape drills (own missed positions + checked built-in puzzles), 6 Blink test (board shows 3 s, then "Which piece was loose?").
- New `dangerMap.ts`: SHAPES (🍴 Double hit=fork, 🧷 Stuck piece=pin, 🎯 Lined up=skewer/x-ray, 🚪 Hidden line=discovered, 🏠 Back door=back rank, 🕳️ Hole, 🟡 Loose, 🎁 Free, ☠️ Mate, ➕ Check, 🏋️ Overworked guard, 👑 Open king). `dangerMap(fen)` → items in 4 layers (red danger now = cctl threats + current pins that can be won; orange one move away = lined-up pairs a slider can reach safely next move, hidden lines, knight 2-jump double hits, back door without guards; yellow = loose pieces that one enemy move can attack, safe pins, overworked guards, holes, open king; green = my threats via theirSide, their loose pieces, their holes, their lined-up pieces), rating low/medium/high/critical, `question` (top item). `holes()` (no own pawn on an adjacent file behind it; ≥5 pawns), `usefulHoles()` (central or next to the king, reachable by an enemy knight in ≤2 or bishop in 1). `xrayLines()` (enemy slider lines through ≤2 pieces, not through 2 pawns, to K/Q/R or a loose piece). `circleTruth()` for ⚡ King · Lines · Loose. `shapesOfTypes()`, `motifShape()`. ~20 ms per position.
- New `RadarMap.tsx`: CoachQ (rating chip + shape + ❓ question + 🗺️ Show me), MapBar (🔴🟠🟡🟢 chips with counts, 👓 X-ray, 👁️ All), MapList (words for open layers), overlay(), ShapesGuide (🧩 collapsible).
- Play: the map is a coach, not an answer key — shown at the pause, while choosing your move, on Deep Think results and after the reveal; hidden during the C/C/T/L questions. RadarBoard got `marks` (shape icon in the square corner) and colour 'xray' (cyan).
- ⚡ Rapid steps are now circles (King · Lines · Loose, yes/no each, board shows what was there) → move → "Their best forcing reply" → Safe?.
- Names → shapes: threat choices, why card ("🧩 Shape to remember"), dashboard motifs ("🧩 Shapes you missed"), key moments (🗺️ "What was on the board?" shows the question to ask there).
- Tests: 41 pass (new: quiet start, pin + x-ray, knight double hit, back door, holes, lined up, circles, shape names, speed). Browser (390 px): guided + rapid circles + map layers + report key-moment map, no page errors.

## 11 Nov 2026 (05:00): v8 — parts 4–6: Sparring, Why-did-I-miss-it + Shape drills, Blink Test (includes v7)
- Renjith had NOT uploaded v7 yet; the v8 zip contains v7 + v8 (16 files, flat in src/arcade/games).
- New `radarTrain.ts`:
  - `whyMissed(rev, fenBefore, cat, {clkLeft, spent})` → {id: blind|time|tunnel|overcomp|opening|miscount|king, text with the exact visual trigger (from the opponent's 🟢 Danger-Map items after my move, matched to their best reply; mate items first; holes ignored), shape}. `WHY` names + fix tips. Records (`gameRecords`) now keep `fen`, `best` (uci), `shape`, `why`, `whyText`; dashboard `whys`.
  - Shape drills: `PUZZLES` (18, shapes double/stuck/lined/hidden/backdoor/loose; every solution checked by the engine in radar.test.ts), `drillPool(recs, shape)` (own missed positions first), `drillOk`, `topShape(recs)`, `DRILL_SHAPES`.
  - Bots: `botMove(fen, 'chick'|'fox'|'nemesis', targetShape)`; Nemesis picks, among moves within 0.6 of the best, the one that leaves the most 🔴/🟠 items of the student's weakest shape (taunt text). `sparPGN`, `gameOver` (mate, stalemate, K v K/KB/KN, 50-move, 160 plies), `scanCheck(fen, danger, chance)`.
  - Blink: `blinkQuestion(fen, level)` (loose that can be attacked soon, free, double-hit square, stuck piece, number of checks, piece count, where was their queen), `blinkGrade`, levels (🐣 4 s + ghost pieces, 🦉 3 s, 🦅 2 s), ranks 😴 Sleepy Owl → 🐱 Cat Eyes (400) → 🦅 Hawk Eye (900) → 🥷 Radar Ninja (1500).
- New UI: `RadarSpar.tsx` (setup: bot, colour, start from an opening; scan = tap one danger + one chance with the 10 s bar, then move; Danger Map after the scan; ↩️ take back after a mistake/blunder; resign/stop → normal report via unlockReport), `RadarBlink.tsx` (countdown bar, eyelid "😑 BLINK!" animation, answer by tapping an empty (or ghost) board or number buttons, 🔥 combo ×1.25…×2, speed bonus, 3 hearts, 10 rounds, best per level `K('blink')`, confetti on a record), `RadarDrill.tsx` (shape cards with counts, 💡 hint marks the targets, 👓 X-ray, ✅/❌ with their best reply, try again; stats `K('drills')`).
- Main tabs: 🛡️ Blunder Radar · ⚔️ Sparring (🎟️4) · 👁️ Blink (🎟️2) · 📖 Openings (🎟️4); home button 🧩 Shape drills (🎟️2). Teacher: no questions. Report: "🧩 Drill this shape" in the coach card, key moments show 🧠 Why did I miss it? + 🧩 Drill button; dashboard "🧠 Why I miss things" + "Drill my weakest shape".
- Rapid mode description updated (King · Lines · Loose). Tests: 48 pass. Browser (390 px): Blink full game (scores, record, confetti), drills (right + wrong), Nemesis sparring 8 moves → report with why lines; no page errors.
- Ideas not built yet: Blink "Blitz 60 s" mode, class leaderboard on the TV, Nemesis memory across sessions per student.

## 11 Nov 2026 (05:10): Ship or Sheep clay pictures
- Renjith asked to use github.com/Sandflow-ai/sand3d assets. Not possible from this session: sand3d is Python programs rendered with Blender (bpy), its object sets are on Hugging Face (blocked here, and the sandbox has no package installs). public/vocab/README.md also says "no third-party art". So we drew them with our own clay rig instead (he chose the easier/cheaper way).
- 10 new pictures in `scripts/vocab-art.py` → public/vocab: obj-ankle, obj-coal, obj-drone, obj-fig, obj-lily, obj-liver, obj-lighter, obj-boss, obj-pound, obj-itch (FIT frames added).
- Linked by `PAIR_ART` in data/phonics.ts (not vocabEmoji.ts: its test only allows units.ts words). sounds.tsx shows `<img class="sd-pic sd-art">` for those words. PAIR_PIC now also has a fallback emoji for them. pairPics.test.ts checks that each PAIR_ART word is a pair word and the file exists.
- Still Japanese-only (on purpose, abstract words): but, bet, bit, each, is, so, than, then, really, some, much, … (35).

## 11 Nov 2026 (05:40): Ship or Sheep ↔ The Sound Garden
- Checked all 179 pairs (script + live app g7/g8): every pair already gets the in-app panel (vowel tongue compare or consonant air lanes). What was missing was on The Sound Garden: it showed only ONE minimal pair per vowel and had no /oʊ/. Vowel contrasts used by Ship or Sheep: iː|ɪ (20 pairs), æ|ʌ (17), e|æ (11), ɑː|ʌ (11), oʊ|ɔː (7, MISSING), ɑː|ɜː (5, MISSING), ʊ|uː (1), ɔː|ɜː (1, MISSING, and the app had no tip for "aw (ball) / ir (bird)").
- The Sound Garden (repo the-sound-garden, index.html): new `CONTRASTS` table with all Ship-or-Sheep minimal pairs + a how-to-tell-apart tip; the card lists every contrast for the chosen vowel (6 pairs, "+ more"); new /oʊ/ bloom (gliding vowel, trap text); deep link `#pair=æ,ʌ` / `#v=æ` selects the bloom and highlights that contrast; phone fix: the detail card was squashed to a thin strip (flex-basis 0 + overflow hidden) under 820 px.
- App: sounds.tsx `ToolLink` takes a hash; Ship or Sheep vowel pairs link to `the-sound-garden/#pair=<a>,<b>`; PAIR_TIPS has 'aw (ball) / ir (bird)'.

## 11 Nov 2026: Sound Story — 🌸 Garden + 🔥 Forge on every sound, for every grade

**Why.** Until now the Sounds tab showed only *one* half of the story. A minimal pair that
differed in a vowel got the Sound Garden panel (tongue shape, vowel chart); a pair that
differed in a consonant got the Sound Forge panel (the air road). In practice that meant
elementary classes never met the air road and JHS classes never met the mouth map.
Renjith asked for **both halves, in a fixed order, on every grade**: 🌸 Garden first (where
your mouth *is*), 🔥 Forge second (what your *air* does).

**Changed files**
- `src/arcade/games/soundstory.tsx` — **new**. `SoundStory`, `GardenBlock`, `ForgeBlock`,
  `StoryBand`, `PlaceMap`, `ConsonantGarden` (🌸 half of a consonant: a side-view mouth map
  with the meeting place glowing, plus front/back room), `VowelForge` (🔥 half of a vowel: the
  open road, buzz always on), and three hands-on toys: `BuzzSwitch`, `GapSlider`, `FeelItBox`.
  Imports React + soundviz + speech/sfx only — never `sounds.tsx`, so there is no import cycle.
- `src/arcade/games/soundviz.tsx` — `LaneSVG` is now exported and takes `marks` (numbered
  badges ①–⑥ on the picture), `hi` (light one part) and `gap` (0–3, for the Gap Slider), and
  supports a new `open` mode for vowels. New exports: `LANE_PART`, `LANE_KEY`, `LaneKey`,
  `keyPartsFor`. `BreezeLanes` takes `showKey` (default true) and renders `LaneKey` under it.
- `src/arcade/games/sounds.tsx` — `PairCompare` now always renders both halves. New
  `VowelStory`, `ConsonantStory` and `ConsonantForge` wrappers; the five places that used to
  render a bare `VowelPanel` or `BreezeLanes` now render the two-part story instead.
- `src/arcade/games/sounds.css` — `.ss-*` and `.sd-key*` styles appended at the end.

**The picture key (the main ask).** Renjith marked three things on the air-road diagram and
asked for an explanation a child can read alone. Every part of the picture now carries a
number, and `LaneKey` ("🔎 What is this picture?") explains each one in English + Japanese
with a body check:
1 the air road · 2 the voice box (the wavy circle — his first mark) · 3 the moving dots (his
third mark) · 4 the brown blocks and the gap between them (his second mark) · 5 the 💥 pop ·
6 the dotted nose pipe.

**Both sites got the same key**, so the app and the websites now speak one picture language:
- `picture-key.js` — **new, identical file in both repos**. Self-contained (vanilla JS, injects
  its own CSS, uses each site's CSS variables so it follows the Day/Night/Meadow skins).
  Mounts into `<div id="pictureKey"></div>`. Adds: the interactive road with six sound types,
  the numbered cards, the buzz switch and the doorway slider; plus the `.twohalves` cards.
- `the-sound-forge/index.html` and `the-sound-garden/index.html` — each gained the
  `<div id="pictureKey">`, the "Garden first, Forge second" `.twohalves` section, and the
  `<script src="picture-key.js" defer>` tag. No other change.

**Not verified in this chat:** `bun install` could not reach the registry from the build
sandbox, so `bun run build`, `bun run lint` and `bun test` were **not** run. The three changed
`.tsx` files were transpile-checked with `bun build --no-bundle` (clean) and the two websites
were rendered headless with no console errors. Please run the three checks before publishing.

## 11 Nov 2026 (later): sign-in fixes, schools, PIN help, consonant animations

**Sign-in (Renjith's report: "older account" path, no teacher sign-out, no forgotten-password help, Enter did
nothing, ID clash between schools, squashed PIN buttons, "how do students sign up?")**
- `pages/account.tsx` — the email form for "an older account" is gone (there were never older student accounts).
  "🔑 I am the teacher" now goes straight to the Teacher page.
- `pages/extra.tsx` — `TeacherSignIn` is a real `<form>` (Enter signs in), with 👁️ Show password and
  **Forgot password?** (sends the cloud's reset email). `NewPassword` appears when the teacher opens that link.
  The Teacher panel has **🚪 Sign out** at the top, next to "Signed in as …".
- `lib/locks.tsx` — `auth.resetPassword`, `auth.recovery`, `auth.setNewPassword`, `auth.endRecovery`. The reset link
  returns to `<app>?reset=1`; the marker is kept in sessionStorage until the cloud has read its token, then the
  app goes to `#/teacher`. If the email link opens the wrong site, add the app's address in Lovable Cloud →
  Authentication → URL configuration (redirect URLs). **Unverified on the real cloud.**
- `data/schools.ts` — **new**. One line per school. The school id goes in front of the seat:
  `sakura-g7-1-12@class.invalid`. The school with id `""` keeps the old ids (`g7-1-12`), so nobody who already
  signed up loses their stars. With one school in the list, the school step is skipped. Statistics shows the
  class as `SK 7-1`. Never change an id after students have used it.
- `lib/studentId.ts` (+5 tests in `studentId.test.ts`) — optional `school` on `Seat`; parse accepts the prefix.
- `pages/signin.tsx` — school → grade → class → number → PIN. A visible **🆕 First time — make my PIN** box;
  a new PIN is typed twice. The PIN pad takes the keyboard (0–9, Backspace, Enter). After a wrong PIN:
  "Forgot your PIN? Ask your teacher". Students choose their own PIN; the teacher never sees it.
- `pages/account.css` — the PIN pad was squashed because `.u-keypad { margin: auto }` inside the `.u-auth`
  grid shrinks it to one digit wide: `.ac-keypad { width: 100% }`. Teacher-page styles also live here, so
  `arcade.css` and `components/shell.tsx` were NOT touched (the chess chat may be editing them).
- `pages/stats.tsx` — Statistics → a student → Teacher controls → **🔑 Forgot their PIN? New PIN**. Needs the
  cloud function below; without it the button explains what to upload.
- `supabase/functions/reset-student-pin/index.ts` — **new, optional, needs Renjith's OK** (it runs with the
  service key). Owner-only (`is_owner()`), and only for `…@class.invalid` seat accounts. Sets the password to
  `<PIN>-<seat id>`, exactly what `studentPassword()` builds.

**Sounds**
- Dark text on the dark Forge panels: `.ua button` (colour inherit, no background) beat `.sd-keybtn` and
  `.ss-switch`, and `.ss-block` never set a colour. Fixed in `sounds.css`.
- "The pen ↔ pan animation for every question": `soundviz.tsx` has `CSHAPE` (a mouth shape for every consonant:
  `close` = lips shut, `bite` = teeth on lip, `nose` = air through the nose) and `CTOUCH` (plain words).
  `TongueSVG` draws closed lips / teeth-on-lip, a nose arrow, and a red ✳ **touch!** where the tongue meets the
  roof (`touch` prop). Checked: t d n l tʃ dʒ k g ŋ touch; s z ʃ ʒ θ j r w h do not; p b m (lips) and f v (teeth).
  `soundstory.tsx`: `ConsonantCompare` (pair morph + mouth map + "what changes") and `ConsonantMorph` (rest → sound).
  `ConsonantGarden` now uses them, so every consonant question gets the animation. Single vowels now loop too.
- Ship or Sheep links: every pair now shows **🌸 Learn more in The Sound Garden** (`#pair=…`, vowels and
  consonants) and **🔥 Learn more in The Sound Forge**.

**The Sound Garden site — `tongue-studio.js` only**
- Contrast Lab: + the 6 vowel pairs Ship or Sheep uses (æ–ʌ, ɑ–ʌ, oʊ–ɔ, ɑ–ɜ, u–ʊ, ɔ–ɜ), with words to hear.
- New **Consonant Lab** tab: l–r, p–f, f–h, s–ʃ, s–θ, b–v, f–v (the 7 consonant pairs in Ship or Sheep), with the
  same morph, the red touch! ring, closing lips, teeth on lip and the nose arrow.
- `#pair=æ,ʌ` / `#pair=s,θ` opens the pair (IPA or studio keys; unknown pairs are added on the fly). It runs just
  after index.html's own `#pair=` handler (which opens the vowel's chart card), then scrolls to the studio.

**How it was checked here:** every changed file transpiles (`bun build --no-bundle`). `studentId.test.ts` 25/25
and `locks.test.ts` 6/6 pass under bun. The whole bun test run fails exactly the same 23 tests before and after
(all need jsdom / testing-library / Vite, missing here). With React from the sandbox and a fake cloud, real
clicks were run through: student sign-in (one and two schools, wrong PIN, first-time PIN with mismatch, keyboard),
teacher sign-in with Enter, wrong password, forgot password, reset link → new password → continue, and sign-out.
The Garden studio was run headless with deep links (no console errors). **Not run: `bun run build`, `bun run lint`,
vitest, and anything against the real cloud** (registry blocked).

## 11 Nov 2026 (evening): duplicate picture labels, leftover pictures, "+N more", Beat Chant music, no sideways scroll

**Redundant "MON" under the calendar (3D / drawings mode)** — `games/drawmode.tsx`. Text pictures (MON, 12, 1st)
get a hand drawing above the text. When the drawing already writes that exact text on itself (calendar "MON",
number card "12", date card "1st"), the element gets `.ua-drawn-self`: the drawing only, the duplicate text hidden.
The check reads the drawing's own `<text>` labels, so Japanese meanings (11月 etc.) always keep their text.

**"WED" with a picture behind it (flashcards, and every game that reuses a picture box)** — `games/drawmode.tsx`.
React reuses one picture element from card to card and resets its class, but the inline background, the moving-picture
data and drawmode's "big picture" pointer were left behind, so a text card showed the previous card's 3D picture
behind its letters. Reproduced on the original build: WED after 🔬 science, and THU, FRI, TUE, MON, SUN after other
cards. New `clearPic()` clears all of it whenever a picture box changes kind. Re-checked: 19/19 cards clean.

**"+1 more" was plain text** — `pages/main.tsx`: now a button (every grade) that shows all words, and "▲ Show fewer".

**🥁 Beat Chant v2** — `games/beatchant.tsx` (new) + `games/chantmusic.ts` (new) + `games/beatchant.css` (new);
`games/fun.tsx` re-exports it as `Beat` (play.tsx is unchanged). A live band made in code (drums, bass, chords, a
little tune; nothing downloaded), three styles: 🎵 Pop, 🧢 Hip-hop, 🏮 Matsuri (taiko + flute, yo scale). Count-in bar
"1 2 3 4!". "👂→🗣️ Repeat after me" (default): the app says the word, the class repeats on the next beat.
"🥁 Say it together": one word per beat (old style). A drum-roll "🔥 Faster!" bar between rounds, +8 BPM a round.
Last round 🙈 Mystery: pictures hidden (same order as round 3); in Repeat mode the class goes first and the app
answers. Music on/off, style, speed and mode are remembered on the device (`localStorage beat.v2`). Notes are
scheduled on the audio clock with a 140 ms look-ahead, so the beat stays steady on old tablets.
`chantPlan()` / `breakBars()` / `roundBpm()` are pure and exported (easy to unit-test later).

**Fit / full screen and sideways scrolling** — measured, not guessed: every game (123) in all 7 grades at laptop
1366×768 and phone 412×915 (+ TV 1920×1080 for g4/g7), with Fit on, before and after pressing Start.
- Cause 1 (the big one, JHS): square cards (`aspect-ratio: 1`) in `1fr` grids. Long Japanese meanings make a card
  tall, "square" makes it as wide, and the columns grow: Gomoku, Karuta, Bingo were up to ~800 px wider than the screen.
  Fix: `games/fitfix.css` (new, imported by fun.tsx): `min-width: 0` on grid items; text wraps instead.
- Shark Attack on phones: 3 cards a row under 520 px. Auction bid buttons wrap. Bingo's called-word list wraps.
- `games/appmode.tsx`: Fit now also checks WIDTH after the height fit (`widthFit`): if the page or the Fun Zone card is
  still wider than the screen (any future game, or the 🎛️ size knob above 100%), it shrinks a little more (not below
  60%). Also runs when Fit is off and on touch screens, so a sideways scroll is never left.
- arcade.css and components/shell.tsx were NOT changed (the chess chat may be editing them).

**How it was checked here:** the whole arcade was bundled with bun (React from the sandbox; no cloud, teacher mode)
and driven headless in Chromium, the original build next to the new one.
- Sideways overflow: original build 25 findings (g4 + g7, laptop/TV/phone). Final build: 1,722 game pages (123 games ×
  7 grades × laptop + phone), 0 findings, 0 page errors. Random-word cases were re-loaded 10× each.
- Flashcards g4 u3: original 6 of 19 text cards had a leftover picture; final 0 of 19.
- Beat Chant ran start to finish (count-in, listen/repeat, breaks, BPM steps), no errors; the music was recorded
  from the running app and the mix balanced (chords within ~2 dB of the bass for TV speakers).
- bun test: the same 23 failures as the original (sandbox lacks jsdom/testing-library), no new ones.
Not run: `bun run build`, lint, vitest, a real tablet.

## 11 Nov 2026 (evening): Blunder Radar 2.0 — audit + Batch 1 (🪞 The Mirror) + lint fix

**Brief.** Renjith's "Blunder Radar 2.0" document: 16 parts, 6 batches, five post-game stages
(1 Mirror · 2 Truth · 3 Diagnosis · 4 Rehabilitation · 5 Progress Report). This entry = the audit and Batch 1 only.

**Audit findings (before any change)**
- Game id was `gameTitle + colour + number of plies`: two games against the same player on the same day with the
  same length shared ONE record (sparring games collide most easily). Fixed in Batch 1 (below).
- `K('games')` keeps only the newest 12 games and each holds full `Review` objects (about 14 KB for a 17-move game).
  `K('mistakes')` keeps 400, `K('deck')` 80. History older than that is dropped. → Batch 2 (compact archive + backup).
- Mistake records store the REVIEW date, not the game date. → Batch 2.
- The small Radar engine looks 4–5 half-moves ahead. In the Opera game it calls 9…b5 fine and only sees the mate at
  move 15. It can prove a tactic; it cannot prove that a move was fine. Reviews carry `source` but no search depth.
- Openings were named from the first book entry at the point of departure: 1.e4 e5 2.Nf3 d6 was filed as
  "Italian Game". Fixed in Batch 1 (below).
- Reviews exist only for the moves the replay stopped on (Critical mode, "Stop and see report"); the whole-game
  graph (`useGameEvals`) covers every position.
- Time: `categorize` and `whyMissed` use the clock only when `%clk` is present (good, nothing invented).
- Already built, do NOT rebuild: Deep Think candidates (`radarThink.analyseCandidate`), Nemesis bot, Blink, Shape
  drills, deck with spaced repetition (0/1/3/7/16/35 days), dashboard, `whyMissed`, key moments.

**Batch 1 — done**
- New `radarReflect.ts` (logic, no React) and `RadarMirror.tsx` (UI), flat in `src/arcade/games/`. The logic file is
  NOT called radarMirror.ts: a name that differs from RadarMirror.tsx only by case breaks the import on Mac/Windows
  and in esbuild.
- Flow: load → colour → **🪞 Mirror** → replay → report. Sparring: game → Mirror → report. Teacher profile also has
  "⚡ Save and go straight to the analysis" (`AutoReview`: every one of my moves reviewed with a progress bar).
- Mirror screen: facts only (`mirrorSummary`: opening, castling, pawn structure, trades, phases, ending, clock yes/no;
  a test checks that no engine word appears), a board + move timeline with four marks (🔴 biggest mistake, ⭐ proud,
  😵 confused, ⚠️ missed a threat), seven questions. Required: feeling, biggest mistake (a move / none / don't know),
  threats, confidence. Nothing must be typed. "Skip" is recorded as skipped and never counted.
- Storage: `K('mirror')` = `Reflection[]` (newest first, 500 max, a few hundred bytes each; its own key, so it outlives
  the 12-game list). Re-importing a game offers "Keep my first answers".
- Report: `StageBar` + `MirrorReport` ("Prediction versus Reality") above the Blunder Coach. Verdicts: biggest mistake,
  proud move, threats, confused position (shown, never scored), confidence (over / under / well calibrated). Each has
  an Evidence fold and "🔁 Look at … again" buttons. Every mistake is tagged 🎯 clear tactical error / 🧭 positional
  judgement / 🤏 engine preference.
- Honesty rule: "the engine found nothing wrong" is scored ONLY when a strong engine said it (review source sf / pgn /
  cloud, or the whole-game scan ran on Stockfish). With the small engine the verdict is "Not confirmed, and not
  disproved" and gets no score.
- Trend (`assessmentTrend`): no number before 3 reflected games, a direction only from 4.
- `resolveGameId`: new id = hash of players, date, site, start position and EVERY move. A game already saved under the
  old id keeps the old id (checked by comparing moves), so old games, mistakes and cards are found and not doubled.
- `openingFacts`: PGN header first; the app's book only when the last followed book move belongs to one opening;
  else "No certain opening name". The report's opening label (and new mistake records) use it.
- `reviewPly(game, fens, i)` is now a module-level function in `BlunderRadar.tsx` (was inside `Play`).
- `pgn.ts`: the invisible BOM character in the regex is now written `\uFEFF`.
- Tests: `radarReflect.test.ts` (16) + `radar.test.ts` (45) pass; the whole project: 280 pass. Chromium at 390 px and
  1280 px: teacher flow (paste → Mirror → quick analysis → report), reopen from My games, old-format saved data
  (opens, nothing doubled), same game imported twice (one record), student flow (Mirror → replay, no quick button).
  No page errors.
- NOT tested in a browser: sparring → Mirror → report; real chess.com / Lichess downloads; Stockfish in the Mirror
  report (no engine files in the sandbox).

**Lint fix (CI "Lint" timed out after 10 minutes)**
- Cause: `eslint-plugin-prettier` ran Prettier inside ESLint and diffed every file against Prettier's defaults.
  `src/arcade/games/paperart.tsx` (530 KB) alone ran for more than 4 minutes.
- `eslint.config.js`: the plugin is out (`eslint-config-prettier` stays). `no-explicit-any` off; `@ts-nocheck` allowed
  only with a written reason; `a && b()` / `x ? f() : g()` statements allowed; `prefer-const` and `no-useless-escape`
  are warnings; `react-refresh/only-export-components` off inside `src/arcade`; `public`, `audit`, `tools`, `drizzle`
  ignored. Result here: 264 files, 0 errors, 52 warnings, 16 seconds.
- One real error it then showed, fixed: `sounds.tsx` line 1019 (`sfx.tick ? sfx.tick() : null;` → `if (sfx.tick) sfx.tick();`).
- `.github/workflows/ci.yml` was not in the zip, so it is unchanged. Lint can now lose `continue-on-error: true`
  when Renjith wants a red lint to stop the run.

**Still to do (in order; one batch per chat)**
- [ ] Batch 2: Honest Coach (8-point explanation per mistake, evidence counts "3rd time in 5 games"), recurring-mistake
      detection + "PATTERN ALERT", richer mistake record (game date, FEN after, eval source + depth, clock available,
      training status, repetitions, last reviewed), compact game archive beyond 12 games, export / import backup.
- [ ] Batch 3: root-cause level B with uncertain diagnoses (uses the Mirror answers), Mistake Family Tree,
      Alternative Universe (two boards side by side, legal + engine-checked lines).
- [ ] Batch 4: Candidate Move Laboratory (extend Deep Think: record 2–3 candidates + expected reply + reason, diagnose
      generation / forcing moves / calculation / evaluation / comparison), Invisible Threat Detector from own games.
- [ ] Batch 5: adaptive deck (1/3/7/14/30 days, move + threat + reason), Nemesis memory across sessions.
- [ ] Batch 6: Learning Index (9 measures, each with evidence and confidence), Decision-Making Profile (clock),
      weekly experiment, Winning Position Autopsy.

## 11 Nov 2026 (night): Blunder Radar 2.0 — Batch 2 (🗣️ Honest Coach + memory) + 🗂️ batch analysis of the last N games

**Added at Renjith's request:** analyse the last 25 games in one go and get one Honest-Coach report with many tips.

**New files (all flat in `src/arcade/games/`)**
- `radarMemory.ts` — logic only. `buildRecords` (old records + `gameDate`, `fenAfter`, `src`, `depth`, `hasClock`,
  `clkLeft`, `spent`, `bestSan`, `replySan`, `hk` kind, `hctx` context, `hconf` confidence, `hev` evidence).
  `honestKind` (12 kinds: threats, blind, hanging, miscalc, candidates, positional, premature, passive, exchange,
  king, opening, endgame; contexts time / convert / defend; time ONLY when the clock says so). `honestExplain` (the
  8 points). `recurring` (same shape + same kind in OTHER games: 2+ games = "PATTERN ALERT", 1 = "seen once, not yet
  a pattern", same shape + other kind = "look-alike"). `patternStatuses` (active / returned / improving / corrected).
  `honestVerdict` (one frank sentence over the last 5 games, with counts; names improvement only with numbers).
  `safeSet` (write + read back; trims on a full device), `saveRecords`, `logGame`, archive (`compactGame`, `pgnOf`,
  `archiveAdd`), `trainingOf` (from the deck), backup (`exportBackup`, `planImport`, `applyImport`: merge only,
  device always wins, nothing deleted).
- `radarBatch.ts` — `analyseGame` (every one of MY moves gets the normal `reviewMove`; positions between come from
  those reviews, so opponent moves get labels too) and `coachReport` (priorities = kinds with 3+ serious cases in
  2+ games, max 2; insights: winning positions converted, difficult positions saved, opponent gifts taken, unpunished
  blunders, wins that hide problems, clock (only from real clock data), phases, openings, colours, piece most
  often lost; strengths only from numbers; trend from 10 games; limits). `reportText` for copying.
- `radarWorker.ts` + `radarPool.ts` — Web Workers (`new Worker(new URL('./radarWorker.ts', import.meta.url),
  { type: 'module' })`, up to 4). Falls back to the main thread in small steps if workers cannot start.
  The REAL `vite build` (Vite 8 + TanStack Start + nitro) was run here: it emits `assets/radarWorker-*.js`.
- `RadarHonest.tsx` — `HonestPanel` (in every game report, under the Mirror panel; open for the teacher, folded for
  students), `EightPoints`, `BatchTab`, `CoachView`, `BackupTab`, `PatternList` (in the dashboard).
- `radarMemory.test.ts` — 23 tests.

**Changed files**
- `BlunderRadar.tsx`: screens `batch`, `coach`, `backup`; home buttons 🗂️ Analyse my last games, 🗣️ Honest Coach
  report (teacher profile only), 💾 Backup (teacher, either profile). Report: `buildRecords` + `saveRecords`
  (cap 400 → 800) + `logGame`; a compact archive copy once the whole-game evals finish; a batch game opened later
  does not add stats or cards a second time. Reset also clears archive, glog, mirror, batch.q.
- `coach.ts`: `Review.depth` (Radar engine search depth); deck cards get `reps` and `last` when graded.
- `importers.ts`: `chessComGames(name, max, months = 2)`, `lichessGames(input, max = 20)`; `splitRefs` splits pasted
  games without `[Event]` headers too.
- `RadarDash.tsx`: `PatternList`. `RadarMirror.tsx`: wording for batch games. `radar.css`: `.rh-*` styles.

**Storage (per profile, `radar.` / `radar.t.`)**: `archive` (≤150 games, ~0.5 KB each), `glog` (≤2000 lines),
`mistakes` (≤800, ~1 KB each), `batch.q` (resume queue, removed when a batch ends), `batch.src`, `batch.n`, `batch.me`.
No old data is rewritten; old records get a kind on the fly (`kindOf`, marked "possible").

**Verified here**: 84 Blunder Radar tests pass (also with the project's real vitest 4 config); the whole lint: 0 errors,
54 warnings, 17 s; `tsc --noEmit`: no errors in changed files (30 old errors in 6 test files, unchanged); real
`vite build` OK. Chromium 390 px: paste 7 games → 6 analysed in 13 s with a worker (1 skipped, colour unknown),
report, example 8 points, open-game, per-game panel with PATTERN ALERT and earlier boards, dashboard patterns,
backup download → import into an empty browser → import again ("nothing new"), main-thread fallback, Stop → Resume,
old saved data, student flow. No page errors, no sideways scroll.
**Not verified**: live chess.com / Lichess downloads (no internet in the sandbox), Stockfish in a batch, a real phone.

**Still to do**: Batch 3 (root causes level B using Mirror answers, Mistake Family Tree, Alternative Universe),
Batch 4, Batch 5 (batch games could feed Fix-my-blunders; today they do NOT add cards, so the 80-card deck is never
flooded), Batch 6.

## 11 Nov 2026 (late night): Blunder Radar 2.0 — Batch 3 (🩺 root causes, 🌳 family tree, 🌌 alternative universe) + 🎛️ filters

Renjith will upload Batches 1–3 together. His extra asks this time: the memory must point out repetitions any time;
choose the batch games by colour, dates (and more); filter the report the same way.

**New files (flat in `src/arcade/games/`)**
- `radarRoots.ts` — `diagnose(rec, {reflection, history, deck})`: 9 root causes (threat recognition, tunnel vision,
  calculation, comparing candidates, defence, time pressure, pattern not recognised, known-in-training-missed-in-games,
  rushed). Evidence sources: ♟️ position, 🪞 Mirror, ⏱️ clock (time pressure ONLY with clock data; enough time counts
  against it), 📚 history, 🔁 training (deck cards of the same shape), 🙋 the player. Rules: "high" needs 2 different
  sources; a cause that only the position supports is shown as a guess (uncertain); a tie within 1 point = "Uncertain:
  fits X and Y". `confirmRoot` / `rejectRoot` store `rootYou` / `rootNo` on the record (used by later diagnoses).
  `rootSummary` counts only clear diagnoses. `familyTree`: 6 fixed concepts (two threats at once · lines and rays ·
  guards and loose pieces · king safety · forcing moves and calculation · plans and judgement) → shape or kind → motif
  → cases; "underlying weakness" only with 3+ games AND 2+ different forms. `altLines`: real game vs best move + engine
  line (extended 2 plies at a time, every move legality-checked), both judged after the SAME number of half-moves.
- `radarFilter.ts` — `speedOf` (TimeControl → bullet/blitz/rapid/classical/daily), `passes`, `archivePasses`,
  `filterText`. Separate file so `importers.ts` does not load the engine.
- `RadarTree.tsx` — `DiagnosisBox`, `AltUniverse` (two boards, slider, "Explore universe B myself" with legal-move
  taps and an optional engine reply, undo), `RepeatNote` (live, in the replay when a move is revealed),
  `FilterBar`, `FamilyTree` screen.
- `radarRoots.test.ts` — 17 tests (fetch is faked for chess.com / Lichess).

**Changed**
- `importers.ts`: `chessComFind` (only the monthly archives inside the dates, up to 36 months), `lichessFind` (colour,
  since/until, perfType sent to the API; result filtered locally), `pasteFind` (newest first).
- `RadarHonest.tsx`: per-mistake 🩺 diagnosis + 🌌 button in the game report; the coach report has filters (saved in
  `coach.f`), a 🩺 Root causes section, diagnosis + 🌌 on each example, and a 🌳 button; the batch screen has filters
  (saved in `batch.f`) and shows "N matching (M looked at)".
- `BlunderRadar.tsx`: screen `tree`; home button 🌳 Mistake family tree (anyone with saved mistakes); `RepeatNote` in
  the replay (needs `gidNow`).
- `radarMemory.ts`: memory kept longer — `MAX_ARCHIVE` 150 → 300; when the 800-record list is full, the oldest small
  slips go first and serious mistakes stay (`keepSerious`).
- `radar.css`: `.rt-*` styles.

**Verified here**: 101 Blunder Radar tests (also with the real vitest 4 config); real `vite build` OK (worker emitted);
whole lint 0 errors; no type errors outside old test files. Chromium 390 px: family tree → case → cause → "Yes, that's
it" saved (diagnosis becomes high, 2 sources) → alternative universe (slider, explore with a legal move + engine reply,
undo, close); report filters (Black only, from a date, a filter with no match, clear); example diagnosis + universe;
batch filters on pasted games; live repeat note; plus the earlier Mirror, batch, backup, old-data and student checks.
No page errors, no sideways scroll. **Not verified**: live chess.com / Lichess (no internet here), Stockfish, a phone.

**Still to do**: Batch 4 (Candidate Move Laboratory: extend Deep Think; Invisible Threat Detector from own games,
using the CCT-L checklist), Batch 5 (adaptive deck 1/3/7/14/30, batch mistakes into the deck without flooding it,
Nemesis memory), Batch 6 (Learning Index, Decision-Making Profile, weekly experiment, Winning Position Autopsy).

## 12 Nov 2026: Blunder Radar 2.0 — Batches 4+5+6 (🧪 Candidate Lab, 👁️ Threat Detector, 👿 Nemesis, 📈 Learning
Index, ⏱️ Decision Profile, 🧪 weekly experiment, 🎭 wins autopsy) + ☁️ Lovable Cloud backup + 📬 coach-notes file

**New files**
- `src/arcade/games/radarSkills.ts` — logic for Batches 4–6. ⚠️ Named radarSkills (NOT radarGrow) because
  `radarGrow.ts` + `RadarGrow.tsx` differ only by case and break Mac/Windows/esbuild — same rule as Batch 1.
  Lab: `labPositions` (positions before your serious mistakes), `gradeLab` → five thinking steps (generating,
  forcing moves, calculating the reply, evaluating, comparing) each ✅/❌/➖ with the reason, saved to K('lab').
  ITD: `itdSession`/`threatExercise` (frozen positions from YOUR games; tap loose pieces, pick their strongest
  forcing reply; built from `cctl` facts — cctl lists THEIR forcing moves against the mover; options validated
  against the null-move legal list), saved to K('itd'). Nemesis: `nemesisQueue` (weakest ACTIVE pattern → own-game
  drills + unfamiliar built-in puzzles of the same shape + one spot check of a "corrected" pattern; `nemesisMore`
  adds one after a miss; no active pattern → it says so). Index: `learningIndex` (9 measures, each null without
  enough of the RIGHT data; n, confidence, evidence, delta from halves), `decisionProfile` (clock games only, real
  clk diffs), `startWeek`/`weekStatus` (baseline at start; no verdict before 3 analysed games; checklist use from
  stats.steps deltas), `winsAutopsy` (wins with your blunders or a lost spell).
- `src/arcade/games/RadarGrow.tsx` — the four screens (LabTab, ThreatTab, NemesisTab, ProgressTab).
- `src/arcade/games/radarCloud.ts` — ☁️ `backupKey` = SHA-256 of the passphrase (the passphrase never leaves the
  device), `cloudSave`/`cloudLoad` via the repo's supabase client (same import.meta.glob pattern as lib/locks.tsx),
  clear errors when the table is missing or offline.
- `radar-backup.sql` (repo root) — the one unavoidable DB step: table `public.radar_backups`
  (key = 64-char hash PK, profile, data jsonb, updated_at) with permissive RLS = capability-key model.
- `src/arcade/data/radarCoachNotes.json` — 📬 notes shown in the Honest Coach report; Claude writes this file from
  a downloaded backup, Renjith uploads it via GitHub, Publish → Update.
- `src/arcade/games/radarSkills.test.ts` — 18 tests (engine-light; cloud key tested with node's crypto.subtle).

**Changed**
- `coach.ts`: GAPS now [0,1,3,7,14,30]; cards carry `ease` (ok +0.05 to 1.3, fail −0.2 to 0.5; due = GAPS[box]×ease).
- `BlunderRadar.tsx`: screens lab/itd/nemesis/progress; home buttons (students behind the drill unlock); Deck now has
  the Batch-5 WHY step — a correct move alone does NOT move the card up; the danger must be named (3 choices), a wrong
  reason keeps the card in box 0.
- `RadarHonest.tsx`: `feedDeck` runs when a batch finishes (max 6 cards per batch, 2 per game, deck cap 80, never a
  known position) and the Done card says how many; BackupTab has the ☁️ passphrase save/load (load merges through the
  same planImport, device wins); CoachView shows 📬 Coach notes from the JSON file.
- `radarMemory.ts`: `feedDeck` exported.

**Storage added**: `lab`, `itd`, `nem`, `week`, `weeks`, `cloud.pp` (per profile). BACKUP_KEYS unchanged — add lab/itd
to the backup in a later batch if wanted.

**Verified here**: 119 tests (plain + the project's real vitest 4 config), real `vite build` OK (worker emitted),
whole lint 0 errors, tsc 0 errors outside the 6 old test files. Chromium 390 px: Lab full flow (candidates → choice →
expected reply → reason → 5-step verdict, saved), ITD (taps graded with ❗/✖ marks, reply options, saved), Nemesis
(target named from the active pattern, own + unfamiliar items, drill graded), Progress (index renders with honest
nulls + evidence, weekly experiment starts and refuses early verdicts, autopsy list), cloud save in a build without
supabase shows the clear "no Lovable Cloud connection" message. No page errors, no sideways scroll.
**Not verified**: the cloud round-trip against a real Lovable project (needs the SQL run + the live site), live
chess.com/Lichess, Stockfish, a real phone. The deck WHY step was not driven in the browser (logic tested).

**Remaining ideas (optional Batch 7+)**: lab/itd/nem/weeks into BACKUP_KEYS + cloud auto-save after each batch;
Nemesis inside the sparring bot (steer games toward the target shape); per-student cloud rows.

## 13 Nov 2026: 🎬 My Game Cinema (Blunder Radar) — stages 1–4 in one upload

"Your games. Your decisions. Your chess story." A finished, analysed game of the profile becomes an animated story on
the Lesson Theatre's motion engine, with Tsunagi presenting. Open it from: Blunder Radar home (🎬 My Game Cinema),
the Blunder Report (🎬 Watch this game as a story — ready when the whole-game analysis has finished), 📚 My games (🎬),
the Head Coach evidence cards (🎬 Watch the story) and the Lesson Theatre home.

**New files (all in `src/arcade/motion/`)**
- `cinemaStory.ts` — the logic. ⚠️ NOT named gameCinema.ts: it would differ from GameCinema.tsx only by case (the
  radarGrow / RadarGrow rule). Game model from the archive (`cinemaFromArch`), `findMoments` (🔴 blunder, 🟡 important
  decision, 🔵 missed opportunity, 🟢 strong decision, 🟣 combination, ⭐ their game-changing move; ≤3 per kind, ≤10 in
  all; "engine preference" records never shown; nothing measured without stored evaluations), `detailFor` /
  `prepareDetails` (stored better move / reply first, the Radar engine only fills gaps and is named), the 7 chapter
  scripts, `fullGameScript`, `replayScript`, `timeline`, `twoGames` (+5-row comparison), `takeaways`, and the honesty
  tags: every scene/move carries tag 'g' (actual game) or 'h' (hypothetical) → `tagMap` / `tagAt` / `lastActual`.
- `cinemaInsights.ts` — 🧠 My Game Insights (patternStatuses → observed / possible tendency / confirmed / improving,
  with positions + games counts; phase table only with 3+ games; "punishing their mistakes" with the Honest Coach rule),
  `patternScript`, the cinema log K('cinema'), `recordChapter` / `recordReplay` (→ GUIDED Mastery attempts only),
  `addGameToDeck` (max 2 per game), `nextReview`.
- `GameCinema.tsx` (screen: list → prepare → watch → insights), `cinema.css`.
- Tests: `cinemaStory.test.ts` (18, real games: Morphy's Opera Game 1858 + the Blackburne–Shilling trap, analysed by
  radarBatch.analyseGame), `cinema.test.tsx` (6, the screen).

**Changed**
- `ChessLessonPlayer.tsx`: optional props `showPhases`, `allowHints`, `controlsExtra`, `footer`, `boardBadge`, `onPlayer`
  (defaults = the theatre as before).
- `ChessLessonTheatre.tsx`: `LabTool` and `Prove` exported (LabTool takes `extra` positions, Prove a `backLabel`);
  link to the cinema.
- `theatreProgress.ts`: the mastery half of `markDone` is now `guidedToMastery` (same behaviour; shared with the cinema).
- `chessTruth.test.ts`: the exact K+P test got a 20 s budget (it takes ~5 s and timed out at the 5 s default when the
  new engine tests run in parallel). Test file only.
- `BlunderRadar.tsx`: screen 'cinema' (lazy chunk), home button, Report button, My games 🎬, dashboard reset clears
  K('cinema'). `RadarHeadCoach.tsx`: optional `onCinema`. `radarMemory.ts`: 'cinema' in BACKUP_KEYS. `help.tsx`: tip.

**Accuracy rules kept**: moves only from the PGN (a test checks that every move tagged actual IS the game's move in that
position, and that no move tagged hypothetical is); hypothetical lines legal by compile(); opening names only when
certain; no Stockfish anywhere in the cinema (test); evaluations always name their engine; when the opponent really
played the strongest reply, the story continues with the REAL next moves, never an engine line.

**Verified here**: 513 tests (45 files) pass, lint 0 errors, `vite build` OK (GameCinema is its own ~70 KB chunk),
tsc: no new errors (the only ones are in 3 old test files). Chromium at 1280 px and 390 px: list, chapters, blunder
questions, hypothetical badge, timeline → whole game at that move, two possible games, takeaways, insights; no page
errors, no sideways scroll.
**Not verified**: real chess.com / Lichess downloads (no internet here), a real phone, the live Lovable build.
**Found, not changed**: radarMastery.ts CONCEPT_EX "Into the hole" says d4 can never be attacked by a black pawn, but
in its position (pawns c6, d5, e6) …c5 attacks d4. Worth fixing the FEN or the hint.

## 13 Nov 2026 (later): clearer pictures, new word chips + word card, ⚔️ Criss Cross Attack

**Pictures (17 new clay pictures, `public/vocab/`, drawn by `scripts/vocab-art.py` "Batch 3" — every old picture is
byte-identical after a full regeneration)**
- have/had showed the hand-drawn 🤲 (open palms; it looked like two bowls). Past-tense rows (`ate|eat|食べた`) now show
  the BASE verb's clay picture above the base verb: `PAST_FORMS` in `data/vocabEmoji.ts` (ate→eat, went→go, saw→see,
  had→have, made→make, enjoyed→enjoy, played→play, watched→watch). New: act-eat, act-see, act-enjoy, act-play, act-watch.
- Found while checking: text pictures are looked up by their TEXT only (`drawmode.tsx` textMap), so Grade 6
  north/south/east/west (text N/S/E/W) showed the alphabet cards' nose, sun, elephant and whale. Now compasses
  (pos-north/south/east/west, one set). The alphabet letters keep their pictures.
- Town: police station / police box / fire station showed the CAR 🚓 / TRUCK 🚒 → buildings; temple 🛕 (Hindu) →
  Japanese temple. The audit's "left for later": fried noodles, salmon, grilled fish, desk. play 🎲 (dice!) → soccer.
- Test: `data/vocabBatch4.test.tsx`.

**Word chips + word card** — `components/wordcard.tsx` + `wordcard.css`, used in `pages/main.tsx` (unit page list).
Every chip: round picture tile, word in bold, the picture's own text as a small line (eat under ate). Tap → big
flashcard: picture, word, "eat → ate", Japanese, 🔊, ◀ ▶ (keys ← →, swipe), 🙈 hide the word, Esc closes.
Test: `components/wordcard.test.tsx`. Note: `.ua button{background:none}` beats single-class button rules — prefix them.

**⚔️ Criss Cross Attack** (Team tab, 📺) — from Renjith's "RED SET" slides. `games/crisscross.ts` (rules: deck,
shuffle-bag draw, seats each card reaches, stand/sit/reverse), `games/crisscrossgame.tsx` (screen; NOT crisscross.tsx),
`games/crisscross.css`; registered in `meta.ts`, `sentences.tsx` (CC_GAMES, lazy), `help.tsx`.
Flow: everyone stands → a question from the unit (picture→English, 日本語→English, or teacher asks) → tap the seat of
the student who answered → STOP / P → the deck shuffles, a card flips → beams show who moves → ✅ Do it (Enter) → SPACE.
Goal: the whole class sits before the timer ends. Cards: ROW 横, LINE 縦, CROSS 十字 (stand/sit), REVERSE, JANKEN WITH
SENSEI, PICK 3, the slides' "people who…" cards (16) + NEW: DIAGONAL 斜め, STAR ATTACK, NEIGHBOURS, FOUR CORNERS,
SHIELD; teacher's own cards (up to 12). Settings (rows, lines, minutes, deck, map on/off) saved as `cc.settings`.
Tests: `games/crisscross.test.ts`, `games/crisscrossgame.test.tsx`.

**Verified here**: 533 tests, lint 0 errors, strict tsc clean for all new/changed files, vite build OK (the game is its
own lazy chunk). Chromium on the real app (dev server, local codes 0000): Grade 6 unit 3 chips in emoji / drawings /
3D modes, the word card, Criss Cross setup → question → seat → shuffle → card → Do it at 1366 and 390 px; no page
errors, no sideways scroll. **Not here**: `public/f3d/` (3D emoji files) is not in the zip, so 3D tiles were empty in
this sandbox only. **Not changed**: radarMastery CONCEPT_EX "Into the hole" hint (…c5 does attack d4).

## 13 Nov 2026 (evening): ⚔️ Criss Cross Attack fixes
- Bug (Renjith's phone): when STOP was pressed before a seat was chosen, the card said "Tap the seat of the student
  who answered" but seat taps were ignored (they only worked in the question phase or after ✅). `tapSeat()` in
  `crisscrossgame.tsx`: question phase OR a card that still needs a seat → choose the answerer; after ✅, on a
  "people who…" card or with ✋ Fix by hand → stand ⇄ sit. Test: "bug 13 Nov" in `crisscrossgame.test.tsx` (3 rounds).
- Picture / 日本語 questions now have 4 choices (A–D): the answer + 3 other words with different pictures (this unit
  first, then the whole book: `choicesFor`). Wrong = red, crossed out, disabled; right = green + the word is said;
  the result goes to ctx.record. "👀 Show the answer" stays for the teacher.

## 13 Nov 2026 (later): 🔍 Guided Discovery in My Game Cinema
- In ▶ Whole game the replay now STOPS by itself before every verified learning event of the student (🔵 missed
  opportunity, 🔴 blunder, 🟡 costly decision). "Tsunagi has spotted something!" appears under Tsunagi with
  🔍 Explore this position. A hold on the replay clock (`MotionPlayer.hold/release`, `beat.held`) keeps it there:
  Play, ▶|, Move ⏩, the scrubber, the timeline, Chapter ▶ and the chapter strip cannot pass it. ⬅ / ◀ still work.
- Explore → the SAME board slot becomes the teaching surface (the replay clock stays frozen; the demo has its own
  temporary clock): Tsunagi shows the idea (hypothetical moves labelled 💭 WHAT COULD HAVE HAPPENED), the board returns
  to 🎬 ACTUAL GAME, then the student taps every glowing clue stage by stage (key piece → targets → landing square; for a
  blunder: their dangerous piece → your piece in danger → where it lands → the better move in purple). Wrong taps get a
  soft grey answer and never count; clues of later stages do not count early. Optional question (answer or skip) →
  "Excellent! You discovered all the clues!" → ▶ Continue the game (the real next move is played).
- Exit is always possible; the clues found are kept in the cinema log `K('cinema').games[gid].disc[momentId]`
  (`loadDiscovery` / `saveDiscovery` in cinemaInsights.ts) and the event stays locked until finished. NOT mastery: nothing
  goes to the Chess Mastery System.
- `guidedDiscovery.ts`: `detectTactic` verifies the pattern on the real position (fork of any piece, absolute/relative pin,
  skewer, discovered attack/check, double check, checkmate, back-rank mate, mating attack and material won along the
  stored line, hanging piece, winning capture, removing the defender, overloaded defender, promotion, check + attack).
  Nothing verifiable → a simpler "key piece + where it goes" discovery. No best move / reply → no discovery (no lock).
  `validateDiscovery` checks every clue against its FEN and every attack line in its position.
- Colours (cinema.css): gold opportunity · blue useful piece · red danger · cyan attack line · green found · purple
  alternative. Glows: halo + outline on the piece (`data-glow`), square glows, animated dashed arrows; still with
  "reduce motion".
- Not auto-detected (they fall back to the simpler explanation): deflection, decoy. Not gated: strong / combination /
  turning-point markers (they open the old event card).
- Files (all `src/arcade/motion/`): new guidedDiscovery.ts, GuidedDiscoveryMode.tsx, discoveryFixtures.ts,
  guidedDiscovery.test.ts, discovery.test.tsx; changed motionEngine.ts, ChessLessonBoard.tsx, ChessLessonPlayer.tsx,
  GameCinema.tsx, cinemaInsights.ts, cinema.css, cinema.test.tsx (the timeline-marker test now opens the discovery).

## 14 Nov 2026: 🪐 Tsunagi's Planet — Enjoy Communication comics + card makers (Grades 5 & 6, all 16 units)
- Tap the ☀️ SUN on the home island (ONE tap; 3D island: `scenery.sun` + a test in `islandTap` in tsukubastage.tsx;
  still drawing without 3D: the round `.tsu-sun-hit` button over the drawn sun) → `openTsunagiPlanet()`.
- The trip (TsunagiPlanet.tsx + planetArt.tsx): flash → warp through the stars → Planet Kizuna (きずな星, Tsunagi's
  home planet) grows → Tsunagi's house (shaped like Tsunagi: two peaks, window "eyes", the badge over a round door) →
  the camera flies in through the left window → his room pans to the treasure chest → he opens it → two albums float up.
  First visit ≈11 s, later visits ≈5.5 s (`TRIP`, store key `kizunaSeen`); ⏩ Skip; 🎛️ effects off / reduce motion →
  straight to the albums. Tall phones get a tighter framing (`CROP`).
- 🟧 Grade 5 = "Planet Kizuna Album" (Tsunagi + the paper aliens Zib, Pip, Blorp at Star School);
  🟦 Grade 6 = "Earth Album" (Tsunagi at Mr. Fox's Forest School with Tora, Pan, Kiki, Momo, Cam). The aliens and
  animals are the Paper Peek Comics dolls (games/paperart.tsx `Alien`, `Animal`); Tsunagi is always his real clay pose
  picture (`TsuPic`, mood → pose in `MOOD_POSE`), never redrawn.
- Each unit: a 4-panel comic (PlanetComic.tsx; panels revealed one by one, read aloud with speakLine, tap a bubble to
  hear it, あ toggles Japanese, store `kizunaJa`) modelling that unit's Enjoy Communication task, then ✏️ the card
  maker (CardMaker.tsx): Tsunagi's sample card + "my card"; DRAG chips into blanks or TAP chip → blank (a chip that fits
  only one empty blank goes straight in); blanks accept only their own chip groups; ▾ blanks open a list (dates,
  times, right/left, He/She, prices…); tap a filled blank to empty it; name typed in its blank; a/an follows the next
  word; the first word of a line gets a capital. Town card (G5 U5) draws the route map from the chosen blanks.
  ✨ Show friends (big card + the 4 talk steps: greeting → read your card → a question → closing, each 🔊) and
  ⬇️ Download (cardPaint.ts: 1500×1000 PNG drawn on a canvas; share sheet on tablets, normal download elsewhere).
  Each card is kept on the device: store key `kizunaCard:<unitId>`.
- Content: ecData.ts (`UNITS`, typed). Card frames = the textbook's model sentences; chips = the unit's nouns and
  adjectives (+ the few frequency words / actions / directions a frame needs). Tests: ecData.test.ts (every sample fills
  every slot with an allowed word, every slot is on a line, sentences built exactly) and planet.test.tsx (trip → albums,
  Skip, album → comic, Esc steps back, comic reveal, tap / drag / wrong blank / ▾ list / show / localStorage).
- Not done: teacher locks do not apply inside the albums (all 16 units open); no American-voice clips were made for
  the comic lines (they use the voice pack when a line matches, otherwise the tablet voice) — the lines are in ecData.ts
  if you want a Colab TSV.
- 14 Nov (fix): the GitHub upload put the 11 files straight into src/arcade/components/ (no tsunagiplanet/ folder), so
  "Imports resolve" failed. The files now LIVE THERE, flat: src/arcade/components/{open.ts, TsunagiPlanet.tsx,
  PlanetComic.tsx, CardMaker.tsx, cardPaint.ts, comicArt.tsx, planetArt.tsx, ecData.ts, ecData.test.ts, planet.test.tsx,
  tsunagiplanet.css}; their imports use ../lib, ../data, ../games, ./ui; tsukubastage.tsx imports './open'.
- 14 Nov (later): 🙂 tap the card's picture box → a face picker (FACES in ecData.ts: boys & girls, family, funny —
  ninja, superhero, wizard, robot, alien, dinosaur, unicorn…; Fluent 3D clay pictures, always 3D via `Clay`); the face
  goes big in the box with the main word as a badge, is kept with the card (`face`), shows in ✨ Show friends and in the
  ⬇️ PNG. Tsunagi's sample card shows Tsunagi. Tsunagi is drawn smaller everywhere (his pose pictures are ~400 px, so
  big = soft). ⛶ Full screen button on every planet screen (`FullBtn` in PlanetComic.tsx; leaving the planet leaves
  full screen). The comic page fits the screen's height (2 × 2) from 641 px wide.
  🎙️ `bun scripts/voice-planet.ts` → voice-lines-planet.tsv (207 dialogue lines: comics, Tsunagi's sample sentences,
  talk steps); `--words` → voice-lines-planet-words.tsv (also every chip word and ▾ option). Pack name tsunagi-planet;
  lines already in public/voice/index.json are skipped.

## 14 Nov 2026 (night): iPad home, 49 clay pictures, calendar, short-word voice fix, Blunder Radar phone fit + auto sync

**Home on the iPad** — the real bug: while Fredoka was loading (or blocked), `--u-display` (set in games/topbar.tsx) fell
through to the EMOJI fonts for the space character, and an emoji font's space is very wide: "Pick   your   grade",
"Word  of  the  Day", Tsunagi's bubble. `system-ui` now comes before the emoji fonts. Plus a tablet block at the end of
arcade.css (700–1366 px): Daily Challenge / Word of the Day as two equal columns, Word of the Day title at the top, grade
buttons in an even grid, space above the "nothing open" bar and the view switch, the note centred.
Checked in Chromium at 820×1180, 1180×820 and 1024×1366 (student and teacher), no sideways scroll.

**Pictures** — 49 new clay SVGs in public/vocab (scripts/vocab-art.py, "Batch 5" in data/vocabEmoji.ts):
daily routine set act-get-up … act-play-games (16, each with the same little clock: white face = day, navy = evening;
incl. go to bed for the set), play-tag (one child chasing another), place-bakery, place-restaurant, place-park,
play-sumo (two wrestlers in the ring), idea-new-years-eve (temple bell near midnight), adj-long (snake + arrow),
adj-low (cat under a low bar), adj-wonderful, adj-beautiful, act-drink, the four seasons (ONE tree through the year:
idea-spring/summer/fall/winter), Japan places (ONE map + gold pin + badge: hokkaido crab, tokyo tower, kyoto torii,
nara deer, osaka castle, hiroshima dove, okinawa hibiscus, hirosaki castle + sakura, tsukuba twin peaks + rocket),
place-great-wall, place-pyramids, place-big-ben, play-hiking/reading/drawing/camping/fishing/jogging.
JHS meanings added where the picture fits (park 公園、遊園地, restaurant, beautiful, wonderful すばらしい、すてきな,
大みそか, go to bed 床につく、寝る, camping キャンプ（生活）). tag|つけ札 and low|（値段）低い keep text on purpose.

**calendar** added to Grade 4 Unit 5 (Do you have a pen?) school supplies (📅).

**Voice** — see VOICE-PRONUNCIATION.md "Short words": notebook SHORT_LINE_FIX carrier, WORD_PHONEMES (live, read),
lib/shortfix.ts + scripts/voice-short.ts + ⬇️ Short-word fix list button in 🎤 Read Along → 🎙️ Voice (teacher).
voicepack.ts: `voiceKeys()`. Tests: lib/shortfix.test.ts.

**Blunder Radar**
- Phone fit: Head Coach evidence cases (`.rh-pcase`) are now board | text with the two buttons in their own row
  (`.rh-pacts`) under both. Before, the buttons were a third column and the text became one word wide.
- 🔄 Auto sync (games/radarSync.ts): once a passphrase is set in 💾 Backup, every device syncs by itself — when Blunder
  Radar opens, on returning to its home screen (at most every 20 s) and when the tab is hidden. Three-way merge per
  part with fingerprints of the last sync (`sync.h`): only one side changed → that side; both → lists combined by id
  (this device wins a tie), single values keep this device; first sync on a device → lists combined, single values from
  the side with more analysed games. Same cloud row and JSON as the Backup (radar-backup.sql RPCs, no DB change).
  Home shows a sync line; Backup has "🔄 Keep my devices in sync automatically" (on) + "🔄 Sync now".
- Bug fixed: "☁️ Load from cloud" passed an OBJECT to planImport (which parses text), so it always said "not JSON".
- BACKUP_KEYS += nem, weeks, week. Storage added: cloud.auto, sync.h, sync.state, sync.try (per profile).
- Tests: radarSync.test.ts (merge rules + a laptop → cloud → phone round trip with a fake cloud).
- Not verified: the real Lovable Cloud round trip (needs the live site; same RPCs as the Backup buttons), a real phone.
