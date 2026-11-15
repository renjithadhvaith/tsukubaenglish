# 🖼️ Picture audit (written by `bun scripts/picture-audit.ts`, 2026-11-15)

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
519 SVG files, 488 linked to words. Linked but missing: none.
On disk but not linked (kept, not shown): adj-famous.svg, place-antarctica.svg, obj-drone.svg, act-win.svg, feel-thirsty.svg, idea-popular.svg, obj-lily.svg, obj-watch.svg, obj-pound.svg, feel-excited.svg, act-send.svg, obj-liver.svg, obj-itch.svg, obj-fig.svg, act-sell.svg, job-cook.svg, obj-coal.svg, feel-nervous.svg, idea-fun.svg, adj-interesting.svg, adj-international.svg, adj-wonderful.svg, school-gym.svg, feel-busy.svg, feel-hungry.svg, obj-boss.svg, obj-lighter.svg, adj-exciting.svg, adj-beautiful.svg, obj-ankle.svg, feel-bored.svg.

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
| text only | 988 |
| our clay | 570 |
| fluent | 233 |
| clay card above text | 118 |
| fluent above text | 60 |

"Text only" = the picture is text (a JHS meaning, "MON", "12") and that style has no picture for it yet: the text is
shown alone, exactly as in 😀 mode. It is never filled with another style's picture.

## 5. 🧊 3D queue: word groups that mix our clay with Fluent 3D
Both are 3D, but they are two artists. To make a group look like one set, draw the rest of the group in clay
(scripts/vocab-art.py, one batch per group, contact sheet first) and link it in data/vocabEmoji.ts.
0 of 100 groups mix them:

| Group | Our clay | Fluent 3D |
|---|---|---|

