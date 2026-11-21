/* 🔬 Hidden English — Google Drive Deep Research Expansion (Mysteries #69–#84)
   Sourced directly from the user's authorized Google Drive teaching archive across:
   - Phonetics & Phonology (Consonants Cases,Aspiration; IPA Vowels, Vowel Height;
     Brandophile,Prosody,Phonics; The Vowel Hexagonal,Assimilation,Palatalization)
   - Grammar (Conditionals; Questions,Discourse Markers)
   - Vocabulary & Literature (Vocabulary)
   - Images (grammar_web_examples.png & grammar_web_foundations.png)
   - Claude Daily Digest (Daily digest)
   Every entry has traceable sourceProvenance, zero overlap with Mysteries #1–#68,
   original learner-friendly explanations, visual patterns, and natural Japanese support. */

import type { HiddenDiscovery } from './hiddenEnglishData';

export const DRIVE_DEEP_DISCOVERIES: readonly HiddenDiscovery[] = [
  /* ==================== #69: SMILE FOR "SEE", ROUND FOR "SHE" ==================== */
  {
    id: 'mystery-see-vs-she-smile-round',
    number: 69,
    title: 'Smile for "See", Round for "She"! The /s/ vs. /ʃ/ Secret',
    jaTitle: '「see」はスマイル、「she」は丸口！/s/と/ʃ/の決定的な違い',
    emoji: '😁',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'see vs. she · sip vs. ship',
    situation: 'In Japanese, the "s" row turns into "shi" (し = /ʃi/) before "i", so "see" and "she" can accidentally sound the same!',
    mysteryQuestion: 'What two tiny mouth adjustments instantly separate "see" (/siː/) from "she" (/ʃiː/)?',
    contextDescription:
      'Japanese does not have a native /s/ + /i/ combination (it uses し /ʃi/), which is why "see / she", "sip / ship", and "seat / sheet" are classic sound puzzles for Japanese learners. One tiny lip-and-tongue switch solves it!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Play "Snake vs. Shower": hiss like a smiling snake (/sssss/) for "see", then round your lips like a hot shower (/shhhh/) for "she"!',
    elementaryExplanation:
      'Easy mouth trick: SMILE wide like a snake ("sssss") for "see" and "sip"! ROUND your lips slightly like a shower ("shhhh") for "she" and "ship"!',
    learnerExplanation:
      'For /s/ ("see, sip, seat"), keep your lips spread (smiling) and your tongue tip close to the alveolar ridge right behind your top front teeth. For /ʃ/ ("she, ship, sheet"), pull your tongue blade slightly back toward the hard palate and round your lips gently. Remember the hook: "Smile for see, round for she!"',
    jaSummary:
      '日本語のサ行は「し(/ʃi/)」になるため、seeとsheが同じに聞こえがち。コツは「seeは口角を引いてスマイル（ヘビのssss）、sheは唇を少し丸める（シャワーのshhh）」！鏡を見ながら練習するとすぐ区別できます。',
    linguisticExplanation:
      'English contrasts alveolar voiceless fricative /s/ (spread lips, anterior tongue blade) against postalveolar /ʃ/ (slight lip protrusion, retracted tongue blade) before high front vowels /iː, ɪ/, whereas Japanese neutralizes /s/ → [ɕ] before /i/.',
    visualPattern: {
      label: 'Snake (/s/) vs. Shower (/ʃ/) Mouth Map',
      tiles: [
        { text: '😁 see /siː/ · lips spread', role: 'onset' },
        { text: 'vs.' },
        { text: '😗 she /ʃiː/ · lips rounded', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'see', note: 'Alveolar /s/ — smiling lips, tongue forward.' },
      { phrase: 'she', note: 'Postalveolar /ʃ/ — gently rounded lips, tongue slightly back.' },
      { phrase: 'ship', note: 'Compare "sip" (/sɪp/) vs. "ship" (/ʃɪp/).' },
    ],
    whenOriginalIsCorrect: ['Try whispering "sssss – shhhh – sssss – shhhh" to feel your tongue slide slightly back on /ʃ/!'],
    exceptionsAndVariations: ['English "s" can also sound like /ʃ/ before "-ure" or "-ion" ("sugar", "sure", "mission")!'],
    thinkPrompt: 'Which lip shape helps you pronounce "see" (/siː/) clearly instead of "she" (/ʃiː/)?',
    thinkOptions: [
      { id: 'a', label: 'Spread / smiling lips with tongue tip near the ridge behind your top teeth', isBest: true, verdictNote: 'Yes! "Smile for see, round for she!"' },
      { id: 'b', label: 'Rounded lips pushed forward', isBest: false, verdictNote: 'Rounded lips pull the sound toward /ʃ/ ("she").' },
    ],
    transferPrompt: 'Which minimal pair tests the exact same /s/ vs. /ʃ/ contrast?',
    transferOptions: [
      { id: 't1', label: 'sip vs. ship', isBest: true, verdictNote: 'Spot on! Same contrast as see/she and seat/sheet.' },
      { id: 't2', label: 'cat vs. cut', isBest: false, verdictNote: 'cat/cut contrasts two vowels (/æ/ vs. /ʌ/), not /s/ vs. /ʃ/.' },
    ],
    relatedDiscoveryIds: ['mystery-minimal-pairs', 'mystery-consonant-mouth-airflow'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u4', reason: 'Pronouns "she" and verbs "see" appear side by side from Grade 5.' }],
    sources: ['Ladefoged: A Course in Phonetics', 'Celce-Murcia et al.: Teaching Pronunciation'],
    sourceProvenance: {
      documentTitle: 'Consonants Cases,Aspiration',
      sectionHeading: '"c" as /s/ (see) vs. "shee" (/ʃi/)',
      origin: 'direct_from_document',
      note: 'Transformed the Snake-vs-Shower technique and "Smile for see, round for she" mnemonic into an interactive mouth-map discovery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Have the whole class play "Snake vs. Shower": smile wide on "see / sip / seat", round lips on "she / ship / sheet"!',
  },

  /* ==================== #70: YEAR VS EAR (THE /j/ GLIDE BEFORE /ɪ/) ==================== */
  {
    id: 'mystery-year-vs-ear-glide',
    number: 70,
    title: '"Year" vs. "Ear": The Hidden /j/ Glide That Changes the Word!',
    jaTitle: '「year」と「ear」の違い：母音/ɪ/の前にかくれた/j/のすべり音',
    emoji: '🗓️',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Junior High',
    challengeKind: 'spot_difference',
    originalExpression: 'year vs. ear',
    situation: 'In katakana, both "year" (イヤー) and "ear" (イア) start with イ — yet in English, "year" starts with a consonant glide /j/ and stays ONE syllable!',
    mysteryQuestion: 'Why is "year" (/jɪr/) trickier than "yes" (/jɛs/) for Japanese speakers, and how do you separate it cleanly from "ear" (/ɪr/)?',
    contextDescription:
      'Japanese has "ya, yu, yo" (や・ゆ・よ), but NO "yi" syllable! Because /j/ and /ɪ/ are both made high in the front of your mouth, learners often drop the /j/ (saying "ear") or split "year" into two beats ("i-yaa").',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Start with "ya – yu – yo" to feel your middle tongue lift high toward the roof of your mouth, then glide straight into "-ear" → "year"!',
    elementaryExplanation:
      '"Ear" starts right on the vowel /ɪ/. "Year" starts with a tiny tongue squeeze /j/ (just like the start of "yes" and "yellow") before sliding smoothly into "-ear" — all in ONE beat!',
    learnerExplanation:
      '"Year" (/jɪr/) begins with the palatal approximant consonant /j/, where the middle of the tongue rises close to the hard palate before gliding rapidly into lax /ɪ/ + /r/. "Ear" (/ɪr/) starts directly on the vowel with no initial /j/ constriction. Practise linking "ya – yu – yo → year" in one crisp syllable.',
    jaSummary:
      '日本語のヤ行には「や・ゆ・よ」はありますが「いぃ(/jɪ/)」がないため、yearがearと同じになったり「イヤー」と2拍になりがちです。yesと同じく舌の中央を口蓋に近づけて1拍で「イィア」とすべらせるのがコツ！',
    linguisticExplanation:
      'Japanese phonotactics disallow palatal glide /j/ before high front /i/ (*yi). Explicit coarticulation drills moving from attested /ja, ju, jo/ to /jɪ/ help Japanese learners produce monosyllabic [jɪɹ] distinctly from vowel-initial [ɪɹ].',
    visualPattern: {
      label: 'Consonant Glide /j/ + Vowel vs. Vowel-Only Start',
      tiles: [
        { text: 'y (/j/ squeeze)', role: 'onset' },
        { text: '+ ear (/ɪr/) → year (1 beat)', role: 'rime' },
        { text: 'vs.' },
        { text: 'ear (/ɪr/) · no /j/', role: 'vowel' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'year', note: 'Starts with consonant /j/ + lax /ɪ/ + /r/ (1 syllable).' },
      { phrase: 'ear', note: 'Starts directly on the vowel /ɪ/ + /r/ (no /j/).' },
      { phrase: 'yellow', note: 'Use the clear /j/ at the start of "yellow" and "yes" as your launchpad!' },
    ],
    whenOriginalIsCorrect: ['Try the sentence "This year, my ear hurts!" to hear both words side by side.'],
    exceptionsAndVariations: ['The same /j/ glide appears in "east" (no /j/) vs. "yeast" (/j/)!'],
    thinkPrompt: 'What sound is at the very beginning of "year" that is NOT in "ear"?',
    thinkOptions: [
      { id: 'a', label: 'The consonant glide /j/ (like the start of "yes" and "yellow")', isBest: true, verdictNote: 'Yes! Raising the middle of your tongue for /j/ makes "year" distinct from "ear".' },
      { id: 'b', label: 'An extra syllable "i-" at the front', isBest: false, verdictNote: 'Both "year" and "ear" are just ONE syllable in English!' },
    ],
    transferPrompt: 'Which warm-up chain best trains the starting /j/ glide for "year"?',
    transferOptions: [
      { id: 't1', label: 'yes → yellow → you → year', isBest: true, verdictNote: 'Correct! Starting from familiar /j/ words locks in the exact tongue squeeze.' },
      { id: 't2', label: 'eat → ear → easy', isBest: false, verdictNote: 'All three of those start directly on a vowel with no /j/.' },
    ],
    relatedDiscoveryIds: ['mystery-y-as-a-vowel', 'mystery-minimal-pairs'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u2', reason: 'Talking about dates, birthdays, and "this year / next year".' }],
    sources: ['Ladefoged: A Course in Phonetics', 'Reading Rockets'],
    sourceProvenance: {
      documentTitle: 'Consonants Cases,Aspiration',
      sectionHeading: 'Year And Ear',
      origin: 'direct_from_document',
      note: 'Adapted the Japanese-specific phonological breakdown of /jɪr/ vs /ɪr/ and coarticulation drill ("ya, yu, yo → year").',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Write "This year, my ear hurts!" on the board and have pairs test whether their partner can tell "year" from "ear"!',
  },

  /* ==================== #71: WHY "X" SWITCHES BETWEEN /ks/ ("EXIT") AND /gz/ ("EXAM") ==================== */
  {
    id: 'mystery-x-ks-vs-gz',
    number: 71,
    title: 'Why "X" Says /ks/ in "Exit" — But /gz/ in "Exam" and "Example"!',
    jaTitle: '文字「X」の秘密：なぜexitは/ks/で、exam・exampleは/gz/なの？',
    emoji: '✖️',
    theme: 'Spelling Patterns',
    explorerCategory: 'Spelling & Syllables',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'exit (/ks/) vs. example (/gz/)',
    situation: 'Every student knows "box" and "exit" use /ks/ — so why does the exact same "ex-" suddenly turn voiced (/gz/) in "exam", "example", and "exist"?',
    mysteryQuestion: 'What simple stress-and-vowel rule predicts whether "ex-" is pronounced /ks/ or /gz/?',
    contextDescription:
      'There IS a real rule behind "x"! When the prefix "ex-" is STRESSED (\'EX-it, \'EX-er-cise, \'EX-cel-lent) or followed by a voiceless consonant (ex-PLAIN, ex-PECT), "x" stays voiceless /ks/. When "ex-" is UNSTRESSED AND followed directly by a stressed VOWEL (ex-\'AM, ex-\'AM-ple, ex-\'IST, ex-\'HIB-it with silent h), voicing spreads right across it → /gz/!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Check where the loud beat falls: \'EX-it (beat on EX → /ks/) vs. ex-\'AM-ple (beat on AM, right after x → /gz/)!',
    elementaryExplanation:
      'Listen to the beat! When EX gets the big beat (\'EX-it, \'EX-tra), X says quiet /ks/. When the vowel RIGHT AFTER X gets the big beat (ex-\'AM, ex-\'AM-ple), X wakes up and buzzes as /gz/!',
    learnerExplanation:
      'The letter "x" normally spells two voiceless sounds /ks/ ("box, taxi, extra, \'exit, \'exercise"). However, in an unstressed "ex-" prefix immediately before a stressed vowel (or silent "h" + vowel), voicing assimilation turns /ks/ into voiced /gz/: "ex\'am, ex\'ample, ex\'ist, ex\'act, ex\'hibit". (And at the start of Greek words like "xylophone", "x" simplifies to /z/!)',
    jaSummary:
      '文字xの基本は/ks/（box, exit, exercise）。でも「ex-にアクセントがなく、直後にアクセントのある母音（または黙字のh＋母音）が来る」と有声音/gz/に変わります（ex\'am, ex\'ample, ex\'ist, ex\'hibit）！アクセントの位置で見抜けます。',
    linguisticExplanation:
      'Historical intervocalic voicing before a stressed syllable (Verner-like voicing in Romance borrowings) split English "ex-" into voiceless [ɛks] (stressed or pre-voiceless) vs. voiced [ɪɡz] (pre-tonic prevocalic).',
    visualPattern: {
      label: 'Stress Position Controls "x": /ks/ vs. /gz/',
      tiles: [
        { text: 'ˈEX-it → /ks/', role: 'consonant' },
        { text: 'ˈEX-er-cise → /ks/', role: 'consonant' },
        { text: 'vs.' },
        { text: 'ex-ˈAM → /gz/', role: 'stress' },
        { text: 'ex-ˈAM-ple → /gz/', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'exit', note: 'Stressed first syllable → voiceless /ks/ (/ˈɛksɪt/).' },
      { phrase: 'example', note: 'Unstressed ex- before stressed vowel → voiced /gz/ (/ɪɡˈzæmpəl/).' },
      { phrase: 'box', note: 'Word-final x always spells /ks/ (/bɑks/).' },
    ],
    whenOriginalIsCorrect: ['Notice "exhibit" (/ɪɡˈzɪbɪt/) and "exhaust" (/ɪɡˈzɔst/) — the "h" is silent, so the next sound is a vowel, triggering /gz/!'],
    exceptionsAndVariations: ['At the very start of a word ("xylophone", "x-ray" is named "eks-ray"), "x" is pronounced /z/ in "xylophone"!'],
    thinkPrompt: 'In "ex-ˈAM-ple" (stress on the 2nd syllable, starting with a vowel), how is the "x" pronounced?',
    thinkOptions: [
      { id: 'a', label: 'Voiced /gz/ (/ɪɡˈzæmpəl/)', isBest: true, verdictNote: 'Yes! Unstressed ex- + stressed vowel triggers voiced /gz/.' },
      { id: 'b', label: 'Voiceless /ks/', isBest: false, verdictNote: '/ks/ is for stressed \'EX- words like "exit" and "excellent".' },
    ],
    transferPrompt: 'Which word uses voiceless /ks/ because the stress is on the FIRST syllable?',
    transferOptions: [
      { id: 't1', label: 'exercise (/ˈɛksɚsaɪz/)', isBest: true, verdictNote: 'Spot on! Stress on EX keeps it voiceless /ks/.' },
      { id: 't2', label: 'exist (/ɪɡˈzɪst/)', isBest: false, verdictNote: 'Stress is on -IST, so "exist" uses voiced /gz/!' },
    ],
    relatedDiscoveryIds: ['mystery-voiced-vs-voiceless', 'mystery-word-sentence-stress'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g7', uid: 'u1', reason: 'High-frequency school words: example, exam, exercise, exciting.' }],
    sources: ['Wells: Longman Pronunciation Dictionary', 'Roach: English Phonetics and Phonology'],
    sourceProvenance: {
      documentTitle: 'Consonants Cases,Aspiration',
      sectionHeading: "The Pronunciation of 'X' in English (The Prefix 'ex-': Basic Rules)",
      origin: 'direct_from_document',
      note: 'Transformed Rules A–D for stressed vs. unstressed ex- (including silent-h cases like exhibit/exhaust) into a clear stress-driven rule.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Write "exit · exercise · exam · example · exist" on the board, mark the stressed beat, and watch the /ks/ vs. /gz/ pattern pop out!',
  },

  /* ==================== #72: TENSE VS LAX VOWELS — QUALITY > LENGTH! ==================== */
  {
    id: 'mystery-tense-vs-lax-vowels',
    number: 72,
    title: 'Quality Beats Length! Why "Ship" vs. "Sheep" Isn’t Just Short vs. Long',
    jaTitle: '長さより「口の張り」！shipとsheepは単なる長短ではない',
    emoji: '🐑',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'ship (/ɪ/) vs. sheep (/iː/) · cat (/æ/) vs. cut (/ʌ/)',
    situation: 'Many textbooks say "sheep is just a longer ship" — but if you hold a relaxed /ɪ/ for 2 seconds, it STILL sounds like "ship", not "sheep"!',
    mysteryQuestion: 'What is the real difference between tense vowels (/iː, uː/) and lax vowels (/ɪ, ʊ/), and between /æ/ and /ʌ/?',
    contextDescription:
      'In Japanese, vowel pairs like おばさん vs. おばあさん differ mainly in LENGTH. In English, pairs like "ship / sheep", "live / leave", and "pull / pool" differ primarily in VOWEL QUALITY — tongue height and muscle tension ("tense" vs. "lax")!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Do the Smile Test: /iː/ ("sheep") is tight, high, and smiling 😁; /ɪ/ ("ship") is relaxed and slightly lower 😐!',
    elementaryExplanation:
      'Tight = /iː/ (big smile: sheep, eat, green 😁). Relaxed = /ɪ/ (lazy mouth: ship, sit, fish 😐). And wide-open front = /æ/ (cat, bad) vs. relaxed middle = /ʌ/ (cut, bud)!',
    learnerExplanation:
      'English vowel contrasts rely on vowel QUALITY (tongue height, front/back position, and muscular tension) more than raw duration. Tense /iː/ ("sheep, beat, leave") is higher and tighter than lax /ɪ/ ("ship, bit, live"). Similarly, /æ/ ("cat, bad, fan") drops the jaw low and forward, whereas /ʌ/ ("cut, bud, fun") keeps the tongue neutral and central.',
    jaSummary:
      '日本語は「長さ」で母音を区別しますが、英語は「音質（舌の位置と張り）」が主役！sheep(/iː/)は口を横に張る「緊張母音」、ship(/ɪ/)は力を抜く「弛緩母音」。cat(/æ/)は口を大きく開けて前、cut(/ʌ/)は中央でリラックスです。',
    linguisticExplanation:
      'Acoustic measurements (F1/F2 formants) confirm that English tense-lax pairs (/iː-ɪ/, /uː-ʊ/) differ reliably in spectral quality even when pre-fortis clipping makes tense [i] shorter in duration than lax [ɪ] (e.g., "beat" vs. "bid").',
    visualPattern: {
      label: 'Tense vs. Lax & Front vs. Central Vowel Quality',
      tiles: [
        { text: '😁 Tense /iː/: sheep · leave', role: 'stress' },
        { text: 'vs.' },
        { text: '😐 Lax /ɪ/: ship · live', role: 'vowel' },
        { text: '·' },
        { text: 'Front /æ/: cat', role: 'onset' },
        { text: 'vs.' },
        { text: 'Central /ʌ/: cut', role: 'schwa' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'sheep', note: 'Tense high front /iː/ (smiling tight lips).' },
      { phrase: 'ship', note: 'Lax near-high /ɪ/ (relaxed mouth).' },
      { phrase: 'cut', note: 'Central relaxed /ʌ/ (compare wide front /æ/ in "cat").' },
    ],
    whenOriginalIsCorrect: ['Fun proof: in "beat" vs. "bid", the vowel in "bid" can actually be LONGER than in "beat", yet we still hear them apart by QUALITY!'],
    exceptionsAndVariations: ['Remember the hook: "Tight = /iː/, Lazy = /ɪ/; Wide Front = /æ/, Relaxed Middle = /ʌ/!"'],
    thinkPrompt: 'What is the MAIN cue English listeners use to tell "ship" (/ɪ/) and "sheep" (/iː/) apart?',
    thinkOptions: [
      { id: 'a', label: 'Vowel quality — tongue height and muscle tension (relaxed /ɪ/ vs. tense smiling /iː/)', isBest: true, verdictNote: 'Yes! Quality beats length in English vowel contrasts.' },
      { id: 'b', label: 'Only how many seconds you hold the sound', isBest: false, verdictNote: 'Holding a relaxed /ɪ/ longer still sounds like a stretched "ship"!' },
    ],
    transferPrompt: 'How does your mouth change from "cat" (/æ/) to "cut" (/ʌ/)?',
    transferOptions: [
      { id: 't1', label: 'From wide-open front (/æ/) to relaxed, neutral center (/ʌ/)', isBest: true, verdictNote: 'Spot on! Same difference in bad/bud, back/buck, and fan/fun.' },
      { id: 't2', label: 'Your lips round into a tight circle for /ʌ/', isBest: false, verdictNote: 'Lips stay completely neutral and relaxed for /ʌ/!' },
    ],
    relatedDiscoveryIds: ['mystery-minimal-pairs', 'mystery-short-vowels-cvc'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g4', uid: 'u7', reason: 'Everyday vowel contrasts across food and classroom nouns.' }],
    sources: ['Ladefoged: Vowels and Consonants', 'Celce-Murcia et al.: Teaching Pronunciation'],
    sourceProvenance: {
      documentTitle: 'IPA Vowels, Vowel Height',
      sectionHeading: 'The Hidden Secret: "Tense vs Lax" & /æ/ vs /ʌ/ Study Guide',
      origin: 'direct_from_document',
      note: 'Synthesized the "Quality > Length" Socratic insight, "Tight = i, Lazy = ɪ" hook, and front-low /æ/ vs. central-relaxed /ʌ/ guide.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Have students look at a partner and show the face difference: big tight smile for "sheep / eat / green", relaxed neutral face for "ship / sit / big"!',
  },

  /* ==================== #73: AMERICAN FLAPPING /t/ ("WATER", "BUTTER", "CITY") ==================== */
  {
    id: 'mystery-flapping-water-butter',
    number: 73,
    title: 'Why Americans Say "Wader" and "Budder" — A Sound Japanese Already Has!',
    jaTitle: 'アメリカ英語の「フラップT」：waterやcityのTが日本語の「ら行」になる理由！',
    emoji: '💧',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'water, butter, city, better',
    situation: 'When Japanese students hear an American say "water" or "city", the "t" sounds almost like a fast "d" or Japanese ら (/ɾ/)!',
    mysteryQuestion: 'Why does "t" (and "d") soften into a super-fast tap /ɾ/ in American English — and why do Japanese speakers ALREADY know this sound?',
    contextDescription:
      'In American English, when /t/ or /d/ sits BETWEEN two vowels and the second vowel is UNSTRESSED ("wa-ter", "but-ter", "ci-ty", "bet-ter", "get it"), your tongue does a lightning-fast tap against the ridge behind your teeth — the alveolar flap /ɾ/! Amazingly, that is almost the EXACT same tongue tap as Japanese ら・り・る・れ・ろ!',
    usageVerdict: 'regional_variation',
    clueHint: 'Say "water" quickly like an American (/ˈwɔɾɚ/) — notice your tongue taps once lightly, just like Japanese ら!',
    elementaryExplanation:
      'Secret shortcut! In American English, a "t" sandwiched between two vowels ("water", "city", "better") turns into a super-quick tongue tap /ɾ/ — almost just like Japanese ら! In British English, it stays a crisp /t/!',
    learnerExplanation:
      'Alveolar flapping (tapping) turns intervocalic /t/ and /d/ before an unstressed vowel into a quick voiced tap [ɾ] in American, Canadian, and Australian English ("water, butter, city, better, little, what a"). Because Japanese /ɾ/ (ら行) is also an alveolar flap, Japanese learners can immediately recognize why "write it" sounds like "rye-dit" and why "writer" and "rider" sound nearly identical in casual American speech!',
    jaSummary:
      'アメリカ英語では、母音にはさまれた弱音節のt（water, butter, city, better）が、舌を軽く1回はじく「フラップ音/ɾ/」に変化します。これは実は日本語の「ら行」とほぼ同じ舌の動き！イギリス英語でははっきり/t/と発音します。',
    linguisticExplanation:
      'Intervocalic alveolar flapping (/t, d/ → [ɾ] / V́__V̆) is one of the highest-frequency connected-speech processes in North American English, operating both word-internally ("city, water") and across word boundaries ("get it, lot of").',
    visualPattern: {
      label: 'Stressed Vowel + t + Unstressed Vowel → Fast Tap /ɾ/',
      tiles: [
        { text: 'wa[t]er → /ˈwɔɾɚ/', role: 'stress' },
        { text: 'ci[t]y → /ˈsɪɾi/', role: 'stress' },
        { text: 'ge[t] it → /ˈɡɛɾɪt/', role: 'onset' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'water', note: 'US /ˈwɔɾɚ/ (flap) · UK /ˈwɔːtə/ (crisp /t/).' },
      { phrase: 'city', note: 'US /ˈsɪɾi/ (flap) · UK /ˈsɪti/ (crisp /t/).' },
      { phrase: 'better', note: 'US /ˈbɛɾɚ/ (flap) · UK /ˈbɛtə/ (crisp /t/).' },
    ],
    whenOriginalIsCorrect: ['Both American flap /ɾ/ and British crisp /t/ are 100% standard English!'],
    exceptionsAndVariations: ['When the vowel AFTER "t" is STRESSED ("a-TTACK", "ho-TEL", "to-DAY"), "t" NEVER flaps — it stays a strong aspirated /tʰ/!'],
    thinkPrompt: 'Why does "water" flap its /t/ in American English, while "hotel" keeps a crisp /t/?',
    thinkOptions: [
      { id: 'a', label: 'In "wa-ter", the syllable after "t" is UNSTRESSED (so it flaps); in "ho-TEL", it is STRESSED!', isBest: true, verdictNote: 'Yes! Stress controls flapping with surgical precision.' },
      { id: 'b', label: '"t" ALWAYS turns into /ɾ/ in every American word', isBest: false, verdictNote: 'Stressed "t" (top, hotel, today) stays crisp and aspirated!' },
    ],
    transferPrompt: 'Which Japanese sound uses almost the exact same quick tongue tap as the American flap in "butter"?',
    transferOptions: [
      { id: 't1', label: 'The Japanese ら-row flap /ɾ/', isBest: true, verdictNote: 'Spot on! You already have this tongue movement in your mouth!' },
      { id: 't2', label: 'The Japanese ま-row /m/', isBest: false, verdictNote: '/m/ uses both lips, not an alveolar tongue tap.' },
    ],
    relatedDiscoveryIds: ['mystery-uk-vs-us-pronunciation', 'mystery-clusters-and-linking'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u6', reason: '"water" and "better" are everyday classroom words where students hear US flapping!' }],
    sources: ['Ladefoged: A Course in Phonetics', 'Wells: Accents of English'],
    sourceProvenance: {
      documentTitle: 'Brandophile,Prosody,Phonics & Consonants Cases,Aspiration',
      sectionHeading: 'Pronunciation Differences Between British and American English (#6 Flapping /t/) & Japanese /r/ Flap',
      origin: 'direct_from_document',
      note: 'Connected the Drive doc’s US vs. UK flapping table directly to its Japanese alveolar-flap /ɾ/ comparison for Japanese learners.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Say "better water in the city" first in crisp British style, then in American flap style — ask students which one sounds closer to their textbooks/movies!',
  },

  /* ==================== #74: UK VS US PRONUNCIATION PATTERNS ("MOBILE", "BATH", "NEW") ==================== */
  {
    id: 'mystery-uk-vs-us-pronunciation',
    number: 74,
    title: 'British vs. American Sound Map: "Mobile", "Bath", "New" & "Car"!',
    jaTitle: 'イギリス英語とアメリカ英語の発音マップ：なぜ同じつづりで音が違う？',
    emoji: '🇬🇧',
    theme: 'Regional Variation',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Junior High',
    challengeKind: 'spot_difference',
    originalExpression: 'mobile · bath · new · car',
    situation: 'Students hear British speakers say "MO-byle", "bahth", "nyoo", and "cah", while Americans say "MO-bəl", "bæth", "noo", and "car"!',
    mysteryQuestion: 'Are British and American pronunciation differences random — or do they follow 4 clear patterns?',
    contextDescription:
      'Far from random! Four big patterns explain hundreds of UK vs. US differences: (1) Rhoticity: US keeps /r/ after vowels ("car, teacher"), standard Southern UK drops it; (2) Bath vowel: UK uses broad /ɑː/ ("bath, dance, can’t"), US keeps /æ/; (3) Yod-dropping: UK keeps /j/ after t/d/n ("new /njuː/, student"), US usually drops it (/nuː/); (4) "-ile" endings: UK keeps /aɪl/ ("mobile, fragile, fertile"), US reduces them to schwa /əl/!',
    usageVerdict: 'regional_variation',
    clueHint: 'Notice all four differences are SYSTEMATIC — once you know "mobile / fragile / fertile", you can predict the whole family!',
    elementaryExplanation:
      'English is spoken around the world in different accents — and ALL of them are real English! For example, Americans roll the "r" in "car" and "teacher", while many British speakers drop that ending "r"!',
    learnerExplanation:
      'British (RP/Southern Standard) and General American English differ along systematic phonological lines: rhoticity (post-vocalic /r/ pronounced in US, dropped in non-rhotic UK), the TRAP-BATH split ("bath, dance, plant, can’t" = UK /ɑː/ vs. US /æ/), yod-dropping ("new, tune, duty, student" = UK /juː/ vs. US /uː/), and "-ile" vowel reduction ("mobile, fragile, fertile, missile" = UK /aɪl/ vs. US /əl/).',
    jaSummary:
      'イギリス英語とアメリカ英語の違いには4大ルールがあります：①Rの発音（米はcarのrを発音、英は落とす）、②bath/danceのa（英/ɑː/・米/æ/）、③new/studentの/j/（英は残し米は落とす）、④mobile/fragileの-ile（英/aɪl/・米/əl/）。どちらも正しい英語です！',
    linguisticExplanation:
      'These four variables (rhoticity, TRAP-BATH split, yod-dropping after coronals, and suffix reduction in Latinate -ile) reflect distinct 17th–19th century sound changes on opposite sides of the Atlantic.',
    visualPattern: {
      label: '4 Systematic UK vs. US Sound Patterns',
      tiles: [
        { text: 'car: UK /kɑː/ · US /kɑr/', role: 'rime' },
        { text: 'bath: UK /ɑː/ · US /æ/', role: 'vowel' },
        { text: 'new: UK /njuː/ · US /nuː/', role: 'onset' },
        { text: 'mobile: UK /aɪl/ · US /əl/', role: 'schwa' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'car', note: 'US pronounces final /r/; non-rhotic UK drops it.' },
      { phrase: 'new', note: 'US drops /j/ (/nuː/); UK keeps /j/ (/njuː/).' },
      { phrase: 'dance', note: 'US /dæns/ · Southern UK /dɑːns/.' },
    ],
    whenOriginalIsCorrect: ['Neither accent is "more correct" — exposing your ears to both makes you a stronger global listener!'],
    exceptionsAndVariations: ['Scottish and Irish English ARE rhotic (they pronounce /r/ like Americans), while classic Boston and New York accents drop /r/!'],
    thinkPrompt: 'In the "-ile" word family ("mobile", "fragile", "fertile"), how do British and American English typically differ?',
    thinkOptions: [
      { id: 'a', label: 'British English keeps /aɪl/ ("MO-byle"), while American English reduces it to /əl/ ("MO-bəl")', isBest: true, verdictNote: 'Yes! Classic etymological preservation (UK) vs. schwa reduction (US).' },
      { id: 'b', label: 'American English keeps /aɪl/ and British English drops it', isBest: false, verdictNote: 'It is the reverse — UK keeps /aɪl/, US reduces to /əl/!' },
    ],
    transferPrompt: 'What is "yod-dropping" in American English words like "new" and "tune"?',
    transferOptions: [
      { id: 't1', label: 'Dropping the /j/ glide after t, d, n so "new" sounds like /nuː/ instead of /njuː/', isBest: true, verdictNote: 'Spot on! That is why "new" and "knew" rhyme cleanly with "too" in US English.' },
      { id: 't2', label: 'Dropping the final /r/ sound', isBest: false, verdictNote: 'Dropping post-vocalic /r/ is non-rhoticity, not yod-dropping.' },
    ],
    relatedDiscoveryIds: ['mystery-flapping-water-butter', 'mystery-schwa-unstressed'],
    relatedSkillIds: ['skill-everyday-dialogues'],
    relatedUnits: [{ gid: 'g6', uid: 'u4', reason: 'Exploring English spoken across the UK, US, Australia, and the world.' }],
    sources: ['Wells: Accents of English', 'Cambridge Dictionary (UK/US IPA)'],
    sourceProvenance: {
      documentTitle: 'Brandophile,Prosody,Phonics',
      sectionHeading: 'Fragile - Why this difference exists & Pronunciation Differences Between British and American English',
      origin: 'direct_from_document',
      note: 'Synthesized the Drive doc’s -ile comparison table (fragile, mobile, fertile, missile) and 13-point UK/US pronunciation table into 4 clear patterns.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Write "car · bath · new · mobile" on the board and ask students which version they hear in anime/movies vs. textbook recordings!',
  },

  /* ==================== #75: ASSIMILATION ("INPUT" → "IMPUT", "HAVE TO" → "HAFTA") ==================== */
  {
    id: 'mystery-assimilation-sound-neighbors',
    number: 75,
    title: 'Sound Chameleons: Why "Ten Minutes" Sounds Like "Tem Minutes" & "Have To" Sounds Like "Hafta"!',
    jaTitle: '隣り合う音が似てくる「同化」：なぜhave toがhaftaになるの？',
    emoji: '🦎',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'I have to go · ten minutes · input',
    situation: 'In natural conversation, "I have to go" sounds like "I hafta go", and "ten minutes" sounds like "tem minutes" — why do sounds change color next to their neighbors?',
    mysteryQuestion: 'What is "assimilation", and why do English speakers unconsciously change /n/ → /m/ and /v/ → /f/ in fast speech?',
    contextDescription:
      'Assimilation is a natural mouth shortcut! Your lips and tongue look AHEAD to the next sound: before lip sounds (/p, b, m/), tongue-tip /n/ shifts to lip-closed /m/ ("input" → "imput", "ten minutes" → "tem minutes", "green park" → "greem park"). Before voiceless /t/, voiced /v/ turns off its buzz to voiceless /f/ ("have to" → "hafta")!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say "have to" fast — /v/ (voiced) meets /t/ (voiceless), so turning off your voice box early makes /f/ + /t/ effortless!',
    elementaryExplanation:
      'Sounds are like chameleons — they copy their next-door neighbor so your mouth can move smoothly! That’s why "have to" sounds like "hafta" and "ten minutes" sounds like "tem minutes"!',
    learnerExplanation:
      'In phonetics, assimilation occurs when a sound adjusts its place of articulation or voicing to match an adjacent sound (principle of least effort). Place assimilation shifts alveolar /n/ to bilabial /m/ before /p, b, m/ ("ten minutes, input") or velar /ŋ/ before /k, g/ ("in case"). Voicing assimilation shifts /v/ to /f/ before voiceless /t/ ("have to" → "hafta"). Japanese does this too — think of ん becoming [m] in しんぶん (shimbun)!',
    jaSummary:
      '隣り合う音どうしが発音しやすいように似てくる現象を「同化（Assimilation）」と言います。have to(/v/+/t/)→hafta(/f/+/t/)、ten minutes→tem minutes。実は日本語でも「しんぶん」の「ん」がmになるのとまったく同じ仕組みです！',
    linguisticExplanation:
      'Regressive (anticipatory) place and voicing assimilation reduces articulatory transitions in connected speech. Comparing English "ten minutes" [tɛm mɪnɪts] to Japanese moraic nasal assimilation (しんぶん [ɕimbɯɴ]) gives Japanese learners an instant L1-to-L2 aha moment.',
    visualPattern: {
      label: 'Sound Chameleons (Anticipatory Assimilation)',
      tiles: [
        { text: 'ha[v]e + [t]o → ha[f]ta', role: 'stress' },
        { text: '·' },
        { text: 'te[n] + [m]inutes → te[m]', role: 'onset' },
        { text: '·' },
        { text: 'JP parallel: しんぶん → [m]!', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'I have to go.', note: 'Voiced /v/ assimilates to voiceless /f/ before /t/ ("hafta").' },
      { phrase: 'ten minutes', note: '/n/ shifts to bilabial /m/ before /m/.' },
      { phrase: 'good boy', note: '/d/ often assimilates toward /b/ in rapid speech.' },
    ],
    whenOriginalIsCorrect: ['Never write "hafta" in formal essays, but DO recognize it in listening — native speakers use it constantly!'],
    exceptionsAndVariations: ['Japanese has the exact same assimilation rule: listen to how your lips close on ん in "shimbun" (新聞) vs. your back tongue in "ginko" (銀行)!'],
    thinkPrompt: 'Why does the /v/ in "have to" turn into /f/ ("hafta") in fast natural speech?',
    thinkOptions: [
      { id: 'a', label: 'The following /t/ is voiceless, so your throat turns off voicing early (/v/ → /f/)!', isBest: true, verdictNote: 'Yes! Voicing assimilation saves effort and flows smoothly.' },
      { id: 'b', label: '"have" is always pronounced "haf"', isBest: false, verdictNote: 'In "I have a dog", /v/ stays voiced — it only turns to /f/ before voiceless /t/ in "have to"!' },
    ],
    transferPrompt: 'Which Japanese word shows the EXACT same lip assimilation as English "ten minutes" (/n/ → /m/ before /m, b, p/)?',
    transferOptions: [
      { id: 't1', label: 'しんぶん (shimbun — ん becomes [m] before b!)', isBest: true, verdictNote: 'Mind blown! Human mouths use the same efficiency shortcuts across languages.' },
      { id: 't2', label: 'さくら (sakura)', isBest: false, verdictNote: 'さくら has no nasal before a lip consonant.' },
    ],
    relatedDiscoveryIds: ['mystery-palatalization-didja-dontcha', 'mystery-weak-forms-reduced-speech'],
    relatedSkillIds: ['skill-infinitives-gerunds-modals'],
    relatedUnits: [{ gid: 'g8', uid: 'u4', reason: 'JHS2 "have to / must" is where students constantly hear "hafta"!' }],
    sources: ['Roach: English Phonetics and Phonology (Assimilation)', 'Ladefoged: A Course in Phonetics'],
    sourceProvenance: {
      documentTitle: 'The Vowel Hexagonal,Assimilation,Palatalization',
      sectionHeading: 'Assimilation',
      origin: 'direct_from_document',
      note: 'Transformed the Drive doc’s assimilation examples (input, good boy, I have to, ten minutes) and added the Japanese しんぶん parallel.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Ask students to say しんぶん (notice lips close on ん!) and then "ten minutes" — they instantly feel assimilation in their own mouths!',
  },

  /* ==================== #76: PALATALIZATION ("DID YOU" → "DIDJA", "DON'T YOU" → "DONCHA") ==================== */
  {
    id: 'mystery-palatalization-didja-dontcha',
    number: 76,
    title: 'Sound Fusion! Why "Did You" Becomes "Didja" & "Meet You" Becomes "Meetcha"!',
    jaTitle: '音の合体（口蓋化）：なぜdid youがdidja、meet youがmeetchaになるの？',
    emoji: '💥',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'Nice to meet you! · Did you…? · Don’t you…?',
    situation: 'In Grade 7, everyone learns "Nice to meet you!" — and then hears native speakers say "Nice to MEE-cha!" and "DI-ja go?"!',
    mysteryQuestion: 'What happens when /t/ or /d/ collides with /j/ ("you") in connected English — and inside words like "nature" and "picture"?',
    contextDescription:
      'When /t/ meets /j/, they fuse in the middle of your mouth into /tʃ/ ("ch")! That happens BOTH inside single words ("na-ture", "pic-ture", "fu-ture") AND across two words ("meet you" → "meetcha", "don’t you" → "doncha")! And when voiced /d/ meets /j/, they fuse into /dʒ/ ("j"): "did you" → "didja", "would you" → "wouldja", "soldier"!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say /t/ + /j/ faster and faster: "meet-you → meet-chu → meetcha"! Your tongue meets halfway at /tʃ/!',
    elementaryExplanation:
      'Sound fusion! When T bumps into Y (you), they fuse into CH ("Nice to mee-cha!"). When D bumps into Y (you), they fuse into J ("Di-ja eat?")!',
    learnerExplanation:
      'Coalescent assimilation (palatalization) merges an alveolar consonant + palatal /j/ into a single postalveolar sound: /t/ + /j/ → /tʃ/ ("meet you, don’t you, nature, future"), /d/ + /j/ → /dʒ/ ("did you, could you, soldier"), /s/ + /j/ → /ʃ/ ("miss you, issue"), and /z/ + /j/ → /ʒ/ ("as you, measure"). Recognizing these 4 fusions unlocks real movies and ALT conversation!',
    jaSummary:
      'tやdの直後にyouの/j/が来ると、2つの音が合体して別の音になる「口蓋化」が起きます。t+y→ch（meet you→ミーチャ、don’t you→ドンチャ）、d+y→j（did you→ディジャ）。natureやpictureの中でchと読むのも実は同じ現象です！',
    linguisticExplanation:
      'Historical yod-coalescence (palatalization of /tj, dj, sj, zj/ → /tʃ, dʒ, ʃ, ʒ/) became lexicalized inside words ("nature, soldier, issue, measure") and remains active across word boundaries in connected English speech.',
    visualPattern: {
      label: '4 Sound Fusions (Palatalization)',
      tiles: [
        { text: 't + y → /tʃ/ (meetcha · nature)', role: 'stress' },
        { text: 'd + y → /dʒ/ (didja · soldier)', role: 'onset' },
        { text: 's + y → /ʃ/ (miss you · issue)', role: 'vowel' },
        { text: 'z + y → /ʒ/ (measure)', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'Nice to meet you.', note: 't + y fuses smoothly into /tʃ/ ("meetcha").' },
      { phrase: 'Did you go?', note: 'd + y fuses into /dʒ/ ("didja").' },
      { phrase: 'picture', note: 'Same t + /j/ fusion baked right into the word (/ˈpɪktʃɚ/)!' },
    ],
    whenOriginalIsCorrect: ['Knowing palatalization explains why "picture" and "nature" have a "ch" sound even though they are spelled with "t"!'],
    exceptionsAndVariations: ['In careful slow speech, speakers may keep /t/ and /j/ separate, but in everyday speech fusion is completely natural!'],
    thinkPrompt: 'When /d/ collides with /j/ in "Did you eat?", what fused sound do you often hear?',
    thinkOptions: [
      { id: 'a', label: '/dʒ/ ("Didja eat?")', isBest: true, verdictNote: 'Yes! Voiced /d/ + /j/ fuses into voiced /dʒ/.' },
      { id: 'b', label: '/k/', isBest: false, verdictNote: '/d/ + /j/ shifts toward the palate as /dʒ/, not /k/.' },
    ],
    transferPrompt: 'Why is the "t" in "nature" and "future" pronounced like "ch" (/tʃ/)?',
    transferOptions: [
      { id: 't1', label: 'Historical palatalization — /t/ fused with the /j/ sound before "u"!', isBest: true, verdictNote: 'Spot on! The exact same fusion that turns "meet you" into "meetcha"!' },
      { id: 't2', label: 'Because "t" always sounds like "ch"', isBest: false, verdictNote: 'Only when /t/ palatalizes before /j/ (nature, picture, future, statue)!' },
    ],
    relatedDiscoveryIds: ['mystery-assimilation-sound-neighbors', 'mystery-clusters-and-linking'],
    relatedSkillIds: ['skill-greetings-introductions', 'skill-everyday-dialogues'],
    relatedUnits: [{ gid: 'g7', uid: 'u0', reason: '"Nice to meet you!" and "Did you…?" are everyday JHS1 phrases.' }],
    sources: ['Roach: English Phonetics and Phonology', 'Wells: Accents of English'],
    sourceProvenance: {
      documentTitle: 'The Vowel Hexagonal,Assimilation,Palatalization',
      sectionHeading: 'Palatalization (Table of Palatalization & Coalescent Assimilation)',
      origin: 'direct_from_document',
      note: 'Transformed the Drive doc’s palatalization table (nature, soldier, issue, measure) and coalescent assimilation examples (don’tcha, didja).',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Have the class say "Nice to meet you" slowly, then naturally at full speed — ask who heard the hidden "ch" pop out!',
  },

  /* ==================== #77: WHY "IF I WERE A BIRD" USES PAST TENSE FOR IMAGINATION ==================== */
  {
    id: 'mystery-second-conditional-distance',
    number: 77,
    title: 'Not About Yesterday! Why "If I Were a Bird…" Uses Past Tense for Imagination',
    jaTitle: '過去じゃないのに過去形！？仮定法「If I were a bird…」の正体は「現実との距離」',
    emoji: '🕊️',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Hidden Grammar',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'If I were a bird, I would fly to you.',
    situation: 'A JHS3 student asks: "Wait — if I’m imagining RIGHT NOW, why do we use the PAST tense (had / were / would)?"',
    mysteryQuestion: 'Why does English use past-tense verb forms in "If I had a million yen…" and "If I were you…" when talking about NOW?',
    contextDescription:
      'Textbooks often say "past tense = past time", so the Second Conditional feels backwards! The real secret: in English, past tense marks DISTANCE — either distance in TIME (yesterday) OR distance from REALITY (imagination / "what-if" worlds)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Compare "If it rains, I will stay home" (real chance) vs. "If it rained, I would stay home" (imagined scenario) — the shift is REALITY, not time!',
    elementaryExplanation:
      'When you step into an imagination world ("If I were a bird…"), English puts on a special "make-believe" verb costume — the past form — to show it is NOT real right now!',
    learnerExplanation:
      'In the Second Conditional ("If + past simple, would + base verb"), the past form signals modal remoteness (psychological distance from reality, or irrealis mood), NOT past time. And "If I were…" preserves a rare fossil of the English subjunctive mood — native speakers often say "If I was…" casually, while "If I were…" remains standard in formal writing and JHS exams.',
    jaSummary:
      '「If I had… / If I were…」の過去形は「過去の時間」ではなく「現実からの距離（もし〜だったらという想像の世界）」を表すフィルター！また「If I were」のwereは英語にわずかに残る仮定法専用の歴史的な形（叙想法）です。',
    linguisticExplanation:
      'Modal remoteness (Huddleston & Pullum; Michael Lewis) uses preterite morphology to encode counterfactual/hypothetical distance rather than anteriority; irrealis "were" is the sole surviving distinct subjunctive past-be form in Modern English.',
    visualPattern: {
      label: 'Past Form = Distance (Time OR Reality!)',
      tiles: [
        { text: 'Real chance: If it rains, I will…', role: 'onset' },
        { text: 'vs.' },
        { text: 'Imagined world: If I were…, I would…', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'If I were a bird, I would fly.', note: 'Formal & exam-standard subjunctive "were" for an unreal present wish.' },
      { phrase: 'If I had more time, I would travel.', note: 'Past form "had" signals an unreal present situation.' },
      { phrase: 'If it rains tomorrow, I will stay home.', note: 'First conditional: real future possibility uses present + will.' },
    ],
    whenOriginalIsCorrect: ['Notice how "distance" also explains why "Could you…?" and "Would you…?" feel more polite than "Can you…?" — polite social distance!'],
    exceptionsAndVariations: ['In casual spoken English, many native speakers say "If I was you…", though "If I were you…" is preferred in formal English and school exams.'],
    thinkPrompt: 'In "If I had a million yen, I would travel the world", what time is the speaker imagining?',
    thinkOptions: [
      { id: 'a', label: 'The PRESENT or FUTURE (an imaginary "what-if" world — NOT yesterday!)', isBest: true, verdictNote: 'Yes! Past tense here marks distance from reality, not past time.' },
      { id: 'b', label: 'Something that actually happened last year', isBest: false, verdictNote: 'That would be real past time, not an imaginary conditional!' },
    ],
    transferPrompt: 'Why does "If I am a bird, I will fly" sound strange to English speakers?',
    transferOptions: [
      { id: 't1', label: 'Because "If I am… will" treats becoming a bird as a REAL possibility instead of imagination!', isBest: true, verdictNote: 'Spot on! Use "If I were a bird, I would fly" for an unreal imagination world.' },
      { id: 't2', label: 'Because "if" can never be used with "am"', isBest: false, verdictNote: '"If I am late, I will call you" is totally fine because being late is a real possibility!' },
    ],
    relatedDiscoveryIds: ['mystery-present-not-now', 'mystery-requests'],
    relatedSkillIds: ['skill-clauses-comparisons-passive'],
    relatedUnits: [{ gid: 'g9', uid: 'u6', reason: 'JHS3 New Horizon 3 Unit 6 teaches Second Conditional & "I wish I were…".' }],
    sources: ['Huddleston & Pullum: Cambridge Grammar of the English Language', 'Lewis: The English Verb'],
    sourceProvenance: {
      documentTitle: 'Conditionals',
      sectionHeading: 'Why Simple Past Tense? & "If I Were You…": the Second Conditional to Adolescent Minds',
      origin: 'direct_from_document',
      note: 'Transformed the Drive doc’s modal-remoteness insight, Socratic "If I am a bird" test, and subjunctive "were" history into an interactive JHS3 mystery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Ask the class: "If gravity stopped for 10 seconds, what would happen?" — let students feel how past tense opens a creative what-if world!',
  },

  /* ==================== #78: WHY DRIED GRAPES ARE "RAISINS" & DRIED PLUMS ARE "PRUNES" ==================== */
  {
    id: 'mystery-raisin-and-prune-history',
    number: 78,
    title: 'English Time Machine: Why Dried Grapes Are "Raisins", Not "Dried Grapes"!',
    jaTitle: '英語のタイムマシン：なぜ干しぶどうは「dried grape」ではなく「raisin」なの？',
    emoji: '🍇',
    theme: 'Regional Variation',
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'grape → raisin · plum → prune (but apple → dried apple!)',
    situation: 'We say "dried apple" and "dried mango" — so why do grapes and plums get completely separate words ("raisin" and "prune") when dried?',
    mysteryQuestion: 'How did medieval trade and Old French give English two totally different words for the fresh vs. dried forms of the same fruit?',
    contextDescription:
      'Long before refrigerators, grapes and plums were dried in the warm Mediterranean and shipped to cool northern Europe! In Old French, "raisin" actually meant FRESH grape and "prune" meant FRESH plum — but because English speakers mostly saw them DRIED from trade ships, those French names stuck to the dried fruits!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'In modern French, "raisin" STILL means a fresh grape! Why did English keep "raisin" only for the dried one?',
    elementaryExplanation:
      'History clue! Long ago, ships brought dried grapes from France to England. In French, "raisin" meant grape — so English used "raisin" for the dried ones and "grape" for the fresh ones!',
    learnerExplanation:
      'English vocabulary is a layered history museum. "Raisin" (Old French for grape) and "prune" (Old French/Latin for plum) arrived through medieval trade when dried fruits were prized non-perishable goods. Meanwhile, "grape" and "plum" became the standard words for the fresh fruits — a split similar to farm-animal vs. meat pairs (cow/beef, pig/pork) from English + French contact!',
    jaSummary:
      'dried apple・dried mangoと言うのに、ぶどうはraisin、すももはpruneと別の単語！実はフランス語でraisinは生のぶどう、pruneは生のすももの意味。中世の貿易で「干したもの」が先に広まったため、英語ではフランス語由来の語がドライフルーツ専用になったのです！',
    linguisticExplanation:
      'Semantic narrowing following Norman/Old French borrowing (parallel to cow/beef, sheep/mutton) created lexicalized dried-fruit terms for historically traded commodities, whereas later-imported fruits use transparent compositional phrases ("dried mango").',
    visualPattern: {
      label: 'Trade History Splits One Fruit Into Two Words!',
      tiles: [
        { text: 'Fresh: grape · plum', role: 'onset' },
        { text: '→' },
        { text: 'Dried (via Old French): raisin · prune', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'grapes', note: 'Fresh fruit (countable plural).' },
      { phrase: 'raisins', note: 'Dried grapes (from Old French "raisin" = grape!).' },
      { phrase: 'dried mango', note: 'Modern fruits use "dried + fruit" because no medieval trade word split them.' },
    ],
    whenOriginalIsCorrect: ['English also splits animals (Old English) vs. cooked meats (Old French): cow/beef, pig/pork, sheep/mutton!'],
    exceptionsAndVariations: ['In modern marketing, prune sellers sometimes write "dried plums" on packages — same fruit!'],
    thinkPrompt: 'What did the word "raisin" originally mean in Old French (and still means in French today)?',
    thinkOptions: [
      { id: 'a', label: 'A fresh grape! English narrowed it to "dried grape" because of medieval trade', isBest: true, verdictNote: 'Yes! Language carries centuries of food and trade history.' },
      { id: 'b', label: 'A kind of bread', isBest: false, verdictNote: 'Raisin bread has raisins in it, but "raisin" itself meant grape!' },
    ],
    transferPrompt: 'Why do we say "dried pineapple" instead of having a totally separate word like "raisin"?',
    transferOptions: [
      { id: 't1', label: 'Pineapples entered English-speaking diets much later and were not split by medieval Old French trade', isBest: true, verdictNote: 'Spot on! History and trade explain the difference.' },
      { id: 't2', label: 'Because pineapples cannot be dried', isBest: false, verdictNote: 'Dried pineapple is delicious — it just never got a separate medieval trade name!' },
    ],
    relatedDiscoveryIds: ['mystery-chicken', 'mystery-kiwifruit'],
    relatedSkillIds: ['skill-nouns-recognition'],
    relatedUnits: [{ gid: 'g3', uid: 'u5', reason: 'Fruits vocabulary (grapes, apples, bananas) in Grade 3 & Grade 6 world foods.' }],
    sources: ['Oxford English Dictionary (Etymology: raisin, prune)', 'Crystal: The Stories of English'],
    sourceProvenance: {
      documentTitle: 'Vocabulary',
      sectionHeading: 'Grapes (raisins) and plums (prunes)',
      origin: 'direct_from_document',
      note: 'Transformed the Drive doc’s historical trade & Old French borrowing explanation of raisin/prune vs. dried mango into an English Time Machine discovery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Ask students if they can guess ANY other English pairs where history gave us two words for the same thing (cow/beef, pig/pork)!',
  },

  /* ==================== #79: "CLASS" VS "CLASSROOM" & HIDDEN METONYMY ==================== */
  {
    id: 'mystery-classroom-is-noisy-metonymy',
    number: 79,
    title: 'Can a Room Be Noisy? "Class" vs. "Classroom" & Hidden Metonymy!',
    jaTitle: '部屋がうるさいってどういうこと？classとclassroomの「換喩（メトニミー）」',
    emoji: '🏫',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Context Changes Everything',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'The classroom is noisy.',
    situation: 'Walls, desks, and chalkboards cannot talk or shout — yet everyone understands "The classroom is noisy" and "The school decided to cancel the trip"!',
    mysteryQuestion: 'How is "Which class are you in?" different from "The classroom is noisy" — and what is metonymy?',
    contextDescription:
      'In English, "classroom" literally means the physical ROOM, while "class" can mean a group of students, a lesson, or a subject (polysemy). When we say "The classroom is noisy" or "The White House announced…", we use a PLACE to stand for the PEOPLE inside it — a superpower called METONYMY!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Does a wooden desk make noise, or do the STUDENTS inside the room make noise? PLACE → PEOPLE!',
    elementaryExplanation:
      'Walls can’t shout! When we say "The classroom is noisy" or "The whole school cheered!", we use the name of the PLACE to mean the PEOPLE inside it!',
    learnerExplanation:
      'Linguistics distinguishes two everyday meaning tools: (1) Polysemy — one word with several related literal senses ("class" = student group, lesson period, or course); (2) Metonymy — using one closely linked thing to stand for another within the same mental frame, such as PLACE → PEOPLE ("The classroom is noisy", "The school went on a trip", "The White House announced…").',
    jaSummary:
      '「class」は集団・授業など複数の意味を持つ多義語。「classroom」は物理的な部屋ですが、「The classroom is noisy」のように「場所」で「中の人々」を表す表現を「換喩（メトニミー）」と言います（例：The White House announced...）。',
    linguisticExplanation:
      'Frame Semantics (Fillmore) explains intra-frame metonymy (CONTAINER/PLACE FOR CONTENTS/PEOPLE: "classroom" → students, "kettle" → water in "the kettle is boiling") vs. lexical polysemy ("class").',
    visualPattern: {
      label: 'Metonymy Shortcut: PLACE → PEOPLE',
      tiles: [
        { text: 'The classroom (place)', role: 'onset' },
        { text: '→' },
        { text: 'the students inside (people)!', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'The classroom is noisy.', note: 'Metonymy: PLACE ("classroom") stands for PEOPLE (students).' },
      { phrase: 'Which class are you in?', note: 'Literal polysemous "class" = educational group.' },
      { phrase: 'The whole school cheered.', note: 'Metonymy: building/institution stands for everyone in it.' },
    ],
    whenOriginalIsCorrect: ['We use metonymy in Japanese too — like 「クラスが盛り上がった」 or 「日本が勝った」 (country → team)!'],
    exceptionsAndVariations: ['Another famous kitchen metonymy: "The kettle is boiling!" (the WATER inside is boiling, not the metal kettle!).'],
    thinkPrompt: 'In "The White House announced a new plan", what does "The White House" stand for?',
    thinkOptions: [
      { id: 'a', label: 'The US President and government officials working there (PLACE → PEOPLE metonymy)', isBest: true, verdictNote: 'Yes! A building cannot talk — the place stands for the people!' },
      { id: 'b', label: 'The white bricks of the building literally spoke', isBest: false, verdictNote: 'Haha, buildings cannot speak — that is classic metonymy!' },
    ],
    transferPrompt: 'Which sentence is another everyday example of metonymy (one linked thing standing for another)?',
    transferOptions: [
      { id: 't1', label: 'The kettle is boiling! (kettle → the water inside it)', isBest: true, verdictNote: 'Spot on! Container standing for contents.' },
      { id: 't2', label: 'My pencil is blue.', isBest: false, verdictNote: 'That is a direct literal description of the pencil’s color.' },
    ],
    relatedDiscoveryIds: ['mystery-school', 'mystery-hamburger'],
    relatedSkillIds: ['skill-nouns-recognition'],
    relatedUnits: [{ gid: 'g7', uid: 'u3', reason: 'New Horizon 1 Unit 3 "Our School" uses class, classroom, and school!' }],
    sources: ['Fillmore: Frame Semantics', 'Lakoff & Johnson: Metaphors We Live By'],
    sourceProvenance: {
      documentTitle: 'Vocabulary',
      sectionHeading: '"Class" vs. "Classroom" (When DOES Metonymy Happen Between These Two?)',
      origin: 'direct_from_document',
      note: 'Transformed the Drive doc’s Frame Semantics comparison of polysemous "class" vs. metonymic "classroom" into an interactive discovery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Ask students: "In Japanese, when you say 日本が勝った (Japan won), did the islands of Japan play soccer?" — instant metonymy aha moment!',
  },

  /* ==================== #80: ADVANCE VS ADVANCED ("HAPPY BIRTHDAY IN ADVANCE") ==================== */
  {
    id: 'mystery-advance-vs-advanced',
    number: 80,
    title: 'Why "Advanced Happy Birthday" Sounds Funny — "Advance" vs. "Advanced"!',
    jaTitle: '「Advanced Happy Birthday」はちょっと変？advanceとadvancedの違い',
    emoji: '🎂',
    theme: 'Collocations & Verbs',
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Junior High',
    challengeKind: 'compare_natural',
    originalExpression: 'Advanced happy birthday!',
    situation: 'You want to wish your friend a happy birthday one day early, so you write "Advanced happy birthday!" — why do native speakers chuckle?',
    mysteryQuestion: 'What is the difference between "advance" (before the time) and "advanced" (high-level / difficult)?',
    contextDescription:
      'One tiny letter "-d" completely shifts the meaning! "Advance" (noun/modifier) means BEFORE the scheduled time ("in advance", "advance notice", "advance ticket"). "Advanced" (adjective) means HIGH-LEVEL or COMPLEX ("advanced English", "advanced technology") — so "Advanced happy birthday" sounds like a difficult Level-99 birthday!',
    usageVerdict: 'grammatically_possible_unnatural',
    clueHint: 'Compare "an advanced math class" (hard/high-level) with "Thank you in advance!" (early / beforehand).',
    elementaryExplanation:
      '"In advance" = early / before the day ("Happy birthday in advance!"). "Advanced" = super high-level ("an advanced level game")! One tiny "-d" changes the whole meaning!',
    learnerExplanation:
      'Use "in advance" or pre-nominal "advance" for things done beforehand ("Happy early birthday!", "Happy birthday in advance!", "advance booking", "advance warning"). Reserve "advanced" (with -d) for things that are complex, developed, or high-level ("advanced English class", "advanced robotics").',
    jaSummary:
      '「advance」は「事前の・前もって」（in advance / advance notice）、「advanced」は「上級の・高度な」（advanced class / advanced technology）。早めの誕生日祝いなら「Happy birthday in advance!」または「Happy early birthday!」が自然です！',
    linguisticExplanation:
      'Past-participial adjective "advanced" lexicalized the sense "far along in development/difficulty", whereas noun-attributive "advance" retained the temporal sense "ahead of time".',
    visualPattern: {
      label: 'One Tiny "-d" Changes the Meaning!',
      tiles: [
        { text: 'advance = BEFORE time (in advance)', role: 'onset' },
        { text: 'vs.' },
        { text: 'advance[d] = HIGH-LEVEL (advanced class)', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'Happy birthday in advance!', note: 'Natural way to say it before the actual birthday.' },
      { phrase: 'Happy early birthday!', note: 'Even warmer and super common in everyday English.' },
      { phrase: 'Thank you in advance.', note: 'Classic polite expression in emails and messages.' },
    ],
    whenOriginalIsCorrect: ['Only if you are joking about a super-high-tech "Level 99" birthday party!'],
    exceptionsAndVariations: ['"Advance" is also a verb meaning "to move forward" ("The team advanced to the finals!").'],
    thinkPrompt: 'You want to thank your teacher BEFORE they help you. Which phrase is natural?',
    thinkOptions: [
      { id: 'a', label: 'Thank you in advance!', isBest: true, verdictNote: 'Yes! "in advance" = ahead of time.' },
      { id: 'b', label: 'Thank you in advanced!', isBest: false, verdictNote: 'No "-d" in the phrase "in advance"!' },
    ],
    transferPrompt: 'Which sentence uses "advanced" (with -d) correctly?',
    transferOptions: [
      { id: 't1', label: 'She is taking an advanced English class.', isBest: true, verdictNote: 'Spot on! "advanced" describes a high-level or complex course.' },
      { id: 't2', label: 'Please give me an advanced warning.', isBest: false, verdictNote: 'For a warning ahead of time, say "advance warning" (no -d)!' },
    ],
    relatedDiscoveryIds: ['mystery-every-day-vs-everyday', 'mystery-homophone-twins'],
    relatedSkillIds: ['skill-register-politeness'],
    relatedUnits: [{ gid: 'g5', uid: 'u2', reason: 'Birthdays ("When is your birthday?") and polite messages.' }],
    sources: ['Merriam-Webster Dictionary (advance vs. advanced)', 'Oxford Learner’s Dictionary'],
    sourceProvenance: {
      documentTitle: 'Vocabulary',
      sectionHeading: 'Advance and Advanced (Common Mistakes to Avoid)',
      origin: 'direct_from_document',
      note: 'Transformed the Drive doc’s "Happy birthday in advance" vs. "advanced class" contrast into an interactive vocabulary mystery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Ask students what an "Advanced Birthday" would look like — maybe a birthday cake with calculus equations on it! Then practice "Happy early birthday!"',
  },

  /* ==================== #81: DECLARATIVE QUESTIONS VS INTERROGATIVE & TAG QUESTIONS ==================== */
  {
    id: 'mystery-declarative-vs-tag-questions',
    number: 81,
    title: '"You’re Leaving Already?" — How Voice Pitch Turns a Statement Into a Question!',
    jaTitle: '語順を変えない疑問文！？「You’re leaving already?」の驚きと確認のニュアンス',
    emoji: '😲',
    theme: 'Requests & Politeness',
    explorerCategory: 'Context Changes Everything',
    gradeLevel: 'Junior High',
    challengeKind: 'situation_choice',
    originalExpression: 'You’re leaving already?',
    situation: 'Textbooks teach us to flip the verb for questions ("Are you leaving?") — yet in movies, people constantly ask "You’re leaving already?" without flipping anything!',
    mysteryQuestion: 'When is a statement-order question ("You’re leaving already?") natural — and how does it differ from "Are you leaving?" and tag questions?',
    contextDescription:
      'English has THREE ways to ask a Yes/No question, each with a different feeling: (1) Neutral Interrogative ("Are you leaving?") — simply asking for information; (2) Declarative Question ("You’re leaving already?↗") — statement word order + rising voice to show SURPRISE or double-check something you just noticed; (3) Tag Question ("You’re leaving, aren’t you?") — seeking confirmation!',
    usageVerdict: 'formal_vs_informal',
    clueHint: 'Imagine your friend stands up with their backpack 10 minutes into a party: "You’re leaving ALREADY?↗"',
    elementaryExplanation:
      'Usually English flips words for questions ("Are you ready?"). But when you are SURPRISED, you can keep normal order and lift your voice up at the end: "You ate ALL the cookies?↗"',
    learnerExplanation:
      'A declarative question keeps statement word order (Subject + Verb) and uses rising intonation to express surprise, disbelief, or quick confirmation of an assumption ("You’re going tonight?↗", "You broke it again?↗"). By contrast, inverted interrogatives ("Are you going tonight?") are neutral information-seeking questions, and tag questions ("You’re going, aren’t you?") explicitly invite agreement.',
    jaSummary:
      '疑問文は通常「Are you…?」と語順をひっくり返しますが、会話で驚きや確認を表すときは肯定文の語順のまま語尾を上げる「平叙疑問文（You’re leaving already?↗）」がよく使われます！付加疑問文（…, aren’t you?）は同意・確認を明確に求める形です。',
    linguisticExplanation:
      'Declarative questions (Gunlogson 2002) carry speaker bias/presupposition — they are felicitous only when context already suggests the proposition is true, unlike neutral polar interrogatives.',
    visualPattern: {
      label: '3 Question Feelings',
      tiles: [
        { text: 'Neutral: Are you leaving?', role: 'consonant' },
        { text: 'Surprised: You’re leaving? ↗', role: 'stress' },
        { text: 'Confirming: You’re leaving, aren’t you?', role: 'onset' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'Are you leaving already?', note: 'Standard neutral interrogative question.' },
      { phrase: 'You’re leaving already?', note: 'Declarative question — expresses surprise or disbelief!' },
      { phrase: 'You’re coming to the party, aren’t you?', note: 'Tag question — seeks confirmation/agreement.' },
    ],
    whenOriginalIsCorrect: ['Use declarative questions naturally in spoken English when reacting with surprise — use standard inversion on formal grammar tests!'],
    exceptionsAndVariations: ['Echo questions repeat what someone just said with rising pitch: "We have a test tomorrow?"'],
    thinkPrompt: 'You see your friend holding 5 ice-cream cones and feel totally surprised. Which question best captures your surprise?',
    thinkOptions: [
      { id: 'a', label: '"You’re going to eat all five?↗" (Declarative question)', isBest: true, verdictNote: 'Yes! Keeping statement order with rising pitch expresses instant surprise.' },
      { id: 'b', label: '"What time does the ice-cream shop open?"', isBest: false, verdictNote: 'That is an information Wh-question, not a surprised reaction.' },
    ],
    transferPrompt: 'What is the main difference between "You’re going to the party?" and "You’re going to the party, aren’t you?"',
    transferOptions: [
      { id: 't1', label: 'The first uses rising intonation alone (declarative question); the second adds a reversed tag ("aren’t you?") to explicitly ask for confirmation', isBest: true, verdictNote: 'Spot on!' },
      { id: 't2', label: 'The first one is always a grammar mistake', isBest: false, verdictNote: 'Declarative questions are completely grammatical in natural English!' },
    ],
    relatedDiscoveryIds: ['mystery-yes-no-logic', 'mystery-requests'],
    relatedSkillIds: ['skill-asking-questions'],
    relatedUnits: [{ gid: 'g8', uid: 'u0', reason: 'Natural conversational reactions and questions in JHS.' }],
    sources: ['Gunlogson: True to Form (Declarative Questions)', 'Swan: Practical English Usage'],
    sourceProvenance: {
      documentTitle: 'Questions,Discourse Markers',
      sectionHeading: 'The Art of Asking: Declarative Questions, Tag Questions & Declarative vs. Interrogative Questions',
      origin: 'direct_from_document',
      note: 'Transformed the Drive doc’s contrast of declarative questions, neutral interrogatives, and tag questions into an interactive tone-and-intent mystery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Have pairs act out "You ate all the pizza?↗" (shocked) vs. "Did you eat the pizza?" (calm detective) and hear the instant mood change!',
  },

  /* ==================== #82: HOMOPHONE TWINS (COMPLEMENTARY/COMPLIMENTARY, FOREWORD/FORWARD) ==================== */
  {
    id: 'mystery-homophone-twins',
    number: 82,
    title: 'Identical Sound, Secret Spelling Clue: "Complementary / Complimentary" & "Foreword / Forward"!',
    jaTitle: '音はまったく同じ！つづりの1文字に意味のヒントがある同音異義語',
    emoji: '👯',
    theme: 'Spelling Patterns',
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Junior High',
    challengeKind: 'spot_difference',
    originalExpression: 'complementary vs. complimentary · foreword vs. forward',
    situation: 'They sound 100% IDENTICAL when spoken — yet changing ONE single letter changes "free breakfast" into "matching colors"!',
    mysteryQuestion: 'How do tiny spelling clues inside English homophones reveal their exact meanings?',
    contextDescription:
      'English homophones sound identical, but their spellings often hide built-in clues! Look closely: "complEmentary" has an E like "complEte" (things that complete each other, like blue & orange). "complImentary" has an I like "I like it!" (praise, or a FREE hotel breakfast!). And "fore-WORD" is the WORD that comes BEFORE a book, while "forWARD" is a direction!',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Spot the hidden word inside each spelling: complEte → complEmentary · fore + WORD → foreword!',
    elementaryExplanation:
      'Some English words sound identical, but their spelling hides a secret picture! "Fore-WORD" = the words at the start of a book. "For-WARD" = walking ahead!',
    learnerExplanation:
      'Homophones share identical pronunciation while preserving distinct etymological spellings: (1) "complementary" (from complete: enhancing each other) vs. "complimentary" (from compliment: praising, or given free of charge — "a complimentary breakfast"); (2) "foreword" (fore + word: book introduction) vs. "forward" (direction ahead); (3) "discreet" (careful/quiet) vs. "discrete" (separate — notice the "t" separates the two "e"s!).',
    jaSummary:
      '発音は全く同じでも、つづりに意味のヒントがかくれている同音異義語！complEmentary（補完する＝complEteのE）vs complImentary（ほめる・無料の）、foreWORD（本のまえがき＝前のWORD）vs forWARD（前方へ）！',
    linguisticExplanation:
      'English’s morphophonemic orthography intentionally distinguishes homophones via etymological and morphological spelling cues (fore+word vs. for+ward), aiding silent reading speed.',
    visualPattern: {
      label: 'Hidden Meaning Clues Inside the Spelling!',
      tiles: [
        { text: 'compl[E]mentary = compl[E]te', role: 'onset' },
        { text: 'compl[I]mentary = praise / FREE', role: 'stress' },
        { text: 'fore[WORD] = book intro', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'a complimentary breakfast', note: 'With "i" — provided free of charge (or praising).' },
      { phrase: 'complementary colors', note: 'With "e" — completing/enhancing each other.' },
      { phrase: 'Look forward to it!', note: '"forward" = direction ahead (not "foreword").' },
    ],
    whenOriginalIsCorrect: ['Fun trick for "discreet" vs. "discrete": in "discr-e-t-e", the letter "t" literally SEPARATES the two "e"s (= separate/distinct)!'],
    exceptionsAndVariations: ['Simple everyday homophones work the same way: "hear" has "EAR" right inside it!'],
    thinkPrompt: 'A hotel sign says "Free breakfast included!" Which spelling means "free of charge"?',
    thinkOptions: [
      { id: 'a', label: 'complimentary breakfast (with "i")', isBest: true, verdictNote: 'Yes! Complimentary = praising OR given free.' },
      { id: 'b', label: 'complementary breakfast (with "e")', isBest: false, verdictNote: '"complementary" (with "e" like "complete") means matching/completing each other.' },
    ],
    transferPrompt: 'Which spelling refers to the short introductory section at the beginning of a book?',
    transferOptions: [
      { id: 't1', label: 'foreword (fore + word = the word before the book!)', isBest: true, verdictNote: 'Spot on! "forward" is the direction ahead.' },
      { id: 't2', label: 'forward', isBest: false, verdictNote: '"forward" means moving ahead ("step forward", "look forward to").' },
    ],
    relatedDiscoveryIds: ['mystery-advance-vs-advanced', 'mystery-every-day-vs-everyday'],
    relatedSkillIds: ['skill-nouns-recognition'],
    relatedUnits: [{ gid: 'g8', uid: 'u1', reason: 'Travel & hotel vocabulary ("complimentary", "look forward to").' }],
    sources: ['Oxford Learner’s Dictionary', 'Merriam-Webster Usage Notes'],
    sourceProvenance: {
      documentTitle: 'Vocabulary',
      sectionHeading: 'Complementary and complimentary, Discreet and Discrete, Foreword',
      origin: 'direct_from_document',
      note: 'Combined three homophone pairs from the Drive Vocabulary doc into a single high-value spelling-clue discovery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Challenge students to find hidden meaning clues inside spellings: "hEAR" (ear!), "foreWORD" (word!), "complEte → complEmentary"!',
  },

  /* ==================== #83: WATCH ONE SENTENCE GROW FROM G3 TO G9 (THE GRAMMAR WEB) ==================== */
  {
    id: 'mystery-how-one-cat-grows-up',
    number: 83,
    title: 'Watch One Cat Grow Up! How Grade 3 "I Like Cats." Becomes Grade 9 Grammar',
    jaTitle: '1匹のネコでわかる英語の成長：小3「I like cats.」が中3の長い文になるまで！',
    emoji: '🐈',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Hidden Grammar',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'I like cats. → I like cats that are yellow.',
    situation: 'Junior high grammar looks scary and huge — until you realize EVERY Grade 9 sentence is just Grade 3 & Grade 4 building blocks snapped together!',
    mysteryQuestion: 'How do Grade 9 structures like Relative Clauses, Passive Voice, and Present Perfect grow directly out of Grade 3 "I like cats." and "It is a cat."?',
    contextDescription:
      'Look at the Tsukuba Grammar Web: Grade 3 gives you just TWO bedrock bricks — "It is a cat" (Be-verb) and "I like cats" (Present simple). Stack "want + to" in Grade 5 ("I want to see the cat"), add "be + -ing" in Grade 7 ("I am watching the cat"), flip it in Grade 8 ("The cat is loved by everyone"), and attach a relative clause in Grade 9 ("I like cats that are yellow")!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Break "I like cats that are yellow" in half: Brick 1 = "I like cats" (G3) + Brick 2 = "They are yellow" (G3)!',
    elementaryExplanation:
      'Big Junior High sentences are NOT scary monsters — they are just two Grade 3 sentences snapped together with a bridge word like "that" or "because"!',
    learnerExplanation:
      'Every advanced JHS grammar pattern decomposes into elementary bedrock structures: Present Continuous = Be-verb (G3) + verb-ing; Present Perfect = have (G4) + past participle (G7); Relative Clause ("I like cats that are yellow.") = Present simple (G3) + Adjective (G3) linked by "that"; Passive Voice ("The cat is loved by everyone.") = Be-verb (G3) + past participle (G7). If a long sentence feels hard, break it back down to its Grade 3 core!',
    jaSummary:
      '中学の難しい文法も、実は小3の「Be動詞（It is a cat）」と「一般動詞（I like cats）」の組み合わせ！「I like cats that are yellow.」も小3の2文をthatでつないだだけ。長い文を見たら、土台のシンプルな文に分解するのが最強のコツです！',
    linguisticExplanation:
      'Dependency-based curriculum mapping demonstrates recursive compositionality: complex clauses (relatives, passives, causatives, conditionals) recursively combine finite foundational clause nuclei taught in Grades 3–5.',
    visualPattern: {
      label: 'One Cat Growing From Grade 3 → Grade 9',
      tiles: [
        { text: 'G3: I like cats.', role: 'onset' },
        { text: '→' },
        { text: 'G5: I want to see the cat.', role: 'vowel' },
        { text: '→' },
        { text: 'G8: The cat is loved.', role: 'rime' },
        { text: '→' },
        { text: 'G9: I like cats that are yellow.', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'I like cats.', note: 'Grade 3 bedrock: Present simple.' },
      { phrase: 'I want to see the cat.', note: 'Grade 5: want + to-infinitive.' },
      { phrase: 'I like cats that are yellow.', note: 'Grade 9: two Grade 3 ideas joined with "that"!' },
    ],
    whenOriginalIsCorrect: ['Whenever a JHS sentence looks confusing, ask: "What is the tiny Grade 3 sentence hiding inside this?"'],
    exceptionsAndVariations: ['Even Grade 9 reduced relative clauses ("The cat sleeping there is mine.") shrink directly from "The cat (that is) sleeping there"!'],
    thinkPrompt: 'Which two Grade 3 bedrock sentences are hiding inside the Grade 9 sentence "I like cats that are yellow."?',
    thinkOptions: [
      { id: 'a', label: '"I like cats." + "(The cats) are yellow."', isBest: true, verdictNote: 'Yes! Grade 9 relative clauses just snap two Grade 3 ideas together!' },
      { id: 'b', label: 'A completely brand-new grammar system with no connection to Grade 3', isBest: false, verdictNote: 'Every JHS structure builds directly on Grade 3–5 foundations!' },
    ],
    transferPrompt: 'What two earlier bricks combine to form Grade 9 Present Perfect ("I have seen the cat.")?',
    transferOptions: [
      { id: 't1', label: '"have" (Grade 4) + Past Participle "seen" (Grade 7)', isBest: true, verdictNote: 'Spot on! You already know both pieces!' },
      { id: 't2', label: '"do" + "-ing"', isBest: false, verdictNote: 'Present Perfect always pairs have/has with the past participle (V3).' },
    ],
    relatedDiscoveryIds: ['mystery-present-not-now', 'mystery-second-conditional-distance'],
    relatedSkillIds: ['skill-clauses-comparisons-passive', 'skill-past-future-perfect'],
    relatedUnits: [{ gid: 'g9', uid: 'u5', reason: 'New Horizon 3 Unit 5 builds relative clauses right on top of elementary cores.' }],
    sources: ['Tsukuba English Grammar Web (Grades 3–9)', 'MEXT Elementary & Junior High Course of Study'],
    sourceProvenance: {
      documentTitle: 'Images/grammar_web_examples.png & grammar_web_foundations.png',
      sectionHeading: 'Grammar Web with Model Sentences — watch one cat grow up',
      origin: 'direct_from_document',
      note: 'Directly inspected the two Drive PNG diagrams and transformed the "watch one cat grow up" G3→G9 dependency chain into an empowering student discovery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Start with "I like cats." on the board and let students add one grade-level upgrade at a time (G4 → G5 → G6 → G7 → G8 → G9)!',
  },

  /* ==================== #84: SPEAKING IN CHUNKS (HOLISTIC LANGUAGE PROCESSING) ==================== */
  {
    id: 'mystery-chunks-real-fluency',
    number: 84,
    title: 'The Secret of Smooth Speakers: Speak in "Chunks", Not One Word at a Time!',
    jaTitle: 'スラスラ話せる人の秘密：1語ずつではなく「チャンク（かたまり）」で使う！',
    emoji: '🧩',
    theme: 'Requests & Politeness',
    explorerCategory: 'Everyday English',
    gradeLevel: 'Both',
    challengeKind: 'situation_choice',
    originalExpression: 'I think that… · How about…? · That’s why… · What do you mean?',
    situation: 'Why do fluent speakers sound fast and relaxed even when they are still thinking about what to say next?',
    mysteryQuestion: 'How do ready-made "language chunks" help both elementary and junior-high learners speak twice as smoothly?',
    contextDescription:
      'Fluent speakers do NOT build every sentence from scratch one word at a time! Their brains store ready-made "chunks" (prefabricated phrases) like "I’d like to…", "How about…?", "That’s interesting!", "What do you mean?", and "I’ve never been to…". Saying the chunk buys your brain 2 extra seconds to pick the final word!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Notice how "How about ___?" or "I think ___." lets you plug in ANY topic in half a second!',
    elementaryExplanation:
      'Think of chunks like ready-made train tracks! Learn whole friendly pieces like "Me too!", "Really?", "I’d like…", and "How about…?" — then just drop your word at the end!',
    learnerExplanation:
      'Holistic / formulaic language processing (chunking) reduces cognitive load during live speaking. Instead of assembling grammar rules word-by-word under pressure, storing high-frequency JHS/ES chunks ("I think (that)…", "I agree with you because…", "How about -ing?", "That’s why…", "Could you say that again?", "Let me tell you about…") frees working memory for your actual ideas.',
    jaSummary:
      '英語をスラスラ話せる人は、1語ずつ文法を組み立てているのではなく「I think that…」「How about…?」「That’s why…」「What do you mean?」などの決まり文句（チャンク）をかたまりで覚えています。まずチャンクを口に出すだけで会話がぐっと楽になります！',
    linguisticExplanation:
      'Usage-based SLA research (Ellis; Conti’s EPI; Wray’s formulaic sequences) demonstrates that fluent L2 speech relies heavily on multi-word chunks retrieved as single units, later analyzed into productive grammar schemas.',
    visualPattern: {
      label: 'Plug-and-Play Fluency Chunks',
      tiles: [
        { text: 'I think (that) ___', role: 'onset' },
        { text: 'How about ___?', role: 'vowel' },
        { text: 'That’s why ___', role: 'rime' },
        { text: 'What do you mean?', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'What do you mean?', note: 'Lifesaver chunk when you need clarification in conversation.' },
      { phrase: 'That’s interesting!', note: 'Warm reaction chunk that keeps a dialogue flowing.' },
      { phrase: 'I’d like to be a teacher.', note: '"I’d like to…" works for almost any future dream or wish.' },
    ],
    whenOriginalIsCorrect: ['Learning chunks early in elementary school directly powers JHS discussions and presentations!'],
    exceptionsAndVariations: ['Reaction chunks ("Really?", "Me too!", "Sounds great!") are the fastest way to sound natural in pair work!'],
    thinkPrompt: 'You didn’t quite understand your partner’s idea in an English discussion. Which ready-made chunk keeps the conversation going smoothly?',
    thinkOptions: [
      { id: 'a', label: '"What do you mean?" or "Could you say that again?"', isBest: true, verdictNote: 'Yes! Clarification chunks show active listening and keep English flowing.' },
      { id: 'b', label: 'Stay completely silent until the bell rings', isBest: false, verdictNote: 'One tiny chunk like "Sorry? One more time?" saves the whole conversation!' },
    ],
    transferPrompt: 'Which chunk cleanly connects a cause ("I studied hard.") to its result ("I passed.")?',
    transferOptions: [
      { id: 't1', label: '"That’s why…" ("I studied hard. That’s why I passed.")', isBest: true, verdictNote: 'Spot on! "That’s why…" is one of the top 10 JHS speaking chunks.' },
      { id: 't2', label: '"Nice to meet you."', isBest: false, verdictNote: '"Nice to meet you" is a greeting chunk, not a reason connector.' },
    ],
    relatedDiscoveryIds: ['mystery-weak-forms-reduced-speech', 'mystery-how-one-cat-grows-up'],
    relatedSkillIds: ['skill-everyday-dialogues', 'skill-reasons-presentations'],
    relatedUnits: [{ gid: 'g5', uid: 'talk', reason: 'New Horizon 5 & 6 Talk Tools explicitly build conversational chunks!' }],
    sources: ['Wray: Formulaic Language and the Lexicon', 'Conti: Extensive Processing Instruction (EPI)'],
    sourceProvenance: {
      documentTitle: 'Claude Daily Digest/Daily digest',
      sectionHeading: 'Topic 3: Holistic Language Processing (Ten Common Chunks in JHS)',
      origin: 'direct_from_document',
      note: 'Transformed the previously-unparsed Claude Daily Digest chunking framework and 10 JHS chunks table into a student-facing fluency mystery.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Post 4 "Lifesaver Chunks" on the classroom wall ("Really?", "Me too!", "What do you mean?", "That’s why…") and award 1 point every time a student uses one naturally!',
  },
];
