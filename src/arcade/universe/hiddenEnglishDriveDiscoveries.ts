/* 🔬 English Under the Microscope — Google Drive Research Discoveries (#15–#32)
   Curated from the authorized Google Drive "English" teaching & linguistics folder
   (44 indexed documents inspected; 10 full source Google Docs exported read-only and verified).
   - Every entry carries explicit Drive sourceProvenance (documentTitle + sectionHeading)
     kept strictly separate from learner explanations and linguistic authority citations.
   - Every entry carries both Elementary and Junior High explanation levels.
   - Never reduces subtle English usage to a simplistic red cross / green tick. */

import type { HiddenDiscovery } from './hiddenEnglishData';

export const DRIVE_HIDDEN_DISCOVERIES: readonly HiddenDiscovery[] = [
  /* ==================== MYSTERY 15: YES / NO LOGIC ==================== */
  {
    id: 'mystery-yes-no-logic',
    number: 15,
    title: 'Why "Aren’t You Ready?" Flips Yes and No!',
    jaTitle: '「Aren’t you ready?」で Yes と No が逆になる理由',
    emoji: '🔄',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Context Changes Everything',
    gradeLevel: 'Both',
    challengeKind: 'situation_choice',
    originalExpression: 'Aren’t you ready? — Yes, I am! / No, I’m not.',
    situation: 'Your teacher asks, "Aren’t you ready?" You ARE ready — should you say "Yes" or "No"?',
    mysteryQuestion: 'Why does Japanese say "Iie, junbi shite imasu" while English says "Yes, I am!"?',
    contextDescription:
      'Japanese Hai/Iie respond to the speaker’s assumption, whereas English Yes/No respond directly to objective reality (positive fact = Yes, negative fact = No).',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Ignore the "not" in the question! Ask yourself one simple thing: IS IT TRUE that you are ready?',
    learnerExplanation:
      'In English, "Yes" ALWAYS goes with a positive fact ("Yes, I am ready!") and "No" ALWAYS goes with a negative fact ("No, I’m not ready."). You can never say "No, I am ready!" in English. Japanese answers the speaker’s guess, while English answers the real fact!',
    elementaryExplanation:
      'Think of a green light and a red light! If you ARE ready, say YES ("Yes, I am!"). If you are NOT ready, say NO ("No, I’m not!"). In English, Yes always matches a positive answer, and No always matches a "not" answer.',
    jaSummary:
      '日本語の「はい／いいえ」は相手の予想に対する返事ですが、英語の Yes / No は「事実が肯定なら Yes、否定なら No」で決まります。準備ができていれば必ず「Yes, I am!」になります。',
    linguisticExplanation:
      'Typologically, English uses a polarity-based answer system (Yes + affirmative clause; No + negative clause), whereas Japanese uses a truth/agreement-based system (Hai/Iie agreeing or disagreeing with the speaker’s presupposed proposition).',
    naturalAlternatives: [
      { phrase: 'Yes, I am ready!', note: 'Fact = ready (positive polarity).' },
      { phrase: 'No, I’m not ready yet.', note: 'Fact = not ready (negative polarity).' },
      { phrase: 'Actually, I am ready!', note: 'Very natural when gently correcting someone’s assumption.' },
    ],
    whenOriginalIsCorrect: [
      '"Yes, I am!" when you ARE ready; "No, I’m not." when you are NOT ready — even though the question contains "n’t".',
    ],
    exceptionsAndVariations: [
      'Because negative questions can momentarily confuse even native speakers, adding a short follow-up ("Yes, I am!" / "No, I don’t!") makes your meaning 100% unmistakable.',
    ],
    thinkPrompt: 'Your friend asks: "Don’t you like pizza?" You LOVE pizza! What should you say in English?',
    thinkOptions: [
      { id: 'a', label: 'Yes, I do! I love pizza!', isBest: true, verdictNote: 'Spot on! Positive fact ("I do like pizza") ALWAYS takes "Yes" in English.' },
      { id: 'b', label: 'No, I like pizza!', isBest: false, verdictNote: 'Careful! That follows Japanese assumption logic — in English, "No" cannot be followed by a positive statement.' },
    ],
    transferPrompt: 'Someone asks: "Didn’t you go to the park yesterday?" You stayed home and did NOT go. Which answer is clear and natural?',
    transferOptions: [
      { id: 't1', label: 'No, I didn’t.', isBest: true, verdictNote: 'Perfect! Negative fact ("didn’t go") always takes "No".' },
      { id: 't2', label: 'Yes, I didn’t.', isBest: false, verdictNote: 'In English, "Yes" and "didn’t" clash — pair "No" with "didn’t".' },
    ],
    relatedDiscoveryIds: ['mystery-requests', 'mystery-telephone'],
    relatedSkillIds: ['skill-asking-questions', 'skill-everyday-dialogues'],
    relatedUnits: [
      { gid: 'g4', uid: 'u5', reason: 'Grade 4 Unit 5 practises Yes/No question polarity ("Yes, I do. / No, I don’t.").' },
      { gid: 'g7', uid: 'u1', reason: 'Grade 7 Unit 1 formalizes be-verb and do-verb Yes/No answers.' },
      { gid: 'g7', uid: 'u9', reason: 'Grade 7 Unit 9 practises past-tense Yes/No polarity ("Yes, I did. / No, I did not.").' },
    ],
    sources: ['Cambridge Dictionary (Negative questions: answering Yes/No)', 'Typological polarity vs. truth-based answer systems (Holmberg)'],
    sourceProvenance: {
      documentTitle: 'English-Japanese',
      sectionHeading: 'YES / NO LOGIC IN JAPANESE vs ENGLISH',
      origin: 'direct_from_document',
      note: 'Core contrast between Japanese assumption-based Hai/Iie and English reality-based Yes/No drawn directly from teacher notes.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Ask the class: "Don’t you like ice cream?" Have everyone raise their hand and shout "YES, I DO!" — laugh at how weird it feels at first!',
  },

  /* ==================== MYSTERY 16: GO TO SCHOOL vs GET TO SCHOOL ==================== */
  {
    id: 'mystery-go-vs-get-school',
    number: 16,
    title: 'Go to School vs. Get to School!',
    jaTitle: '「go to school」と「get to school」の隠れた違い',
    emoji: '🚲',
    theme: 'Collocations & Verbs',
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'I go to school at 8:00. / I get to school at 8:00.',
    situation: 'A student says "I go to school at 8:00" when they actually mean they ARRIVE at the school gate at 8:00.',
    mysteryQuestion: 'Why are "go to school" and "get to school" NOT interchangeable with clock times?',
    contextDescription:
      '"Go" focuses on leaving and the journey itself (process), while "get to" focuses on arriving at the destination (achievement).',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Imagine a movie camera: does it film you LEAVING your house (GO), or STEPPING THROUGH the school gate (GET TO)?',
    learnerExplanation:
      '• "I go to school at 8:00." = I leave home / head toward school at 8:00 (focus on the journey).\n• "I get to school at 8:00." = I ARRIVE at school at 8:00 (focus on reaching the destination!).\nBoth are 100% grammatical — they just point the camera at two different moments of the same trip!',
    elementaryExplanation:
      'GO = starting your trip ("I leave home at 8:00"). GET TO = arriving at the finish line ("I reach school at 8:00")!',
    jaSummary:
      'go to school は「登校する（出発・移動のプロセス）」、get to school は「学校に着く（到着）」に焦点があります。どちらも正しい英語ですが、指している瞬間が違います！',
    linguisticExplanation:
      'In lexical aspect (Aktionsart), "go to [place]" profiles the directed motion process (activity), whereas "get to [place]" is an achievement verb profiling the telic endpoint (arrival).',
    naturalAlternatives: [
      { phrase: 'I leave for school at 7:40.', note: 'Unmistakably clear for departure time.' },
      { phrase: 'I get to school at 8:00.', note: 'Natural everyday English for arrival time.' },
      { phrase: 'How do you get to school?', note: 'Very natural alternative to "How do you go to school?"' },
    ],
    whenOriginalIsCorrect: [
      '"I go to school at 8:00." is natural when describing when you head out in your morning routine.',
      '"I go to school by bike." is completely natural for your regular mode of transport.',
    ],
    exceptionsAndVariations: [
      'Notice "get" needs "to" before places ("get to school", "get to the station"), EXCEPT before "home" ("get home", no "to"!).',
    ],
    thinkPrompt: 'The school bell rings at 8:15, and you walk through the gate at 8:05. Which sentence matches that moment best?',
    thinkOptions: [
      { id: 'a', label: 'I get to school at 8:05.', isBest: true, verdictNote: 'Exactly! "Get to" puts the spotlight on arriving at school.' },
      { id: 'b', label: 'I go to school at 8:05.', isBest: false, verdictNote: 'That usually sounds like you leave your house at 8:05.' },
    ],
    transferPrompt: 'You want to tell a friend you arrived at the station at 9:30. Which is most natural?',
    transferOptions: [
      { id: 't1', label: 'I got to the station at 9:30.', isBest: true, verdictNote: 'Natural! "Got to" clearly expresses arrival.' },
      { id: 't2', label: 'I went to the station at 9:30.', isBest: false, verdictNote: 'Focuses on heading out rather than specifically arriving.' },
    ],
    relatedDiscoveryIds: ['mystery-school', 'mystery-dummy-it'],
    relatedSkillIds: ['skill-verbs-time', 'skill-collocations'],
    relatedUnits: [
      { gid: 'g4', uid: 'u9', reason: 'Grade 4 Unit 9 "This is my day." teaches "I go to school at eight."' },
      { gid: 'g6', uid: 'u2', reason: 'Grade 6 Unit 2 "My Daily Schedule" describes daily departure and school times.' },
      { gid: 'g7', uid: 'u3', reason: 'Grade 7 Unit 3 "Our School" practises "How do you come to school?"' },
    ],
    sources: ['Oxford Learner’s Dictionary (get to = arrive at)', 'Cambridge Dictionary (go vs. get to)'],
    sourceProvenance: {
      documentTitle: 'Verbs 2',
      sectionHeading: 'Process versus Achievement: Why “Go to School” and “Get to School” Are Not Interchangeable',
      origin: 'direct_from_document',
      note: 'Developed from a real Tsukuba classroom observation (Kukizaki-II) contrasting process ("go") and achievement ("get to").',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Draw a stick figure leaving a house (7:45) and reaching a school gate (8:00). Ask: "Which one is GO TO SCHOOL, and which one is GET TO SCHOOL?"',
  },

  /* ==================== MYSTERY 17: PRESENT TENSE IS NOT RIGHT NOW ==================== */
  {
    id: 'mystery-present-not-now',
    number: 17,
    title: 'Why the "Present Tense" Is NOT Right Now!',
    jaTitle: '「現在形」なのに「今この瞬間」じゃない理由',
    emoji: '⏱️',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Hidden Grammar',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'I eat a hamburger. / I am eating a hamburger.',
    situation: 'A student is biting into a burger right now and says "I eat a hamburger!" because they learned "eat" is present tense.',
    mysteryQuestion: 'Why does English use "I am eating" for right now, and what does "I eat" actually mean?',
    contextDescription:
      'Despite its name, the English "Simple Present" almost NEVER describes an action happening at this exact second — it describes habits, routines, and timeless facts!',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Ask yourself: is this something happening RIGHT NOW in front of your eyes, or something you do EVERY week?',
    learnerExplanation:
      '• "I am eating a hamburger." = Happening RIGHT NOW (Present Continuous: be + -ing).\n• "I eat hamburgers (on Sundays)." = A regular habit or general fact (Simple Present).\nThe name "present tense" tricks learners! For actions in progress right now, English requires "-ing".',
    elementaryExplanation:
      'Doing it RIGHT NOW? Add "-ing": "I’m eating!" Doing it EVERY DAY as a habit? Use plain verb: "I eat breakfast at 7!"',
    jaSummary:
      '英語の「現在形」は実は「普段の習慣や一般的な事実」を表す形です。「今まさに食べている」ときは必ず現在進行形（be + -ing）を使います！',
    linguisticExplanation:
      'English displays a strict tense–aspect asymmetry for dynamic action verbs: the simple present encodes habitual, generic, or scheduled aspect, while ongoing progressive aspect at speech time requires "be + V-ing".',
    naturalAlternatives: [
      { phrase: 'I’m eating a hamburger right now.', note: 'Action happening at this exact moment.' },
      { phrase: 'I eat hamburgers on weekends.', note: 'Repeated habit (Simple Present).' },
    ],
    whenOriginalIsCorrect: [
      'Simple Present IS used for "right now" with stative verbs ("I know", "I like", "I want") and live sports commentary ("He shoots — he scores!").',
    ],
    exceptionsAndVariations: [
      'Stative verbs (like, know, have [possession], love) do NOT normally use "-ing" even for right now ("I like this song!", not *"I am liking").',
    ],
    thinkPrompt: 'You call your friend and hear chewing on the phone. Which sentence describes what they are doing right now?',
    thinkOptions: [
      { id: 'a', label: 'I’m eating dinner!', isBest: true, verdictNote: 'Natural! Ongoing action right now uses Present Continuous.' },
      { id: 'b', label: 'I eat dinner!', isBest: false, verdictNote: 'Simple Present sounds like a general habit, not what is happening this second.' },
    ],
    transferPrompt: 'You want to say that you walk to school every morning as your daily habit. Which fits best?',
    transferOptions: [
      { id: 't1', label: 'I walk to school every morning.', isBest: true, verdictNote: 'Spot on! Daily habits use Simple Present.' },
      { id: 't2', label: 'I am walking to school every morning.', isBest: false, verdictNote: 'Unusual for a plain routine (unless emphasizing a temporary new habit).' },
    ],
    relatedDiscoveryIds: ['mystery-go-vs-get-school', 'mystery-every-day-vs-everyday'],
    relatedSkillIds: ['skill-present-tense-forms', 'skill-verbs-time'],
    relatedUnits: [
      { gid: 'g7', uid: 'u7', reason: 'Grade 7 Unit 7 explicitly contrasts Present Simple (habit) vs. Present Continuous (now).' },
      { gid: 'g6', uid: 'u2', reason: 'Grade 6 Unit 2 practises habitual daily schedules ("I always get up…").' },
    ],
    sources: ['Cambridge Dictionary (Present simple vs. present continuous)', 'Oxford Learner’s Grammar (Tense and aspect)'],
    sourceProvenance: {
      documentTitle: 'Verbs 2',
      sectionHeading: 'Eat, Ate, Eating: Why the “Present Tense” Is Not the Present Moment',
      origin: 'direct_from_document',
      note: 'Inspired directly by the teacher’s classroom essay explaining tense–aspect asymmetry to JHS learners.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Pretend to drink water right now and ask: "Should I say I DRINK water or I AM DRINKING water? Why?"',
  },

  /* ==================== MYSTERY 18: KNOW vs KNOW ABOUT ==================== */
  {
    id: 'mystery-know-vs-know-about',
    number: 18,
    title: 'Know Rome vs. Know About Rome!',
    jaTitle: '「know」と「know about」で距離感が変わる！',
    emoji: '🗺️',
    theme: 'Collocations & Verbs',
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Junior High',
    challengeKind: 'spot_difference',
    originalExpression: 'I know Rome. / I know about Rome.',
    situation: 'You read a textbook page on Rome, so you say "I know Rome!" — and your visitor thinks you lived there!',
    mysteryQuestion: 'How does adding one tiny word — "about" — change how well you know a place or person?',
    contextDescription:
      '"Know [place/person]" signals direct, firsthand familiarity, whereas "know about" signals second-hand facts you learned from books, TV, or school.',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Did you walk the streets yourself (KNOW), or did you learn facts from class and videos (KNOW ABOUT)?',
    learnerExplanation:
      '• "I know Tokyo well." = I have lived there or visited many times — I know the streets firsthand!\n• "I know about Rome." = I have heard of it and know some facts (like the Colosseum and pizza), even if I have never been there.',
    elementaryExplanation:
      'KNOW = you have met them or visited yourself! KNOW ABOUT = you learned cool facts from a book, video, or teacher!',
    jaSummary:
      'know + 場所/人 は「実際に知っている・なじみがある」、know about は「（本や授業などで）知識として知っている」というニュアンスの違いがあります。',
    linguisticExplanation:
      'Direct transitive "know + NP" denotes experiential acquaintance (French connaître / German kennen), while prepositional "know about + NP" denotes propositional or second-hand knowledge.',
    naturalAlternatives: [
      { phrase: 'I know about New Zealand from English class.', note: 'Natural for facts learned at school.' },
      { phrase: 'I know Tsukuba very well!', note: 'Natural for your own hometown.' },
    ],
    whenOriginalIsCorrect: [
      '"I know Rome well — I lived there for three years!" (firsthand experience).',
      'For famous people or pop culture, "Do you know Taylor Swift?" is also normal in everyday conversation to mean "Have you heard of her?"',
    ],
    exceptionsAndVariations: [
      'With celebrities, songs, or movies, casual English often uses "Do you know [name]?" to mean "Are you familiar with them?", though "know of / know about" is clearer when you haven’t met them personally.',
    ],
    thinkPrompt: 'You have never visited Singapore, but you studied it in Grade 8 Unit 1. Which sentence is more accurate?',
    thinkOptions: [
      { id: 'a', label: 'I know about Singapore.', isBest: true, verdictNote: 'Yes! "Know about" fits facts you learned without visiting.' },
      { id: 'b', label: 'I know Singapore like my hometown.', isBest: false, verdictNote: 'That implies deep firsthand experience living or visiting there.' },
    ],
    transferPrompt: 'A tourist asks for directions in your own neighborhood in Tsukuba. Which fits best?',
    transferOptions: [
      { id: 't1', label: 'I know this area well — follow me!', isBest: true, verdictNote: 'Spot on! Direct firsthand familiarity uses "know".' },
      { id: 't2', label: 'I know about this area from a magazine.', isBest: false, verdictNote: 'Unusual for your own neighborhood!' },
    ],
    relatedDiscoveryIds: ['mystery-hear-vs-listen', 'mystery-go-vs-get-school'],
    relatedSkillIds: ['skill-collocations', 'skill-everyday-dialogues'],
    relatedUnits: [
      { gid: 'g6', uid: 'u4', reason: 'Grade 6 Unit 4 "Let’s see the world." presents facts about foreign countries.' },
      { gid: 'g7', uid: 'u6', reason: 'Grade 7 Unit 6 practises "Do you know her?"' },
      { gid: 'g8', uid: 'u1', reason: 'Grade 8 Unit 1 explores Singapore travel.' },
    ],
    sources: ['Cambridge Dictionary (know vs. know about)', 'Oxford Learner’s Dictionary (know)'],
    sourceProvenance: {
      documentTitle: 'Verbs',
      sectionHeading: 'Understanding "Know Rome" vs. "Know About Rome"',
      origin: 'direct_from_document',
      note: 'Firsthand acquaintance vs. second-hand informational knowledge taken directly from the Verbs document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Ask the class: "Do you KNOW Tsukuba, or do you KNOW ABOUT Tsukuba? What about Mars?"',
  },

  /* ==================== MYSTERY 19: LAST WEEK vs THE PAST WEEK ==================== */
  {
    id: 'mystery-last-vs-past-week',
    number: 19,
    title: 'Last Week vs. The Past Week!',
    jaTitle: '「last week」と「the past week」の時間のちがい',
    emoji: '📅',
    theme: 'Articles',
    explorerCategory: 'Hidden Grammar',
    gradeLevel: 'Junior High',
    challengeKind: 'spot_difference',
    originalExpression: 'I went there last week. / I have been busy in the past week.',
    situation: 'Why does "last week" have NO "the" and use Past Tense, while "the past week" NEEDS "the" and loves Present Perfect?',
    mysteryQuestion: 'What is the hidden calendar difference between "last week" and "the past week"?',
    contextDescription:
      '"Last week" points to the finished calendar week before this one, while "the past week" is a sliding 7-day window stretching right up to TODAY!',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Imagine it is Thursday. "Last week" ended on Sunday — "the past week" includes Monday, Tuesday, Wednesday, and TODAY!',
    learnerExplanation:
      '• "last week" = The previous finished calendar week (no "the"!). Because it is finished, pair it with Simple Past: "I saw him last week."\n• "in the past week" = The last 7 days leading right up to right now (needs "the"!). Because it connects to now, pair it with Present Perfect: "I have studied hard in the past week."',
    elementaryExplanation:
      '"Last week" = the week before this one (already finished!). "The past week" = the 7 days right up to today!',
    jaSummary:
      'last week は「先週（終わったカレンダーの1週間）」なので過去形、the past week は「ここ7日間（今につながる期間）」なので現在完了形と相性が抜群です！',
    linguisticExplanation:
      'Deictic "last week" is a definite calendar-anchored past interval (incompatible with Present Perfect). "The past week" is a speaker-anchored rolling interval extending to Speech Time (S), licensing Present Perfect.',
    naturalAlternatives: [
      { phrase: 'I visited Kyoto last week.', note: 'Finished calendar week → Simple Past.' },
      { phrase: 'It has rained three times in the past week.', note: 'Rolling 7-day window up to now → Present Perfect.' },
    ],
    whenOriginalIsCorrect: [
      'Both phrases are completely natural when matched to their matching time window and verb tense.',
    ],
    exceptionsAndVariations: [
      '"In the last week" (WITH "the") can also mean the rolling 7-day window, just like "in the past week"!',
    ],
    thinkPrompt: 'Today is Friday, and it rained on Tuesday and Thursday of THIS week. Which phrase covers those days?',
    thinkOptions: [
      { id: 'a', label: 'in the past week', isBest: true, verdictNote: 'Yes! "The past week" is the sliding 7-day window right up to today.' },
      { id: 'b', label: 'last week', isBest: false, verdictNote: '"Last week" refers to the previous calendar week, which already ended!' },
    ],
    transferPrompt: 'Which sentence pairs tense and time expression most naturally?',
    transferOptions: [
      { id: 't1', label: 'I watched that anime last week.', isBest: true, verdictNote: 'Natural! Finished "last week" + Simple Past.' },
      { id: 't2', label: 'I have watched that anime last week.', isBest: false, verdictNote: 'Standard English avoids Present Perfect with finished "last week".' },
    ],
    relatedDiscoveryIds: ['mystery-present-not-now', 'mystery-every-day-vs-everyday'],
    relatedSkillIds: ['skill-past-future-perfect', 'skill-articles-basic'],
    relatedUnits: [
      { gid: 'g7', uid: 'u9', reason: 'Grade 7 Unit 9 practises Simple Past with finished past times.' },
      { gid: 'g9', uid: 'u1', reason: 'Grade 9 Unit 1 introduces Present Perfect for experience.' },
      { gid: 'g9', uid: 'u2', reason: 'Grade 9 Unit 2 teaches Present Perfect duration & recent past.' },
    ],
    sources: ['Cambridge Dictionary (last week vs. the past week)', 'Oxford Learner’s Dictionary (past)'],
    sourceProvenance: {
      documentTitle: 'Verbs',
      sectionHeading: "Claude - 'The Past Week' vs 'Last Week'",
      origin: 'direct_from_document',
      note: 'Calendar unit vs. moving 7-day window distinction sourced directly from the Verbs document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Point to today on the classroom calendar. Draw a box around last Sun–Sat ("last week") and a glowing arrow back 7 days from today ("the past week")!',
  },

  /* ==================== MYSTERY 20: RIGHT-HAND HEAD RULE ==================== */
  {
    id: 'mystery-right-hand-head',
    number: 20,
    title: 'Cheese Curry Bread vs. Curry Cheese Bread!',
    jaTitle: '「最後の単語がボス！」英語の語順のひみつ',
    emoji: '🥐',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Strange English',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'chocolate milk / milk chocolate · cheese curry bread / curry cheese bread',
    situation: 'Swap just two words and a drink turns into a candy bar!',
    mysteryQuestion: 'Why is "chocolate milk" a drink, while "milk chocolate" is candy?',
    contextDescription:
      'In English compound nouns, the LAST word is always the boss (the Head) — every word before it just describes what kind!',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Look at the VERY LAST word! That word tells you what the thing REALLY is.',
    learnerExplanation:
      'In English compounds, the LAST word is the Boss (the Head Noun):\n• chocolate MILK = milk (a drink) flavored with chocolate!\n• milk CHOCOLATE = chocolate (a candy) made with milk!\n• race HORSE = a horse that races vs. horse RACE = a race for horses!\nSame with bakery names: "cheese curry bread" = bread with cheese-curry filling!',
    elementaryExplanation:
      'Play "Find the Boss"! In English, the LAST word is always the Boss: "chocolate MILK" is milk; "milk CHOCOLATE" is chocolate!',
    jaSummary:
      '英語の複合名詞は「いちばん右（最後）の単語が主役（Head）」です！chocolate milk は牛乳、milk chocolate はチョコレート。前の単語はすべて後ろを修飾します。',
    linguisticExplanation:
      'English follows Williams’s Right-Hand Head Rule for endocentric nominal compounds: the rightmost element determines the grammatical category and core semantic class, while preceding nouns act as modifiers.',
    naturalAlternatives: [
      { phrase: 'a cup of chocolate milk', note: 'Head = milk (a drink).' },
      { phrase: 'a bar of milk chocolate', note: 'Head = chocolate (a sweet).' },
      { phrase: 'a pocket watch vs. a watch pocket', note: 'Classic head-swap pair!' },
    ],
    whenOriginalIsCorrect: [
      'Both orders are 100% grammatical — they just name two completely different objects!',
    ],
    exceptionsAndVariations: [
      'A few borrowed or fixed phrases keep the head on the left (e.g. "attorney general", "mother-in-law"), but over 95% of everyday English compounds put the head on the right.',
    ],
    thinkPrompt: 'You want a HORSE that runs fast in races. Which phrase should you choose?',
    thinkOptions: [
      { id: 'a', label: 'a race horse', isBest: true, verdictNote: 'Yes! "Horse" is at the end, so it is the Boss — a horse for racing!' },
      { id: 'b', label: 'a horse race', isBest: false, verdictNote: 'Here "race" is at the end, so it means the event/competition, not the animal!' },
    ],
    transferPrompt: 'What is a "shoe box"?',
    transferOptions: [
      { id: 't1', label: 'A box for keeping shoes.', isBest: true, verdictNote: 'Spot on! "Box" is the rightmost head.' },
      { id: 't2', label: 'A shoe shaped like a box.', isBest: false, verdictNote: 'That would be a "box shoe"!' },
    ],
    relatedDiscoveryIds: ['mystery-hamburger', 'mystery-the-star-festival'],
    relatedSkillIds: ['skill-nouns-recognition', 'skill-articles-basic'],
    relatedUnits: [
      { gid: 'g3', uid: 'u5', reason: 'Grade 3 Unit 5 introduces food & compound nouns (table tennis, ice cream).' },
      { gid: 'g4', uid: 'u7', reason: 'Grade 4 Unit 7 builds food & drink combinations.' },
      { gid: 'g5', uid: 'u6', reason: 'Grade 5 Unit 6 menu items use compounds (beef bowl, orange juice, rice ball).' },
    ],
    sources: ['Williams (1981) Right-Hand Head Rule in English morphology', 'Cambridge Dictionary (Compound nouns)'],
    sourceProvenance: {
      documentTitle: 'Adjectives',
      sectionHeading: 'Cheese Curry Bread and Curry Cheese Bread',
      origin: 'direct_from_document',
      note: 'Right-Hand Head Rule illustration directly inspired by the bakery compound analysis in the Adjectives document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Write "DOG HOUSE" and "HOUSE DOG" on the board. Have students sketch both in 20 seconds and circle the Boss word!',
  },

  /* ==================== MYSTERY 21: TOO vs VERY ==================== */
  {
    id: 'mystery-too-vs-very',
    number: 21,
    title: 'Very Hot vs. Too Hot: Delicious or Disaster?',
    jaTitle: '「very」と「too」でポジティブとネガティブが分かれる！',
    emoji: '🍜',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Context Changes Everything',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'This ramen is too delicious!',
    situation: 'A student loves their lunch and enthusiastically tells a visitor, "This ramen is too delicious!"',
    mysteryQuestion: 'Why does "too" sound like a PROBLEM instead of just "very"?',
    contextDescription:
      'In English, "very" simply turns the volume up (positive or negative), while "too" means "MORE than is good or possible" — it almost always signals a problem!',
    usageVerdict: 'grammatically_possible_unnatural',
    clueHint: '"Too" carries a hidden ending: "too hot (to eat!)", "too heavy (to lift!)".',
    learnerExplanation:
      '• "This soup is VERY hot!" = Really hot — maybe steaming and delicious!\n• "This soup is TOO hot!" = OUCH! It’s too hot to eat — I burned my tongue!\nBecause "too" means "excessive / a problem", saying "It’s too delicious" sounds unusual unless you are joking ("It’s too good to be true!"). For genuine praise, say "It’s SO delicious!" or "It’s really delicious!"',
    elementaryExplanation:
      'VERY / SO = super! ("This cake is SO good!"). TOO = UH-OH, too much! ("This box is TOO heavy to carry!")',
    jaSummary:
      'very は単純に「とても」、too は「〜すぎる（だから困る・できない）」というマイナス寄りの意味を持ちます。褒めるときは「so delicious / really delicious」が自然です！',
    linguisticExplanation:
      'Degree adverb "too" encodes excess relative to a modal/contextual threshold (often explicit in "too + Adj + to-infinitive"), whereas "very / so / really" are pure high-degree intensifiers.',
    naturalAlternatives: [
      { phrase: 'This ramen is so delicious!', note: 'Warm, natural enthusiastic praise.' },
      { phrase: 'This soup is too hot to eat right now.', note: 'Natural negative/excess meaning of "too".' },
    ],
    whenOriginalIsCorrect: [
      'Playful hyperbole with friends: "You’re too kind!" or "This cake is too good to stop eating!"',
    ],
    exceptionsAndVariations: [
      'Polite fixed idioms like "You’re too kind!" or "It’s too good to be true!" intentionally use "too" in a warm, positive way.',
    ],
    thinkPrompt: 'You love your friend’s homemade cookies and want to compliment them naturally. Which is best?',
    thinkOptions: [
      { id: 'a', label: 'These cookies are really delicious!', isBest: true, verdictNote: 'Warm and 100% natural!' },
      { id: 'b', label: 'These cookies are too delicious.', isBest: false, verdictNote: 'Can sound slightly unnatural or sarcastic unless joking — use "so / really" for genuine praise.' },
    ],
    transferPrompt: 'The backpack weighs 20 kg and you cannot lift it. Which word fits the problem?',
    transferOptions: [
      { id: 't1', label: 'This bag is too heavy to lift!', isBest: true, verdictNote: 'Spot on! "Too … to …" expresses excess that stops an action.' },
      { id: 't2', label: 'This bag is very heavy to lift!', isBest: false, verdictNote: '"Very" does not pair with "to lift" for impossibility — use "too"!' },
    ],
    relatedDiscoveryIds: ['mystery-one-vs-a', 'mystery-requests'],
    relatedSkillIds: ['skill-preferences-wishes', 'skill-infinitives-gerunds-modals'],
    relatedUnits: [
      { gid: 'g5', uid: 'u6', reason: 'Grade 5 Unit 6 introduces taste adjectives (delicious, hot, sweet).' },
      { gid: 'g8', uid: 'u2', reason: 'Grade 8 Unit 2 describes local ramen flavors & heat.' },
      { gid: 'g8', uid: 'u3', reason: 'Grade 8 Unit 3 practises adjective + to-infinitive structures.' },
    ],
    sources: ['Cambridge Dictionary (too vs. very)', 'Oxford Learner’s Dictionary (too)'],
    sourceProvenance: {
      documentTitle: 'Adjectives',
      sectionHeading: 'Too+Adjective V/S Very+Adjective & Too+adjective+infinitive',
      origin: 'direct_from_document',
      note: 'Intensifier ("very") vs. excess/impossibility ("too") contrast drawn directly from the Adjectives document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Show a happy face eating hot ramen vs. a burning tongue! Ask: "Which picture is VERY hot, and which is TOO hot?"',
  },

  /* ==================== MYSTERY 22: IN THE SEA vs IN FORESTS ==================== */
  {
    id: 'mystery-in-the-sea-vs-in-forests',
    number: 22,
    title: 'Why Whales Live "in the Sea" but Tigers Live "in Forests"!',
    jaTitle: '「in the sea」に the がついて「in forests」につかない理由',
    emoji: '🐋',
    theme: 'Articles',
    explorerCategory: 'Strange English',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'Whales live in the sea. / Tigers live in forests.',
    situation: 'In Grade 6 Unit 6 ("Save the animals."), both sentences sit right next to each other — why does "sea" get "the" while "forests" gets plural with NO "the"?',
    mysteryQuestion: 'Why does English treat "the sea" like one giant connected world, but "forests" like separate places?',
    contextDescription:
      'English maps how humans imagine habitats: one continuous, shared domain ("the sea", "the sky", "the ocean") takes "the", while separate countable habitats ("forests", "rivers", "mountains") often take bare plurals!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Look at a globe: all the oceans connect into ONE giant blue sea, while forests are scattered patches across different continents!',
    learnerExplanation:
      '• "in the sea / in the ocean / in the sky" = One giant continuous environment shared by the whole Earth → takes "the"!\n• "in forests / in deserts / in rivers" = Many separate habitats around the world → natural bare plural with no "the"!\n(You CAN also say "in the forest" when picturing a typical forest as a general environment!)',
    elementaryExplanation:
      'Earth has ONE big connected sea ("in the sea") and ONE sky ("in the sky"), so they get "the"! Forests are separate places around the world, so we say "in forests"!',
    jaSummary:
      '海（the sea）や空（the sky）は地球全体で1つにつながった空間として捉えるため the がつき、森（forests）や川（rivers）は各地に分かれた生息地として無冠詞の複数形がよく使われます。',
    linguisticExplanation:
      'Habitat expressions split between definite singular environmental domains ("in the sea", "in the air") conceptualized as unique continuous media, and bare plural count habitats ("in forests", "in wetlands") denoting distributed locales.',
    naturalAlternatives: [
      { phrase: 'Whales live in the sea.', note: 'Standard continuous-domain habitat.' },
      { phrase: 'Tigers live in forests.', note: 'Standard distributed plural habitat (also "in the forest").' },
    ],
    whenOriginalIsCorrect: [
      'Both "Whales live in the sea." and "Tigers live in forests." are completely natural textbook and native English!',
    ],
    exceptionsAndVariations: [
      '"In the forest" and "in the mountains" are also very natural when referring to the general type of landscape ("We love hiking in the mountains.").',
    ],
    thinkPrompt: 'Which habitat phrase sounds most natural for birds flying overhead?',
    thinkOptions: [
      { id: 'a', label: 'Birds fly in the sky.', isBest: true, verdictNote: 'Yes! One shared continuous environment → "in the sky".' },
      { id: 'b', label: 'Birds fly in skies.', isBest: false, verdictNote: 'Bare plural "in skies" sounds poetic/unusual in everyday speech.' },
    ],
    transferPrompt: 'Which sentence is natural for Grade 6 "Save the animals."?',
    transferOptions: [
      { id: 't1', label: 'Sea turtles live in the sea, and bears live in forests.', isBest: true, verdictNote: 'Completely natural!' },
      { id: 't2', label: 'Sea turtles live in sea, and bears live in forest.', isBest: false, verdictNote: 'Singular countable "forest" and domain "sea" need determiners or pluralization.' },
    ],
    relatedDiscoveryIds: ['mystery-hamburger', 'mystery-school'],
    relatedSkillIds: ['skill-articles-basic', 'skill-generic-vs-specific'],
    relatedUnits: [
      { gid: 'g6', uid: 'u6', reason: 'Grade 6 Unit 6 "Save the animals." directly teaches "Tigers live in forests." and sea habitats.' },
      { gid: 'g9', uid: 'u3', reason: 'Grade 9 Unit 3 "How can we save animals?" discusses sea otters and ocean habitats.' },
    ],
    sources: ['Cambridge Dictionary (the with environments: the sea, the sky, the countryside)', 'Quirk et al. (Unique/environmental definite reference)'],
    sourceProvenance: {
      documentTitle: 'Generic Ref, Nouns, Proper, Compound',
      sectionHeading: '“Why Animals Live in the Sea but in Forests: A Study of Domain Mass Nouns and Habitat Plurals”',
      origin: 'direct_from_document',
      note: 'Environmental domain vs. habitat plural analysis sourced directly from the Nouns & Generic Reference document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Hold up a globe: trace the connected oceans ("in THE sea") vs. separate green patches ("in forests")!',
  },

  /* ==================== MYSTERY 23: MY FAVORITE FRUIT IS APPLES ==================== */
  {
    id: 'mystery-favorite-fruit-is-apples',
    number: 23,
    title: 'Why "My Favorite Fruit Is Apples" Uses "Is"!',
    jaTitle: '「My favorite fruit is apples.」で is と apples が並ぶ不思議',
    emoji: '🍎',
    theme: 'Plurals & Exceptions',
    explorerCategory: 'Exceptions & Surprises',
    gradeLevel: 'Both',
    challengeKind: 'compare_natural',
    originalExpression: 'My favorite fruit is apples.',
    situation: 'A student writes "My favorite fruit is apples." and wonders: "Wait — apples is plural, so shouldn’t it be ARE?!"',
    mysteryQuestion: 'Why does singular "is" pair with plural "apples" here?',
    contextDescription:
      'In English, the verb agrees with the SUBJECT on the left ("My favorite fruit" = ONE category), while countable fruits on the right take generic plural ("apples")!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Cover everything after "is"! What is the subject? "My favorite fruit" — ONE favorite!',
    learnerExplanation:
      'The verb matches the SUBJECT ("My favorite fruit" = singular → IS), not the complement on the right! Meanwhile, because you love apples IN GENERAL (not just one apple on a table), English often uses plural "apples": "My favorite fruit is apples." (You can also say "My favorite fruit is the apple" or "My favorite fruits are apples and peaches.")',
    elementaryExplanation:
      'Count your favorites: ONE favorite fruit → use IS ("My favorite fruit IS apples!"). TWO favorite fruits → use ARE ("My favorite fruits ARE apples and grapes!").',
    jaSummary:
      'be動詞は左側の主語（My favorite fruit＝単数）に合わせて is になります。右側の apples は「リンゴという果物全般」を表す複数形なので、is と apples が並んで自然なのです！',
    linguisticExplanation:
      'In specificational copular clauses ("My favorite fruit is apples"), grammatical concord follows the singular head subject "fruit", while the predicate nominal takes bare plural generic form for countable items.',
    naturalAlternatives: [
      { phrase: 'My favorite fruit is apples.', note: 'Very natural everyday spoken English.' },
      { phrase: 'My favorite fruits are apples and strawberries.', note: 'Plural subject → plural verb "are".' },
      { phrase: 'My favorite fruit is mango.', note: 'Uncountable/mass-friendly fruits easily stay singular.' },
    ],
    whenOriginalIsCorrect: [
      'Everyday classroom and native conversation: "My favorite fruit is strawberries." / "My favorite animal is dogs."',
    ],
    exceptionsAndVariations: [
      'For large fruits eaten in slices (watermelon, pineapple) or mass foods (ice cream, curry), singular sounds even more natural: "My favorite fruit is watermelon."',
    ],
    thinkPrompt: 'You have ONE favorite fruit: strawberries. Which verb matches the subject "My favorite fruit"?',
    thinkOptions: [
      { id: 'a', label: 'My favorite fruit is strawberries.', isBest: true, verdictNote: 'Yes! Singular subject "My favorite fruit" takes "is".' },
      { id: 'b', label: 'My favorite fruit are strawberries.', isBest: false, verdictNote: 'The subject "fruit" is singular — use "are" only if you make it "My favorite fruits are…".' },
    ],
    transferPrompt: 'Now you have TWO favorite fruits: apples and bananas. Which sentence is natural?',
    transferOptions: [
      { id: 't1', label: 'My favorite fruits are apples and bananas.', isBest: true, verdictNote: 'Spot on! Plural subject "fruits" pairs with "are".' },
      { id: 't2', label: 'My favorite fruit is apples and bananas.', isBest: false, verdictNote: 'With two different fruits, "My favorite fruits are…" is much more natural.' },
    ],
    relatedDiscoveryIds: ['mystery-hamburger', 'mystery-kiwifruit'],
    relatedSkillIds: ['skill-singular-plural', 'skill-generic-vs-specific', 'skill-preferences-wishes'],
    relatedUnits: [
      { gid: 'g3', uid: 'u5', reason: 'Grade 3 Unit 5 practises talking about favorite fruits ("I like apples.").' },
      { gid: 'g5', uid: 'u1', reason: 'Grade 5 Unit 1 shares favorite subjects, sports, and foods.' },
      { gid: 'g6', uid: 'u1', reason: 'Grade 6 Unit 1 "This is me!" shares favorite things.' },
    ],
    sources: ['Onestopenglish (Concord: My favourite fruit is / are)', 'Cambridge Dictionary (Subject-verb agreement)'],
    sourceProvenance: {
      documentTitle: 'Generic Ref, Nouns, Proper, Compound',
      sectionHeading: 'My Favorite Fruit Is Apples',
      origin: 'direct_from_document',
      note: 'Subject-verb concord with category-singular subject and bare plural fruit complement sourced from the Nouns document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Write "My favorite fruit ___ apples." on the board and take a class vote: IS or ARE? Then reveal the Subject Boss trick!',
  },

  /* ==================== MYSTERY 24: DATES WRITTEN CARDINAL, READ ORDINAL ==================== */
  {
    id: 'mystery-dates-cardinal-ordinal',
    number: 24,
    title: 'Why "June 19" Is Written as 19 but Spoken as "Nineteenth"!',
    jaTitle: '「June 19」と書くのに「nineteenth」と読む不思議',
    emoji: '🎂',
    theme: 'Plurals & Exceptions',
    explorerCategory: 'Sound Secrets',
    gradeLevel: 'Both',
    challengeKind: 'predict_meaning',
    originalExpression: 'Written: June 19 · Spoken: "June nineteenth" (or "the nineteenth of June")',
    situation: 'In Grade 5 Unit 2 ("Happy birthday!"), students see "June 19" on a calendar and read "June nineteen" — why do native speakers add "-th"?',
    mysteryQuestion: 'Why does English write dates like counting numbers (1, 2, 19) but SPEAK them like race positions (1st, 2nd, 19th)?',
    contextDescription:
      'English dates have a hidden writing-vs-speaking mismatch: we shorten the written date ("June 19"), yet our voice still says the ordinal rank ("June nineteenth")!',
    usageVerdict: 'formal_vs_informal',
    clueHint: 'A date isn’t "19 Junes" — it is the 19th DAY in order inside June!',
    learnerExplanation:
      'On paper, modern English often writes clean numbers without "-th": "June 19" or "May 1". But when you READ it aloud, your voice says the order number (ordinal): "June nineteenth" (US) or "the nineteenth of June" (UK)! Saying "June nineteen" is understood, especially quickly, yet "June nineteenth" is the natural standard.',
    elementaryExplanation:
      'Eyes see "June 19" — Mouth says "June nine-TEENTH!" Because it’s the 19th day in line in June!',
    jaSummary:
      '英語の日付は「June 19」と普通の数字で書いても、声に出すときは「19番目の日」という意味で序数（nineteenth）で読みます。書く形と読む形が違う典型例です！',
    linguisticExplanation:
      'Dates exhibit orthography–phonology asymmetry: modern style guides (AP, Chicago, Oxford) prefer cardinal numerals in print ("June 19"), while spoken English retains ordinal morphology ("June nineteenth" / BrE "the nineteenth of June").',
    naturalAlternatives: [
      { phrase: 'My birthday is June nineteenth.', note: 'Standard spoken American English.' },
      { phrase: 'My birthday is the nineteenth of June.', note: 'Standard spoken British English.' },
    ],
    whenOriginalIsCorrect: [
      'Writing "June 19, 2026" (without "th") is standard modern style — just remember to pronounce the "-th" aloud!',
    ],
    exceptionsAndVariations: [
      'Regional order difference: US writes Month–Day ("June 19") and says "June nineteenth"; UK writes Day–Month ("19 June") and says "the nineteenth of June".',
    ],
    thinkPrompt: 'You see "May 3" on a birthday invitation. How do native speakers normally read it aloud?',
    thinkOptions: [
      { id: 'a', label: '"May third" (or "the third of May")', isBest: true, verdictNote: 'Spot on! Written cardinal, spoken ordinal!' },
      { id: 'b', label: '"May three"', isBest: false, verdictNote: 'Understood, but sounds unnatural — use the ordinal "third"!' },
    ],
    transferPrompt: 'How do you read "October 1" aloud naturally?',
    transferOptions: [
      { id: 't1', label: 'October first', isBest: true, verdictNote: 'Natural American English! (And "the first of October" in British English.)' },
      { id: 't2', label: 'October one', isBest: false, verdictNote: 'Remember the invisible ordinal: 1 → "first"!' },
    ],
    relatedDiscoveryIds: ['mystery-one-vs-a', 'mystery-the-star-festival'],
    relatedSkillIds: ['skill-quantities-natural', 'skill-asking-questions'],
    relatedUnits: [
      { gid: 'g5', uid: 'u2', reason: 'Grade 5 Unit 2 "Happy birthday!" explicitly teaches months & ordinal dates ("My birthday is June 19th.").' },
      { gid: 'g7', uid: 'u3', reason: 'Grade 7 Unit 3 revisits months and dates in school schedules.' },
    ],
    sources: ['Cambridge Dictionary (Dates: writing vs. saying)', 'Oxford Learner’s Dictionary (Dates)'],
    sourceProvenance: {
      documentTitle: 'Gerunds, Appositives, Determiners',
      sectionHeading: 'Why Dates Are Written Like Cardinals but Read Like Ordinals',
      origin: 'direct_from_document',
      note: 'Script–speech asymmetry in English date expressions sourced directly from the Determiners document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Write today’s date on the board as just "Nov 20" (no "th"). Challenge students to read it aloud with the invisible "-th"!',
  },

  /* ==================== MYSTERY 25: WHY SOME COUNTRIES HAVE "THE" ==================== */
  {
    id: 'mystery-the-countries',
    number: 25,
    title: 'Why "the United Kingdom" Has "The" — But "Japan" Doesn’t!',
    jaTitle: '「the United Kingdom」に the がついて「Japan」につかない理由',
    emoji: '🌍',
    theme: 'Articles',
    explorerCategory: 'Hidden Grammar',
    gradeLevel: 'Both',
    challengeKind: 'exception_hunt',
    originalExpression: 'I’m from Japan. / I’m from the United Kingdom.',
    situation: 'Most country names have NO "the" (Japan, Canada, Australia) — so why do "the United States", "the UK", and "the Philippines" demand "the"?',
    mysteryQuestion: 'What secret clue inside a country’s name tells you whether it needs "the"?',
    contextDescription:
      'It’s not random! Country names take "the" when they contain a common political word ("United", "Kingdom", "Republic", "States") or are plural island groups ("the Philippines")!',
    usageVerdict: 'grammatically_incorrect',
    clueHint: 'Look inside the name: is it a single proper name (Japan, Brazil), or a GROUP / common noun like "States", "Kingdom", "Republic", or plural "-s"?',
    learnerExplanation:
      'There is a neat hidden rule:\n• NO "the" for ordinary single-name countries: Japan, America, Canada, Australia, Brazil, Kenya, India.\n• USE "the" when the name includes a common political noun (the United States, the United Kingdom, the Republic of Korea) OR is plural (the Philippines, the Netherlands)!',
    elementaryExplanation:
      'Normal country names = NO "the" (Japan, Canada, India). Group or "Kingdom / States" names = ADD "the" (the United States, the U.K., the Philippines)!',
    jaSummary:
      '国名に States / Kingdom / Republic などの普通名詞や複数形（Philippines など）が含まれるときだけ「the」がつきます。Japan や America のような単独の固有名詞にはつきません！',
    linguisticExplanation:
      'Definite article selection before country names is structurally motivated: names headed by common political nouns ("Kingdom", "States", "Republic", "Emirates") or pluralia tantum ("the Netherlands", "the Philippines") require "the".',
    naturalAlternatives: [
      { phrase: 'She is from the United Kingdom.', note: 'Contains common noun "Kingdom" → needs "the".' },
      { phrase: 'He is from New Zealand.', note: 'Single proper name → no "the".' },
      { phrase: 'They visited the Philippines.', note: 'Plural island group → needs "the".' },
    ],
    whenOriginalIsCorrect: [
      '"I’m from Japan." (no "the") and "I’m from the United Kingdom." (with "the") are both standard!',
    ],
    exceptionsAndVariations: [
      'Notice the pair: "America" (no "the") vs. "the United States / the U.S." (needs "the"!). A few historical exceptions like "the Gambia" or "the Bahamas" also take "the".',
    ],
    thinkPrompt: 'Which country name needs "the" in front of it?',
    thinkOptions: [
      { id: 'a', label: 'the United States', isBest: true, verdictNote: 'Yes! It contains the plural common noun "States"!' },
      { id: 'b', label: 'the Australia', isBest: false, verdictNote: 'Australia is a single proper name — drop "the"!' },
    ],
    transferPrompt: 'You meet a performer from the U.K. Which sentence is standard?',
    transferOptions: [
      { id: 't1', label: 'He is from the U.K.', isBest: true, verdictNote: 'Spot on! U.K. = United Kingdom → needs "the".' },
      { id: 't2', label: 'He is from U.K.', isBest: false, verdictNote: 'Remember the hidden word "Kingdom" inside U.K. — add "the"!' },
    ],
    relatedDiscoveryIds: ['mystery-the-star-festival', 'mystery-in-the-sea-vs-in-forests'],
    relatedSkillIds: ['skill-articles-basic', 'skill-greetings-introductions'],
    relatedUnits: [
      { gid: 'g3', uid: 'u1', reason: 'Grade 3 Unit 1 introduces country names (Japan, America, Canada, Australia).' },
      { gid: 'g6', uid: 'u4', reason: 'Grade 6 Unit 4 "Let’s see the world." presents countries around the world.' },
      { gid: 'g7', uid: 'u6', reason: 'Grade 7 Unit 6 "A Rakugo Performer from the UK" explicitly uses "the U.K.".' },
    ],
    sources: ['Cambridge Dictionary (Geographical names with and without the)', 'Oxford Learner’s Dictionary (the: countries)'],
    sourceProvenance: {
      documentTitle: 'Gerunds, Appositives, Determiners',
      sectionHeading: "The Definite Article Dilemma: Why Some Countries Have 'the' in Their Names",
      origin: 'direct_from_document',
      note: 'Political/plural structure explanation for "the" in country names sourced from the Determiners document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Sort 6 country cards into two teams: "No THE" (Japan, Kenya, Brazil) vs. "Needs THE" (the U.S., the U.K., the Philippines). Let students discover the secret rule!',
  },

  /* ==================== MYSTERY 26: THE STAR FESTIVAL vs CHRISTMAS ==================== */
  {
    id: 'mystery-the-star-festival',
    number: 26,
    title: 'Why English Says "the Star Festival" — Never "the Christmas"!',
    jaTitle: '「the Star Festival」には the がついて「Christmas」につかない理由',
    emoji: '🎋',
    theme: 'Articles',
    explorerCategory: 'Hidden Grammar',
    gradeLevel: 'Junior High',
    challengeKind: 'exception_hunt',
    originalExpression: 'We celebrate the Star Festival. / We celebrate Christmas.',
    situation: 'A Japanese student asks: "Both Tanabata and Christmas are special once-a-year holidays — why does one take THE and the other doesn’t?"',
    mysteryQuestion: 'What decides whether a holiday or festival takes "the"?',
    contextDescription:
      'It has nothing to do with how special the holiday is — the LAST word (the Head Noun) decides! Common nouns like "Festival" take "the", while proper holiday names like "Christmas" or "Tanabata" take zero article!',
    usageVerdict: 'grammatically_incorrect',
    clueHint: 'Look at the last word! "Festival" is a regular common noun (a festival, the festival). Is "Christmas" a common noun?',
    learnerExplanation:
      'Look at the Head Noun at the end:\n• Common noun head ("Festival", "Holiday", "Olympics") → needs "the": "the Star Festival", "the Snow Festival", "the Doll Festival".\n• Proper holiday name ("Christmas", "Halloween", "Tanabata", "New Year’s Day") → NO "the"!\nThat’s why we say "Tanabata" (no "the") OR "the Star Festival" (with "the") for the EXACT same day!',
    elementaryExplanation:
      'If the name ends with the word "Festival" (the Star Festival, the Snow Festival), add "the"! If it’s a holiday’s own name (Christmas, Halloween, Tanabata), no "the"!',
    jaSummary:
      '行事の特別さではなく「最後の単語（主要部）」で決まります。Festival のような普通名詞で終わると「the Star Festival」、Christmas や Tanabata のような固有名詞そのものなら無冠詞になります。',
    linguisticExplanation:
      'Proper-name determiner selection follows the head noun: descriptive proper names headed by a common count noun ("the Star Festival", "the Kanto Region") require "the", whereas monomorphemic or personal-name holidays ("Christmas", "New Year’s Eve") take zero article.',
    naturalAlternatives: [
      { phrase: 'We enjoy the Star Festival in July.', note: 'Head noun "Festival" → requires "the".' },
      { phrase: 'We enjoy Tanabata in July.', note: 'Proper name → no "the".' },
      { phrase: 'We celebrate Christmas in December.', note: 'Proper holiday name → no "the".' },
    ],
    whenOriginalIsCorrect: [
      '"the Star Festival" and "Christmas" are both completely standard — just never mix their article rules!',
    ],
    exceptionsAndVariations: [
      'Notice the same head-noun rule for places: "Kanto" (no "the") vs. "the Kanto Area / Region" (common noun "Area/Region" → needs "the"!).',
    ],
    thinkPrompt: 'You are telling a foreign friend about Sapporo’s famous winter event. Which is standard?',
    thinkOptions: [
      { id: 'a', label: 'the Sapporo Snow Festival', isBest: true, verdictNote: 'Yes! Ends in common noun "Festival" → takes "the"!' },
      { id: 'b', label: 'the Christmas Day', isBest: false, verdictNote: 'Holiday names like "Christmas" and "Christmas Day" do NOT take "the".' },
    ],
    transferPrompt: 'Which pair is 100% natural?',
    transferOptions: [
      { id: 't1', label: 'Halloween and the Doll Festival', isBest: true, verdictNote: 'Spot on! Proper name (no "the") + common-noun head "Festival" (with "the")!' },
      { id: 't2', label: 'the Halloween and Doll Festival', isBest: false, verdictNote: 'Flip those articles! "Halloween" has no "the", while "the Doll Festival" needs "the".' },
    ],
    relatedDiscoveryIds: ['mystery-the-countries', 'mystery-right-hand-head'],
    relatedSkillIds: ['skill-articles-basic', 'skill-generic-vs-specific'],
    relatedUnits: [
      { gid: 'g5', uid: 'u2', reason: 'Grade 5 Unit 2 introduces Events of the year (festivals & holidays).' },
      { gid: 'g7', uid: 'u9', reason: 'Grade 7 Unit 9 covers Christmas Day, New Year’s Eve, and New Year’s Day.' },
    ],
    sources: ['Cambridge Dictionary (Holidays & festivals: zero article vs. the)', 'Quirk et al. (Proper names with common-noun heads)'],
    sourceProvenance: {
      documentTitle: 'Gerunds, Appositives, Determiners',
      sectionHeading: 'The Head Noun Decides: Why English Says “the Star Festival” but Never “the Christmas”',
      origin: 'direct_from_document',
      note: 'Head-noun governance of "the" before festival/holiday names sourced directly from the Determiners document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Compare "Tanabata" and "the Star Festival" — same day, different article! Ask students to spot the magic word at the end.',
  },

  /* ==================== MYSTERY 27: IN THE CLUB vs ON THE TEAM ==================== */
  {
    id: 'mystery-in-club-on-team',
    number: 27,
    title: 'In the English Club vs. On the Basketball Team!',
    jaTitle: '「in the club」なのに「on the team」と言う理由',
    emoji: '🏀',
    theme: 'Collocations & Verbs',
    explorerCategory: 'Everyday English',
    gradeLevel: 'Both',
    challengeKind: 'compare_natural',
    originalExpression: 'I’m in the English club. / I’m on the basketball team.',
    situation: 'In Grade 6 Unit 8 ("My Future, My Dream") and Grade 7, students talk about junior high clubs and sports teams — why does the preposition change?',
    mysteryQuestion: 'Why are you IN a club, but ON a team (in American English)?',
    contextDescription:
      'English uses hidden mental pictures for prepositions: a club feels like a room or circle you step INSIDE ("in"), while a team feels like an official roster/list your name is written ON ("on")!',
    usageVerdict: 'regional_variation',
    clueHint: 'Picture stepping INSIDE a cozy clubroom ("in the club") vs. having your name written ON a team roster ("on the team")!',
    learnerExplanation:
      'In American English (the main variety in Japanese school textbooks):\n• "I’m IN the English club / brass band club." (a community/group you belong inside).\n• "I’m ON the basketball team / soccer team." (like being on a roster or lineup).\nBonus regional twist: in British English, "in the team" is ALSO completely natural!',
    elementaryExplanation:
      'Club = step INSIDE → "IN the English club!" Team = name ON the player list → "ON the soccer team!"',
    jaSummary:
      'アメリカ英語では、クラブは「中に入る仲間」のイメージで in the club、チームは「メンバー表（名簿）に載る」イメージで on the team と言います（イギリス英語では in the team も自然です）。',
    linguisticExplanation:
      'Cognitive preposition metaphors: container schema ("in a club/group") vs. list/roster/surface-membership schema ("on a team/committee/panel"). Regional variation: AmE strongly prefers "on the team", whereas BrE uses both "in the team" and "on the team".',
    naturalAlternatives: [
      { phrase: 'I’m in the art club.', note: 'Standard in both US & UK English.' },
      { phrase: 'I’m on the volleyball team.', note: 'Standard American English (UK also accepts "in the team").' },
      { phrase: 'I want to join the tennis club.', note: 'Verb "join" needs no preposition at all!' },
    ],
    whenOriginalIsCorrect: [
      '"I’m in the English club." and "I’m on the basketball team." are both completely natural American English!',
    ],
    exceptionsAndVariations: [
      'British English commonly says "He’s in the school football team." — so "in the team" is a regional variation, not a grammar crime!',
    ],
    thinkPrompt: 'You are talking to an American ALT about playing for your school’s baseball team. Which preposition sounds most natural to them?',
    thinkOptions: [
      { id: 'a', label: 'I’m on the baseball team.', isBest: true, verdictNote: 'Yes! Standard American English uses "on" for teams.' },
      { id: 'b', label: 'I’m at the baseball team.', isBest: false, verdictNote: '"At" marks a physical location, not membership.' },
    ],
    transferPrompt: 'Now you want to talk about the science club. Which is most natural?',
    transferOptions: [
      { id: 't1', label: 'I’m in the science club.', isBest: true, verdictNote: 'Natural in both US and UK English!' },
      { id: 't2', label: 'I’m on the science club.', isBest: false, verdictNote: 'Clubs use "in", not "on".' },
    ],
    relatedDiscoveryIds: ['mystery-sports-verbs', 'mystery-sit-in-vs-on'],
    relatedSkillIds: ['skill-collocations', 'skill-preferences-wishes'],
    relatedUnits: [
      { gid: 'g6', uid: 'u8', reason: 'Grade 6 Unit 8 "My Future, My Dream" introduces all junior high clubs & teams.' },
      { gid: 'g7', uid: 'u1', reason: 'Grade 7 Unit 1 "Hello, Everyone!" discusses school clubs.' },
      { gid: 'g7', uid: 'u2', reason: 'Grade 7 Unit 2 includes "team" vocabulary.' },
    ],
    sources: ['Cambridge Dictionary (on a team / in a club)', 'Merriam-Webster (on the team vs. BrE in the team)'],
    sourceProvenance: {
      documentTitle: 'Particles, Prepositions',
      sectionHeading: "'in the ___ club' and 'on the ___ team'",
      origin: 'direct_from_document',
      note: 'Roster/list vs. container metaphor drawn directly from the Particles & Prepositions document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Ask students to stand up and say their dream JHS club or team using the matching preposition: "I’m IN the ___ club" or "I’m ON the ___ team!"',
  },

  /* ==================== MYSTERY 28: SIT IN vs SIT ON ==================== */
  {
    id: 'mystery-sit-in-vs-on',
    number: 28,
    title: 'Sit IN a Chair vs. Sit ON a Chair!',
    jaTitle: '椅子に座るとき「in」と「on」が変わるふしぎ',
    emoji: '🪑',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Strange English',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'Sit in an armchair. / Sit on a bench.',
    situation: 'Both mean sitting down — so why do you sit IN an armchair, but ON a stool or bench?',
    mysteryQuestion: 'How does the SHAPE of the seat change the preposition from "on" to "in"?',
    contextDescription:
      'English prepositions care about 3D geometry! Flat open surfaces take "on", while seats that wrap around or enclose you (arms, deep cushions) take "in"!',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Does the seat HUG you from the sides (IN), or is it a flat surface you perch on top of (ON)?',
    learnerExplanation:
      '• "Sit ON" = flat, open seats with no arms: sit on a bench, sit on a stool, sit on a wooden classroom chair, sit on the floor.\n• "Sit IN" = seats that enclose or hug you with armrests/deep cushions: sit in an armchair, sit in a car seat, sit in a cozy sofa chair.\n(For a normal dining chair, native speakers often accept BOTH — "sit on a chair" and "sit in a chair"!)',
    elementaryExplanation:
      'Flat seat (bench, stool, floor) → sit ON! Huggy seat with arms (armchair, car seat) → sit IN!',
    jaSummary:
      'ベンチやスツールのような平らな面は「on」、肘掛けや深いクッションで体を囲む席（armchair や車の座席）は「in」を使います。ふつうの椅子は両方使われることもあります！',
    linguisticExplanation:
      'Spatial preposition selection reflects geometric enclosure vs. 2D support surface: [+enclosure] seats license "in", while [-enclosure] support surfaces license "on".',
    naturalAlternatives: [
      { phrase: 'Sit on the bench.', note: 'Flat open surface → "on".' },
      { phrase: 'Sit in the armchair.', note: 'Enclosed seat with armrests → "in".' },
      { phrase: 'Have a seat!', note: 'Friendly everyday way to invite someone to sit down.' },
    ],
    whenOriginalIsCorrect: [
      'Both "sit in a chair" and "sit on a chair" are natural depending on the chair’s shape (armchair vs. backless stool/bench).',
    ],
    exceptionsAndVariations: [
      'For a sofa/couch, both "sit on the sofa" (most common) and "sit in the corner of the sofa" are natural.',
    ],
    thinkPrompt: 'You are sitting on a flat wooden park bench with no armrests. Which preposition fits best?',
    thinkOptions: [
      { id: 'a', label: 'I’m sitting on a bench.', isBest: true, verdictNote: 'Yes! A flat open surface uses "on".' },
      { id: 'b', label: 'I’m sitting in a bench.', isBest: false, verdictNote: 'A bench doesn’t enclose you — use "on"!' },
    ],
    transferPrompt: 'Grandpa is relaxing inside a deep, soft armchair with armrests. Which fits best?',
    transferOptions: [
      { id: 't1', label: 'Grandpa is sitting in his armchair.', isBest: true, verdictNote: 'Spot on! Enclosed seat with arms → "in".' },
      { id: 't2', label: 'Grandpa is sitting on his armchair.', isBest: false, verdictNote: 'With an armchair, "in" sounds much more natural ("on" sounds like perching on the armrest!).' },
    ],
    relatedDiscoveryIds: ['mystery-in-club-on-team', 'mystery-school'],
    relatedSkillIds: ['skill-directions-places', 'skill-collocations'],
    relatedUnits: [
      { gid: 'g3', uid: 'u8', reason: 'Grade 3 Unit 8 introduces classroom objects and chairs.' },
      { gid: 'g4', uid: 'u8', reason: 'Grade 4 Unit 8 introduces places and spatial orientation.' },
      { gid: 'g7', uid: 'u6', reason: 'Grade 7 Unit 6 features sitting on a rakugo cushion ("cushion").' },
    ],
    sources: ['Cambridge Dictionary (sit in / sit on)', 'Oxford Learner’s Dictionary (sit)'],
    sourceProvenance: {
      documentTitle: 'Particles, Prepositions',
      sectionHeading: '“Sit in” vs. “Sit on”',
      origin: 'direct_from_document',
      note: 'Enclosure vs. open surface seating distinction sourced directly from the Particles & Prepositions document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Point to a student’s flat desk chair vs. draw a big cozy armchair. Ask: "Which one hugs you (IN), and which one is flat (ON)?"',
  },

  /* ==================== MYSTERY 29: THE ("THUH") vs THE ("THEE") ==================== */
  {
    id: 'mystery-the-thuh-vs-thee',
    number: 29,
    title: 'Why "The" Secretly Has Two Pronunciations!',
    jaTitle: '「the」が「ザ」と「ジ」に変わる本当のルール',
    emoji: '🗣️',
    theme: 'Regional Variation',
    explorerCategory: 'Sound Secrets',
    gradeLevel: 'Both',
    challengeKind: 'spot_difference',
    originalExpression: 'the book (/ðə/) · the apple (/ði/) · the hour (/ði/) · the university (/ðə/)',
    situation: 'Students learn "say thee before a, e, i, o, u" — then get surprised by "thuh university" and "thee hour"!',
    mysteryQuestion: 'Why does "the" sound like "thee" before "hour" (letter H) and "thuh" before "university" (letter U)?',
    contextDescription:
      'Just like "a / an", the pronunciation of "the" depends on the FIRST SPOKEN SOUND of the next word — NOT the written letter!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Close your eyes and LISTEN! "Hour" starts with a vowel sound (/aʊ/), while "university" starts with a "Y" consonant sound (/j/)!',
    learnerExplanation:
      '• Before a CONSONANT SOUND → "thuh" (/ðə/): the book, the dog, the university (starts with /j/ "yoo"!).\n• Before a VOWEL SOUND → "thee" (/ði/): the apple, the umbrella, the hour (silent H — starts with /aʊ/!).\nBonus secret: speakers also say strong "THEE" before ANY word for dramatic emphasis ("That’s THEE best game ever!").',
    elementaryExplanation:
      'Listen with your EARS, not your eyes! Vowel sound next (apple, umbrella, hour) → "thee"! Consonant sound next (book, dog, university) → "thuh"!',
    jaSummary:
      'a / an と同じく、the の発音も「文字」ではなく「次の音」で決まります！hour は H が発音されず母音始まりなので「ジ」、university は /j/（子音）始まりなので「ザ」になります。',
    linguisticExplanation:
      'Phonologically conditioned allomorphy of the definite article: /ðə/ precedes consonant-initial onsets (including palatal glide /j/ in "university"), while /ði/ precedes vowel-initial onsets (including silent-h words like "hour") and serves as the emphatic/citation form.',
    naturalAlternatives: [
      { phrase: 'the apple / the umbrella', note: 'Pronounced /ði/ ("thee") before vowel sounds.' },
      { phrase: 'the book / the university', note: 'Pronounced /ðə/ ("thuh") before consonant sounds.' },
    ],
    whenOriginalIsCorrect: [
      'In fast casual speech, some speakers also use /ðə/ + a tiny glottal stop before vowels, so both are heard in real life — yet the sound-based rule is the clearest guide!',
    ],
    exceptionsAndVariations: [
      'Emphatic "thee": "Is that THEE Shohei Ohtani?!" — stressed /ðiː/ is used even before consonant sounds to mean "the famous / the ultimate one!"',
    ],
    thinkPrompt: 'Which phrase normally uses the "thee" (/ði/) sound?',
    thinkOptions: [
      { id: 'a', label: 'the hour (silent H → vowel sound!)', isBest: true, verdictNote: 'Spot on! Your ears hear a vowel sound, so "the" becomes "thee"!' },
      { id: 'b', label: 'the university (starts with /j/ "yoo")', isBest: false, verdictNote: 'Even though "u" is a vowel letter, it starts with the consonant sound /j/ → "thuh university"!' },
    ],
    transferPrompt: 'Just like "the", should we say "a" or "an" before "umbrella" vs. "uniform"?',
    transferOptions: [
      { id: 't1', label: 'an umbrella / a uniform', isBest: true, verdictNote: 'Brilliant! Same sound rule: /ʌ/ is a vowel sound ("an"), /j/ is a consonant sound ("a")!' },
      { id: 't2', label: 'an umbrella / an uniform', isBest: false, verdictNote: '"Uniform" starts with the /j/ consonant sound ("yoo-niform"), so it takes "a"!' },
    ],
    relatedDiscoveryIds: ['mystery-ed-sounds-like-t', 'mystery-sand-bath-elision'],
    relatedSkillIds: ['skill-alphabet-phonics', 'skill-articles-basic'],
    relatedUnits: [
      { gid: 'g3', uid: 'u8', reason: 'Grade 3 Unit 8 contrasts "It’s a pen." and "It’s an umbrella."' },
      { gid: 'g7', uid: 'u0', reason: 'Grade 7 Unit 0 focuses on phonics and sound-letter awareness.' },
    ],
    sources: ['Cambridge Dictionary (The: pronunciation /ðə/ vs. /ði/)', 'Oxford Learner’s Dictionary (the)'],
    sourceProvenance: {
      documentTitle: 'Phonological Awareness, Phonics-1',
      sectionHeading: '/ðə/ ("Thuh") And /ði/ ("Thee")',
      origin: 'direct_from_document',
      note: 'Sound-governed (not letter-governed) allomorphy of "the" sourced directly from the Phonological Awareness document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Say "the umbrella" and "the university" side by side. Have students listen with eyes closed to hear the hidden /j/ sound!',
  },

  /* ==================== MYSTERY 30: WHY -ED SOUNDS LIKE T ==================== */
  {
    id: 'mystery-ed-sounds-like-t',
    number: 30,
    title: 'Why "-ed" in "Walked" Sounds Like a "T"!',
    jaTitle: '過去形の「-ed」が /t/ /d/ /ɪd/ に変わる喉（のど）のひみつ',
    emoji: '🎤',
    theme: 'Plurals & Exceptions',
    explorerCategory: 'Sound Secrets',
    gradeLevel: 'Junior High',
    challengeKind: 'exception_hunt',
    originalExpression: 'walked (/t/) · played (/d/) · wanted (/ɪd/)',
    situation: 'Every regular past verb ends in "-ed" on paper — yet native speakers pronounce it THREE different ways! Is it random?',
    mysteryQuestion: 'Put two fingers gently on your throat: why does "walked" end in /t/ instead of /d/?',
    contextDescription:
      'Your vocal cords are the secret switch! After a quiet (voiceless) sound like /k/ or /p/, your throat stays off so "-ed" automatically becomes quiet /t/!',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Touch your throat and whisper the last sound of "walk" (/k/) vs. "play" (/eɪ/). Which one BUZZES?',
    learnerExplanation:
      'Touch your throat — it’s pure physics, NOT memorization!\n1. Throat OFF (voiceless: /p, k, f, s, ʃ, tʃ/) → "-ed" sounds like /t/: walked, watched, helped, laughed.\n2. Throat BUZZING (voiced: vowels & /b, g, l, m, n, r, v, z/) → "-ed" sounds like /d/: played, stayed, loved.\n3. Already ends in /t/ or /d/ → add a tiny beat /ɪd/: wanted, needed, visited!',
    elementaryExplanation:
      'Put your hand on your throat! No buzz at the end (walk, watch) → say /t/! Buzzing throat (play, stay) → say /d/! Ends in T or D (want, visit) → say /id/!',
    jaSummary:
      '喉に手を当ててみよう！語尾で喉が震えない無声音（walk, watch）の後は /t/、震える有声音（play, stay）の後は /d/、t/d で終わる語（want, visit）だけ /ɪd/ になります。',
    linguisticExplanation:
      'Progressive voicing assimilation of the English past-tense morpheme {-ed}: /t/ after voiceless obstruents, /d/ after voiced segments, and epenthetic /ɪd/ (or /əd/) to avoid geminate alveolar stops after /t, d/.',
    naturalAlternatives: [
      { phrase: 'I watched a movie and played soccer.', note: 'watched = /t/, played = /d/.' },
      { phrase: 'We visited Kyoto and stayed in a hotel.', note: 'visited = /ɪd/, stayed = /d/.' },
    ],
    whenOriginalIsCorrect: [
      'All three pronunciations (/t/, /d/, /ɪd/) are 100% automatic in natural English speech — never add an extra "-ed" syllable to "walked" or "played"!',
    ],
    exceptionsAndVariations: [
      'A tiny group of adjectives spelled with "-ed" keep an extra syllable (e.g. "a learned professor", "a beloved story"), while regular past-tense verbs strictly follow the throat-buzz rule.',
    ],
    thinkPrompt: 'Touch your throat and say "watch" (/tʃ/ = no buzz). How does "watched" end?',
    thinkOptions: [
      { id: 'a', label: 'It ends with a /t/ sound ("watcht")!', isBest: true, verdictNote: 'Spot on! Voiceless /tʃ/ keeps your throat off → /t/!' },
      { id: 'b', label: 'It adds a full extra syllable ("watch-ed")!', isBest: false, verdictNote: 'Only verbs ending in /t/ or /d/ (like "wanted" or "visited") add the extra /ɪd/ syllable!' },
    ],
    transferPrompt: 'Which verb DOES add the extra /ɪd/ syllable in past tense?',
    transferOptions: [
      { id: 't1', label: 'visited (ends in /t/)', isBest: true, verdictNote: 'Yes! You can’t say "visit-t" clearly, so English inserts a vowel: "visit-id"!' },
      { id: 't2', label: 'enjoyed (ends in a vowel sound)', isBest: false, verdictNote: '"Enjoy" ends in a buzzing vowel → just add /d/ ("enjoyd"), no extra syllable!' },
    ],
    relatedDiscoveryIds: ['mystery-the-thuh-vs-thee', 'mystery-sand-bath-elision'],
    relatedSkillIds: ['skill-past-future-perfect', 'skill-alphabet-phonics'],
    relatedUnits: [
      { gid: 'g6', uid: 'u3', reason: 'Grade 6 Unit 3 introduces enjoyed, played, watched.' },
      { gid: 'g7', uid: 'u9', reason: 'Grade 7 Unit 9 explicitly teaches regular -ed past verbs (stayed, relaxed).' },
    ],
    sources: ['Cambridge Dictionary (Past simple -ed pronunciation)', 'Oxford Learner’s Dictionary (-ed allomorphy)'],
    sourceProvenance: {
      documentTitle: 'Phonological Awareness, Phonics-1',
      sectionHeading: '"-ed" ending sounds like a "t"',
      origin: 'direct_from_document',
      note: 'Throat-touch voicing test and progressive voicing assimilation sourced directly from the Phonological Awareness document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Have the whole class put two fingers on their throats and test "walked", "played", and "wanted" together!',
  },

  /* ==================== MYSTERY 31: SAND BATH ELISION ==================== */
  {
    id: 'mystery-sand-bath-elision',
    number: 31,
    title: 'Why the "D" Disappears in "Sand Bath" & "Next Day"!',
    jaTitle: 'ネイティブの会話で「d」や「t」が消える理由（脱落）',
    emoji: '🏖️',
    theme: 'Regional Variation',
    explorerCategory: 'Sound Secrets',
    gradeLevel: 'Junior High',
    challengeKind: 'predict_meaning',
    originalExpression: 'sand bath → "san-bath" · next day → "nex-day" · old man → "ol-man"',
    situation: 'Students listen to real English and think: "Wait — they skipped the letter D! Did they make a mistake?"',
    mysteryQuestion: 'Why do native speakers naturally drop /t/ and /d/ in the middle of consonant clusters?',
    contextDescription:
      'It’s not laziness — it’s a normal sound process called ELISION! When /t/ or /d/ gets squished between two other consonants, the tongue drops it so speech flows smoothly.',
    usageVerdict: 'formal_vs_informal',
    clueHint: 'Try saying "next day" or "sand bath" super fast! Notice how your tongue gets tangled if you force every single consonant!',
    learnerExplanation:
      'When /t/ or /d/ sits squeezed between two consonants (like the "d" in "san[d] bath" or the "t" in "nex[t] day"), native speakers naturally skip it in smooth connected speech! Knowing this secret makes real listening tests, movies, and conversations WAY easier to catch.',
    elementaryExplanation:
      'When a "t" or "d" gets squished in a consonant sandwich ("nex[t] day", "san[d] bath"), speakers often let it hide so the words slide smoothly together!',
    jaSummary:
      '子音にはさまれた /t/ や /d/（next day, sand bath など）は、自然な会話のスピードでは発音されず脱落（エリジョン）します。間違いではなく英語の自然な音声変化です！',
    linguisticExplanation:
      'Alveolar stop elision in connected speech: word-final /t, d/ in consonant clusters (C + /t,d/ + C) frequently undergo deletion to simplify articulatory transitions across word boundaries.',
    naturalAlternatives: [
      { phrase: 'next day / last week / old man', note: 'In fast speech, the middle /t/ or /d/ often disappears.' },
      { phrase: 'sand bath / handbag', note: 'Cluster simplification makes rapid speech smooth.' },
    ],
    whenOriginalIsCorrect: [
      'Careful slow speech keeps the /t/ or /d/; natural conversational speed drops it — BOTH are normal in their own register!',
    ],
    exceptionsAndVariations: [
      'When the next word starts with a VOWEL ("next apple", "old umbrella"), the /t/ or /d/ does NOT disappear — it links right onto the vowel ("nex-tapple")!',
    ],
    thinkPrompt: 'You hear a native speaker say "See you nex-day!" on a recording. What happened to the "t"?',
    thinkOptions: [
      { id: 'a', label: 'Normal connected-speech elision — /t/ got dropped between two consonants!', isBest: true, verdictNote: 'Spot on! Recognizing elision unlocks real-world listening.' },
      { id: 'b', label: 'The speaker forgot how to spell "next".', isBest: false, verdictNote: 'No mistake — this happens automatically in natural spoken English!' },
    ],
    transferPrompt: 'In which phrase is the "t" in "last" MOST likely to disappear in fast speech?',
    transferOptions: [
      { id: 't1', label: 'last week (before consonant /w/)', isBest: true, verdictNote: 'Yes! Squeezed between /s/ and /w/ → often sounds like "las-week"!' },
      { id: 't2', label: 'last autumn (before vowel /ɔː/)', isBest: false, verdictNote: 'Before a vowel, /t/ stays and links right into "autumn"!' },
    ],
    relatedDiscoveryIds: ['mystery-the-thuh-vs-thee', 'mystery-ed-sounds-like-t'],
    relatedSkillIds: ['skill-alphabet-phonics', 'skill-everyday-dialogues'],
    relatedUnits: [
      { gid: 'g7', uid: 'u0', reason: 'Grade 7 Unit 0 builds phonics & listening awareness.' },
      { gid: 'g7', uid: 'u9', reason: 'Grade 7 Unit 9 uses "last week / next day" in past vacation stories.' },
    ],
    sources: ['Roach (English Phonetics and Phonology: Elision)', 'Cambridge Dictionary (Connected speech)'],
    sourceProvenance: {
      documentTitle: 'Phonological Awareness, Phonics-1',
      sectionHeading: "Why the 'd' Disappears in 'Sand Bath'",
      origin: 'direct_from_document',
      note: 'Consonant-cluster alveolar elision example ("sand bath") sourced directly from the Phonological Awareness document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Have students say "next day" slowly (with a big T) and then 3 times fast — let them feel the T vanish on their own tongues!',
  },

  /* ==================== MYSTERY 32: EVERY DAY vs EVERYDAY ==================== */
  {
    id: 'mystery-every-day-vs-everyday',
    number: 32,
    title: 'Every Day vs. Everyday: One Tiny Space Changes Everything!',
    jaTitle: '「every day」と「everyday」— スペース1つで品詞が変わる！',
    emoji: '📆',
    theme: 'Context & Pragmatics',
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Junior High',
    challengeKind: 'spot_difference',
    originalExpression: 'I study English every day. / I wear everyday clothes.',
    situation: 'They sound identical aloud, yet writing "I study English everyday" is one of the most common spelling mix-ups in the world!',
    mysteryQuestion: 'How does one tiny space turn an adverb ("each day") into an adjective ("ordinary")?',
    contextDescription:
      '"Every day" (two words) answers HOW OFTEN (= each day). "Everyday" (one word) sits before a noun and means ORDINARY or DAILY!',
    usageVerdict: 'grammatically_incorrect',
    clueHint: 'Try the "EACH DAY" swap test! If "each day" fits, you NEED the space ("every day")!',
    learnerExplanation:
      'Use the 2-second swap test:\n• Can you replace it with "EACH DAY"? → TWO WORDS: "I walk to school every day." (= each day).\n• Can you replace it with "ORDINARY / DAILY" before a noun? → ONE WORD: "everyday English", "everyday clothes", "everyday life"!',
    elementaryExplanation:
      'TWO words ("every day") = Monday, Tuesday, Wednesday… EACH day! ONE word ("everyday") = ordinary daily things ("everyday clothes")!',
    jaSummary:
      'スペースありの every day は「毎日（each day に言い換え可）」という副詞、くっついた everyday は名詞の前に置く「日常の・普段の」という形容詞です！',
    linguisticExplanation:
      'Orthographic differentiation between the adverbial quantifier NP "every day" (each individual day) and the fused attributive adjective "everyday" (commonplace, routine, daily).',
    naturalAlternatives: [
      { phrase: 'I practise soccer every day.', note: 'Two words = each day (adverbial).' },
      { phrase: 'These are my everyday shoes.', note: 'One word = ordinary/daily (adjective before noun).' },
    ],
    whenOriginalIsCorrect: [
      'Both spellings are real, standard English — they simply do two different grammatical jobs!',
    ],
    exceptionsAndVariations: [
      'Fun combo sentence: "I use everyday English every day!" — both forms side by side in one natural sentence!',
    ],
    thinkPrompt: 'Which spelling fits: "I brush my teeth ___."?',
    thinkOptions: [
      { id: 'a', label: 'every day (two words = each day)', isBest: true, verdictNote: 'Spot on! "Each day" fits, so keep the space!' },
      { id: 'b', label: 'everyday (one word)', isBest: false, verdictNote: 'One-word "everyday" is an adjective that goes before a noun (like "everyday life").' },
    ],
    transferPrompt: 'Which sentence uses one-word "everyday" correctly?',
    transferOptions: [
      { id: 't1', label: 'We learn everyday English in class.', isBest: true, verdictNote: 'Perfect! Modifies the noun "English" (= daily/ordinary English).' },
      { id: 't2', label: 'We have English class everyday.', isBest: false, verdictNote: 'Here it means "each day", so split it into two words: "every day"!' },
    ],
    relatedDiscoveryIds: ['mystery-present-not-now', 'mystery-last-vs-past-week'],
    relatedSkillIds: ['skill-verbs-time', 'skill-present-tense-forms'],
    relatedUnits: [
      { gid: 'g6', uid: 'u2', reason: 'Grade 6 Unit 2 "My Daily Schedule" describes daily habits.' },
      { gid: 'g7', uid: 'u7', reason: 'Grade 7 Unit 7 models "I ___ every day." for present simple habits.' },
      { gid: 'g9', uid: 'u2', reason: 'Grade 9 Unit 2 discusses everyday clothing choices.' },
    ],
    sources: ['Cambridge Dictionary (every day vs. everyday)', 'Merriam-Webster (everyday vs. every day)'],
    sourceProvenance: {
      documentTitle: 'Conjunction, Adverbs',
      sectionHeading: 'Every day And Everyday',
      origin: 'direct_from_document',
      note: 'The "each day" substitution test and adverbial vs. adjectival split sourced directly from the Conjunction & Adverbs document.',
    },
    reviewStatus: 'verified',
    classroomPrompt: 'Challenge the class to read this tongue-twister and explain why both spellings are right: "I wear my everyday shoes every day!"',
  },
];
