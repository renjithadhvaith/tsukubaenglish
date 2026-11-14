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
