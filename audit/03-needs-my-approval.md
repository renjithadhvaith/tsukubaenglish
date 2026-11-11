# 03 · Needs your approval (nothing here was applied)

Order: most useful first. Each item: what, exact steps, how to check, how to undo.

## 1 · Edge function: read all questions, drop the service-role key (A3, C6)
- **File ready:** `audit/proposed/quiz-to-github.index.ts` (same as today's function, two changes: reads in pages of 1,000 with the caller's own client; `SUPABASE_SERVICE_ROLE_KEY` is no longer used).
- **Steps:** copy it over `supabase/functions/quiz-to-github/index.ts`, let Lovable deploy the function, then in the app: Teacher → Quiz questions → change one question and save.
- **Check:** GitHub shows a new commit on `src/arcade/data/teacherQuiz.ts` with "878 rows" (your current count) in line 3.
- **Undo:** put the old file back and redeploy.
- **Unverified:** I cannot run Deno functions here.

## 2 · SQL hardening (B4, C3)
- **File ready:** `audit/proposed/0008_harden.sql`. Tested on a local copy: default locks left 0, `0000` refused, existing codes still work, teacher can set new codes, `claim_owner` refused.
- **Before:** in the SQL editor run `select count(*) from public.owners;` → must be **1**. And `select id from public.locks where is_default and enabled;` → these are the locks that will need a new code from you.
- **Steps:** paste the file into the SQL editor and run it. Then Teacher → Master switch → set a 6-digit code for the locks from the list.
- **Effect for students:** a lock that was still on 0000 stays shut until you set its code.
- **Undo:** written at the bottom of the SQL file.

## 3 · Student accounts — BUILT, needs two things from you (C1)
Decided 11 Nov: option 1, class + number + PIN, no email. The code is in this delivery.

**(a) Run `audit/proposed/0009_student_seat.sql`** in the SQL editor. Adds the seat-number column and lets a student delete their own progress. Tested on a local copy: runs twice safely; a classmate still cannot touch another student's rows. The app works without it (it just saves no seat number).

**(b) Check one cloud setting: "Confirm email" must be OFF.** Class addresses end in `@class.invalid` and can never receive mail, so if confirmation is on, no student can finish signing up. In Lovable Cloud / Supabase: Authentication → Sign In / Providers → Email → **Confirm email** → off. **Unverified by me.** If a student sees "The account was made but could not sign in", this is why.

**Also worth doing:** tell students their PIN is like a locker code. A 4-number PIN on a known seat is weak — a classmate can try their friend's number. What sits behind it is only scores, and you can reset a PIN, but it is not a secret worth trusting. For the same reason, do not put anything private behind a student account.

**Accounts made before today** still work through "I am the teacher, or I have an older account". Tell me how many exist and I will write a move-over plan; if it is only a handful, starting fresh is simpler.

## 3b · Teacher controls (run after 0009)
**File ready:** `audit/proposed/0010_teacher_controls.sql`. Adds pause/restart, teacher rename, and the pause check inside the insert policies. Tested on a local copy, runs twice safely.
Until you run it, the Teacher page shows "Teacher controls are not set up yet" when you press those buttons; everything else works as before.

**Where it all lives:** 🔑 Teacher → 📈 Class statistics → **Students** tab → tap a student → **🧑‍🏫 Teacher controls**.

## 11 · PIN reset and deleting a login (optional, needs an edge function)
Pausing covers most classroom problems. Two things it cannot do:
- **Reset a forgotten PIN.** Today the only way is to pause the account and let the student start on another number, or clear their row so a fresh PIN can be set on a free one.
- **Delete the login itself.** Pausing leaves it in place, unusable.
Both need the service-role key, so they need a small edge function like `quiz-to-github` (owner-checked, calls the admin API). Say the word and I will write it; it is about an hour, plus a deploy.

## 4 · Fail closed when the lock list has never loaded (A4)
- **Change:** `lib/locks.tsx` `isOpen`: `if (!r) return ready && online;` (one line), same idea in `lib/view.ts`.
- **Risk:** if the school filter blocks Supabase, a new tablet shows only lock screens (today it shows everything).
- **Undo:** revert the line.

## 5 · Delete stray files (B1, B2, B5, D4, H2, H3)
Schema-safe (B1 verified locally). Delete in GitHub (open the file → ⋯ → Delete file):
| File | Why |
|---|---|
| `drizzle/migrations/0003_lock_tries.sql` | fully inside `0003_0004_sections.sql` |
| `drizzle/migrations/0004_sections.sql` | same as `0003_0004_sections.sql` |
| `drizzle/migrations/0005_quiz_questions.sql` | same as `0004_0005_quiz_questions.sql` |
| `drizzle/migrations/0006_quiz_no_repeats.sql` | same as `0005_0006_quiz_no_repeats.sql` |
| `drizzle/migrations/0007_share_links.sql` | same as `0006_0007_share_links.sql` |
| `supabase/index.ts` | copy of the edge function |
| `src/public/manifest.webmanifest` | copy of `public/manifest.webmanifest` |
| `src/arcade/data/1-data-quizFix.ts` | old copy, not used |
| `src/arcade/data/2-data-quizFix.test.ts` | same tests twice |
| `src/arcade/components/voicepicker.tsx` | not used, broken import |
| `NEXT-CHAT-PROMPT-ADD.md`, `new-pictures-preview.png` | working files (keep if you still use them) |
- **Before deleting the migrations:** run the three SQL checks in finding B1.
- **Undo:** GitHub → the delete commit → Revert.

## 6 · AGENTS.md additions (B3, C2)
Suggested lines:
- "Never run `drizzle-kit push` or `drizzle-kit generate`: `drizzle/schema.ts` is empty on purpose; the schema is the hand-written SQL in `drizzle/migrations`."
- "Locks are classroom management, not security: all content is in the browser. Never put test answers behind a lock."
- "Supabase returns at most 1,000 rows per request: read tables in pages."

## 7 · Error messages a beginner can read (F1)
Copy changes, so yours to approve. Suggested (English + easy Japanese):
| Where | Now | Suggested |
|---|---|---|
| `src/routes/__root.tsx` error page | "This page didn't load" | add 「ページを ひらけませんでした。もういちど ためしてね。」 |
| 404 | "Page not found" | add 「ページが ありません。」 + a Home button |
| `pages/play.tsx` | "Game not found." | add 「ゲームが ありません。」 |
| lock screen | "Offline: ask your teacher." | add 「インターネットに つながっていません。先生に きいてね。」 |
| `pages/account.tsx` | raw "Invalid login credentials" | "Wrong email or password. メールか パスワードが ちがいます。" |

## 8 · Service worker for offline and flaky Wi-Fi (D3)
Caches the app shell and static files so a reload works without network. Risk: students stuck on an old version after you publish; needs a version check and a real-device test with Lovable's hosting. Say "go" and I will plan it first.

## 9 · Make lint useful (H7)
Choose one:
- **A.** Add `.prettierrc` close to today's style (`singleQuote: true`, `printWidth: 200`) and run `bun run format` once. One huge commit that touches almost every file; Lovable must sync it cleanly.
- **B.** Remove `eslintPluginPrettier` from `eslint.config.js` and set `@typescript-eslint/no-explicit-any` to "warn". This loosens ESLint (rule 3), so only with your OK.
Then delete `continue-on-error: true` in `.github/workflows/ci.yml`.

## 10 · Optional, lower value
- **C5** server-side limits for `fun_scores` (max points per game, week computed on the server).
- **D2** `updated_at` on `quiz_questions` + "download only when changed".
- **C8** bundle three.js and the fonts with the app (no CDN).
- **A12** keep the golden-question bonus out of the saved score.
- **E2/E3** 44 px chips, no text under 12 px, `dvh` for full-height screens.
