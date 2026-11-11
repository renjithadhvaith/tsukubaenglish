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

## Batch 6 · Student accounts without email (C1)
Students no longer type an email address or a password. They tap **grade → class → number**, then a **4-number PIN**.

| What | File |
|---|---|
| Who a student is: `g7-1-12`, built from the taps. The cloud needs an email-shaped name, so the app makes `g7-1-12@class.invalid` — `.invalid` is reserved by RFC 2606 and can never reach a real mailbox. Password is built from the seat and the PIN (the cloud wants 6+ characters; a PIN is 4). | `lib/studentId.ts` (new) |
| The tap screen: three grids and a PIN pad, with "You are 中1-1 12番. Not you? Press Back." before the PIN. First time: "This is my first time" makes the account with that PIN. Wrong PIN on a number already in use says so in English and Japanese. | `pages/signin.tsx` (new), `pages/account.css` (new) |
| Account page uses the tap screen; the old email form is still there behind "I am the teacher, or I have an older account", so nobody is locked out. A tapped-in student can change their nickname but not their class or number. | `pages/account.tsx` |
| Footer no longer claims nothing is saved. | `components/shell.tsx` |
| Seat number column + "a student may delete their own progress" policies. **Not applied** — run it yourself. | `audit/proposed/0009_student_seat.sql` |

**Why the nickname problem goes away:** the nickname is decoration. A child who is "Taro" today and "ドラゴン" tomorrow is still account `g7-1-12`, so their stars, streak and stickers follow them. Verified on a local database: renaming leaves the seat and class untouched.

**Checked here:** 20 unit tests (`lib/studentId.test.ts`) · the real screen driven in headless Chrome at 360 px against a fake cloud — first sign-in creates one account and one student row, signing out and back in with the same taps lands on the **same** account, a wrong PIN on a used number is refused and creates nothing, 0 console errors · RLS on a local PostgreSQL: a classmate cannot see, delete or change another student's rows.

**Still works without the migration:** if `0009` has not been run, the app saves the student's row without the seat number.

## Batch 7 · Teacher controls over student accounts
Found while answering "how do I revoke an account?": the Teacher page could delete a student's results, but the student signed straight back in; and **nobody but the student could change a rude nickname.**

| What | Where |
|---|---|
| **Pause an account.** The student can still sign in and see their old results, but nothing new is saved and they cannot rename themselves. The app tells them why, in English and Japanese. | `0010` + `pages/stats.tsx`, `pages/account.tsx` |
| **Change a nickname.** The teacher can fix a rude or confusing one. | `0010` + `pages/stats.tsx` |
| **Seat number in the Students tab** (new "No." column) and on the student's detail page, so a rename cannot hide who someone is. | `pages/stats.tsx` |
| A paused account is marked ⏸ in the list and on the detail page, with the reason. | `pages/stats.tsx`, `pages/stats.css` |

Enforced in the database, not just the screen: the insert policies now also check the pause, so a paused student saves nothing even from the console.

**Checked on a local PostgreSQL:** a student cannot pause or rename anyone, nor read the pause table; a teacher cannot pause a teacher; a paused student cannot save a score or rename themselves but still sees their own old results; unpausing restores everything; another student sees none of it.
**Checked in a browser:** the Students tab shows the seat number, rename works and is confirmed on screen, pausing records the reason and marks the row ⏸. 0 console errors.

**Not possible from the app:** deleting the login itself and resetting a PIN both need the service-role key, which must never be in a browser. See `03` item 11.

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
