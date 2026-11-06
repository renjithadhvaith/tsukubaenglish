# Critter sounds (tap-to-hear town characters)

Tap a character → American voice says the word → short pause → a real-sounding sound (woof woof, meow, ribbit, beep beep, ding dong…).

- 186 clips in `public/sfx/critters/` (~1.7 MB). About 1,200 vocabulary words have their own sound; any other word (is, the, so, very…) gets a random cute pop.
- `src/arcade/lib/critters.ts` = word → clip table + player. Add words by editing the `GROUPS` table (add the word to an existing clip's list; never repeat a clip key).
- `src/arcade/games/townskin.tsx` `sayTwo()` = word, 380 ms gap, clip. If a clip can't load, the old spoken "Woof woof!" is used.
- `src/arcade/lib/sfx.ts`: Lily Leap's ribbit and Pin-the-Tail's meow use the new clips too (old synth kept as fallback).

## Word → sound ideas (v2)
- Counting: `num1`…`num10` play that many dings (three = 3 dings); `numup` = fast run for 11+ and "hundred"; `ladder` = all ordinals (first … thirty-first); `num0` = zero.
- Seasons: morning = rooster, evening = cricket, summer = cicada, fall = leaves, winter = wind, spring = bird.
- Colours = `paint`, shapes = `shape`, north/south/east/west = `compass`, left/right/turn = `blinker`, up = `rise`, down = `fall`.
- Family words = `aww`, talk/speak/say = `chatter` (babble), think/idea/remember = `idea`, no/not/never = `buzzer`.
- Words about violence (kill, fight, jail, hunting…) are deliberately left without a sound.
- `*_b.mp3` (cow, pig, horse, elephant, lion, rooster) are second takes to compare with the originals. They are not used by any word yet. To switch, save the B file over the original name (e.g. `cow_b.mp3` → `cow.mp3`).

## Make / change clips
`python3 scripts/make-critter-sounds.py --keep-existing` (makes only missing clips + rewrites index.json), or `python3 scripts/make-critter-sounds.py cow lion` to remake just those.
Each sound is a function registered with `@snd(key, label, category)`. Combine arrays of different length with `mix([(t0, sig), ...])`, never with `+`.

## Use REAL recordings
Save a mono mp3 (under ~3 s) over `public/sfx/critters/<key>.mp3` — same name, nothing else to change.
Re-run the generator without touching yours: `python3 scripts/make-critter-sounds.py --keep-existing`
Check each recording's licence (CC0 / public domain is safest for a school app).
