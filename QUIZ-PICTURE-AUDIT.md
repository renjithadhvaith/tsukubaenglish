# Quiz and picture audit (10 Nov 2026)

I checked all 1,722 quiz questions (878 Teacher-page questions plus esQuiz, jhsQuiz and quizExtra). I also checked every word picture in `units.ts`, `wordEmoji.ts` and `vocabEmoji.ts`.

## A. Questions where a second option was also right (all fixed in `quizFix.ts`, plus one in `esQuiz.ts`)

| Grade | Question (old) | Problem | Fix |
|---|---|---|---|
| G6 U2 | I ___ to bed at nine. | "went" also right | "…at nine every night", options goes / going / gone |
| G6 U2 | I ___ breakfast at seven. / English after lunch / soccer after school / homework / TV / dishes (6 questions) | past form also right | added "every day / every evening" |
| G5, G6 U3 | I ___ a cake with my family. (2 questions) | "make" also right | added "yesterday" |
| G5 | I ___ a lion at the zoo. | "see" also right | added "last Sunday" |
| G6 U3 | I ___ a beautiful castle. / We ___ a great time at the park. / I ___ soccer with my friends. / We ___ our weekend together. | present also right | added a past time word |
| G6 U7 | We ___ a great time at the school festival. / I ___ many pictures on the school trip. / We ___ a song at the chorus contest. | present also right | added "last year / last month / last week" |
| G9 U4 | Do you know who ___ this emergency program? | "makes" also right | added "last year" |
| G6 U2 | What do you do first in the morning / in the morning / after breakfast? | "I take a bath" can be true (morning bath) | swapped to "I go home" |
| G4 U9 (built-in) | In the morning, I … | "take a bath" can be true | swapped to "go home" |
| G6 U2 | What do you do after you get up? | "I wash the dishes" can be true | swapped to "I have dinner" |
| G6 U2 | What do you do after school? | many right answers | ⚽ picture plus 「絵を見て答えよう」 |
| G6 U1, G5 U1 | What do you say when you meet someone? → Hello | textbook says "Nice to meet you" | "…for the first time?" → Nice to meet you. |
| G4 U1 | A friendly hello is ___. → Hi | "Good morning" also a hello | swapped to "Thank you" |
| G3 U8 | 📖 book with "notebook" / 📓 notebook with "book" | look alike | swapped to pencil / ruler |
| G3 U2 | I feel warm. I am ___ → hot | warm ≠ hot | "It's summer. I'm sweating." |
| G6 U3 | weather "not cold" → Warm (2 questions) | Rainy can be warm | swapped to "Cake" |
| G6 U3 | lots of rain → Rainy | Humid / Warm also fit | Sunny / Snowy / Museum |
| G6 U7 | I ___ lunch on the field trip → ate | "made" also right | swapped to "played" |
| G6 U7 | I ___ a picture for the school festival → made | "saw" also fits | swapped to "slept" |
| G4 U7 | 🥞 pancake with "cake" | ホットケーキ | swapped to "rice ball" |

**New test:** `quizAmbiguity.test.ts`. It fails when a new question has any of these:

- two words that mean the same thing (gift/present, cup/mug, hello/hi …)
- look-alike things under a picture
- an open question with no picture
- "meet someone" not answered with "Nice to meet you"
- an "I ___" sentence with both present and past options and no time word
- "I take a bath" as a wrong answer for a time of day

On the old code, 5 of its 6 checks fail; on the new code, all pass.

## B. Pictures that did not match the word

New clay pictures (`public/vocab/`, same rig as the others):

| Word | Old | New |
|---|---|---|
| calculator | 🔢➗ and 🧮 (abacus) | clay calculator |
| pencil case | 👝 clutch bag | clay zip pencil case |
| stapler | 📎📄 paper clip | clay stapler |
| eraser | 🧽✏️ sponge | clay eraser |
| glue | 🧴📄 lotion bottle | clay glue stick |
| marker | 🖊️🌈 (same as pen) | clay marker |
| pencil sharpener | ✏️🌀 | clay sharpener |
| mug | ☕ (same as cup) | clay mug (cup keeps ☕) |
| present | 🎁 (same as gift) | child holding a present (gift keeps 🎁) |
| glass | 🥛 (same as milk) | clay glass of water |
| tablet | 📲 phone with arrow | clay tablet |
| bat | 🏏 cricket bat | clay baseball bat |
| racket | 🏸 badminton | clay tennis racket |
| harmonica | 🎼 sheet music | clay harmonica |
| dragonfly | 🪰🌿 fly | clay dragonfly |
| potato chips | 🥔 (same as potato) | clay bag of chips |
| sausage | 🌭 (same as hot dog) | clay sausages |
| lettuce | 🥗 (same as salad) | clay lettuce |

Emoji swaps:

| Where | Word | Old | New |
|---|---|---|---|
| quiz G3 U7 | diamond | 💎 gem | 🔶 |
| quiz G3 U2 | hungry | 😋 yummy | 🍽️ (shows the clay "hungry") |
| units | spell | 🔤 (same as English) | 🔡 |
| units | gymnastics | 🤸 (same as P.E.) | 🤸🏅 |
| units | long | 📏 (same as ruler) | 🐍 |
| units | man | 🧑 (same as cousin) | 🧍‍♂️ |
| units | zoo | 🦁 (same as lion) | 🦓🦒 |
| units | eat | 🍴 (same as restaurant) | 🥢🍚 |
| units | Kyoto | ⛩️ (same as shrine) | ⛩️🍁 |
| units | active | 🏃 (same as jogging) | 🏃💨 |
| units | strong | 💪 (same as arm) | 🏋️‍♂️ |
| units | track and field (team) | 🏃 | 🏁🏃 |
| units | watch (verb) | 📺 (same as watch TV) | 👀📺 |
| units | dance team | 💃 | 💃🕺 |
| units | art club / arts and crafts | 🎨 (same as artist) | 🎨🖼️ / ✂️🎨 |
| units | drama festival | 🎭 (same as drama club) | 🎭🎉 |
| units | chorus contest | 🎤 (same as chorus) | 🎶🏆 |
| units | pancake | パンケーキ | パンケーキ（ホットケーキ） |
| wordEmoji | finger | 🖕 (rude!) | 👆 |
| wordEmoji | mark / lip | 💋 / 🫦 | ✔️ / 👄 |
| wordEmoji | machine | 🎰 slot machine | ⚙️ |
| wordEmoji | car | 🚃 train car | 🚗 |
| wordEmoji | coat | 🥼 lab coat | 🧥 |
| wordEmoji | glasses | 🥂 | 👓 |
| wordEmoji | envelope / dish / cloud | 🧧 / 🧫 / 🫯 | ✉️ / 🍽️ / ☁️ |
| wordEmoji | mask / moon / ice | 🤿 / 🌑 / 🍧 | 😷 / 🌙 / 🧊 |
| wordEmoji | game / box / bowl | 🏏 / 🍱 / 🍜 | 🎮 / 📦 / 🥣 |
| wordEmoji | worker / office / stone / chain / pe | 🧑‍⚕️ / 🏤 / 🥌 / ⛓️‍💥 / ⚽ | 👷 / 🏢 / 🪨 / ⛓️ / 🤸 |
| wordEmoji | removed: well (was Japanese text), way, room, closet, entry, bicycles, pedestrians | — | no picture |

These words already had clay pictures, so nothing changed: grilled eel 🍢, beef bowl 🥘, cream puff 🧁, uniform 🥼, soba 🥢, bookstore 📖, shy 🙈, buy 🛒.

These keep the same picture on purpose (the game never puts them in the same question): month/festival pairs (March 🎎, May 🎏 …), pool/swimming pool, boy/brother, girl/sister, I/me, jeans/pants.

✅ 13 Nov 2026: all of these now have their own clay picture (public/vocab, data/vocabEmoji.ts Batch 4), and so do police station / fire station (they showed the car and the truck), play (🎲), eat, see, enjoy, watch (👀📺), and north/south/east/west (their text N/S/E/W borrowed the alphabet's nose, sun, elephant and whale).

Left for later (only a weak emoji exists) — DONE, kept for the record:

- temple 🛕 (Hindu temple)
- fried noodles 🥡
- grilled fish 🐟 (same as fish, but a different grade)
- salmon 🍣 (same as sushi, different grade)
- desk 📝🪑
- police box / police station 🚓 (different grades)

**New test:** `pictureMatch.test.ts` checks that:

- these look-alike emoji never stand for these words
- no two words in one unit show the same picture
- a quiz picture never also fits a wrong option
- the quiz editor never picks a rude picture

On the old code, 3 of its 5 checks fail; on the new code, all pass.
