# 02 · Fixes (Phases 2, 3 and 4)

No git history was touched (the zip has no `.git`). No TypeScript or ESLint setting was changed. No design, game rule or saved content was changed, except the three bug fixes marked ★, which change what a student sees.

**How it was checked here** (real `bun run build / lint / test` are still **unverified**, see `99-final.md`):
- **Real CI run on GitHub (11 Nov): Data check ✅, Tests 240 passed (240) ✅, Build ✅.** Lint is shown but not enforced (finding H7).
- Pure tests with a vitest stand-in here: 203 pass, 0 fail. 3 jsdom files and 1 fake-timer file could not run in the sandbox; CI covers them.
- The real Arcade in headless Chrome, 360 × 740, React 19: **142 pages and games opened, 0 errors, 0 pages wider than the screen**, before and after the fixes.
- Data validator: 0 errors.
- New files are in Prettier style and have no `any`.

## Batch 1 · Results are saved once, for the right student
| Finding | What changed | Test |
|---|---|---|
| A1 | `lib/tracking.ts` `flush`: one flush at a time; sends only the signed-in student's events; each part leaves the queue when saved. Another student's leftovers wait for that student. | `lib/tracking.test.ts` (8 tests) |
| A9 | `pages/play.tsx`: `logAttempt` and `logAnswer` get grade, unit and game from the game page, not from the address bar. | `tracking.test.ts` "logs the grade, unit and game it is given" |
| A11 | `lib/tracking.ts`: forgets the remembered user on every sign-in / sign-out. | Not unit-tested: needs the real auth events. Covered by reading; check 6 in `99-final.md`. |

## Batch 2 · Locks stay cloud locks on bad Wi-Fi
| Finding | What changed | Test |
|---|---|---|
| A2 | `lib/locks.tsx`: `loadClient` now tells "no cloud" (local mode) from "the client file did not arrive" (`CLOUD_AWAY`). When away: saved lock list stays, lock screens say offline, the local teacher code is refused, it retries every minute and when the network returns. A device that has ever had cloud locks never goes to local codes. With no saved list, everything stays closed. | `lib/locks.test.ts` (6 tests). Browser check: with the client file blocked, the original shows "Enter the teacher code (first time: 0000)"; the fixed build shows the cloud sign-in and keeps the saved list. |
| A10 | `lib/locks.tsx`: one refresh at a time; page changes trigger a lock check at most every 4 s. The 60 s timer and every teacher action still refresh at once. | Browser check: 6 quick page changes made 6 lock requests before, 0 after. No unit test (needs the React provider with jsdom). |

## Batch 3 · Teacher questions past 1,000
| Finding | What changed | Test |
|---|---|---|
| A3 (app) | `lib/quizbank.ts`: new `fetchQuizRows` reads 1,000 rows at a time, ordered by date then id. | `lib/quizbank.test.ts` (4 tests) |
| A3 (edge function) | **Not applied.** Ready file: `audit/proposed/quiz-to-github.index.ts`. | see 03 |

## Batch 4 · Small crashes and wrong screens
| Finding | What changed | Test |
|---|---|---|
| A5 | `components/koibook/scenes.ts`: added the missing `shade()` colour helper. | `components/koibook/scenes.test.ts` (3 tests). The drawing itself: look at the fox once. |
| A6 | `lib/router.ts`: `parseHash` + `safeDecode`; a bad `%` no longer throws. | `lib/router.test.ts` (4 tests). Browser: `#/%` opens Home. |
| A7 | `lib/arrays.ts` `sameSentence`, used by `games/classic.tsx` Sentence Builder; the sentence is trimmed before it is cut into words. | `lib/arrays.test.ts` |
| A8 ★ | New `lib/grades.ts`; `pages/account.tsx` Grade list is now 3–9, shown as "7 (中1)", "8 (中2)", "9 (中3)". Saved value is still the number. | `lib/arrays.test.ts` "sign-up grades" |
| A13 | `games/radar.test.ts`: removed the second `import { quickEval }`. This is what made `bun run test` fail. | the file's own 45 tests now run |
| A14 | `games/appmode.tsx`: `hash()` copes with no `location`, and the 80 ms timer does nothing once the page is gone. | covered by the suite finishing cleanly |
| H3 | `README.md`: removed "Implement exactly the screenshot and nothing else". | none (text) |

## Batch 5 · Answers that give themselves away
| Finding | What changed | Test |
|---|---|---|
| G1 ★ | `data/quizFix.ts` `evenEndings`, called by `fixQuiz`: when only the right answer ends with a full stop (or only it does not), the missing full stops are added **on screen**. Saved questions are untouched. Short forms like "the U.K." are left alone; "?" and "!" are never added. 65 give-aways → 3 left (those three use "!" or mixed endings; listed by the validator). | `data/quizFix.test.ts` (7 new tests, one checks every built-in and teacher question) |

To undo G1 only: delete the two lines after `const even = evenEndings(` in `fixQuiz`.

## Phase 3 · Safety net
| What | File |
|---|---|
| CI on every push and pull request: install, data check, lint, tests, build. Each step runs even if an earlier one failed. Lint does not fail the run yet (finding H7). | `.github/workflows/ci.yml` |
| Data validator: quiz (built-in + teacher), sentences, word lists, key sentences, phonics. Errors stop CI; warnings are counts. `bun scripts/validate-data.ts --all` lists every warning. Today: 0 errors, 155 warnings (140 words with no Japanese in g3–g6, 8 + 3 answer give-aways, 2 double words, 2 phonics words with no stress mark). | `scripts/validate-data.ts`, `src/test/validate-data.test.ts` (5 tests) |
| Scoring and saved progress: stars, best-stars never go down, broken storage, every unit resolves, lock ids unique. | `lib/core.test.ts` (9 tests) |
| Daily Challenge memory and streak: boxes, due order, freeze once a week. | `lib/rewards.test.ts` (11 tests) |
| Routing, locks (cloud and fallback), results queue, quiz loading | the tests in batches 1–4 |

Not added: jsdom tests of the lock provider and the game page. I could not run Testing Library here, and an untested test file would likely turn your CI red.

## Phase 4 · Performance
| | Before | After |
|---|---|---|
| App JavaScript loaded before Home (minified) | 3,315 KB | **2,674 KB** (−19%) |
| gzip | 984 KB | **834 KB** |
| brotli | 786 KB | **670 KB** |
| CSS | 267 KB | 267 KB |

Measured with esbuild on `src/arcade` (React, Supabase and Radix not counted). **Unverified:** the real vite numbers; expect the same difference.

What changed (D1, first step):
- New `games/lazyGame.tsx`: a game that downloads when it is opened, with "Loading… よみこみ中…" and a "Try again もういちど" button if the download fails.
- New `games/gameNeeds.ts`: the small "can this game be played here?" checks, so `games/meta.ts` no longer imports the big files.
- `games/sentences.tsx`: 📖 Paper Peek Comic and 🕵️ Slip Master use `lazyGame`. This moves `paperart.tsx` (362 KB) and `slips.ts` + `slipmaster.tsx` (about 265 KB) out of the first download.
- `games/papercomic.tsx`, `games/slipmaster.tsx`, `games/meta.ts`: import lines only.

Browser check: both games open and play their first screen from `#/g7/u1/papercomic`, `#/g6/u6/papercomic`, `#/g7/u1/slips`; Slip Master in Grade 3 still shows its "Grades 5–9" message.

Not done (next steps, biggest first): `data/comics.ts` 241 KB, `data/teacherQuiz.ts` 229 KB, `data/drawings.ts` 98 KB, `games/help.tsx` 95 KB, `games/sounds.tsx` 89 KB, `games/livequiz.tsx` 60 KB. Each needs a small index file or an async start, so I stopped where I could still test every step.
