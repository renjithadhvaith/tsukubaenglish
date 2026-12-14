# Clay Grammar Comics

Short Mary and Max–style claymation comics, one per grammar article in Renjith's Google Drive pronoun doc
("Pronouns, Markers, Abbreviations, Reduced Relative Clauses 2"). They use the same clay cast every time and open in the
Tsunagi's Day reader. Data: `src/arcade/data/clayComics.ts`. Pictures: `public/tsunagi/days/<id>/`.
Students find them through Home search ("clay comic", the title, or the grammar point).

| id | Title | Grammar | Article |
| --- | --- | --- | --- |
| `whose-park` | Whose Park Is It Anyway? | your / we / the (G5 "We have a nice park.") | "Whose Park Is It Anyway?" (Dec 2026) |
| `wish-could` | The Wish That Couldn't | I hope I can / I wish I could / I wish I had (G9, NH3) | "The Wish That Couldn't" (Dec 2026) |
| `empty-plate` | The Empty Plate | both / neither / not both / not ... either (G9 stretch) | "Why Both...And Fails in Negation" (Dec 2026) |
| `cup-of-sea` | A Cup of the Sea? | water / the sea / the sky, set phrases at sea / on land (G6 · Save the animals) | "Sea Turtles live in sea. Why \"Sea\" Resists the Bare Generic" (Dec 2026) |
| `one-plastic` | One Plastic? | plastic / a plastic bottle, glass / a glass, chicken / a chicken (G6 · Save the animals) | "Plastic Is A Big Problem" (Dec 2026) |
| `kanto-area` | The Kanto? | Kanto / the Kanto area, the Pacific Ocean, Mt. Tsukuba (G6 · My Best Memory) | "Let's go to the Kanto Area" (Dec 2026) |
| `which-left` | Which Left? | to your left / on your left / on the left (G5 · Let's go to the zoo.) — moving panels | "To Your Left, On the Left: Two Ways of Pointing" (Dec 2026) |
| `bring-take` | Bring or Take? | bring / take: toward me or you, or away; bring toward the listener (G8 · What is important in a homestay?) | "“Bring” vs. “Take”" and "Malayalam: Actor-Based Direction" in the Verbs doc (Dec 2026) |
| `five-year-old` | Five-Year-Old Shiba | compound modifiers: a five-year-old child / the child is five years old, a red car / the car is red, no hyphen after -ly (G9 · Help each other in a disaster?) — mixed look: clay cast in real photographed places | "Compound Modifiers vs. Adjectives" + "Compound Modifiers And Adjectival Compounds" in the Adjectives doc (Dec 2026) |
| `truth-time` | Who Ate the Cake? | simple past vs present perfect: I ate it yesterday / I have eaten it, had eaten by three; speaking time, event time and viewpoint (Reichenbach S, E, R) as a camera (G9 · How do you choose your clothes?) | "Tense (Truth at a Time)" + "Reference Times" in the Semantic Perspective doc (Dec 2026) |
| `some-of-them` | Some of Them | word ladders and what they hint (scalar implicature): some → most → all, good → better → the best; saying some usually means "not all" — a hint you can take back, not a promise (Grice 1975). Mixed look: clay cast in real photographed Tsukuba places (a bakery, Tsukuba Center plaza, a park with Mt. Tsukuba) (G8 · How can we make a good presentation?) | "Scalar implicature" in the Semantic Perspective / Logical Forms docs (Dec 2026) |
| `islands` | The Question You Can't Ask | syntactic islands for strong G9 classes: question words are little climbers that jump to the front (What is Kitsune eating?), stop early inside Do you know …? with nothing else jumping (Do you know where she lives?), and can never jump off an island: "and" (Dango and what? is fine, "What are you eating dango and?" is impossible, a mute line) or a question inside a question (John Ross 1967). Mixed look: clay cast and tiny yellow clay climbers at a real Tsukuba park pond with stepping stones and a tiny island; ends with Hoot telling it as rakugo (G9 · A Rakugo Performer from the UK) | Logical Forms / Semantic Perspective tabs of the English Folder index (Dec 2026) |
| `walking-tree` | The Walking Tree | present participles, from Renjith's article "Mastering Present Participles": -ing means doing, at the same time; three jobs (part of a tense / describes a noun: the girl dragging a bag / adds an action: She walked home, dragging her bag); only one verb tells the time; falling vs fallen; who is walking? ("Walking down the street, the tree fell!" is p7's mute line; p8 shows the tree walking). Mixed look: a real Tsukuba ginkgo avenue and bus shelter (G9 · Help each other in a disaster?) | Renjith's article (Dec 2026) |

## The cast (keep every comic the same)

| Who (`who`) | Look | Personality |
| --- | --- | --- |
| Tsunagi (`tsunagi`) | Small, chubby, bright blue A-shaped clay body with two rounded ear points, big shiny button eyes, a **small, short L-shaped nose**, small open smile, pink flower cheeks, cream medallion on her chest (pillar + three figures, ring of letters) | Curious; notices odd English ("Hmm... wait!") |
| Gama-chan (`gama`) | Chubby green toad, tiny red knitted scarf | Slow, wise, explains the rule |
| Professor Hoot (`hoot`) | Brown owl, round wire glasses, tiny book | Socratic: answers with a question |
| Kitsune (`kitsune`) | Cheeky orange fox girl | Quick, a bit selfish, learns |
| Usagi (`usagi`) | Shy white rabbit girl, pink bow | Polite textbook partner |
| Mayor Kame (`kame`) | Old grey tortoise, red/blue mayor sash, giant brass key | Town mayor, fair to all |
| Shiba (`shiba`) | Happy tan shiba inu | Loves the park; "Woof!" |

Style line for every prompt: *stop-motion claymation like the film Mary and Max: hand-made plasticine figures with
fingerprints, miniature handmade sets, warm lamplight, muted sepia, dusty grey and moss green. No text or letters in
the image. Leave empty space at the top for speech bubbles.*

## How a comic is made (Google Flow, renbol2025 account)

1. Write an 8-panel script from the article (short JHS-level English + Japanese line for each bubble).
2. In Flow, add these ingredients to every panel prompt:
   - the cast sheet ("Seven claymation characters…", Flow project "Dec 10 - 20:39");
   - Tsunagi's running pose `public/tsunagi/poses/015-running-dust.webp` (it has the short L nose and the mouth).
   Never put Tsunagi in AI art without her reference picture.
3. If a badge comes out plain, edit that panel with `public/tsunagi/badge.png` as an ingredient
   ("change only the cream badge… pillar with three little figures, ring of letters").
4. Export p1…p8 as 1376×768 WebP (q≈0.8) and p1-lite… as 960×536 into `public/tsunagi/days/<id>/`.
5. Add the episode to `CLAY_COMICS`:
   - `intro`: the grammar card shown before panel 1 (every comic has one): `point`, `en[]`, `ja[]`, and `jaSay[]`
     (kana reading for the Japanese voice when a line has English words in it);
   - bubbles over their speaker: x, y, w in % of the panel, `anchor: "b"` (y = bubble bottom), `tx` = where the tail
     sits along the bubble (% of its width) so it points at the speaker's head; every line has `ja` (shown with あ).
   - a wrong sentence a character says on purpose (Usagi's "I wish I can pass the test.") gets `mute: true`: it is
     shown but never recorded or read aloud, and its Japanese line must not quote it.
   - a card page can have a `table`: a ○× truth table (columns 🍎 and 🍊, then one column per sentence; one row per
     person). It is shown, not read aloud. `data/clayComics.test.ts` checks every cell against the rule in its `TRUTH`
     list, so a new column needs a rule there.
   - a word table instead (`rowHead: true`): the first cell of each row is a word, then ○/× and a short phrase
     ("A Cup of the Sea?": word | cup test | one big place | say it). The test checks it with the cup test rule
     (`WORDS` in `clayComics.test.ts`).
   - or a made-of word table ("One Plastic?": word | stuff: no a | one thing: a). Each row is one word as the stuff
     ("glass (ガラス)") and as one thing ("a glass (グラス・コップ)"); the test (`KIND`) checks that the stuff cell has
     no a and the one-thing cell starts with a / an.
   - or a last-word table ("The Kanto?": place | boss word at the end | say it | Japanese). ○ when the last word is a
     category word (area, ocean, river…); then say it is "the " + the place. The test (`BOSS`, `BOSS_WORDS`) checks it,
     so a new category word needs adding to `BOSS_WORDS`.
   - or a to / on table ("Which Left?": sentence | where to look | where it is | Japanese). "where to look" is ○ exactly
     when the sentence has to … left or turn left, "where it is" exactly when it has on … left (`POINT`, `TO_LEFT`,
     `ON_LEFT`).
   - or a bring / take table ("Bring or Take?": sentence | toward me / you | away to another place | Japanese). "toward me /
     you" is ○ exactly when the sentence has bring / brought, "away" exactly when it has take / took (`MOVE`, `BRING`,
     `TAKE`).
   - or a hyphen table ("Five-Year-Old Shiba": sentence | before the noun? | hyphens? | Japanese). "before the noun?" is ○
     exactly when the sentence has no is / are / was / were; "hyphens?" is ○ exactly when a word has a hyphen. A hyphen
     only comes before the noun, and no part of a hyphenated word ends in s or -ly (`COMPOUND` in `clayComics.test.ts`).
   - or a camera table ("Who Ate the Cake?": sentence | camera: then | camera: now | Japanese). "camera: now" is ○ exactly
     when the sentence has have / has (present perfect), "camera: then" exactly when it doesn't; a then row never has now /
     just / yet, a now row never has yesterday / ago / last / o'clock (`VIEW`, `PERFECT` in `clayComics.test.ts`).
   - or a time-words table ("Who Ate the Cake?" page 4: time words | group | example | Japanese). An A row's example
     is the simple past (no have / has), a B row's the present perfect, and every example uses one of its row's time
     words; "…" marks a slot, as in for … (`TIMEWORD` in `clayComics.test.ts`).
   - or a ladder table ("Some of Them": you say | a stronger word | people hear | example | Japanese). "people hear"
     is exactly "not " + the stronger word, and the example uses the word you say as a whole word (`LADDER` in
     `clayComics.test.ts`).
   - or a climber table ("The Question You Can't Ask": climber | statement | question | Do you know …?). The question
     starts with the climber; the last column is "Do you know " + climber + … with no do / does / did and no is / are
     right after the climber; the statement is a plain sentence without the climber (`INDIRECT` in `clayComics.test.ts`).
   - or an -ing table ("The Walking Tree": -ing word | job | example). The job is "part of a tense", "describes a
     noun" or "adds an action"; a tense example has am / is / are / was / were right before the word, an action example
     has a comma right before it, a noun example has neither (`PARTICIPLE` in `clayComics.test.ts`).
   - or a timeline slider (`timeline: TimeStop[]` on a card page, drawn by `components/tsunagiday/TimeSlider.tsx`,
     "Who Ate the Cake?" page 5): each stop is a time word drawn as a period against NOW (A ends before NOW, B ends at
     NOW, an open C crosses it, a closed C ends before it; `r` = the past moment of a past perfect), with its sentence,
     its verb form (`verb`, shown in colour with have / has / had; the time word gets a wavy underline), and the
     Japanese. The test checks the tense against the period. Its voices: English by text, Japanese under
     "<part> tl <n>" (voice-claycomics.ts).
   - a moving panel gets `motion: true` (see "Moving panels" below).
6. Voices: `bun scripts/voice-claycomics.ts` → `scripts/colab/voice-batches/claycomics.tsv` + `claycomics-ja.tsv`.
   Push, then in Colab (Learning_Hub_Voices, renbol2025) set step 6 LINES_URL to the raw GitHub address of
   `claycomics.tsv`, Run all (Drive: "No thanks" is fine). Japanese: `python3 scripts/voice-onnx/claycomics_ja.py <out>`
   (Kokoro jf_alpha). Merge both packs into `public/voice/index.json` and run `python3 scripts/voice-trims.py`.
   Add new kana readings for letters/numbers to `READ` in `scripts/voice-claycomics.ts`.

## Moving panels (Dec 13 2026, "Which Left?")

A panel with `motion: true` also has a short muted loop, `public/tsunagi/days/<id>/pN.mp4`. The reader
(`components/tsunagiday/TsunagiDay.tsx`) plays it over the still, with the still as its poster, so the bubbles and the
layout stay the same. It shows the still instead under "reduce motion", with Data Saver on, or if the clip fails to load,
and only the panel on screen loads its clip. One size for light mode too (the clip is already small).
- Make it in Google Flow: Video → Frames, model Veo 3.1 Lite (Veo 3.1 Fast and Quality left Flow on Dec 5 2026), the
  panel's finished still as the start frame AND the end frame (a loop with no jump), 16:9, 4 s. The motion must teach the
  panel's point (an arrow of dots from Tsunagi's body for "to your left", a glow that stays on the photo's left), the
  camera stays still and nobody moves to a new place. No text. Prompts: `docs/prompts/WHICH-LEFT-FLOW.md`, part B.
- Or make it in Kling (free account, Dec 13 2026): Video Generation → Keyframes, Kling 2.5 Turbo (25 credits for 5 s at
  1080p; Kling 4.0 costs 50 and the free day has 66), the finished still as First frame AND Last frame. Free clips carry
  two watermarks ("AI" top-left, "KlingAI" bottom-right): cover both corners with the same corners of the still (a PNG
  patch with soft edges, overlaid in the encode), which works because Kling keeps the framing of the still.
- Encode: H.264 MP4, 960×536, 24 fps, no audio, `-crf 28 -movflags +faststart` (the command is in part B); usually
  150–450 KB. `clayComics.test.ts` fails if a moving panel's clip is missing or over 600 KB. A clip that won't come out
  right: take `motion: true` off that panel and it stays a still.

## Mixed look: clay cast, real places (Dec 13 2026, "Five-Year-Old Shiba")

The cast stays the same clay puppets, but every background and object is a real photograph (toy photography). The
prompts start with one fixed style block (`docs/prompts/FIVE-YEAR-OLD-FLOW.md`) that says ONLY the characters are clay.
Best: use a real photo of your own (no people, no readable signs) as the place ingredient for the first panel of each
place. Expect 2–3 tries per panel; the two usual problems are characters turning into realistic animals and the scenery
turning into clay, and the fixes are in that file. A comic can be all-clay or mixed; the reader and data don't change.

## Ideas for the next comics (same cast)

- "It Is (a) Sushi" — countable vs uncountable after "It is…" (Chef character, partitive shop)
- "It Is from Myself" — reflexive pronouns (a lonely "Myself" looking for his "I")
- "These or They?" — Kitsune's shop: pointing (these) vs already mentioned (they)
