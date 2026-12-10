# Clay activity checklist (photo backgrounds + clay characters)

This checklist was written on 9 Dec 2026, after Renjith found the same kinds of mistake several times: floating characters in the Clay Diner and Clock Tower, a game question that didn't match the screen, and pictures in the wrong scene. **Every new or changed clay activity must pass it**, whether Claude, Antigravity or anyone else built it. Paste the "Rules" part into every Antigravity prompt.

## Rules

### 1. Grounding: no character ever floats
A clay character over a real photo must be in exactly one of these four situations:

| Situation | How | Example |
|---|---|---|
| **Standing on a floor you can see** | The feet touch a floor in the photo, at that spot's perspective, with a soft contact shadow. Scale the character against the furniture next to it: a child's head is about 1.7× table height. | Sota in the classroom (Memory Album) |
| **Feet out of frame** | The floor is off-screen, so the feet go below the bottom edge of the *screen*, not just of the 1280×720 design area. Use `Math.max(designY, (H - OY) / K + 40)`. | Customers at the Clay Diner counter (`custFeet()`) |
| **Sitting on something drawn in the same layer** | A stool, chair or bench that is part of the same sprite or is drawn with it. | — |
| **In a frame of its own** | A round "wipe" window (as on Japanese variety shows), a photo card, a TV. | Hana in the Clock Tower |

Never put a sprite that has its own furniture (a stool, a desk) on top of the photo's furniture. That is how Hana ended up sitting on a lunch desk.

### 2. Test on screens that are not 16:9
The photo is drawn to *cover* the screen, but the characters live in a 1280×720 area that is *contained* in it. On iPads (4:3) and on tall browser windows, more photo shows above and below. **Take screenshots at 1280×720, 1024×768 and 1190×784** and check that every character is still grounded in all three.

### 3. The picture matches the question
Whatever the game asks about must already be on screen when it asks.
- **Clock Tower:** "What time is it?" is asked when the clock *already shows* the time, the place (kitchen, school gate…) and Hana's pose match that time, and the answer is about what you can see.
- **Never ask about the next step while showing the last one.** This was the bug where the clock showed 6 and only "7" was accepted.

### 4. The place fits the activity
- Use real-life logic for each place. Snack time (おやつ) is at home, not in a playground. Bath time is in a bathroom, lunch (給食) is in a classroom.
- Two activities in the same place must still look different. In the Clock Tower kitchen, for example, breakfast puts toast and miso soup on the table and snack time puts a dorayaki there.

**When the activity needs objects on furniture** (food on a table, a bag on a desk), make the *photo* in Google Flow with the objects already set properly. Never paste a prop sprite on top of a photo's table: it ends up sitting in a corner, at the wrong angle and with the wrong light. This happened with the Clock Tower breakfast in Dec 2026.

### 5. Props at true size
A prop is sized against something next to it in the photo (a teapot, a desk, a hand). Don't draw a prop again when the photo or the character sprite already has it (a school bag Hana is wearing, a tray already on the desk).

### 6. Good manners, true facts
- No throwing food or money, no rude gestures. The Clay Diner now pays with a tray and bows.
- Every fact sentence must be true. Keep a fact table and test it, as the Ocean Chain does.

### 7. Nothing hides anything else
Every item the class made must stay visible. In the Ocean Chain, links once covered each other in the same tier. Check panels, cards and answer buttons against the character windows at all three screen sizes.

### 8. Loading
- **Pages with voices** use `vPreload(allLines())` plus their own themed loader, and `__xx.missing()` must return `[]`.
- **All other stand-alone pages** include `public/shared/cute-loader.js` straight after `<body>`, with `data-icon="<game>"` (a clay icon made in Flow for that game, saved in `public/shared/icons/`), `data-emoji` and `data-labels`. It also follows Phaser's loader. A new game gets its own icon.
- **React parts that load on demand** use `<CuteLoader icon emoji label ja />` (`src/arcade/components/CuteLoader.tsx`) as their Suspense fallback, never a plain "Loading…".

## Before you say it's done
1. Play a whole round as a teacher would, in every mode (⚙️). Don't jump straight to the end with test hooks.
2. At each step, ask: does the question match what is on screen? Is anything floating, too big, or hidden?
3. Take screenshots at all three sizes and look at them.
4. Check that every voice line exists, and that Japanese words use the Japanese voice.
5. Add a dated line to `docs/HUB-RECORD.md`.

## Added 9 Dec 2026 (Flower Park, Monkey Escape)
- **Never voice a wrong sentence.** In mistake-finding games only the corrected sentence is read aloud, so students only hear correct English.
- **A missing-word mistake needs a tap target.** Give every gap between words a small tappable spot, so the answer isn't given away.
- **Running characters need a real run cycle** (6–8 frames on one ground line, checked frame by frame), not one still picture sliding along.
- **Props appear only when they are used** (Monkey Escape's vine shows only while swinging).
- **Plants follow nature:** a plum flowers on a bare twig (no leaves yet); sunflower seeds sit on the golden angle.

## Added 10 Dec 2026
- **Every elementary question has a picture, and it is a clue, never the answer** (🐜 for "How many legs does an insect have?", ✈️ for "This person flies a plane."). No stand-in banana; no picture looked up from the answer word.
- **Counters go in the corner badge**, never over a character (Banana Shields).
- **Colours are paint pots / splashes, not round blobs** (a blob looks like the circle shape).
- **Pictures big enough to see**: question pictures ≈ 4.4 rem or more; tap to enlarge works everywhere (`lib/picZoom.ts`); 🎛️ Knobs → 🖼️ Pictures for Big / Bigger.
- **Check four screen sizes**: 1280×720, 1024×768, phone 390×760 and phone sideways 760×390. Nothing wider than the screen; pictures at least 40 px; nothing under the top bar at load; grid columns use `minmax(0,1fr)`.
