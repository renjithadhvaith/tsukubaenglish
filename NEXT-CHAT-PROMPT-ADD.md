## 10 Nov 2026: quiz and picture audit (add this to NEXT-CHAT-PROMPT.md)

- All 1,722 quiz questions were checked for a second right option. Fixes for Teacher-page questions are in `src/arcade/data/quizFix.ts` (FIXES, by id). The database rows stay unchanged; the app corrects them when it reads them. One built-in question was fixed in `esQuiz.ts`.
- New test `src/arcade/data/quizAmbiguity.test.ts` fails when a new question has two right options. It checks for:
  - words that mean the same thing
  - look-alike things under a picture
  - open questions with no picture
  - "meet someone" not answered with "Nice to meet you"
  - an "I ___" sentence that has present and past options but no time word
  - "I take a bath" as a wrong answer for a time of day
- 18 new clay pictures in `public/vocab/obj-*.svg`: calculator, pencil case, stapler, eraser, glue, marker, pencil sharpener, mug, present, glass, tablet, bat, racket, harmonica, dragonfly, potato chips, sausage, lettuce. They are drawn in `scripts/vocab-art.py` and linked in `src/arcade/data/vocabEmoji.ts`.
- Some emoji in `units.ts` were changed so that no two words in one unit share a picture. `wordEmoji.ts` was cleaned (it had finger 🖕, mark 💋, machine 🎰 and others).
- New test `src/arcade/data/pictureMatch.test.ts`. It needs no React, so it also runs with `bun test`.
- The full list of changes is in QUIZ-PICTURE-AUDIT.md.
- Still to do:
  - weak pictures for temple 🛕, fried noodles 🥡, salmon 🍣, desk 📝🪑, police box 🚓
  - decide whether to delete the old copies `src/arcade/data/1-data-quizFix.ts` and `2-data-quizFix.test.ts`
