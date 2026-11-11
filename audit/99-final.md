# 99 · Final report (audit of 2026-11-11)

## Found, fixed, open
| | Critical | High | Medium | Low |
|---|---|---|---|---|
| Found | 0 | 6 | 18 | 23 |
| Fixed in this delivery | – | 4 (A1, A2, A3 app, C1) + D1 partly (−19%) | 6 (A5, A8, A13, A14, G1, H4) + H5 partly | 6 (A6, A7, A9, A10, A11, H3) |
| Waiting for your OK (`03`) | – | C1, A3 edge function | A4, B1, B3, B4, C3, D2, D3, F1, H7 | B2, B5, C5, C6, D4, H2 |
| Open, by design or large | – | C2 (locks are client-side), rest of D1 | C4, E1, H1 | A12, C7, C8, E2, E3, F2, F3, G2, G3, H6 |

**Confirmed on GitHub Actions, 11 Nov 2026:** Data check green, **240 of 240 tests pass**, Build green. Lint is reported but not enforced (H7).

**No known bugs in the changed code after these checks:**
1. 203 pure tests pass with a vitest stand-in (63 are new).
2. The real Arcade opened 142 pages and games in headless Chrome at 360 × 740 with 0 errors and 0 pages wider than the screen.
3. Fixed vs original build compared in the browser for A2, A6, A10.
4. Migrations, RLS and the proposed SQL run on a local PostgreSQL 16.
5. Data validator: 0 errors.
This is not "bug free". The list below is what I could not check.

## Unverified: please check
**On your PC (5 minutes)**
1. ~~Run the commands yourself~~ — **done by CI instead**: 240 of 240 tests pass, Data check and Build green.
2. Lint is still unenforced and unreadable (finding H7, approval item 9).
3. After any upload: GitHub → Actions → newest "CI" run should be green apart from Lint.

**On a real phone, in the published app**
6. Sign in as a student, play Listen & Pick, sign out, sign in as a second student, play. Teacher → Statistics shows one row for each, with the right game name.
7. **New tap sign-in:** tap your grade, class and number, then a PIN. Sign out, sign back in with the same taps: same stars, same streak. Change the nickname, sign out, sign in again: stars still there.
8. **Two tablets, same student:** sign in as the same number on two devices; progress should meet in Teacher → Statistics.
8. Open a unit quiz with sentence answers (Grade 6 Unit 3): every choice ends the same way (all with a full stop or none).
9. Open 📖 Paper Peek Comic and 🕵️ Slip Master: "Loading… よみこみ中…" for a moment, then the game, with its normal look. In airplane mode: "This game did not load" and "Try again".
10. "Tsunagi and the Koi" storybook: the fox and the tanuki have two front paws and a lighter patch on the body.
11. Open `https://tsukubaenglish.lovable.app/#/%` → Home, not an error page.
12. Phone at 360 px wide, portrait and landscape: Home, a unit page, the lock keypad, the sign-in form with the keyboard open (is the Sign in button still reachable?).
13. iPhone / iPad: sound after switching to another app and back; Chess 3D and a long Paper Peek comic for 3 minutes (your iPad crash from 5 Nov).
14. School Wi-Fi: time from tapping the link to seeing Home, before and after this upload.

**In Supabase / Lovable Cloud**
15. Settings → API → "Max rows" (finding A3).
16. The three SQL lines in finding B1, and `select count(*) from public.owners;` → 1.
17. `select id from public.locks where is_default and enabled;` → ideally empty (finding C3).
18. Advisors → Security: no red items.

## Next 5 improvements, ranked by value for students
1. **Finish the lazy loading (D1).** Home should need well under 300 KB gzip. Comics data, teacher questions, drawings, help texts and the sound games can all load on demand. Faster first screen on every school tablet.
2. **Offline shell (D3).** A small service worker so a reload on flaky Wi-Fi does not end the lesson.
3. **Accounts without email + honest privacy text (C1).** Safer for students, easier for parents and the school to accept.
4. **Japanese on every error and waiting screen (F1).** A beginner should never be stuck on an English-only message.
5. **One read-through of the teacher questions for g4 and g6 (G2)**, using `bun scripts/validate-data.ts --all` as the checklist, then turn the `q-cue-*` warnings into errors.
