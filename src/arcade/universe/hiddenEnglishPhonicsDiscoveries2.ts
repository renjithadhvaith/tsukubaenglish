/* 🔬 Hidden English Phonics Expansion — Part 2 (Mysteries #51–#68)
   Covers:
   - Vowel Lab (#51–#57): Short CVC/CCVC/CVCC, Magic-E, Vowel Teams, Diphthongs, R-Controlled, Schwa, Y as a Vowel
   - Spelling & Syllables (#58–#64): Hard/Soft C & G, Silent Consonants, 6 Syllable Types, 3-Letter Graphemes & Multiple Pronunciations,
     High-Frequency Exception Words, Compound Words / Prefixes / Suffixes, Multisyllabic Decoding & Inflectional Endings
   - Pronunciation Mysteries (#65–#68): Minimal Pairs, Word & Sentence Stress, Weak Forms & Reduced Speech, Clusters & Word Linking */

import type { HiddenDiscovery } from './hiddenEnglishData';

export const PHONICS_DISCOVERIES_PART2: readonly HiddenDiscovery[] = [
  /* ==================== #51: SHORT VOWELS IN CVC / CCVC / CVCC ==================== */
  {
    id: 'mystery-short-vowels-cvc',
    number: 51,
    title: 'Short Vowels in CVC, CCVC & CVCC Words (cat, bed, sit, hot, cup)',
    jaTitle: '短母音の5兄弟：子音にはさまれた短い母音（cat・bed・sit・hot・cup）',
    emoji: '🐱',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Elementary',
    challengeKind: 'spot_difference',
    originalExpression: 'cat, bed, sit, hot, cup',
    situation: 'When a single vowel is closed in by a consonant after it (CVC like "cat", CCVC like "stop", CVCC like "hand"), it almost always says its SHORT sound!',
    mysteryQuestion: 'What do the 5 short vowel sounds sound like, and why does a consonant closing the door keep them short?',
    contextDescription:
      'A "closed syllable" ends with one or more consonants after a single vowel — like closing a door behind the vowel! That pattern works in CVC (cat, bed, sit, hot, cup), CCVC (stop, frog, swim), and CVCC (hand, milk, desk)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Check the ending of "cat", "bed", "sit", "hot", "cup" — every single one ends in a consonant closing the vowel in!',
    elementaryExplanation:
      'Meet the 5 short vowels: a = /æ/ (cat), e = /ɛ/ (bed), i = /ɪ/ (sit), o = /ɑ/ (hot), u = /ʌ/ (cup)! When a consonant closes the door behind a single vowel, the vowel stays short!',
    learnerExplanation:
      'Short vowels appear reliably in closed syllables — whether simple CVC (cat, bed, sit, hot, cup), CCVC with an initial blend (stop, clap, swim), or CVCC with a final blend (hand, desk, jump). Distinguishing short /æ/ ("cap") from /ʌ/ ("cup") and /ɛ/ ("bed") from /ɪ/ ("bid") is a huge listening superpower for Japanese learners.',
    jaSummary:
      '子音で終わる閉音節では、a/e/i/o/uは「短母音」になります（cat・bed・sit・hot・cup）。CCVC（stop）やCVCC（hand, desk）でも同じルール！特にcap(/æ/)とcup(/ʌ/)の聞き分けが大切です。',
    linguisticExplanation:
      'Closed-syllable lax (short) vowels (/æ, ɛ, ɪ, ɑ/ɒ, ʌ/) are the highest-frequency regular vowel pattern in English orthography and form the core Phase 2 / Unit 1–35 foundation of structured literacy.',
    visualPattern: {
      label: 'Closed Syllable = Short Vowel (CVC · CCVC · CVCC)',
      tiles: [
        { text: 'c[a]t /æ/', role: 'vowel' },
        { text: 'b[e]d /ɛ/', role: 'vowel' },
        { text: 's[i]t /ɪ/', role: 'vowel' },
        { text: 'h[o]t /ɑ/', role: 'vowel' },
        { text: 'c[u]p /ʌ/', role: 'vowel' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cat', note: 'CVC with short a (/æ/).' },
      { phrase: 'bed', note: 'CVC with short e (/ɛ/).' },
      { phrase: 'cup', note: 'CVC with short u (/ʌ/).' },
    ],
    whenOriginalIsCorrect: ['CVC, CCVC ("swim"), and CVCC ("desk") all follow the exact same closed-syllable short-vowel pattern!'],
    exceptionsAndVariations: ['A few high-frequency closed syllables use a long vowel instead ("old", "find", "most", "child").'],
    thinkPrompt: 'Which word has a SHORT vowel in a CCVC pattern (2 consonants + 1 vowel + 1 consonant)?',
    thinkOptions: [
      { id: 'a', label: 'swim', isBest: true, verdictNote: 'Yes! s-w (CC) + i (short /ɪ/) + m (C) = CCVC!' },
      { id: 'b', label: 'cake', isBest: false, verdictNote: '"cake" is a Silent-E (VCe) word with a LONG vowel /eɪ/.' },
    ],
    transferPrompt: 'Which word has the same short vowel /ʌ/ as "cup"?',
    transferOptions: [
      { id: 't1', label: 'bus', isBest: true, verdictNote: 'Correct! Both "cup" and "bus" have short /ʌ/.' },
      { id: 't2', label: 'cat', isBest: false, verdictNote: '"cat" has short /æ/, not /ʌ/.' },
    ],
    relatedDiscoveryIds: ['mystery-magic-e-silent-e', 'mystery-vowel-letters-vs-sounds'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u6', reason: 'Foundation CVC decoding for elementary learners.' }],
    sources: ['UFLI Foundations: Short Vowels & CVC/CCVC/CVCC', 'UK DfE Letters and Sounds'],
    reviewStatus: 'verified',
    classroomPrompt: 'Compare "cap / cup" and "bed / bad / bid" — let students watch your jaw drop slightly more for /æ/ than /ɛ/!',
  },

  /* ==================== #52: SILENT-E / MAGIC-E (VCe) ==================== */
  {
    id: 'mystery-magic-e-silent-e',
    number: 52,
    title: 'Silent-E (Magic-E): How One Quiet "e" Changes "Cap" to "Cape"!',
    jaTitle: 'サイレントe（マジックe）：最後の静かなeが母音を「名前読み」に変える！',
    emoji: '✨',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'cap → cape, kit → kite, hop → hope',
    situation: 'Add one silent "e" to the end of "cap", "kit", "hop", or "cub" — the "e" stays quiet, yet the vowel before it jumps to its LONG (alphabet-name) sound!',
    mysteryQuestion: 'What does a final silent "e" do in a VCe word — and what honest exceptions should you know?',
    contextDescription:
      'In Vowel-Consonant-e (VCe) words like cake, these, bike, home, and cube, the final "e" is silent and signals that the earlier vowel says its LONG sound (its alphabet name: /eɪ, iː, aɪ, oʊ, juː/ or /uː/)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Read the pairs side by side: cap/cape, kit/kite, hop/hope, cub/cube. Notice the final "e" makes NO beat of its own!',
    elementaryExplanation:
      'Silent-E is a quiet helper at the end of a word! It stays silent and reminds the vowel before it to say its own alphabet name: c-a-k-e (A!), b-i-k-e (I!), h-o-m-e (O!), c-u-b-e (U!)!',
    learnerExplanation:
      'In VCe patterns (cake, these, bike, home, cube), final silent "e" signals a long vowel sound. Be honest about exceptions too: final "e" has OTHER jobs in English — like preventing English words from ending in "v" ("have", "give", "love") or making "c/g" soft ("dance", "large") — so not every final "e" makes a long vowel!',
    jaSummary:
      '「母音＋子音＋e（VCe）」では、最後のeは発音せず、前の母音をアルファベットの名前読み（長母音：cake, bike, home, cube）にします。ただしhave・give・loveのように「vで終わらせないためのe」という例外も知っておくと安心です！',
    linguisticExplanation:
      'Final silent-e serves multiple systematic orthographic functions in English: (1) marking long/tense vowels in VCe syllables (~70%+ of cases), (2) softening c/g ("ice", "page"), (3) preventing word-final v/u ("have", "blue"), and (4) providing a written vowel in Consonant-le syllables ("table").',
    visualPattern: {
      label: 'VCe Pattern: Quiet "e" Signals Long Vowel',
      tiles: [
        { text: 'c[a]p → c[a]p', role: 'vowel' },
        { text: 'e', role: 'silent' },
        { text: '·' },
        { text: 'b[i]k', role: 'stress' },
        { text: 'e', role: 'silent' },
        { text: '·' },
        { text: 'h[o]m', role: 'stress' },
        { text: 'e', role: 'silent' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cake', note: 'Long a (/eɪ/) with silent e.' },
      { phrase: 'bike', note: 'Long i (/aɪ/) with silent e.' },
      { phrase: 'home', note: 'Long o (/oʊ/) with silent e.' },
    ],
    whenOriginalIsCorrect: ['Long U in VCe has two flavors: /juː/ ("cube", "cute") and /uː/ ("rule", "June")!'],
    exceptionsAndVariations: ['"have", "give", "live" (verb), "love", and "come" keep a short vowel — their final "e" is there because English words do not end in bare "v"!'],
    thinkPrompt: 'Adding silent "e" to "hop" turns it into "hope". What happens to the "o" sound?',
    thinkOptions: [
      { id: 'a', label: 'It changes from short /ɑ/ to long /oʊ/ (its letter name "O")', isBest: true, verdictNote: 'Yes! hop (/hɑp/) → hope (/hoʊp/).' },
      { id: 'b', label: 'It adds a second syllable: "ho-pe"', isBest: false, verdictNote: 'Final "e" is silent, so "hope" stays 1 syllable!' },
    ],
    transferPrompt: 'Why does "have" have a silent "e" even though its "a" stays SHORT (/hæv/)?',
    transferOptions: [
      { id: 't1', label: 'English words do not end in bare "v", so silent "e" protects the "v"!', isBest: true, verdictNote: 'Awesome! Same reason for "give", "love", and "glove".' },
      { id: 't2', label: 'It is pronounced "hayv"', isBest: false, verdictNote: '"have" keeps short /æ/ — knowing the "no bare v" job explains why!' },
    ],
    relatedDiscoveryIds: ['mystery-short-vowels-cvc', 'mystery-six-syllable-types'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u1', reason: 'Reading long-vowel VCe words across G5–G6.' }],
    sources: ['UFLI Foundations: VCe (Silent-E)', 'UK DfE Letters and Sounds Phase 5 (Split Digraphs)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "cap / kit / hop / cub" on the board, then slide a sticky-note "e" onto the end of each word and read the transformation aloud!',
  },

  /* ==================== #53: VOWEL TEAMS (VOWEL DIGRAPHS) ==================== */
  {
    id: 'mystery-vowel-teams',
    number: 53,
    title: 'Vowel Teams: When Two Vowels Team Up for One Sound (rain, seed, boat)',
    jaTitle: '母音チーム（母音ダイグラフ）：2つの母音が組んで1つの音を作る',
    emoji: '⛵',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Both',
    challengeKind: 'exception_hunt',
    originalExpression: 'rain, seed, boat',
    situation: 'In "rain" (ai), "seed" (ee), and "boat" (oa), two vowel letters team up to spell ONE long vowel sound — but watch out for the famous rhyme myth!',
    mysteryQuestion: 'How do vowel teams work, and why should we NOT trust the old saying "when two vowels go walking, the first one does the talking"?',
    contextDescription:
      'Many vowel teams ARE super reliable: "ai/ay" (/eɪ/ in rain, play), "ee" (/iː/ in seed, tree), "oa" (/oʊ/ in boat, coat). However, "ea" can say /iː/ (eat), /ɛ/ (bread), or /eɪ/ (great) — so learn each team’s real pattern instead of one oversimplified rhyme!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Check "bread", "book", and "coin" — the old "first vowel talks" rhyme fails on ALL THREE!',
    elementaryExplanation:
      'Two vowels can team up as ONE sound! Reliable teams: ai/ay = /eɪ/ (rain, day), ee = /iː/ (seed, green), oa = /oʊ/ (boat, soap). And some teams have two jobs — like "ea" in "eat" (/iː/) and "bread" (/ɛ/)!',
    learnerExplanation:
      'A vowel team (vowel digraph) uses two (or more) letters to represent one vowel phoneme. High-reliability teams include ai/ay (/eɪ/), ee (/iː/), and oa (/oʊ/). Unlike the outdated "two vowels go walking" rule (which works less than half the time!), structured phonics teaches the actual frequent sound(s) of each team, including flexible teams like ea (/iː/ eat, /ɛ/ bread) and oo (/uː/ moon, /ʊ/ book).',
    jaSummary:
      'ai/ay(rain, play)、ee(seed, green)、oa(boat)のように2つの母音が組んで1つの長母音を作るのが母音チーム。ただしeaにはeat(/iː/)とbread(/ɛ/)、ooにはmoon(/uː/)とbook(/ʊ/)があるなど、チームの実際のパターンごとに覚えるのが確実です！',
    linguisticExplanation:
      'Research (Clymer 1963; Johnston 2001) showed the "two vowels go walking" generalization holds for under 45% of vowel-pair occurrences. Explicit instruction by specific grapheme (ai/ay, ee/ea, oa/ow, oo) yields far higher decoding accuracy.',
    visualPattern: {
      label: 'Reliable Vowel Teams + Flexible Teams',
      tiles: [
        { text: 'ai / ay → /eɪ/ (rain, day)', role: 'vowel' },
        { text: 'ee → /iː/ (seed)', role: 'vowel' },
        { text: 'oa → /oʊ/ (boat)', role: 'vowel' },
        { text: 'ea → /iː/ or /ɛ/ (eat / bread)', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'rain', note: 'ai team spells long /eɪ/ (usually mid-word; ay at the end: play).' },
      { phrase: 'seed', note: 'ee team reliably spells long /iː/.' },
      { phrase: 'boat', note: 'oa team reliably spells long /oʊ/.' },
    ],
    whenOriginalIsCorrect: ['Notice the position pattern: "ai" usually appears in the middle (rain, train), while "ay" appears at the end (day, play)!'],
    exceptionsAndVariations: ['"oo" has two common sounds: long /uː/ ("moon", "food", "school") and short /ʊ/ ("book", "look", "good")!'],
    thinkPrompt: 'Why do teachers prefer "ai" in "rain" and "ay" in "play"?',
    thinkOptions: [
      { id: 'a', label: '"ai" usually appears inside a syllable; "ay" usually appears at the end of a word/syllable', isBest: true, verdictNote: 'Yes! English words rarely end in bare "i", so "ay" takes over at the end.' },
      { id: 'b', label: '"ai" and "ay" make completely different sounds', isBest: false, verdictNote: 'Both spell the same long /eɪ/ sound!' },
    ],
    transferPrompt: 'Which pair proves that "ea" can make TWO different vowel sounds?',
    transferOptions: [
      { id: 't1', label: 'eat (/iː/) and bread (/ɛ/)', isBest: true, verdictNote: 'Correct! Knowing both main sounds of "ea" helps you flex and decode accurately.' },
      { id: 't2', label: 'seed and tree', isBest: false, verdictNote: 'Those use "ee", which consistently says /iː/.' },
    ],
    relatedDiscoveryIds: ['mystery-diphthongs', 'mystery-vowel-letters-vs-sounds'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u6', reason: 'Everyday food & nature words with vowel teams (bread, meat, tea, rain).' }],
    sources: ['UFLI Foundations: Vowel Teams', 'Clymer (1963) Utility of Phonic Generalizations'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "eat · tea · bread · head · great" on the board — let students discover the 3 sounds of "ea" like real detectives!',
  },

  /* ==================== #54: DIPHTHONGS (GLIDING VOWELS) ==================== */
  {
    id: 'mystery-diphthongs',
    number: 54,
    title: 'Diphthongs: Gliding Vowels That Move Inside ONE Syllable (coin, boy, cow)',
    jaTitle: '二重母音（ディフソング）：1音節の中で口の形がすべる母音',
    emoji: '🛝',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'coin, boy, cow, house',
    situation: 'Watch your lips in a mirror when you say "boy" (/ɔɪ/) or "cow" (/aʊ/) — your mouth starts in ONE vowel shape and glides smoothly into a SECOND one inside a single beat!',
    mysteryQuestion: 'What is a diphthong, and why do "oi/oy" and "ou/ow" each come in pairs?',
    contextDescription:
      'A diphthong is a "gliding vowel" — one vowel phoneme whose mouth shape moves from start to finish (like sliding down a playground slide!). Notice the smart spelling pairs: oi (middle: coin) / oy (end: boy), and ou (middle: house) / ow (end or before n/l: cow, town)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say "boooooy" slowly and watch your lips move from round /ɔ/ to smiling /ɪ/ — all in ONE syllable!',
    elementaryExplanation:
      'Diphthongs are sliding vowels! Your mouth glides smoothly: oi/oy = /ɔɪ/ (coin, boy, toy), ou/ow = /aʊ/ (house, cloud, cow, brown)!',
    learnerExplanation:
      'A diphthong is a single-syllable vowel sound that glides smoothly from one tongue/lip position to another. In phonics, the classic diphthong teams are oi/oy (/ɔɪ/: coin, oil, boy, enjoy) and ou/ow (/aʊ/: house, mouse, cow, now). Remember that "ow" also spells long /oʊ/ in words like "snow" and "yellow"!',
    jaSummary:
      '二重母音（ディフソング）は、1つの音節の中で口の形がなめらかに動く母音です。oi/oy(/ɔɪ/：coin, boy)とou/ow(/aʊ/：house, cow)が代表例。つづりの中ならoi/ou、語尾ならoy/owになりやすい法則も便利です！',
    linguisticExplanation:
      'True English phonemic diphthongs /ɔɪ/ and /aʊ/ (plus /aɪ/, and in American English tense glides /eɪ, oʊ/) exhibit dynamic formant movement within a single syllable nucleus. Orthographic position rules strongly favor oy/ow word-finally.',
    visualPattern: {
      label: 'Gliding Diphthong Pairs (Middle vs. End)',
      tiles: [
        { text: 'oi (coin) / oy (boy) → /ɔɪ/', role: 'vowel' },
        { text: '·' },
        { text: 'ou (house) / ow (cow) → /aʊ/', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'boy', note: 'oy at the end spells /ɔɪ/.' },
      { phrase: 'cow', note: 'ow at the end spells /aʊ/.' },
      { phrase: 'house', note: 'ou inside the word spells /aʊ/.' },
    ],
    whenOriginalIsCorrect: ['Keep a diphthong inside ONE smooth syllable beat — not two separate chopped beats!'],
    exceptionsAndVariations: ['"ow" has TWO main jobs: /aʊ/ ("cow", "brown", "town") and long /oʊ/ ("snow", "yellow", "window")!'],
    thinkPrompt: 'Why is "boy" spelled with "oy" while "coin" is spelled with "oi"?',
    thinkOptions: [
      { id: 'a', label: '"oi" is used inside a word/syllable; "oy" is used at the end of a word/syllable', isBest: true, verdictNote: 'Yes! Same pattern as ai/ay — English avoids ending words in bare "i".' },
      { id: 'b', label: '"oy" is pronounced differently from "oi"', isBest: false, verdictNote: 'Both spell the exact same /ɔɪ/ glide!' },
    ],
    transferPrompt: 'Which two words show the TWO different sounds of "ow"?',
    transferOptions: [
      { id: 't1', label: 'cow (/aʊ/) and snow (/oʊ/)', isBest: true, verdictNote: 'Spot on! Knowing both sounds of "ow" makes reading much smoother.' },
      { id: 't2', label: 'coin and boy', isBest: false, verdictNote: 'Those use oi/oy, both making /ɔɪ/.' },
    ],
    relatedDiscoveryIds: ['mystery-vowel-teams', 'mystery-vowel-letters-vs-sounds'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u4', reason: 'Colors like "brown" and "yellow" showcase both sounds of "ow".' }],
    sources: ['UFLI Foundations: Diphthongs (oi/oy, ou/ow)', 'UK DfE Letters and Sounds'],
    reviewStatus: 'verified',
    classroomPrompt: 'Have students say "brown snow" and notice how the exact same letters "ow" make /aʊ/ in "brown" and /oʊ/ in "snow"!',
  },

  /* ==================== #55: R-CONTROLLED VOWELS ("BOSSY R") ==================== */
  {
    id: 'mystery-r-controlled-vowels',
    number: 55,
    title: 'R-Controlled Vowels ("Bossy R"): Why "Car", "Bird", and "Corn" Sound Different!',
    jaTitle: 'Rに支配される母音（ボッシーR）：car・bird・cornの母音が変わる理由',
    emoji: '🚗',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'car, bird, corn, fern, burn',
    situation: 'When the letter "r" stands right after a vowel, it takes control and changes the vowel so it is NEITHER short NOR long!',
    mysteryQuestion: 'Why do "er" (fern), "ir" (bird), and "ur" (burn) all sound IDENTICAL in American English?',
    contextDescription:
      'Put "r" after a vowel and it blends into one r-colored vowel sound: "ar" = /ɑr/ (car, star), "or" = /ɔr/ (corn, fork), and the amazing triplets "er / ir / ur" ALL make the exact same /ɝ/ sound (her, bird, burn, nurse, soccer)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say "her", "bird", and "burn" out loud — hear how all three vowels merge into the exact same /ɝ/ sound!',
    elementaryExplanation:
      'When "r" stands right after a vowel, it becomes "Bossy R"! ar = /ɑr/ (car, star), or = /ɔr/ (corn, horse), and er / ir / ur are sound triplets that all say /ɝ/ (her, bird, turtle)!',
    learnerExplanation:
      'In r-controlled syllables, a following /r/ alters the vowel quality completely: ar (/ɑr/: car, park), or (/ɔr/: corn, sport), and the three spellings er, ir, ur all represent the same stressed r-colored vowel /ɝ/ (fern, bird, burn). Because er/ir/ur sound identical, spelling them relies on frequency ("er" is most common, especially at word endings like "teacher", "water") and word-family memory.',
    jaSummary:
      '母音の直後にrが来ると、短母音でも長母音でもない「R制御母音」になります。ar(car)、or(corn)、そしてer・ir・ur（fern・bird・burn）の3つはなんとまったく同じ/ɝ/の音！単語の語尾ではerが最も多く使われます。',
    linguisticExplanation:
      'In rhotic varieties such as General American English, historical vowels /ɛ, ɪ, ʌ/ merged before tautosyllabic /r/ into a single rhotacized central vowel /ɝ/ (stressed) or /ɚ/ (unstressed, as in "teacher", "doctor").',
    visualPattern: {
      label: '3 R-Controlled Vowel Sounds',
      tiles: [
        { text: 'ar → /ɑr/ (car)', role: 'vowel' },
        { text: 'or → /ɔr/ (corn)', role: 'vowel' },
        { text: 'er · ir · ur → /ɝ/ (her, bird, burn)', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'car', note: 'ar spells /ɑr/.' },
      { phrase: 'bird', note: 'ir spells /ɝ/.' },
      { phrase: 'corn', note: 'or spells /ɔr/.' },
    ],
    whenOriginalIsCorrect: ['Curl or bunch your tongue slightly back for /r/ without touching the roof of your mouth!'],
    exceptionsAndVariations: ['After "w", "or" often sounds like /ɝ/ ("work", "world", "word"), and "ar" sounds like /ɔr/ ("warm", "water")!'],
    thinkPrompt: 'Which three r-controlled spellings make the EXACT same /ɝ/ sound in American English?',
    thinkOptions: [
      { id: 'a', label: 'er, ir, and ur (as in her, bird, burn)', isBest: true, verdictNote: 'Yes! They are sound triplets — identical in pronunciation!' },
      { id: 'b', label: 'ar, or, and er', isBest: false, verdictNote: '"ar" (car) and "or" (corn) each have their own distinct vowel sound.' },
    ],
    transferPrompt: 'Which word has the "w + or = /ɝ/" surprise pattern (sounding like "er" instead of "corn")?',
    transferOptions: [
      { id: 't1', label: 'world (sounds like /wɝld/)', isBest: true, verdictNote: 'Great catch! "work", "word", and "world" all use /ɝ/ after "w".' },
      { id: 't2', label: 'sport', isBest: false, verdictNote: '"sport" keeps the regular /ɔr/ sound like "corn".' },
    ],
    relatedDiscoveryIds: ['mystery-schwa-unstressed', 'mystery-six-syllable-types'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g5', uid: 'u8', reason: 'Jobs ending in -er/-or (teacher, singer, doctor, actor).' }],
    sources: ['UFLI Foundations: R-Controlled Vowels', 'UK DfE Letters and Sounds'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "her · bird · nurse · work" on the board — ask students what surprising sound all four different vowel letters share!',
  },

  /* ==================== #56: SCHWA /ə/ — THE MOST COMMON SOUND IN ENGLISH ==================== */
  {
    id: 'mystery-schwa-unstressed',
    number: 56,
    title: 'Schwa /ə/: The Sneaky Unstressed Vowel Hiding in Almost Every Long Word!',
    jaTitle: 'シュワ音 /ə/：英語で一番よく出てくる「力の抜けたあいまい母音」',
    emoji: '👻',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Both',
    challengeKind: 'exception_hunt',
    originalExpression: 'about, pencil, family, banana',
    situation: 'Why does the "a" in "about", the "i" in "pencil", and the "a"s in "banana" all relax into a tiny, lazy "uh" sound /ə/?',
    mysteryQuestion: 'What is schwa (/ə/), why can ANY vowel letter become schwa, and how does it power English rhythm?',
    contextDescription:
      'Schwa (/ə/) is the #1 most common vowel sound in English! Whenever a syllable is UNSTRESSED (weak), its vowel relaxes in the center of your mouth into a quick, soft /ə/ — whether it is spelled a (about), e (taken), i (pencil), o (memory), or u (support)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say "ba-NA-na" with a big beat on NA — notice how the weak first and last "a"s shrink into soft "uh" (/bəˈnænə/)!',
    elementaryExplanation:
      'Schwa (/ə/) is the sleepy ghost vowel! When a syllable is NOT the loud beat, ANY vowel letter (a, e, i, o, u) can put on a ghost costume and whisper a quick, relaxed "uh" — like "a-BOUT" and "ba-NA-na"!',
    learnerExplanation:
      'Schwa (/ə/) is an unstressed, centralized mid vowel. Because English is stress-timed, unstressed syllables shorten and reduce toward /ə/ regardless of spelling ("about", "pencil", "family", "banana", "America"). Learning to spot schwa explains why English spelling and pronunciation often diverge in multisyllabic words — and you can practise hunting schwa in The Schwa Heist game!',
    jaSummary:
      'シュワ（/ə/）は英語で最も頻出する母音です。アクセントのない弱い音節では、a・e・i・o・uのどの文字でも口に力を入れない短い「ア」のような音/ə/に弱まります（about, pencil, banana）。英語らしいリズムの秘密です！',
    linguisticExplanation:
      'Vowel reduction to schwa /ə/ in unstressed syllables is a defining phonological feature of English stress-timed rhythm. Note also rhotic schwa /ɚ/ in unstressed "-er/-or/-ar" endings ("teacher", "doctor") vs. plain schwa /ə/.',
    visualPattern: {
      label: 'ANY Vowel Letter Can Hide Schwa /ə/ in Weak Syllables!',
      tiles: [
        { text: '[a]bout → /ə/', role: 'schwa' },
        { text: 'penc[i]l → /ə/', role: 'schwa' },
        { text: 'fam[i]ly → /ə/', role: 'schwa' },
        { text: 'b[a]NAn[a] → /ə/', role: 'schwa' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'about', note: 'Unstressed first "a" = schwa /ə/ (/əˈbaʊt/).' },
      { phrase: 'pencil', note: 'Unstressed "-il" reduces to schwa /ə/ (/ˈpɛnsəl/).' },
      { phrase: 'family', note: 'Medial unstressed "i" reduces to /ə/ (often even elided: /ˈfæməli/ or /ˈfæmli/).' },
    ],
    whenOriginalIsCorrect: ['Never stress a schwa syllable — keeping it quick and relaxed makes your English sound immediately more natural!'],
    exceptionsAndVariations: ['In unstressed "-er/-or/-ar" endings ("computer", "doctor"), schwa teams up with /r/ as rhotic schwa /ɚ/!'],
    thinkPrompt: 'Which vowel letter(s) can make the schwa /ə/ sound in an unstressed syllable?',
    thinkOptions: [
      { id: 'a', label: 'ANY of the five vowel letters (a, e, i, o, u)', isBest: true, verdictNote: 'Yes! That is why schwa is the master of disguise in English spelling.' },
      { id: 'b', label: 'Only the letter "u"', isBest: false, verdictNote: 'a (about), e (problem), i (pencil), o (memory), and u (support) ALL make schwa!' },
    ],
    transferPrompt: 'In "ba-NA-na", which syllables contain the schwa /ə/ sound?',
    transferOptions: [
      { id: 't1', label: 'The 1st and 3rd syllables (ba- and -na), because they are unstressed', isBest: true, verdictNote: 'Spot on! /bəˈnænə/ has schwas on the weak 1st and 3rd syllables, and full /æ/ on stressed NA.' },
      { id: 't2', label: 'The middle syllable (-NA-)', isBest: false, verdictNote: 'The middle syllable is the loud stressed beat (/næ/), never schwa!' },
    ],
    relatedDiscoveryIds: ['mystery-word-sentence-stress', 'mystery-weak-forms-reduced-speech'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g6', uid: 'u2', reason: 'Play The Schwa Heist (ghost game) right from any unit!' }],
    sources: ['UFLI Foundations: Schwa', 'Ladefoged: Vowel Reduction in English'],
    reviewStatus: 'verified',
    classroomPrompt: 'Have students say "BA-NA-NA" with equal robotic stress, then "bə-NA-nə" with relaxed schwas — hear the instant difference!',
  },

  /* ==================== #57: THE LETTER Y AS A VOWEL ==================== */
  {
    id: 'mystery-y-as-a-vowel',
    number: 57,
    title: 'The Secret Vowel "Y": Consonant in "Yes", Vowel in "Happy", "Sky" & "Gym"!',
    jaTitle: '変身する文字「Y」：子音（yes）と3つの母音（happy・sky・gym）',
    emoji: '🎭',
    theme: 'Phonics & Sounds',
    explorerCategory: 'Vowel Lab',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'yes, happy, sky, gym',
    situation: 'People say "A, E, I, O, U — and sometimes Y!" When is Y a consonant, and what THREE vowel sounds can Y make?',
    mysteryQuestion: 'How can you tell whether the letter "y" is acting as a consonant or a vowel — and which vowel sound it will make?',
    contextDescription:
      'At the START of a word/syllable ("yes", "yellow", "you"), Y is a consonant (/j/). Anywhere ELSE, Y puts on a vowel hat: (1) At the end of a 1-syllable word → long /aɪ/ ("sky", "fly", "my"); (2) At the end of a 2+ syllable word → long /iː/ ("happy", "sunny", "candy"); (3) Inside a closed syllable → short /ɪ/ ("gym", "myth")!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Count the syllables: 1-syllable "sky" ends in /aɪ/, while 2-syllable "hap-py" ends in /iː/!',
    elementaryExplanation:
      'Y is a shapeshifter! At the start = consonant /j/ (yes, yellow). At the end of a SHORT word = /aɪ/ (my, sky, fly). At the end of a LONGER word = /iː/ (happy, sunny, baby)!',
    learnerExplanation:
      'The letter "y" acts as a consonant (/j/) only in syllable-initial position ("yes, year, young"). As a vowel, it follows three clean patterns: long /aɪ/ at the end of stressed 1-syllable words ("my, sky, cry, try"), long /iː/ at the end of unstressed multisyllabic words ("happy, baby, funny, family"), and short /ɪ/ in Greek-origin closed syllables ("gym, system, bicycle").',
    jaSummary:
      '文字Yは位置で役割が変わります。①語頭＝子音/j/（yes, yellow）。②短い1音節語の語尾＝/aɪ/（my, sky, fly）。③2音節以上の語尾＝/iː/（happy, sunny, baby）。④語中＝短い/ɪ/（gym）。ルールを知ると迷いません！',
    linguisticExplanation:
      'Because English orthography avoids word-final "i", "y" serves as the default word-final spelling for both /aɪ/ (monosyllables) and unstressed /iː/ (polysyllables), and marks Greek upsilon (/ɪ/) in words like "gym" and "rhythm".',
    visualPattern: {
      label: 'The 4 Jobs of "Y"',
      tiles: [
        { text: '[y]es → /j/ (consonant)', role: 'consonant' },
        { text: 'sk[y] → /aɪ/ (1 syl)', role: 'stress' },
        { text: 'happ[y] → /iː/ (2+ syl)', role: 'vowel' },
        { text: 'g[y]m → /ɪ/', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'yes', note: 'Consonant /j/ at the start.' },
      { phrase: 'happy', note: 'Long /iː/ at the end of a 2-syllable word.' },
      { phrase: 'sky', note: 'Long /aɪ/ at the end of a 1-syllable word.' },
    ],
    whenOriginalIsCorrect: ['This 1-syllable (/aɪ/) vs. 2+-syllable (/iː/) rule works on almost every English word ending in "-y"!'],
    exceptionsAndVariations: ['Verbs like "reply" and "July" end in /aɪ/ because the final syllable is STRESSED!'],
    thinkPrompt: 'In the 2-syllable word "sunny", what sound does the final "y" make?',
    thinkOptions: [
      { id: 'a', label: 'Long /iː/ (like "ee")', isBest: true, verdictNote: 'Yes! Unstressed final "y" in 2+ syllable words says /iː/ (sunny, happy, candy).' },
      { id: 'b', label: 'Long /aɪ/ (like "my")', isBest: false, verdictNote: '/aɪ/ is for 1-syllable words like "my", "sky", and "fly".' },
    ],
    transferPrompt: 'In which word is "y" acting as a CONSONANT (/j/)?',
    transferOptions: [
      { id: 't1', label: 'yellow', isBest: true, verdictNote: 'Correct! At the start of a syllable ("yellow", "yes"), Y is a consonant.' },
      { id: 't2', label: 'gym', isBest: false, verdictNote: 'In "gym", Y is the syllable’s vowel (/ɪ/).' },
    ],
    relatedDiscoveryIds: ['mystery-vowel-letters-vs-sounds', 'mystery-six-syllable-types'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u2', reason: '"happy", "hungry", "sleepy" all show final -y = /iː/!' }],
    sources: ['UFLI Foundations: Y as a Vowel', 'UK DfE Letters and Sounds'],
    reviewStatus: 'verified',
    classroomPrompt: 'Sort "yes · my · happy · fly · sunny · gym · yellow" into Y’s 4 jobs on the board!',
  },

  /* ==================== #58: HARD & SOFT C AND G ==================== */
  {
    id: 'mystery-hard-soft-c-g',
    number: 58,
    title: 'Hard & Soft C and G: Watch the Very Next Letter! (cat vs. city · go vs. giraffe)',
    jaTitle: '硬い音とやわらかい音のC・G：次の文字（e・i・y）に注目！',
    emoji: '🦒',
    theme: 'Spelling Patterns',
    explorerCategory: 'Spelling & Syllables',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'cat vs. city · go vs. giraffe',
    situation: 'Why does "c" sound like /k/ in "cat" but /s/ in "city" — and why does "g" sound like /g/ in "go" but /dʒ/ in "giraffe"?',
    mysteryQuestion: 'Which three vowel letters turn "c" soft (/s/) and often turn "g" soft (/dʒ/)?',
    contextDescription:
      'Look at the letter RIGHT AFTER c or g! Before e, i, or y, "c" ALWAYS turns soft /s/ (cent, city, cycle, ice, pencil) and "g" USUALLY turns soft /dʒ/ (gem, giraffe, gym, orange, page)! Before a, o, u, or a consonant, they stay hard (/k/ and /g/)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Check the letter right after "c" in "city", "cent", "cycle", "ice" — it is ALWAYS e, i, or y!',
    elementaryExplanation:
      'E, I, and Y are the magic softening letters! C + e/i/y = soft /s/ (city, ice, pencil). G + e/i/y = soft /dʒ/ (giraffe, gym, orange). Any other letter = hard /k/ (cat) or /g/ (go)!',
    learnerExplanation:
      'The letter "c" has almost 100% predictability: before e, i, or y it spells /s/ ("city, center, ice, bicycle"); elsewhere it spells /k/ ("cat, cup, clock"). The letter "g" follows the same rule ("gem, giraffe, gym, page"), with a small group of common Germanic everyday words that keep hard /g/ before e/i ("get, give, girl, gift, tiger")!',
    jaSummary:
      'CとGは「直後の文字」で音が決まります！後ろにe・i・yが来ると、Cは必ずやわらかい/s/（city, ice, pencil）、Gも多くの場合やわらかい/dʒ/（giraffe, orange, gym）に。ただしget・give・girl・tigerなど身近な語は硬い/g/のままという例外も覚えておこう！',
    linguisticExplanation:
      'Palatalization of Latin/French /k, g/ before front vowels (e, i, y) entered English via Norman French loanwords; core Old English/Germanic words ("get, give, girl, begin") resisted palatalization, explaining the exceptions for "g".',
    visualPattern: {
      label: 'Before e · i · y → Soft! Otherwise → Hard!',
      tiles: [
        { text: 'c + a/o/u → /k/ (cat)', role: 'consonant' },
        { text: 'c + e/i/y → /s/ (city)', role: 'stress' },
        { text: 'g + a/o/u → /g/ (go)', role: 'consonant' },
        { text: 'g + e/i/y → /dʒ/ (giraffe)', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'city', note: 'c + i → soft /s/.' },
      { phrase: 'giraffe', note: 'g + i → soft /dʒ/.' },
      { phrase: 'girl', note: 'High-frequency Germanic exception: hard /g/ before "i"!' },
    ],
    whenOriginalIsCorrect: ['Look at "bicycle" and "circus" — BOTH have a soft C AND a hard C in the exact same word!'],
    exceptionsAndVariations: ['Remember the famous hard-G exceptions: get, give, girl, gift, tiger, finger, begin.'],
    thinkPrompt: 'Look at the word "circus". Why are its two "c" letters pronounced differently?',
    thinkOptions: [
      { id: 'a', label: 'The first "c" is before "i" (soft /s/); the second "c" is before "u" (hard /k/)!', isBest: true, verdictNote: 'Brilliant! /ˈsɝkəs/ follows the e-i-y rule to perfection!' },
      { id: 'b', label: 'Both "c" letters sound like /k/', isBest: false, verdictNote: 'The first "c" is followed by "i", so it softens to /s/.' },
    ],
    transferPrompt: 'Which word is a common EXCEPTION where "g" stays HARD /g/ even before "e" or "i"?',
    transferOptions: [
      { id: 't1', label: 'girl (and get, give, tiger)', isBest: true, verdictNote: 'Yes! Everyday Old English words often keep hard /g/ before e/i.' },
      { id: 't2', label: 'orange', isBest: false, verdictNote: '"orange" has soft /dʒ/ right before silent "e".' },
    ],
    relatedDiscoveryIds: ['mystery-magic-e-silent-e', 'mystery-three-letter-graphemes'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g4', uid: 'u5', reason: '"pencil" shows soft c before i; "giraffe" & "orange" show soft g.' }],
    sources: ['UFLI Foundations: Hard & Soft C/G', 'Reading Rockets'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "circus", "bicycle", and "garage" on the board — challenge students to color-code the hard vs. soft letters!',
  },

  /* ==================== #59: SILENT LETTERS & SILENT CONSONANTS ==================== */
  {
    id: 'mystery-silent-consonants',
    number: 59,
    title: 'Silent Consonants: Ghosts of English History (knight, write, lamb, island)',
    jaTitle: '発音しない子音（黙字）：英語の歴史が残したサイレント文字',
    emoji: '🏰',
    theme: 'Spelling Patterns',
    explorerCategory: 'Spelling & Syllables',
    gradeLevel: 'Both',
    challengeKind: 'exception_hunt',
    originalExpression: 'knight, write, lamb, island, honest',
    situation: 'Why on earth do we write a "k" in "know/knight", a "w" in "write", a "b" in "lamb/climb", and an "h" in "hour/honest" if nobody says them?',
    mysteryQuestion: 'Are silent consonants random mistakes — or clues to how English used to be pronounced centuries ago?',
    contextDescription:
      'Most silent consonants are history fossils! Centuries ago, English speakers actually pronounced the /k/ in "knight" and the /w/ in "write"! Pronunciation changed faster than spelling, leaving helpful spelling families behind: kn- (know, knee, knife), wr- (write, wrong), -mb (lamb, climb, thumb), and silent h (hour, honest)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Notice how silent-letter words travel in families: kn- (know, knee, knife), wr- (write, wrap, wrong), -mb (climb, comb, lamb)!',
    elementaryExplanation:
      'Silent letters are time-travel ghosts! Long ago, people said them out loud — now they stay quiet! Common silent teams: kn- (know, knee), wr- (write, wrong), -mb (climb, lamb), silent h (hour)!',
    learnerExplanation:
      'Silent consonants reflect English sound history and word-family connections: kn- (/n/: know, knee, knife, knight), wr- (/r/: write, wrong, wrap), -mb (/m/: lamb, climb, thumb, comb), silent "h" in French-origin words ("hour, honest"), and silent "l" ("walk, talk, half"). Sometimes a "silent" letter wakes up in a related word: "sign" → "signal", "bomb" → "bombard"!',
    jaSummary:
      'knowのk、writeのw、climbのb、hourのhなど、発音しない黙字（サイレント文字）は昔の英語の発音の名残です。kn-・wr-・-mbなど仲間ごとに覚えると整理しやすく、sign→signalのように関連語で音が復活することもあります！',
    linguisticExplanation:
      'Initial /kn-/ and /wr-/ clusters simplified to /n/ and /r/ in Early Modern English after printing standardized spelling. Meanwhile, morphological relatives preserve silent letters to signal shared roots (sign/signature, muscle/muscular).',
    visualPattern: {
      label: 'Silent Consonant Families (Fossils of History)',
      tiles: [
        { text: '[k]now', role: 'silent' },
        { text: '[w]rite', role: 'silent' },
        { text: 'lam[b]', role: 'silent' },
        { text: 'is[l]and', role: 'silent' },
        { text: '[h]our', role: 'silent' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'write', note: 'Silent w in wr- (/raɪt/) — sounds identical to "right"!' },
      { phrase: 'know', note: 'Silent k in kn- (/noʊ/) — sounds identical to "no"!' },
      { phrase: 'walk', note: 'Silent l in -alk (/wɔk/).' },
    ],
    whenOriginalIsCorrect: ['Silent letters even help readers tell homophones apart on the page: "know / no", "write / right", "hour / our"!'],
    exceptionsAndVariations: ['Watch silent letters wake up in word families: "sign" (silent g) → "signal" (/g/ is heard!).'],
    thinkPrompt: 'Why do "know" and "no" sound identical even though "know" starts with "k"?',
    thinkOptions: [
      { id: 'a', label: 'The "k" in kn- is silent today (a fossil from older English), so both say /noʊ/', isBest: true, verdictNote: 'Yes! And the silent "k" helps our eyes tell "know" and "no" apart instantly.' },
      { id: 'b', label: 'You should pronounce /k/ clearly before /n/', isBest: false, verdictNote: 'Modern English drops the /k/ in all kn- words (know, knee, knife, knight).' },
    ],
    transferPrompt: 'In which word does a silent letter WAKE UP and get pronounced in a related word?',
    transferOptions: [
      { id: 't1', label: 'sign (silent g) → signal (/g/ is pronounced!)', isBest: true, verdictNote: 'Awesome! Spelling keeps the "g" to show the family link between sign and signal.' },
      { id: 't2', label: 'cat → cats', isBest: false, verdictNote: 'Neither "cat" nor "cats" has a silent consonant.' },
    ],
    relatedDiscoveryIds: ['mystery-high-frequency-exceptions', 'mystery-three-letter-graphemes'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g7', uid: 'u1', reason: 'Everyday JHS verbs like "know", "write", "walk", "listen" have silent consonants.' }],
    sources: ['UFLI Foundations: Silent Letters (kn, wr, mb)', 'Crystal: Spell It Out'],
    reviewStatus: 'verified',
    classroomPrompt: 'Ask students to cross out the silent letter in "know · write · listen · walk · climb · hour" — notice how familiar these classroom words are!',
  },

  /* ==================== #60: SIX SYLLABLE TYPES (OPEN, CLOSED, VCe, VT, R-CTRL, C-le) ==================== */
  {
    id: 'mystery-six-syllable-types',
    number: 60,
    title: 'The 6 Syllable Types: The Secret Map Behind Almost Every English Word!',
    jaTitle: '英語の6つの音節タイプ：長い単語もこの6パターンで読める！',
    emoji: '🗺️',
    theme: 'Spelling Patterns',
    explorerCategory: 'Spelling & Syllables',
    gradeLevel: 'Junior High',
    challengeKind: 'spot_difference',
    originalExpression: 'go vs. got · table · paper',
    situation: 'Why is "o" LONG in "go" and "robot", yet SHORT in "got" and "robin"? The secret is whether the syllable door is OPEN or CLOSED!',
    mysteryQuestion: 'What are the 6 English syllable types, and how do they predict vowel sounds in long words?',
    contextDescription:
      'Almost every English syllable belongs to one of 6 types: (1) Closed (cat, rab-bit → short vowel), (2) Open (go, ti-ger → ends in vowel = long vowel!), (3) VCe (cake, in-side), (4) Vowel Team (rain, tea-cher), (5) R-Controlled (car, mar-ket), and (6) Consonant-le (ta-ble, ap-ple → /əl/)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Compare "go" (nothing closes the door after "o" → OPEN → long /oʊ/) vs. "got" ("t" closes the door → CLOSED → short /ɑ/)!',
    elementaryExplanation:
      'Open door = vowel shouts its long name ("go", "hi", "me", "ti-ger")! Closed door = consonant stops it, so the vowel stays short ("got", "hit", "men", "rab-bit")!',
    learnerExplanation:
      'Knowing the 6 syllable types (Closed, Open, VCe, Vowel Team, R-Controlled, and Consonant-le) gives learners a reliable toolkit for decoding unfamiliar multisyllabic words: for example, "ta-ble" = Open (ta /teɪ/) + Consonant-le (ble /bəl/), while "ap-ple" = Closed (ap /æp/) + Consonant-le (ple /pəl/)!',
    jaSummary:
      '英語の音節は6種類：①閉音節(got：短母音)、②開音節(go：母音で終わり長母音)、③VCe(cake)、④母音チーム(rain)、⑤R制御(car)、⑥子音+le(ta-ble, ap-ple)。この6つを知ると初見の長い単語も推測できます！',
    linguisticExplanation:
      'The six-syllable-type taxonomy (widely used in structured literacy / UFLI / Orton-Gillingham) systematically explains orthographic doubling too: "ti-ger" (1 consonant → open first syllable /taɪ/) vs. "rab-bit" / "ap-ple" (doubled consonant closes the first syllable, keeping the vowel short!).',
    visualPattern: {
      label: 'The 6 Syllable Types',
      tiles: [
        { text: '1. Closed: got', role: 'consonant' },
        { text: '2. Open: go', role: 'stress' },
        { text: '3. VCe: cake', role: 'silent' },
        { text: '4. Team: rain', role: 'vowel' },
        { text: '5. R-ctrl: car', role: 'rime' },
        { text: '6. C-le: ta-ble', role: 'schwa' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'go', note: 'Open syllable → long /oʊ/.' },
      { phrase: 'table', note: 'Open (ta) + Consonant-le (ble).' },
      { phrase: 'apple', note: 'Closed (ap) + Consonant-le (ple) — doubled "p" keeps "a" short!' },
    ],
    whenOriginalIsCorrect: ['Notice how "ta-ble" (1 b → long /eɪ/) vs. "ap-ple" (2 p’s → short /æ/) explains WHY English doubles consonants!'],
    exceptionsAndVariations: ['Remember that unstressed open syllables often relax to schwa (e.g., the "a" in "a-bout" or "ba-na-na")!'],
    thinkPrompt: 'Why is the "a" LONG in "ta-ble" (/teɪbəl/) but SHORT in "ap-ple" (/æpəl/)?',
    thinkOptions: [
      { id: 'a', label: '"ta-" is an OPEN syllable (long /eɪ/), while doubled "pp" makes "ap-" a CLOSED syllable (short /æ/)!', isBest: true, verdictNote: 'Yes! Doubling the consonant closes the first syllable to protect the short vowel.' },
      { id: 'b', label: 'Both words have the same "a" sound', isBest: false, verdictNote: 'Listen closely: "table" has long /eɪ/, while "apple" has short /æ/.' },
    ],
    transferPrompt: 'Which syllable type is the word "me" (or "hi" or "she")?',
    transferOptions: [
      { id: 't1', label: 'Open syllable (ends in a single vowel → long vowel sound)', isBest: true, verdictNote: 'Spot on! No consonant closes the door, so the vowel says its long name.' },
      { id: 't2', label: 'Closed syllable', isBest: false, verdictNote: 'A closed syllable must end in a consonant (like "met" or "hit").' },
    ],
    relatedDiscoveryIds: ['mystery-short-vowels-cvc', 'mystery-multisyllabic-decoding'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g6', uid: 'u1', reason: 'Decoding multisyllabic JHS-ready words with confidence.' }],
    sources: ['UFLI Foundations: 6 Syllable Types', 'Reading Rockets: Six Syllable Types'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "diner" vs. "dinner" and "tiger" vs. "rabbit" on the board — watch students’ eyes light up when they see WHY consonants double!',
  },

  /* ==================== #61: THREE-LETTER GRAPHEMES & MULTIPLE PRONUNCIATIONS ==================== */
  {
    id: 'mystery-three-letter-graphemes',
    number: 61,
    title: '3-Letter Graphemes & Shape-Shifters: -tch, -dge, -igh, and "-ough"!',
    jaTitle: '3文字で1つの音（tch・dge・igh）と、同じつづりで違う音（ough）',
    emoji: '🦉',
    theme: 'Spelling Patterns',
    explorerCategory: 'Spelling & Syllables',
    gradeLevel: 'Junior High',
    challengeKind: 'exception_hunt',
    originalExpression: 'catch, bridge, night, though vs. through',
    situation: 'In "catch" (-tch), "bridge" (-dge), and "night" (-igh), THREE letters team up for ONE sound — while "-ough" famously has multiple pronunciations!',
    mysteryQuestion: 'When do we use 3-letter graphemes like "-tch", "-dge", and "-igh", and how do we handle graphemes with multiple sounds?',
    contextDescription:
      'Just like "-ck", the 3-letter graphemes "-tch" (/tʃ/ in catch, watch, kitchen) and "-dge" (/dʒ/ in bridge, fridge, badge) protect a SINGLE short vowel right before them! Meanwhile, "-igh" reliably spells long /aɪ/ (night, light, high, right). On the flip side, one spelling like "-ough" can spell different sounds (though /oʊ/, through /uː/, tough /ʌf/, thought /ɔt/) — so always pair pattern knowledge with real word listening!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Compare "catch" (short vowel → -tch) vs. "lunch" (consonant n → -ch), and "bridge" (short vowel → -dge) vs. "large" (r → -ge)!',
    elementaryExplanation:
      'Sometimes 3 letters make ONE sound: -tch = /tʃ/ (catch, watch), -dge = /dʒ/ (bridge), -igh = /aɪ/ (night, light, right)!',
    learnerExplanation:
      'Three-letter graphemes (trigraphs) map 3 letters to 1 phoneme: -tch (/tʃ/) and -dge (/dʒ/) follow a single short vowel in 1-syllable base words (catch, match; bridge, edge), while -igh spells long /aɪ/ (night, light, bright, high). English also has polyphonic graphemes like "ough" (though, through, thought, enough) and "ear" (hear, bear, learn), reminding us to learn reliable patterns AND check pronunciation for famous exceptions.',
    jaSummary:
      'tch(catch)・dge(bridge)・igh(night)のように「3文字で1つの音」を表すつづり（トライグラフ）があります。特にtchとdgeは直前が短母音という明快なルール！一方oughのように1つのつづりが複数の音を持つ例もあるので、音とセットで覚えましょう。',
    linguisticExplanation:
      'Orthographic trigraphs (-tch, -dge, -igh) follow strong positional/phonological rules (-tch/-dge immediately post-lax vowel, paralleling -ck). Polyphonic spellings like "-ough" reflect dialectal splits in the historical loss of the velar fricative /x/.',
    visualPattern: {
      label: '3 Letters = 1 Sound (Trigraphs)',
      tiles: [
        { text: 'ca + tch (/tʃ/)', role: 'rime' },
        { text: 'bri + dge (/dʒ/)', role: 'rime' },
        { text: 'n + igh (/aɪ/) + t', role: 'vowel' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'night', note: 'igh = long /aɪ/ (5 letters, 3 sounds: /n-aɪ-t/).' },
      { phrase: 'catch', note: 'Short /æ/ + tch (/tʃ/).' },
      { phrase: 'bridge', note: 'Short /ɪ/ + dge (/dʒ/).' },
    ],
    whenOriginalIsCorrect: ['Notice the "short-vowel protector trio": -ck (duck), -tch (catch), -dge (bridge)!'],
    exceptionsAndVariations: ['Famous "-ch" exceptions after a short vowel: "much", "such", "rich", "which", "sandwich"!'],
    thinkPrompt: 'How many spoken SOUNDS (phonemes) are in the 5-letter word "night"?',
    thinkOptions: [
      { id: 'a', label: '3 sounds: /n/ – /aɪ/ – /t/', isBest: true, verdictNote: 'Yes! "igh" is a 3-letter grapheme spelling one single vowel /aɪ/.' },
      { id: 'b', label: '5 sounds', isBest: false, verdictNote: '"g" and "h" are not pronounced separately — "igh" works as one team.' },
    ],
    transferPrompt: 'Why is "bridge" spelled with "-dge" while "orange" is spelled with "-ge"?',
    transferOptions: [
      { id: 't1', label: '"bridge" has a single short vowel /ɪ/ right before /dʒ/, so it uses -dge', isBest: true, verdictNote: 'Spot on! Same short-vowel rule as -ck and -tch.' },
      { id: 't2', label: '"dge" is pronounced /d/ + /g/ + /e/', isBest: false, verdictNote: '"-dge" spells one single /dʒ/ sound!' },
    ],
    relatedDiscoveryIds: ['mystery-ck-ng-qu', 'mystery-letters-vs-sounds'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g6', uid: 'u2', reason: 'Everyday words like "night", "watch", "catch", "kitchen".' }],
    sources: ['UFLI Foundations: -tch, -dge, -igh', 'UK DfE Letters and Sounds Phase 3 & 5'],
    reviewStatus: 'verified',
    classroomPrompt: 'Compare "duck · catch · bridge" on the board and introduce the "Short-Vowel Bodyguard Trio" (-ck, -tch, -dge)!',
  },

  /* ==================== #62: HIGH-FREQUENCY EXCEPTION WORDS ("HEART WORDS") ==================== */
  {
    id: 'mystery-high-frequency-exceptions',
    number: 62,
    title: 'Tricky Words ("said", "was", "one", "friend"): Heart Parts, Not Random Chaos!',
    jaTitle: '例外のつづり（said・was・one・friend）：全部丸暗記しなくていい！',
    emoji: '❤️',
    theme: 'Spelling Patterns',
    explorerCategory: 'Spelling & Syllables',
    gradeLevel: 'Both',
    challengeKind: 'exception_hunt',
    originalExpression: 'said, was, one, friend',
    situation: 'Students often feel frustrated by common words like "said" (/sɛd/), "was" (/wʌz/), "one" (/wʌn/), and "friend" (/frɛnd/).',
    mysteryQuestion: 'Are "exception words" 100% irregular — or are most of their letters actually REGULAR?',
    contextDescription:
      'Great news! Even in "tricky" words, MOST letters follow regular phonics! In "said", "s" (/s/) and "d" (/d/) are 100% regular — ONLY "ai" (/ɛ/) is the tricky "heart part" to remember by heart! In "friend", f-r-n-d are ALL regular — only "ie" (/ɛ/) is the heart part!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'In "said" (/s/-/ɛ/-/d/), check the first letter "s" and last letter "d" — only the middle part is a surprise!',
    elementaryExplanation:
      'Even tricky words are mostly regular! In "said", S and D play fair — put a tiny ❤️ over "ai" because only THAT part says /ɛ/. You don’t have to memorize the whole word from scratch!',
    learnerExplanation:
      'Structured literacy calls high-frequency irregular words "Heart Words": learners map the regular phoneme-grapheme parts first ("s" and "d" in "said"; "f, r, n, d" in "friend") and spotlight only the irregular part ("ai" = /ɛ/; "ie" = /ɛ/; "o" = /wʌ/ in "one") to remember by heart. Even "said" has a clear history: it is the past tense of "say" (say + d → said)!',
    jaSummary:
      'said・was・one・friendのような例外語も、実はほとんどの子音はルール通り！saidならsとdは普通の音で、覚えるべき「ハート部分」は真ん中のai(/ɛ/)だけ。丸暗記ではなく「どこだけ例外か」を見抜くと記憶が定着します。',
    linguisticExplanation:
      'Heart-word orthographic mapping (UFLI / Really Great Reading / IES) outperforms whole-word flashcard memorization because linking regular graphemes to phonemes anchors irregular spellings in long-term memory.',
    visualPattern: {
      label: 'Regular Parts + Tiny ❤️ Heart Part',
      tiles: [
        { text: 's (/s/)', role: 'consonant' },
        { text: '❤️ ai (/ɛ/)', role: 'stress' },
        { text: 'd (/d/)', role: 'consonant' },
        { text: '·' },
        { text: 'fr', role: 'consonant' },
        { text: '❤️ ie (/ɛ/)', role: 'stress' },
        { text: 'nd', role: 'consonant' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'said', note: 's + ❤️ai (/ɛ/) + d (related to "say").' },
      { phrase: 'friend', note: 'fr + ❤️ie (/ɛ/) + nd.' },
      { phrase: 'one', note: 'Starts with an invisible /w/ sound (/wʌn/), linked to "once" and "only"!' },
    ],
    whenOriginalIsCorrect: ['Always decode the regular letters first and only mark the 1 unexpected "heart part"!'],
    exceptionsAndVariations: ['"was" (/wʌz/ or /wɑz/) follows the common "w" effect where "w" rounds a following "a" (water, want, watch, wash)!'],
    thinkPrompt: 'In the word "friend" (/frɛnd/), which part is the ONLY irregular "heart part"?',
    thinkOptions: [
      { id: 'a', label: '"ie" making short /ɛ/ (f, r, n, and d are all 100% regular!)', isBest: true, verdictNote: 'Yes! Mapping the regular sounds cuts the memory work in half.' },
      { id: 'b', label: 'Every single letter is irregular', isBest: false, verdictNote: '4 of the 6 letters (f, r, n, d) follow standard phonics!' },
    ],
    transferPrompt: 'Which common word starts with an invisible /w/ sound when you say it out loud?',
    transferOptions: [
      { id: 't1', label: 'one (/wʌn/)', isBest: true, verdictNote: 'Correct! "one" and "once" both start with /w/ despite being spelled with "o".' },
      { id: 't2', label: 'on', isBest: false, verdictNote: '"on" starts directly on the vowel (/ɑn/ or /ɔn/).' },
    ],
    relatedDiscoveryIds: ['mystery-silent-consonants', 'mystery-vowel-teams'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g3', uid: 'u3', reason: '"one" is one of the very first Heart Words students meet!' }],
    sources: ['UFLI Foundations: Heart Words', 'IES Practice Guide'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "said", "friend", and "was" on the board and let students draw a tiny ❤️ ONLY above the single tricky part of each word!',
  },

  /* ==================== #63: COMPOUND WORDS, PREFIXES & SUFFIXES ==================== */
  {
    id: 'mystery-word-structure-morphemes',
    number: 63,
    title: 'Word LEGOs: Compound Words, Prefixes & Suffixes (un-, re-, -ful, -less)',
    jaTitle: '単語のレゴブロック：複合語・接頭辞（un-/re-）・接尾辞（-ful/-less）',
    emoji: '🧱',
    theme: 'Word Structure',
    explorerCategory: 'Spelling & Syllables',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'unhappy, rewrite, helpful, sunlight',
    situation: 'Long English words look scary until you snap them apart into familiar LEGO bricks: un + happy, re + write, help + ful, sun + light!',
    mysteryQuestion: 'How do compound words, prefixes, and suffixes unlock BOTH the meaning AND the pronunciation of new words?',
    contextDescription:
      'English builds long words by snapping meaning pieces (morphemes) together! Compound words join two whole words (sun + light, class + room). Prefixes attach to the front to change meaning (un- = not, re- = again). Suffixes attach to the end to change meaning or grammar (-ful = full of, -less = without, -er = person/more)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Break "unhelpful" into 3 bricks: un- (not) + help (base) + -ful (full of) = not full of help!',
    elementaryExplanation:
      'Long words are LEGO bricks! Compound = 2 words snapped together (sun+flower, foot+ball). Prefix = front brick (un- = not, re- = again). Suffix = end brick (-ful = full of, -less = without)!',
    learnerExplanation:
      'Morphology connects spelling, sound, and meaning. Compound words combine two free bases (classroom, basketball). Prefixes (un-, re-, pre-, dis-) modify meaning without changing word class, while derivational suffixes (-ful, -less, -ness, -tion) often shift word class (help → helpful → helpfulness). Spotting morpheme boundaries instantly reveals where to break long words!',
    jaSummary:
      '長い英単語も意味のパーツ（形態素）に分解すると簡単！複合語（sun+light）、接頭辞（un-否定・re-再び）、接尾辞（-ful満ちた・-less〜がない）を見抜くと、初見の単語の意味も読み方も一気にわかります。',
    linguisticExplanation:
      'English orthography is morphophonemic: preserving morpheme spelling (e.g., "magic" → "magician", "sign" → "signal") prioritizes meaning stability across derived forms, making morphological instruction a major booster for Grade 5–9 reading comprehension.',
    visualPattern: {
      label: 'Snap Long Words Into Meaning Bricks',
      tiles: [
        { text: 'un- (not)', role: 'onset' },
        { text: '+' },
        { text: 'help (base)', role: 'stress' },
        { text: '+' },
        { text: '-ful (full of)', role: 'rime' },
        { text: '→ unhelpful' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'unhappy', note: 'Prefix un- (not) + happy.' },
      { phrase: 'helpful', note: 'help + suffix -ful (full of help).' },
      { phrase: 'classroom', note: 'Compound word: class + room.' },
    ],
    whenOriginalIsCorrect: ['Watch out for "fake prefixes": "uncle" is NOT un + cle, and "read" is NOT re + ad!'],
    exceptionsAndVariations: ['Notice how "-tion" (nation, station, action) is pronounced /ʃən/ with a schwa!'],
    thinkPrompt: 'If "care" is the base word, what does "careless" mean?',
    thinkOptions: [
      { id: 'a', label: 'Without care (not careful)', isBest: true, verdictNote: 'Yes! The suffix "-less" means "without".' },
      { id: 'b', label: 'Full of care', isBest: false, verdictNote: '"Full of care" is "careful" (-ful = full of).' },
    ],
    transferPrompt: 'What does the prefix "re-" mean in "rewrite", "replay", and "recycle"?',
    transferOptions: [
      { id: 't1', label: 'Again / back', isBest: true, verdictNote: 'Spot on! re-write = write again, re-play = play again!' },
      { id: 't2', label: 'Not / opposite', isBest: false, verdictNote: '"Not" is usually "un-" or "dis-".' },
    ],
    relatedDiscoveryIds: ['mystery-multisyllabic-decoding', 'mystery-six-syllable-types'],
    relatedSkillIds: ['skill-nouns-recognition'],
    relatedUnits: [{ gid: 'g8', uid: 'u5', reason: 'JHS vocabulary building with prefixes, suffixes, and compounds.' }],
    sources: ['UFLI Foundations: Affixes & Morphology', 'IES Practice Guide: Multisyllabic Word Reading'],
    reviewStatus: 'verified',
    classroomPrompt: 'Give teams the base word "play" or "help" and see how many real LEGO words they can build in 60 seconds (replay, player, playful, helpful, helpless, unhelpful)!',
  },

  /* ==================== #64: MULTISYLLABIC DECODING & INFLECTIONAL ENDINGS ==================== */
  {
    id: 'mystery-multisyllabic-decoding',
    number: 64,
    title: 'Cracking Long Words & Endings (-s, -ed, -ing): Read Any Giant Word Step by Step!',
    jaTitle: '長い単語の分解術と語尾変化（-s・-ed・-ing）の読み方',
    emoji: '🪜',
    theme: 'Word Structure',
    explorerCategory: 'Spelling & Syllables',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'cats / dogs / boxes · stopping · unbelievable',
    situation: 'Even a 12-letter word like "unbelievable" becomes easy when you peel off the prefix/suffix, spot the vowels, and read one syllable at a time!',
    mysteryQuestion: 'What 3-step strategy cracks any long English word — and why does "-s" have 3 different sounds just like "-ed"?',
    contextDescription:
      'To decode a giant word: (1) Peel off prefixes & suffixes (un- / -able / -ing / -ed / -s); (2) Find the vowel spots in the base word; (3) Divide into syllables, blend, and adjust the stress (flex any weak vowel to schwa!). And notice: the plural/3rd-person "-s" ending obeys the EXACT same voicing rule as "-ed": /s/ after voiceless ("cats"), /z/ after voiced ("dogs"), /ɪz/ after hissing sounds ("boxes")!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Peel "un-believ-able" and listen to "cats (/s/) · dogs (/z/) · boxes (/ɪz/)".',
    elementaryExplanation:
      'Don’t freeze at a long word! Step 1: Peel off ends (-ing, -ed, -s, un-). Step 2: Spot the vowels. Step 3: Read chunk by chunk and snap it together!',
    learnerExplanation:
      'Effective multisyllabic decoding combines morphology and syllable division: identify affixes first (inflectional endings -s, -ed, -ing and derivational affixes), locate vowel graphemes in the base, divide between syllables, and flex for word stress/schwa. Inflectional "-s" has 3 predictable allomorphs driven by the preceding sound: /s/ after voiceless ("cats, cups"), /z/ after voiced ("dogs, pens"), and extra syllable /ɪz/ after sibilants ("boxes, buses, watches").',
    jaSummary:
      '長い単語は①接頭辞・接尾辞をはがす→②母音を見つける→③音節ごとに読んでアクセントを調整、の3ステップで読めます！また語尾の-sも-edと同じ有声・無声ルールで/s/(cats)・/z/(dogs)・/ɪz/(boxes)の3音に変わります。',
    linguisticExplanation:
      'Inflectional suffix "-s" (plural, possessive, 3rd-person singular) shows systematic phonological conditioning (/s, z, ɪz/) parallel to "-ed" (/t, d, ɪd/). Spelling rules for "-ing/-ed" (1-1-1 doubling: stop → stopping; drop-e: make → making) protect the base vowel’s syllable type.',
    visualPattern: {
      label: '3 Sounds of "-s" + Giant-Word Peeling',
      tiles: [
        { text: 'cat[s] /s/', role: 'consonant' },
        { text: 'dog[s] /z/', role: 'stress' },
        { text: 'box[es] /ɪz/', role: 'vowel' },
        { text: '·' },
        { text: 'un · believ · able', role: 'onset' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'cats', note: 'Voiceless /t/ + /s/.' },
      { phrase: 'dogs', note: 'Voiced /g/ + /z/.' },
      { phrase: 'boxes', note: 'Sibilant /ks/ + extra syllable /ɪz/.' },
    ],
    whenOriginalIsCorrect: ['Notice why "stop → stopping" doubles the "p" while "hope → hoping" drops the "e": doubling keeps the short /ɑ/ closed!'],
    exceptionsAndVariations: ['Always say the whole blended word aloud at the end and check whether a weak vowel needs to flex to schwa!'],
    thinkPrompt: 'Why does "boxes" add an extra syllable (/ɪz/) while "dogs" stays 1 syllable (/z/)?',
    thinkOptions: [
      { id: 'a', label: '"box" ends in a hissing /s/ sound, so English adds a tiny vowel (/ɪz/) to keep the ending audible!', isBest: true, verdictNote: 'Yes! Same for buses, watches, dishes, and oranges.' },
      { id: 'b', label: '"boxes" is an irregular plural like "children"', isBest: false, verdictNote: 'It is 100% regular — the extra /ɪz/ syllable happens after every hissing sibilant!' },
    ],
    transferPrompt: 'Why do we double the "p" in "stop → stopping" (1-1-1 rule)?',
    transferOptions: [
      { id: 't1', label: 'To keep the first syllable CLOSED so "o" stays short /ɑ/ (otherwise "stoping" looks like long /oʊ/)!', isBest: true, verdictNote: 'Brilliant! Spelling rules protect vowel sounds.' },
      { id: 't2', label: 'Every English verb doubles its last letter before -ing', isBest: false, verdictNote: 'Only 1-syllable words with 1 short vowel + 1 final consonant double (not "eating" or "helping").' },
    ],
    relatedDiscoveryIds: ['mystery-ed-sounds-like-t', 'mystery-word-structure-morphemes', 'mystery-six-syllable-types'],
    relatedSkillIds: ['skill-singular-plural', 'skill-present-tense-forms'],
    relatedUnits: [{ gid: 'g7', uid: 'u7', reason: 'Present continuous (-ing) spelling & 3rd-person -s pronunciation.' }],
    sources: ['IES Practice Guide: Multisyllabic Word Reading', 'UFLI Foundations: Inflectional Endings'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "hoping" vs. "hopping" on the board — ask students which one means wishing and which one is what Gama-chan does!',
  },

  /* ==================== #65: MINIMAL PAIRS (FOR JAPANESE LEARNERS) ==================== */
  {
    id: 'mystery-minimal-pairs',
    number: 65,
    title: 'Minimal Pairs: When ONE Tiny Sound Swaps the Whole Word (light/right · bat/vat · ship/sheep)',
    jaTitle: 'ミニマルペア：たった1音の違いで別の単語になるペア',
    emoji: '👂',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'light vs. right · ship vs. sheep · bat vs. vat',
    situation: 'Every language groups sounds differently! Japanese treats /l/ and /r/ as one flexible sound family, while English uses them to separate hundreds of different words!',
    mysteryQuestion: 'What is a minimal pair, and what physical mouth clues help Japanese learners hear and say /l/-/r/, /b/-/v/, and /ɪ/-/iː/?',
    contextDescription:
      'A minimal pair is two words that differ by ONLY ONE phoneme (light/right, bat/vat, ship/sheep, cap/cup). Every language has its own sound map — Japanese has pitch accents and long/short contrasts that English speakers find tricky, while English separates /l/ (tongue tip touches ridge behind top teeth) from /r/ (tongue pulls slightly back without touching)!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Feel your tongue tip: for /l/ ("light"), it TOUCHES the bumpy ridge behind your top teeth; for /r/ ("right"), it floats back and NEVER touches!',
    elementaryExplanation:
      'Minimal pairs are sound twins with just 1 tiny difference! /l/ = tongue touches behind top teeth (light). /r/ = tongue floats back, no touch (right). /v/ = top teeth gently tickle bottom lip (van)!',
    learnerExplanation:
      'Minimal pairs isolate a single phonemic contrast: (1) /l/ vs. /r/ (light/right, play/pray) — tongue tip touches alveolar ridge for /l/, stays curled/bunched without touching for /r/; (2) /b/ vs. /v/ (bat/vat, best/vest) — two lips for /b/, top teeth on lower lip for /v/; (3) /ɪ/ vs. /iː/ (ship/sheep, sit/seat) — not just length, /iː/ is tense and higher while /ɪ/ is relaxed!',
    jaSummary:
      '1音だけ違うペア（light/right、bat/vat、ship/sheep）をミニマルペアと呼びます。日本語と英語は音の分け方が違うだけ！/l/は舌先を上の歯茎につけ、/r/はつけずに引く、/v/は上の歯を下唇に軽く当てるなど、口の形で楽しく区別できます。',
    linguisticExplanation:
      'Cross-linguistic perceptual assimilation (Best’s PAM) explains why L2 contrasts that map onto a single L1 category require targeted minimal-pair perception and articulatory training — a natural feature of bilingualism, never a deficit.',
    visualPattern: {
      label: '3 High-Value Minimal Pair Contrasts',
      tiles: [
        { text: 'light /l/ vs. right /r/', role: 'onset' },
        { text: 'bat /b/ vs. vat /v/', role: 'consonant' },
        { text: 'ship /ɪ/ vs. sheep /iː/', role: 'vowel' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'light', note: 'Tongue tip touches ridge behind top teeth (/l/).' },
      { phrase: 'right', note: 'Tongue floats back without touching (/r/).' },
      { phrase: 'sheep', note: 'Tense smiling /iː/ (compare relaxed /ɪ/ in "ship").' },
    ],
    whenOriginalIsCorrect: ['Always remember: different L1 sound maps are normal — English speakers have the exact same challenge hearing Japanese "obasan" vs. "obaasan"!'],
    exceptionsAndVariations: ['For /ɪ/ vs. /iː/ (ship/sheep), focus on tongue TENSION (relaxed vs. smiling tense), not just holding the sound longer!'],
    thinkPrompt: 'What is the physical mouth difference between /l/ ("light") and /r/ ("right")?',
    thinkOptions: [
      { id: 'a', label: 'For /l/, your tongue tip touches behind your top teeth; for /r/, it pulls slightly back without touching', isBest: true, verdictNote: 'Yes! That simple touch vs. no-touch cue works right away.' },
      { id: 'b', label: 'Your lips close tightly for /l/', isBest: false, verdictNote: 'Closing both lips makes /p/, /b/, or /m/.' },
    ],
    transferPrompt: 'How do you make /v/ ("van") cleanly different from /b/ ("ban")?',
    transferOptions: [
      { id: 't1', label: 'Let your top teeth gently touch your bottom lip while buzzing your voice', isBest: true, verdictNote: 'Spot on! Both lips = /b/; top teeth on bottom lip = /v/.' },
      { id: 't2', label: 'Say /b/ louder', isBest: false, verdictNote: 'Volume does not change /b/ into /v/ — lip/teeth position does!' },
    ],
    relatedDiscoveryIds: ['mystery-voiced-vs-voiceless', 'mystery-consonant-mouth-airflow'],
    relatedSkillIds: ['skill-alphabet-phonics'],
    relatedUnits: [{ gid: 'g4', uid: 'u8', reason: '"Turn left / Turn right" makes /l/ vs. /r/ super useful in real life!' }],
    sources: ['Best: Perceptual Assimilation Model (PAM)', 'Ladefoged: A Course in Phonetics'],
    reviewStatus: 'verified',
    classroomPrompt: 'Play "Left Hand / Right Hand": say "light" or "right" (or "left / rest") and have students raise the matching hand!',
  },

  /* ==================== #66: WORD STRESS & SENTENCE STRESS ==================== */
  {
    id: 'mystery-word-sentence-stress',
    number: 66,
    title: 'The Heartbeat of English: Word Stress & Sentence Stress!',
    jaTitle: '英語のビート：単語アクセント（強勢）と文のリズム',
    emoji: '💓',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'a PRE-sent (noun) vs. to pre-SENT (verb)',
    situation: 'In English, one syllable in every multi-syllable word is LOUDER, LONGER, and HIGHER — and in a sentence, the important meaning words get the big beats!',
    mysteryQuestion: 'Why does moving the stress beat change meaning — and which words get stressed in an English sentence?',
    contextDescription:
      'English has a bouncy rhythm: (1) Inside words, stressed syllables are longer, clearer, and slightly higher in pitch ("PRE-sent" = gift vs. "pre-SENT" = give a presentation; "ba-NA-na"); (2) Inside sentences, CONTENT words (nouns, main verbs, adjectives, adverbs) get the big beats, while small FUNCTION words (a, the, to, in, and, of) stay quick and light!',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Clap the beat of "I WANT to GO to the PARK" — notice how WANT, GO, and PARK carry the rhythm!',
    elementaryExplanation:
      'English has a bouncy drumbeat! Big important words (nouns, action words, feeling words) get a BIG clap; tiny helper words (to, the, a, and) whisper quickly in between!',
    learnerExplanation:
      'Word stress marks one primary syllable in every multisyllabic word with greater duration, pitch movement, and full vowel quality (even distinguishing noun/verb pairs like RE-cord / re-CORD and PRE-sent / pre-SENT). At the sentence level, stress highlights content words (and new/contrasting information: "I didn’t say RED pen, I said BLUE pen!").',
    jaSummary:
      '英語には強弱のリズムがあります。単語では1つの音節を「長く・はっきり・少し高く」発音（PRE-sent名詞 vs pre-SENT動詞）。文全体では意味の中心となる内容語（名詞・動詞・形容詞）を強く、機能語（a, the, to, in）を軽く発音すると一気に通じやすくなります！',
    linguisticExplanation:
      'English is prototypically stress-timed: stressed syllables carry full vocalic quality and pitch accents, while unstressed syllables compress in duration. Stress placement is phonemic in English noun/verb pairs (PREsent/preSENT, OBject/obJECT).',
    visualPattern: {
      label: 'Content Words = BIG Beats · Function Words = Quick & Light',
      tiles: [
        { text: 'I', role: 'schwa' },
        { text: 'WANT', role: 'stress' },
        { text: 'to', role: 'schwa' },
        { text: 'GO', role: 'stress' },
        { text: 'to the', role: 'schwa' },
        { text: 'PARK', role: 'stress' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'I want to go to the park.', note: 'Big beats on WANT, GO, and PARK.' },
      { phrase: 'banana', note: 'Stress on the 2nd syllable: ba-NA-na.' },
      { phrase: 'computer', note: 'Stress on the 2nd syllable: com-PU-ter.' },
    ],
    whenOriginalIsCorrect: ['Sentence stress can also move to highlight a contrast: "MY bag" (not yours) vs. "my BAG" (not my hat)!'],
    exceptionsAndVariations: ['Many 2-syllable nouns stress the 1st syllable (TA-ble, AP-ple, PRE-sent), while many 2-syllable verbs stress the 2nd (be-GIN, pre-SENT)!'],
    thinkPrompt: 'In the sentence "She likes to eat apples", which words are the CONTENT words that get the main stress beats?',
    thinkOptions: [
      { id: 'a', label: 'likes, eat, apples', isBest: true, verdictNote: 'Yes! Main verbs and nouns carry the core meaning and the main rhythm beats.' },
      { id: 'b', label: 'to', isBest: false, verdictNote: '"to" is a tiny function word — it stays quick and light (/tə/)!' },
    ],
    transferPrompt: 'How do you pronounce "present" when it means a birthday GIFT (noun)?',
    transferOptions: [
      { id: 't1', label: 'PRE-sent (stress on the 1st syllable)', isBest: true, verdictNote: 'Correct! PRE-sent = gift (noun); pre-SENT = to show/give (verb).' },
      { id: 't2', label: 'pre-SENT (stress on the 2nd syllable)', isBest: false, verdictNote: 'pre-SENT is the verb ("I will present my project").' },
    ],
    relatedDiscoveryIds: ['mystery-schwa-unstressed', 'mystery-weak-forms-reduced-speech'],
    relatedSkillIds: ['skill-reasons-presentations'],
    relatedUnits: [{ gid: 'g8', uid: 'u6', reason: 'Using clear word & sentence stress in presentations.' }],
    sources: ['Celce-Murcia et al.: Teaching Pronunciation', 'Ladefoged: A Course in Phonetics'],
    reviewStatus: 'verified',
    classroomPrompt: 'Clap along to "DOGS EAT BONES" → "The DOGS EAT the BONES" → "The DOGS will EAT the BONES" — notice the clap speed stays almost identical!',
  },

  /* ==================== #67: WEAK FORMS & REDUCED SPEECH ==================== */
  {
    id: 'mystery-weak-forms-reduced-speech',
    number: 67,
    title: 'Weak Forms & Reduced Speech: Why "To", "For", "And" Sound So Fast!',
    jaTitle: '弱形と縮約：なぜ「to・for・and・can」は速く短く聞こえるの？',
    emoji: '💨',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'fish and chips · I can swim · go to school',
    situation: 'In a dictionary, "and" is /ænd/ and "can" is /kæn/ — yet in real movies and listening tests, they often sound like /ən/ ("fish ’n chips") and /kən/ ("I kən swim")!',
    mysteryQuestion: 'Why do small grammar words shrink into "weak forms" in natural English — and why is this a listening superpower?',
    contextDescription:
      'About 40 common function words (a, the, to, for, of, and, can, at, from) have TWO pronunciations: a STRONG form (when stressed or alone) and a WEAK form (with schwa /ə/, used ~90% of the time in real conversation!). Knowing weak forms makes fast native English suddenly sound clear!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Listen to the difference between "I can (/kən/) swim!" (positive, unstressed) and "I CAN’T (/kænt/) swim!" (stressed full vowel)!',
    elementaryExplanation:
      'Tiny helper words shrink when we talk fast! "fish and chips" → "fish ’n chips", "go to school" → "go tə school", "I can swim" → "I kən swim"! That’s how real English flows!',
    learnerExplanation:
      'Weak forms reduce unstressed function words toward schwa: "to" (/tuː/ → /tə/), "for" (/fɔr/ → /fɚ/), "and" (/ænd/ → /ən/), "can" (/kæn/ → /kən/), "of" (/ʌv/ → /əv/). This also explains why learners sometimes mishear "can" vs. "can’t": affirmative "can" is almost always weak (/kən/), while "can’t" keeps a strong, stressed vowel (/kænt/)!',
    jaSummary:
      'to(/tə/)・for(/fɚ/)・and(/ən/)・can(/kən/)などの機能語は、会話ではシュワ音に弱まる「弱形」で発音されます。肯定のcanは弱く/kən/、否定のcan’tは強く/kænt/になるため、弱形を知るとリスニング力が劇的に上がります！',
    linguisticExplanation:
      'Function-word reduction (weak forms) is a core mechanism of English prosody. Listening difficulties in EFL frequently stem from expecting citation (strong) forms where natural speech uses reduced weak forms.',
    visualPattern: {
      label: 'Dictionary Strong Form → Natural Weak Form',
      tiles: [
        { text: 'to: /tuː/ → /tə/', role: 'schwa' },
        { text: 'and: /ænd/ → /ən/', role: 'schwa' },
        { text: 'can: /kæn/ → /kən/', role: 'schwa' },
        { text: 'for: /fɔr/ → /fɚ/', role: 'schwa' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'go to school', note: '"to" relaxes to /tə/ in natural speech.' },
      { phrase: 'I can swim.', note: 'Affirmative "can" relaxes to /kən/; "swim" takes the big beat!' },
      { phrase: 'fish and chips', note: '"and" softens to /ən/ ("fish ’n chips").' },
    ],
    whenOriginalIsCorrect: ['You do NOT have to talk super fast to be understood — but recognizing weak forms will skyrocket your listening comprehension!'],
    exceptionsAndVariations: ['At the END of a sentence, function words return to their STRONG form: "Yes, I CAN (/kæn/)!" · "Where are you FROM (/frʌm/)?"'],
    thinkPrompt: 'In natural speech, how do listeners quickly tell "I can swim" apart from "I can’t swim" even if the final /t/ is soft?',
    thinkOptions: [
      { id: 'a', label: '"can" is weak and short (/kən/), while "can’t" is stressed with a full vowel (/kænt/)!', isBest: true, verdictNote: 'Yes! Rhythm and vowel strength are the #1 clue!' },
      { id: 'b', label: 'Both "can" and "can’t" are always stressed equally', isBest: false, verdictNote: 'Affirmative "can" is normally unstressed (/kən/), whereas "can’t" carries stress.' },
    ],
    transferPrompt: 'When does "can" use its STRONG form (/kæn/) instead of its weak form (/kən/)?',
    transferOptions: [
      { id: 't1', label: 'At the end of a short answer: "Yes, I CAN!"', isBest: true, verdictNote: 'Spot on! Sentence-final or contrasting function words always use the strong form.' },
      { id: 't2', label: 'Every single time it appears in a sentence', isBest: false, verdictNote: 'Inside a normal sentence ("I can play soccer"), it usually reduces to /kən/.' },
    ],
    relatedDiscoveryIds: ['mystery-schwa-unstressed', 'mystery-word-sentence-stress', 'mystery-clusters-and-linking'],
    relatedSkillIds: ['skill-can-ability-vs-request'],
    relatedUnits: [{ gid: 'g5', uid: 'u3', reason: '"Can you… / I can…" is the classic place to hear strong vs. weak "can"!' }],
    sources: ['Roach: English Phonetics and Phonology (Weak Forms)', 'Celce-Murcia et al.: Teaching Pronunciation'],
    reviewStatus: 'verified',
    classroomPrompt: 'Say "I kən SWIM" vs. "I CAN’T SWIM" and have students vote Positive or Negative with their eyes closed!',
  },

  /* ==================== #68: CONSONANT CLUSTERS & WORD LINKING ==================== */
  {
    id: 'mystery-clusters-and-linking',
    number: 68,
    title: 'Word Linking & Clusters: Why "Turn It Off" Sounds Like "Tur-ni-toff"!',
    jaTitle: '音のつながり（リンキング）と子音クラスター：単語どうしが手をつなぐ！',
    emoji: '🔗',
    theme: 'Pronunciation & Listening',
    explorerCategory: 'Pronunciation Mysteries',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'turn it off · an apple · check it out',
    situation: 'In real English conversation, words do not stop with giant pauses between them — a final consonant hops right onto the next word’s starting vowel!',
    mysteryQuestion: 'Why does "an apple" sound like "a-napple" and "turn it off" sound like "tur-ni-toff"?',
    contextDescription:
      'In connected English speech, when one word ends in a CONSONANT sound and the next word starts with a VOWEL sound, they link together smoothly (C + V linking): "an apple" → /ə-næpəl/, "turn it off" → /tɝ-nɪ-tɔf/, "stand up" → /stæn-dʌp/! Knowing linking makes fast English easy to catch — and helps consonant clusters at word borders flow naturally!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Move the final consonant onto the start of the next vowel: "stand up" → "stan-dup", "look at it" → "loo-ka-tit"!',
    elementaryExplanation:
      'English words love holding hands! When a word ends in a consonant and the next word starts with a vowel, they link: "an apple" → "a-napple", "stand up" → "stan-dup"!',
    learnerExplanation:
      'Consonant-to-vowel linking (resyllabification) connects the final consonant of one word directly to the initial vowel of the next ("an apple", "stand up", "turn it off", "check it out"). Meanwhile, consonant clusters inside words ("desk", "street", "spring") glide smoothly without inserting extra vowels between consonants. Mastering linking + clusters unlocks both natural speaking and real-world listening.',
    jaSummary:
      '前の単語が子音で終わり、次の単語が母音で始まると、2つの音が手をつなぐ「リンキング」が起きます（an apple → ア・ナップル、stand up → スタン・ダップ、turn it off → ター・ニ・トフ）。これが聞こえると英語が一気に聞き取りやすくなります！',
    linguisticExplanation:
      'Cross-word resyllabification (C#V → CV) satisfies the universal preference for CV syllables across word boundaries in connected speech, complementing intrasyllabic consonant-cluster management (CCV/CVCC).',
    visualPattern: {
      label: 'Consonant + Vowel Linking (Holding Hands!)',
      tiles: [
        { text: 'an ‿ apple → a·napple', role: 'onset' },
        { text: '·' },
        { text: 'stand ‿ up → stan·dup', role: 'stress' },
        { text: '·' },
        { text: 'turn ‿ it ‿ off → tur·ni·toff', role: 'rime' },
      ],
    },
    naturalAlternatives: [
      { phrase: 'stand up', note: 'Links cleanly as "stan-dup".' },
      { phrase: 'an apple', note: 'Links cleanly as "a-napple".' },
      { phrase: 'turn it off', note: 'Links cleanly as "tur-ni-toff".' },
    ],
    whenOriginalIsCorrect: ['Notice how "an apple" is actually EASIER to say smoothly when you link the /n/ onto "apple"!'],
    exceptionsAndVariations: ['When the SAME consonant meets itself ("good day", "black cat"), you hold it once instead of popping it twice!'],
    thinkPrompt: 'When you link "stand up" naturally in English, how do the syllables regroup?',
    thinkOptions: [
      { id: 'a', label: '"stan-dup" (the final /d/ hops onto "up")', isBest: true, verdictNote: 'Yes! Consonant + Vowel linking makes it effortless and smooth.' },
      { id: 'b', label: '"su-ta-n-do-a-p-pu"', isBest: false, verdictNote: 'That inserts extra vowels instead of linking the /d/ directly into /ʌp/.' },
    ],
    transferPrompt: 'Which phrase shows Consonant-to-Vowel linking?',
    transferOptions: [
      { id: 't1', label: 'check it out → che-ki-tout', isBest: true, verdictNote: 'Spot on! /k/ links to "it", and /t/ links to "out"!' },
      { id: 't2', label: 'big dog', isBest: false, verdictNote: '"dog" starts with a consonant (/d/), not a vowel.' },
    ],
    relatedDiscoveryIds: ['mystery-sand-bath-elision', 'mystery-weak-forms-reduced-speech', 'mystery-cluster-onsets'],
    relatedSkillIds: ['skill-everyday-dialogues'],
    relatedUnits: [{ gid: 'g3', uid: 'u8', reason: '"an apple / an umbrella" introduces natural /n/ + vowel linking!' }],
    sources: ['Celce-Murcia et al.: Connected Speech & Linking', 'Reading Rockets'],
    reviewStatus: 'verified',
    classroomPrompt: 'Write "Stand up! · Sit down! · Turn it off! · Check it out!" on the board and draw linking arcs (‿) underneath with the class!',
  },
];
