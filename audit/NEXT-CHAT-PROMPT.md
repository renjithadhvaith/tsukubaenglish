# NEXT-CHAT-PROMPT.md (after the audit of 2026-11-11)

Upload the newest `tsukubaenglish-code.zip` with this file. Read `audit/01-findings.md`, `audit/02-fixes.md` and `audit/03-needs-my-approval.md` first.

## Rules (same as before)
No git history rewrites. Keep build, tests green. Do not weaken TS or ESLint. No design, copy, rule or content change unless it fixes a bug. Short chat replies; detail in files. Zip with numbered folders that match repo paths, plus the exact GitHub upload link per folder.

## State
- Fixed and delivered: A1, A2, A3 (app), A5–A11, G1, README line, CI, data validator, 63 new tests, first lazy-loading step (−19% first download).
- Still unverified by a real `bun run build / lint / test`: paste the results here: ______
- My answers to `audit/03-needs-my-approval.md` (write yes / no / later per item):
  1 edge function ___ · 2 SQL hardening ___ · 3 accounts (option 1/2/3) ___ · 4 fail closed ___ · 5 delete files ___ · 6 AGENTS lines ___ · 7 error texts ___ · 8 service worker ___ · 9 lint (A/B) ___ · 10 optional ___

## Do next
1. Fix anything red from my test / build results above.
2. Apply the items I said yes to, one batch each, with tests.
3. Continue Phase 4: lazy-load `data/comics.ts`, `data/teacherQuiz.ts`, `data/drawings.ts`, `games/help.tsx`, `games/sounds.tsx`, `games/livequiz.tsx`. Report sizes before and after.
4. Update `audit/02-fixes.md`, `audit/99-final.md` and this file.
