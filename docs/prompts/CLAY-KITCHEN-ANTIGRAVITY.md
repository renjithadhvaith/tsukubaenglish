# Prompt for Antigravity: build "Clay Kitchen: Order Up!"

Paste everything below the line into Antigravity, with the `tsukubaenglish` repo open.

---

You are working in my repo **renjithadhvaith/tsukubaenglish** (branch `main`). It is a Vite + React + TypeScript learning hub for Japanese elementary and junior-high English (New Horizon textbooks). Lovable publishes it from GitHub. Build a new Fun Zone game called **Clay Kitchen: Order Up!** (folder `clayk`, emoji 🍔).

**Copy the way the Sentence Machine Workshop was made.** Read these files first and follow their patterns exactly:
- `public/sentmachine/index.html`: a stand-alone canvas game (one file, no imports) that the Hub opens in an iframe. Study `blobPath`, `clayFinish`, `partSprite`, the 3-frame clay "boil", the Hub voice player (`vindex`, `vkey`, `hubSay`, with a fallback to `speechSynthesis`), the sound effects, the top-right controls and the test hooks.
- `src/arcade/games/funzone.tsx`: `SentMachineFZ` / `TxRushFZ` (how a framed game gets its data through `hashFor()` → `#s=<json>`), `FUN_GAMES`, `FUN_JA`, `FZ_INFO`, and the per-game props line inside `FunZone` (use `itemsForScope(gid, dsc)` so the 🧩 Mix units choice works).
- `src/arcade/lib/pillowData.ts` (`hashFor`), `src/arcade/games/fzinfo.ts` (`FUN_GAME_COUNT`), `src/arcade/games/gamemusic.tsx` (`OWN_MUSIC`), `src/arcade/lib/registry.ts` (search entry), and `src/arcade/games/sentmachine/sentmachine.test.ts`.

## The game
A clay diner. Clay customers waddle in one at a time and order out loud, with a speech bubble:
- "I'd like a hamburger and two orange juices, please."
- "Can I have three onigiri, please?"

The student builds the order. They pinch food out of clay jars on the counter (pointer down on a jar → a blob stretches out of it and follows the finger → drop on the tray). Each food is a hand-made clay shape drawn in code (hamburger, fries, pizza, onigiri, ramen, curry, ice cream, cake, juice, milk, tea, apple, banana, salad…), with fingerprints and the 3-frame boil.

When the tray is right, the student presses a big clay bell. 
- **Right:** the customer says "Thank you!" in the Hub voice, eats with a squish-and-wobble animation, a coin drops, and the next customer arrives.
- **Wrong:** a friendly frown and a hint ("Hmm… I said **two** juices."). Nobody fails; they fix the tray and ring again.

**Levels (6 customers each):**
1. One food ("A hamburger, please.")
2. Two foods
3. Numbers ("two", "three")
4. "How much is it?": the customer pays with clay ¥100/¥10 coins, and the student taps the right price card ("It's 500 yen.")
5. Listening only: the bubble stays hidden until 👂 is tapped twice

Show the score and stars at the end, and call the Hub's `done` the same way the Sentence Machine does.

## Data from the Hub
- Read `#s=` like the other framed games. Use the unit's food and drink words when they match the built-in clay food list. Fall back to the built-in list when fewer than 6 match.
- Add `ClayKitchenFZ({ items })` in funzone.tsx. Pass it `itemsForScope(gid, dsc)`, filter to words that are in the built-in food list, and build the hash with `hashFor`.

## Look: stop-motion claymation (Mary and Max mood, original characters)
- Muted, slightly sad-warm palette: browns, mustard, dusty teal, cream. Use soft shadows and keep it a bit lumpy and handmade.
- Customers are original clay people and animals (a tired salaryman, a grandma, a kid in a school hat, a tanuki, a robot). Use no existing characters, brands or logos.
- Everything wobbles on 3 hand-made frames (8 fps boil). The motion is snappy, like stop-motion with fewer frames.
- The background is ONE painted image, `public/clayk/art/diner.webp`, made in Google Flow (prompt below). Load it with a fallback so the game still works without it.
- The canvas is 1280×720 and scales to fit. Touch-first: hit areas at least 64px. Give the bell and jars generous hit boxes (the Sentence Machine lever was hard to pull with a mouse, so don't repeat that). Enter or Space rings the bell.
- Put the controls in the top-right (🔊, 👂, ⏸), away from the Hub's Full screen button.

## Google Flow image prompt (for me to run, save as diner.webp at 1280×720)
> Stop-motion claymation set, a small cozy Japanese roadside diner interior seen from behind the counter, plasticine textures with visible fingerprints, handmade miniature props, muted warm palette of browns, mustard and dusty teal, soft window light, gentle melancholy mood like an indie stop-motion film, empty space in the center for characters, empty counter in the foreground, no people, no text, no logos, 16:9

## Voice
- Every line the customer can say goes through `hubSay(text)` so pre-recorded Kokoro clips are used when they exist.
- Also add `scripts/colab/voice-batches/clayk.tsv` with one line per sentence (key ⇥ pack `clayk` ⇥ visible text ⇥ speech text), using the same `vkey()` rule as the Sentence Machine so that I can record them later in Colab.

## Wire it in
- Add entries to `FUN_GAMES`, `FUN_JA` (short Japanese line) and `FZ_INFO` in funzone.tsx.
- Raise `FUN_GAME_COUNT` by 1, add `'clayk'` to `OWN_MUSIC` (the game makes its own gentle music-box loop with WebAudio), and add a registry search entry with Japanese keywords (ねんど, レストラン, 注文).

## Tests and finish
- Add `src/arcade/games/clayk/clayk.test.ts` in the style of `sentmachine.test.ts`. Check that the game is registered, reads `#s=`, has its art slot, uses `hubSay`, and that the order checker accepts right trays and rejects wrong counts.
- Run `npx tsc --noEmit -p .` (there are 28 old errors in test files; add no new ones), `npx vitest run` (everything must pass) and `npx vite build`.
- Add a short entry to `docs/HUB-RECORD.md`.
- Commit to `main` with a clear message and push. Don't touch other games.
