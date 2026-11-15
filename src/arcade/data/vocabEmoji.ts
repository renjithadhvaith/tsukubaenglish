/* 🧸 Tsukuba Vocabulary Emoji Collection: the ONE place that links a vocabulary word to its own clay picture.
   Pictures are mini 3D clay characters and objects drawn for this app (public/vocab/<file>.svg, transparent,
   one shared light from the upper left, soft contact shadow). See public/vocab/README.md.

   How it is used: <VocabularyEmoji word="baker" p="🥐" /> (components/vocabemoji.tsx), and the shared <Pic p w />
   in components/ui.tsx, which calls it. Every game, question, card and Word of the Day that shows a word's
   picture goes through those, so a new word only needs ONE new line here plus its file. No component changes.

   Rules (keep them):
   - key = the word as it is written in data/units.ts, lower-case (see vocabKey). Keys and file names never change.
   - `emoji` = the emoji this word already shows in units.ts (first one) and any other emoji questions use for it.
     The clay picture replaces ONLY those, so a teacher's own different picture for a question is kept.
   - `ja` = the JHS meanings (the picture text of g7–g9 rows in units.ts) that this picture also fits. Then the picture
     is shown ABOVE the Japanese text. List each meaning on purpose: make|作る gets the robot, make|する、行う does not.
     A colour or any other text keeps its picture.
   - If the file is missing or the word is not here, the current emoji is shown (safe fallback). */

export type VocabKind = 'job' | 'action' | 'feeling' | 'object' | 'concept' | 'quality' | 'social' | 'position' | 'body' | 'place' | 'school';
export type VocabArt = { file: string; kind: VocabKind; emoji: string[]; ja?: string[]; alt: string };

export const VOCAB_BASE = '/vocab/';

export const VOCAB_ART: Record<string, VocabArt> = {
  /* 👩‍🍳 professions: the person doing the job */
  'baker': { file: 'job-baker', kind: 'job', emoji: ['🥐'], alt: 'a baker holding a tray of bread' },
  'vet': { file: 'job-vet', kind: 'job', emoji: ['🐾'], alt: 'a vet holding a puppy' },
  'zookeeper': { file: 'job-zookeeper', kind: 'job', emoji: ['🐒'], alt: 'a zookeeper with a bucket and a giraffe' },
  'flight attendant': { file: 'job-flight-attendant', kind: 'job', emoji: ['🛫'], alt: 'a flight attendant with a drinks cart' },
  'comedian': { file: 'job-comedian', kind: 'job', emoji: ['🤡'], alt: 'a comedian laughing at a microphone' },
  'scientist': { file: 'job-scientist', kind: 'job', emoji: ['🧪'], alt: 'a scientist holding a bubbling flask' },
  'programmer': { file: 'job-programmer', kind: 'job', emoji: ['💻'], alt: 'a programmer at a laptop' },
  /* 🏃 actions: a character doing it */
  'catch': { file: 'act-catch', kind: 'action', emoji: ['🧤'], alt: 'a child catching a ball' },
  'help': { file: 'act-help', kind: 'action', emoji: ['🤝'], ja: ['援助、助け', '（人）が…するのを手伝う'], alt: 'a child helping a friend stand up' },
  'practice': { file: 'act-practice', kind: 'action', emoji: ['🏋️'], ja: ['（ …を）練習する', '練習'], alt: 'a child practicing the recorder again and again' },
  'visit': { file: 'act-visit', kind: 'action', emoji: ['🧳'], ja: ['（人・場所）を訪ねる'], alt: 'a child with a gift at a friend’s door' },
  'join': { file: 'act-join', kind: 'action', emoji: ['➕'], ja: ['加わる、参加する'], alt: 'a child running to join a group of friends' },
  'want': { file: 'act-want', kind: 'action', emoji: ['💭'], alt: 'a child wishing for a cake' },
  'make': { file: 'act-make', kind: 'action', emoji: ['🔨'], ja: ['作る、得る'], alt: 'a child making a cardboard robot' },
  /* 😊 feelings: face and body */
  /* 😊 the FEELINGS SET (Batch 6, 2026-11-15): ONE child (the "fine" child) in every feeling, same clothes, size and frame.
     hungry / thirsty (and busy, nervous, bored, excited: Batch 6c) moved to the set's -v2 files; the old files stay on disk unchanged. */
  'happy': { file: 'feel-happy', kind: 'feeling', emoji: ['😊'], alt: 'the child laughing with sparkles' },
  'sad': { file: 'feel-sad', kind: 'feeling', emoji: ['😢'], alt: 'the child with a tear and a small rain cloud' },
  'angry': { file: 'feel-angry', kind: 'feeling', emoji: ['😠'], alt: 'the child frowning with clenched fists' },
  'sleepy': { file: 'feel-sleepy', kind: 'feeling', emoji: ['😴'], alt: 'the child yawning with sleepy eyes' },
  'hungry': { file: 'feel-hungry-v2', kind: 'feeling', emoji: ['🍽️'], alt: 'the child holding their tummy, dreaming of a rice ball' },
  'thirsty': { file: 'feel-thirsty-v2', kind: 'feeling', emoji: ['🥤'], alt: 'the child reaching for a glass of water' },
  'tired': { file: 'feel-tired', kind: 'feeling', emoji: ['😩'], alt: 'the exhausted child with heavy eyes' },
  'sick': { file: 'feel-sick', kind: 'feeling', emoji: ['🤒'], alt: 'the child with an ice bag and a thermometer' },
  'great': { file: 'feel-great', kind: 'feeling', emoji: ['😁'], alt: 'the child cheering with both arms up' },
  'hot': { file: 'feel-hot', kind: 'feeling', emoji: ['🥵'], alt: 'the child sweating and fanning in the sun' },
  'cold': { file: 'feel-cold', kind: 'feeling', emoji: ['🥶'], alt: 'the child shivering in a scarf' },
  'scared': { file: 'feel-scared', kind: 'feeling', emoji: ['😱'], alt: 'the frightened child with hands up' },
  'surprised': { file: 'feel-surprised', kind: 'feeling', emoji: ['😲'], alt: 'the surprised child with wide eyes and an open mouth' },
  'good': { file: 'feel-good', kind: 'feeling', emoji: ['👍'], alt: 'the child smiling with two thumbs up' },
  'busy': { file: 'feel-busy-v2', kind: 'feeling', emoji: ['💼'], ja: ['忙しい'], alt: 'a busy child juggling books, a phone and a clock' },
  'fine': { file: 'feel-fine', kind: 'feeling', emoji: ['👍', '🙂'], ja: ['けっこうな'], alt: 'a calm, smiling child with a thumbs-up' },
  'nervous': { file: 'feel-nervous-v2', kind: 'feeling', emoji: ['😰'], ja: ['緊張して'], alt: 'a nervous child holding a paper, knees shaking' },
  /* 🍡 objects: the real thing, small */
  'cream puff': { file: 'obj-cream-puff', kind: 'object', emoji: ['🧁'], alt: 'a cream puff filled with cream' },
  'grilled eel': { file: 'obj-grilled-eel', kind: 'object', emoji: ['🍢'], alt: 'grilled eel on rice in a box' },
  'beef bowl': { file: 'obj-beef-bowl', kind: 'object', emoji: ['🥘'], alt: 'a beef bowl (gyudon)' },
  'soba': { file: 'obj-soba', kind: 'object', emoji: ['🥢'], alt: 'soba noodles on a bamboo tray' },
  'uniform': { file: 'obj-uniform', kind: 'object', emoji: ['🥼'], alt: 'a school uniform on a hanger' },
  /* 🧮 2026-11-10: school things and foods whose emoji showed something else (🧮 abacus, 👝 clutch bag, 📎 paper clip …) */
  'calculator': { file: 'obj-calculator', kind: 'object', emoji: ['🔢➗', '🧮'], alt: 'a pocket calculator with number keys' },
  'pencil case': { file: 'obj-pencil-case', kind: 'object', emoji: ['👝'], alt: 'a zip pencil case with pencils in it' },
  'stapler': { file: 'obj-stapler', kind: 'object', emoji: ['📎📄'], alt: 'a red stapler on a sheet of paper' },
  'eraser': { file: 'obj-eraser', kind: 'object', emoji: ['🧽✏️'], alt: 'a white eraser in a blue paper sleeve' },
  'glue': { file: 'obj-glue', kind: 'object', emoji: ['🧴📄'], alt: 'a glue stick with its cap off' },
  'marker': { file: 'obj-marker', kind: 'object', emoji: ['🖊️🌈'], alt: 'a pink marker drawing a line' },
  'pencil sharpener': { file: 'obj-pencil-sharpener', kind: 'object', emoji: ['✏️🌀'], alt: 'a pencil in a small sharpener' },
  'mug': { file: 'obj-mug', kind: 'object', emoji: ['☕'], alt: 'a tall mug with a handle and a heart' },
  'glass': { file: 'obj-glass', kind: 'object', emoji: ['🥛'], alt: 'a clear glass of water' },
  'tablet': { file: 'obj-tablet', kind: 'object', emoji: ['📲'], alt: 'a tablet showing app icons' },
  'present': { file: 'obj-present', kind: 'object', emoji: ['🎁'], alt: 'a child holding out a wrapped present' },
  'bat': { file: 'obj-bat', kind: 'object', emoji: ['🏏'], alt: 'a baseball bat and a baseball' },
  'racket': { file: 'obj-racket', kind: 'object', emoji: ['🏸'], alt: 'a tennis racket and a tennis ball' },
  'harmonica': { file: 'obj-harmonica', kind: 'object', emoji: ['🎼'], alt: 'a harmonica with music notes' },
  'dragonfly': { file: 'obj-dragonfly', kind: 'object', emoji: ['🪰🌿'], alt: 'a dragonfly with four long wings' },
  'potato chips': { file: 'obj-potato-chips', kind: 'object', emoji: ['🥔'], alt: 'a bag of potato chips' },
  'sausage': { file: 'obj-sausage', kind: 'object', emoji: ['🌭'], alt: 'two sausages on a plate with a fork' },
  'lettuce': { file: 'obj-lettuce', kind: 'object', emoji: ['🥗'], alt: 'a head of lettuce' },
  /* 📅 abstract words: a small scene that explains them (always … never share one calendar) */
  'always': { file: 'idea-always', kind: 'concept', emoji: ['🌕'], ja: ['いつも、常に'], alt: 'a week calendar with all 7 days ticked' },
  'usually': { file: 'idea-usually', kind: 'concept', emoji: ['🌖'], alt: 'a week calendar with 5 days ticked' },
  'sometimes': { file: 'idea-sometimes', kind: 'concept', emoji: ['🌗'], ja: ['ときどき'], alt: 'a week calendar with 2 days ticked' },
  'never': { file: 'idea-never', kind: 'concept', emoji: ['🌑'], ja: ['今までに一度も…しない'], alt: 'an empty week calendar' },
  'future': { file: 'idea-future', kind: 'concept', emoji: ['🔮'], ja: ['未来、将来'], alt: 'a child looking through a telescope at a sunrise' },
  'popular': { file: 'idea-popular-v2', kind: 'concept', emoji: ['👥'], ja: ['人気のある'], alt: 'the child laughing between two friends, with hearts' },
  /* ── Batch 2 (2026-11) ── */
  /* 👩‍🎤 professions */
  'singer': { file: 'job-singer', kind: 'job', emoji: ['🎤'], alt: 'a singer on a stage with music notes' },
  'writer': { file: 'job-writer', kind: 'job', emoji: ['✍️'], alt: 'a writer writing a book at a desk' },
  'researcher': { file: 'job-researcher', kind: 'job', emoji: ['🔬'], alt: 'a researcher looking at a leaf with a magnifying glass' },
  'artist': { file: 'job-artist', kind: 'job', emoji: ['🎨'], alt: 'an artist painting at an easel' },
  'baseball player': { file: 'job-baseball-player', kind: 'job', emoji: ['⚾'], alt: 'a baseball player swinging a bat' },
  /* 🏃 actions */
  'come': { file: 'act-come', kind: 'action', emoji: ['👈'], ja: ['来る'], alt: 'a child calling a friend to come over' },
  'go': { file: 'act-go', kind: 'action', emoji: ['➡️', '🚶'], ja: ['行く'], alt: 'a child walking to school' },
  'get': { file: 'act-get', kind: 'action', emoji: ['🏆'], ja: ['得る、受け取る'], alt: 'a child getting a letter from a postbox' },
  'have': { file: 'act-have', kind: 'action', emoji: ['🤲'], alt: 'a child proudly holding a ball' },
  'buy': { file: 'act-buy', kind: 'action', emoji: ['🛒'], ja: ['買う'], alt: 'a child paying at a shop counter' },
  'save': { file: 'act-save', kind: 'action', emoji: ['🆘'], alt: 'a child saving a kitten with a life ring' },
  'work': { file: 'act-work', kind: 'action', emoji: ['💼'], ja: ['働く、作業をする', '仕事、職'], alt: 'a worker in a hard hat carrying a box' },
  'live': { file: 'act-live', kind: 'action', emoji: ['🏠'], ja: ['住む、住んでいる'], alt: 'a child waving from the window of their home' },
  /* 😊 feelings (JHS lists only: shown above the Japanese meaning) */
  'bored': { file: 'feel-bored-v2', kind: 'feeling', emoji: [], ja: ['退屈した'], alt: 'a bored child slumped on a desk' },
  'excited': { file: 'feel-excited-v2', kind: 'feeling', emoji: [], ja: ['わくわくした'], alt: 'an excited child jumping with joy' },
  /* 💭 abstract nouns */
  'memory': { file: 'idea-memory', kind: 'concept', emoji: ['📸'], ja: ['思い出'], alt: 'a child hugging a photo album' },
  'wish': { file: 'idea-wish', kind: 'concept', emoji: [], ja: ['願い、願い事'], alt: 'a child wishing on a shooting star' },
  'volunteer day': { file: 'idea-volunteer-day', kind: 'concept', emoji: ['🧹'], alt: 'two children picking up litter' },
  /* ✨ adjectives: the quality shown by a character */
  'kind': { file: 'adj-kind', kind: 'quality', emoji: ['🤗'], ja: ['親切な、やさしい'], alt: 'a child sharing an umbrella with a friend' },
  'shy': { file: 'adj-shy', kind: 'quality', emoji: ['🙈'], alt: 'a shy child peeking from behind a curtain' },
  'smart': { file: 'adj-smart', kind: 'quality', emoji: ['🧠'], alt: 'a child in glasses with a 100 test' },
  'brave': { file: 'adj-brave', kind: 'quality', emoji: ['🦁'], ja: ['勇かんな、勇ましい'], alt: 'a child in a hero cape' },
  'famous': { file: 'adj-famous-v2', kind: 'quality', emoji: ['🏆'], alt: 'the child under a gold star with camera flashes' },
  'interesting': { file: 'adj-interesting-v2', kind: 'quality', emoji: ['🧐'], ja: ['おもしろい、興味深い'], alt: 'the child looking through a magnifying glass at a ladybird' },
  'international': { file: 'adj-international-v2', kind: 'quality', emoji: ['🌐'], ja: ['国際的な'], alt: 'the child holding a globe under a line of flags' },
  /* 🤝 social: talk tools and relationships */
  "you're welcome": { file: 'talk-youre-welcome', kind: 'social', emoji: ['🤗'], ja: ['どういたしまして。'], alt: 'a child answering thank you with a smile' },
  'excuse me': { file: 'talk-excuse-me', kind: 'social', emoji: ['🙋‍♂️'], ja: ['すみません。失礼ですが。'], alt: 'a child politely asking an adult' },
  'me, too': { file: 'talk-me-too', kind: 'social', emoji: ['🙌'], alt: 'two children with the same ice cream' },
  'goodbye': { file: 'talk-goodbye', kind: 'social', emoji: ['🚶'], alt: 'a child waving goodbye at sunset' },
  'friends': { file: 'talk-friends', kind: 'social', emoji: ['👫'], alt: 'two friends with arms around each other' },
  /* ── Batch 3 (2026-11) ── */
  /* 📦 positions: one set, the same cat and the same box */
  'in': { file: 'pos-in', kind: 'position', emoji: ['📥'], alt: 'a cat in a box' },
  'on': { file: 'pos-on', kind: 'position', emoji: ['🔝'], alt: 'a cat on a box' },
  'under': { file: 'pos-under', kind: 'position', emoji: ['⤵️'], alt: 'a cat under a box' },
  'by': { file: 'pos-by', kind: 'position', emoji: ['↔️'], alt: 'a cat by a box' },
  /* 🧍 body: one set, the same child, the part glows */
  'head': { file: 'body-head', kind: 'body', emoji: ['👤'], alt: 'a child with the head glowing' },
  'neck': { file: 'body-neck', kind: 'body', emoji: ['🦒'], alt: 'a child with the neck glowing' },
  'shoulder': { file: 'body-shoulder', kind: 'body', emoji: ['🤷'], alt: 'a child with the shoulders glowing' },
  'knee': { file: 'body-knee', kind: 'body', emoji: ['🧎'], alt: 'a child with the knees glowing' },
  'toe': { file: 'body-toe', kind: 'body', emoji: ['🦶'], alt: 'a child with the toes glowing' },
  /* 🏃 actions (only the listed meanings: the job "cook" keeps 👨‍🍳; look|…に見える and turn|順番 stay text) */
  'cook': { file: 'act-cook', kind: 'action', emoji: ['🍳'], alt: 'a child stirring a pot' },
  'look': { file: 'act-look', kind: 'action', emoji: ['👁️'], ja: ['見る、目を向ける'], alt: 'a child shading their eyes to look at a bird' },
  'turn': { file: 'act-turn', kind: 'action', emoji: ['🔄'], alt: 'a child turning at a street corner' },
  'jump': { file: 'act-jump', kind: 'action', emoji: ['🦘'], alt: 'a child jumping over a puddle' },
  /* ✨ feelings and qualities (old|…歳の stays text) */
  'exciting': { file: 'adj-exciting-v2', kind: 'quality', emoji: ['🎉'], ja: ['興奮させるような'], alt: 'the child cheering with a party popper and confetti' },
  'fun': { file: 'idea-fun-v2', kind: 'concept', emoji: ['😄'], alt: 'the child laughing in front of a slide' },
  'old': { file: 'adj-old', kind: 'quality', emoji: ['🏚️'], alt: 'an old patched teddy bear' },
  /* 🌍 the continents (Nov 2026): real continent maps, not just an animal. Each is the continent's shape on a
     little globe, with a clay friend beside it — the kangaroo stays, standing next to Australia where he belongs.
     The emoji lists carry the OLD wordEmoji pictures too, so teacher quizzes saved earlier still swap in. */
  'africa': { file: 'place-africa', kind: 'place', emoji: ['🌍'], alt: 'the shape of Africa on a globe, with a giraffe' },
  'asia': { file: 'place-asia', kind: 'place', emoji: ['🌏'], alt: 'the shape of Asia on a globe, with a panda' },
  'europe': { file: 'place-europe', kind: 'place', emoji: ['🏰'], alt: 'the shape of Europe on a globe, with a little castle' },
  'oceania': { file: 'place-oceania', kind: 'place', emoji: ['🦘', '🌏'], alt: 'Australia and New Zealand on a globe, with a kangaroo' },
  'north america': { file: 'place-north-america', kind: 'place', emoji: ['🇺🇸🗽', '🗽', '🌎'], alt: 'the shape of North America on a globe, with a brown bear' },
  'south america': { file: 'place-south-america', kind: 'place', emoji: ['🦙', '🌎'], alt: 'the shape of South America on a globe, with a llama' },
  /* (place-antarctica.svg is drawn and shipped too, but antarctica is not a unit word yet, and this registry
     lists unit words only — the data tests check that. Add the line back when a unit teaches it.) */
  /* 🏫 places and play */
  'bookstore': { file: 'place-bookstore', kind: 'place', emoji: ['📖'], alt: 'a bookstore with books in the window' },
  'playground': { file: 'place-playground', kind: 'place', emoji: ['🏃'], alt: 'a school playground with a track and a goal' },
  'swinging': { file: 'play-swinging', kind: 'action', emoji: ['🎠'], alt: 'a child on a swing' },
  'jump rope': { file: 'play-jump-rope', kind: 'action', emoji: ['🪢'], alt: 'a child jumping rope' },
  /* 🎌 Japanese school life */
  'entrance ceremony': { file: 'school-entrance-ceremony', kind: 'school', emoji: ['🌸'], alt: 'a first-grader with a randoseru at the school gate' },
  'evacuation drill': { file: 'school-evacuation-drill', kind: 'school', emoji: ['🚨'], alt: 'a child in a safety hood under a desk' },
  'school festival': { file: 'school-festival', kind: 'school', emoji: ['🎪'], alt: 'a class stall with paper chains and balloons' },
  "school nurse's office": { file: 'place-school-nurses-office', kind: 'place', emoji: ['🩹'], alt: 'the school nurse’s room with a bed and a first-aid box' },
  'moral education': { file: 'school-moral-education', kind: 'school', emoji: ['🤝'], alt: 'a child reading and thinking about what is right' },
  'period for integrated studies': { file: 'school-integrated-studies', kind: 'school', emoji: ['🧩'], alt: 'a child interviewing a local elder' },
  /* ♻️ saving nature: one set with the same leaf badge */
  'reduce': { file: 'eco-reduce', kind: 'action', emoji: ['⬇️'], ja: ['（サイズ・数量・程度など）を減らす'], alt: 'a big trash bag becoming a small one' },
  'reuse': { file: 'eco-reuse', kind: 'action', emoji: ['🔁'], alt: 'a child refilling a water bottle' },
  'refuse': { file: 'eco-refuse', kind: 'action', emoji: ['🚫'], alt: 'a child saying no thank you to a plastic bag' },
  /* 💬 talk tools */
  'sorry? / pardon': { file: 'talk-pardon', kind: 'social', emoji: ['👂'], alt: 'a child cupping an ear to hear again' },
  /* ── Batch 4 (2026-11-13): pictures that were unclear or wrong ── */
  /* 🏃 verbs: 🥢🍚 / 👀 / 😄 / 🎲 (dice for “play”!) / 👀📺 were guesses; the watch ⌚ (wristwatch) keeps its emoji */
  'eat': { file: 'act-eat', kind: 'action', emoji: ['🥢🍚'], alt: 'a child eating rice with chopsticks' },
  'see': { file: 'act-see', kind: 'action', emoji: ['👀'], alt: 'a child pointing at a rainbow, eyes wide open' },
  'enjoy': { file: 'act-enjoy', kind: 'action', emoji: ['😄'], alt: 'a child laughing with confetti and music' },
  'play': { file: 'act-play', kind: 'action', emoji: ['🎲'], alt: 'a child kicking a soccer ball' },
  'watch': { file: 'act-watch', kind: 'action', emoji: ['👀📺'], alt: 'a child watching TV with a snack' },
  /* 🏙️ town: 🚓 / 🚒 showed the CAR, not the building; 🛕 is a Hindu temple */
  'police station': { file: 'place-police-station', kind: 'place', emoji: ['🚓'], alt: 'a police station with a badge sign' },
  'police box': { file: 'place-police-box', kind: 'place', emoji: ['🚓'], alt: 'a small Japanese koban with a police officer' },
  'fire station': { file: 'place-fire-station', kind: 'place', emoji: ['🚒'], alt: 'a fire station with a fire truck in the garage' },
  'temple': { file: 'place-temple', kind: 'place', emoji: ['🛕'], alt: 'a Japanese temple hall with a curved roof' },
  /* 🍱 foods and things left “for later” in QUIZ-PICTURE-AUDIT.md */
  'fried noodles': { file: 'obj-fried-noodles', kind: 'object', emoji: ['🥡'], alt: 'a plate of yakisoba with chopsticks' },
  'salmon': { file: 'obj-salmon', kind: 'object', emoji: ['🍣'], alt: 'a salmon and a slice of salmon' },
  'grilled fish': { file: 'obj-grilled-fish', kind: 'object', emoji: ['🐟'], alt: 'a grilled fish on a long Japanese plate' },
  'desk': { file: 'obj-desk', kind: 'object', emoji: ['📝🪑'], alt: 'a school desk with a notebook and a pencil' },
  /* 🧭 directions: the picture text is the letter (N, S, E, W). Before, “N” borrowed the alphabet's nose, “S” the sun … */
  'north': { file: 'pos-north', kind: 'position', emoji: [], ja: ['N'], alt: 'a compass, the needle points to N' },
  'south': { file: 'pos-south', kind: 'position', emoji: [], ja: ['S'], alt: 'a compass, the needle points to S' },
  'east': { file: 'pos-east', kind: 'position', emoji: [], ja: ['E'], alt: 'a compass, the needle points to E' },
  'west': { file: 'pos-west', kind: 'position', emoji: [], ja: ['W'], alt: 'a compass, the needle points to W' },
  /* ── Batch 5 (2026-11-14, Renjith's list): the daily routine (one set, with the same little clock), town places,
     sumo, New Year's Eve, size words, the four seasons (one tree through the year), Japan places (one map, a pin and
     what the place is famous for), world landmarks and free-time activities ── */
  'get up': { file: 'act-get-up', kind: 'action', emoji: ['⏰'], alt: 'a child stretching in bed as the alarm clock rings' },
  'wash my face': { file: 'act-wash-my-face', kind: 'action', emoji: ['🧼'], alt: 'a child washing their face at the sink' },
  'brush my teeth': { file: 'act-brush-my-teeth', kind: 'action', emoji: ['🪥'], alt: 'a child brushing their teeth' },
  'eat breakfast': { file: 'act-eat-breakfast', kind: 'action', emoji: ['🍳'], alt: 'a child eating toast and an egg in the morning' },
  'go to school': { file: 'act-go-to-school', kind: 'action', emoji: ['🏫'], alt: 'a child with a school bag walking to school' },
  'eat lunch': { file: 'act-eat-lunch', kind: 'action', emoji: ['🍱'], alt: 'a child eating from a bento box at noon' },
  'go home': { file: 'act-go-home', kind: 'action', emoji: ['🏠'], alt: 'a child walking home in the afternoon' },
  'do my homework': { file: 'act-do-my-homework', kind: 'action', emoji: ['✏️'], alt: 'a child writing homework at a desk' },
  'eat dinner': { file: 'act-eat-dinner', kind: 'action', emoji: ['🍽️'], alt: 'a child eating rice, miso soup and fish in the evening' },
  'take a bath': { file: 'act-take-a-bath', kind: 'action', emoji: ['🛁'], alt: 'a child in a bubble bath with a rubber duck' },
  'watch tv': { file: 'act-watch-tv', kind: 'action', emoji: ['📺'], alt: 'a child on the sofa watching TV with the remote' },
  'go to bed': { file: 'act-go-to-bed', kind: 'action', emoji: ['🛌'], ja: ['床につく、寝る'], alt: 'a child asleep in bed at night' },
  'clean the room': { file: 'act-clean-the-room', kind: 'action', emoji: ['🧹'], alt: 'a child sweeping the room with a broom' },
  'walk the dog': { file: 'act-walk-the-dog', kind: 'action', emoji: ['🐕'], alt: 'a child walking a dog on a lead' },
  'read a book': { file: 'act-read-a-book', kind: 'action', emoji: ['📖'], alt: 'a child reading a book in the evening' },
  'play games': { file: 'act-play-games', kind: 'action', emoji: ['🎮'], alt: 'a child playing a video game with a controller' },
  'tag': { file: 'play-tag', kind: 'action', emoji: ['🏃', '🏃‍♀️'], alt: 'a child who is "it" chasing a laughing friend' },
  'bakery': { file: 'place-bakery', kind: 'place', emoji: ['🥖'], alt: 'a bakery with bread in the window' },
  'restaurant': { file: 'place-restaurant', kind: 'place', emoji: ['🍴'], ja: ['レストラン'], alt: 'a restaurant with a table for two in the window' },
  'park': { file: 'place-park', kind: 'place', emoji: ['🌳'], ja: ['公園、遊園地'], alt: 'a park with trees, a slide, a bench and a pond' },
  'sumo': { file: 'play-sumo', kind: 'action', emoji: ['🤼'], alt: 'two sumo wrestlers pushing in the ring' },
  "new year's eve": { file: 'idea-new-years-eve', kind: 'concept', emoji: ['🔔'], ja: ['大みそか'], alt: 'a temple bell rung near midnight on New Year’s Eve' },
  'long': { file: 'adj-long', kind: 'quality', emoji: ['🐍'], alt: 'a long snake with an arrow showing its length' },
  'low': { file: 'adj-low', kind: 'quality', emoji: ['⏬'], alt: 'a cat under a very low bar' },
  'wonderful': { file: 'adj-wonderful-v2', kind: 'quality', emoji: ['✨'], ja: ['すばらしい、すてきな'], alt: 'the child with sparkling eyes, arms open, among stars' },
  'beautiful': { file: 'adj-beautiful-v2', kind: 'quality', emoji: ['🌹'], ja: ['美しい'], alt: 'the child smelling a red rose' },
  'drink': { file: 'act-drink', kind: 'action', emoji: ['🥤'], alt: 'a child drinking juice through a straw' },
  'spring': { file: 'idea-spring', kind: 'concept', emoji: ['🌷'], alt: 'the tree in spring: cherry blossoms and tulips' },
  'summer': { file: 'idea-summer', kind: 'concept', emoji: ['🌻'], alt: 'the tree in summer: green leaves, the sun and a sunflower' },
  'fall': { file: 'idea-fall', kind: 'concept', emoji: ['🍂'], alt: 'the tree in fall: red and orange leaves falling' },
  'winter': { file: 'idea-winter', kind: 'concept', emoji: ['☃️'], alt: 'the tree in winter: bare branches, snow and a snowman' },
  'hokkaido': { file: 'place-hokkaido', kind: 'place', emoji: ['🦀'], alt: 'a map of Japan with a pin on Hokkaido and a crab' },
  'tokyo': { file: 'place-tokyo', kind: 'place', emoji: ['🗼'], alt: 'a map of Japan with a pin on Tokyo and Tokyo Tower' },
  'kyoto': { file: 'place-kyoto', kind: 'place', emoji: ['⛩️🍁'], alt: 'a map of Japan with a pin on Kyoto, a torii gate and a maple leaf' },
  'nara': { file: 'place-nara', kind: 'place', emoji: ['🦌'], alt: 'a map of Japan with a pin on Nara and a deer' },
  'osaka': { file: 'place-osaka', kind: 'place', emoji: ['🐙'], alt: 'a map of Japan with a pin on Osaka and Osaka Castle' },
  'hiroshima': { file: 'place-hiroshima', kind: 'place', emoji: ['🕊️'], alt: 'a map of Japan with a pin on Hiroshima and a peace dove' },
  'okinawa': { file: 'place-okinawa', kind: 'place', emoji: ['🌺'], alt: 'a map of Japan with a pin on Okinawa and a hibiscus flower' },
  'hirosaki': { file: 'place-hirosaki', kind: 'place', emoji: ['🌸'], alt: 'a map of Japan with a pin on Hirosaki, its castle and cherry blossoms' },
  'tsukuba': { file: 'place-tsukuba', kind: 'place', emoji: ['🚀'], alt: 'a map of Japan with a pin on Tsukuba, Mt. Tsukuba and a rocket' },
  'great wall': { file: 'place-great-wall', kind: 'place', emoji: ['🧱'], alt: 'the Great Wall of China winding over green hills' },
  'pyramids': { file: 'place-pyramids', kind: 'place', emoji: ['🔺'], alt: 'the pyramids of Egypt in the desert with a camel' },
  'big ben': { file: 'place-big-ben', kind: 'place', emoji: ['🕰️'], alt: 'Big Ben, the clock tower in London, with a red bus' },
  'hiking': { file: 'play-hiking', kind: 'action', emoji: ['🥾'], alt: 'a child hiking up a mountain trail with a backpack' },
  'reading': { file: 'play-reading', kind: 'action', emoji: ['📖'], alt: 'a child reading on a beanbag next to a pile of books' },
  'drawing': { file: 'play-drawing', kind: 'action', emoji: ['✏️'], alt: 'a child drawing a sun and a house with crayons' },
  'camping': { file: 'play-camping', kind: 'action', emoji: ['⛺'], ja: ['キャンプ（生活）'], alt: 'a tent and a campfire under the stars' },
  'fishing': { file: 'play-fishing', kind: 'action', emoji: ['🎣'], alt: 'a child catching a fish with a fishing rod' },
  'jogging': { file: 'play-jogging', kind: 'action', emoji: ['🏃'], alt: 'a child jogging in the park' },
  /* Batch 15 (2026-11-15): Stationery, Instruments, Dessert, Grade 3 Greetings, Shapes, Grade 4 Games, Subjects */
  'crayon': { file: 'obj-crayon', kind: 'school', emoji: ['🖍️'], alt: 'a red crayon' },
  'recorder': { file: 'obj-recorder', kind: 'object', emoji: ['🪈'], alt: 'a recorder with music notes' },
  'piano': { file: 'obj-piano', kind: 'object', emoji: ['🎹'], alt: 'an upright piano' },
  'guitar': { file: 'obj-guitar', kind: 'object', emoji: ['🎸'], alt: 'an orange guitar' },
  'violin': { file: 'obj-violin', kind: 'object', emoji: ['🎻'], alt: 'a violin and its bow' },
  'drum': { file: 'obj-drum', kind: 'object', emoji: ['🥁'], alt: 'a red drum with two sticks' },
  'cake': { file: 'obj-cake', kind: 'object', emoji: ['🍰'], alt: 'a slice of strawberry cake' },
  'pudding': { file: 'obj-pudding', kind: 'object', emoji: ['🍮'], alt: 'a caramel pudding with a cherry' },
  'shaved ice': { file: 'obj-shaved-ice', kind: 'object', emoji: ['🍧'], alt: 'shaved ice with strawberry syrup and the 氷 flag' },
  'popcorn': { file: 'obj-popcorn', kind: 'object', emoji: ['🍿'], alt: 'a striped box of popcorn' },
  'hello': { file: 'talk-hello', kind: 'social', emoji: ['👋'], alt: 'a child waving and saying HELLO!' },
  'hi': { file: 'talk-hi', kind: 'social', emoji: ['🙋'], alt: 'a child raising a hand and saying HI!' },
  'good morning': { file: 'talk-good-morning', kind: 'social', emoji: ['🌅'], alt: 'a child stretching at sunrise' },
  'good night': { file: 'talk-good-night', kind: 'social', emoji: ['🌙'], alt: 'a child in pajamas under the moon' },
  'circle': { file: 'obj-circle', kind: 'object', emoji: ['⭕'], alt: 'a red clay ring' },
  'triangle': { file: 'obj-triangle', kind: 'object', emoji: ['🔺'], alt: 'an orange clay triangle' },
  'square': { file: 'obj-square', kind: 'object', emoji: ['⬜'], alt: 'a blue clay square' },
  'star': { file: 'obj-star', kind: 'object', emoji: ['⭐'], alt: 'a yellow clay star' },
  'heart': { file: 'obj-heart', kind: 'object', emoji: ['❤️'], alt: 'a pink clay heart' },
  'diamond': { file: 'obj-diamond', kind: 'object', emoji: ['🔶'], alt: 'a teal clay diamond' },
  'cross': { file: 'obj-cross', kind: 'object', emoji: ['➕'], alt: 'a green clay cross' },
  'dodgeball': { file: 'play-dodgeball', kind: 'action', emoji: ['🤾'], alt: 'a child throwing a dodgeball' },
  'cards': { file: 'play-cards', kind: 'action', emoji: ['🃏'], alt: 'a fan of playing cards' },
  'rock-paper-scissors': { file: 'play-rock-paper-scissors', kind: 'action', emoji: ['✊'], alt: 'three hands: rock, paper, scissors' },
  'hide-and-seek': { file: 'play-hide-and-seek', kind: 'action', emoji: ['🙈'], alt: 'a child counting while a friend hides behind a tree' },
  'board game': { file: 'play-board-game', kind: 'action', emoji: ['♟️'], alt: 'a board game with pieces and a dice' },
  'japanese': { file: 'school-japanese', kind: 'school', emoji: ['🎌'], alt: 'a child writing あ' },
  'math': { file: 'school-math', kind: 'school', emoji: ['➗'], alt: 'a child at a blackboard with 1+2=3' },
  'science': { file: 'school-science', kind: 'school', emoji: ['🔬'], alt: 'a child with a microscope' },
  'social studies': { file: 'school-social-studies', kind: 'school', emoji: ['🌏'], alt: 'a child pointing at a globe' },
  'english': { file: 'school-english', kind: 'school', emoji: ['🔤'], alt: 'a child saying ABC' },
  'music': { file: 'school-music', kind: 'school', emoji: ['🎵'], alt: 'a child singing with a tambourine' },
  'art': { file: 'school-art', kind: 'school', emoji: ['🎨'], alt: 'a child painting at an easel' },
  'p.e': { file: 'school-pe', kind: 'school', emoji: ['🤸'], alt: 'a child in P.E. clothes jumping with a ball' },
  'calligraphy': { file: 'school-calligraphy', kind: 'school', emoji: ['🖌️'], alt: 'a child writing 書 with a brush' },
  'home economics': { file: 'school-home-economics', kind: 'school', emoji: ['🧵'], alt: 'a child in an apron with a cooking pot' },
  'lunch': { file: 'school-lunch', kind: 'school', emoji: ['🍱'], alt: 'a child serving school lunch' },
  'arts and crafts': { file: 'school-arts-and-crafts', kind: 'school', emoji: ['✂️🎨'], alt: 'a child cutting paper with scissors' },
  /* Batch 14 (2026-11-15): Grade 5 Food, Japanese food and Personality */
  'rice ball': { file: 'obj-rice-ball', kind: 'object', emoji: ['🍙'], alt: 'a rice ball with nori and a pickled plum' },
  'curry and rice': { file: 'obj-curry-and-rice', kind: 'object', emoji: ['🍛'], alt: 'curry and rice on a plate with a spoon' },
  'bread': { file: 'obj-bread', kind: 'object', emoji: ['🍞'], alt: 'a loaf of bread' },
  'omelet': { file: 'obj-omelet', kind: 'object', emoji: ['🍳'], alt: 'an omelet with ketchup on a plate' },
  'pie': { file: 'obj-pie', kind: 'object', emoji: ['🥧'], alt: 'a warm pie with a lattice top' },
  'ramen': { file: 'obj-ramen', kind: 'object', emoji: ['🍜'], alt: 'a bowl of ramen with an egg and chopsticks' },
  'sushi': { file: 'obj-sushi', kind: 'object', emoji: ['🍣'], alt: 'three pieces of sushi on a wooden board' },
  'tempura': { file: 'obj-tempura', kind: 'object', emoji: ['🍤'], alt: 'two shrimp tempura on a plate' },
  'active': { file: 'adj-active', kind: 'quality', emoji: ['🏃💨'], alt: 'an active child running with a ball' },
  'friendly': { file: 'adj-friendly', kind: 'quality', emoji: ['🤝'], alt: 'two children waving to each other' },
  'funny': { file: 'adj-funny', kind: 'quality', emoji: ['🤣'], alt: 'a laughing child with a red clown nose' },
  'strong': { file: 'adj-strong', kind: 'quality', emoji: ['🏋️‍♂️'], alt: 'a strong child lifting a barbell' },
  /* Batch 13 (2026-11-15): Grade 5 Size and speed (opposite pairs) and Grades 4–5 Directions */
  'big': { file: 'adj-big', kind: 'quality', emoji: ['🐘'], alt: 'a big elephant next to a tiny mouse, with a tall arrow' },
  'small': { file: 'adj-small', kind: 'quality', emoji: ['🐜'], alt: 'a small ant with arrows pointing in' },
  'new': { file: 'adj-new', kind: 'quality', emoji: ['✨'], alt: 'a shiny new teddy bear with a bow' },
  'short': { file: 'adj-short', kind: 'quality', emoji: ['🤏'], alt: 'a short snake with a short arrow' },
  'fast': { file: 'adj-fast', kind: 'quality', emoji: ['🏎️'], alt: 'a rabbit running fast with speed lines' },
  'slow': { file: 'adj-slow', kind: 'quality', emoji: ['🐢'], alt: 'a slow turtle and a clock' },
  'high': { file: 'adj-high', kind: 'quality', emoji: ['🏔️'], alt: 'a cat under a very high bar, an arrow up' },
  'go straight': { file: 'pos-go-straight', kind: 'position', emoji: ['⬆️'], alt: 'a child on a street with an arrow straight ahead' },
  'turn right': { file: 'pos-turn-right', kind: 'position', emoji: ['➡️'], alt: 'a child at a corner with an arrow turning right' },
  'turn left': { file: 'pos-turn-left', kind: 'position', emoji: ['⬅️'], alt: 'a child at a corner with an arrow turning left' },
  'stop': { file: 'pos-stop', kind: 'position', emoji: ['🛑'], alt: 'a red STOP sign' },
  'straight': { file: 'pos-straight', kind: 'position', emoji: ['⬆️'], alt: 'a street with an arrow straight ahead' },
  'right': { file: 'pos-right', kind: 'position', emoji: ['↪️'], alt: 'a street with an arrow turning right' },
  'left': { file: 'pos-left', kind: 'position', emoji: ['↩️'], alt: 'a street with an arrow turning left' },
  'up': { file: 'pos-up', kind: 'position', emoji: ['🔼'], alt: 'a child going up the stairs, an arrow up' },
  'down': { file: 'pos-down', kind: 'position', emoji: ['🔽'], alt: 'a child going down the stairs, an arrow down' },
  'block': { file: 'pos-block', kind: 'position', emoji: ['🏘️'], alt: 'four blocks of houses seen from above, one ringed' },
  'corner': { file: 'pos-corner', kind: 'position', emoji: ['📐'], alt: 'a crossroads with a pin on one corner' },
  /* Batch 12 (2026-11-15): Grade 4 School supplies and Grade 6 School events */
  'crayons': { file: 'obj-crayons', kind: 'school', emoji: ['🖍️'], alt: 'a box of crayons in six colours' },
  'paper clip': { file: 'obj-paper-clip', kind: 'school', emoji: ['📎'], alt: 'a paper clip on a sheet of paper' },
  'textbook': { file: 'obj-textbook', kind: 'school', emoji: ['📘'], alt: 'an English textbook' },
  'calendar': { file: 'obj-calendar', kind: 'school', emoji: ['📅'], alt: 'a calendar with one day marked' },
  'field trip': { file: 'school-field-trip', kind: 'school', emoji: ['🚌'], alt: 'a child in a cap in front of a school bus' },
  'school trip': { file: 'school-school-trip', kind: 'school', emoji: ['🗾'], alt: 'a child with a camera at a five-story pagoda' },
  'chorus contest': { file: 'school-chorus-contest', kind: 'school', emoji: ['🎶🏆'], alt: 'three children singing in a chorus, with a trophy' },
  'drama festival': { file: 'school-drama-festival', kind: 'school', emoji: ['🎭🎉'], alt: 'a child acting a king on a stage' },
  'music festival': { file: 'school-music-festival', kind: 'school', emoji: ['🎶'], alt: 'two children playing a recorder and a drum on stage' },
  'sports day': { file: 'school-sports-day', kind: 'school', emoji: ['🏅'], alt: 'a child in a headband running under flags' },
  'swimming meet': { file: 'school-swimming-meet', kind: 'school', emoji: ['🏊'], alt: 'a child in a swim cap racing in a lane' },
  'summer vacation': { file: 'school-summer-vacation', kind: 'school', emoji: ['🏖️'], alt: 'a child with watermelon under a beach umbrella' },
  'graduation ceremony': { file: 'school-graduation-ceremony', kind: 'school', emoji: ['🎓'], alt: 'a child holding a diploma tube among cherry blossoms' },
  /* Batch 11 (2026-11-15): Grade 5 Body (magnifier close-ups like body-head) and Fun and play */
  'hair': { file: 'body-hair', kind: 'body', emoji: ['💇'], alt: 'a close-up of the hair, glowing' },
  'face': { file: 'body-face', kind: 'body', emoji: ['😀'], alt: 'a close-up of the face, glowing' },
  'hand': { file: 'body-hand', kind: 'body', emoji: ['✋'], alt: 'a close-up of an open hand, glowing' },
  'arm': { file: 'body-arm', kind: 'body', emoji: ['💪'], alt: 'the upper body with one arm glowing' },
  'eye': { file: 'body-eye', kind: 'body', emoji: ['👁️'], alt: 'a close-up of the eyes, glowing' },
  'ear': { file: 'body-ear', kind: 'body', emoji: ['👂'], alt: 'a close-up of an ear, glowing' },
  'nose': { file: 'body-nose', kind: 'body', emoji: ['👃'], alt: 'a close-up of the nose, glowing' },
  'mouth': { file: 'body-mouth', kind: 'body', emoji: ['👄'], alt: 'a close-up of an open mouth, glowing' },
  'teeth': { file: 'body-teeth', kind: 'body', emoji: ['🦷'], alt: 'a close-up of a smile with white teeth, glowing' },
  'leg': { file: 'body-leg', kind: 'body', emoji: ['🦵'], alt: 'the legs with one leg glowing' },
  'dancing': { file: 'play-dancing', kind: 'action', emoji: ['💃'], alt: 'a child dancing to music' },
  'shopping': { file: 'play-shopping', kind: 'action', emoji: ['🛍️'], alt: 'a child with two shopping bags' },
  'playing the piano': { file: 'play-piano', kind: 'action', emoji: ['🎹'], alt: 'a child playing the piano' },
  'playing video games': { file: 'play-video-games', kind: 'action', emoji: ['🎮'], alt: 'a child playing a video game' },
  'seeing movies': { file: 'play-movies', kind: 'action', emoji: ['🎬'], alt: 'a child with popcorn watching a movie' },
  /* Batch 10 (2026-11-15): Grade 5 My things and Grade 4 Places that showed Microsoft's 3D emoji */
  'bag': { file: 'obj-bag', kind: 'object', emoji: ['👜'], alt: 'a red handbag' },
  'glove': { file: 'obj-glove', kind: 'object', emoji: ['🧤'], alt: 'a baseball glove and a ball' },
  'soccer shoes': { file: 'obj-soccer-shoes', kind: 'object', emoji: ['👟'], alt: 'a soccer shoe with studs' },
  'comic book': { file: 'obj-comic-book', kind: 'object', emoji: ['📕💥'], alt: 'a comic book with a POW! burst' },
  'dictionary': { file: 'obj-dictionary', kind: 'object', emoji: ['📙'], alt: 'a thick dictionary: ABC あいう' },
  'treasure': { file: 'obj-treasure', kind: 'object', emoji: ['💎'], alt: 'a treasure chest of gold and jewels' },
  'sticker': { file: 'obj-sticker', kind: 'object', emoji: ['🏷️'], alt: 'a smiling star sticker, one corner peeling' },
  'ticket': { file: 'obj-ticket', kind: 'object', emoji: ['🎫'], alt: 'a ticket with a star' },
  'tv': { file: 'obj-tv', kind: 'object', emoji: ['📺'], alt: 'a TV showing a sunny hill' },
  'computer': { file: 'obj-computer', kind: 'object', emoji: ['💻'], alt: 'a laptop computer' },
  'smartphone': { file: 'obj-smartphone', kind: 'object', emoji: ['📱'], alt: 'a smartphone with app icons' },
  'bed': { file: 'obj-bed', kind: 'object', emoji: ['🛏️'], alt: 'a bed with a pillow and a blanket' },
  'school': { file: 'place-school', kind: 'place', emoji: ['🏫'], alt: 'a school with a clock tower' },
  'library': { file: 'place-library', kind: 'place', emoji: ['📚'], alt: 'a library with an open-book sign and shelves' },
  'hospital': { file: 'place-hospital', kind: 'place', emoji: ['🏥'], alt: 'a hospital with a red cross' },
  'station': { file: 'place-station', kind: 'place', emoji: ['🚉'], alt: 'a station with a green train' },
  'post office': { file: 'place-post-office', kind: 'place', emoji: ['🏤'], alt: 'a post office with the 〒 sign and a red postbox' },
  'supermarket': { file: 'place-supermarket', kind: 'place', emoji: ['🛒'], alt: 'a supermarket with a cart sign and fruit' },
  'convenience store': { file: 'place-convenience-store', kind: 'place', emoji: ['🏪'], alt: 'a 24-hour convenience store' },
  'bank': { file: 'place-bank', kind: 'place', emoji: ['🏦'], alt: 'a bank with columns and a ¥ coin' },
  'gym': { file: 'place-gym', kind: 'place', emoji: ['🏋️'], alt: 'a school gym with a basketball' },
  'pool': { file: 'place-pool', kind: 'place', emoji: ['🏊'], alt: 'a swimming pool with lane ropes and a ring' },
  'shrine': { file: 'place-shrine', kind: 'place', emoji: ['⛩️'], alt: 'a red torii gate and a small shrine' },
  'flower shop': { file: 'place-flower-shop', kind: 'place', emoji: ['💐'], alt: 'a flower shop with buckets of flowers' },
  /* Batch 9 (2026-11-15): the action words that showed Microsoft's 3D emoji: a child doing the action */
  'spell': { file: 'act-spell', kind: 'action', emoji: ['🔡'], alt: 'a child holding the letter blocks A B C' },
  'like': { file: 'act-like', kind: 'action', emoji: ['❤️'], alt: 'a child hugging a big red heart' },
  'listen': { file: 'act-listen', kind: 'action', emoji: ['👂'], alt: 'a child listening with a hand behind the ear' },
  'walk': { file: 'act-walk', kind: 'action', emoji: ['🚶'], alt: 'a child walking' },
  'run': { file: 'act-run', kind: 'action', emoji: ['🏃'], alt: 'a child running fast' },
  'dance': { file: 'act-dance', kind: 'action', emoji: ['💃'], alt: 'a child dancing to music' },
  'swim': { file: 'act-swim', kind: 'action', emoji: ['🏊'], alt: 'a child swimming in goggles' },
  'fly': { file: 'act-fly', kind: 'action', emoji: ['🕊️'], alt: 'a white bird flying over a cloud' },
  'sing': { file: 'act-sing', kind: 'action', emoji: ['🎤'], alt: 'a child singing into a microphone' },
  'speak': { file: 'act-speak', kind: 'action', emoji: ['🗣️'], alt: 'a child speaking with sound waves' },
  'wear': { file: 'act-wear', kind: 'action', emoji: ['👕'], alt: 'a child putting on a cap' },
  'talk': { file: 'act-talk', kind: 'action', emoji: ['💬'], alt: 'two children talking with speech bubbles' },
  'read': { file: 'act-read', kind: 'action', emoji: ['📖'], alt: 'a child reading an open book' },
  'clean': { file: 'act-clean', kind: 'action', emoji: ['🧹'], alt: 'a child sweeping with a broom' },
  'ride': { file: 'act-ride', kind: 'action', emoji: ['🚲'], alt: 'a child riding a bicycle' },
  'study': { file: 'act-study', kind: 'action', emoji: ['📚'], alt: 'a child studying at a desk with books' },
  /* Batch 8 (2026-11-15): the jobs that showed Microsoft's 3D people, drawn in the same clay rig as the other jobs */
  'doctor': { file: 'job-doctor', kind: 'job', emoji: ['👨‍⚕️'], alt: 'a doctor in a white coat with a stethoscope and a clipboard' },
  'nurse': { file: 'job-nurse', kind: 'job', emoji: ['👩‍⚕️'], alt: 'a nurse with a cap and a first-aid box' },
  'farmer': { file: 'job-farmer', kind: 'job', emoji: ['🧑‍🌾'], alt: 'a farmer in a straw hat holding carrots' },
  'police officer': { file: 'job-police-officer', kind: 'job', emoji: ['👮'], alt: 'a police officer saluting' },
  'fire fighter': { file: 'job-fire-fighter', kind: 'job', emoji: ['👨‍🚒'], alt: 'a fire fighter with a helmet and a hose' },
  'pilot': { file: 'job-pilot', kind: 'job', emoji: ['👨‍✈️'], alt: 'a pilot in a cap with a plane in the sky' },
  'office worker': { file: 'job-office-worker', kind: 'job', emoji: ['🧑‍💼'], alt: 'an office worker in a suit with a briefcase' },
  'astronaut': { file: 'job-astronaut', kind: 'job', emoji: ['🧑‍🚀'], alt: 'an astronaut in a space helmet among stars' },
  'teacher': { file: 'job-teacher', kind: 'job', emoji: ['👩‍🏫'], alt: 'a teacher pointing at a blackboard' },
  'mountaineer': { file: 'job-mountaineer', kind: 'job', emoji: ['🧗'], alt: 'a mountaineer with a helmet and an ice axe in front of a mountain' },
  /* Batch 7 (2026-11-15): "How was it?" (感想・様子): the feelings child reacts. These 8 showed Fluent faces before;
     wonderful, beautiful, interesting, exciting, famous, popular, international and fun moved to -v2 files of the same
     child (their old files stay on disk unchanged) */
  'bad': { file: 'adj-bad', kind: 'quality', emoji: ['👎'], alt: 'the child frowning, thumb down, under a grey cloud' },
  'nice': { file: 'adj-nice', kind: 'quality', emoji: ['😊'], alt: 'the child smiling and giving a flower' },
  'amazing': { file: 'adj-amazing', kind: 'quality', emoji: ['😲'], alt: 'the child amazed by fireworks, hands up' },
  'fantastic': { file: 'adj-fantastic', kind: 'quality', emoji: ['🤩'], alt: 'the child with star eyes next to a treasure chest' },
  'cool': { file: 'adj-cool', kind: 'quality', emoji: ['😎'], alt: 'the child in sunglasses' },
  'cute': { file: 'adj-cute', kind: 'quality', emoji: ['🥰'], alt: 'the child hugging a kitten' },
  'favorite': { file: 'adj-favorite', kind: 'quality', emoji: ['💖'], alt: 'the child hugging a favourite book' },
  'colorful': { file: 'adj-colorful', kind: 'quality', emoji: ['🌈'], alt: 'the child holding balloons in every colour' },
  /* Batch 6b (2026-11-15): the last words with no 3D picture (3D mode used to show their hand drawing) */
  'rectangle': { file: 'obj-rectangle', kind: 'object', emoji: ['▬'], alt: 'a long golden clay rectangle' },
  'xylophone': { file: 'obj-xylophone', kind: 'object', emoji: ['🎵🌈'], alt: 'a rainbow xylophone with two mallets' },
  'keyboard harmonica': { file: 'obj-keyboard-harmonica', kind: 'object', emoji: ['🎹🎵'], alt: 'a blue keyboard harmonica with its mouthpiece' },
};

const bare = (s: string) => (s || '').replace(/[︎️]/g, '').trim();

/** the registry key for a word: lower-case, curly quotes made straight, single spaces, end punctuation removed */
export function vocabKey(word: string): string {
  return (word || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/^[\s"'(]+|[\s"'.,!?)]+$/g, '').trim();
}

/** the word's clay picture, or null when the word has none or `pic` is not one of the emoji / JHS meanings it replaces.
    text = true: `pic` is a JHS meaning, so show the picture above the text instead of replacing it. */
export function vocabArtFor(word: string | undefined, pic: string | undefined): (VocabArt & { key: string; src: string; text: boolean }) | null {
  if (!word) return null;
  const key = vocabKey(word); const p = bare(pic || ''); if (!p) return null;
  const a0 = VOCAB_ART[key];
  /* a second meaning of the same spelling with its own picture (VOCAB_ART_MORE): the job "cook" 👨‍🍳 vs the action 🍳 */
  const a = a0 && (a0.emoji.some(e => bare(e) === p) || (a0.ja || []).some(j => j.trim() === p)) ? a0 : (VOCAB_ART_MORE[key] || []).find(m => m.emoji.some(e => bare(e) === p)) || a0;
  if (!a) { const base = PAST_FORMS[key]; const b = base ? VOCAB_ART[base] : undefined; return b && base && p.toLowerCase() === base ? { ...b, key: base, src: VOCAB_BASE + b.file + '.svg', text: true } : null; }
  const src = VOCAB_BASE + a.file + '.svg';
  if (a.emoji.some(e => bare(e) === p)) return { ...a, key, src, text: false };
  if (a.ja && a.ja.some(j => j.trim() === p)) return { ...a, key, src, text: true };
  return null;
}

/** more meanings of a word that already has a picture in VOCAB_ART, each with its own picture (matched by emoji) */
export const VOCAB_ART_MORE: Record<string, VocabArt[]> = {
  'watch': [{ file: 'obj-watch', kind: 'object', emoji: ['⌚'], alt: 'a wristwatch' }], /* Batch 10 */
  'cook': [{ file: 'job-cook', kind: 'job', emoji: ['👨‍🍳'], alt: 'a cook in a chef hat with a frying pan' }], /* Batch 8: the job (the action 🍳 is act-cook) */
};
export const VOCAB_COUNT = Object.keys(VOCAB_ART).length;

/** past-tense rows (data/units.ts “# Past tense”: ate|eat|食べた): the picture text is the BASE verb, so the row shows the
    base verb's clay picture ABOVE that text (eat → the eating child, “ate” stays the word). Only the base-form text gets it. */
export const PAST_FORMS: Record<string, string> = { ate: 'eat', went: 'go', saw: 'see', had: 'have', made: 'make', enjoyed: 'enjoy', played: 'play', watched: 'watch' };
