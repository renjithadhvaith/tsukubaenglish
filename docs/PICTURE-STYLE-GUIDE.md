# 🖼️ Picture style guide: Renjith's Learning Hub

Three picture styles, one rule: **a batch of words always looks like one set, drawn by one artist for one textbook.**
The teacher's 🖼️ Pictures & look switch picks the style for the whole app; the app never mixes them
(`src/arcade/data/pictures.ts` decides every picture, and `src/arcade/data/pictures.test.tsx` checks it).

| | 😀 Emoji | ✏️ Drawings | 🧊 3D |
|---|---|---|---|
| What | Standard Unicode emoji (system font) | Our hand-drawn textbook pictures | Our clay pictures + Microsoft Fluent Emoji 3D (MIT) |
| Source | `data/units.ts` picture column | `data/drawings.ts`, `drawings-jhs.ts`, `drawings-feelings.ts` | `public/vocab/*.svg` (`scripts/vocab-art.py`), `public/f3d/*.webp` |
| Linked in | (the emoji itself) | emoji key, or word key (`FEELING_DRAWINGS`) | `data/vocabEmoji.ts` (clay, by word), `data/fluent3d.ts` (by emoji) |
| Missing picture | never missing | ✏️ stand-in (empty drawn frame) | 🧊 stand-in (clay frame) |
| Reference | – | Reference B (textbook sheet) | Reference A (`public/vocab/feel-fine.svg`) |

Order the app uses: **3D** = the word's own clay picture → Fluent 3D for its emoji → clay stand-in.
**Drawings** = the word's own drawing → the emoji's drawing → flat flag + drawn clue (countries) → drawn stand-in.
**Emoji** = the emoji. Text pictures (a JHS meaning, "MON", "12") keep their text; a picture goes above it only when
that style has one (numbers and calendar words get generated clay cards in 3D: `data/clayTiles.ts`).
A stand-in is listed in the gallery's ⚠️ Missing tab. It is never filled with another style's picture.

---

## 1. 🧊 3D clay (Reference A, the "fine" child)

**Rig** (`scripts/vocab-art.py`, class `Art` + `Kid`; never draw a clay picture outside it):
- 160 × 160 SVG, transparent, no full-size background rectangle. Frame (viewBox) cropped to the drawing by `FIT`;
  **a set shares one frame** (`FIT_SETS`, or `FEEL_SET` → `feel-fine`'s frame) so its members are the same size.
- Light from the **upper left**: every fill is `a.g(colour)` (radial gradient, 42 % white highlight at .36/.3,
  26 % dark rim). Small white gloss ellipse at the upper left of big shapes. **No ink outlines.**
- One soft contact shadow: `shadow(a)` (blurred ellipse at y ≈ 150, 16 % opacity).
- Chibi child: head r = 28 at (0, −64), body ≈ head, arms are clay rods ending in round hands, dark shoes.
- Faces: dot eyes with a white catch-light, rosy cheeks (55 %), small mouths. Expressions use the `eyes` /
  `mouth` / `brows` options of `Kid` (add a new option rather than drawing a face by hand).
- Palette constants at the top of the script only (`GREEN`, `SKIN2`, `HAIR2` …).

**The feelings child** = `FEEL_KID` (green top `GREEN`, skin `SKIN2`, dark bob `HAIR2`), from `feel-fine`. Every
feeling uses `fkid(...)`: change the face, the pose and one or two props, never the clothes, hair or size.

**Master prompt** (for a new clay batch; give it to Claude with the script open):
> Add a batch to `scripts/vocab-art.py` for these words: … Use the existing clay rig only (`Art`, `Kid`, `circ`, `rr`,
> `path`, `line`, `shadow`, `gloss`, `sparkle`, `drop`). Style = Reference A (`feel-fine.svg`): soft clay, light from
> the upper left, gentle gradients, one soft contact shadow, no outlines, transparent background, same chibi
> proportions. People are the same recurring child (`fkid`) unless the word needs a different person. One clear idea
> per picture, readable at 48 px; props stay inside the shared frame. Do not change any existing picture: new
> helpers and options only, new files only (an old word that is redrawn gets `-v2`).

## 2. ✏️ Drawings (Reference B, the textbook sheet)

**Rig** (`data/drawings.ts` `ink` helpers: `art`, `f`, `w`, `o`, `k`, `col`, `person`, `limb` …):
- 120 × 100 SVG. Bold ink outline `#1d1b2e`, stroke 2.6, round joins.
- Flat cheerful colours (`COLORS`), each fill printed 2.5 px **off-register** (the `f()` part does this).
- Same proportions inside a set: the feelings child (`kid()` in `drawings-feelings.ts`) has head r = 19 at (60, 42),
  a green top, a dark bob; poses change the arms (`arm()`), the face and one or two props.
- Clear visual storytelling: one idea per picture, a prop only when it tells the meaning (a glass = thirsty).
- No gradients, no shadows, no 3D. Flags are the only flat graphics from elsewhere (flag-icons, MIT).

**Master prompt**:
> Add hand drawings for: … to `src/arcade/data/drawings*.ts` with the `ink` helpers only. Style = Reference B: bold
> clean ink outlines, flat cheerful colours slightly off-register, Japanese elementary-textbook look, consistent
> line weight (2.6) and scale (120 × 100). People are the same drawn child as the feelings set unless the word needs
> someone else. Key by emoji when the picture fits every word that uses that emoji; otherwise key by word (like
> `FEELING_DRAWINGS`). Do not redraw existing pictures unless asked.

## 3. 😀 Emoji

The standard emoji in the picture column of `data/units.ts`, shown in the system emoji font. Nothing replaces it in
this style: no clay, no drawings, no Fluent 3D. Choose the emoji a phone shows for the meaning; for a feeling, a face.

## 4. Adding a batch: the checklist

1. **Words**: list them with their `units.ts` emoji. One batch = one word group (e.g. "Feelings").
2. **Draw** in the right rig (3D: `scripts/vocab-art.py`, new `@pic` functions; drawings: `ink` helpers).
   File names `<kind>-<word>.svg` (`job act feel obj idea adj talk pos body place play school eco`), permanent:
   a redraw is `<name>-v2.svg`, the old file stays on disk.
3. **Render**: `py scripts/vocab-art.py <names>` (writes only those files). `git status public/vocab` must show
   only new files.
4. **Contact sheet** (required): `bun scripts/picture-sheet.ts "<group>"` → `audit/sheets/<group>.html`.
   Check each row: same character, same size in the frame, same light / line weight, nothing cut off, the meaning
   is clear at chip size. Fix and repeat until the row looks like one set.
5. **Link**: one line per word in `data/vocabEmoji.ts` (clay) or the word table (drawings).
6. **Check**: `bun scripts/picture-audit.ts` (wrong family = 0, stand-ins = 0, no missing files) and `bun run test`.

## 5. Interface icons

Game cards, unit-card badges, buttons and titles are interface icons, not vocabulary pictures. They show a 3D
picture in 🧊 mode when one exists ("3D icons in buttons & titles", teacher switch), otherwise their emoji. They never
get a stand-in. Home and grade cards show the unit's picture in the chosen style (`components/unitart.tsx`).

## 6. Clay characters over real photos (9 Dec 2026)

**No character ever floats.** Every character stands on a floor you can see, has its feet out of frame, sits on furniture drawn in the same layer, or appears in a frame of its own (a round "wipe" window). The background photo *covers* the screen, but the characters live in a *contained* 1280×720 area, so on 4:3 and tall screens the characters' feet need `Math.max(designY, (H - OY) / K + 40)`.

Test at 1280×720, 1024×768 and 1190×784. The full rules are in `docs/CLAY-ACTIVITY-CHECKLIST.md`.
