# 01 · Findings (Phase 1, no code changed while writing this)

Paths are under `src/arcade/` unless they start with another folder.
Effort: S = under 1 hour, M = half a day, L = more than a day.
"Verified locally" = I ran it here (PostgreSQL 16 + a Supabase stub, esbuild, tsc, a vitest stand-in). The live site and the live database were **not** touched, so anything about them says **unverified** with the check to run.

## Counts
| Severity | Count |
|---|---|
| Critical | 0 |
| High | 6 |
| Medium | 18 |
| Low | 23 |

No Critical: on a local copy of the database, a student could not read or change another student's rows, the locks or the quiz (43 probes, list in C0).

---

## A. Correctness

### A1 · High · Results queue can jam or double-count on shared tablets
- **Where:** `lib/tracking.ts:33` (`flush`)
- **What's wrong:** three defects in one function.
  1. The whole queue is sent in one insert. If it holds events of student A and student B is now signed in, the database refuses the insert (RLS: `auth.uid() = user_id`). The queue is kept and retried for ever, so **no later result from that tablet is saved**, for any student, until 3,000 newer events push the old ones out.
  2. No "already sending" guard. The 30 s timer, the 1.5 s timer and the `online` event can run `flush` at the same time. Both send the same events (double rows), then both cut the queue (events added in between are lost).
  3. Attempts are inserted first, answers second. If the answers insert fails, the attempts are sent again next time (double rows).
- **Reproduce (1):** Tablet offline. Student A signs in earlier, plays one game, signs out. Student B signs in, go online, play. In Teacher → Statistics nothing new from this tablet ever appears. `localStorage["unitarcade.track.queue"]` keeps growing.
- **Fix:** send only the signed-in student's events; one flush at a time; remove each part from the queue as soon as it is saved. **Effort:** S. → fixed, see 02.

### A2 · High · Slow Wi-Fi can switch a tablet to "local mode" where every code is 0000
- **Where:** `lib/locks.tsx:16` (`loadClient`) and `:104` (`refresh`, `c === null` branch)
- **What's wrong:** the cloud client is a separate JS chunk. If that chunk takes longer than 5 s or fails to download, `loadClient` returns `null`, the same value as "this project has no cloud". The device then uses device-local locks: default code `0000`, and the Teacher page accepts the local teacher code `0000`, which opens everything. This is the case AGENTS.md forbids ("cloud request failures must not replace existing classroom locks with default local codes").
- **Reproduce:** Chrome DevTools → Network → block the request URL that contains `client-` (the Supabase client chunk), reload. Open 🔑 Teacher, type 0000.
- **Fix:** local mode only when the client file is missing or has no configuration. On a timeout or download error: stay in cloud mode, use the saved lock list (`lock.cache`), show "Offline", and try again every minute. **Effort:** S. → fixed, see 02.

### A3 · High · Teacher questions will be cut off at 1,000 rows (there are 878 now)
- **Where:** `lib/quizbank.ts:54` (`.limit(5000)`), `supabase/functions/quiz-to-github/index.ts:31` (`.limit(20000)`)
- **What's wrong:** Supabase returns at most 1,000 rows per request by default, whatever `.limit()` says. From question 1,001 on, the newest questions silently stop reaching students, and the GitHub copy stops growing. No error is shown.
- **Unverified:** your project's "Max rows" setting. **Check:** Supabase/Lovable Cloud → Settings → API → "Max rows". If it says 1000, this finding applies.
- **Fix:** read in pages of 1,000 (`.range()`), like `fetchAll` in `tracking.ts` already does for statistics. **Effort:** S (app) + S (edge function, needs a deploy). → app fixed, see 02; edge function in 03.

### A4 · Medium · Locks fail open when the lock list cannot be loaded for the first time
- **Where:** `lib/locks.tsx:140` (`if (!r) return ready;`), same rule in `lib/view.ts`
- **What's wrong:** a lock id with no row counts as open. On a device that has never loaded the lock list (new tablet, cleared browser) and cannot reach the cloud, every grade and unit is open.
- **Reproduce:** new browser profile, block `*.supabase.co`, open the site.
- **Fix (needs your decision):** closed when cloud mode has no list yet. Risk: if the school filter blocks Supabase, students see only lock screens. **Effort:** S. → 03.

### A5 · Medium · Koi storybook: the fox and the tanuki are drawn without their highlight and one paw
- **Where:** `components/koibook/scenes.ts:415` and `:421`
- **What's wrong:** `shade(...)` is called but never defined. The error is swallowed by the `try/catch` in `renderPage`, so those two pieces are skipped. Hidden by `// @ts-nocheck`.
- **Reproduce:** open "Tsunagi and the Koi", go to a page with the fox or tanuki, compare the two front paws.
- **Fix:** add the missing `shade(hex, k)` colour helper. **Effort:** S. → fixed, see 02. **Unverified by eye:** please look at the fox once.

### A6 · Low · A broken link crashes the whole app
- **Where:** `lib/router.ts:9`
- **What's wrong:** `decodeURIComponent` throws on a bad `%` in the hash, so the student gets the English "This page didn't load" screen.
- **Reproduce:** open `https://tsukubaenglish.lovable.app/#/%`.
- **Fix:** decode safely, fall back to the raw text. **Effort:** S. → fixed, see 02.

### A7 · Low · Sentence Builder cannot be solved if a sentence has two spaces
- **Where:** `games/classic.tsx:222`
- **What's wrong:** the built answer is compared with the stored sentence letter by letter. A sentence typed in "Edit words" with a double or trailing space can never be "right". (The 364 built-in sentences are clean.)
- **Fix:** compare after tidying spaces. **Effort:** S. → fixed, see 02.

### A8 · Medium · JHS students cannot choose their grade when they make an account
- **Where:** `pages/account.tsx:48` and `:68`
- **What's wrong:** the Grade list is 3, 4, 5, 6 only. A 中1–中3 student has to pick a wrong grade, so class names in Statistics are wrong.
- **Fix:** add 7 (中1), 8 (中2), 9 (中3). **Effort:** S. → fixed, see 02.

### A9 · Low · A finished game can be logged after the student has left it
- **Where:** e.g. `games/classic.tsx:88`, `:131`, `:178`, `games/fun.tsx:204`, `:410`, `:598` (`setTimeout(() => ctx.finish(...))`)
- **What's wrong:** the timer is not cancelled on leaving. If the student taps Back within about 1 s, the result is still saved, with the game name read from the new address (often empty).
- **Fix:** pass grade/unit/game from the game page, not from the address. **Effort:** S. → fixed in `play.tsx`, see 02.

### A10 · Low · The lock list is fetched again on every page change
- **Where:** `lib/locks.tsx:131`
- **What's wrong:** each navigation sends `lock_status`, `getSession` and `is_owner`. No guard against two refreshes at once, so an older answer can overwrite a newer one. On slow Wi-Fi this is 2–3 requests per tap.
- **Fix:** skip if a refresh is running or ran in the last few seconds. **Effort:** S. → fixed, see 02.

### A11 · Low · "Who is signed in" is remembered for 60 s
- **Where:** `lib/tracking.ts` (`who`), `forgetWho` is only called from the Account page
- **What's wrong:** after a sign-in or sign-out on the Teacher page, results for the next minute can carry the previous user's id (and then hit A1).
- **Fix:** forget on every auth change. **Effort:** S. → fixed, see 02.

### A13 · Medium · A test file in the repo could not compile, so `bun run test` was already failing
- **Where:** `src/arcade/games/radar.test.ts:138`
- **What's wrong:** `quickEval` is imported from `./coach` twice (line 90 and line 138). Vite's compiler refuses a redeclared import, so the whole file is skipped and the test command ends with "exited with code 1" — before any change of mine. My Phase 0 line "132 pass, 0 fail" was wrong: the 132 did pass, but the suite failed. My stand-in runner allowed the double import and hid it.
- **Reproduce:** `bun run test` on the zip as uploaded.
- **Fix:** remove the second import. The 45 tests in the file then run. **Effort:** S. → fixed, see 02.

### A14 · Low · A timer keeps running after the page is gone
- **Where:** `src/arcade/games/appmode.tsx:216` (the 80 ms `soon` timer) and `:18` (`hash`)
- **What's wrong:** `startAppMode` sets timers that are never cleared. Harmless in a browser, where `location` always exists, but in a test the timer fires after the fake page is torn down and throws `ReferenceError: location is not defined`. Vitest counts that as an unhandled error and fails the run even though every test passed.
- **Fix:** `hash()` returns '' when there is no `location`, and the timer does nothing if the page is gone. **Effort:** S. → fixed, see 02. The timers themselves are still never cleared; a proper stop function is a bigger change and is not needed for students.

### A12 · Low · Listen & Pick hides one mistake (suggestion, game rule)
- **Where:** `games/classic.tsx:131`
- **What:** the golden question gives 2 points and the score is capped at N, so 9 right out of 10 can be saved as 10/10. Statistics look better than the class is. Not changed (game rule). Say if you want the bonus kept out of the saved score.

---

## B. Data and migrations

### B1 · Medium · Five migration files are not in the journal
- **Where:** `drizzle/migrations/0003_lock_tries.sql`, `0004_sections.sql`, `0005_quiz_questions.sql`, `0006_quiz_no_repeats.sql`, `0007_share_links.sql`
- **What I found (verified locally):**
  - `0004_sections`, `0005_quiz_questions`, `0006_quiz_no_repeats`, `0007_share_links` are the same as `0003_0004`, `0004_0005`, `0005_0006`, `0006_0007` except for one line break at the end.
  - Everything in `0003_lock_tries.sql` is also inside `0003_0004_sections.sql`.
  - A fresh database built from the 8 journal files works, and its schema is identical to one built from all 13 files.
  - All files except `0001` can be run twice. `0001` fails the second time (policies already exist); it says "Run once".
- **Safe to delete:** the five files above. → 03 (deleting files needs your OK).
- **Unverified:** what is applied on the live database. **Check (SQL editor):**
  `select proname from pg_proc where pronamespace = 'public'::regnamespace and proname in ('verify_try','teacher_clear_tries','share_open','fun_top3','claim_trophy') order by 1;` → must list all 5.
  `select count(*) filter (where position('#' in id) > 0) as sections, count(*) as total from public.locks;` → 70 and 146.
  `select has_function_privilege('anon', 'public.verify_code(text,text)', 'execute');` → must be `false`.

### B2 · Low · `supabase/index.ts` is a stray copy
Byte-identical to `supabase/functions/quiz-to-github/index.ts`. Supabase deploys only `functions/<name>/index.ts`, so that one is real. Delete the copy. → 03.

### B3 · Medium · `drizzle/schema.ts` is empty, so drizzle-kit must never "push"
- **What:** the schema file and every snapshot are empty; the real schema lives only in hand-written SQL. `drizzle-kit generate` makes nothing. `drizzle-kit push` would compare the live database with an empty schema and offer to **drop every table**.
- **Fix:** a warning line in `AGENTS.md`. Writing a full drizzle schema is not worth it for this app. **Effort:** S. → 03 (AGENTS.md is yours).

### B4 · Medium · The first account that signs in on the Teacher page becomes the teacher
- **Where:** `0000_unit_arcade_locks.sql` (`claim_owner`), called by `lib/locks.tsx` `signIn` and `signUp`
- **What:** fine today if your account is already the owner. On a fresh project, or if the owner account is ever deleted, the next person who signs in at `#/teacher` (a student account works) owns every lock, the quiz and all statistics.
- **Check:** `select count(*) from public.owners;` → 1.
- **Fix (needs approval):** stop self-claiming once set up: `revoke execute on function public.claim_owner() from authenticated;`. → 03.

### B5 · Low · Stray data files
`data/1-data-quizFix.ts` is an old copy of `quizFix.ts` (not imported, 47 lines behind). `data/2-data-quizFix.test.ts` is identical to `quizFix.test.ts`, so those 11 tests run twice. Both look like upload-folder names that got into the repo. → 03 (delete).

---

## C. Security and student privacy

### C0 · Info · RLS review (verified locally, live unverified)
43 probes as teacher, student 1, student 2 and signed-out visitor. Results:
- Student → another student's `students`, `attempts`, `answers`, `fun_scores`, `trophy_stickers`: **0 rows read, 0 changed, inserts refused.**
- Student → `locks`, `owners`, `share_links`, `lock_tries`: **0 rows**, `teacher_update`, `share_create`, `share_list` refused, `claim_owner` returns false.
- Student / visitor → `quiz_questions`: read yes; insert, update, delete refused.
- Old `verify_code` (no try limit): refused for everyone.
- **Live check:** Supabase → Advisors → Security, and the three SQL lines in B1.

### C1 · High · Students sign up with a real email address and a password — FIXED 11 Nov (see 02, batch 6)
- **Where:** `pages/account.tsx` (`signUp`), Supabase Auth
- **What:** anyone can make an account. The email addresses of 9 to 15 year olds are stored in `auth.users`. Stored with them: nickname (the placeholder is "Taro K"), grade, class, every score and every answered word. A student cannot delete their own data (only the teacher can delete rows; the auth user stays). There is no note for students or parents about what is stored. A school or board of education may require consent for this.
- **Also:** the footer on every page says "No names or personal data are saved. Progress stays on this device." (`components/shell.tsx:134`). For a signed-in student that is not true.
- **Fix (needs your decision):** accounts without email, for example a class code + nickname + PIN that the app turns into a made-up login, or teacher-made accounts. Short term: a Japanese line under the form saying what is saved, and "Delete my data" for students. **Effort:** M. → 03.

### C2 · High · Locks are a screen, not a wall
- **Where:** `lib/locks.tsx:136` (`isOpen`), `store.get('unlocks')`
- **What:** all words, quizzes and games are downloaded by every visitor. "Unlocked" means `localStorage["unitarcade.unlocks"][id]` equals the lock's `version`, and `lock_status` gives every visitor that version. A student with DevTools (or a bookmarklet) can open any lock without the code. Share-link and section locks work the same way.
- **Reproduce:** console: `localStorage.setItem('unitarcade.unlocks', JSON.stringify({ g7: 1, 'g7/u1': 1 }))`, reload.
- **Fix:** no cheap one. Real protection would mean serving unit data only after the server accepts the code (L). Treat the locks as classroom management, and never put test answers behind them. Listed High so you know the limit; I did not change it.

### C3 · Medium · Locks that still have the first code open with 0000
- **Where:** `0000_unit_arcade_locks.sql` (default hash), `lock_status` returns `is_default`
- **What (verified locally):** `verify_try('g4', '0000', …)` returns ok on a lock whose code was never changed, and `lock_status` tells everyone which locks those are. The keypad now asks for 6 digits, but the server still accepts 4.
- **Check:** `select id from public.locks where is_default and enabled and position('#' in id) = 0;` → should be empty. If not, set a code for those in Teacher → Master switch.
- **Fix (needs approval):** `verify_try` refuses while `is_default` is true. → 03.

### C4 · Medium · One student can lock a whole class out for 10 minutes
- **Where:** `verify_try` flood guard (40 wrong codes in 10 minutes, all devices together)
- **What (verified locally):** after 40 wrong tries from any devices, even the right code is refused for 10 minutes. The device id is made up by the browser, so one phone can do it, again and again.
- **Fix:** the trade-off is deliberate (it stops guessing). Small improvement: the Teacher page already has "clear tries"; say so on the lock screen. No code change made.

### C5 · Low · Fun Zone scores are whatever the browser sends
`fun_scores` accepts any `points` from 0 to 1,000,000, and `claim_trophy` trusts the week sent by the browser. A student can put a nickname at the top of the weekly board and collect stickers for any week. Low stakes. Fix would need server-side sanity limits per game. → noted in 03 as optional.

### C6 · Low · Edge function `quiz-to-github`
- Caller check is right: it calls `is_owner()` with the caller's token and stops with 403 otherwise. No token → 403.
- The service-role key is used only to read `quiz_questions`, which everyone may read anyway. Use the caller's client and drop the key (least privilege).
- GitHub error text (first 300 letters) goes back to the caller, but only after the owner check. OK.
- Two saves at the same moment: the second gets a 409 from GitHub and shows an error; the next save repairs it.
- Reads at most 1,000 rows (A3).
- **Unverified:** that the deployed function equals this file, and the scope of `GITHUB_TOKEN` (should be one repo, Contents read/write only).

### C7 · Low · Live Quiz rooms trust every device
Broadcast channels have no sign-in. Anyone with the 6-digit room number can send "state" messages as if they were the TV, or answers under another name. Names on the TV are not filtered for bad words (14 letters, `<>` removed). Fine for a classroom; do not use it for marks.

### C8 · Low · Code and fonts loaded from other companies' servers
`games/ride3d.tsx:122` loads three.js from jsDelivr, then unpkg (version pinned, no integrity hash). Three files load Google Fonts. On filtered school Wi-Fi these may be blocked (the 3D ride then does not start), and a CDN problem becomes your problem. Fix: add `three` as a dependency and lazy-load it; self-host the fonts. **Effort:** M. Not changed.

### C9 · Info · Checked and fine
- `dangerouslySetInnerHTML`: only in `src/components/ui/chart.tsx` (unused shadcn file). `innerHTML` in `townskin.tsx` and `appmode.tsx` uses fixed strings from the code, no user text.
- No secrets in client code. The Supabase key is the publishable one, from env.
- localStorage (`unitarcade.*`): settings, stars, stickers, SRS, streak, lock cache, unlock versions, device id, the results queue (user id + words), cached teacher questions, and the Supabase session token (normal for Supabase). No passwords or lock codes. In local mode only: a SHA-256 of the teacher code (6 digits can be guessed offline in a second; local mode has no real security anyway).
- Lock codes on the server: bcrypt (`crypt` + `gen_salt('bf')`), compared in SQL, never sent to the browser.
- `public/stockfish-18-lite-single.wasm` is GPL software served from your site. That is distribution: keep a licence note and a link to the source next to it.

---

## D. Performance and school network

### D1 · High · Almost everything loads before the first screen
- **Measured (esbuild, minified, app code only, React/Supabase/Radix not counted):** **3.31 MB of JavaScript (0.98 MB gzip, 0.79 MB brotli)** + 267 KB CSS load eagerly. Only Blunder Radar and three storybook overlays are split out.
- **Biggest eager parts:** `games/paperart.tsx` 362 KB · `data/slips.ts` 243 · `data/comics.ts` 241 · `data/teacherQuiz.ts` 229 · `data/units.ts` 140 · `data/drawings.ts` 98 · `games/help.tsx` 95 · `games/funzone.tsx` 94 · `games/sounds.tsx` 89 · `games/sentences.tsx` 82.
- **Why it matters:** a phone on school Wi-Fi downloads and parses about 1 MB (compressed) before Home appears. Old Chromebooks spend seconds just parsing.
- **Fix:** lazy-load by game and by data file (Phase 4). **Effort:** M–L. **Unverified:** the real vite build numbers.

### D2 · Medium · Teacher questions are downloaded again and again
The 878 rows are in the bundle (229 KB), fetched in full from the database at start and whenever the Fun Zone opens (30 s minimum gap), and saved again in localStorage (about 0.5 MB of the 5 MB allowance). Fix: ask the server for the row count + newest date first and download only when it changed. **Effort:** S–M. Needs an `updated_at` column to catch edits → 03.

### D3 · Medium · No offline mode
`manifest.webmanifest` and an "Install as an app" banner exist, but there is no service worker. Without network the installed app is a blank page; on flaky Wi-Fi every reload downloads everything again (browser cache only). Fix: a small service worker that caches the app shell and static files. **Effort:** M. Risky with Lovable deploys (stale versions), so → 03.

### D4 · Low · Duplicate manifest
`src/public/manifest.webmanifest` is the same file as `public/manifest.webmanifest`. Only `public/` is served. → 03 (delete).

### D5 · Info · Heavy assets that are already handled
Stockfish 7.1 MB: loaded only when the teacher switches it on (`games/sfEngine.ts`). Voice packs: fetched per line. Tsunagi run frames: 8 PNGs of about 180 KB each (1.4 MB) could be WebP (about 5× smaller), but rule 5 says leave binaries alone.

---

## E. Phones and Chromebooks (mostly unverified: needs real devices)

### E1 · Medium · Not tested on a real phone here
I could not run the built app. Manual checks are listed in `99-final.md` (360 px width, landscape, keyboard over the keypad and sign-in form, iOS sound after an app switch, memory in Chess 3D and Paper Peek).

### E2 · Low · Small touch targets and tiny text
`.u-chip` has no minimum height (about 32 px tall; 44 px is the usual minimum). 22 style rules use text of 6–11 px (`font-size:6px`, `9px`, `10px`, `.6rem`…). List: `grep -rnE "font-size:\s*(\.[0-6]|[0-9]px|1[01]px)" src/arcade`. Not changed (design).

### E3 · Low · `100vh` in 6 places
On iOS Safari `100vh` is taller than the visible screen, so bottom buttons can sit under the toolbar. `dvh` is used in only 2 places. Not changed (needs a device to confirm).

### E4 · Info · Sound code looks careful
`lib/sfx.ts` and `lib/voicepack.ts` share one AudioContext and resume it on use; `lib/speech.ts` wakes speech synthesis after an app switch, re-picks a dead voice, and has a 1.8 s watchdog. **Unverified on iOS.**

---

## F. Accessibility and Japanese-learner UX

### F1 · Medium · Error and waiting messages are English only
"This page didn't load / Something went wrong on our end" and the 404 (`src/routes/__root.tsx`), "Game not found.", "Grade not found.", "Loading…", "Offline: ask your teacher.", and raw Supabase sign-in errors ("Invalid login credentials"). A 12-year-old beginner cannot read these. The lock screen already does it well (English + やさしい日本語). Fix: add a short Japanese line to each. Copy change → suggestion in 03.

### F2 · Low · 20 clickable `<div>`/`<span>` elements
They have `onClick` but no `role="button"`, no `tabIndex`, no key handler, so keyboard and switch users cannot use them. List: `grep -rnE "<(div|span|li|td)[^>]*onClick" src/arcade --include=*.tsx`.

### F3 · Low · No furigana
282 Japanese hints, none with `<ruby>`. Most use easy kanji (先生, 聞く), fine for JHS; Grade 3–4 pages may need hiragana.

### F4 · Info · Good already
Global `prefers-reduced-motion` rule for everything inside `.ua`; 47 live regions; buttons at least 2.75 rem tall; focus styles present.

---

## G. Content quality

### G0 · Info · What was checked
Automatic, all data: 844 built-in questions, 878 teacher rows, 364 sentences, 1,423 phonics words, key sentences and pairs. **0 structural errors** (no empty answers, no right answer among the wrong ones, no doubles, no unknown grade/unit, no question over the database length limits, no phonics entry without sounds).
By reading: a random 140 questions (70 JHS built-in, 70 teacher). Not done: a full read of all 1,722 questions against New Horizon, and the picture audit (already covered by `QUIZ-PICTURE-AUDIT.md` and `pictureMatch.test.ts`).

### G1 · Medium · 65 questions give the answer away by punctuation
In 63 teacher rows and 2 built-in ones, only the right answer ends with a full stop (or only it does not). Example: "Where did you read books?" → **At the library.** / At the zoo / At the cake / At the ice cream. A student can pick the one with the dot. Full list: `bun scripts/validate-data.ts --all | grep q-cue-punct`.
- **Fix:** show all options of such a question in the same style (the data is not changed). **Effort:** S. → fixed, see 02.

### G2 · Low · Unnatural or circular questions seen in the sample
- g4/u3 "We speak English in ___." → answer "English" (circular; means the subject "English class").
- g6/u3 "What do you call very high temperature?" → "Hot" (better: "It is 35 degrees. It's ___.").
- g6/u3 wrong options "At the cake", "At the ice cream", "I ate TV" are silly rather than tempting; fine for Grade 6, weak as distractors.
Not changed (content). 2 of 140 = about 1.5%; over all questions that suggests roughly 20–30 more. Worth one read-through of the teacher rows for g4 and g6.

### G3 · Low · Two words appear twice in a unit with different pictures
g4/u8 "gym" (🏋️ and 🤸), g5/u5 "go" (🚶 and ➡️). Picture games drop the second one. Probably intended; check.

---

## H. Code health

### H1 · Medium · 88 of 236 files switch TypeScript off
`// @ts-nocheck` covers 3.6 MB of the 5.0 MB of source, including the biggest games. This is how A5 and the dead file in H2 stayed hidden. With the comment removed, `tsc` (non-strict) reports about 400 errors in those files; most are missing types, a few are real. Fix: remove it file by file, smallest first, when a file is touched anyway. **Effort:** L. Not done in bulk (rule 3 says do not weaken settings; adding types to 88 files in one go would be a rewrite).

### H2 · Low · Dead file `components/voicepicker.tsx`
Not imported anywhere. It imports `voiceGap`, which `lib/voicepack.ts` no longer exports, and still offers the removed "Mr. Renjith" voice. → 03 (delete).

### H3 · Low · Stray text and files
- `README.md:3` "Implement exactly the screenshot and nothing else". The same README tells people to use `npm i`; the project uses bun.
- Root: `NEXT-CHAT-PROMPT-ADD.md` (25 KB) and `new-pictures-preview.png` (200 KB) are working files.
→ README line fixed in 02; the rest in 03.

### H4 · Medium · No CI
Nothing runs lint, tests or a build on push. → added in Phase 3.

### H5 · Medium · Thin tests around the risky parts
19 test files (about 170 tests), mostly data and the island/chess logic. No tests for: results queue, quiz loading, SRS and streak, stars, hash router, lock refresh in cloud mode. → added in Phase 3.

### H7 · Medium · `bun run lint` cannot be green today
- **Where:** `eslint.config.js` (last entry: `eslint-plugin-prettier/recommended`), no `.prettierrc`
- **What:** the config reports every Prettier difference as an error, with Prettier's defaults (double quotes, 80 columns). The code is written with single quotes and long lines. `prettier --check` fails on 220 of 236 files in `src` (verified here). `@typescript-eslint/no-explicit-any` is also an error and `any` appears about 700 times. So the lint step is red, and nobody can see a new problem in it.
- **Unverified:** the exact ESLint output (could not install it here).
- **Fix (needs your decision, rule 3):** either add a `.prettierrc` that matches the code and reformat once, or take Prettier out of ESLint. → 03. New files from this audit are in Prettier style and use no `any`.

### H6 · Low · Lovable's default files
`src/components/ui/` holds 46 shadcn components; the Arcade uses none of them (they only count toward lint and type-check time). Leave them: Lovable may expect them.
