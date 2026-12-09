# Prompt for Antigravity: build "Clay Ocean Chain" (G6) and "Clay Clock Tower Day" (G4)

Paste everything below the line into Antigravity with the `tsukubaenglish` repo open.

---

You are working in my repo **renjithadhvaith/tsukubaenglish** (branch `main`). It is a Vite + React + TypeScript learning hub for English at Japanese elementary and junior-high schools. Lovable publishes it from GitHub, so **never force-push, rebase or amend pushed commits** (read `AGENTS.md`).

Build **two new classroom activities** in the same world as **The Clay Diner** and **My Best Memory Album**. Each has:
- a real photograph as the background,
- clay (claymation) characters in front of it,
- its own original music,
- the Hub's Kokoro voice, loaded before play starts.

The class plays them on the classroom TV, with a teacher or student tapping a tablet.

1. **Clay Ocean Chain** (folder `oceanchain`, emoji 🐢), Grade 6, New Horizon Elementary 6, Unit 6 *"Save the animals."*
2. **Clay Clock Tower Day** (folder `clocktower`, emoji 🕰️), Grade 4, Let's Try 2, Unit 4 *"What time is it?"*

## 0. The quality bar: read this twice

I am already happy with the Clay Diner and the Memory Album. **They are the minimum, not the target.** Each new activity must be clearly better than both in at least one way and worse in none. A mediocre result will be thrown away. In this project, these things count as mediocre, and none of them may appear:

- Emoji or flat vector shapes used as the main art. Emoji are only allowed in buttons and labels.
- Grey boxes, placeholder rectangles or "art coming soon".
- Characters that look pasted on. Every character needs:
  - a contact shadow,
  - a light colour grade that matches the photo (warm in the evening, blue-green underwater),
  - small idle motion: breathing squash and stretch, blinking, a slight bob.
- Green or magenta fringes around cut-out characters, or see-through holes in mouths and eyes. See the art pipeline in section 3.
- A static screen. Something gentle is always moving: bubbles, light rays, clouds, the clock's pendulum.
- A line that appears on screen but isn't spoken by the Kokoro voice, a voice line cut off by the next one, or the tablet's robot voice.
- Text that overflows or is cut off, at 1280×720, 1024×768 (iPad) or in full screen.
- Feedback that is only confetti. Every right answer gets a small story moment, and every wrong one gets a funny, kind bounce-back. Nobody ever "fails".
- Bad manners or bad facts for children. In the diner I had to remove animals throwing coins. In the ocean, every "X eat Y" pair must be true in real life (see the fact table).
- Anything that copies an existing character, brand, logo, film or song.

**Also read and follow `docs/CLAY-ACTIVITY-CHECKLIST.md` (added 9 Dec 2026). It covers:**
- grounding (no floating characters);
- testing on non-16:9 screens;
- the picture matching the question;
- the place fitting the activity;
- props at true size;
- manners and facts;
- nothing hidden;
- loaders.

**Each activity needs one "wow" moment the class will remember:**
- Ocean Chain: the plastic-bag twist (section 4).
- Clock Tower: the day-to-night sky turn (section 5).

**Review loop (required).** After building each activity:
1. Take Playwright screenshots of every phase at 1280×720 and 1024×768 (use `/usr/bin/google-chrome` if it's there, otherwise the Playwright Chromium).
2. Look at them yourself and write an honest critique against this section.
3. Fix everything, and repeat **at least twice**.
4. Put the final screenshots in `docs/concept-art/oceanchain/` and `docs/concept-art/clocktower/`.

## 1. Read these first, and copy their patterns exactly

- **`public/claydiner/index.html`** and **`public/memalbum/index.html`** are your templates. Each is a stand-alone, single-file canvas page (no imports) with a design space of 1280×720. Study:
  - the start sheet with a **fun loader**: `.load`, `.row.wait`, `.ready`, and `vPreload(allLines(), imgs, prog)`, with the 20-second safety timeout;
  - the voice player: `vindex`, `vkey`, `vpack`, `hubSay` (returns a promise and waits up to 12 s), `tabletSay` (fallback only), `speak()` (returns a promise; with the voice turned off it waits 500 + 45 ms per character), and `sayAll(lines)`, which plays lines one after another and never overlaps them;
  - the `audio()` resume, `sfx`, and the WebAudio music loop in each page's own key and style;
  - the ⚙️ teacher settings stored in `localStorage`, the 👂 hear-again button, the top-right controls, and the end sheet;
  - the test hooks `window.__cd` / `window.__ma`, including `missing()`, which must return `[]`.
- **`public/shapeshop/index.html`** and **`public/sentmachine/index.html`**, for the clay-finish helpers and the squishy tap feel.
- **`src/arcade/games/shapeact.tsx`**: `ClayFrame` (the iframe with ⛶ Full screen for the class TV), `ClayDiner`, `MemAlbum` (`Plan`, `HowTo`, `Criteria`, `Dialogue`), and `SHAPE_ACTS`. Add `OceanChain` and `ClockTower` here.
- Wiring, following every place `claydiner` / `memalbum` appear:
  - `src/arcade/games/meta.ts`
  - `actfit.ts`: grade fit and a sentence regex, so the right unit recommends the new activity
  - `help.tsx`
  - `gamemusic.tsx` (`OWN_MUSIC`)
  - `howto.tsx` (`GUIDES`, with 3 picture steps and a demo dialogue)
  - `howto-extra.ts` (`EXTRA`: time, size, prep, flow, say, help, up)
  - `src/arcade/games/phase9.test.ts`
  - `src/arcade/games/activities/actfit.test.ts`
- **`src/arcade/data/units.ts`**: the real word lists and key sentences for G6 *Save the animals.* and G4 *What time is it?*. Use their exact wording where it fits.
- `docs/PICTURE-STYLE-GUIDE.md`, `scripts/chroma-key.py`, `scripts/voice-claywork56.ts`, `scripts/voice-onnx/README.md`, `scripts/voice-onnx/checked.py` and **`scripts/voice-onnx/japanese.py`**.

## 2. Shared rules for both activities

- **Touch first:**
  - every target is at least 72 px in design space;
  - dragging works with a mouse, a finger and an Apple Pencil (pointer events);
  - you can always tap instead of dragging;
  - Enter or Space does the main action.
- **Class TV first:** big type (at least 28 px for English lines), high contrast, and no important UI in the bottom 60 px. On some TVs the Hub's play bar sits there.
- **Japanese support:** every instruction has a short Japanese line under it, in hiragana-friendly Japanese for that grade. Grade 4 gets almost all hiragana.
- **Two modes, chosen in ⚙️:**
  - 🗣️ *Students say it*: the class says the line, then a helper taps;
  - 👂 *Listen*: the character says it, and the class finds it.
- Also in ⚙️: round length (3 / 5 / 8) and voice and music on or off.
- **Order of events on every success:** the character reacts, then the line is spoken in full, then the next step starts. Use `await speak(...)` and never `setTimeout` guesses.
- **Japanese words:** if any Japanese word is spoken, it must use the Japanese voice. Add it to `WORDS` in `scripts/voice-onnx/japanese.py` (Kokoro `jf_alpha`). Never let `af_heart` say Japanese. If unsure, don't speak the word.
- **Music:** original WebAudio loops in a new style for each activity (see below). Keep it quiet under the voice: duck it to 40% while a voice line plays.
- **Images:**
  - `.webp`, about 1600 px wide for photos and about 600 px tall for characters;
  - every image listed in `allLines()`' partner image list, so it is preloaded;
  - every image file named in the code must exist (add a test like the Clay Diner one).

## 3. Art pipeline (no shortcuts)

**Backgrounds are real photographs.**
- Generate them with your image tool (Nano Banana / Imagen) using the prompts below.
- If you have no image tool, stop and write every prompt into `docs/prompts/oceanchain-clocktower-images.md`. I'll run them in Google Flow (Nano Banana, 16:9). Don't ship drawn stand-ins.
- Every photo prompt ends with: *"photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9"*.

**Characters are claymation sheets.** Each sheet is a 2×2 grid, one pose per cell, made on a flat screen colour and then keyed with `scripts/chroma-key.py`.
- **Ocean creatures go on a MAGENTA screen (#FF00FF)**, because turtles, seaweed and fish are green. Clock Tower characters go on a GREEN screen (#00FF00), and none of their clothing may be green.
- Every character prompt includes: *"handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, big friendly eyes, solid flat [magenta/green] background, nothing touching the cell edges, no shadow on the background, no text"*.
- Make one reference image of each character first. Pass it as the reference for its other poses so the character stays the same.
- **After keying:**
  1. Split the sheet by connected components, one per grid cell.
  2. Fill holes with `ndimage.binary_fill_holes`: holes up to about 3000 px are refilled from the original pixels.
  3. Despill, and make inner semi-transparent pixels opaque.
  4. Check every sprite on black, on white and on the real photo, zoomed to 200%. There must be no fringe and no see-through mouths. Save a contact sheet of every sprite to `docs/concept-art/...`.

## 4. Activity A: Clay Ocean Chain 🐢 (Grade 6, "Save the animals.")

**Target English**
- From the unit: *"___ live in the sea."*, *"___ eat ___."*, *"___ is a big problem."*, *"What can we do for the ___?"* and *"We can start from the 4Rs."* (Refuse, Reduce, Reuse, Recycle).
- Plurals that don't change: *fish, jellyfish, squid, plankton, krill*.

**The world:** three real underwater photographs, one for each level.
1. Sunlit shallow coral reef, light rays from the surface, sandy bottom, a little sea grass. A turquoise-blue grade.
2. Open blue ocean, big empty mid-water space, a few far-off fish silhouettes. A deep blue grade.
3. A cold polar sea: an ice-floe edge seen from just below the water, light coming through the ice. A teal-white grade.

Add gently drifting particles and caustic light ripples drawn over the photo with canvas, and bubbles rising from the creatures.

**Clay characters** (magenta screen, 2 poses each: *idle* and *happy/eating*):
- plankton (a cute cluster of tiny clay specks with dot eyes)
- krill
- small fish (a school of three)
- jellyfish
- squid
- sea turtle (the hero, a little scarf-free and clearly a loggerhead)
- crab
- octopus
- dolphin
- penguin
- seal
- orca
- shark (friendly, not scary)
- **a crumpled clear plastic bag** (clay, with no face)

Plus a clay **guide character**: a small diver kid in an orange wetsuit, with 4 poses (wave, point, think, cheer).

**Fact table: the only pairs the game may accept.** All of these are true. The code must check against this table, and a test must check the table.
- Small fish eat plankton. Jellyfish eat plankton. Krill eat plankton.
- Sea turtles eat jellyfish. Sea turtles eat crabs.
- Squid eat small fish. Octopuses eat crabs.
- Dolphins eat small fish. Dolphins eat squid.
- Penguins eat krill. Penguins eat small fish.
- Seals eat small fish. Seals eat penguins. Seals eat squid.
- Sharks eat seals. Sharks eat squid.
- Orcas eat seals. Orcas eat penguins.

A pair that isn't in the table gets a kind, funny "No way!" reaction. For example, the plankton shakes its tiny head at the shark: "Sharks don't eat plankton!"

**How a round plays**
1. The diver points at a creature: *"Sea turtles live in the sea. What do sea turtles eat?"* Two to four creatures float in, one of them right.
2. The class says the sentence (*"Sea turtles eat jellyfish."*). The helper drags a **glowing bubble-string** from the eater to the food, or taps the eater and then the food. This is the core gesture, and it must feel lovely: a stretchy clay-and-bubble line that wobbles, then snaps tight with a *bloop*.
3. **Right:** the line becomes a permanent glowing link, both creatures do their happy pose, and the sentence is spoken in full. There is no eating gore; the eater just gives a happy little munch-wiggle and a 😋 bubble.
4. Links stack up into a **food chain from bottom to top** (plankton → … → orca). The chain is drawn as a living pyramid on the right side, with an ocean-depth gauge.
5. **The wow moment (once each round):**
   - A clear plastic bag drifts in and looks like a jellyfish. The turtle swims toward it.
   - The diver gasps: *"Wait! Is it a jellyfish?"* The class shouts *"No! It's plastic!"* The helper taps the bag, and the diver catches it in a net.
   - The diver says *"Plastic is a big problem."* (spoken), then *"What can we do for the sea turtles?"*
   - Four big clay buttons appear: Refuse / Reduce / Reuse / Recycle. The class chooses one and says *"We can ___."* (*"We can reuse bags."*, *"We can recycle bottles."*).
   - The sea visibly brightens and more fish swim in.
6. **End of the level:** the whole chain lights up from the bottom, one link at a time, and each link's sentence plays with `sayAll` (no skipping, no overlap). Then show a **"Save the sea" poster**: a downloadable 1280×720 PNG with the class's chain and the 4Rs they chose, and the title *"We all live on the Earth."*

**Modes**
- 👂 *Listen*: the diver says *"Penguins eat krill."* and the class finds the pair.
- 🗣️ *Students say it*: this is the default mode.

**Music:** a slow, dreamy 6/8 lullaby with soft marimba, a glassy bell and low water-pad chords. Add bubble sounds as percussion. It is never sad.

**Loader:** the clay turtle swims across a wavy blue progress bar, bubbles rise, and labels change:
- "Filling the ocean… 🌊"
- "Waking up the fish… 🐟"
- "Counting the jellyfish… 🪼"
- "Almost ready! 🐢"

**Japanese hints:** for example, 「ウミガメは 何を 食べる？」 and 「プラスチックは 大きな もんだい」.

## 5. Activity B: Clay Clock Tower Day 🕰️ (Grade 4, "What time is it?")

**Target English** (from the unit): *"What time is it?"*, *"It's seven o'clock."*, *"It's 8:30."*, *"It's lunch time."*, *"It's time to go."*, morning, afternoon, evening, night, and bedtime. Add more "___ time" phrases a Grade 4 class knows: breakfast time, study time, snack time, homework time, bath time, dinner time, TV time and bedtime.

**The world**
- A big, beautiful **clay clock tower** stands on the left third of the screen. It has a cream face, chunky numbers 1–12 and a swinging pendulum. It is drawn in code with the clay finish, or made as a clay sprite with its hands drawn in code.
- The right two-thirds is a **real photograph that changes with the scene**:
  - a sunny Japanese home kitchen in the morning (breakfast);
  - the gate of a Japanese elementary school with cherry trees (time to go);
  - a classroom with desks and a blackboard (study time);
  - lunch on school desks (lunch time);
  - a park playground in the afternoon (play / snack time);
  - a living room in the evening with warm lamps (homework / TV / dinner time);
  - a bathroom with a Japanese bathtub, steamy and soft (bath time);
  - a cosy bedroom at night with moonlight through a window (bedtime).
- **The sky is drawn over the top of each photo and moves with the clock:** sunrise pink, bright day, golden evening, then deep night with stars. When the class turns the clock from 6 p.m. to 9 p.m., the sky visibly turns to night, stars pop out and a clay moon rises. **This turn is the wow moment.** It must be smooth and beautiful, never a hard cut.

**Clay characters** (green screen, no green clothing):
- the clay kid **Hana**, with 6 poses: wave, eat, run with a school bag, study, yawn and sleep;
- the clay cat **Tokei**, who sits on the clock tower, swings its tail with the pendulum and points at the numbers, with 3 poses;
- 8 small clay props, one for each scene: a toast-and-miso breakfast set, a randoseru, a pencil, a lunch tray, a ball, a snack (a dorayaki-style cake with no brand), a rubber duck and a pillow.

**How a round plays**
1. Tokei asks *"What time is it?"* in Listen mode, or the screen shows a picture card of Hana's next moment in Say mode.
2. The helper **turns the clock hands**:
   - drag the minute hand around, and the hour hand follows the way a real clock's does;
   - it snaps to o'clock, and also to :30 when the ⚙️ "half past" level is on;
   - big +1 h / −1 h clay buttons are there for small hands;
   - every hour passed gives a soft *tick*, and the cuckoo-style door pops on the hour.
3. When the clock matches, the class says *"It's seven o'clock. It's breakfast time!"* and the helper taps ✔. Then:
   - the photo cross-fades to the new scene,
   - Hana does the matching pose with her prop,
   - the line is spoken in full,
   - an AM/PM sun-and-moon dial at the top shows the part of the day.
4. A wrong time gives a kind bounce: Tokei shakes its head and the hands wobble. *"Hmm, it's six o'clock. Breakfast is at seven!"*
5. **The day story** goes morning → night across 6–8 stops. At the end, a **"Hana's Day" ribbon** (a clay timeline strip) plays the whole day back with `sayAll`, one line at a time, as each picture lights up.
6. **My Day mode** (🧑 button on the start sheet): pairs build their own day.
   - For each scene they choose the time they do it ("I get up at six thirty." is too advanced, so keep it to *"It's 6:30. It's breakfast time."*).
   - The app makes their ribbon and plays it as a little speech.
   - Add "How about you?" prompts for pair talk.

**Levels in ⚙️:** o'clock only (default), half past, and a mixed challenge.

**Music:** a bouncy, playful music-box and pizzicato loop. Its tempo follows the time of day: brighter in the morning, calm with soft celesta at night. The clock tick sits on the beat.

**Loader:** Tokei the cat chases the clock hand around a little clock face while the hand fills like a progress bar, and labels change:
- "Winding the clock… 🔑"
- "Making breakfast… 🍳"
- "Packing the randoseru… 🎒"
- "Almost ready! 🕰️"

**Japanese hints:** for example, 「とけいの はりを うごかそう」 and 「7じ だよ。あさごはんの じかん！」.

## 6. Voice

- Add `scripts/voice-oceanclock.ts`, modelled on `scripts/voice-claywork56.ts`. It writes `scripts/colab/voice-batches/oceanclock.tsv` with every line both pages can say, built by the same logic as each page's `allLines()` and using the repo's `vkey`. Use `voiceRow` from `src/arcade/lib/pronounce`.
- If the local Kokoro setup in `scripts/voice-onnx/` works on your machine:
  1. Run `checked.py` (Whisper-checked) and merge the pack into `public/voice/index.json`. Append the pack and add the pack-index offset to each line.
  2. Run `python3 scripts/voice-trims.py`.
- Otherwise, commit the TSV and say so clearly in your final message, so I can record it.
- Times must be spoken naturally: "It's seven o'clock.", "It's eight thirty." Make sure the key for "It's 8:30." exists in a form the Hub's `vkey` produces, or say the time in words.
- `window.__oc.missing()` and `window.__ct.missing()` must return `[]` once the voices are merged.

## 7. Wire into the Hub

Add, as for `claydiner` and `memalbum`:
- `OceanChain` and `ClockTower` in `shapeact.tsx`, each with `Plan`, `HowTo`, `Criteria`, `Dialogue` and `ClayFrame`;
- `SHAPE_ACTS` entries;
- `meta.ts` entries;
- `actfit.ts`:
  - `oceanchain` fits grades 6–7, `clocktower` grades 4–5;
  - regex picks: `/\beat\b.*\b(fish|jellyfish|plankton|krill)\b|save the animals|4Rs/i` → `oceanchain`, and `/what time is it|o'clock|o’clock/i` → `clocktower`;
- `help.tsx` lines;
- `OWN_MUSIC`;
- `GUIDES`, with 3 how-to pictures each saved as `public/clayart/howto/<id>-1..3.webp` (made the same way as the art);
- `EXTRA` teacher notes and useful English.

## 8. Tests and finish

- Extend `phase9.test.ts`, or add `src/arcade/games/phase10.test.ts`, to check:
  - registration and grade fit;
  - every image named in both pages exists;
  - the ocean fact table: every accepted pair is in it, no carnivore is paired with plankton, and the plastic bag is never an "eat" answer;
  - the clock maths: the hour hand follows the minute hand, and the snapping;
  - both pages define `vPreload`, `allLines` and `missing`.
- Run:
  - `npx vitest run src/arcade` (everything must pass; there were 1211 passing tests on 9 Dec 2026);
  - `npx tsc --noEmit -p .`, adding no new errors;
  - `npx vite build`.
- Run the review loop in section 0 and include the final screenshots.
- Add a section to `docs/HUB-RECORD.md`.
- Commit to `main` with clear messages and push. If `public/voice/index.json` conflicts, take the remote file and merge your pack again. Don't touch other activities.
- **Final message to me:**
  - what you built;
  - your own honest list of anything still below the quality bar;
  - which steps I must do myself (Flow images, voice recording, pressing Publish in Lovable).
