# 🧸 Tsukuba Vocabulary Emoji Collection

Clay-style pictures drawn for this app (no third-party art). Each file is a 160 × 160 SVG with a transparent background.
The frame (viewBox) is cropped to the drawing, so a picture fills its card like a 3D emoji does. The measured bounds
are in the `FIT` table of the script; members of a set (the position cats, the calendars, the body close-ups and the eco set) share one frame.

- **Made by** `scripts/vocab-art.py` (run `py scripts/vocab-art.py`, or `py scripts/vocab-art.py baker` for a single picture).
  The script has one shared "clay rig": light from the upper left, the same chibi proportions, no ink outlines and a soft contact shadow.
- **Linked to words in** `src/arcade/data/vocabEmoji.ts`. That file is the only place that says which word uses which picture.
- **Shown by** `VocabularyEmoji` (`src/arcade/components/vocabemoji.tsx`) through the shared `<Pic p w />`.
  A word without a picture, or a teacher's own different picture, keeps its emoji.

File names are `<kind>-<word>.svg` (`job`, `act`, `feel`, `obj`, `idea`, `adj`, `talk`, `pos`, `body`, `place`, `play`, `school`, `eco`, and from Nov 2026 `people`, `sport`, `event`, `food`, `wear`, `bug`, `world`). They are permanent, so never rename one.
To add a word: draw it in the script, run it, and add one line to `VOCAB_ART`.
From Dec 2026, select vocabulary words also use 320 × 320 transparent `.webp` clay pictures (under 40 KB, made with Nano Banana) in the same `<kind>-<word>.webp` naming scheme.
Link them in `VOCAB_ART` with `ext: 'webp'`; `vocabArtFor` defaults to `.svg` whenever `ext` is omitted.
