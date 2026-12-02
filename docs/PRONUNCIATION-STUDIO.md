# 🗣️ Pronunciation Studio + 👻 Katakana Trap games (Dec 2026)

**Where:** every grade/unit → Speak tab → 🗣️ Pronunciation Studio (`#/<grade>/<unit>/pron`). Sounds tab → 👻 Ghost Vowel Busters, 🛂 Katakana Customs, 🍣 Sushi Sound Train.

## Teacher
1. Sign in as teacher, open the unit, 🗣️ Pronunciation Studio → ➕ New sentences.
2. Paste 4–5 textbook sentences (or ⚡ use the unit's key sentences). Up to 12.
3. Check the beats. 🤔 = word not in the dictionary (spelling-rule guess). Tap any word to fix it: dots split, CAPITALS = strong beat (`BEAU.ti.ful`, `to.MA.to`).
4. 💾 Save. Saved in `quiz_questions` (kind `hide`, unit `__pron`) — no database change needed. Also copied to GitHub with the quiz questions.
5. 🔗 Share (top bar) sends the page to students like any game.

Without a saved set, students still get the unit's key sentences.

## Rooms
| Room | What it trains | Why |
|---|---|---|
| 📖 Study | slashes / dots / bubbles, 💪 stress, 🥁 rhythm dots (content words big, function words small), 👻 katakana beats (デスク 3 → desk 1) | Japanese learners store English words with katakana vowels in them (Nogita & Fan); showing the beats in the spelling fixes the stored form |
| 🔢 Beat Count | count beats in every word of every sentence, total score, red ones again | Explicit syllable instruction improved Japanese students' syllable counting and intelligibility (He & Takaki, LET 62) |
| 💪 Stress Spotter | tap the strong beat of each long word | Stress training mostly helps the trained words (Hosaka & Saito 2026) → unit words |
| 🎤 Echo & Record | listen → whisper → shadow → record → me-then-model → self-check (😀🙂😐 + 4 checks). Audio never leaves the tablet | Self-assessment first, then peer assessment, calibrates learners' own judgement (Tsunemoto & Trofimovich) |
| 👂 Peer Listen | listeners tap words by mistake type (🕳️ missed, 🔚 -s/-ed, 👻 extra vowel, 💪 stress, 🔁 sound swap, ❓ other); taps add up per listener; understandability votes; 🎯 Fix first; ⭐⭐ two stars + 🌠 a wish; 📄 Word / 🖨️ PDF report with all speakers | Focus on being understood first, specific categories make peer feedback usable |

## Games
- 👻 **Ghost Vowel Busters** — tap the katakana ghost letters (`des[u]k[u]`, `count[o]ry`, `bed[do]`); wrong taps cost the perfect.
- 🛂 **Katakana Customs** — Passport A/B: one English, one katakana (tablet Japanese voice; romaji if none). Shows beats + stress: EU·rope 2 vs ヨーロッパ 5.
- 🍣 **Sushi Sound Train** — katakana merges: シー sea/she, ス think/sink, ブ vest/best, ラ行 light/right, フ food/hood. Grab the plate you heard.

Files: `src/arcade/lib/syllables.ts`, `lib/pronsets.ts`, `games/pronstudio.tsx|.css|.test.tsx`, `games/katakanatraps.tsx`.
