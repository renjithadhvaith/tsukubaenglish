# Task for Antigravity: picture guides + sample rounds for the last 12 activities (phase 8)

Repo: renjithadhvaith/tsukubaenglish (branch main). Read `docs/HUB-RECORD.md` (last three sections) first.

## Goal
Add a 🧸 あそびかた picture guide (3 steps) and a ▶ おためし sample round (5–7 frames) to these 12 activities, exactly
like the 20 that already have one (copy the style of `mewo`, `orderup`, `speedtalk` in `src/arcade/games/howto.tsx`):

| id | component (file) |
|---|---|
| spotdiff | SpotDiff (`jhsacts.tsx`) |
| builder | Secret Sentence (search `title="Secret Sentence"`) |
| escape | Escape Room (search `title="Escape Room"`) |
| hotline | AdviceHotline (`altacts.tsx`) |
| psych | PsychTest (`altacts.tsx`) |
| haunted | HauntedHouse (`topacts.tsx`) |
| magicstick | MagicStick (`funacts.tsx`) |
| recrev | Record → Replay → Revise (search `title="Record`) |
| alibi | Alibi (`funacts.tsx`) |
| fortunately | Fortunately / Unfortunately (`funacts.tsx`) |
| fsw, opinion, hotseat | JHS activities (search their `Plan title=`) |

## Rules
1. In `GUIDES` (howto.tsx) add one entry per id: `steps` = 3 × `[img, emoji, easy Japanese (mostly hiragana), short English]`,
   `demo` = 5–7 frames `{ img, e, who, en, ja }` (`who`: '🧑‍🏫' or 'A'/'B'/'C'). The English must match the activity's grade
   (see `src/arcade/games/actfit.ts`): ES lines stay very short; JHS lines may use the unit grammar.
2. Pictures: ONLY files that already exist: `G('act'|'count'|'eyes'|'gacha'|'hand'|'pass'|'peek'|'point'|'report'|'talk'|'team'|'win')`,
   `${CLAY}room.webp`, `diner.webp`, `plate.webp`, `picnic.webp`, `cubby.webp`, `${CLAY}monsters/*.webp`, `${CLAY}zoom/*.webp`,
   `IMG.*` helpers, and for haunted `/haunted/<scene>.webp`. Do not invent file names (a test checks they exist).
3. Wire each one: put `<HowTo id="<id>" grade={ctx.grade} />` on the line right after that component's `<Plan … />`,
   and make sure `HowTo` is imported from `'./howto'`.
4. Test: copy `src/arcade/games/phase7.test.ts` to `phase8.test.ts`, change `IDS` to the 12 ids and the file list in the
   "HowTo is wired" test to the files you touched. Run `npx vitest run src/arcade/games/phase8.test.ts` (must pass).
   `npx tsc --noEmit` must show no new errors in the files you changed.
5. Voices: run `bun scripts/voice-howto.ts scripts/colab/voice-batches/howto-phase8.tsv`. Do NOT make the audio yourself;
   leave the TSV in the repo (Claude makes the clips with `scripts/voice-onnx/checked.py`).
6. Add a short section to `docs/HUB-RECORD.md`: "9 Dec 2026: Activities phase 8 (Antigravity)", listing the 12 guides.
7. Commit to main with a clear message. Do not force-push, do not rebase pushed commits, do not deploy to Netlify.

## Done means
All 32 activities show 🧸 あそびかた and ▶ おためし; `phase8.test.ts` passes; `howto-phase8.tsv` is in
`scripts/colab/voice-batches/`.
