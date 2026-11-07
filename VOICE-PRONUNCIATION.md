# Voice pronunciation (American voice, Kokoro-82M `af_heart`)

Three things are kept apart:

1. **Visible text**: what the comic or game shows. Never changed for the voice.
2. **Speech text**: what Kokoro reads. Made by `toSpeech()` in `src/arcade/lib/pronounce.ts`.
3. **Audio**: found by `vkey(visible text)` in `public/voice/index.json`. File names and mappings never change.

## Rules (all in `src/arcade/lib/pronounce.ts`)
- `Mt. Tsukuba` → `Mount Tsukuba`. Only when a name follows; the tablet voice gets this too.
- `MEOW!`, `ROAR!`, `SPLAT!` (sound words in capitals) → `Meow!`… `USA`, `UFO` stay as they are.
- `Mmm…`, `Sss…`, `Lll…`, `Zzz…` → a held sound: `[Mmm](/mmmm/)`.
- `Cuh… a… tuh…` → sounds: `[Cuh](/kə/)… [a](/ˈæ/)… [tuh](/tə/)…`. Vowel letters only change inside a run like this, so the word "a" stays normal everywhere else.
- `Hmm`, `Brrr`, `Shhh` → interjection phonemes.
- The number of words never changes, so the word highlighting keeps working (`pronounce.test.ts` checks this).

Kokoro has no SSML. It does read misaki's inline phonemes, `[word](/phonemes/)`, which the notebook already uses for letter names. To change how something sounds, edit the tables at the top of `pronounce.ts` (`SUSTAINED`, `PHONICS`, `INTERJECTIONS`).

## Remaking lines the site already has
1. `bun scripts/voice-redo.ts` writes `voice-lines-redo.tsv` (key ⇥ pack ⇥ visible ⇥ speech). It reads only and is not committed. It also lists any affected lines it could not find in the code.
2. Open `scripts/colab/Learning_Hub_Voices.ipynb` in Colab. In step 1 keep **ONLY_NEW_LINES** on and tick **REDO_UPLOADED**.
3. In step 6, upload the file. **Step 6c** shows each fix: the speech text, its phonemes, and the sound. Check them before step 7.
4. In step 7, only those lines are remade, into a new `redo-<hash>.mp3`. Old packs stay, and the Voice list repair Action keeps the newest version of each line.

New lines copied from 🎤 Read Along → 📋 Copy already include the speech column. Paste them into EXTRA as before.
