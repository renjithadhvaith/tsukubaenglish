/* 🔬 Hidden English — Grammar Expansion (Mysteries #85–#108, 26 Nov 2026)
   24 junior-high grammar mysteries: tense & time, modals & certainty, verb patterns, comparison & adjectives,
   the passive, clauses & questions, quantity & time words. Each one is linked to the New Horizon unit that
   teaches it (g7–g9 unit goals) and to the matching section of Renjith's English Folder notes
   (English_Folder_Complete_Index). Status "needs_linguistic_review" until Renjith checks them in class;
   switch an entry to 'teacher_reviewed' when approved. */

import type { HiddenDiscovery } from './hiddenEnglishData';

export const GRAMMAR_DISCOVERIES: readonly HiddenDiscovery[] = [
  /* ==================== #85: "I LOST MY KEY" VS. "I’VE LOST MY KEY": IS IT STILL LOST? ==================== */
  {
    "id": "mystery-lost-key-present-perfect",
    "number": 85,
    "title": "\"I Lost My Key\" vs. \"I’ve Lost My Key\": Is It Still Lost?",
    "jaTitle": "「I lost my key」と「I’ve lost my key」：カギはまだないの？",
    "emoji": "🔑",
    "theme": "Tense & Time",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "I lost my key. / I’ve lost my key.",
    "situation": "Two friends both say they lost a key. One of them can open the door; the other is still locked out.",
    "mysteryQuestion": "Both sentences are correct. So which speaker is STILL standing outside the door?",
    "contextDescription": "Japanese uses one past form (なくした) for both. English splits it: the simple past points to a finished moment in the past, while the present perfect connects that past event to NOW.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Look for \"have\". \"Have\" is a present-tense word, so the sentence is really about the present.",
    "learnerExplanation": "\"I lost my key\" reports a finished event (maybe you found it again later). \"I’ve lost my key\" is news about NOW: the key is missing at this moment, so the speaker needs help right now. That is why the present perfect is often used for news and problems.",
    "elementaryExplanation": "\"I’ve lost my key!\" = \"Help! No key right now!\" 🚪 \"I lost my key yesterday.\" = just a story about yesterday.",
    "visualPattern": {
      "label": "Past event + bridge to NOW",
      "tiles": [
        {
          "text": "lost (then)",
          "role": "onset"
        },
        {
          "text": "have + lost",
          "role": "stress"
        },
        {
          "text": "still missing NOW",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「I lost my key.」は過去の出来事の報告（その後見つかったかも）。「I’ve lost my key.」は「今もカギがない」という現在の状況を伝えます。現在完了は「過去と今をつなぐ橋」です。",
    "linguisticExplanation": "The present perfect encodes current relevance: the reference time is the moment of speaking, with the event located before it (Reichenbach E–R,S). Its \"resultative\" reading implies the result state still holds. The simple past places reference time in the past and is silent about the present.",
    "naturalAlternatives": [
      {
        "phrase": "I’ve lost my key. Can you help me find it?",
        "note": "Problem now: present perfect."
      },
      {
        "phrase": "I lost my key last week, but I found it.",
        "note": "Finished story with a past time word: simple past."
      },
      {
        "phrase": "Have you seen my key?",
        "note": "Asking about any time up to now."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"I lost my key\" is perfect when you add a finished time: \"I lost my key yesterday.\"",
      "In American English, \"I lost my key!\" is also common for news right now; British English prefers \"I’ve lost\"."
    ],
    "exceptionsAndVariations": [
      "Never mix the present perfect with a finished time word: ✗ \"I’ve lost my key yesterday.\"",
      "American English often uses the simple past with \"just / already / yet\": \"I just ate.\""
    ],
    "thinkPrompt": "Ken says, \"I’ve lost my key.\" What do you guess about Ken right now?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "He still doesn’t have his key.",
        "isBest": true,
        "verdictNote": "Yes! The present perfect tells us the result is true now."
      },
      {
        "id": "b",
        "label": "He found it again an hour ago.",
        "isBest": false,
        "verdictNote": "Then he would say \"I lost my key, but I found it.\""
      }
    ],
    "transferPrompt": "You broke your arm last year and it is fine now. Which sentence fits?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I broke my arm last year.",
        "isBest": true,
        "verdictNote": "Right: finished time, result is over."
      },
      {
        "id": "t2",
        "label": "I’ve broken my arm last year.",
        "isBest": false,
        "verdictNote": "\"Last year\" is finished time, so the present perfect does not fit."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-present-not-now",
      "mystery-been-vs-gone"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2 teaches the present perfect for results and recent actions (already / yet / just)."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (present perfect)",
      "Biber et al.: Longman Grammar of Spoken and Written English"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Present Perfect Tense",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Act it out: one student pats empty pockets (\"I’ve lost my key!\"), another tells a story (\"I lost my key yesterday, but…\"). The class guesses who needs help now."
  },
  /* ==================== #86: "BEEN TO" VS. "GONE TO": IS MOM HOME OR STILL IN TOKYO? ==================== */
  {
    "id": "mystery-been-vs-gone",
    "number": 86,
    "title": "\"Been To\" vs. \"Gone To\": Is Mom Home or Still in Tokyo?",
    "jaTitle": "「been to」と「gone to」：ママは家にいる？まだ東京？",
    "emoji": "🧳",
    "theme": "Tense & Time",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "My mother has been to Tokyo. / My mother has gone to Tokyo.",
    "situation": "A friend calls your house and asks to speak to your mother.",
    "mysteryQuestion": "Which sentence means your mother can come to the phone, and which means she cannot?",
    "contextDescription": "Both look like \"went to Tokyo\", but \"been\" means you went AND came back (a visit or an experience). \"Gone\" means you went and you are still there or on the way.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "\"Gone\" = gone away. \"Been\" = been there and back.",
    "learnerExplanation": "\"Has been to Tokyo\" is an experience: she visited and returned, so she is home now. \"Has gone to Tokyo\" means she left and is not here. For your own travel experiences, always use \"been\": \"I’ve been to Kyoto three times.\"",
    "elementaryExplanation": "BEEN = went there and came back home 🏠. GONE = went there and is still away ✈️.",
    "visualPattern": {
      "label": "Two trips",
      "tiles": [
        {
          "text": "been to = there → back",
          "role": "rime"
        },
        {
          "text": "gone to = there → still away",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "「has been to」は「行ったことがある（もう戻っている）」、「has gone to」は「行ってしまった（今ここにいない）」。自分の経験は「I’ve been to ~」を使います。",
    "linguisticExplanation": "\"Be\" in the perfect works as a motion verb with a completed round trip (experiential perfect), while \"go\" keeps its resultative reading: the result state (being away) holds at speech time. Hence \"I have gone to Kyoto\" is pragmatically odd for the speaker who is here.",
    "naturalAlternatives": [
      {
        "phrase": "Have you ever been to Okinawa?",
        "note": "Asking about experience."
      },
      {
        "phrase": "She’s gone to Tokyo. She’ll be back on Sunday.",
        "note": "She is away now."
      },
      {
        "phrase": "I’ve never been to Hokkaido.",
        "note": "No experience yet."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct sentences: choose by whether the person is back.",
      "\"Gone\" is natural for a third person who is away: \"Ken has gone home.\""
    ],
    "exceptionsAndVariations": [
      "\"I’ve gone to Kyoto\" is strange for experience, because you are clearly here talking.",
      "\"Where have you been?\" asks where someone was (they are back now)."
    ],
    "thinkPrompt": "Your teacher says, \"Mr. Sato has gone to Australia.\" Can you talk to Mr. Sato in the teachers’ room today?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "No, he is in Australia now.",
        "isBest": true,
        "verdictNote": "Right: \"gone\" means he is still away."
      },
      {
        "id": "b",
        "label": "Yes, he is back.",
        "isBest": false,
        "verdictNote": "That would be \"Mr. Sato has been to Australia.\""
      }
    ],
    "transferPrompt": "You want to tell your ALT about your trip to USJ last summer. Which is natural?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I’ve been to USJ.",
        "isBest": true,
        "verdictNote": "Yes, an experience: you went and came back."
      },
      {
        "id": "t2",
        "label": "I’ve gone to USJ.",
        "isBest": false,
        "verdictNote": "That sounds like you are still at USJ!"
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-lost-key-present-perfect"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u1",
        "reason": "NH3 Unit 1 teaches the experience perfect: \"Have you ever been to ~?\""
      }
    ],
    "sources": [
      "Swan: Practical English Usage (been and gone)",
      "Murphy: English Grammar in Use"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Some clues about present perfect tense",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Draw a house and a city on the board. Students move a magnet: \"been\" goes there and back, \"gone\" stays away. Then ask \"Have you ever been to ~?\" in pairs."
  },
  /* ==================== #87: "SINCE TWO WEEKS"? WHY ENGLISH NEEDS "FOR" FOR LENGTHS OF TIME ==================== */
  {
    "id": "mystery-since-vs-for",
    "number": 87,
    "title": "\"Since Two Weeks\"? Why English Needs \"For\" for Lengths of Time",
    "jaTitle": "「since two weeks」？時間の長さには「for」を使うわけ",
    "emoji": "⏳",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I have lived in Tsukuba since two years.",
    "situation": "A student tells the ALT how long their family has lived in Tsukuba.",
    "mysteryQuestion": "Japanese uses one word (〜から / 〜間). Why does English refuse \"since two years\"?",
    "contextDescription": "\"Since\" needs a starting POINT on the calendar (since 2024, since April, since I was six). \"For\" needs a LENGTH of time (for two years, for three days). \"Two years\" is a length, so it needs \"for\".",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Ask: can I point at it on a calendar? Then use since. Is it a length I can measure? Then use for.",
    "learnerExplanation": "\"Since\" marks the start point: \"I have lived here since 2024.\" \"For\" measures the length: \"I have lived here for two years.\" Both are used with the present perfect to talk about something that started in the past and is still true now.",
    "elementaryExplanation": "SINCE = a starting flag 🚩 (since Monday). FOR = a measuring tape 📏 (for 3 days).",
    "visualPattern": {
      "label": "Point or length?",
      "tiles": [
        {
          "text": "since + POINT (2024, April, Monday)",
          "role": "onset"
        },
        {
          "text": "for + LENGTH (2 years, 3 days)",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「since」は始まりの時点（since 2024, since April）、「for」は期間の長さ（for two years）。「since two years」は日本語の「２年前から」をそのまま訳した誤りです。",
    "linguisticExplanation": "\"Since\" is a preposition/conjunction introducing a left-boundary time point for a durative interval ending at reference time; \"for\" introduces a measure phrase of duration. Calques like \"since two weeks\" are a well-documented L1 transfer pattern for Japanese and many European learners.",
    "naturalAlternatives": [
      {
        "phrase": "I’ve lived in Tsukuba for two years.",
        "note": "Length of time."
      },
      {
        "phrase": "I’ve lived in Tsukuba since 2024.",
        "note": "Starting point."
      },
      {
        "phrase": "I’ve lived in Tsukuba since I was ten.",
        "note": "Starting point as a clause."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Since two years ago\" is heard in casual speech, but most teachers mark it as non-standard; \"for two years\" is the safe choice."
    ],
    "exceptionsAndVariations": [
      "\"For\" also works with other tenses: \"I stayed in Kyoto for three days.\"",
      "\"Since\" can also mean \"because\" in formal writing: \"Since it was raining, we stayed home.\""
    ],
    "thinkPrompt": "Which word goes before \"last Monday\"?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "since last Monday",
        "isBest": true,
        "verdictNote": "Yes: Monday is a starting point on the calendar."
      },
      {
        "id": "b",
        "label": "for last Monday",
        "isBest": false,
        "verdictNote": "\"For\" needs a length, like \"for five days\"."
      }
    ],
    "transferPrompt": "Your dog has been sick. It started three days ago. Which sentence is natural?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "My dog has been sick for three days.",
        "isBest": true,
        "verdictNote": "Correct: three days is a length."
      },
      {
        "id": "t2",
        "label": "My dog has been sick since three days.",
        "isBest": false,
        "verdictNote": "Use \"for\" with a length, or \"since Monday\" with a point."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-lost-key-present-perfect",
      "mystery-dates-cardinal-ordinal"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect",
      "skill-verbs-time"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2: \"How long have you ~?\" with for and since."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (since, for)",
      "Murphy: English Grammar in Use, Unit 12"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "For the Past Two Weeks/Since Last Two Weeks/Since Two Weeks Ago",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Flag or tape measure? Call out time phrases (April, three hours, 2020, a long time, my birthday). Students raise a red flag for \"since\" or stretch their arms for \"for\"."
  },
  /* ==================== #88: WHY "I’M KNOWING HIM" SOUNDS STRANGE, BUT "I’M LOVING IT" WORKS! ==================== */
  {
    "id": "mystery-stative-im-knowing",
    "number": 88,
    "title": "Why \"I’m Knowing Him\" Sounds Strange, but \"I’m Loving It\" Works!",
    "jaTitle": "「I’m knowing him」は変なのに「I’m loving it」はOKのなぞ",
    "emoji": "🗿",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "exception_hunt",
    "originalExpression": "I am knowing him. / I’m loving this pizza!",
    "situation": "After learning the present continuous (be + -ing), students add -ing to every verb.",
    "mysteryQuestion": "If \"be + -ing\" means \"right now\", why can’t we say \"I’m knowing him\" right now?",
    "contextDescription": "Some verbs describe STATES (know, like, want, have = own, believe). A state has no beginning-middle-end action to watch, so it rarely takes -ing. ACTION verbs (run, eat, play) happen in steps, so -ing fits.",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "Can you film it happening? You can film \"running\", but can you film \"knowing\"?",
    "learnerExplanation": "State verbs (know, like, love, want, need, have for owning) normally use the simple present: \"I know him.\" But English sometimes uses -ing with a state verb to show a temporary, lively feeling: \"I’m loving this pizza!\" means \"I’m enjoying it so much right now.\" That is a special, emotional use.",
    "elementaryExplanation": "ACTION verbs can be -ing 🏃 (I’m running). STATE verbs are like statues 🗿: \"I know\", \"I like\", \"I want\".",
    "visualPattern": {
      "label": "Actor or statue?",
      "tiles": [
        {
          "text": "ACTION: run, eat, play → -ing OK",
          "role": "onset"
        },
        {
          "text": "STATE: know, like, want → simple",
          "role": "silent"
        }
      ]
    },
    "jaSummary": "know, like, want などの「状態動詞」は普通 -ing にしません（✗ I’m knowing）。ただし「I’m loving it!」のように、今の一時的な気持ちを強調するときは例外的に使われます。",
    "linguisticExplanation": "Vendler’s aspectual classes: states are homogeneous and lack internal phases, so they resist the progressive. Progressive coercion of states yields temporary or intensified readings (\"I’m loving it\", \"You’re being silly\"), a usage that has grown in informal English.",
    "naturalAlternatives": [
      {
        "phrase": "I know him.",
        "note": "State: simple present."
      },
      {
        "phrase": "I’m getting to know him.",
        "note": "The process of learning about him is an action."
      },
      {
        "phrase": "I’m really enjoying this pizza!",
        "note": "Safe way to say a temporary feeling."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"I’m loving it\" / \"I’m liking this class more and more\" are natural informal uses for a changing or intense feeling.",
      "\"I’m having lunch\" is fine: here \"have\" means \"eat\", an action."
    ],
    "exceptionsAndVariations": [
      "\"Have\" for owning is a state (\"I have a dog\"), but for eating or doing it is an action (\"I’m having a party\").",
      "\"Think\" is a state for opinions (\"I think so\") but an action for pondering (\"I’m thinking about it\")."
    ],
    "thinkPrompt": "Which sentence is natural in everyday English?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "I want a new bike.",
        "isBest": true,
        "verdictNote": "Yes: \"want\" is a state, so simple present."
      },
      {
        "id": "b",
        "label": "I’m wanting a new bike.",
        "isBest": false,
        "verdictNote": "Possible in rare informal speech, but sounds strange in class English."
      }
    ],
    "transferPrompt": "Your friend is busy at the table with a sandwich. Which is natural?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "She’s having lunch.",
        "isBest": true,
        "verdictNote": "Right: \"have\" = eat, an action you can watch."
      },
      {
        "id": "t2",
        "label": "She has lunch now.",
        "isBest": false,
        "verdictNote": "For an action happening now, use be + -ing."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-present-not-now",
      "mystery-know-vs-know-about"
    ],
    "relatedSkillIds": [
      "skill-present-tense-forms"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u7",
        "reason": "NH1 Unit 7 contrasts the simple present and the present continuous."
      }
    ],
    "sources": [
      "Vendler: Verbs and Times (1957)",
      "Swan: Practical English Usage (non-progressive verbs)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Stative Verbs And  Adjectival Verbs",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Statue vs Actor: say a verb. Action verbs: students act it out. State verbs: students freeze like statues. Then make \"I’m ___ing\" only with the actors."
  },
  /* ==================== #89: "I’M GOING TO" VS. "I WILL": A PLAN, OR A DECISION MADE RIGHT NOW? ==================== */
  {
    "id": "mystery-going-to-vs-will",
    "number": 89,
    "title": "\"I’m Going To\" vs. \"I Will\": A Plan, or a Decision Made Right Now?",
    "jaTitle": "「be going to」と「will」：前からの計画？今決めたこと？",
    "emoji": "📅",
    "theme": "Tense & Time",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "situation_choice",
    "originalExpression": "I’m going to visit Kyoto. / I’ll visit Kyoto.",
    "situation": "The phone rings. Your mom says, \"Can someone get that?\"",
    "mysteryQuestion": "Both talk about the future. Which one do you say when you decide in that very second?",
    "contextDescription": "\"Be going to\" is for plans you already made before speaking (tickets booked!). \"Will\" is for decisions made at the moment of speaking, offers and promises.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Was the idea already in your head before you spoke? Then \"going to\". Did it just pop up? Then \"will\".",
    "learnerExplanation": "When the phone rings, you decide right now: \"I’ll get it!\" If you planned your summer trip last month, say \"I’m going to visit Kyoto this summer.\" Saying \"I’m going to get it\" for the phone sounds like you had planned to answer it all day.",
    "elementaryExplanation": "GOING TO = already in my calendar 📅. WILL = \"OK, I’ll do it!\" decided just now 💡.",
    "visualPattern": {
      "label": "When did you decide?",
      "tiles": [
        {
          "text": "before now → be going to",
          "role": "onset"
        },
        {
          "text": "right now → will",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "「be going to」は前から決めていた予定、「will」はその場で決めたこと・申し出・約束に使います。電話が鳴って「出るよ！」は「I’ll get it!」。",
    "linguisticExplanation": "\"Be going to\" encodes present evidence or prior intention (a present state leading to a future event), while \"will\" is a modal of volition/prediction, typical for spontaneous decisions, offers and promises. In predictions both are often possible, with \"going to\" favoured when evidence is visible (\"Look at those clouds. It’s going to rain.\").",
    "naturalAlternatives": [
      {
        "phrase": "I’ll get it!",
        "note": "Decision made now."
      },
      {
        "phrase": "I’m going to visit Kyoto this summer.",
        "note": "A plan made before."
      },
      {
        "phrase": "Look at those clouds! It’s going to rain.",
        "note": "Prediction from what you can see."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"I’ll visit Kyoto\" is fine as a promise: \"Don’t worry, I’ll visit you in Kyoto!\"",
      "For general predictions both work: \"It will be cold tomorrow.\" / \"It’s going to be cold tomorrow.\""
    ],
    "exceptionsAndVariations": [
      "For fixed arrangements, English often uses the present continuous: \"I’m meeting Ken at 3.\"",
      "\"Gonna\" is the spoken form of \"going to\" in casual speech."
    ],
    "thinkPrompt": "Your friend says, \"I forgot my pencil case.\" You decide to help. What do you say?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "I’ll lend you a pen.",
        "isBest": true,
        "verdictNote": "Yes: an offer decided right now uses \"will\"."
      },
      {
        "id": "b",
        "label": "I’m going to lend you a pen.",
        "isBest": false,
        "verdictNote": "Sounds like you planned this before your friend spoke."
      }
    ],
    "transferPrompt": "You bought concert tickets last week. Your ALT asks about your weekend plans.",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I’m going to go to a concert.",
        "isBest": true,
        "verdictNote": "Right: a plan made before."
      },
      {
        "id": "t2",
        "label": "I’ll go to a concert.",
        "isBest": false,
        "verdictNote": "Possible, but sounds like you just decided now."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-requests",
      "mystery-present-not-now"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u1",
        "reason": "NH2 Unit 1 teaches \"be going to\" and \"will\"."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (future: going to and will)",
      "Leech: Meaning and the English Verb"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types, Infinitives",
      "sectionHeading": "“am going to” and “will”",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Plan or pop-up? Show a calendar card (\"summer trip\") or a sudden-event card (doorbell, dropped books). Students answer with \"I’m going to…\" or \"I’ll…\"."
  },
  /* ==================== #90: "MUST" VS. "HAVE TO": WHO MADE THE RULE? ==================== */
  {
    "id": "mystery-must-vs-have-to",
    "number": 90,
    "title": "\"Must\" vs. \"Have To\": Who Made the Rule?",
    "jaTitle": "「must」と「have to」：そのルールを決めたのはだれ？",
    "emoji": "📏",
    "theme": "Modals & Certainty",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "situation_choice",
    "originalExpression": "I must study. / I have to study.",
    "situation": "A student explains why they can’t play after school.",
    "mysteryQuestion": "Both mean 〜しなければならない. Is there any difference in feeling?",
    "contextDescription": "\"Must\" often shows the SPEAKER’s own feeling of duty (\"I must call Grandma, I miss her\"). \"Have to\" often reports an OUTSIDE rule (school, parents, law). In everyday speech, \"have to\" is far more common.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Is the rule from inside your heart, or from outside (school, mom, the law)?",
    "learnerExplanation": "\"I have to wear a uniform\" = it’s the school rule. \"I must remember Grandma’s birthday\" = I personally feel it’s important. In conversation, \"have to\" is the everyday choice; \"must\" sounds stronger and more formal, and is common on signs and rules: \"Visitors must sign in.\"",
    "elementaryExplanation": "HAVE TO = the rule comes from outside 🏫 (school, mom). MUST = \"I really need to!\" from my own heart ❤️.",
    "visualPattern": {
      "label": "Where does the rule come from?",
      "tiles": [
        {
          "text": "must = my own feeling / signs",
          "role": "stress"
        },
        {
          "text": "have to = outside rule",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "「must」は話し手自身の強い義務感や掲示・規則文で、「have to」は学校や親などの外側のルールでよく使います。日常会話では「have to」の方がずっと一般的です。",
    "linguisticExplanation": "Both are deontic modals of obligation. British usage shows a tendency for \"must\" to express speaker-internal obligation and \"have to\" external obligation; in American English \"have to\" dominates in speech for both. \"Must\" has no past form, so the past of both is \"had to\".",
    "naturalAlternatives": [
      {
        "phrase": "I have to finish my homework.",
        "note": "Everyday, outside duty."
      },
      {
        "phrase": "You must wear a helmet.",
        "note": "Strong rule, often written."
      },
      {
        "phrase": "I had to wait for an hour.",
        "note": "Past of both must and have to."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"I must study\" is fine for a personal promise: \"I must study harder this year!\"",
      "Signs and rules use \"must\" a lot: \"Students must not run in the hallway.\""
    ],
    "exceptionsAndVariations": [
      "In the negative they split completely: see \"don’t have to vs. must not\".",
      "\"Have got to\" (gotta) is a casual British/American alternative: \"I’ve got to go.\""
    ],
    "thinkPrompt": "Your school rule says you wear indoor shoes. Which sounds most natural when you tell your ALT?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "We have to wear indoor shoes at school.",
        "isBest": true,
        "verdictNote": "Yes: an outside rule in everyday speech."
      },
      {
        "id": "b",
        "label": "We must wear indoor shoes at school.",
        "isBest": false,
        "verdictNote": "Correct but sounds like a formal sign, not conversation."
      }
    ],
    "transferPrompt": "Yesterday the bus was late. How do you say you were forced to wait?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I had to wait for 30 minutes.",
        "isBest": true,
        "verdictNote": "Right: \"must\" has no past form, so use \"had to\"."
      },
      {
        "id": "t2",
        "label": "I musted wait for 30 minutes.",
        "isBest": false,
        "verdictNote": "\"Must\" never changes form."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-dont-have-to-vs-must-not",
      "mystery-requests"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u4",
        "reason": "NH2 Unit 4 (homestay rules) teaches have to and must."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (must and have to)",
      "Coates: The Semantics of the Modal Auxiliaries"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types, Infinitives",
      "sectionHeading": "Must /Have",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Homestay rule cards: students sort each rule into \"house rule (have to)\" or \"my own goal (must)\" and present: \"At my host family, I have to…\""
  },
  /* ==================== #91: "DON’T HAVE TO" VS. "MUST NOT": OPPOSITE MEANINGS! ==================== */
  {
    "id": "mystery-dont-have-to-vs-must-not",
    "number": 91,
    "title": "\"Don’t Have To\" vs. \"Must Not\": Opposite Meanings!",
    "jaTitle": "「don’t have to」と「must not」：意味が正反対！",
    "emoji": "🚫",
    "theme": "Modals & Certainty",
    "explorerCategory": "Exceptions & Surprises",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "You don’t have to wear a uniform. / You must not wear a uniform.",
    "situation": "A homestay mother explains the rules for Sunday.",
    "mysteryQuestion": "\"Must\" and \"have to\" are almost the same. So why are their negatives total opposites?",
    "contextDescription": "\"Don’t have to\" = it’s not necessary; you are free to choose (〜しなくてもよい). \"Must not\" = it’s forbidden (〜してはいけない). Mixing them up can cause real trouble!",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Is it \"free choice\" or \"stop! don’t do it\"?",
    "learnerExplanation": "\"You don’t have to wear a uniform on Sunday\" = you can if you want, but it’s not needed. \"You must not use your phone in the test\" = it is not allowed at all. The \"not\" attaches to different parts: \"not necessary\" vs. \"necessary NOT to do\".",
    "elementaryExplanation": "DON’T HAVE TO = \"No need! Your choice\" 😌. MUST NOT = \"Stop! Not allowed!\" 🚫.",
    "visualPattern": {
      "label": "Free choice or forbidden?",
      "tiles": [
        {
          "text": "don’t have to = しなくてもよい",
          "role": "rime"
        },
        {
          "text": "must not = してはいけない",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "「don’t have to」は「〜しなくてもよい（必要なし）」、「must not」は「〜してはいけない（禁止）」。肯定文では似ていても、否定文では意味が正反対になります。",
    "linguisticExplanation": "Scope of negation: in \"don’t have to\" negation scopes over the necessity (¬□p = not necessary), whereas in \"must not\" the necessity scopes over the negation (□¬p = necessary that not). The surface \"not\" hides this logical difference.",
    "naturalAlternatives": [
      {
        "phrase": "You don’t need to bring lunch.",
        "note": "Same as \"don’t have to\"."
      },
      {
        "phrase": "You can’t smoke here.",
        "note": "Everyday way to say \"must not\"."
      },
      {
        "phrase": "You mustn’t touch the stove!",
        "note": "Strong warning (British)."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct; choose by meaning: choice vs. ban."
    ],
    "exceptionsAndVariations": [
      "In conversation \"can’t\" or \"not allowed to\" is more common than \"must not\".",
      "\"Needn’t\" is a formal British form of \"don’t have to\"."
    ],
    "thinkPrompt": "The museum guide says, \"You must not take photos.\" What should you do?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "Put the camera away: photos are not allowed.",
        "isBest": true,
        "verdictNote": "Yes: \"must not\" means it is forbidden."
      },
      {
        "id": "b",
        "label": "Take photos only if you want.",
        "isBest": false,
        "verdictNote": "That would be \"You don’t have to take photos.\""
      }
    ],
    "transferPrompt": "Tomorrow is a holiday and there is no homework. What does your teacher say?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "You don’t have to do any homework.",
        "isBest": true,
        "verdictNote": "Right: no need, your free choice."
      },
      {
        "id": "t2",
        "label": "You must not do any homework.",
        "isBest": false,
        "verdictNote": "That would ban homework, which sounds funny!"
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-must-vs-have-to",
      "mystery-yes-no-logic"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u4",
        "reason": "NH2 Unit 4 homestay rules: have to, must, and their negatives."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (must not vs. don’t have to)",
      "Palmer: Mood and Modality"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types, Infinitives",
      "sectionHeading": "Must /Have",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Two signs on the board: 😌 \"Free choice\" and 🚫 \"Not allowed\". Read school or homestay rules; students run to the right sign."
  },
  /* ==================== #92: "IT MIGHT BE KEN", "IT MUST BE KEN": HOW SURE ARE YOU? ==================== */
  {
    "id": "mystery-might-must-be-certainty",
    "number": 92,
    "title": "\"It Might Be Ken\", \"It Must Be Ken\": How Sure Are You?",
    "jaTitle": "「might be」「must be」：どのくらい自信がある？",
    "emoji": "🔍",
    "theme": "Modals & Certainty",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "situation_choice",
    "originalExpression": "It might be Ken. / It must be Ken. / It can’t be Ken.",
    "situation": "Someone knocks on the door. Who is it?",
    "mysteryQuestion": "Here \"must\" doesn’t mean a rule at all! What does it mean when you guess?",
    "contextDescription": "Modal verbs have a second job: showing how sure you are. \"Must be\" = I’m almost sure (about 95%). \"Might / may / could be\" = maybe (about 50%). \"Can’t be\" = I’m sure it isn’t.",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Think of a certainty meter from 0% to 100%.",
    "learnerExplanation": "Ken always knocks three times. You hear three knocks: \"It must be Ken!\" Someone knocks once: \"It might be Ken.\" Ken is in Hawaii: \"It can’t be Ken!\" English speakers use these to sound careful and polite instead of too direct.",
    "elementaryExplanation": "MUST BE = \"I’m almost sure!\" 💯  MIGHT BE = \"Maybe…\" 🤷  CAN’T BE = \"No way!\" ❌",
    "visualPattern": {
      "label": "Certainty meter",
      "tiles": [
        {
          "text": "can’t be 0%",
          "role": "silent"
        },
        {
          "text": "might be 50%",
          "role": "vowel"
        },
        {
          "text": "must be 95%",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "推量の「must be」は「〜にちがいない（ほぼ確実）」、「might be」は「〜かもしれない」、「can’t be」は「〜のはずがない」。mustは「ルール」だけでなく「自信の度合い」も表します。",
    "linguisticExplanation": "Epistemic modality expresses the speaker’s confidence in a proposition, as opposed to deontic modality (obligation/permission). The same forms serve both (Kratzer’s modal base vs. ordering source). The epistemic negative of \"must\" is \"can’t\", not \"mustn’t\".",
    "naturalAlternatives": [
      {
        "phrase": "It must be cold outside. Everyone has a coat.",
        "note": "Strong guess from evidence."
      },
      {
        "phrase": "She might be late.",
        "note": "Maybe."
      },
      {
        "phrase": "That can’t be true!",
        "note": "Sure it’s not true."
      }
    ],
    "whenOriginalIsCorrect": [
      "All three are natural; choose by how sure you are."
    ],
    "exceptionsAndVariations": [
      "For a 0% guess, say \"can’t be\", not \"mustn’t be\".",
      "\"May\" and \"could\" are close to \"might\"; \"may\" sounds a little more formal."
    ],
    "thinkPrompt": "Your friend has been running for an hour. You guess about them. What’s natural?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "You must be tired!",
        "isBest": true,
        "verdictNote": "Yes: a strong, friendly guess from evidence."
      },
      {
        "id": "b",
        "label": "You have to be tired!",
        "isBest": false,
        "verdictNote": "\"Have to\" sounds like an order here."
      }
    ],
    "transferPrompt": "Your bag is right here, so the bag on the bus is not yours. What do you say?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "It can’t be mine.",
        "isBest": true,
        "verdictNote": "Correct: you are sure it’s not."
      },
      {
        "id": "t2",
        "label": "It mustn’t be mine.",
        "isBest": false,
        "verdictNote": "For guessing, the opposite of \"must be\" is \"can’t be\"."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-must-vs-have-to",
      "mystery-requests"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u4",
        "reason": "Builds on NH2 Unit 4 \"must\" with its second meaning: guessing."
      }
    ],
    "sources": [
      "Palmer: Mood and Modality",
      "Kratzer: Modals and Conditionals"
    ],
    "sourceProvenance": {
      "documentTitle": "Semantic Perspective, Sense 2",
      "sectionHeading": "Epistemic Modality and Epistemic Modal Sense",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Mystery bag: put an object in a bag. Students feel it and guess with \"It must be / might be / can’t be ___.\""
  },
  /* ==================== #93: "STOP SMOKING" VS. "STOP TO SMOKE": OPPOSITE MEANINGS! ==================== */
  {
    "id": "mystery-stop-smoking-vs-stop-to",
    "number": 93,
    "title": "\"Stop Smoking\" vs. \"Stop to Smoke\": Opposite Meanings!",
    "jaTitle": "「stop smoking」と「stop to smoke」：意味が正反対！",
    "emoji": "🛑",
    "theme": "Verb Patterns",
    "explorerCategory": "Exceptions & Surprises",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "He stopped smoking. / He stopped to smoke.",
    "situation": "Two doctors talk about the same patient, but each uses a different sentence.",
    "mysteryQuestion": "One tiny change (-ing or to) and the doctor is either happy or worried. Why?",
    "contextDescription": "\"Stop + -ing\" = stop doing that activity (quit). \"Stop + to + verb\" = stop what you were doing IN ORDER TO do something else. Here \"to\" means \"for the purpose of\".",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "After \"stop\", -ing is the thing you end. \"To\" is the reason you stopped.",
    "learnerExplanation": "\"He stopped smoking\" = he quit; good news! \"He stopped to smoke\" = he stopped walking (or working) so that he could smoke. The -ing is the activity that ends; \"to + verb\" is the new purpose.",
    "elementaryExplanation": "STOP + -ing = \"no more!\" 🚫  STOP + TO = \"pause so I can…\" ⏸️",
    "visualPattern": {
      "label": "What stops?",
      "tiles": [
        {
          "text": "stop smoking = no more smoking",
          "role": "rime"
        },
        {
          "text": "stop to smoke = pause → smoke",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "「stop + -ing」は「〜するのをやめる」、「stop + to 〜」は「〜するために立ち止まる」。to不定詞は「目的」を表します。",
    "linguisticExplanation": "With \"stop\", the gerund is the object complement (the activity terminated), while the to-infinitive is an adverbial of purpose, not an object. Similar meaning splits occur with remember, forget, try and regret.",
    "naturalAlternatives": [
      {
        "phrase": "I stopped eating snacks.",
        "note": "Quit an activity."
      },
      {
        "phrase": "We stopped to take a photo.",
        "note": "Paused in order to do something."
      },
      {
        "phrase": "Stop talking, please.",
        "note": "Classroom request: end the activity."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct sentences; the meaning decides which one you need."
    ],
    "exceptionsAndVariations": [
      "\"Start\" and \"begin\" take both forms with almost the same meaning: \"It started raining / to rain.\""
    ],
    "thinkPrompt": "\"On the way home, I stopped to buy a drink.\" What did you do?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "I paused my walk so I could buy a drink.",
        "isBest": true,
        "verdictNote": "Yes: \"to\" shows the purpose of stopping."
      },
      {
        "id": "b",
        "label": "I quit buying drinks.",
        "isBest": false,
        "verdictNote": "That would be \"I stopped buying drinks.\""
      }
    ],
    "transferPrompt": "Your teacher wants the class to be quiet. Which is natural?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "Please stop talking.",
        "isBest": true,
        "verdictNote": "Right: end the activity of talking."
      },
      {
        "id": "t2",
        "label": "Please stop to talk.",
        "isBest": false,
        "verdictNote": "That would mean \"stop working so you can talk\"!"
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-remember-to-vs-ing"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u4",
        "reason": "NH2 Unit 4 introduces gerunds as objects."
      },
      {
        "gid": "g8",
        "uid": "u3",
        "reason": "NH2 Unit 3: the to-infinitive for purpose."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (-ing form or infinitive)",
      "Quirk et al.: A Comprehensive Grammar of the English Language"
    ],
    "sourceProvenance": {
      "documentTitle": "Gerunds, Appositives, Determiners",
      "sectionHeading": "Gerunds",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Walk-and-stop game: students walk around; call \"Stop to ___!\" (stop to tie your shoe) or \"Stop ___ing!\" (stop walking). They act out the meaning."
  },
  /* ==================== #94: "REMEMBER TO CALL" VS. "REMEMBER CALLING": FUTURE JOB OR PAST MEMORY? ==================== */
  {
    "id": "mystery-remember-to-vs-ing",
    "number": 94,
    "title": "\"Remember to Call\" vs. \"Remember Calling\": Future Job or Past Memory?",
    "jaTitle": "「remember to call」と「remember calling」：これからの用事？過去の思い出？",
    "emoji": "🧠",
    "theme": "Verb Patterns",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "Remember to call Grandma. / I remember calling Grandma.",
    "situation": "Mom reminds you about a job, and you tell her you already did it.",
    "mysteryQuestion": "Why does \"to\" look forward but \"-ing\" look back?",
    "contextDescription": "\"To + verb\" often points to the future (something not done yet). \"-ing\" often points to something real that already happened. With remember and forget, this flips the meaning.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "TO = arrow pointing forward →. -ING = a photo of the past 📸.",
    "learnerExplanation": "\"Remember to call Grandma\" = don’t forget this job; do it later. \"I remember calling Grandma\" = I have a memory of doing it. Same with forget: \"I forgot to lock the door\" (it’s not locked!) vs. \"I’ll never forget meeting you\" (a memory).",
    "elementaryExplanation": "REMEMBER TO = a job for later 📝. REMEMBER -ING = a picture in your memory 📸.",
    "visualPattern": {
      "label": "Which direction in time?",
      "tiles": [
        {
          "text": "remember to → future job",
          "role": "onset"
        },
        {
          "text": "remember -ing ← past memory",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「remember to 〜」は「（これから）忘れずに〜する」、「remember 〜ing」は「（過去に）〜したことを覚えている」。forgetも同じように意味が変わります。",
    "linguisticExplanation": "The to-infinitive tends to encode unrealised, prospective events, while the gerund presents an actualised event (Bolinger’s \"hypothetical vs. actual\" contrast). Remember, forget and regret lexicalise this time orientation.",
    "naturalAlternatives": [
      {
        "phrase": "Don’t forget to bring your textbook.",
        "note": "Job for later."
      },
      {
        "phrase": "I remember visiting Nikko as a child.",
        "note": "Memory."
      },
      {
        "phrase": "I forgot to do my homework!",
        "note": "It isn’t done."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct; choose by time direction."
    ],
    "exceptionsAndVariations": [
      "\"Try to open\" = make an effort; \"try opening\" = test a way to see if it works.",
      "\"Regret to tell you\" (formal bad news) vs. \"regret telling you\" (sorry I told you)."
    ],
    "thinkPrompt": "\"I forgot to turn off the light.\" Is the light on or off now?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "It’s still on.",
        "isBest": true,
        "verdictNote": "Yes: the job (turning it off) never happened."
      },
      {
        "id": "b",
        "label": "It’s off.",
        "isBest": false,
        "verdictNote": "\"Forgot to\" means the action didn’t happen."
      }
    ],
    "transferPrompt": "You want to tell your ALT about a happy memory from Grade 3. Which is natural?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I remember playing in the snow.",
        "isBest": true,
        "verdictNote": "Right: -ing for a real past memory."
      },
      {
        "id": "t2",
        "label": "I remember to play in the snow.",
        "isBest": false,
        "verdictNote": "That sounds like a reminder for later."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-stop-smoking-vs-stop-to"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u4",
        "reason": "NH2 Unit 4 gerunds; Unit 3 to-infinitives."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (remember, forget)",
      "Bolinger: Entailment and the meaning of structures"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types, Infinitives",
      "sectionHeading": "To-Infinitives",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Arrow cards: a forward arrow (TO) and a camera (-ING). Read sentences with remember/forget; students hold up the right card, then write one reminder and one memory."
  },
  /* ==================== #95: WHY "TO STUDY ENGLISH IS FUN" SOUNDS HEAVY, BUT "IT’S FUN TO STUDY ENG ==================== */
  {
    "id": "mystery-it-is-fun-to",
    "number": 95,
    "title": "Why \"To Study English Is Fun\" Sounds Heavy, but \"It’s Fun to Study English\" Sounds Natural",
    "jaTitle": "「To study English is fun.」より「It’s fun to study English.」が自然なわけ",
    "emoji": "🎈",
    "theme": "Verb Patterns",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "To study English is fun.",
    "situation": "A student writes a speech about their favorite subject.",
    "mysteryQuestion": "The grammar is correct. So why do native speakers almost always start with \"It\"?",
    "contextDescription": "English listeners like short, light subjects and long information at the END. \"It\" is a placeholder subject that holds the seat, and the long \"to study English\" moves to the end.",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "Put the short thing first, the long thing last.",
    "learnerExplanation": "\"It’s fun to study English\" sounds natural because \"It\" (a dummy subject) is short, so the listener gets the main idea (\"fun!\") fast. \"To study English is fun\" is correct but sounds formal and heavy, like a poem or a proverb.",
    "elementaryExplanation": "\"It\" is a seat-saver 🪑: \"It’s fun to play soccer!\" The long part waits at the end.",
    "visualPattern": {
      "label": "Light first, heavy last",
      "tiles": [
        {
          "text": "It",
          "role": "onset"
        },
        {
          "text": "is fun",
          "role": "stress"
        },
        {
          "text": "to study English",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「To study English is fun.」は文法的には正しいですが、重く堅い印象です。英語は短い主語を好み、長い部分を文末に置くので「It’s fun to study English.」が自然です。",
    "linguisticExplanation": "Extraposition with expletive \"it\" satisfies the end-weight and end-focus principles: heavy constituents (infinitival clauses) are placed after the verb. Initial infinitival subjects are grammatical but stylistically marked.",
    "naturalAlternatives": [
      {
        "phrase": "It’s fun to study English.",
        "note": "Natural with dummy \"it\"."
      },
      {
        "phrase": "Studying English is fun.",
        "note": "Gerund subject also sounds natural."
      },
      {
        "phrase": "It’s important for us to save water.",
        "note": "\"for + person\" shows who."
      }
    ],
    "whenOriginalIsCorrect": [
      "Proverbs and formal writing: \"To err is human, to forgive divine.\"",
      "Contrast: \"To give is better than to receive.\""
    ],
    "exceptionsAndVariations": [
      "A gerund subject (\"Swimming is fun\") is fine and common.",
      "Add who with \"for\": \"It’s difficult for me to get up early.\""
    ],
    "thinkPrompt": "Which sentence would you hear most in a conversation?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "It’s easy to make onigiri.",
        "isBest": true,
        "verdictNote": "Yes: light \"It\" first, long part last."
      },
      {
        "id": "b",
        "label": "To make onigiri is easy.",
        "isBest": false,
        "verdictNote": "Correct, but sounds heavy in speech."
      }
    ],
    "transferPrompt": "You want to say that getting up at 5 is hard for you. Which is natural?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "It’s hard for me to get up at 5.",
        "isBest": true,
        "verdictNote": "Right: It + adjective + for me + to-verb."
      },
      {
        "id": "t2",
        "label": "For me to get up at 5 is hard.",
        "isBest": false,
        "verdictNote": "Grammatical but very heavy and rare in speech."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-dummy-it",
      "mystery-let-me-go"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u3",
        "reason": "NH2 Unit 3: \"It is ~ (for 人) to ~\"."
      },
      {
        "gid": "g9",
        "uid": "u3",
        "reason": "NH3 Unit 3: It is + adjective + for + person + to."
      }
    ],
    "sources": [
      "Quirk et al.: A Comprehensive Grammar (extraposition)",
      "Biber et al.: Longman Grammar (end weight)"
    ],
    "sourceProvenance": {
      "documentTitle": "Pronouns, Markers, Abbreviations",
      "sectionHeading": "'it' and 'there' as dummy subjects",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Sentence makeover: give \"To ___ is ___.\" cards; pairs rebuild them as \"It’s ___ to ___.\" and read both aloud to hear which is lighter."
  },
  /* ==================== #96: WHY "LET ME TO GO" IS WRONG: THE VERBS THAT DROP "TO" ==================== */
  {
    "id": "mystery-let-me-go",
    "number": 96,
    "title": "Why \"Let Me To Go\" Is Wrong: The Verbs That Drop \"To\"",
    "jaTitle": "「Let me to go」はなぜダメ？「to」をつけない動詞たち",
    "emoji": "🔓",
    "theme": "Verb Patterns",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "exception_hunt",
    "originalExpression": "Let me to go. / Please help me to carry this.",
    "situation": "After learning \"want you to go\", students add \"to\" after every verb + person.",
    "mysteryQuestion": "We say \"I want you TO go\". Why do \"let\" and \"make\" refuse \"to\"?",
    "contextDescription": "A small group of verbs (let, make, have = causative) take a BARE verb: \"Let me go\", \"Make him laugh\". \"Help\" can take both: \"help me carry\" or \"help me to carry\".",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Let, make, have: no \"to\". Help: both are fine. Want, ask, tell: always \"to\".",
    "learnerExplanation": "\"Let me go!\" \"My mom made me clean my room.\" \"Can you help me carry this?\" These verbs connect the person directly to the bare verb. \"Want, ask, tell\" need \"to\": \"I want you to come.\" \"Let me to go\" is a mistake; \"help me to carry\" is correct but a little more formal.",
    "elementaryExplanation": "LET / MAKE + person + verb: \"Let me try!\" (no \"to\"!) 🙋",
    "visualPattern": {
      "label": "To or no to?",
      "tiles": [
        {
          "text": "let / make + me + go",
          "role": "onset"
        },
        {
          "text": "want / tell + me + TO go",
          "role": "rime"
        },
        {
          "text": "help + me + (to) carry",
          "role": "vowel"
        }
      ]
    },
    "jaSummary": "使役動詞 let / make / have は「人 + 動詞の原形」で to をつけません（Let me go.）。help は to があってもなくてもOK。want / ask / tell は「人 + to + 動詞」です。",
    "linguisticExplanation": "Causative and perception verbs (let, make, have; see, hear, watch) select bare-infinitive complements, while most control verbs (want, ask, tell) select to-infinitives. \"Help\" allows both, with the bare form dominant in American English. In the passive, \"make\" takes \"to\": \"He was made to wait.\"",
    "naturalAlternatives": [
      {
        "phrase": "Let me help you.",
        "note": "Common offer."
      },
      {
        "phrase": "The movie made me cry.",
        "note": "Causative make."
      },
      {
        "phrase": "I want you to listen.",
        "note": "Want needs \"to\"."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Help me to carry this\" is correct (more formal / British).",
      "In the passive, \"to\" comes back: \"We were made to wait.\""
    ],
    "exceptionsAndVariations": [
      "Perception verbs also drop \"to\": \"I saw him run.\" \"I heard her sing.\"",
      "\"Allow\" means the same as \"let\" but needs \"to\": \"Allow me to explain.\""
    ],
    "thinkPrompt": "Which sentence is correct?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "Let me see your notebook.",
        "isBest": true,
        "verdictNote": "Yes: let + person + bare verb."
      },
      {
        "id": "b",
        "label": "Let me to see your notebook.",
        "isBest": false,
        "verdictNote": "\"Let\" never takes \"to\"."
      }
    ],
    "transferPrompt": "Your teacher asked you to clean the board. How do you tell your friend?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "The teacher told me to clean the board.",
        "isBest": true,
        "verdictNote": "Right: \"tell\" needs \"to\"."
      },
      {
        "id": "t2",
        "label": "The teacher told me clean the board.",
        "isBest": false,
        "verdictNote": "\"Tell\" is not like \"let\"; it needs \"to\"."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-it-is-fun-to",
      "mystery-requests"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u3",
        "reason": "NH3 Unit 3: want + object + to, help/let + object + verb."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (let, make, help)",
      "Quirk et al.: A Comprehensive Grammar (bare infinitive)"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types, Infinitives",
      "sectionHeading": "Mastering the Causative Verb 'Let'",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "\"To\" or no \"to\"? Hold up verb cards (let, want, make, tell, help). Students shout \"No to!\", \"To!\" or \"Both!\", then make a sentence."
  },
  /* ==================== #97: "GIVE HIM A BOOK" OR "GIVE A BOOK TO HIM"? WHAT’S NEW GOES LAST! ==================== */
  {
    "id": "mystery-give-him-a-book",
    "number": 97,
    "title": "\"Give Him a Book\" or \"Give a Book to Him\"? What’s New Goes Last!",
    "jaTitle": "「give him a book」と「give a book to him」：新しい情報は最後に！",
    "emoji": "🎁",
    "theme": "Verb Patterns",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "situation_choice",
    "originalExpression": "I gave Ken a book. / I gave a book to Ken.",
    "situation": "Two different questions: \"What did you give Ken?\" and \"Who did you give the book to?\"",
    "mysteryQuestion": "Both sentences are correct. So why does each question get a different answer order?",
    "contextDescription": "English puts the NEW, important information at the end of the sentence. If the listener wants to know WHAT, the thing goes last. If they want to know WHO, the person goes last.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "What did the question ask for? Put that answer at the very end.",
    "learnerExplanation": "\"What did you give Ken?\" → \"I gave Ken a book.\" (the new info \"a book\" comes last). \"Who did you give the book to?\" → \"I gave the book to Ken.\" (the new info \"Ken\" comes last). Also, with short pronouns we usually say \"Give it to me\", not \"Give me it\".",
    "elementaryExplanation": "The most important new word goes at the END of the sentence, like the surprise in a gift box 🎁.",
    "visualPattern": {
      "label": "New info goes last",
      "tiles": [
        {
          "text": "gave Ken + A BOOK",
          "role": "stress"
        },
        {
          "text": "gave the book + to KEN",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "「give 人 物」も「give 物 to 人」も正しいですが、英語は新しい情報を文末に置きます。「何をあげたの？」には物を最後に、「だれにあげたの？」には人を最後に言います。",
    "linguisticExplanation": "The dative alternation is governed by information structure (given-before-new, end-focus) and weight. Pronominal themes strongly prefer the prepositional pattern (\"give it to me\"). Structural priming studies show children acquire both frames through repeated exposure.",
    "naturalAlternatives": [
      {
        "phrase": "Can you give me some water?",
        "note": "Person first, the thing is the new info."
      },
      {
        "phrase": "Give it to me, please.",
        "note": "With \"it\", use \"to\"."
      },
      {
        "phrase": "I sent a letter to my grandma in Kerala.",
        "note": "Long person phrase goes last."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both patterns are correct; choose by what is new for the listener."
    ],
    "exceptionsAndVariations": [
      "Some verbs only take \"to\": ✗ \"Explain me the rule\" → \"Explain the rule to me.\"",
      "\"Buy / make / cook\" use \"for\": \"I made a cake for my mom.\""
    ],
    "thinkPrompt": "Your friend asks, \"What did you give your mom for Mother’s Day?\" Which answer sounds most natural?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "I gave her some flowers.",
        "isBest": true,
        "verdictNote": "Yes: the new info (flowers) comes last."
      },
      {
        "id": "b",
        "label": "I gave some flowers to her.",
        "isBest": false,
        "verdictNote": "Correct grammar, but it puts \"her\" (old info) in the spotlight."
      }
    ],
    "transferPrompt": "Which sentence is correct?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "Please explain the rule to me.",
        "isBest": true,
        "verdictNote": "Right: \"explain\" needs \"to\"."
      },
      {
        "id": "t2",
        "label": "Please explain me the rule.",
        "isBest": false,
        "verdictNote": "\"Explain\" can’t use the \"give me a book\" pattern."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-borrow-lend",
      "mystery-chunks-real-fluency"
    ],
    "relatedSkillIds": [
      "skill-collocations",
      "skill-everyday-dialogues"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u1",
        "reason": "NH2 Unit 1: Subject + Verb + Object + Object."
      },
      {
        "gid": "g5",
        "uid": "u2",
        "reason": "Grade 5 \"This is for you.\" birthday presents."
      }
    ],
    "sources": [
      "Bresnan et al.: Predicting the Dative Alternation",
      "Pickering & Ferreira: Structural priming (2008)"
    ],
    "sourceProvenance": {
      "documentTitle": "English_Folder_Complete_Index — Research Articles",
      "sectionHeading": "ART-007 Syntactic Priming and Dative Alternation in Young EFL Learners",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Secret present relay: pairs ask \"What did you give ___?\" and \"Who did you give ___ to?\" and answer with the new information at the end."
  },
  /* ==================== #98: "YOU LOOK HAPPILY"? WHY "LOOK" TAKES AN ADJECTIVE! ==================== */
  {
    "id": "mystery-look-happy-not-happily",
    "number": 98,
    "title": "\"You Look Happily\"? Why \"Look\" Takes an Adjective!",
    "jaTitle": "「You look happily.」？lookのあとは形容詞のなぞ",
    "emoji": "😊",
    "theme": "Verb Patterns",
    "explorerCategory": "Strange English",
    "gradeLevel": "Both",
    "challengeKind": "compare_natural",
    "originalExpression": "You look happily.",
    "situation": "A student wants to say their friend seems happy today.",
    "mysteryQuestion": "We learned that -ly words describe verbs. So why is \"look happily\" wrong here?",
    "contextDescription": "Some verbs work like \"=\" (an equals sign): be, look, feel, sound, smell, taste, become. They describe the PERSON or THING, not the action, so they take an adjective: \"You look happy\" (you = happy).",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Can you change \"look\" to \"is\"? \"You are happy\" works, so \"look\" is an equals sign.",
    "learnerExplanation": "\"You look happy\" = you seem happy. \"Happily\" describes HOW someone does an action: \"The children are playing happily.\" So \"This soup tastes good\" (not \"well\") and \"That sounds great!\" (not \"greatly\").",
    "elementaryExplanation": "LOOK, FEEL, SOUND, TASTE work like \"=\": \"You look happy!\" 😊 \"It tastes good!\" 😋",
    "visualPattern": {
      "label": "Equals-sign verbs",
      "tiles": [
        {
          "text": "You",
          "role": "onset"
        },
        {
          "text": "look (=)",
          "role": "vowel"
        },
        {
          "text": "happy",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "look, feel, sound, taste, smell などは「=」のような動詞（連結動詞）なので、後ろには形容詞を置きます（You look happy.）。-lyの副詞は動作の様子を表すときに使います。",
    "linguisticExplanation": "Copular (linking) verbs take subject-predicative complements, which are adjective phrases describing the subject; manner adverbs modify the event instead. Many verbs have both uses: \"She looked carefully at the map\" (action) vs. \"She looked careful\" (linking).",
    "naturalAlternatives": [
      {
        "phrase": "You look happy today!",
        "note": "Linking verb + adjective."
      },
      {
        "phrase": "This curry tastes great.",
        "note": "Not \"greatly\"."
      },
      {
        "phrase": "They are playing happily.",
        "note": "Action verb + -ly adverb."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Look\" as an action takes -ly: \"Look carefully at the picture.\""
    ],
    "exceptionsAndVariations": [
      "\"I feel good\" (happy/healthy) vs. \"I feel well\" (not sick) are both natural.",
      "\"Feel badly\" is heard in American English for \"feel sorry\", but \"feel bad\" is standard."
    ],
    "thinkPrompt": "Your friend made cookies. You taste one. What do you say?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "They taste delicious!",
        "isBest": true,
        "verdictNote": "Yes: taste (=) + adjective."
      },
      {
        "id": "b",
        "label": "They taste deliciously!",
        "isBest": false,
        "verdictNote": "\"Taste\" here describes the cookies, so use an adjective."
      }
    ],
    "transferPrompt": "Which sentence describes HOW someone sings?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "She sings beautifully.",
        "isBest": true,
        "verdictNote": "Right: \"sing\" is an action, so -ly."
      },
      {
        "id": "t2",
        "label": "She sings beautiful.",
        "isBest": false,
        "verdictNote": "An action verb needs the adverb."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-too-vs-very"
    ],
    "relatedSkillIds": [
      "skill-present-tense-forms"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u8",
        "reason": "NH1 Unit 8: linking verb + adjective (\"The children look ___\")."
      },
      {
        "gid": "g6",
        "uid": "u1",
        "reason": "Grade 6 \"This is me!\" describing people."
      }
    ],
    "sources": [
      "Quirk et al.: A Comprehensive Grammar (copular verbs)",
      "Swan: Practical English Usage (adjectives after verbs)"
    ],
    "sourceProvenance": {
      "documentTitle": "Conjunction, Adverbs",
      "sectionHeading": "Linking verbs and adverbs",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Equals test: replace the verb with \"is\". If it still makes sense (You look happy → You are happy), use an adjective. Try with feel, sound, smell, taste."
  },
  /* ==================== #99: WHY "A BIG OLD RED CAR" AND NEVER "A RED OLD BIG CAR"? ==================== */
  {
    "id": "mystery-adjective-order",
    "number": 99,
    "title": "Why \"A Big Old Red Car\" and Never \"A Red Old Big Car\"?",
    "jaTitle": "「a big old red car」はOK、「a red old big car」はなぜ変？",
    "emoji": "🚗",
    "theme": "Comparison & Adjectives",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Both",
    "challengeKind": "compare_natural",
    "originalExpression": "a red old big car",
    "situation": "A student describes their grandfather’s car with three adjectives.",
    "mysteryQuestion": "Nobody learns this rule at school, so how do native speakers all agree on the order?",
    "contextDescription": "English adjectives line up in a hidden order: opinion → size → age → shape → color → origin → material → purpose → NOUN. Words that are more \"built-in\" to the object stand closer to the noun.",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "Opinion first, color later, material right next to the noun.",
    "learnerExplanation": "\"A lovely big old red Japanese wooden toy car\" sounds natural (if long!). Color and material are part of what the thing IS, so they stay close to the noun. Opinion (\"lovely, nice, cute\") is just your feeling, so it goes first. In real speech, two or three adjectives are plenty.",
    "elementaryExplanation": "Feeling → size → age → color → noun: \"a cute small old red bag\" 👜",
    "visualPattern": {
      "label": "The adjective line",
      "tiles": [
        {
          "text": "opinion",
          "role": "onset"
        },
        {
          "text": "size",
          "role": "vowel"
        },
        {
          "text": "age",
          "role": "vowel"
        },
        {
          "text": "color",
          "role": "vowel"
        },
        {
          "text": "material",
          "role": "rime"
        },
        {
          "text": "NOUN",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "英語の形容詞には「意見→大きさ→新旧→形→色→出身→材料→目的→名詞」という順番があります。色や材料など、物そのものの性質ほど名詞の近くに置きます。",
    "linguisticExplanation": "Adjective ordering preferences reflect subjectivity: less subjective, more inherent properties occur closer to the noun (Scontras et al. 2017). The order is a strong preference rather than a strict rule, and contrastive stress can override it.",
    "naturalAlternatives": [
      {
        "phrase": "a big old red car",
        "note": "size → age → color."
      },
      {
        "phrase": "a beautiful little Japanese garden",
        "note": "opinion → size → origin."
      },
      {
        "phrase": "a cute black cat",
        "note": "opinion → color."
      }
    ],
    "whenOriginalIsCorrect": [
      "For contrast: \"Not the BIG red car, the RED big one!\" (spoken with strong stress)."
    ],
    "exceptionsAndVariations": [
      "Adjectives from the same group take \"and\" or a comma: \"a black and white dog\", \"a warm, friendly smile\".",
      "Very long lists sound strange; split them: \"It’s an old car. It’s red and huge.\""
    ],
    "thinkPrompt": "Which sounds natural to a native speaker?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "a small white dog",
        "isBest": true,
        "verdictNote": "Yes: size comes before color."
      },
      {
        "id": "b",
        "label": "a white small dog",
        "isBest": false,
        "verdictNote": "Understandable, but the order sounds wrong."
      }
    ],
    "transferPrompt": "Describe your favorite bag: it’s new, it’s blue, and you think it’s nice.",
    "transferOptions": [
      {
        "id": "t1",
        "label": "a nice new blue bag",
        "isBest": true,
        "verdictNote": "Right: opinion → age → color."
      },
      {
        "id": "t2",
        "label": "a blue new nice bag",
        "isBest": false,
        "verdictNote": "Opinion should come first."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-right-hand-head",
      "mystery-more-fun-not-funner"
    ],
    "relatedSkillIds": [
      "skill-nouns-recognition",
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u6",
        "reason": "NH2 Unit 6 describing and comparing things in presentations."
      },
      {
        "gid": "g3",
        "uid": "u4",
        "reason": "Grade 3 \"I like blue.\" colors before nouns."
      }
    ],
    "sources": [
      "Scontras, Degen & Goodman: Subjectivity predicts adjective ordering (2017)",
      "Swan: Practical English Usage (order of adjectives)"
    ],
    "sourceProvenance": {
      "documentTitle": "Adjectives",
      "sectionHeading": "Adjectives order",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Adjective train: give cards (cute / big / old / red / bag). Teams line up as train cars in the right order and read their phrase."
  },
  /* ==================== #100: "FUNNER"? WHY SHORT WORDS GET -ER BUT LONG WORDS GET "MORE" ==================== */
  {
    "id": "mystery-more-fun-not-funner",
    "number": 100,
    "title": "\"Funner\"? Why Short Words Get -er but Long Words Get \"More\"",
    "jaTitle": "「funner」？短い語は-er、長い語はmoreのなぞ",
    "emoji": "🎢",
    "theme": "Comparison & Adjectives",
    "explorerCategory": "Exceptions & Surprises",
    "gradeLevel": "Junior High",
    "challengeKind": "exception_hunt",
    "originalExpression": "This game is funner than that one.",
    "situation": "A student compares two games in a presentation.",
    "mysteryQuestion": "\"Fun\" is one short word. So why do teachers say \"more fun\" instead of \"funner\"?",
    "contextDescription": "Short adjectives take -er/-est (tall, taller, tallest). Long ones take more/most (more interesting). \"Fun\" is special: it started life as a noun (\"have fun\"), so traditional English says \"more fun\". But young native speakers say \"funner\" more and more!",
    "usageVerdict": "regional_variation",
    "clueHint": "Count the beats: one beat → -er; three or more → more. Two beats ending in -y → -ier (happier).",
    "learnerExplanation": "Rules: one syllable → -er (big → bigger). Two syllables ending in -y → -ier (easy → easier). Most other two-syllable and all longer words → more (more famous, more beautiful). \"Fun\" breaks the rule because it was a noun first. In tests and formal English, write \"more fun\"; in casual American speech, \"funner\" is common.",
    "elementaryExplanation": "Short word + ER (bigger) 💪, long word + MORE (more beautiful) 🌈. \"More fun\" is the polite school way!",
    "visualPattern": {
      "label": "Count the beats",
      "tiles": [
        {
          "text": "big → bigger",
          "role": "onset"
        },
        {
          "text": "easy → easier",
          "role": "vowel"
        },
        {
          "text": "famous → more famous",
          "role": "rime"
        },
        {
          "text": "fun → more fun",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "1音節の形容詞は-er、2音節で-yで終わる語は-ier、それ以外の長い語はmoreを使います。funはもともと名詞なので伝統的には「more fun」。ただし米国の若者の口語では「funner」もよく聞かれます。",
    "linguisticExplanation": "Comparative formation is conditioned by phonological length (synthetic -er vs. analytic more), with variation for disyllables (cleverer / more clever). \"Fun\" was a noun that was reanalysed as an adjective in the 20th century, so its comparative is in transition; usage panels still prefer \"more fun\" in formal writing.",
    "naturalAlternatives": [
      {
        "phrase": "This game is more fun than that one.",
        "note": "Safe, standard form."
      },
      {
        "phrase": "Math is easier than science.",
        "note": "-y → -ier."
      },
      {
        "phrase": "Kyoto is more famous than Tsukuba.",
        "note": "Long word → more."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Funner\" and \"funnest\" are common in casual American speech, especially among young people, but avoid them in tests."
    ],
    "exceptionsAndVariations": [
      "Irregular: good → better → best; bad → worse → worst; far → farther/further.",
      "Some two-syllable words allow both: \"cleverer / more clever\", \"quieter / more quiet\"."
    ],
    "thinkPrompt": "Which form is right for a test answer?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "Soccer is more exciting than baseball.",
        "isBest": true,
        "verdictNote": "Yes: \"exciting\" is long, so \"more\"."
      },
      {
        "id": "b",
        "label": "Soccer is excitinger than baseball.",
        "isBest": false,
        "verdictNote": "Long words never take -er."
      }
    ],
    "transferPrompt": "Compare two subjects. Which is correct?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "English is easier than math for me.",
        "isBest": true,
        "verdictNote": "Right: easy → easier."
      },
      {
        "id": "t2",
        "label": "English is more easy than math for me.",
        "isBest": false,
        "verdictNote": "For -y words, change y to i and add -er."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-not-as-tall-as",
      "mystery-adjective-order"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u6",
        "reason": "NH2 Unit 6: -er/-est, more/most and irregular comparatives."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (comparison)",
      "Merriam-Webster Usage Notes: \"funner\""
    ],
    "sourceProvenance": {
      "documentTitle": "Particles, Prepositions",
      "sectionHeading": "Comparatives and Superlatives",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Beat-clap game: clap the syllables of an adjective, then the class shouts \"-ER!\" or \"MORE!\". Finish with a \"more fun vs. funner\" class vote."
  },
  /* ==================== #101: "NOT AS TALL AS": THE POLITE WAY TO SAY "SHORTER" ==================== */
  {
    "id": "mystery-not-as-tall-as",
    "number": 101,
    "title": "\"Not As Tall As\": The Polite Way to Say \"Shorter\"",
    "jaTitle": "「not as tall as」：「shorter」をやさしく言う方法",
    "emoji": "📏",
    "theme": "Comparison & Adjectives",
    "explorerCategory": "Everyday English",
    "gradeLevel": "Junior High",
    "challengeKind": "situation_choice",
    "originalExpression": "My brother is shorter than me. / My brother is not as tall as me.",
    "situation": "A student compares family members in a speech, and the brother is sitting in the audience!",
    "mysteryQuestion": "Both sentences give the same fact. Why might the second one be kinder?",
    "contextDescription": "\"As ~ as\" means equal. \"Not as ~ as\" means less, but it uses the positive word (tall, good, expensive), so it sounds softer and more polite than the negative word (short, bad, cheap).",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Which word do you hear: the nice word (\"tall\") or the less nice word (\"short\")?",
    "learnerExplanation": "\"Ken is as tall as Mai\" = the same height. \"Ken is not as tall as Mai\" = Mai is taller, but we avoid saying \"Ken is short\". English speakers often use this to be gentle: \"My English is not as good as yours\" sounds humble, not sad.",
    "elementaryExplanation": "AS TALL AS = the same 🤝. NOT AS TALL AS = a little less, said kindly 😊.",
    "visualPattern": {
      "label": "Equal or a little less?",
      "tiles": [
        {
          "text": "as tall as = same",
          "role": "rime"
        },
        {
          "text": "not as tall as = less (kind)",
          "role": "vowel"
        }
      ]
    },
    "jaSummary": "「as 〜 as」は「同じくらい」、「not as 〜 as」は「〜ほど…ない」。tall や good などの良い意味の語を使うので、shorter や worse より柔らかく丁寧に聞こえます。",
    "linguisticExplanation": "Equative constructions with negation yield a \"less than\" reading. Using the positive (unmarked) pole of a scalar adjective avoids the evaluative force of the negative pole, a common politeness strategy (Leech’s Tact and Modesty maxims).",
    "naturalAlternatives": [
      {
        "phrase": "My bag isn’t as heavy as yours.",
        "note": "Gentle comparison."
      },
      {
        "phrase": "Tsukuba is not as big as Tokyo.",
        "note": "Neutral fact."
      },
      {
        "phrase": "She is as old as my sister.",
        "note": "Equal."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Shorter than\" is fine for neutral facts: \"This pencil is shorter than that one.\""
    ],
    "exceptionsAndVariations": [
      "In casual speech \"as me\" is normal; formal writing may use \"as I am\".",
      "\"Not so ~ as\" is an older, more formal form."
    ],
    "thinkPrompt": "You want to compare your cooking with your mom’s in a humble way. Which sounds kindest?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "My cooking is not as good as my mom’s.",
        "isBest": true,
        "verdictNote": "Yes: humble and gentle."
      },
      {
        "id": "b",
        "label": "My cooking is worse than my mom’s.",
        "isBest": false,
        "verdictNote": "Correct, but sounds harsher."
      }
    ],
    "transferPrompt": "Two students are exactly 150 cm. Which sentence fits?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "Yui is as tall as Rin.",
        "isBest": true,
        "verdictNote": "Right: same height."
      },
      {
        "id": "t2",
        "label": "Yui is as taller as Rin.",
        "isBest": false,
        "verdictNote": "Use the base adjective between \"as\" and \"as\"."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-more-fun-not-funner",
      "mystery-requests"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive",
      "skill-register-politeness"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u6",
        "reason": "NH2 Unit 6: comparative \"as ~ as\"."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (as … as)",
      "Leech: Principles of Pragmatics"
    ],
    "sourceProvenance": {
      "documentTitle": "Particles, Prepositions",
      "sectionHeading": "Comparatives and Superlatives",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Kind comparisons: students rewrite \"A is worse/shorter/cheaper than B\" sentences using \"not as ~ as\" and vote on which sound kinder."
  },
  /* ==================== #102: "THE WINDOW WAS BROKEN": WHY ENGLISH HIDES THE DOER ==================== */
  {
    "id": "mystery-window-was-broken",
    "number": 102,
    "title": "\"The Window Was Broken\": Why English Hides the Doer",
    "jaTitle": "「The window was broken.」：英語がわざと犯人をかくすわけ",
    "emoji": "🪟",
    "theme": "Passive & Doers",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "The window was broken. / Ken broke the window.",
    "situation": "The teacher finds a broken window. Nobody knows who did it, or nobody wants to say.",
    "mysteryQuestion": "Why do so many passive sentences have no \"by ~\" at all?",
    "contextDescription": "The passive (be + past participle) puts the THING that was affected first. We use it when the doer is unknown, unimportant, obvious, or when we don’t want to blame someone. Most passive sentences in real English have no \"by ~\".",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Ask: who did it? If the answer is \"we don’t know\" or \"it doesn’t matter\", the passive is perfect.",
    "learnerExplanation": "\"The window was broken\" tells the news without naming anyone. \"Ken broke the window\" points at Ken. News and signs love the passive: \"Rice is grown in Ibaraki.\" \"This temple was built in 1200.\" Add \"by ~\" only when the doer is new and important: \"This picture was painted by Hokusai.\"",
    "elementaryExplanation": "Passive = the THING is the star ⭐: \"The window was broken!\" (who? a mystery 🕵️)",
    "visualPattern": {
      "label": "Who is the star?",
      "tiles": [
        {
          "text": "Ken broke the window",
          "role": "onset"
        },
        {
          "text": "The window was broken (by ?)",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "受け身（be + 過去分詞）は「される側」を主役にします。する人が分からない・重要でない・言いたくないときに使うので、実際の英語では「by 〜」がないことがほとんどです。",
    "linguisticExplanation": "The agentless passive is the default passive in corpora (about 80% of passives lack a by-phrase). It serves topic continuity, agent defocusing and face-saving. A by-phrase is included mainly when the agent is new, focal information (end-focus).",
    "naturalAlternatives": [
      {
        "phrase": "English is spoken in many countries.",
        "note": "Doer = people in general."
      },
      {
        "phrase": "My bike was stolen!",
        "note": "Doer unknown."
      },
      {
        "phrase": "This song was written by Taylor Swift.",
        "note": "Doer is important new info."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Ken broke the window\" is right when you want to say who did it."
    ],
    "exceptionsAndVariations": [
      "\"Get\" passive is common in speech: \"My phone got broken.\"",
      "The passive also follows modals: \"Phones must be turned off.\""
    ],
    "thinkPrompt": "\"Natto is eaten all over Japan.\" Why is there no \"by ~\"?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "The eaters are just \"people in general\", so we don’t need to say it.",
        "isBest": true,
        "verdictNote": "Yes: the doer is obvious and unimportant."
      },
      {
        "id": "b",
        "label": "Because the sentence is wrong.",
        "isBest": false,
        "verdictNote": "It’s perfect; most passives have no \"by\"."
      }
    ],
    "transferPrompt": "Your bike disappeared and you don’t know who took it. What do you tell the police?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "My bike was stolen.",
        "isBest": true,
        "verdictNote": "Right: doer unknown, so passive."
      },
      {
        "id": "t2",
        "label": "Someone stole by my bike.",
        "isBest": false,
        "verdictNote": "\"By\" belongs only in passive sentences."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-made-in-of-from",
      "mystery-dummy-it"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u7",
        "reason": "NH2 Unit 7 World Heritage Sites: the passive voice."
      }
    ],
    "sources": [
      "Biber et al.: Longman Grammar (agentless passives)",
      "Swan: Practical English Usage (passive)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Passive Voice For Present Future Modals",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Mystery Doer: show a messy-room picture. Students report what happened in the passive (\"The cake was eaten!\") and then guess who did it."
  },
  /* ==================== #103: "MADE IN", "MADE OF", "MADE FROM": THREE TINY WORDS, THREE STORIES ==================== */
  {
    "id": "mystery-made-in-of-from",
    "number": 103,
    "title": "\"Made In\", \"Made Of\", \"Made From\": Three Tiny Words, Three Stories",
    "jaTitle": "「made in」「made of」「made from」：小さな前置詞、3つの意味",
    "emoji": "🧈",
    "theme": "Passive & Doers",
    "explorerCategory": "Word Secrets",
    "gradeLevel": "Both",
    "challengeKind": "spot_difference",
    "originalExpression": "Butter is made of milk.",
    "situation": "A student explains how Japanese foods and crafts are made.",
    "mysteryQuestion": "You can’t see the milk in butter anymore. Does that change the preposition?",
    "contextDescription": "MADE IN + place (made in Japan). MADE OF + material you can still see (a desk made of wood). MADE FROM + material that has changed completely (butter made from milk, paper made from trees).",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "Can you still see the material? Yes → of. It changed into something new → from.",
    "learnerExplanation": "\"This chair is made of wood\" (you can see the wood). \"Tofu is made from soybeans\" (the beans changed). \"This car was made in Aichi\" (place). Many speakers mix \"of\" and \"from\", but this simple test helps you choose the clearest one.",
    "elementaryExplanation": "IN = where 🗾 (made in Japan). OF = you can still see it 🪵. FROM = it changed like magic ✨ (milk → butter).",
    "visualPattern": {
      "label": "Place, see it, or changed?",
      "tiles": [
        {
          "text": "made IN Japan",
          "role": "onset"
        },
        {
          "text": "made OF wood (see it)",
          "role": "vowel"
        },
        {
          "text": "made FROM milk (changed)",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「made in + 場所」、「made of + 見て分かる材料（木の机）」、「made from + 形が変わった原料（牛乳からバター）」。of と from は混同されることもありますが、この区別が一番分かりやすいです。",
    "linguisticExplanation": "Prepositions after passive participles encode semantic roles: \"in\" locates the event, \"of\" marks the constituent material (preserved), \"from\" marks the source undergoing transformation. The of/from boundary is fuzzy in usage; the \"visible material\" test is a pedagogical heuristic.",
    "naturalAlternatives": [
      {
        "phrase": "This bag is made of leather.",
        "note": "Material you can see."
      },
      {
        "phrase": "Natto is made from soybeans.",
        "note": "Changed form."
      },
      {
        "phrase": "My watch was made in Switzerland.",
        "note": "Place."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Made of milk\" is heard in casual speech; \"made from milk\" is clearer."
    ],
    "exceptionsAndVariations": [
      "\"Made with\" lists some ingredients: \"This cake is made with strawberries.\"",
      "\"Made by\" + person/company: \"made by Nintendo\"."
    ],
    "thinkPrompt": "Which is clearest for sake (rice wine)?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "Sake is made from rice.",
        "isBest": true,
        "verdictNote": "Yes: the rice changed into a drink."
      },
      {
        "id": "b",
        "label": "Sake is made of rice.",
        "isBest": false,
        "verdictNote": "Understandable, but \"from\" fits a complete change."
      }
    ],
    "transferPrompt": "Describe a wooden box from Kyoto.",
    "transferOptions": [
      {
        "id": "t1",
        "label": "It’s made of wood and was made in Kyoto.",
        "isBest": true,
        "verdictNote": "Right: of + visible material, in + place."
      },
      {
        "id": "t2",
        "label": "It’s made in wood and was made of Kyoto.",
        "isBest": false,
        "verdictNote": "The prepositions are swapped."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-window-was-broken",
      "mystery-sit-in-vs-on"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive",
      "skill-collocations"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u7",
        "reason": "NH2 Unit 7: the passive with prepositions."
      },
      {
        "gid": "g6",
        "uid": "u5",
        "reason": "Grade 6 \"Where is it from?\" products and places."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (made of / from)",
      "Cambridge Dictionary: made of / made from"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Prepositions after passive voice",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Kitchen and craft sort: show pictures (butter, chair, cheese, kimono, paper). Students hold up IN, OF or FROM cards and say the sentence."
  },
  /* ==================== #104: "DO YOU KNOW WHERE IS THE STATION?" WHY THE ORDER FLIPS BACK! ==================== */
  {
    "id": "mystery-indirect-question-order",
    "number": 104,
    "title": "\"Do You Know Where Is the Station?\" Why the Order Flips Back!",
    "jaTitle": "「Do you know where is the station?」語順が元にもどるなぞ",
    "emoji": "🚉",
    "theme": "Clauses & Questions",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "Do you know where is the station?",
    "situation": "A student asks a tourist for directions politely.",
    "mysteryQuestion": "\"Where is the station?\" is correct. Why does it become wrong inside \"Do you know …?\"",
    "contextDescription": "A question inside another sentence (an indirect question) uses statement word order: \"where the station is\". The big sentence is already the question, so the small one goes back to normal order.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Only ONE question flip per sentence. \"Do you know\" already used it.",
    "learnerExplanation": "Direct: \"Where is the station?\" Indirect: \"Do you know where the station is?\" Same with do/does/did: \"What time does it start?\" → \"Can you tell me what time it starts?\" (no \"does\"). Indirect questions sound softer and more polite, so they are great for talking to strangers.",
    "elementaryExplanation": "Inside \"Do you know …?\", the little question goes back to normal order: \"where the station IS\" 🚉",
    "visualPattern": {
      "label": "One flip only",
      "tiles": [
        {
          "text": "Where IS the station?",
          "role": "stress"
        },
        {
          "text": "Do you know",
          "role": "onset"
        },
        {
          "text": "where the station IS",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "間接疑問文では、疑問詞のあとが「主語 + 動詞」の普通の語順になります（Do you know where the station is?）。do / does / did も消えます。丁寧な尋ね方として便利です。",
    "linguisticExplanation": "Embedded wh-clauses lack subject–auxiliary inversion and do-support because inversion is a root-clause phenomenon (T-to-C movement occurs only in main clauses). Some varieties (e.g., Irish and Indian English) allow embedded inversion informally.",
    "naturalAlternatives": [
      {
        "phrase": "Do you know where the station is?",
        "note": "Polite, standard."
      },
      {
        "phrase": "Could you tell me what time the bus leaves?",
        "note": "No \"does\"."
      },
      {
        "phrase": "I wonder where my key is.",
        "note": "Indirect question in a statement."
      }
    ],
    "whenOriginalIsCorrect": [
      "In fast casual speech some native speakers say it, and some world Englishes allow it, but school tests expect statement order."
    ],
    "exceptionsAndVariations": [
      "Yes/no questions use \"if\" or \"whether\": \"Do you know if Ken is home?\"",
      "If the wh-word is the subject, the order doesn’t change: \"Do you know who called?\""
    ],
    "thinkPrompt": "Which question is correct and polite?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "Could you tell me where the library is?",
        "isBest": true,
        "verdictNote": "Yes: statement order inside the question."
      },
      {
        "id": "b",
        "label": "Could you tell me where is the library?",
        "isBest": false,
        "verdictNote": "Only one question flip per sentence."
      }
    ],
    "transferPrompt": "Ask politely about the movie’s start time.",
    "transferOptions": [
      {
        "id": "t1",
        "label": "Do you know what time the movie starts?",
        "isBest": true,
        "verdictNote": "Right: \"starts\", no \"does\"."
      },
      {
        "id": "t2",
        "label": "Do you know what time does the movie start?",
        "isBest": false,
        "verdictNote": "\"Does\" disappears in indirect questions."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-requests",
      "mystery-declarative-vs-tag-questions"
    ],
    "relatedSkillIds": [
      "skill-asking-questions",
      "skill-register-politeness"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u4",
        "reason": "NH3 Unit 4: indirect questions use statement word order."
      },
      {
        "gid": "g5",
        "uid": "u5",
        "reason": "Grade 5 directions: \"Where is the ~?\""
      }
    ],
    "sources": [
      "Swan: Practical English Usage (indirect questions)",
      "Quirk et al.: A Comprehensive Grammar (subordinate interrogatives)"
    ],
    "sourceProvenance": {
      "documentTitle": "Terms of Address, Reported Speech, Indirect Questions",
      "sectionHeading": "Why ALTs are confused (word order & ?)",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Polite tourist roleplay: one student is a tourist with direct questions; the partner turns each into \"Excuse me, do you know …?\" before answering."
  },
  /* ==================== #105: "THE BOY (WHO IS) PLAYING SOCCER": THE INVISIBLE "WHO IS" ==================== */
  {
    "id": "mystery-invisible-who-is",
    "number": 105,
    "title": "\"The Boy (Who Is) Playing Soccer\": The Invisible \"Who Is\"",
    "jaTitle": "「The boy (who is) playing soccer」：見えない「who is」",
    "emoji": "⚽",
    "theme": "Clauses & Questions",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "The boy playing soccer is Ken. / The book I read was exciting.",
    "situation": "Students describe people in a class photo.",
    "mysteryQuestion": "There is no \"who\" and no \"that\". How do we know which words describe \"the boy\"?",
    "contextDescription": "English often hides relative words. \"The boy (who is) playing soccer\" drops \"who is\". \"The book (that) I read\" drops \"that\". The listener rebuilds the hidden words from the word order.",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Noun + -ing / past participle / person + verb right after it → there may be an invisible \"who is\" or \"that\".",
    "learnerExplanation": "Full: \"The boy who is playing soccer is Ken.\" Short: \"The boy playing soccer is Ken.\" Full: \"The book that I read was exciting.\" Short: \"The book I read was exciting.\" The short versions are more common in speech. You can drop \"that/which/who\" when it is the OBJECT, but not when it is the subject: \"The man who lives next door\" (can’t drop \"who\").",
    "elementaryExplanation": "\"The boy playing soccer\" = the boy who is playing soccer ⚽. English hides \"who is\" like a ninja 🥷!",
    "visualPattern": {
      "label": "Hidden words",
      "tiles": [
        {
          "text": "the boy",
          "role": "onset"
        },
        {
          "text": "(who is)",
          "role": "silent"
        },
        {
          "text": "playing soccer",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「The boy playing soccer」は「who is」が省略された形、「The book I read」は目的格の「that」が省略された形です。主格の関係代名詞（the man who lives next door）は省略できません。",
    "linguisticExplanation": "Reduced relative clauses: participial postmodifiers (\"the boy playing soccer\", \"a temple built in 1200\") correspond to relative clauses with an elided relative + be. Object relative pronouns can be zero (\"contact clauses\"); subject relatives cannot, except in some dialects and existential constructions.",
    "naturalAlternatives": [
      {
        "phrase": "The girl wearing a red hat is my sister.",
        "note": "Reduced: (who is) wearing."
      },
      {
        "phrase": "This is a temple built in 1200.",
        "note": "Reduced: (that was) built."
      },
      {
        "phrase": "The movie we saw was scary.",
        "note": "Object \"that\" dropped."
      }
    ],
    "whenOriginalIsCorrect": [
      "The full forms with who / which / that are always correct and clearer for beginners."
    ],
    "exceptionsAndVariations": [
      "You cannot drop a subject relative: ✗ \"The man lives next door is kind.\"",
      "\"Which\" vs. \"that\": both work for things; \"that\" is more common in American English for defining clauses."
    ],
    "thinkPrompt": "\"The cake my mom made was delicious.\" What is hidden?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "\"that\" (or \"which\"): the cake that my mom made",
        "isBest": true,
        "verdictNote": "Yes: an object relative pronoun was dropped."
      },
      {
        "id": "b",
        "label": "\"who is\": the cake who is my mom made",
        "isBest": false,
        "verdictNote": "\"Who\" is for people, and \"is\" doesn’t fit here."
      }
    ],
    "transferPrompt": "Which sentence is NOT correct?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "The woman lives in that house is a doctor.",
        "isBest": true,
        "verdictNote": "Right, it’s wrong: the subject \"who\" can’t be dropped. Say \"The woman who lives in that house…\"."
      },
      {
        "id": "t2",
        "label": "The woman I met yesterday is a doctor.",
        "isBest": false,
        "verdictNote": "This one is fine: the object \"that/who\" was dropped."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-how-one-cat-grows-up",
      "mystery-indirect-question-order"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u5",
        "reason": "NH3 Unit 5: relative pronouns and the zero relative."
      },
      {
        "gid": "g9",
        "uid": "u4",
        "reason": "NH3 Unit 4: past participles as modifiers."
      }
    ],
    "sources": [
      "Biber et al.: Longman Grammar (relative clauses)",
      "Swan: Practical English Usage (leaving out relative pronouns)"
    ],
    "sourceProvenance": {
      "documentTitle": "Pronouns, Markers, Abbreviations",
      "sectionHeading": "Reduced vs. Full Relative Clauses: A Nuanced Perspective",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Ninja words: show sentences with hidden \"who is / that\". Students whisper the missing ninja words, then describe classmates: \"The student wearing glasses is…\""
  },
  /* ==================== #106: "FEW" VS. "A FEW": ONE LITTLE "A" CHANGES THE FEELING! ==================== */
  {
    "id": "mystery-few-vs-a-few",
    "number": 106,
    "title": "\"Few\" vs. \"A Few\": One Little \"A\" Changes the Feeling!",
    "jaTitle": "「few」と「a few」：小さな「a」で気持ちが変わる！",
    "emoji": "🍪",
    "theme": "Quantity & Time Words",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "I have few friends. / I have a few friends.",
    "situation": "Two new students talk about their first week at school.",
    "mysteryQuestion": "Both might mean \"three friends\". So why does one student sound lonely?",
    "contextDescription": "\"A few\" = some, a small number (positive: enough!). \"Few\" = almost none, not as many as you want (negative). The same goes for \"a little\" (some) and \"little\" (almost none) with uncountable nouns.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "\"A\" = a happy little gift 🎁. No \"a\" = sad and empty 😢.",
    "learnerExplanation": "\"I have a few friends here\" = good news, I have some friends. \"I have few friends here\" = sad, almost none. With uncountable things: \"There’s a little milk\" (enough for coffee) vs. \"There’s little milk\" (we need to buy more). In speech, \"not many / not much\" is more common than \"few / little\".",
    "elementaryExplanation": "A FEW cookies = some cookies 😋. FEW cookies = almost none 😢.",
    "visualPattern": {
      "label": "Glass half full or empty?",
      "tiles": [
        {
          "text": "a few / a little = some 😊",
          "role": "rime"
        },
        {
          "text": "few / little = almost none 😢",
          "role": "silent"
        }
      ]
    },
    "jaSummary": "「a few / a little」は「少しある（肯定的）」、「few / little」は「ほとんどない（否定的）」。aがあるかないかで、気持ちが大きく変わります。会話では「not many / not much」もよく使います。",
    "linguisticExplanation": "\"Few\" and \"little\" are negative-oriented quantifiers (they license negative polarity items and take positive tags: \"Few people came, did they?\"), while \"a few / a little\" are positive-oriented. The contrast concerns speaker expectation, not the exact number.",
    "naturalAlternatives": [
      {
        "phrase": "I have a few questions.",
        "note": "Some questions."
      },
      {
        "phrase": "There were not many people at the park.",
        "note": "Natural spoken \"few\"."
      },
      {
        "phrase": "We have a little time before class.",
        "note": "Some time (uncountable)."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Few\" is natural in formal or written English: \"Few students knew the answer.\""
    ],
    "exceptionsAndVariations": [
      "\"Quite a few\" means MANY: \"Quite a few people came!\"",
      "\"Only a few\" is negative again: \"Only a few students passed.\""
    ],
    "thinkPrompt": "\"There is little water in the bottle.\" Should you buy more?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "Yes, it’s almost empty.",
        "isBest": true,
        "verdictNote": "Right: \"little\" means almost none."
      },
      {
        "id": "b",
        "label": "No, there’s enough.",
        "isBest": false,
        "verdictNote": "That would be \"a little water\"."
      }
    ],
    "transferPrompt": "You want to say, happily, that you made some friends at camp.",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I made a few new friends!",
        "isBest": true,
        "verdictNote": "Yes: \"a few\" is positive."
      },
      {
        "id": "t2",
        "label": "I made few new friends!",
        "isBest": false,
        "verdictNote": "That sounds like you were lonely."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-one-vs-a",
      "mystery-bread"
    ],
    "relatedSkillIds": [
      "skill-quantities-natural",
      "skill-countability"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u4",
        "reason": "NH1 Unit 4: How many ~? quantities."
      },
      {
        "gid": "g3",
        "uid": "u3",
        "reason": "Grade 3 \"How many?\""
      }
    ],
    "sources": [
      "Swan: Practical English Usage (few and a few)",
      "Quirk et al.: A Comprehensive Grammar (quantifiers)"
    ],
    "sourceProvenance": {
      "documentTitle": "Gerunds, Appositives, Determiners",
      "sectionHeading": "Quantifiers",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Happy or sad face: read sentences with few / a few / little / a little. Students show 😊 or 😢 cards, then make one happy and one sad sentence about their weekend."
  },
  /* ==================== #107: AT 7, ON MONDAY, IN JULY: FROM A POINT, TO A DAY, TO A BIG BOX ==================== */
  {
    "id": "mystery-at-on-in-time",
    "number": 107,
    "title": "At 7, On Monday, In July: From a Point, to a Day, to a Big Box",
    "jaTitle": "at 7・on Monday・in July：点・日・大きな箱",
    "emoji": "🗓️",
    "theme": "Quantity & Time Words",
    "explorerCategory": "Word Secrets",
    "gradeLevel": "Both",
    "challengeKind": "spot_difference",
    "originalExpression": "I get up in 7. / See you in Monday.",
    "situation": "Students talk about their daily schedule and weekend plans.",
    "mysteryQuestion": "Japanese uses に for all of them. How does English choose at, on or in?",
    "contextDescription": "Think of size: AT = a tiny point on the clock (at 7:00, at noon). ON = one day on the calendar (on Monday, on July 7th). IN = a big container of time (in July, in summer, in 2026, in the morning).",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Point → at. Day → on. Bigger box → in.",
    "learnerExplanation": "\"I get up at 7.\" \"I have piano on Mondays.\" \"My birthday is in July.\" \"On\" wins whenever a DAY is named: \"on Christmas Day\", \"on the morning of my birthday\". No preposition with this/next/last/every: \"See you next Monday.\"",
    "elementaryExplanation": "AT = a dot on the clock 🕒. ON = a square on the calendar 📅. IN = a big box (month, season, year) 📦.",
    "visualPattern": {
      "label": "Point, day, box",
      "tiles": [
        {
          "text": "at 7:00",
          "role": "onset"
        },
        {
          "text": "on Monday",
          "role": "vowel"
        },
        {
          "text": "in July / in summer",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "時刻など一点は「at」、曜日や日付は「on」、月・季節・年など大きな期間は「in」。this / next / last / every の前には前置詞をつけません（See you next Monday.）。",
    "linguisticExplanation": "Temporal prepositions extend spatial schemas: \"at\" treats time as a point, \"on\" as a surface (a calendar day), \"in\" as a container (an interval). Deictic time expressions (this, next, last, every) occur without prepositions.",
    "naturalAlternatives": [
      {
        "phrase": "Let’s meet at 3:30.",
        "note": "Point on the clock."
      },
      {
        "phrase": "Sports Day is on October 10th.",
        "note": "A named day."
      },
      {
        "phrase": "We go skiing in winter.",
        "note": "A season = a big box."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"In 7 minutes\" is correct, but it means \"after 7 minutes from now\", not a clock time."
    ],
    "exceptionsAndVariations": [
      "\"At night\", \"at the weekend\" (British) vs. \"on the weekend\" (American).",
      "\"In the morning\" but \"on Monday morning\" (the day decides)."
    ],
    "thinkPrompt": "Which is correct?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "My birthday is on May 5th.",
        "isBest": true,
        "verdictNote": "Yes: a named day takes \"on\"."
      },
      {
        "id": "b",
        "label": "My birthday is in May 5th.",
        "isBest": false,
        "verdictNote": "\"In May\" is fine, but with a date use \"on\"."
      }
    ],
    "transferPrompt": "Tell your ALT when you study at home.",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I study in the evening, usually at 8.",
        "isBest": true,
        "verdictNote": "Right: in + part of day, at + clock time."
      },
      {
        "id": "t2",
        "label": "I study on the evening, usually in 8.",
        "isBest": false,
        "verdictNote": "Swap them: in the evening, at 8."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-dates-cardinal-ordinal",
      "mystery-since-vs-for"
    ],
    "relatedSkillIds": [
      "skill-verbs-time"
    ],
    "relatedUnits": [
      {
        "gid": "g4",
        "uid": "u4",
        "reason": "Grade 4 \"What time is it?\" clock times."
      },
      {
        "gid": "g6",
        "uid": "u2",
        "reason": "Grade 6 My Daily Schedule."
      },
      {
        "gid": "g7",
        "uid": "u4",
        "reason": "NH1 Unit 4 time questions."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (at, on and in: time)",
      "Tyler & Evans: The Semantics of English Prepositions"
    ],
    "sourceProvenance": {
      "documentTitle": "Particles, Prepositions",
      "sectionHeading": "Choosing the right preposition",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Point, day or box: call out time expressions; students make a dot with a finger (at), draw a square (on) or hug a big box (in), then say the phrase."
  },
  /* ==================== #108: "DO YOU WANT SOME TEA?" WHY "SOME" SNEAKS INTO QUESTIONS ==================== */
  {
    "id": "mystery-some-in-questions",
    "number": 108,
    "title": "\"Do You Want Some Tea?\" Why \"Some\" Sneaks Into Questions",
    "jaTitle": "「Do you want some tea?」疑問文なのに「some」のなぞ",
    "emoji": "🍵",
    "theme": "Quantity & Time Words",
    "explorerCategory": "Everyday English",
    "gradeLevel": "Both",
    "challengeKind": "situation_choice",
    "originalExpression": "Do you want any tea? / Do you want some tea?",
    "situation": "Your homestay mother offers you something to drink.",
    "mysteryQuestion": "We learned \"any\" for questions. So why do polite offers use \"some\"?",
    "contextDescription": "\"Some\" means the speaker expects or hopes for YES. Offers and requests use \"some\" to sound warm and positive: \"Would you like some cake?\" \"Any\" is neutral: the speaker really doesn’t know (\"Do you have any brothers?\").",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Is it an offer or a request (expecting yes)? Use some. A real information question? Use any.",
    "learnerExplanation": "\"Would you like some tea?\" = a kind offer. \"Can I have some water?\" = a request. \"Do you have any pets?\" = I really don’t know. Using \"any\" in an offer is not wrong, but \"Do you want any tea?\" can sound like you don’t care if they say no.",
    "elementaryExplanation": "SOME in a question = \"I hope you say yes!\" 😊 (\"Would you like some candy?\")",
    "visualPattern": {
      "label": "Expecting yes or just asking?",
      "tiles": [
        {
          "text": "some = offer / request (yes!)",
          "role": "rime"
        },
        {
          "text": "any = real question (?)",
          "role": "vowel"
        }
      ]
    },
    "jaSummary": "疑問文でも、すすめるとき（Would you like some tea?）や頼むとき（Can I have some water?）は、Yesを期待して「some」を使います。本当に分からないことを聞くときは「any」です。",
    "linguisticExplanation": "\"Some\" is a positive-polarity, specific-leaning determiner; \"any\" is a negative-polarity, non-specific one. In questions, \"some\" signals a positive bias (the speaker expects or invites \"yes\"), which is why it dominates in offers and requests.",
    "naturalAlternatives": [
      {
        "phrase": "Would you like some more rice?",
        "note": "Warm offer."
      },
      {
        "phrase": "Could I have some help, please?",
        "note": "Request."
      },
      {
        "phrase": "Do you have any questions?",
        "note": "Neutral real question."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Do you want any tea?\" is correct and neutral, just less warm as an offer."
    ],
    "exceptionsAndVariations": [
      "\"Any\" in statements can mean \"it doesn’t matter which\": \"Take any seat.\"",
      "Teachers often say \"Any questions?\" because they don’t know if there are any."
    ],
    "thinkPrompt": "You want to offer your friend a snack kindly. Which is best?",
    "thinkOptions": [
      {
        "id": "a",
        "label": "Would you like some chips?",
        "isBest": true,
        "verdictNote": "Yes: \"some\" sounds warm and inviting."
      },
      {
        "id": "b",
        "label": "Would you like any chips?",
        "isBest": false,
        "verdictNote": "Possible, but less friendly."
      }
    ],
    "transferPrompt": "At the end of class, the teacher checks if students are confused.",
    "transferOptions": [
      {
        "id": "t1",
        "label": "Do you have any questions?",
        "isBest": true,
        "verdictNote": "Right: a real question, so \"any\"."
      },
      {
        "id": "t2",
        "label": "Do you have some questions?",
        "isBest": false,
        "verdictNote": "Sounds like the teacher expects you to have questions."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-requests",
      "mystery-bread"
    ],
    "relatedSkillIds": [
      "skill-quantities-natural",
      "skill-register-politeness"
    ],
    "relatedUnits": [
      {
        "gid": "g4",
        "uid": "u7",
        "reason": "Grade 4 \"What do you want?\" ordering and offering."
      },
      {
        "gid": "g5",
        "uid": "u6",
        "reason": "Grade 5 At a restaurant: \"I’d like some ~.\""
      }
    ],
    "sources": [
      "Swan: Practical English Usage (some and any)",
      "Quirk et al.: A Comprehensive Grammar (assertive and non-assertive forms)"
    ],
    "sourceProvenance": {
      "documentTitle": "Gerunds, Appositives, Determiners",
      "sectionHeading": "Why English Determiners Are Hard for Advanced Japanese Learners",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Café roleplay: waiters offer with \"Would you like some ___?\" and customers ask real questions with \"Do you have any ___?\""
  },
];
