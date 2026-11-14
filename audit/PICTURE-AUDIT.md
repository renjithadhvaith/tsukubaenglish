# 🖼️ Picture audit (written by `bun scripts/picture-audit.ts`, 2026-11-14)

Checked against the files in this repository (`public/f3d`, `public/vocab`) and the registries in `src/arcade/data`.
Every unit word is resolved with the app's own resolver (`data/pictures.ts`), so this is what students see.

## 1. 🧊 Microsoft Fluent 3D (`public/f3d`, `data/fluent3d.ts`)
| | Registry | Files | Missing | Extra |
|---|---|---|---|---|
| Still pictures (`f3d/*.webp`) | 1867 | 1864 | 3 | 0 |
| Moving pictures (`f3d/a/*.webp`) | 271 | 271 | 0 | 0 |
| Flat flags (`f3d/<iso>.svg`) | 15 | 15 | 0 | – |

Total size 37.3 MB. Files that are not real WebP: none.
Registry entries with no file: 1f3f4-e0067_e0062_e0065_e006e_e0067, 1f3f4-e0067_e0062_e0073_e0063_e0074, 1f3f4-e0067_e0062_e0077_e006c_e0073 (duplicate flag codes written with "_"; the app never asks for them, and the "-" versions exist).

## 2. 🧸 Our clay pictures (`public/vocab`, `data/vocabEmoji.ts`, made by `scripts/vocab-art.py`)
228 SVG files, 203 linked to words. Linked but missing: none.
On disk but not linked (kept, not shown): adj-famous.svg, place-antarctica.svg, obj-drone.svg, feel-thirsty.svg, idea-popular.svg, obj-lily.svg, obj-pound.svg, feel-excited.svg, obj-liver.svg, obj-itch.svg, obj-fig.svg, obj-coal.svg, feel-nervous.svg, idea-fun.svg, adj-interesting.svg, adj-international.svg, adj-wonderful.svg, feel-busy.svg, feel-hungry.svg, obj-boss.svg, obj-lighter.svg, adj-exciting.svg, adj-beautiful.svg, obj-ankle.svg, feel-bored.svg.

## 3. ✏️ Drawings (`data/drawings*.ts`)
518 emoji drawings + 82 JHS drawings + 14 feelings-set drawings (word-level).

## 4. Every unit word in every picture style (1969 word + picture rows)
Wrong family shown: 😀 emoji mode 0 · ✏️ drawings mode 0 · 🧊 3D mode 0.
Stand-ins (picture still missing): ✏️ 0 · 🧊 0.

**✏️ Drawings mode**
| Shown | Rows |
|---|---|
| text only | 1032 |
| drawing | 699 |
| drawing above text | 217 |
| flag | 21 |

**🧊 3D mode**
| Shown | Rows |
|---|---|
| text only | 992 |
| fluent | 519 |
| our clay | 255 |
| clay card above text | 118 |
| fluent above text | 85 |

"Text only" = the picture is text (a JHS meaning, "MON", "12") and that style has no picture for it yet: the text is
shown alone, exactly as in 😀 mode. It is never filled with another style's picture.

## 5. 🧊 3D queue: word groups that mix our clay with Fluent 3D
Both are 3D, but they are two artists. To make a group look like one set, draw the rest of the group in clay
(scripts/vocab-art.py, one batch per group, contact sheet first) and link it in data/vocabEmoji.ts.
39 of 100 groups mix them:

| Group | Our clay | Fluent 3D |
|---|---|---|
| Grade 7 · Nouns | 69: one, two, three, four, five, six … (+63) | 1: U.K. |
| Grade 5 · Jobs | 12: artist, writer, singer, comedian, vet, zookeeper … (+6) | 11: doctor, nurse, cook, farmer, police officer, fire fighter … (+5) |
| Grade 6 · Action words | 12: live, make, watch, help, practice, enjoy … (+6) | 7: speak, wear, talk, read, clean, ride … (+1) |
| Grade 7 · Verbs | 12: join, make, live, come, practice, go … (+6) | 14: met, went, saw, wrote, ate, spent … (+8) |
| Grade 5 · Action words | 11: want, play, jump, catch, cook, have … (+5) | 9: spell, like, listen, walk, run, dance … (+3) |
| Grade 6 · World | 10: Asia, Africa, Europe, Oceania, North America, South America … (+4) | 5: Japan, America, the U.K., France, Australia |
| Grade 5 · Fun and play | 9: camping, fishing, hiking, reading, drawing, jogging … (+3) | 5: dancing, shopping, playing the piano, playing video games, seeing movies |
| Grade 5 · My things | 7: bat, racket, glass, mug, present, tablet … (+1) | 13: bag, glove, soccer shoes, comic book, dictionary, treasure … (+7) |
| Grade 5 · Talk tools | 6: Sorry? / Pardon?, Cool., Great., You’re welcome., Excuse me., Me, too. | 20: Hello., Hi., How are you?, I’m good., How about you?, Good job. … (+14) |
| Grade 4 · Places | 5: park, bakery, restaurant, fire station, police box | 12: school, library, hospital, station, post office, supermarket … (+6) |
| Grade 5 · Body | 5: head, shoulder, knee, neck, toe | 10: hair, face, hand, arm, eye, ear … (+4) |
| Grade 6 · School events | 5: volunteer day, school festival, evacuation drill, memory, entrance ceremony | 9: field trip, school trip, chorus contest, drama festival, music festival, sports day … (+3) |
| Grade 4 · School supplies | 4: eraser, glue, pencil case, calculator | 4: crayons, paper clip, textbook, calendar |
| Grade 5 · Personality | 4: brave, kind, shy, smart | 4: active, friendly, funny, strong |
| Grade 5 · Food | 3: grilled eel, grilled fish, sausage | 5: rice ball, curry and rice, bread, omelet, pie |
| Grade 5 · Japanese food | 3: fried noodles, soba, beef bowl | 3: ramen, sushi, tempura |
| Grade 5 · Stationery | 3: marker, stapler, pencil sharpener | 1: crayon |
| Grade 5 · Size and speed | 3: old, long, low | 7: big, small, new, short, fast, slow … (+1) |
| Grade 5 · Instruments | 3: harmonica, xylophone, keyboard harmonica | 5: recorder, piano, guitar, violin, drum |
| Grade 5 · Town | 3: police station, bookstore, temple | 11: house, museum, bus stop, castle, church, aquarium … (+5) |
| Grade 5 · Directions | 3: go, turn, see | 7: straight, right, left, up, down, block … (+1) |
| Grade 6 · Landmarks (extra) | 3: Great Wall, Pyramids, Big Ben | 5: Statue of Liberty, Eiffel Tower, Taj Mahal, Golden Gate Bridge, Mt. Fuji |
| Grade 6 · Saving nature | 3: refuse, reduce, reuse | 7: forest loss, plant trees, global warming, save energy, plastic, use eco-friendly bags … (+1) |
| Grade 4 · School places | 2: playground, school nurse’s office | 9: classroom, computer room, entrance, gym, music room, restroom … (+3) |
| Grade 5 · Dessert | 2: cream puff, potato chips | 4: cake, pudding, shaved ice, popcorn |
| Grade 3 · Greetings | 1: Goodbye | 4: Hello, Hi, Good morning, Good night |
| Grade 3 · Shapes | 1: rectangle | 6: circle, triangle, square, star, heart, diamond |
| Grade 4 · Games | 1: tag | 5: dodgeball, cards, rock-paper-scissors, hide-and-seek, board game |
| Grade 4 · Subjects | 1: moral education | 11: Japanese, math, science, social studies, English, music … (+5) |
| Grade 5 · Subjects | 1: period for integrated studies | 1: arts and crafts |
| Grade 5 · Sports | 1: sumo | 8: rugby, cricket, gymnastics, track and field, judo, kendo … (+2) |
| Grade 5 · Events of the year | 1: New Year’s Eve | 9: birthday, New Year’s Day, Dolls’ Festival, cherry blossom viewing, Children’s Day, Star Festival … (+3) |
| Grade 5 · People | 1: friends | 13: I, you, she, he, we, children … (+7) |
| Grade 6 · Fruit and vegetables | 1: lettuce | 16: bean, broccoli, cabbage, carrot, corn, cucumber … (+10) |
| Grade 6 · Ingredients | 1: salmon | 9: meat, beef, chicken, pork, bacon, ham … (+3) |
| Grade 6 · Clothes | 1: uniform | 10: shirt, T-shirt, sweatshirt, sweater, pants, jeans … (+4) |
| Grade 6 · Bugs | 1: dragonfly | 7: ant, beetle, stag beetle, butterfly, grasshopper, mantis … (+1) |
| Grade 6 · Now and future | 1: future | 1: now |
| Grade 9 · Verbs | 1: help | 10: said, read, made, heard, rode, caught … (+4) |
