# Voice pronunciation (American voice, Kokoro-82M `af_heart`)

Three things are kept apart:

1. **Visible text**: what the comic or game shows. Never changed for the voice.
2. **Speech text**: what Kokoro reads. Made by `toSpeech()` in `src/arcade/lib/pronounce.ts`.
3. **Audio**: found by `vkey(visible text)` in `public/voice/index.json`. File names and mappings never change.

## Rules (all in `src/arcade/lib/pronounce.ts`)
- `Mt. Tsukuba` → `Mount Tsukuba`. Only when a name follows; the tablet voice gets this too. (misaki has no rule for "Mt.", so it was read as letters.)
- `Mmm…`, `Sss…`, `Lll…`, `Zzz…` → a held sound: `[Mmm](/mmmm/)`.
- `Cuh… a… tuh…` → sounds: `[Cuh](/kə/)… [a](/ˈæ/)… [tuh](/tə/)…`. Vowel letters only change inside a run like this, so the word "a" stays normal everywhere else.
- `Hmm`, `Brrr`, `Shhh` → interjection phonemes.
- `MEOW!`, `ROAR!` (sound words in capitals) → `Meow!`. This is only a light touch. misaki already reads a known word in capitals as the word, with extra stress, so these lines are **not** remade.
- The number of words never changes, so the word highlighting keeps working (`pronounce.test.ts` checks this).

Kokoro has no SSML. It does read misaki's inline phonemes, `[word](/phonemes/)`, which the notebook already uses for letter names. To change how something sounds, edit the tables at the top of `pronounce.ts` (`SUSTAINED`, `PHONICS`, `INTERJECTIONS`). The held sounds and interjections are first guesses: listen before you trust them.

## Remaking lines the site already has
1. `bun scripts/voice-redo.ts` writes `voice-lines-redo.tsv` (key ⇥ pack ⇥ visible ⇥ speech). It reads only and is not committed.
   - It only lists lines whose sounds change (`needsRedo`): 21 at the moment.
   - Each text is shaped like the one the old clip was made from (quiz "You answer …" prompts lose the ` …`).
   - Keys that nothing in the app uses any more are listed and left alone.
2. Open **`scripts/colab/Learning_Hub_Voices.ipynb`** in Colab. The older notebook silently skips 4-column lines. In step 1, keep **ONLY_NEW_LINES** on and tick **REDO_UPLOADED**. Never tick START_OVER, and never tick REDO_UPLOADED for the full voice-lines file.
3. In step 6, upload the file. **Step 6b** shows each fix: the speech text, its phonemes, and the sound. It saves nothing, so audition here first.
4. In step 7, only those lines are remade, into a new `redo-<hash>.mp3`. Step 7 also saves progress to your Drive folder. Old packs stay, and the Voice list repair Action keeps the newest version of each line.

🎤 Read Along → 📋 Copy gives the same 4 columns (`key ⇥ extra ⇥ visible ⇥ speech`). Paste them into the EXTRA box in step 6.

## Short words (14 Nov 2026)
Renjith's listening check found a pattern: lines of only one to three words came out wrong ("green" → "a green",
"you" → "uo", "H" → "lee", "peach" → "pe-a-ch", "fish" → "wish"). With so little text Kokoro adds a sound in front or
bends the word. Longer sentences were fine.
- **The fix is in the notebook**: step 1 has **SHORT_LINE_FIX** (on). A line of 1–3 words is said as `Next. <line>` and the
  carrier is cut off in the quiet gap between the two (the quietest 10 ms, found from Kokoro's own word timings).
  Word timings are moved to match, so the karaoke highlighting still works. Remade lines are marked `|carrier1` in the
  pack's `redone` list, so a second run does not make them again.
- `WORD_PHONEMES` in `pronounce.ts`: a line that is only "live" is read as the verb (lɪv, 住む), only "read" as the present (rid).
- **The list to remake**: 🎤 Read Along → 🎙️ Voice (teacher) → **⬇️ Short-word fix list** (every unit word of every grade,
  ES and JHS, every letter, and every other short line the live voice list has), or `bun scripts/voice-short.ts`.
  Upload `voice-lines-short.tsv` in step 6 with **REDO_UPLOADED** ticked. About 1,850 lines (+ any extra short lines the
  site has): roughly 15–25 minutes on a T4. Progress is saved to Drive after every pack, so ▶ again continues.
- Step 5 now plays green, peach, you, I, H, Tokyo, beef bowl, fifth and live first: listen to them before step 7.
- Not verified here: no Kokoro run was possible in this sandbox (the model download is blocked), so the carrier was
  tested only on a synthetic signal. Listen in step 5/6b before making the whole list.

## Carrier versions (what each one did)
- **carrier1** (14 Nov): cut at the quietest 10 ms between "Next." and the word. Could cut inside a breathy h/f/s ("hotel" → "otel").
- **carrier2** (3 Dec): cut 80 ms earlier. Kept the h, but often also the t of "Next" ("t-hotel"). Lines remade then are in `redo-onsets-*` packs.
- **carrier3** (5 Dec): cut where the real silence after "Next." ends. `public/voice/trims.json` (`scripts/voice-trims.py`) skips a click
  still left at the start of a clip; the Hub player and (since 7 Dec) every game page read it.
- **carrier3h / h-breath** (7 Dec, below): short lines that start with an h sound are said after "Oh," instead of "Next.".

## Short h-words: "hall" heard as "t-hall" (7 Dec 2026)
Renjith heard **hall** start with a "t" in a game. Measured: after "Next." Kokoro runs the t of Next into the h, so the clip
opened with a short sharp burst (about 8 ms of noise, louder than the vowel) instead of a breath. Remaking it with carrier3 gave
the same sound: the cut was not the problem, the carrier word was.
- **The fix is in the notebook** (`american_h` in step 2): a 1–3-word line that starts with an h sound (h…, who…; not hour,
  honest, honour, heir, herb) is said as `Oh, <line>`. After a vowel Kokoro makes a real breathy h (40–60 ms). The clip is cut
  where that breath starts (first 2 ms frame, from 40 ms before the word, with zero-crossing rate above 0.2) with a 4 ms fade-in.
  It is kept only if the clip really opens with a breath (5 of its first 15 frames noisy and audible); otherwise the normal
  "Next." carrier is used and the notebook prints `(h-breath: no clear breath …)`. Remade lines are tagged `|carrier3h`.
- **Done on 7 Dec**: `bun scripts/voice-redo-hbreath.ts` listed all 225 short h-lines → batch `redo-hbreath`. 61 came back with a
  clearly better breath and replaced the old clips (packs `redo-hbreath-*`): hall, help, happy, he, her, here, hi, how, who, home,
  hotel, hungry, hamburger, ham … (full list in the 7 Dec log line of docs/HUB-RECORD.md). The other 164 kept their clips (Kokoro
  says words like hat, hit, hot, house with a voiced h either way). `scripts/voice-trims.py` re-run: no trims on the new clips.
- **Game pages**: the small players in `tools/*/src/hubvoice.ts`, `tools/paperboat/src/audio.ts` and `public/windowtown/index.html`
  ignored `trims.json` before 7 Dec, so a trimmed click could still be heard in the Pillowfort games. They now read it like the Hub.
- **Colab note**: raw.githubusercontent.com caches a pushed file for a few minutes, and a Colab session skips lines it already
  made. After changing the notebook, wait ~5 minutes (or add `?t=<time>` to the URL) and clear `/content/out` before remaking.

## Vowel-start short lines: "A pizza, please." heard as "sta pizza" (8 Dec 2026)
Renjith heard "sta pizza, please" in 🍔 Clay Kitchen. Whisper (speech recognition, run on every Clay Kitchen clip) heard
"Next, a pizza please", "Next, a salad, please", "Next, and Oni Gary, please" and "Bull please" (for "An apple, please.").
**Cause:** a 1–3-word line is made as "Next. <line>". Before a vowel Kokoro links the words ("Nex-ta pizza"), so there is no
silence to cut at and the clip keeps the t (or all of "Next"). The same happens before l and h: "Lower!" came out as "Blower",
"Higher!" as "tire".
- **Fix (new tool):** `scripts/voice-onnx/checked.py` makes every line with a listening check. Whisper (base.en via sherpa-onnx,
  downloaded from GitHub) hears each take; a short line is tried with the "Next." carrier, then without it; the take heard best
  is kept, and a take with "next" in it loses. `--audit` listens to the clips the site already has.
- **"Okay." carrier** for single l/h words that still fail: "Okay. Lower!" has a 175 ms pause, cut there → clean "Lower"
  (`redo-lower-*`, `redo-higher-*` packs).
- **Done on 8 Dec:** all 1,390 Clay Kitchen lines checked; 30 flagged: 28 remade, 2 kept (ramen, tea: their `shortfix` clips are
  fine, Whisper just writes "Raman" / "T"). Whisper also writes "Oni Gary" for onigiri and "Some" for "Hmm": not clip faults.
- **Next step (not done):** run `python3 scripts/voice-onnx/checked.py --audit` over all 4,713 short lines of the Hub (≈80 min)
  to find other vowel / l / h words with the same fault.

## Voice fix log (add a line for every pronunciation fix)
| Date | Heard | Cause | Fix |
|---|---|---|---|
| 14 Nov 2026 | "a green", "uo", "lee" for H | short lines alone | carrier1 ("Next.") |
| 3 Dec 2026 | "otel" for hotel | carrier1 cut inside the h | carrier2 (`redo-onsets-*`) |
| 5 Dec 2026 | "t-hotel", "d-mask" | carrier2 kept the t of Next | carrier3 + trims.json |
| 7 Dec 2026 | "t-hall" | Kokoro joins Next's t to an h | "Oh," carrier for h-words (61 clips remade); games read trims.json |
| 8 Dec 2026 | "sta pizza", "Next, a salad", "Blower" for Lower | "Next." links into a vowel / l / h | Whisper-checked takes (`checked.py`), no carrier when it fails; "Okay." carrier for Lower/Higher; 28 Clay Kitchen clips remade |
| 8 Dec 2026 | (new lines) sample rounds used the tablet voice | no clips yet for the 🧸 guides' demo lines | 69 `howto` lines made with `checked.py` (Kokoro af_heart, every take heard by Whisper; all kept, low scores were only digits such as "12" for twelve) |
| 10 Dec 2026 | (new lines) clay grammar comic "Whose Park" | Japanese lines have no ASCII key; letters/numbers/English words inside Japanese read badly by jf_alpha | 17 English lines in Colab (af_heart, pack `claycomics`); 20 Japanese lines with Kokoro **jf_alpha** (`scripts/voice-onnx/claycomics_ja.py`, pack `claycomics-ja`) under keys `ja <episode> <panel> <n>`; readings fixed in `scripts/voice-claycomics.ts` (C→シー, 100円→ひゃくえん, we/our/the→ウィー、アワー、ザ) and `intro.jaSay` |
| 11 Dec 2026 | (new lines) Whose Park page 2 + panels 9–10 | English words inside Japanese lines | READ: 「you have」→ユー ハブ, 「I have」→アイ ハブ, 「we have」→ウィー ハブ, OK→オーケー, 10回→じゅっかい; page 2 `jaSay` kana readings; 9 English lines in Colab, 10 Japanese with jf_alpha |
