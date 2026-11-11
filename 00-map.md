# 00 · Map of tsukubaenglish (from the zip of 2026-11-10)

## Phase 0 result: build, lint, tests
| Check | Result |
|---|---|
| `bun install` | **Not run.** This chat's sandbox blocks package downloads, and the zip has no `node_modules`. |
| `bun run build` | **unverified** (needs vite + Lovable config) |
| `bun run lint` | **Almost surely red before any change of mine.** ESLint could not run here, but the config makes Prettier style an error, and `prettier --check` (which I could run) fails on **220 of 236** source files in your zip. See finding H7. |
| `bun run test` | **unverified with real vitest.** With a small stand-in for vitest: **132 tests pass, 0 fail** in the zip as uploaded. 3 files need jsdom + Testing Library and 1 needs fake timers; those were not run. |
| Stand-ins used | esbuild bundle of `src/arcade` (syntax + size) · the real Arcade running in headless Chrome at 360 px with React 19 (142 pages and games opened, 0 errors) · `tsc` scan with `@ts-nocheck` removed · Prettier 3.8 · PostgreSQL 16 with a Supabase stub for the migrations and RLS. |

**Your check (2 minutes, on your PC or in Lovable):** `bun install && bun run build && bun run lint && bun run test` and send me any red output.

## Size
307 files, about 81,000 lines of TS/TSX/CSS in `src` (5.0 MB of source). 88 of 236 TS files start with `// @ts-nocheck`.

## Entry and routing
- TanStack Start. Only one real route: `/` (`src/routes/index.tsx`) → `<ClientOnly><Arcade/></ClientOnly>`. Any other path shows the English 404.
- Inside the Arcade everything is **hash routing** (`src/arcade/lib/router.ts`):

| Hash | Page | File |
|---|---|---|
| `#/` | Home (grade carousel, Fun Zone, Tsunagi) | `pages/main.tsx` |
| `#/g7` | Grade page | `pages/main.tsx` |
| `#/g7/u1` | Unit page (10 tabs) | `pages/main.tsx` |
| `#/g7/u1/quiz` | Game page | `pages/play.tsx` |
| `#/daily/g7` | Daily Challenge (SRS) | `pages/play.tsx` |
| `#/teacher` | Teacher: locks, sections, quiz editor, booklet | `pages/extra.tsx`, `master.tsx`, `sections.tsx`, `quizedit.tsx` |
| `#/stats` | Teacher statistics | `pages/stats.tsx` |
| `#/account` | Student sign-in and "My progress" | `pages/account.tsx` |
| `#/stickers` | Sticker book, trophies | `pages/extra.tsx` |
| `?s=<id>#/g/u/game` | Share link for one game | `lib/share.tsx` |

## Content
| Grade id | Book | Units |
|---|---|---|
| g3, g4 | Let's Try 1, 2 | u1–u9 |
| g5 | New Horizon 5 | talk, u1–u8 |
| g6 | New Horizon 6 | u0, talk, u1–u9 |
| g7 | New Horizon 1 (中1) | u0–u10 |
| g8 | New Horizon 2 (中2) | u0–u7 |
| g9 | New Horizon 3 (中3) | u1–u6 |

Every grade also has `mix`. Lock ids in the app and in the migrations match exactly (76 grade/unit locks + 70 section locks).

## Games (`src/arcade/games`, list in `meta.ts`)
123 entries in 10 tabs: Warm up 4 · Listen 12 · Sounds 16 · Speak 7 · Read & Write 12 · Sentences 10 · Think! 6 · Team 10 · Activities 31 · Fun 15.
Big ones: `paperart.tsx` (532 KB, Paper Peek comics), `funzone*.tsx` (Fun Zone, quiz games), `sentences.tsx`, `sounds.tsx` (phonics), `livequiz.tsx` (Kahoot-style, realtime broadcast), `BlunderRadar.tsx` + `Radar*.tsx` (chess trainer, lazy), `ride3d.tsx` (three.js from a CDN), `chess3d.tsx`.

## Data files (`src/arcade/data`)
`units.ts` (words + sentences) · `esQuiz.ts`, `jhsQuiz.ts`, `quizExtra.ts` (844 built-in questions) · `teacherQuiz.ts` (878 rows, written by the edge function) · `quizFix.ts` (wording fixes) · `keySentences.ts` · `phonics.ts` (1,423 words) · `slips.ts` · `comics.ts` · `paperart.tsx` · `drawings*.ts` · `wordEmoji.ts`, `vocabEmoji.ts` · `grammarMagic.ts` · `levelWords.ts`.

## Libraries (`src/arcade/lib`)
`locks.tsx` (cloud + local locks) · `sections.ts` · `tracking.ts` (results queue) · `quizbank.ts` (teacher questions) · `share.tsx` · `rewards.ts` (stickers, SRS, streak) · `trophies.ts` · `speech.ts`, `voicepack.ts`, `pronounce.ts`, `sfx.ts` · `core.ts` (storage, word parsing, stars) · `settings.tsx`, `view.ts`, `level.ts`.

## Supabase (project `vxiqfwhquaxddenzpwtt`)
| Table | Who can do what (from the SQL, tested on a local copy) |
|---|---|
| `owners` | nobody directly; `claim_owner()` makes the first signed-in user the teacher |
| `locks`, `lock_tries`, `lock_flood` | nobody directly; `lock_status`, `verify_try`, `teacher_update`, `teacher_clear_tries` |
| `students`, `attempts`, `answers` | a student: own rows only; teacher: read and delete all |
| `quiz_questions` | everyone reads; only the teacher writes |
| `share_links`, `share_tries` | nobody directly; `share_create/close/list/status/open` |
| `fun_scores`, `trophy_stickers` | own rows; `fun_top3`, `claim_trophy` |

Migrations: journal lists 8 (0000 → 0007). 5 extra `.sql` files are not in the journal (see finding B1).
Edge function: `supabase/functions/quiz-to-github/index.ts` (the real one). `supabase/index.ts` is a byte-identical stray copy.
Realtime: broadcast channels `lq-<pin>` for the Live Quiz (no table).

## Scripts and tools
`scripts/voice-*.ts|mjs`, `scripts/colab/Learning_Hub_Voices.ipynb` (voice packs) · `scripts/make-critter-sounds.py` · `scripts/vocab-art.py` · `tools/tsunagi-blender/*.py`. None run in the build.

## Static files (`public`, 12 MB in the zip)
Stockfish wasm 7.1 MB (teacher only, on demand) · `tsunagi/` 3.9 MB · `vocab/` 0.8 MB · icons, manifest. No service worker. `public/voice/` is **not in the zip**.
