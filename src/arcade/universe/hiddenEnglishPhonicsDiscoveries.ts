/* 🔬 Hidden English Phonics Expansion — Part 1 (Mysteries #33–#50)
   Covers:
   - Phonological & Phonemic Awareness (#33–#39)
   - Onset & Rime (#40–#43)
   - Consonant Workshop (#44–#49)
   - Vowel Lab Intro (#50)
   Written as original classroom explanations informed by UFLI Foundations, IES Foundational Reading Skills,
   Reading Rockets, and UK DfE Letters and Sounds. Respects Japanese learners and distinguishes letters
   (graphemes) from sounds (phonemes). */

import type { HiddenDiscovery } from './hiddenEnglishData';

export const PHONICS_DISCOVERIES_PART1: readonly HiddenDiscovery[] = [
  /* ==================== #33: PHONOLOGICAL VS PHONEMIC AWARENESS ==================== */
  {
    id: 'mystery-phonological-vs-phonemic',
    number: 33,
    title: 'Big Sound Chunks vs. Tiny Individual Sounds',
    jaTitle: '音のかたまり（音韻意識）と1つ1つの音（音素意識）',
    emoji: '🎧',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Phonological Awareness',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'sunshine',
    situation: 'You can clap "sun-shine" (2 syllables) OR stretch it into 6 tiny sounds: /s/-/ʌ/-/n/-/ʃ/-/aɪ/-/n/.',
    mysteryQuestion: 'What is the difference between hearing big sound chunks (rhymes, syllables) and hearing every single tiny sound?',
    contextDescription:
      'Learning to read English starts with your EARS before your eyes! Hearing big chunks (words, rhymes, syllables, onset-rime) is phonological awareness; hearing and moving individual sounds (phonemes) is phonemic awareness.',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Think of a big umbrella: rhymes, syllables, and onset-rime are under the big umbrella, and tiny single sounds are the sharpest skill inside it.',
    elementaryExplanation:
      'Phonological awareness = noticing ANY sound chunk in spoken words (rhymes like cat/hat, claps like ba-na-na). Phonemic awareness = zooming all the way in to hear EVERY single tiny sound (/k/ /æ/ /t/)!',
    learnerExplanation:
      'Phonological awareness is the broad ability to notice and play with spoken sound units of any size — sentences, words, rhymes, syllables, and onset-rime. Phonemic awareness is the most specific skill inside it: noticing, blending, segmenting, and changing individual phonemes (the smallest sounds that change word meaning).',
    jaSummary:
      '「音韻意識（Phonological Awareness）」は韻・音節など音の大きなかたまりを聞き取る力。「音素意識（Phonemic Awareness）」はその中でも最小の音（/k/ /æ/ /t/など）を聞き分けて操作する力です。',
    linguisticExplanation:
      'Reading research (IES Practice Guide; Reading Rockets) distinguishes phonological awareness (an umbrella covering word, syllable, onset-rime, and phoneme levels) from phonemic awareness (strictly the individual phoneme level, which most directly supports decoding and spelling in alphabetic orthographies).',
    visualPattern: {
      label: 'Zooming from Big Chunks → Tiny Phonemes',
      tiles: [
        { text: 'sun · shine (2 syllables)', role: 'onset' },
        { text: '→' },
        { text: '/s/', role: 'consonant' },
        { text: '/ʌ/', role: 'vowel' },
        { text: '/n/', role: 'consonant' },
        { text: '/ʃ/', role: 'consonant' },
        { text: '/aɪ/', role: 'vowel' },
        { text: '/n/', role: 'consonant' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'sunshine', note: '2 syllables (sun-shine), 6 phonemes (/s-ʌ-n-ʃ-aɪ-n/).' },
      { phrase: 'cat', note: '1 syllable, 3 phonemes (/k-æ-t/).' },
      { phrase: 'banana', note: '3 syllables (ba-na-na), 6 phonemes.' },
    ],
    whenOriginalIsCorrect: ['Both syllable clapping and phoneme stretching are valuable ear-training skills at different stages.'],
    exceptionsAndVariations: ['Phonological awareness works completely with spoken sound — you can practise it with your eyes closed!'],
    thinkPrompt: 'Which task is specifically PHONEMIC awareness (working with single phonemes)?',
    thinkOptions: [
      { id: 'a', label: 'Clapping the 3 syllables in "el-e-phant"', isBest: false, verdictNote: 'Clapping syllables is phonological awareness at the syllable level.' },
      { id: 'b', label: 'Saying the 3 individual sounds in "cat": /k/ – /æ/ – /t/', isBest: true, verdictNote: 'Yes! Isolating and segmenting individual phonemes is phonemic awareness.' },
    ],
    transferPrompt: 'Which skill is the broader umbrella that includes rhyming, syllables, onset-rime, AND individual sounds?',
    transferOptions: [
      { id: 't1', label: 'Phonological awareness', isBest: true, verdictNote: 'Correct! Phonological awareness is the umbrella; phonemic awareness is its finest-grained level.' },
      { id: 't2', label: 'Alphabetical order', isBest: false, verdictNote: 'Alphabetical order is about letter sequence, not spoken sound structure.' },
    ],
    relatedDiscoveryIds: ['mystery-letters-vs-sounds', 'mystery-onset-and-rime'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u6', reason: 'ALPHABET and early sound-letter awareness.' }],
    sources: ['IES Practice Guide: Foundational Skills to Support Reading', 'Reading Rockets: Phonological & Phonemic Awareness'],
    reviewStatus: 'verified',
    classroomPrompt: 'Have students close their eyes. Clap "ba-na-na" (syllables), then hold up 3 fingers for /k/-/æ/-/t/ (phonemes).',
  },

  /* ==================== #34: LETTERS VS SOUNDS (COUNTING PHONEMES) ==================== */
  {
    id: 'mystery-letters-vs-sounds',
    number: 34,
    title: 'Letters vs. Sounds: Why "Ship" Has 4 Letters but Only 3 Sounds!',
    jaTitle: '文字の数と音の数はちがう！「ship」は4文字なのに音は3つ',
    emoji: '🔢',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Phonological Awareness',
    gradeLevel: 'Elementary',
    challengeKind: 'spot_difference',
    originalExpression: 'ship',
    situation: 'A student counts the letters in "ship" (s-h-i-p = 4) and expects 4 separate sounds.',
    mysteryQuestion: 'Why does "ship" have 4 letters, yet only 3 spoken sounds?',
    contextDescription:
      'In Japanese hiragana, one character usually equals one beat (mora). In English, 2 or 3 letters often team up as one grapheme to spell a SINGLE sound (phoneme)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say "ship" slowly: /ʃ/ – /ɪ/ – /p/. Do you say /s/ and /h/ separately, or one quiet "sh" sound?',
    elementaryExplanation:
      'Letters are what you SEE (graphemes). Sounds are what you HEAR (phonemes). In "ship", S + H work together to make ONE sound /ʃ/, so s-h-i-p = 4 letters, 3 sounds!',
    learnerExplanation:
      'A letter (or letter team) on the page is a grapheme; a spoken unit of sound is a phoneme. English has 26 letters but about 44 phonemes, so letter teams like "sh", "ch", "ee", and "igh" represent single sounds. Always count sounds with your ears, not your eyes!',
    jaSummary:
      '「文字（つづり）」と「音（音素）」の数は一致しません。shipは4文字ですが、shで1つの音/ʃ/を作るので音は3つ（/ʃ/・/ɪ/・/p/）です。目でなく耳で数えましょう。',
    linguisticExplanation:
      'English orthography is morphophonemic rather than strictly 1-to-1 phonemic. Single phonemes can be spelled by 1–4 letters (graphemes), while single letters like "x" (/ks/) can represent two phonemes.',
    visualPattern: {
      label: 'Sound Boxes (Elkonin Boxes) for "ship" (4 letters → 3 sounds)',
      tiles: [
        { text: 'sh (/ʃ/)', role: 'consonant' },
        { text: 'i (/ɪ/)', role: 'vowel' },
        { text: 'p (/p/)', role: 'consonant' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'ship', note: '4 letters, 3 sounds: /ʃ/ – /ɪ/ – /p/.' },
      { phrase: 'fish', note: '4 letters, 3 sounds: /f/ – /ɪ/ – /ʃ/.' },
      { phrase: 'duck', note: '4 letters, 3 sounds: /d/ – /ʌ/ – /k/.' },
    ],
    whenOriginalIsCorrect: ['Always distinguish letter count from phoneme count when tapping out words.'],
    exceptionsAndVariations: ['The letter "x" in "box" does the opposite: 3 letters (b-o-x), 4 sounds (/b/-/ɑ/-/k/-/s/)!'],
    thinkPrompt: 'How many spoken SOUNDS (phonemes) are in the word "fish"?',
    thinkOptions: [
      { id: 'a', label: '3 sounds: /f/ – /ɪ/ – /ʃ/', isBest: true, verdictNote: 'Spot on! "sh" spells one single sound /ʃ/.' },
      { id: 'b', label: '4 sounds: /f/ – /ɪ/ – /s/ – /h/', isBest: false, verdictNote: 'We do not pronounce /s/ and /h/ separately in "fish".' },
    ],
    transferPrompt: 'How many spoken sounds are in "duck" (d-u-c-k)?',
    transferOptions: [
      { id: 't1', label: '3 sounds: /d/ – /ʌ/ – /k/', isBest: true, verdictNote: 'Correct! "ck" teams up to spell one /k/ sound.' },
      { id: 't2', label: '4 sounds', isBest: false, verdictNote: '"c" and "k" do not make two separate /k/ sounds here.' },
    ],
    relatedDiscoveryIds: ['mystery-blends-vs-digraphs', 'mystery-phoneme-blending-segmenting'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u6', reason: 'Connecting alphabet letters to spoken sounds.' }],
    sources: ['UFLI Foundations: Grapheme-Phoneme Correspondence', 'UK DfE Letters and Sounds'],
    reviewStatus: 'verified',
    classroomPrompt: 'Draw 3 empty boxes on the board and ask students how 4 letters ("s-h-i-p") can fit inside just 3 sound boxes!',
  },

  /* ==================== #35: RHYMING WORDS ==================== */
  {
    id: 'mystery-rhyming-words',
    number: 35,
    title: 'Rhyming Words: Why Do "Cat", "Hat", and "Bat" Match?',
    jaTitle: '韻をふむ言葉（ライム）：cat・hat・batがそろう理由',
    emoji: '🎵',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Phonological Awareness',
    gradeLevel: 'Elementary',
    challengeKind: 'spot_difference',
    originalExpression: 'cat, hat, bat',
    situation: 'Young learners notice that "cat", "hat", and "bat" sound musical together, while "cat" and "cup" do not rhyme.',
    mysteryQuestion: 'Which part of a word makes two words rhyme — the beginning or the ending from the vowel onward?',
    contextDescription:
      'English songs, chants, and picture books love rhymes! Words rhyme when their stressed vowel sound and everything after it match — even if they are spelled differently (like "blue" and "shoe")!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Compare "cat / hat" (same end: -at) with "cat / cup" (same start: c-). Which pair rhymes?',
    elementaryExplanation:
      'Words rhyme when they have the SAME vowel sound and ending sound! "Cat", "hat", and "bat" all end with /æt/. "Blue" and "shoe" rhyme too — because rhyme is about SOUND, not spelling!',
    learnerExplanation:
      'True rhyme depends on matching sounds from the stressed vowel to the end of the word (the rime). Words that start with the same sound ("cat" and "cup") show alliteration, not rhyme. Notice that "bear" and "chair" rhyme by sound even though their spellings differ!',
    jaSummary:
      '韻（ライム）は「母音から後ろの音」が同じときに成立します。cat/hatは韻をふみますが、cat/cupは頭文字が同じだけ（頭韻）。blueとshoeのように、つづりが違っても音が同じなら韻になります！',
    linguisticExplanation:
      'Rhyme recognition and production are foundational phonological-awareness milestones. Rhyme is defined phonologically by identical stressed-syllable rimes (nucleus + coda), independent of orthographic spelling.',
    visualPattern: {
      label: 'Matching End Sound (Rime) = Rhyme!',
      tiles: [
        { text: 'c', role: 'onset' },
        { text: 'at', role: 'rime' },
        { text: '·' },
        { text: 'h', role: 'onset' },
        { text: 'at', role: 'rime' },
        { text: '·' },
        { text: 'b', role: 'onset' },
        { text: 'at', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cat', note: 'Ends in /æt/ — rhymes with hat, bat, mat.' },
      { phrase: 'hat', note: 'Ends in /æt/.' },
      { phrase: 'blue', note: 'Ends in /uː/ — rhymes with shoe and two by sound!' },
    ],
    whenOriginalIsCorrect: ['Rhyme is always judged by spoken sound, not identical spelling.'],
    exceptionsAndVariations: ['"Love" and "move" look alike on paper ("eye rhyme") but do NOT rhyme in modern pronunciation!'],
    thinkPrompt: 'Which pair of words truly RHYMES?',
    thinkOptions: [
      { id: 'a', label: 'blue and two', isBest: true, verdictNote: 'Yes! Both end with the exact same /uː/ sound, even though the spelling is different.' },
      { id: 'b', label: 'cat and cup', isBest: false, verdictNote: 'Those share the starting sound /k/ (alliteration), not the ending rime.' },
    ],
    transferPrompt: 'Which word does NOT rhyme with "cake"?',
    transferOptions: [
      { id: 't1', label: 'make', isBest: false, verdictNote: '"make" ends in /eɪk/, so it rhymes with "cake".' },
      { id: 't2', label: 'cat', isBest: true, verdictNote: 'Correct! "cat" ends in /æt/, not /eɪk/.' },
    ],
    relatedDiscoveryIds: ['mystery-onset-and-rime', 'mystery-word-families-same-rime'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u4', reason: 'Early vocabulary chants and rhythmic word play.' }],
    sources: ['Reading Rockets: Rhyming & Phonological Awareness', 'UK DfE Letters and Sounds Phase 1'],
    reviewStatus: 'verified',
    classroomPrompt: 'Play "Thumbs Up / Thumbs Down": say pairs like cat/hat, dog/frog, sun/sit, blue/shoe and ask students to judge by ear!',
  },

  /* ==================== #36: SYLLABLES & SEGMENTATION ==================== */
  {
    id: 'mystery-syllables-and-beats',
    number: 36,
    title: 'Syllable Beats: Why "Strike" Is 1 Beat in English (Not 5!)',
    jaTitle: '英語の音節（シラブル）：なぜ「strike」は1拍なの？',
    emoji: '🥁',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Phonological Awareness',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'banana',
    situation: 'In Japanese katakana, "strike" (ス-ト-ラ-イ-ク) has 5 beats (morae), but in English it is only ONE syllable!',
    mysteryQuestion: 'How do you count syllables in English words?',
    contextDescription:
      'Every English syllable has ONE vowel sound (your chin drops once!). Counting vowel sounds — not katakana beats and not silent letters — unlocks natural English rhythm.',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Put the back of your hand gently under your chin and say "ba-na-na" (3 drops) vs. "cake" (1 drop).',
    elementaryExplanation:
      'A syllable is a word beat with ONE vowel sound! Put your hand under your chin: "cat" = 1 drop, "ap-ple" = 2 drops, "ba-na-na" = 3 drops. Silent-e at the end of "cake" does NOT make a new beat!',
    learnerExplanation:
      'Japanese rhythm counts morae (haku), where each consonant+vowel pair gets a beat. English counts syllables, and each syllable has exactly ONE vowel sound (nucleus), which can carry several consonants before and after it — so "strike" (/straɪk/) has 1 vowel sound (/aɪ/) and 1 syllable.',
    jaSummary:
      '日本語の拍（モーラ）と英語の音節（シラブル）は数え方が違います。英語では「母音の音の数＝音節の数」。あごの下に手を当てて下がる回数を数えると、strikeは1音節、ba-na-naは3音節だとわかります！',
    linguisticExplanation:
      'English is a syllable-structured language permitting complex onsets (up to CCC) and codas (up to CCCC) around a single vocalic nucleus, whereas Japanese is mora-timed with largely open (C)V morae. Teaching syllable segmentation via vowel nuclei helps Japanese learners avoid epenthetic vowels.',
    visualPattern: {
      label: '1 Vowel Sound = 1 Syllable Beat',
      tiles: [
        { text: 'ba', role: 'schwa' },
        { text: '·' },
        { text: 'NA', role: 'stress' },
        { text: '·' },
        { text: 'na', role: 'schwa' },
        { text: '(3 beats)' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'banana', note: '3 syllables: ba · na · na.' },
      { phrase: 'apple', note: '2 syllables: ap · ple.' },
      { phrase: 'cake', note: '1 syllable (the final "e" is silent!).' },
    ],
    whenOriginalIsCorrect: ['Syllable segmentation is a key bridge from short words to long multisyllabic words.'],
    exceptionsAndVariations: ['A vowel team like "rain" (ai) makes ONE vowel sound, so "rain" is 1 syllable, not 2!'],
    thinkPrompt: 'How many English syllables are in the word "cake"?',
    thinkOptions: [
      { id: 'a', label: '1 syllable (/keɪk/)', isBest: true, verdictNote: 'Yes! Only one vowel sound (/eɪ/), because the final "e" is silent.' },
      { id: 'b', label: '2 syllables (ca-ke)', isBest: false, verdictNote: 'The final "e" is silent — your chin drops only once.' },
    ],
    transferPrompt: 'How many English syllables are in "computer"?',
    transferOptions: [
      { id: 't1', label: '3 syllables: com · pu · ter', isBest: true, verdictNote: 'Correct! Three vowel sounds = three syllables.' },
      { id: 't2', label: '5 syllables', isBest: false, verdictNote: '5 is closer to katakana beats (コ-ン-ピュ-ー-タ-ー); in English it is 3 syllables.' },
    ],
    relatedDiscoveryIds: ['mystery-six-syllable-types', 'mystery-clusters-and-linking'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u1', reason: 'Clapping names and everyday words into syllables.' }],
    sources: ['Reading Rockets: Syllable Games', 'UFLI Foundations: Syllable Division'],
    reviewStatus: 'verified',
    classroomPrompt: 'Have the whole class put one hand under their chins and compare "cake" (1), "ap-ple" (2), "ba-na-na" (3), and "fam-i-ly" (3 or 2).',
  },

  /* ==================== #37: PHONEME ISOLATION (INITIAL, MEDIAL, FINAL) ==================== */
  {
    id: 'mystery-phoneme-isolation',
    number: 37,
    title: 'Sound Detectives: Initial, Medial & Final Sounds',
    jaTitle: '音の探偵：最初の音・真ん中の音・最後の音を見つけよう',
    emoji: '🕵️',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Phonological Awareness',
    gradeLevel: 'Elementary',
    challengeKind: 'spot_difference',
    originalExpression: 'sun',
    situation: 'Every short CVC word has 3 sound spots: an initial (first) sound, a medial (middle vowel) sound, and a final (ending) sound.',
    mysteryQuestion: 'In the word "sun", which sound is in the middle — and why is the middle sound the trickiest to hear?',
    contextDescription:
      'Kids usually hear the first sound (/s/) easiest, then the last sound (/n/), and finally the middle vowel sound (/ʌ/). Training all three spots makes reading and spelling much smoother!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Stretch "sun" like a rubber band: sssss – uuuuu – nnnnn. What sound sits right in the middle?',
    elementaryExplanation:
      'Every 3-sound word is like a train with 3 cars: First sound (engine: /s/), Middle vowel (middle car: /ʌ/), Final sound (caboose: /n/)!',
    learnerExplanation:
      'Phoneme isolation means pulling out a single sound in a specific position: initial (/s/ in "sun"), final (/n/ in "sun"), or medial vowel (/ʌ/ in "sun"). Mastering medial vowel isolation prevents mixing up similar words like "big", "bag", "beg", and "bug".',
    jaSummary:
      '単語の「最初（頭音）」「真ん中（中央の母音）」「最後（尾音）」の1音だけを取り出す力を音素分離（Phoneme Isolation）と言います。特に真ん中の母音を聞き分けられると、bag/big/bugの区別がぐっと楽になります。',
    linguisticExplanation:
      'Developmental phonemic-awareness sequences progress from initial-phoneme isolation → final-phoneme isolation → medial-vowel isolation (the hardest position because vowels coarticulate strongly with adjacent consonants).',
    visualPattern: {
      label: '3-Car Sound Train: Initial · Medial · Final',
      tiles: [
        { text: 'Initial: /s/', role: 'consonant' },
        { text: 'Medial: /ʌ/', role: 'vowel' },
        { text: 'Final: /n/', role: 'consonant' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'sun', note: 'Initial /s/, medial /ʌ/, final /n/.' },
      { phrase: 'dog', note: 'Initial /d/, medial /ɔ/ or /ɑ/, final /g/.' },
      { phrase: 'pig', note: 'Initial /p/, medial /ɪ/, final /g/.' },
    ],
    whenOriginalIsCorrect: ['Isolating sounds in all three positions builds accurate spelling and pronunciation.'],
    exceptionsAndVariations: ['Remember to listen for the SOUND, not the letter name (in "sun", the first sound is /s/, not "ess").'],
    thinkPrompt: 'What is the FINAL (last) sound in the word "dog"?',
    thinkOptions: [
      { id: 'a', label: '/g/', isBest: true, verdictNote: 'Yes! /d/ – /ɔ/ – /g/ ends with /g/.' },
      { id: 'b', label: '/d/', isBest: false, verdictNote: '/d/ is the INITIAL (first) sound in "dog".' },
    ],
    transferPrompt: 'What is the MEDIAL (middle) vowel sound in "pig"?',
    transferOptions: [
      { id: 't1', label: 'Short /ɪ/ (as in "sit")', isBest: true, verdictNote: 'Correct! /p/ – /ɪ/ – /g/ has short /ɪ/ in the middle.' },
      { id: 't2', label: 'Long /aɪ/ (as in "pie")', isBest: false, verdictNote: 'That would sound like "pige" — "pig" has a short /ɪ/.' },
    ],
    relatedDiscoveryIds: ['mystery-phoneme-blending-segmenting', 'mystery-short-vowels-cvc'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u6', reason: 'First, middle, and ending sounds in elementary phonics.' }],
    sources: ['Reading Rockets: Phoneme Isolation', 'UFLI Foundations'],
    reviewStatus: 'verified',
    classroomPrompt: 'Use a "roller-coaster arm": shoulder = first sound, top of the hill = middle vowel, hand = last sound! Ride "s-u-n" together.',
  },

  /* ==================== #38: PHONEME BLENDING & SEGMENTING ==================== */
  {
    id: 'mystery-phoneme-blending-segmenting',
    number: 38,
    title: 'Blending & Segmenting: Zipping and Unzipping Words!',
    jaTitle: '音の結合（ブレンディング）と分解（セグメンティング）',
    emoji: '🧲',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Phonological Awareness',
    gradeLevel: 'Elementary',
    challengeKind: 'predict_meaning',
    originalExpression: 'map',
    situation: 'To READ an unknown word, you blend sounds together (/m/+/æ/+/p/ → "map"). To SPELL a word, you segment it apart ("map" → /m/-/æ/-/p/).',
    mysteryQuestion: 'Why are blending and segmenting called the "superhero twins" of reading and spelling?',
    contextDescription:
      'Blending and segmenting are exact opposites — like zipping up a jacket (reading) and unzipping it (spelling)! Continuous blending (/mmmaaap/) works even better than choppy stops (/m/… /æ/… /p/).',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Try holding the /m/ and /æ/ smoothly into each other: "mmmmaaaap" — notice how the word pops right out!',
    elementaryExplanation:
      'Blending = pushing sounds together to READ (/m/+/æ/+/p/ → "map"). Segmenting = pulling a word apart into sounds to SPELL ("map" → /m/-/æ/-/p/)!',
    learnerExplanation:
      'Phoneme blending combines individual phonemes into a spoken word (the core decoding skill for reading). Phoneme segmenting breaks a spoken word into its individual phonemes (the core encoding skill for spelling). Continuous blending — connecting stretchable sounds like /m/, /s/, /f/, /l/ without pausing — reduces memory load.',
    jaSummary:
      '「ブレンディング」はバラバラの音をつなげて単語を読む力、「セグメンティング」は単語を1音ずつ分解してつづる力。チャックを閉める・開けるように表裏一体で、読み書きの土台になります。',
    linguisticExplanation:
      'National Reading Panel and IES meta-analyses identify phoneme blending and phoneme segmentation as the two highest-leverage phonemic-awareness skills for transfer to reading and spelling.',
    visualPattern: {
      label: 'Blend (Read →) & Segment (← Spell)',
      tiles: [
        { text: '/m/', role: 'consonant' },
        { text: '+' },
        { text: '/æ/', role: 'vowel' },
        { text: '+' },
        { text: '/p/', role: 'consonant' },
        { text: '⇄' },
        { text: 'map', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'map', note: '3 sounds: /m/ – /æ/ – /p/.' },
      { phrase: 'sit', note: '3 sounds: /s/ – /ɪ/ – /t/.' },
      { phrase: 'frog', note: '4 sounds: /f/ – /r/ – /ɑ/ – /g/.' },
    ],
    whenOriginalIsCorrect: ['Avoid adding an extra "uh" to stop consonants (/p/, not "puh") so blending stays clean!'],
    exceptionsAndVariations: ['Stop sounds like /p/, /t/, /k/ cannot be stretched, so clip them cleanly right into the vowel.'],
    thinkPrompt: 'Blend these 3 sounds together smoothly: /s/ – /ɪ/ – /t/. What word do you get?',
    thinkOptions: [
      { id: 'a', label: 'sit', isBest: true, verdictNote: 'Yes! /s/ + /ɪ/ + /t/ blends cleanly into "sit".' },
      { id: 'b', label: 'sat', isBest: false, verdictNote: '"sat" has /æ/ in the middle, not /ɪ/.' },
    ],
    transferPrompt: 'Which skill do you use when you hear "frog" and tap out its 4 sounds (/f/-/r/-/ɑ/-/g/) to write it down?',
    transferOptions: [
      { id: 't1', label: 'Phoneme segmenting', isBest: true, verdictNote: 'Correct! Breaking a word into individual sounds for spelling is segmenting.' },
      { id: 't2', label: 'Rhyming', isBest: false, verdictNote: 'Rhyming matches ending chunks rather than separating every phoneme.' },
    ],
    relatedDiscoveryIds: ['mystery-phoneme-isolation', 'mystery-phoneme-manipulation'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g4', uid: 'u6', reason: 'Alphabet letter-sound blending in elementary school.' }],
    sources: ['IES Practice Guide: Blending & Segmenting', 'UFLI Foundations: Continuous Blending'],
    reviewStatus: 'verified',
    classroomPrompt: 'Be a "Robot Speaker": say /m/…/æ/…/p/ and let students shout the zipped-up word, then switch roles!',
  },

  /* ==================== #39: PHONEME MANIPULATION (DELETE, SUBSTITUTE, ADD) ==================== */
  {
    id: 'mystery-phoneme-manipulation',
    number: 39,
    title: 'Sound Magic: Delete, Add, or Swap ONE Sound!',
    jaTitle: '音のマジック：1音だけ消す・足す・入れかえると別の単語に！',
    emoji: '🪄',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Phonological Awareness',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'smile',
    situation: 'Take the word "smile". Delete the first sound /s/ → "mile"! Change /m/ in "cat" to /h/ → "hat"! Add /s/ to "top" → "stop"!',
    mysteryQuestion: 'What happens to a word when you delete, add, or substitute just ONE phoneme?',
    contextDescription:
      'Phoneme manipulation (deletion, addition, substitution) is the black-belt level of phonemic awareness. Word chains (cat → hat → hot → hop → shop) wire your brain for fast sight-word reading!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Do it by SOUND first: "smile" without /s/ is "mile"; "top" with /s/ in front is "stop".',
    elementaryExplanation:
      'You can do word magic with just 1 sound! Delete: "smile" minus /s/ = "mile". Add: /s/ + "top" = "stop". Substitute (swap): change /æ/ in "cat" to /ʌ/ = "cut"!',
    learnerExplanation:
      'Phoneme deletion (removing a sound), phoneme addition (adding a sound), and phoneme substitution (replacing one sound with another) build flexible orthographic mapping. Practising short word chains ("pan → pat → pet → pen → ten") trains learners to spot single-sound differences instantly.',
    jaSummary:
      '1音だけ「削除（smile→mile）」「追加（top→stop）」「置換（cat→cut）」する音素操作は、英語の読み書きを自動化する最強トレーニングです。つづりの小さな違いにすぐ気づけるようになります。',
    linguisticExplanation:
      'Advanced phonemic awareness (deletion, addition, substitution — especially when linked to letters in word-chaining activities) strengthens orthographic mapping and fluent word recognition.',
    visualPattern: {
      label: '3 Phoneme Magic Moves',
      tiles: [
        { text: 'Delete: [s]mile → mile', role: 'silent' },
        { text: '·' },
        { text: 'Add: [s]+top → stop', role: 'onset' },
        { text: '·' },
        { text: 'Swap: c[a→u]t → cut', role: 'vowel' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'smile', note: 'Delete /s/ → "mile".' },
      { phrase: 'stop', note: 'Add /s/ to "top" → "stop".' },
      { phrase: 'cut', note: 'Substitute /æ/ → /ʌ/ in "cat".' },
    ],
    whenOriginalIsCorrect: ['Always confirm the change by SOUND (for example, "snow" minus /s/ is "know/no" by sound!).'],
    exceptionsAndVariations: ['Removing a sound from a cluster ("clap" minus /l/ = "cap") is harder than removing an initial single consonant — great for Grade 5–7!'],
    thinkPrompt: 'Say "stop". Now DELETE the first sound /s/. What word is left?',
    thinkOptions: [
      { id: 'a', label: 'top', isBest: true, verdictNote: 'Yes! /s/-/t/-/ɑ/-/p/ minus /s/ leaves /t/-/ɑ/-/p/ ("top").' },
      { id: 'b', label: 'pot', isBest: false, verdictNote: 'That reverses the word instead of deleting /s/.' },
    ],
    transferPrompt: 'Say "hat". Substitute the middle vowel /æ/ with /ɑ/ (short o). What new word do you make?',
    transferOptions: [
      { id: 't1', label: 'hot', isBest: true, verdictNote: 'Correct! Changing /æ/ to /ɑ/ turns "hat" into "hot".' },
      { id: 't2', label: 'hit', isBest: false, verdictNote: '"hit" uses short /ɪ/, not short /ɑ/.' },
    ],
    relatedDiscoveryIds: ['mystery-phoneme-blending-segmenting', 'mystery-minimal-pairs'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u1', reason: 'Spelling and sound-letter manipulation.' }],
    sources: ['Reading Rockets: Phoneme Manipulation', 'UFLI Foundations: Word Work Chains'],
    reviewStatus: 'verified',
    classroomPrompt: 'Run a 30-second oral word chain on the board: cat → hat → hot → hop → shop → ship!',
  },

  /* ==================== #40: WHAT ARE ONSET AND RIME? ==================== */
  {
    id: 'mystery-onset-and-rime',
    number: 40,
    title: 'Onset & Rime: Splitting a Syllable Into Two Helpful Parts',
    jaTitle: 'オンセットとライム：音節を「頭」と「母音から後ろ」に分けるコツ',
    emoji: '🧩',
    theme: 'Onset & Rime',
    explorerCategory: 'Onset & Rime',
    gradeLevel: 'Elementary',
    challengeKind: 'spot_difference',
    originalExpression: 'cat',
    situation: 'Every single-syllable word with a starting consonant splits neatly into two parts: the ONSET (/k/) and the RIME (/æt/).',
    mysteryQuestion: 'What is the onset, what is the rime, and how do they help — without replacing single-phoneme blending?',
    contextDescription:
      'Onset = the consonant sound (or cluster) BEFORE the vowel. Rime = the vowel sound AND everything after it in the syllable. Blending onset + rime (/k/ + /æt/ → "cat") is a friendly bridge into full phoneme blending!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Find the vowel first! Everything BEFORE the vowel is the onset; the vowel + everything AFTER it is the rime.',
    elementaryExplanation:
      'Find the vowel! Before the vowel = ONSET ("c" in cat, "st" in star). The vowel + the rest = RIME ("-at" in cat, "-ar" in star). Onset + Rime is a great stepping stone, and we STILL learn every single sound inside the rime too!',
    learnerExplanation:
      'In a syllable, the onset is the initial consonant sound or consonant cluster before the vowel, and the rime is the vowel plus any following consonants (e.g., c + at, st + op). Teaching onset-rime is a helpful sound-awareness scaffold for spotting rhyme patterns and word families, while full phoneme-by-phoneme blending (/k/-/æ/-/t/) remains essential for decoding any new word.',
    jaSummary:
      '音節の中で母音より前の子音（群）を「オンセット（Onset）」、母音とその後ろを「ライム（Rime）」と呼びます（c + at、st + op）。韻や単語ファミリーに気づく便利な足場ですが、1音ずつのブレンディングも併せて学びます。',
    linguisticExplanation:
      'Syllable structure divides into Onset (optional initial consonant/cluster) + Rime (obligatory vocalic nucleus + optional coda). Onset-rime awareness sits between syllable awareness and full phonemic awareness; structured literacy (IES, UFLI) uses it as a scaffold without substituting for phoneme-level decoding.',
    visualPattern: {
      label: 'Onset (Before Vowel) + Rime (Vowel + Rest)',
      tiles: [
        { text: 'c', role: 'onset' },
        { text: '+' },
        { text: 'at', role: 'rime' },
        { text: '→ cat   |' },
        { text: 'st', role: 'onset' },
        { text: '+' },
        { text: 'op', role: 'rime' },
        { text: '→ stop' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cat', note: 'Onset: c (/k/) + Rime: -at (/æt/).' },
      { phrase: 'stop', note: 'Cluster onset: st (/st/) + Rime: -op (/ɑp/).' },
      { phrase: 'up', note: 'No onset! Just the rime -up (/ʌp/).' },
    ],
    whenOriginalIsCorrect: ['Not every syllable has an onset ("at", "in", "up" have zero onset), but EVERY syllable has a rime!'],
    exceptionsAndVariations: ['Remember: onset-rime is a bridge — always practise blending individual phonemes (/s/-/t/-/ɑ/-/p/) too!'],
    thinkPrompt: 'In the word "star", what is the ONSET and what is the RIME?',
    thinkOptions: [
      { id: 'a', label: 'Onset: st · Rime: -ar', isBest: true, verdictNote: 'Yes! "st" comes before the vowel; "-ar" is the vowel and everything after it.' },
      { id: 'b', label: 'Onset: sta · Rime: -r', isBest: false, verdictNote: 'The vowel belongs to the RIME, not the onset.' },
    ],
    transferPrompt: 'Does the word "ant" have an onset?',
    transferOptions: [
      { id: 't1', label: 'No — it starts right on the vowel, so it has only a rime (-ant)', isBest: true, verdictNote: 'Spot on! Words starting with a vowel have no onset, only a rime.' },
      { id: 't2', label: 'Yes — "a" is the onset', isBest: false, verdictNote: 'Vowels are part of the rime, never the onset.' },
    ],
    relatedDiscoveryIds: ['mystery-word-families-same-rime', 'mystery-same-onset-new-rime', 'mystery-cluster-onsets'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u6', reason: 'Early phonics & Onset-Rime word building.' }],
    sources: ['Reading Rockets: Onset-Rime Games', 'IES Practice Guide: Foundational Reading Skills'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "c | at" and "st | op" in two colors on the board. Ask: "Why does the green line ALWAYS start right before the vowel?"',
  },

  /* ==================== #41: SAME RIME, DIFFERENT ONSETS (WORD FAMILIES) ==================== */
  {
    id: 'mystery-word-families-same-rime',
    number: 41,
    title: 'Word Families: One Rime (-at), Many New Onsets!',
    jaTitle: '単語ファミリー：同じライム（-at）に頭の子音をつけかえる',
    emoji: '🏠',
    theme: 'Onset & Rime',
    explorerCategory: 'Onset & Rime',
    gradeLevel: 'Elementary',
    challengeKind: 'compare_natural',
    originalExpression: 'cat, bat, hat, mat',
    situation: 'Once you can read "-at", swapping just the onset unlocks cat, bat, hat, mat, rat, sat, and flat!',
    mysteryQuestion: 'How does changing only the onset while keeping the rime steady help beginners decode faster?',
    contextDescription:
      'Words that share the same rime spelling and sound form a "word family" (-at, -an, -ig, -op, -ug). Keeping the rime steady lets students focus all their attention on the changing first sound!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Look at c-at, b-at, h-at, m-at. What stays identical in all four words?',
    elementaryExplanation:
      'Keep "-at" locked in place and swap the front piece: c-at, b-at, h-at, m-at! One rime unlocks a whole family of rhyming words!',
    learnerExplanation:
      'Word families pair different onsets with a constant rime (e.g., -at: cat, bat, hat, mat; -op: hop, mop, top, stop). This builds rapid rhyme recognition and confidence, especially when paired with individual phoneme checks so learners still attend to every letter inside the rime.',
    jaSummary:
      'ライム（-atなど）を固定して、頭のオンセットだけを入れかえると、cat・bat・hat・matと一気に単語ファミリーが読めます。自信がつく楽しい練習法です（中の1音ずつも忘れずに確認しよう）。',
    linguisticExplanation:
      'Consistent rime patterns (-at, -an, -ig, -op, -in) have higher vowel-pronunciation stability in English than isolated vowels alone, making them a useful early analogy scaffold alongside synthetic phonics.',
    visualPattern: {
      label: 'Different Onsets + Same Rime (-at)',
      tiles: [
        { text: 'c / b / h / m', role: 'onset' },
        { text: '+' },
        { text: '-at (/æt/)', role: 'rime' },
        { text: '→ cat, bat, hat, mat' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cat', note: 'c + at' },
      { phrase: 'hat', note: 'h + at' },
      { phrase: 'bat', note: 'b + at' },
    ],
    whenOriginalIsCorrect: ['Word families work best alongside full phoneme decoding so learners do not just guess from endings.'],
    exceptionsAndVariations: ['Watch out for occasional spelling-family rebels like "what" (ends in -at, but sounds like /wʌt/, not /wæt/)!'],
    thinkPrompt: 'Swap the onset in "hop" from /h/ to /m/. Which word in the "-op" family do you make?',
    thinkOptions: [
      { id: 'a', label: 'mop', isBest: true, verdictNote: 'Yes! m + op = mop, right in the -op word family.' },
      { id: 'b', label: 'map', isBest: false, verdictNote: '"map" changes the vowel too (-ap instead of -op).' },
    ],
    transferPrompt: 'Which word is a pronunciation REBEL that does NOT rhyme with the "-at" family (cat, hat, mat)?',
    transferOptions: [
      { id: 't1', label: 'what', isBest: true, verdictNote: 'Great catch! "what" is spelled with -at, but its vowel sounds like /ʌ/ (or /ɑ/), not /æ/.' },
      { id: 't2', label: 'sat', isBest: false, verdictNote: '"sat" rhymes cleanly with cat, hat, and mat.' },
    ],
    relatedDiscoveryIds: ['mystery-onset-and-rime', 'mystery-same-onset-new-rime'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u6', reason: 'Building CVC word families.' }],
    sources: ['Reading Rockets: Word Families', 'UFLI Foundations'],
    reviewStatus: 'verified',
    classroomPrompt: 'Try the Onset & Rime game in Tsukuba English, or challenge teams to list 5 real words in the "-in" or "-op" family!',
  },

  /* ==================== #42: SAME ONSET, DIFFERENT RIMES ==================== */
  {
    id: 'mystery-same-onset-new-rime',
    number: 42,
    title: 'Same Onset, New Rime: One Starting Sound Launches Many Words!',
    jaTitle: '同じオンセット＋ちがうライム：頭が同じでも語尾で意味が変わる',
    emoji: '🚀',
    theme: 'Onset & Rime',
    explorerCategory: 'Onset & Rime',
    gradeLevel: 'Elementary',
    challengeKind: 'compare_natural',
    originalExpression: 'cap, cup, cat, car',
    situation: 'A student sees the letter "c" at the start and guesses "cat" without reading the rest of the word!',
    mysteryQuestion: 'Why must your eyes read all the way through the rime when words share the exact same onset?',
    contextDescription:
      'Many everyday English words share an onset (/k/ in cap, cup, cat, car; /b/ in bag, bed, big, box). Keeping the onset the same and changing the rime trains students to read EVERY sound to the very end!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Cover the first letter "c" in cap, cup, cat, car — the RIME is what tells every word apart!',
    elementaryExplanation:
      'Keep the front sound /k/ the same, and change the back part: c-ap, c-up, c-at, c-ar! Never stop reading after the first letter — the rime tells you the real word!',
    learnerExplanation:
      'Practising same-onset / different-rime sets (bag, bed, big, box; sat, sit, sun, sock) prevents first-letter guessing. It forces learners to decode the vowel and final consonant(s) accurately every time.',
    jaSummary:
      'cap・cup・cat・carのように頭の子音（オンセット）が同じ単語はたくさんあります。最初の1文字だけで推測せず、後ろのライム（母音と語尾）までしっかり読む習慣をつけましょう。',
    linguisticExplanation:
      'Contrasting same-onset, varying-rime sets counters partial-alphabetic guessing (Ehri’s phase model) and moves learners into full-alphabetic decoding where every grapheme-phoneme correspondence is processed.',
    visualPattern: {
      label: 'Same Onset (c /k/) + Different Rimes',
      tiles: [
        { text: 'c (/k/)', role: 'onset' },
        { text: '+' },
        { text: '-ap / -up / -at / -ar', role: 'rime' },
        { text: '→ cap, cup, cat, car' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cap', note: 'c + ap (/kæp/)' },
      { phrase: 'cup', note: 'c + up (/kʌp/)' },
      { phrase: 'car', note: 'c + ar (/kɑːr/)' },
    ],
    whenOriginalIsCorrect: ['Reading all the way through the rime prevents mixing up look-alike words.'],
    exceptionsAndVariations: ['Remember that before e, i, y, the letter "c" usually shifts to soft /s/ ("city", "cent")!'],
    thinkPrompt: 'Which two words share the SAME ONSET (/b/) but have DIFFERENT RIMES?',
    thinkOptions: [
      { id: 'a', label: 'bag and box', isBest: true, verdictNote: 'Yes! Both start with /b/, with different rimes (-ag vs. -ox).' },
      { id: 'b', label: 'bag and tag', isBest: false, verdictNote: 'Those share the same rime (-ag), not the same onset.' },
    ],
    transferPrompt: 'Keep the onset /s/ and attach the rime "-un". What word do you read?',
    transferOptions: [
      { id: 't1', label: 'sun', isBest: true, verdictNote: 'Correct! /s/ + /ʌn/ = sun.' },
      { id: 't2', label: 'run', isBest: false, verdictNote: '"run" uses onset /r/, not /s/.' },
    ],
    relatedDiscoveryIds: ['mystery-onset-and-rime', 'mystery-word-families-same-rime'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u6', reason: 'Preventing first-letter guessing when reading new words.' }],
    sources: ['Ehri: Phases of Word Reading Development', 'Reading Rockets'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "b__" on the board and rapidly reveal "-ag", "-ed", "-ig", "-ox", "-us" — students must wait for the rime before shouting!',
  },

  /* ==================== #43: CONSONANT-CLUSTER ONSETS ==================== */
  {
    id: 'mystery-cluster-onsets',
    number: 43,
    title: 'Cluster Onsets: When Two Consonants Team Up Before the Vowel!',
    jaTitle: '子音クラスターのオンセット：母音の前に子音が2つ並ぶとき',
    emoji: '🤝',
    theme: 'Onset & Rime',
    explorerCategory: 'Onset & Rime',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'stop, flag, green, blue',
    situation: 'In "blue" (bl-ue), "stop" (st-op), "flag" (fl-ag), and "green" (gr-een), TWO consonant sounds stand together before the vowel!',
    mysteryQuestion: 'In a cluster onset like "bl-" or "st-", do you hear BOTH consonant sounds without putting a vowel between them?',
    contextDescription:
      'In Japanese, consonants almost always take a vowel partner (bu-ru-u, su-to-p-pu). In English cluster onsets, the two consonants glide straight into each other with NO extra vowel in between!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say "s-top" without "su-"! Let the /s/ hiss straight into the /t/.',
    elementaryExplanation:
      'Two consonants can share the front seat before a vowel: bl-ue, fl-ag, gr-een, st-op! Both sounds stay clear — just slide them together without adding "u" or "o" between them!',
    learnerExplanation:
      'A consonant-cluster onset (also called an initial consonant blend) puts 2 or 3 consonant phonemes before the vowel (bl-, fl-, gr-, st-, str-). Unlike katakana adaptations, English glides directly from the first consonant to the second without inserting a vowel.',
    jaSummary:
      'blue(bl-)、stop(st-)、flag(fl-)、green(gr-)のように、母音の前に子音が2つ並ぶのをクラスター・オンセットと言います。間に「ウ・オ」を入れず、2つの子音をなめらかにつなげるのがコツです。',
    linguisticExplanation:
      'English permits two- and three-consonant onsets (CCV, CCCV such as "str-", "spl-"). Japanese learners naturally tend toward vowel epenthesis based on L1 (C)V phonotactics; explicit cluster-onset practice builds smooth articulatory transitions.',
    visualPattern: {
      label: '2-Consonant Cluster Onset + Rime',
      tiles: [
        { text: 'bl (/b/+/l/)', role: 'onset' },
        { text: '+ ue' , role: 'rime' },
        { text: '·' },
        { text: 'st (/s/+/t/)', role: 'onset' },
        { text: '+ op', role: 'rime' },
        { text: '·' },
        { text: 'gr (/g/+/r/)', role: 'onset' },
        { text: '+ een', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'blue', note: 'Cluster onset bl- (/bl/) + rime -ue (/uː/).' },
      { phrase: 'green', note: 'Cluster onset gr- (/gr/) + rime -een (/iːn/).' },
      { phrase: 'stop', note: 'Cluster onset st- (/st/) + rime -op (/ɑp/).' },
    ],
    whenOriginalIsCorrect: ['Keep both consonant sounds audible — dropping one turns "flag" into "fag" or "lag", and "stop" into "top"!'],
    exceptionsAndVariations: ['English even allows 3-consonant onsets starting with /s/: "str-" (street), "spl-" (splash), "spr-" (spring).'],
    thinkPrompt: 'How many consonant SOUNDS are in the onset "st-" of "stop"?',
    thinkOptions: [
      { id: 'a', label: '2 consonant sounds: /s/ and /t/', isBest: true, verdictNote: 'Yes! You hear both /s/ and /t/ gliding smoothly together.' },
      { id: 'b', label: '1 brand-new sound', isBest: false, verdictNote: 'Making 1 new sound is a DIGRAPH (like "sh"), not a blend/cluster.' },
    ],
    transferPrompt: 'Which word starts with a consonant-cluster onset (2 consonant sounds before the vowel)?',
    transferOptions: [
      { id: 't1', label: 'frog (fr-)', isBest: true, verdictNote: 'Correct! /f/ + /r/ glide together before /ɑ/.' },
      { id: 't2', label: 'ship (sh-)', isBest: false, verdictNote: '"sh" is a digraph — 2 letters making just 1 sound /ʃ/.' },
    ],
    relatedDiscoveryIds: ['mystery-blends-vs-digraphs', 'mystery-onset-and-rime'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u4', reason: 'Colors like blue and green introduce initial consonant clusters.' }],
    sources: ['UFLI Foundations: Consonant Blends', 'Reading Rockets'],
    reviewStatus: 'verified',
    classroomPrompt: 'Compare "top" vs. "stop" and "lag" vs. "flag": have students hiss /sss/ directly into "top" to feel the smooth cluster!',
  },

  /* ==================== #44: VOICED VS VOICELESS CONSONANTS ==================== */
  {
    id: 'mystery-voiced-vs-voiceless',
    number: 44,
    title: 'Touch Your Throat! Voiced vs. Voiceless Consonant Pairs',
    jaTitle: 'のどに手を当てよう！有声音と無声音のペア（p/b・t/d・f/v・s/z）',
    emoji: '🗣️',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Consonant Workshop',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'fan vs. van',
    situation: 'Your lips and teeth do the EXACT same thing for /f/ and /v/ — and for /p/-/b/, /t/-/d/, /s/-/z/! Only one tiny switch changes.',
    mysteryQuestion: 'What is the ONLY difference between /p/ & /b/, /t/ & /d/, /f/ & /v/, and /s/ & /z/?',
    contextDescription:
      'Put two fingers gently on your throat (voice box). Say /sssss/ (no buzz = voiceless), then /zzzzz/ (BUZZ = voiced)! That one voice-box switch separates dozens of English word pairs!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Touch your throat while whispering /fffff/ vs. humming /vvvvv/. Feel the vibration turn ON and OFF!',
    elementaryExplanation:
      'Many English consonants come in twins! Your mouth stays in the SAME shape, and only your throat buzz turns OFF (voiceless: p, t, f, s) or ON (voiced: b, d, v, z)!',
    learnerExplanation:
      'Consonant pairs like /p/-/b/, /t/-/d/, /k/-/g/, /f/-/v/, and /s/-/z/ share the exact same mouth position (place and manner of articulation) and differ mainly in voicing — whether your vocal folds vibrate. Voicing also controls how "-ed" and "-s" endings sound!',
    jaSummary:
      'p/b、t/d、f/v、s/zは口の形がまったく同じペア！違うのは「のど（声帯）がふるえるか（有声音）」か「息だけか（無声音）」だけです。この区別は-sや-edの発音ルールにも直結します。',
    linguisticExplanation:
      'English obstruents form systematic voiced/voiceless cognates (/p-b/, /t-d/, /k-g/, /f-v/, /θ-ð/, /s-z/, /ʃ-ʒ/, /tʃ-dʒ/). Voiceless stops (/p, t, k/) are also strongly aspirated at the start of stressed syllables.',
    visualPattern: {
      label: 'Same Mouth · Voice-Box Switch OFF vs. ON',
      tiles: [
        { text: 'OFF (Quiet): /p/ /t/ /f/ /s/', role: 'consonant' },
        { text: '⇄' },
        { text: 'ON (Buzz!): /b/ /d/ /v/ /z/', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'pig', note: 'Starts with voiceless /p/ (puff of air, no throat buzz).' },
      { phrase: 'big', note: 'Starts with voiced /b/ (throat buzzes).' },
      { phrase: 'zoo', note: 'Starts with voiced /z/ (compare voiceless /s/ in "Sue").' },
    ],
    whenOriginalIsCorrect: ['Knowing voiced vs. voiceless explains why "cats" ends in /s/ while "dogs" ends in /z/!'],
    exceptionsAndVariations: ['Hold a piece of paper in front of your mouth for "pig" vs. "big" — voiceless /p/ makes the paper jump!'],
    thinkPrompt: 'Put your fingers on your throat and say /zzzzz/ (like a bee). Is /z/ voiced or voiceless?',
    thinkOptions: [
      { id: 'a', label: 'Voiced (your throat vibrates!)', isBest: true, verdictNote: 'Yes! /z/ is the voiced twin of voiceless /s/.' },
      { id: 'b', label: 'Voiceless (no vibration)', isBest: false, verdictNote: '/s/ is voiceless; /z/ turns the voice box ON.' },
    ],
    transferPrompt: 'Which consonant is the VOICED twin of /f/ (same teeth-on-lip mouth shape)?',
    transferOptions: [
      { id: 't1', label: '/v/', isBest: true, verdictNote: 'Correct! Top teeth gently touch the bottom lip for both /f/ (quiet) and /v/ (buzz!).' },
      { id: 't2', label: '/b/', isBest: false, verdictNote: '/b/ uses both lips together — it is the voiced twin of /p/.' },
    ],
    relatedDiscoveryIds: ['mystery-ed-sounds-like-t', 'mystery-consonant-mouth-airflow'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u6', reason: 'Building clear consonant contrasts from the start.' }],
    sources: ['UFLI Foundations: Sound Wall (Voiced/Voiceless)', 'Reading Rockets'],
    reviewStatus: 'verified',
    classroomPrompt: 'Have the class touch their throats and switch between /s/-/z/-/s/-/z/ and /f/-/v/-/f/-/v/ like a light switch!',
  },

  /* ==================== #45: MOUTH POSITION & AIRFLOW (5 CONSONANT MANNERS) ==================== */
  {
    id: 'mystery-consonant-mouth-airflow',
    number: 45,
    title: 'How Your Mouth Shapes Consonants: Stops, Fricatives, Nasals & More!',
    jaTitle: '息の通り道でわかる子音の5タイプ（破裂音・摩擦音・鼻音など）',
    emoji: '🌬️',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Consonant Workshop',
    gradeLevel: 'Junior High',
    challengeKind: 'spot_difference',
    originalExpression: 'pop, sun, mom, cheese, red',
    situation: 'Why can you sing /mmmm/ and /ssss/ for 5 seconds, while /p/ and /t/ pop and vanish in an instant?',
    mysteryQuestion: 'How do your lips, tongue, and airflow create the 5 main families of English consonants?',
    contextDescription:
      'Every consonant shapes the air leaving your lungs! Some STOP the air and pop it (/p, b, t, d, k, g/), some SQUEEZE it into friction (/f, v, s, z, sh, th/), some send it through your NOSE (/m, n, ng/), some combine stop+friction (/ch, j/), and some GLIDE smoothly (/l, r, w, y/).',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Pinch your nose gently and try to say "mom" — you cannot! That proves /m/ is a NASAL sound!',
    elementaryExplanation:
      'Consonants are air tricks! Stops pop fast (/p, t, k/). Fricatives hiss or buzz (/f, s, sh/). Nasals hum through your nose (/m, n/). Affricates pop+hiss (/ch, j/). Approximants glide smoothly (/l, r, w, y/)!',
    learnerExplanation:
      'Linguists group English consonants by how airflow is shaped (manner of articulation): (1) Stops/plosives (/p, b, t, d, k, g/) block and release air; (2) Fricatives (/f, v, θ, ð, s, z, ʃ, ʒ, h/) push air through a narrow gap; (3) Nasals (/m, n, ŋ/) send air through the nose; (4) Affricates (/tʃ, dʒ/) start as a stop and release into a fricative; (5) Approximants/liquids & glides (/l, r, w, j/) narrow the airway without friction.',
    jaSummary:
      '子音は息の出し方で5つに分かれます：①破裂音（p,t,k）、②摩擦音（f,s,sh,th）、③鼻音（m,n,ng）、④破擦音（ch,j）、⑤接近音（l,r,w,y）。口と息の動きを意識すると発音のコツが一気につかめます。',
    linguisticExplanation:
      'Sound Walls (recommended by structured-literacy frameworks such as UFLI) organize consonants by articulatory manner and place rather than arbitrary alphabetical order, giving learners direct kinesthetic feedback.',
    visualPattern: {
      label: '5 Consonant Airflow Families',
      tiles: [
        { text: 'Stops: /p,t,k,b,d,g/', role: 'consonant' },
        { text: 'Fricatives: /f,v,s,z,ʃ,θ/', role: 'onset' },
        { text: 'Nasals: /m,n,ŋ/', role: 'vowel' },
        { text: 'Affricates: /tʃ,dʒ/', role: 'stress' },
        { text: 'Approximants: /l,r,w,j/', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'mom', note: 'Nasal /m/ — air flows through the nose.' },
      { phrase: 'sun', note: 'Fricative /s/ — continuous narrow airflow.' },
      { phrase: 'cheese', note: 'Affricate /tʃ/ — quick stop + friction.' },
    ],
    whenOriginalIsCorrect: ['Knowing how air moves makes unfamiliar sounds like /f/, /v/, /θ/ ("th"), and /r/ easy to produce physically.'],
    exceptionsAndVariations: ['Pinching your nose turns "mom" into "bob" — a fun classroom proof of nasal vs. oral stops!'],
    thinkPrompt: 'Which consonant group sends air out through your NOSE?',
    thinkOptions: [
      { id: 'a', label: 'Nasals: /m/, /n/, /ŋ/ (ng)', isBest: true, verdictNote: 'Yes! Pinching your nose immediately blocks /m/, /n/, and /ŋ/.' },
      { id: 'b', label: 'Stops: /p/, /t/, /k/', isBest: false, verdictNote: 'Stops block air in the mouth and release it in a quick pop.' },
    ],
    transferPrompt: 'Which sound is a FRICATIVE (continuous air squeezed through a narrow gap)?',
    transferOptions: [
      { id: 't1', label: '/f/ as in "fish"', isBest: true, verdictNote: 'Correct! You can hold /fffff/ smoothly as air flows past your teeth and lower lip.' },
      { id: 't2', label: '/t/ as in "top"', isBest: false, verdictNote: '/t/ is a stop (plosive) — it releases in one quick burst.' },
    ],
    relatedDiscoveryIds: ['mystery-voiced-vs-voiceless', 'mystery-minimal-pairs'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u1', reason: 'Articulation awareness for clearer pronunciation.' }],
    sources: ['UFLI Foundations: Sound Wall', 'International Phonetic Association (IPA) Consonant Chart'],
    reviewStatus: 'verified',
    classroomPrompt: 'Have students pinch their noses and try saying "My mom made nine muffins!" — laughter guaranteed, and they never forget nasals!',
  },

  /* ==================== #46: BLENDS VS DIGRAPHS ==================== */
  {
    id: 'mystery-blends-vs-digraphs',
    number: 46,
    title: 'Blends vs. Digraphs: Two Sounds Together vs. One Brand-New Sound!',
    jaTitle: 'ブレンズとダイグラフの違い：2つの音そのまま vs. 合体して1つの新音',
    emoji: '⚡',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Consonant Workshop',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'stop vs. shop',
    situation: 'Both "stop" and "shop" start with "s" + another consonant — yet "st" keeps 2 sounds while "sh" transforms into 1 completely new sound!',
    mysteryQuestion: 'What is the crucial difference between a consonant BLEND (cluster) and a consonant DIGRAPH?',
    contextDescription:
      'In a BLEND (bl, st, fl, gr), each consonant keeps its own sound — you hear BOTH (/s/ + /t/). In a DIGRAPH (sh, ch, th, wh, ph), two letters fuse together to represent ONE single phoneme (/ʃ/)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Count the sounds at the start of "stop" (/s/+/t/ = 2) vs. "shop" (/ʃ/ = 1).',
    elementaryExplanation:
      'BLEND = best friends holding hands (you hear BOTH sounds: b+l in blue, s+t in stop). DIGRAPH = magic fusion (two letters make ONE new sound: s+h = /ʃ/ in shop)!',
    learnerExplanation:
      'A consonant blend (or cluster) contains two or more consonant phonemes pronounced in sequence (bl, fl, gr, st — 2 letters, 2 sounds). A consonant digraph uses two letters to spell ONE single phoneme (sh /ʃ/, ch /tʃ/, th /θ/ or /ð/, ph /f/ — 2 letters, 1 sound).',
    jaSummary:
      '「ブレンズ（子音連結）」はbl・st・fl・grのように2つの子音がそれぞれの音を残したまま並びます。「ダイグラフ（二重音字）」はsh・ch・th・phのように2文字が合体して全く別の1つの音を作ります。',
    linguisticExplanation:
      'Distinguishing consonant blends (CC sequences of 2+ phonemes) from consonant digraphs (single-phoneme 2-letter graphemes) prevents learners from treating blends as indivisible units and ensures accurate Elkonin-box phoneme mapping.',
    visualPattern: {
      label: 'Blend (2 Letters = 2 Sounds) vs. Digraph (2 Letters = 1 Sound)',
      tiles: [
        { text: 'BLEND: s + t → /s/ /t/ (stop)', role: 'onset' },
        { text: 'vs.' },
        { text: 'DIGRAPH: sh → /ʃ/ (shop)', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'stop', note: 'Blend st- = 2 sounds (/s/ + /t/).' },
      { phrase: 'shop', note: 'Digraph sh- = 1 sound (/ʃ/).' },
      { phrase: 'blue', note: 'Blend bl- = 2 sounds (/b/ + /l/).' },
    ],
    whenOriginalIsCorrect: ['In sound boxes, a blend takes TWO boxes (| s | t |), while a digraph shares ONE box (| sh |)!'],
    exceptionsAndVariations: ['A word can even have BOTH: "splash" has a 3-letter blend (spl-) AND a digraph (-sh)!'],
    thinkPrompt: 'Which letter pair is a DIGRAPH (2 letters making ONE single phoneme)?',
    thinkOptions: [
      { id: 'a', label: 'ch (in "cheese")', isBest: true, verdictNote: 'Yes! "c" and "h" fuse into one phoneme /tʃ/.' },
      { id: 'b', label: 'gr (in "green")', isBest: false, verdictNote: '"gr" is a blend — you clearly hear both /g/ and /r/.' },
    ],
    transferPrompt: 'How many sound boxes do you need for the word "flag" (blend) vs. "fish" (digraph)?',
    transferOptions: [
      { id: 't1', label: 'flag = 4 boxes (/f-l-æ-g/), fish = 3 boxes (/f-ɪ-ʃ/)', isBest: true, verdictNote: 'Perfect! Blends get separate boxes; digraphs share one box.' },
      { id: 't2', label: 'Both need 4 boxes', isBest: false, verdictNote: '"sh" in "fish" is one phoneme /ʃ/, so "fish" has only 3 sounds.' },
    ],
    relatedDiscoveryIds: ['mystery-famous-digraphs', 'mystery-cluster-onsets', 'mystery-letters-vs-sounds'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g4', uid: 'u6', reason: 'Core elementary decoding distinction.' }],
    sources: ['UFLI Foundations: Digraphs vs. Blends', 'UK DfE Letters and Sounds Phase 3 & 4'],
    reviewStatus: 'verified',
    classroomPrompt: 'Sort 6 word cards (stop, shop, blue, chair, green, fish) into two columns: "2 Sounds (Blend)" vs. "1 New Sound (Digraph)".',
  },

  /* ==================== #47: THE FAMOUS DIGRAPHS (sh, ch, th, wh, ph) ==================== */
  {
    id: 'mystery-famous-digraphs',
    number: 47,
    title: 'The Famous 5 Digraphs: sh, ch, th, wh, and ph!',
    jaTitle: '英語の5大ダイグラフ：sh・ch・th・wh・phのひみつ',
    emoji: '🔑',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Consonant Workshop',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'ship, cheese, three, whale, phone',
    situation: 'Why does "phone" start with /f/, and why does "th" sound quiet in "three" but buzzy in "this"?',
    mysteryQuestion: 'How do the five classic H-digraphs (sh, ch, th, wh, ph) work — including the TWO sounds of "th"?',
    contextDescription:
      'The letter "h" is a master transformer! Put it after s, c, t, w, or p and you unlock five of the most common sound-spellings in English: sh (/ʃ/), ch (/tʃ/), th (quiet /θ/ in "three" & buzzy /ð/ in "this"), wh (/w/), and Greek-origin ph (/f/ in "phone", "elephant").',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Touch your throat for "three" (quiet /θ/) vs. "this" (buzzy /ð/) — same tongue-between-teeth shape, different voice switch!',
    elementaryExplanation:
      'H makes letter teams! sh = quiet /ʃ/ (ship), ch = sneeze /tʃ/ (cheese), th = tongue-tip /θ/ (three) or buzzy /ð/ (this), wh = /w/ (whale), ph = /f/ (phone, elephant)!',
    learnerExplanation:
      'Five high-frequency digraphs pair a consonant with "h": sh (/ʃ/), ch (/tʃ/), th (voiceless /θ/ in "thank, three" and voiced /ð/ in "this, that, mother"), wh (/w/ in most modern American English, as in "what, whale"), and ph (/f/ in Greek loanwords like "phone, photo, dolphin").',
    jaSummary:
      'hと組む5つの重要ダイグラフ：sh(/ʃ/)、ch(/tʃ/)、th（無声/θ/のthreeと有声/ð/のthisの2種類！）、wh(/w/)、ph(/f/：ギリシャ語由来でphoneやdolphinに登場）。',
    linguisticExplanation:
      'The digraph "th" represents two distinct phonemes: voiceless dental fricative /θ/ and voiced dental fricative /ð/. "ch" primarily spells /tʃ/, with Greek-origin /k/ ("school") and French-origin /ʃ/ ("chef"). "ph" marks Greek etymology (/f/).',
    visualPattern: {
      label: 'The 5 H-Digraph Teams',
      tiles: [
        { text: 'sh /ʃ/', role: 'consonant' },
        { text: 'ch /tʃ/', role: 'consonant' },
        { text: 'th /θ, ð/', role: 'stress' },
        { text: 'wh /w/', role: 'onset' },
        { text: 'ph /f/', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'three', note: 'Voiceless th (/θ/): gentle air past tongue tip.' },
      { phrase: 'this', note: 'Voiced th (/ð/): tongue tip + throat buzz.' },
      { phrase: 'elephant', note: 'Greek digraph "ph" spells /f/!' },
    ],
    whenOriginalIsCorrect: ['Always watch for "ch" in Greek words like "school" (/k/) and "wh" before "o" in "who" (/h/).'],
    exceptionsAndVariations: ['"wh" spells /h/ before "o" ("who", "whole"), and "ch" spells /k/ in "school", "character", "stomach".'],
    thinkPrompt: 'Which digraph spells the /f/ sound in "phone", "photo", and "dolphin"?',
    thinkOptions: [
      { id: 'a', label: 'ph', isBest: true, verdictNote: 'Yes! "ph" comes from Greek and spells /f/.' },
      { id: 'b', label: 'wh', isBest: false, verdictNote: '"wh" normally spells /w/ (or /h/ in "who").' },
    ],
    transferPrompt: 'What is the difference between "th" in "thank" and "th" in "this"?',
    transferOptions: [
      { id: 't1', label: '"thank" is voiceless /θ/ (air only); "this" is voiced /ð/ (throat buzzes)', isBest: true, verdictNote: 'Spot on! Same tongue position, voice switch OFF vs. ON.' },
      { id: 't2', label: 'They are pronounced identically', isBest: false, verdictNote: 'Touch your throat: "this" vibrates while "thank" does not.' },
    ],
    relatedDiscoveryIds: ['mystery-blends-vs-digraphs', 'mystery-voiced-vs-voiceless'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u3', reason: '"three" introduces voiceless /θ/ in Grade 3.' }],
    sources: ['UFLI Foundations: Digraphs (ck, sh, th, ch, wh, ph)', 'UK DfE Letters and Sounds'],
    reviewStatus: 'verified',
    classroomPrompt: 'Put fingers on throats and alternate "three – this – thank – that – math – mother" to feel the two "th" sounds!',
  },

  /* ==================== #48: SPECIAL TEAMS ck, ng, qu ==================== */
  {
    id: 'mystery-ck-ng-qu',
    number: 48,
    title: 'Special Teams: ck, ng, and Why "qu" Is Secretly /kw/!',
    jaTitle: '特別なつづり ck・ng・qu：なぜ「qu」は2つの音 /kw/ なの？',
    emoji: '🦆',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Consonant Workshop',
    gradeLevel: 'Both',
    challengeKind: 'exception_hunt',
    originalExpression: 'duck, king, queen',
    situation: 'Why do we write "duck" with "-ck" (never at the start of a word!), "king" with "-ng", and "queen" with "qu"?',
    mysteryQuestion: 'What secret rule tells you when to use "-ck", how "-ng" really sounds, and why "q" almost always brings "u"?',
    contextDescription:
      'Three everyday teams follow clear patterns: (1) "-ck" spells /k/ right after a SINGLE short vowel at the end of a 1-syllable word (duck, back, clock); (2) "-ng" is ONE nasal phoneme /ŋ/ (king, song — not /n/+/g/!); (3) "qu" is a team spelling TWO sounds /k/+/w/ (queen, quick)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say "king" and hold the end — notice there is no hard /g/ pop! Now say "queen" slowly: /k/ – /w/ – /iː/ – /n/.',
    elementaryExplanation:
      '• -ck = /k/ right after a short vowel (duck, clock, sock)\n• -ng = ONE nose sound /ŋ/ (king, ring, song)\n• qu = Q’s best friend U, making /kw/ (queen, question, quick)!',
    learnerExplanation:
      'English spelling uses "-ck" immediately after a short vowel in one-syllable words (duck, pick, clock), whereas "-k" follows a consonant or long vowel (milk, book, bike). The digraph "-ng" spells the single velar nasal phoneme /ŋ/ (the same sound as ん before か/が in Japanese!). Finally, "qu" is a digraph-like spelling unit representing the two-phoneme cluster /kw/.',
    jaSummary:
      '①ckは短い母音の直後にだけ使う/k/（duck, clock）。②ngは/n/+/g/ではなく鼻から抜ける1つの音/ŋ/（king, song）。③quはqとuがペアで/kw/の2音を表します（queen, question）。',
    linguisticExplanation:
      'Orthographic constraints restrict "ck" to post-short-vowel coda position. "ng" represents the single velar nasal phoneme /ŋ/. "qu" (from Latin/French orthography) represents the sequence /kw/ (or /k/ in French loans like "unique").',
    visualPattern: {
      label: '3 Smart Spelling Teams',
      tiles: [
        { text: 'short vowel + ck (/k/)', role: 'rime' },
        { text: '·' },
        { text: 'ng = 1 nasal /ŋ/', role: 'vowel' },
        { text: '·' },
        { text: 'qu = /k/+/w/', role: 'onset' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'duck', note: 'Short /ʌ/ + ck.' },
      { phrase: 'king', note: 'Single velar nasal /ŋ/ at the end.' },
      { phrase: 'queen', note: 'qu spells /k/ + /w/.' },
    ],
    whenOriginalIsCorrect: ['Never start an English word with "ck" or "ng" — they only live after vowels!'],
    exceptionsAndVariations: ['In a few words like "finger" and "hungry", you hear /ŋ/ + /g/; in "singer", it is just /ŋ/!'],
    thinkPrompt: 'Why is "duck" spelled with "-ck" while "milk" is spelled with just "-k"?',
    thinkOptions: [
      { id: 'a', label: '"ck" comes right after a single short vowel (/ʌ/); "milk" has a consonant (/l/) before /k/', isBest: true, verdictNote: 'Exactly right! Short vowel → ck; consonant or vowel team → k.' },
      { id: 'b', label: 'English chooses "ck" or "k" completely randomly', isBest: false, verdictNote: 'There is a very reliable short-vowel rule for "-ck"!' },
    ],
    transferPrompt: 'How many sounds are in "qu" at the start of "queen"?',
    transferOptions: [
      { id: 't1', label: '2 sounds: /k/ + /w/', isBest: true, verdictNote: 'Yes! "queen" = /k/ – /w/ – /iː/ – /n/ (4 sounds).' },
      { id: 't2', label: '1 sound: /k/ only', isBest: false, verdictNote: 'In "queen" you clearly hear the /w/ glide after /k/.' },
    ],
    relatedDiscoveryIds: ['mystery-famous-digraphs', 'mystery-letters-vs-sounds'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u1', reason: 'Spelling rules for everyday nouns and questions.' }],
    sources: ['UFLI Foundations: ck, ng, qu', 'UK DfE Letters and Sounds'],
    reviewStatus: 'verified',
    classroomPrompt: 'Compare "back / bike / bank" on the board and let students discover the "-ck" short-vowel rule themselves!',
  },

  /* ==================== #49: FINAL CONSONANT CLARITY ==================== */
  {
    id: 'mystery-final-consonant-clarity',
    number: 49,
    title: 'Final Consonant Clarity: Why the Last Sound Matters So Much!',
    jaTitle: '語尾の子音がカギ！cat・cap・cabを聞き分けるコツ',
    emoji: '🎯',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Consonant Workshop',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'cat, cap, cab',
    situation: 'In English, changing ONLY the final consonant completely changes the word — and a voiced final consonant also makes the vowel before it slightly longer!',
    mysteryQuestion: 'Why do English listeners pay close attention to final consonants — and how can you make them clear without adding an extra vowel?',
    contextDescription:
      'Japanese words almost always end in a vowel or "n", so English final consonants (/t, p, k, b, d, g, m, l/) can feel unusual at first. Keep your lips/tongue crisp at the end without adding "-to" or "-pu"!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Compare "cat" (short /æ/ + quiet /t/) vs. "cab" (slightly longer /æː/ + voiced /b/).',
    elementaryExplanation:
      'English words love ending on crisp consonants: ca-t, ca-p, ca-b! Close your mouth or tap your tongue lightly at the end — no extra "o" or "u" needed!',
    learnerExplanation:
      'Final consonants carry huge meaning in English (cat/cap/cab; rice/right/ride; and grammar endings like -s and -ed). A great pronunciation secret: vowels before a VOICED final consonant ("cab", "bed", "bag") are naturally held slightly longer than vowels before a VOICELESS final consonant ("cap", "bet", "back")!',
    jaSummary:
      '英語は語尾の子音だけで意味が変わります（cat/cap/cab）。後ろに「ト・プ」と母音を足さず、軽く息を止めるのがポイント。また、有声子音（b,d,g）の前の母音は少し長めに発音されるのも重要な目印です！',
    linguisticExplanation:
      'Pre-fortis clipping (vowel lengthening before voiced codas vs. shortening before voiceless codas) is one of the strongest acoustic cues native English listeners use to distinguish final /p-b/, /t-d/, and /k-g/, even when the final stop is unreleased.',
    visualPattern: {
      label: 'Same Start · Final Consonant Changes Meaning',
      tiles: [
        { text: 'ca + t (/t/)', role: 'consonant' },
        { text: '·' },
        { text: 'ca + p (/p/)', role: 'consonant' },
        { text: '·' },
        { text: 'ca: + b (/b/)', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cat', note: 'Ends in voiceless /t/ (shorter vowel).' },
      { phrase: 'cap', note: 'Ends in voiceless /p/ (lips close crisply).' },
      { phrase: 'bag', note: 'Ends in voiced /g/ (vowel /æ/ is slightly longer than in "back").' },
    ],
    whenOriginalIsCorrect: ['Never feel embarrassed about practicing final consonants — Japanese and English simply have different syllable endings!'],
    exceptionsAndVariations: ['In casual connected speech, final /t/ is often unreleased ("cat" with tongue held on the ridge) — and vowel length still signals /t/ vs. /d/!'],
    thinkPrompt: 'In which word is the vowel /æ/ naturally slightly LONGER because of the voiced final consonant?',
    thinkOptions: [
      { id: 'a', label: 'bag (ends in voiced /g/)', isBest: true, verdictNote: 'Yes! Vowels are naturally slightly longer before voiced final consonants like /b, d, g/.' },
      { id: 'b', label: 'back (ends in voiceless /k/)', isBest: false, verdictNote: 'Voiceless /k/ clips the vowel slightly shorter.' },
    ],
    transferPrompt: 'How should you pronounce the final /p/ in "cup"?',
    transferOptions: [
      { id: 't1', label: 'Close both lips cleanly on /p/ without adding a "-pu" vowel', isBest: true, verdictNote: 'Spot on! One crisp syllable: /kʌp/.' },
      { id: 't2', label: 'Say two syllables: "ka-pu"', isBest: false, verdictNote: 'That turns 1 English syllable into 2 katakana beats.' },
    ],
    relatedDiscoveryIds: ['mystery-voiced-vs-voiceless', 'mystery-syllables-and-beats'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g4', uid: 'u5', reason: 'Everyday classroom objects ending in crisp consonants (pen, bag, cap, book).' }],
    sources: ['Ladefoged: A Course in Phonetics (Pre-fortis clipping)', 'Reading Rockets'],
    reviewStatus: 'verified',
    classroomPrompt: 'Compare "back / bag" and "cap / cab" — have students stretch their hands slightly wider on the vowel of "bag" and "cab"!',
  },

  /* ==================== #50: 5 VOWEL LETTERS, ~15–20 VOWEL SOUNDS ==================== */
  {
    id: 'mystery-vowel-letters-vs-sounds',
    number: 50,
    title: '5 Vowel Letters, ~15–20 Vowel Sounds! Why A-E-I-O-U Work Overtime',
    jaTitle: '母音の文字は5つなのに、母音の音は15〜20種類もある理由',
    emoji: '🌈',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'cat, cake, car, call, about',
    situation: 'Every single one of those 5 words uses the letter "a" — and EVERY SINGLE ONE makes a DIFFERENT vowel sound!',
    mysteryQuestion: 'What makes a vowel different from a consonant, and why do 5 vowel letters spell so many sounds?',
    contextDescription:
      'Vowels are open-mouth sounds (air flows freely with your voice ON — you can sing a vowel!). Japanese has 5 main vowel sounds (a, i, u, e, o), while English has only 5 vowel letters (a, e, i, o, u, plus sometimes y) to spell roughly 15–20 distinct vowel sounds!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Look at the neighbors of "a": c-a-t (short), c-a-k-e (magic-e), c-a-r (r-controlled), a-bout (unstressed schwa)!',
    elementaryExplanation:
      'Vowels are the singing sounds with an open mouth! English only has 5 vowel letters (A, E, I, O, U) — so each letter wears different hats depending on the letters around it!',
    learnerExplanation:
      'A vowel is produced with an open vocal tract (no lip/tongue blockage) and forms the heart of every syllable. Because English uses just 5 vowel letters (plus Y) for ~15–20 vowel phonemes, spelling patterns — closed syllables, silent-e, vowel teams, r-controlled vowels, and unstressed schwa — signal which vowel sound to read.',
    jaSummary:
      '母音は口を開けて息を止めずに出す音で、すべての音節の中心です。英語はa・e・i・o・uの5文字で15〜20もの母音を表すため、cat・cake・car・aboutのように周りの文字の組み合わせで音を見分けます。',
    linguisticExplanation:
      'General American English distinguishes roughly 14–16 monophthongs and diphthongs (plus r-colored vowels), all mapped onto 5 primary vowel letters plus Y. Recognizing the 6 syllable patterns makes this mapping systematic rather than chaotic.',
    visualPattern: {
      label: 'One Letter "a" → 5 Different Vowel Sounds!',
      tiles: [
        { text: 'c[a]t /æ/', role: 'vowel' },
        { text: 'c[a]ke /eɪ/', role: 'stress' },
        { text: 'c[a]r /ɑr/', role: 'rime' },
        { text: 'c[a]ll /ɔ/', role: 'vowel' },
        { text: '[a]bout /ə/', role: 'schwa' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cat', note: 'Short a (/æ/).' },
      { phrase: 'cake', note: 'Long a (/eɪ/).' },
      { phrase: 'car', note: 'R-controlled ar (/ɑr/).' },
    ],
    whenOriginalIsCorrect: ['Knowing the vowel-pattern families turns English spelling from memorizing chaos into spotting patterns!'],
    exceptionsAndVariations: ['Regional accents (American, British, Australian) vary most in their vowel sounds — especially before /r/ and in "hot / call".'],
    thinkPrompt: 'What makes a VOWEL physically different from a consonant?',
    thinkOptions: [
      { id: 'a', label: 'Your mouth stays open and air flows freely without being blocked by lips or tongue', isBest: true, verdictNote: 'Yes! That is why you can sing any vowel clearly.' },
      { id: 'b', label: 'You always stop the air with your lips', isBest: false, verdictNote: 'Stopping air with your lips makes consonant stops like /p/ and /b/.' },
    ],
    transferPrompt: 'Why does the letter "a" sound different in "cat", "cake", "car", and "about"?',
    transferOptions: [
      { id: 't1', label: 'The surrounding spelling pattern and word stress signal which vowel sound to use', isBest: true, verdictNote: 'Exactly! Closed syllable, silent-e, bossy-r, and unstressed schwa each guide the sound.' },
      { id: 't2', label: 'English has only 5 vowel sounds total', isBest: false, verdictNote: 'English has 5 vowel LETTERS, but ~15–20 vowel SOUNDS.' },
    ],
    relatedDiscoveryIds: ['mystery-short-vowels-cvc', 'mystery-magic-e-silent-e', 'mystery-schwa-unstressed'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g4', uid: 'u6', reason: 'Transitioning from letter names to vowel sound patterns.' }],
    sources: ['UFLI Foundations: Vowel Valley Sound Wall', 'IES Practice Guide'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "cat · cake · car · call · about" on the board and underline every "a" — ask students how many different sounds one letter just made!',
  },
];
