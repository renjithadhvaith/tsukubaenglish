/* 🔬 Hidden English — Perfect Tense Focus (Mysteries #133–#150, 26 Nov 2026)
   14 perfect-tense mysteries (when + perfect, already/yet/just, lived vs have lived, have been -ing, how long have you
   been, the first time I've, Yes I have, have known since, has had, haven't … since, hot news, past perfect,
   I'm finished, have got, has gone) and 4 everyday verb pairs (see/look/watch, speak/talk, make/do, bring/take),
   from Renjith's English Folder headings, linked to New Horizon units. Status "needs_linguistic_review" until checked. */

import type { HiddenDiscovery } from './hiddenEnglishData';

export const GRAMMAR_DISCOVERIES_3: readonly HiddenDiscovery[] = [
  /* ==================== #133: "WHEN HAVE YOU ARRIVED?" WHY "WHEN" AND THE PRESENT PERFECT DON’T MIX ==================== */
  {
    "id": "mystery-when-have-you-arrived",
    "number": 133,
    "title": "\"When Have You Arrived?\" Why \"When\" and the Present Perfect Don’t Mix",
    "jaTitle": "「When have you arrived?」？ when と現在完了はいっしょに使えない",
    "emoji": "🕰️",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "When have you arrived in Japan?",
    "situation": "Kenta meets a new ALT and wants to ask the date she came to Japan.",
    "mysteryQuestion": "\"Have you arrived?\" is fine and \"When did you arrive?\" is fine… so why not \"When have you arrived?\"",
    "contextDescription": "The present perfect looks at the past from NOW and doesn’t care about the exact time. \"When\" asks for an exact past time. They pull in opposite directions, so \"when\" questions use the simple past.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Does the question want an exact day? Then it belongs to the simple past.",
    "learnerExplanation": "Present perfect = \"at some time up to now; the time isn’t important\". \"When\" = \"tell me the exact time\". So ask \"When did you arrive?\" → \"I arrived in April.\" Use the present perfect without a time: \"Have you ever been to Okinawa?\"",
    "elementaryExplanation": "WHEN? → did: \"When did you come?\" No time word → have: \"Have you been to Kyoto?\"",
    "visualPattern": {
      "label": "Exact time = past",
      "tiles": [
        {
          "text": "When did you arrive?",
          "role": "rime"
        },
        {
          "text": "Have you arrived?",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "現在完了は「いつか」を気にしない形。when は「いつ？」と時を聞くので、過去形を使います。「When did you arrive?」",
    "linguisticExplanation": "The present perfect locates the event in an interval extending up to speech time without fixing it (Present Perfect Puzzle, Klein 1992); definite past time adverbials and \"when\" questions require a fixed past reference time and therefore select the simple past.",
    "naturalAlternatives": [
      {
        "phrase": "When did you arrive in Japan?",
        "note": "Exact time: simple past."
      },
      {
        "phrase": "How long have you been in Japan?",
        "note": "Up to now: present perfect."
      },
      {
        "phrase": "Have you just arrived?",
        "note": "Recent, no exact time."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never in standard English."
    ],
    "exceptionsAndVariations": [
      "\"Since when have you liked natto?\" is OK: \"since when\" asks about the start of a period up to now."
    ],
    "thinkPrompt": "Which question is natural?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "When have you started playing the piano?",
        "isBest": false,
        "verdictNote": "\"When\" asks for an exact time, so use \"did\"."
      },
      {
        "id": "a1",
        "label": "When did you start playing the piano?",
        "isBest": true,
        "verdictNote": "Yes: \"when\" → simple past."
      }
    ],
    "transferPrompt": "Ask about life up to now:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "Have you ever eaten durian?",
        "isBest": true,
        "verdictNote": "Right: experience up to now, no time word."
      },
      {
        "id": "t2",
        "label": "Did you ever eat durian yesterday?",
        "isBest": false,
        "verdictNote": "\"Yesterday\" is a fixed time; mixing it with \"ever\" is strange."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-lost-key-present-perfect",
      "mystery-have-ever-never"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect",
      "skill-asking-questions"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u1",
        "reason": "NH3 Unit 1 contrasts \"Have you ever…?\" with past-tense questions."
      }
    ],
    "sources": [
      "Klein (1992) The present perfect puzzle",
      "Swan: Practical English Usage (present perfect and past)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "How to Recognize Present Perfect (Indicative) & Interrogative Sentences(Chatgpt)",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Interview the ALT: pairs prepare two \"When did you…?\" and two \"Have you ever…?\" questions, then ask in a press conference."
  },
  /* ==================== #134: "ALREADY", "YET", "JUST": THREE LITTLE TIME SIGNALS ==================== */
  {
    "id": "mystery-already-yet-just",
    "number": 134,
    "title": "\"Already\", \"Yet\", \"Just\": Three Little Time Signals",
    "jaTitle": "already・yet・just：3つの小さな時間のサイン",
    "emoji": "🚦",
    "theme": "Tense & Time",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "I have already finished. / I haven’t finished yet. / I have just finished.",
    "situation": "Mom asks three children about their homework. Each answers with a different word.",
    "mysteryQuestion": "All three talk about finishing homework. What extra feeling does each word add, and where does it sit?",
    "contextDescription": "\"Already\" = sooner than expected (positive sentences, before the verb). \"Yet\" = up to now, in questions and negatives (end of the sentence). \"Just\" = a moment ago (before the verb).",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Look at where each word sits and whether the sentence is yes, no or a question.",
    "learnerExplanation": "\"I have already finished!\" = done, earlier than you thought 😎. \"I haven’t finished yet.\" = not done, but I will 🙂. \"Have you finished yet?\" = are you done? \"I have just finished.\" = a few seconds ago ⏱️. Already and just go between have and the verb; yet goes at the end.",
    "elementaryExplanation": "ALREADY = done early 😎. YET = not done (or done?) up to now ❓. JUST = a moment ago ⏱️.",
    "visualPattern": {
      "label": "Three signals",
      "tiles": [
        {
          "text": "have already done",
          "role": "onset"
        },
        {
          "text": "haven’t … yet",
          "role": "schwa"
        },
        {
          "text": "have just done",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "already「もう（予想より早く）」は肯定文、yet は否定文「まだ」と疑問文「もう？」で文末、just「ちょうど今」は have と動詞の間。",
    "linguisticExplanation": "\"Already\" and \"yet\" are aspectual focus particles that presuppose an expected change of state; \"yet\" is a polarity-sensitive item (questions, negatives). \"Just\" marks recency (hot-news perfect). American English often pairs them with the simple past.",
    "naturalAlternatives": [
      {
        "phrase": "I’ve already eaten lunch.",
        "note": "Done, earlier than expected."
      },
      {
        "phrase": "Have you finished yet?",
        "note": "Asking: done?"
      },
      {
        "phrase": "The bus has just left!",
        "note": "A moment ago."
      }
    ],
    "whenOriginalIsCorrect": [
      "All three are correct; each adds a different feeling.",
      "American English also says \"I already finished\" and \"I just finished\"."
    ],
    "exceptionsAndVariations": [
      "\"Already\" in a question shows surprise: \"Have you finished already?!\""
    ],
    "thinkPrompt": "Your friend asks, \"Have you done the homework ___?\"",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "yet",
        "isBest": true,
        "verdictNote": "Yes: \"yet\" in a normal question."
      },
      {
        "id": "a2",
        "label": "already",
        "isBest": false,
        "verdictNote": "\"Already\" in a question sounds surprised (\"Wow, already?\")."
      }
    ],
    "transferPrompt": "You ate lunch at 11:30. It’s only 11:45! Tell your friend:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I haven’t eaten lunch yet.",
        "isBest": false,
        "verdictNote": "You did eat it, so not \"yet\"."
      },
      {
        "id": "t1",
        "label": "I’ve already eaten lunch.",
        "isBest": true,
        "verdictNote": "Right: done, earlier than usual."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-lost-key-present-perfect",
      "mystery-hot-news-perfect"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2 teaches already / yet / just with the present perfect."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (already, yet, still)",
      "Biber et al.: Longman Grammar of Spoken and Written English"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Some clues about present perfect tense",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Signal cards: hold up 😎 / ❓ / ⏱️ while the teacher reads a sentence. Then students check a to-do list: \"I’ve already… / I haven’t … yet.\""
  },
  /* ==================== #135: "I LIVED HERE FOR 3 YEARS" VS. "I HAVE LIVED HERE FOR 3 YEARS": DID YO ==================== */
  {
    "id": "mystery-lived-vs-have-lived",
    "number": 135,
    "title": "\"I Lived Here for 3 Years\" vs. \"I Have Lived Here for 3 Years\": Did You Move?",
    "jaTitle": "「lived」と「have lived」：もう引っ越した？",
    "emoji": "🏡",
    "theme": "Tense & Time",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "I lived in Tsukuba for three years. / I have lived in Tsukuba for three years.",
    "situation": "Two people talk about Tsukuba at a party.",
    "mysteryQuestion": "Same words, same number. Which person still lives in Tsukuba?",
    "contextDescription": "With \"for\", the simple past is a closed box: it’s finished (you moved away). The present perfect is an open box: it started in the past and is still going now.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Is the box closed (past) or still open up to now (have)?",
    "learnerExplanation": "\"I lived in Tsukuba for three years\" = that part of my life is over; I live somewhere else now. \"I have lived in Tsukuba for three years\" = I came three years ago and I still live here. Use the present perfect for your own \"up to now\" facts: \"I’ve played tennis for five years.\"",
    "elementaryExplanation": "LIVED = finished, moved away 📦. HAVE LIVED = still here now 🏡.",
    "visualPattern": {
      "label": "Closed box vs. open box",
      "tiles": [
        {
          "text": "lived (over)",
          "role": "onset"
        },
        {
          "text": "have lived (still now)",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「I lived … for three years」は「（今はもう住んでいない）3年住んでいた」。「I have lived … for three years」は「3年前から今も住んでいる」（継続）。",
    "linguisticExplanation": "With durational \"for\", the simple past asserts a bounded past interval, implicating that it has ended; the present perfect (continuative / universal perfect) asserts an interval whose right boundary is speech time.",
    "naturalAlternatives": [
      {
        "phrase": "I’ve lived here since 2023.",
        "note": "Still here: since + start."
      },
      {
        "phrase": "I lived in Osaka when I was small.",
        "note": "Finished part of life."
      },
      {
        "phrase": "How long have you lived here?",
        "note": "Asking up to now."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct; choose by whether it’s still true."
    ],
    "exceptionsAndVariations": [
      "With \"live\" and \"work\", \"I’ve been living here for 3 years\" is also common and means the same."
    ],
    "thinkPrompt": "\"My grandpa worked at the post office for 40 years.\" Does he work there now?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "No, he has finished (maybe retired).",
        "isBest": true,
        "verdictNote": "Yes: the simple past closes the box."
      },
      {
        "id": "a2",
        "label": "Yes, he still works there.",
        "isBest": false,
        "verdictNote": "For \"still works\", English says \"has worked\"."
      }
    ],
    "transferPrompt": "You started judo in Grade 4 and still do it. Say:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I did judo for five years.",
        "isBest": false,
        "verdictNote": "That sounds like you quit judo."
      },
      {
        "id": "t1",
        "label": "I have done judo for five years.",
        "isBest": true,
        "verdictNote": "Right: still going → present perfect."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-since-vs-for",
      "mystery-been-waiting"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2 teaches the present perfect for continuation (for / since)."
      }
    ],
    "sources": [
      "Comrie: Tense (1985)",
      "English Folder: Stayed and Lived"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Stayed and Lived",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Timeline strings: students lay a string from the start of a hobby to now (open end = have done) or to an end point (closed = did), then say the sentence."
  },
  /* ==================== #136: "I HAVE BEEN WAITING FOR AN HOUR!" THE PERFECT THAT IS STILL MOVING ==================== */
  {
    "id": "mystery-been-waiting",
    "number": 136,
    "title": "\"I Have Been Waiting for an Hour!\" The Perfect That Is Still Moving",
    "jaTitle": "「I have been waiting for an hour!」今もつづいている現在完了進行形",
    "emoji": "⌛",
    "theme": "Tense & Time",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "I have waited for an hour. / I have been waiting for an hour.",
    "situation": "Aya’s friend is very late. Aya calls her on the phone, a little angry.",
    "mysteryQuestion": "Both are correct. Why does \"have been waiting\" sound more natural, and a bit more annoyed?",
    "contextDescription": "\"Have been + -ing\" (present perfect continuous) shows an action that started in the past and is still going on right now, often with feeling: tired, annoyed, busy.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Is Aya still standing there waiting right now?",
    "learnerExplanation": "\"I’ve been waiting for an hour!\" = I started an hour ago, I’m STILL waiting, and I’m tired of it 😤. \"I have waited for an hour\" sounds more like a report or total. Use \"have been + -ing\" for activities still in progress: \"It’s been raining since morning.\" \"I’ve been studying all day.\"",
    "elementaryExplanation": "HAVE BEEN + -ING = started before, still happening now 🔁 (and maybe tiring!).",
    "visualPattern": {
      "label": "Still moving",
      "tiles": [
        {
          "text": "started",
          "role": "onset"
        },
        {
          "text": "have been waiting →",
          "role": "stress"
        },
        {
          "text": "NOW",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「have been + -ing」は「（前から）ずっと〜し続けている」。今も続いている動作で、「疲れた・いらいらする」気持ちが出ることも。",
    "linguisticExplanation": "The perfect progressive combines continuative perfect with progressive aspect, foregrounding the activity’s ongoing, possibly incomplete, duration; it often carries evaluative or evidential overtones (\"You’ve been crying\").",
    "naturalAlternatives": [
      {
        "phrase": "It has been raining since this morning.",
        "note": "Still raining."
      },
      {
        "phrase": "I’ve been studying for three hours.",
        "note": "Still studying (and tired)."
      },
      {
        "phrase": "You’ve been running! You’re sweating.",
        "note": "Evidence of a recent activity."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"I have waited for an hour\" is fine as a total: \"I have waited for an hour, and I’m leaving now.\""
    ],
    "exceptionsAndVariations": [
      "State verbs don’t usually take it: \"I’ve known her for years\" (not \"been knowing\")."
    ],
    "thinkPrompt": "It started raining at 8 a.m. It’s 3 p.m. and still raining. Say:",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "It rains since 8.",
        "isBest": false,
        "verdictNote": "English needs the perfect here: \"has been raining\"."
      },
      {
        "id": "a1",
        "label": "It has been raining since 8.",
        "isBest": true,
        "verdictNote": "Yes: still going → have been + -ing."
      }
    ],
    "transferPrompt": "Which uses a state verb correctly?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I’ve known Ken since kindergarten.",
        "isBest": true,
        "verdictNote": "Right: \"know\" is a statue verb, no -ing."
      },
      {
        "id": "t2",
        "label": "I’ve been knowing Ken since kindergarten.",
        "isBest": false,
        "verdictNote": "\"Know\" doesn’t take -ing, even in the perfect."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-lived-vs-have-lived",
      "mystery-stative-im-knowing"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2 introduces the present perfect continuous (have been + -ing)."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (present perfect progressive)",
      "English Folder: Extended Now"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Extended Now",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Clue game: \"You’ve been running!\" Students guess what a classmate has been doing from a mimed clue (sweating, yawning, covered in paint)."
  },
  /* ==================== #137: "HOW LONG ARE YOU IN JAPAN?" ASKING THE PAST OR THE FUTURE? ==================== */
  {
    "id": "mystery-how-long-are-you",
    "number": 137,
    "title": "\"How Long Are You in Japan?\" Asking the Past or the Future?",
    "jaTitle": "「How long are you in Japan?」これまで？これから？",
    "emoji": "✈️",
    "theme": "Tense & Time",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "How long are you in Japan?",
    "situation": "A student wants to know how many years the ALT has lived in Japan.",
    "mysteryQuestion": "The ALT answers \"Until March!\" Why did she understand a different question?",
    "contextDescription": "\"How long are you in Japan?\" asks about your planned stay from now (a visitor’s question). To ask about the time up to now, English needs the present perfect: \"How long have you been in Japan?\"",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Up to now = have been.",
    "learnerExplanation": "\"How long have you been in Japan?\" → \"For seven years. / Since 2019.\" (up to now). \"How long are you (staying) in Japan?\" → \"Until March. / For two weeks.\" (the plan from now). Japanese 「日本にどれくらいいるの？」 can mean both, so English learners mix them.",
    "elementaryExplanation": "UP TO NOW → How long HAVE you BEEN…? FROM NOW → How long ARE you STAYING…?",
    "visualPattern": {
      "label": "Which direction?",
      "tiles": [
        {
          "text": "have been → up to now",
          "role": "onset"
        },
        {
          "text": "are staying → from now",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「これまでどれくらい？」は How long have you been in Japan?、「これからどれくらい？（滞在予定）」は How long are you staying? 日本語では同じ聞き方なので注意。",
    "linguisticExplanation": "The present (progressive) with future time reference denotes a scheduled stay extending forward; the continuative present perfect measures an interval ending at speech time. Japanese \"iru\" is neutral between the two durations.",
    "naturalAlternatives": [
      {
        "phrase": "How long have you been in Japan?",
        "note": "Up to now."
      },
      {
        "phrase": "How long are you staying in Japan?",
        "note": "Plan from now."
      },
      {
        "phrase": "I’ve been here since 2019.",
        "note": "Answer: since."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"How long are you in Japan?\" is a fine question for a tourist: \"For ten days.\""
    ],
    "exceptionsAndVariations": [
      "\"How long were you in Japan?\" asks about a finished stay."
    ],
    "thinkPrompt": "You want to know how many years your ALT has lived in Japan. Ask:",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "How long are you in Japan?",
        "isBest": false,
        "verdictNote": "That asks about her plan from now."
      },
      {
        "id": "a1",
        "label": "How long have you been in Japan?",
        "isBest": true,
        "verdictNote": "Yes: up to now → present perfect."
      }
    ],
    "transferPrompt": "A tourist says, \"I’m staying until Sunday.\" What did you ask?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "How long are you staying?",
        "isBest": true,
        "verdictNote": "Right: that asks about the plan."
      },
      {
        "id": "t2",
        "label": "How long have you stayed?",
        "isBest": false,
        "verdictNote": "That would get an answer like \"For three days so far.\""
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-since-vs-for",
      "mystery-lived-vs-have-lived"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect",
      "skill-asking-questions"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2: \"How long have you …?\" with for / since."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (how long)",
      "English Folder: The Double Bridge Problem"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs 2",
      "sectionHeading": "The Double Bridge Problem",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "ALT interview: half the class asks \"How long have you…?\" questions, half asks \"How long are you going to…?\" The ALT answers; the class sorts answers on a past/future line."
  },
  /* ==================== #138: "THIS IS THE FIRST TIME I EAT NATTO"? FIRSTS USE THE PERFECT ==================== */
  {
    "id": "mystery-first-time-ive",
    "number": 138,
    "title": "\"This Is the First Time I Eat Natto\"? Firsts Use the Perfect",
    "jaTitle": "「This is the first time I eat natto」？「初めて」は現在完了で",
    "emoji": "🥢",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "This is the first time I eat natto.",
    "situation": "An exchange student tries natto at lunch and says this.",
    "mysteryQuestion": "It’s happening right now, so why do native speakers say \"the first time I’ve eaten natto\"?",
    "contextDescription": "\"The first time\" counts your experiences up to now: zero before, one now. Counting experiences up to now is the present perfect’s job.",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "How many times in your whole life up to now? That’s an experience count.",
    "learnerExplanation": "\"This is the first time I’ve eaten natto\" = in my life up to now, this is number one. Same with \"the best… I’ve ever…\": \"This is the best curry I’ve ever eaten.\" For a finished first time, use the past: \"That was the first time I ate natto.\"",
    "elementaryExplanation": "FIRST TIME / BEST EVER → I’ve + done: \"the first time I’ve eaten natto!\" 🥢",
    "visualPattern": {
      "label": "Counting up to now",
      "tiles": [
        {
          "text": "the first time",
          "role": "onset"
        },
        {
          "text": "I’ve eaten",
          "role": "stress"
        },
        {
          "text": "natto",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「〜するのは初めて」は経験を「今まで」数える表現なので現在完了。「This is the first time I’ve eaten natto.」「今まで食べた中でいちばん〜」も同じ。",
    "linguisticExplanation": "Ordinal and superlative frames (\"the first/only/best … \") quantify over occasions up to speech time, licensing the experiential perfect in the relative clause; with a past frame (\"That was the first time…\") the past or past perfect is used.",
    "naturalAlternatives": [
      {
        "phrase": "This is the first time I’ve been to Kyoto.",
        "note": "Experience count up to now."
      },
      {
        "phrase": "It’s the best movie I’ve ever seen!",
        "note": "Best up to now."
      },
      {
        "phrase": "That was the first time I rode a horse.",
        "note": "A finished first time."
      }
    ],
    "whenOriginalIsCorrect": [
      "In casual speech you may hear \"first time I eat…\", but the perfect is standard."
    ],
    "exceptionsAndVariations": [
      "\"Is this your first time in Japan?\" is a common short form."
    ],
    "thinkPrompt": "You are at Disneyland for the first time. Say:",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "This is the first time I’ve been here!",
        "isBest": true,
        "verdictNote": "Yes: firsts count up to now."
      },
      {
        "id": "a2",
        "label": "This is the first time I am here!",
        "isBest": false,
        "verdictNote": "Natural English uses the perfect: \"I’ve been\"."
      }
    ],
    "transferPrompt": "Praise the ramen:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "This is the best ramen I ever have!",
        "isBest": false,
        "verdictNote": "Use the perfect: \"I’ve ever had\"."
      },
      {
        "id": "t1",
        "label": "This is the best ramen I’ve ever had!",
        "isBest": true,
        "verdictNote": "Right: best + I’ve ever."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-have-ever-never",
      "mystery-been-vs-gone"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u1",
        "reason": "NH3 Unit 1 teaches the experience perfect (ever / never / before)."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (this is the first time)",
      "Quirk et al.: A Comprehensive Grammar of the English Language"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Present Perfect Tense",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Firsts circle: each student shares a true \"The best ___ I’ve ever ___ is…\" sentence."
  },
  /* ==================== #139: "HAVE YOU EVER…?" "YES, I DID"? ANSWER WITH THE SAME HELPER ==================== */
  {
    "id": "mystery-yes-i-have",
    "number": 139,
    "title": "\"Have You Ever…?\" \"Yes, I Did\"? Answer With the Same Helper",
    "jaTitle": "「Have you ever…?」に「Yes, I did」？ 答えは同じ助動詞で",
    "emoji": "🙋",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "Have you ever seen snow? / Yes, I did.",
    "situation": "The ALT asks the class about snow. A student answers quickly.",
    "mysteryQuestion": "The student did see snow… so why is \"Yes, I did\" a mismatch?",
    "contextDescription": "English short answers echo the helper word in the question: Do you…? → Yes, I do. Did you…? → Yes, I did. Have you…? → Yes, I have.",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "Look at the first word of the question and give it back.",
    "learnerExplanation": "The question starts with \"Have\", so the short answer is \"Yes, I have.\" or \"No, I haven’t.\" / \"No, I never have.\" Then add a past-tense story with the details: \"Yes, I have. I saw it in Hokkaido last year.\"",
    "elementaryExplanation": "Give back the helper: HAVE you…? → Yes, I HAVE. 🔁",
    "visualPattern": {
      "label": "Echo the helper",
      "tiles": [
        {
          "text": "Have you…?",
          "role": "onset"
        },
        {
          "text": "Yes, I have.",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "Have you …? には Yes, I have. / No, I haven’t. で答えます。そのあと過去形でくわしく話すと自然。「Yes, I have. I saw it in Hokkaido.」",
    "linguisticExplanation": "English short answers are elliptical VPs that retain the operator of the question (operator echo); \"did\" is a mismatching operator for a perfect question, though speakers often switch to the past when adding a time (\"Yes, I did, last year\").",
    "naturalAlternatives": [
      {
        "phrase": "Yes, I have. I saw it in Hokkaido.",
        "note": "Echo + past detail."
      },
      {
        "phrase": "No, I haven’t.",
        "note": "Negative echo."
      },
      {
        "phrase": "No, never.",
        "note": "Short and natural."
      }
    ],
    "whenOriginalIsCorrect": [
      "In fast speech people sometimes answer \"Yes, I did, last winter\" because the time word moves to the past."
    ],
    "exceptionsAndVariations": [
      "Has she…? → Yes, she has."
    ],
    "thinkPrompt": "\"Have you finished your lunch?\" Answer yes:",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "Yes, I do.",
        "isBest": false,
        "verdictNote": "\"Do\" doesn’t match \"Have you…?\"."
      },
      {
        "id": "a1",
        "label": "Yes, I have.",
        "isBest": true,
        "verdictNote": "Yes: echo \"have\"."
      }
    ],
    "transferPrompt": "\"Has your brother been to Tokyo?\" Answer no:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "No, he hasn’t.",
        "isBest": true,
        "verdictNote": "Right: has → hasn’t."
      },
      {
        "id": "t2",
        "label": "No, he didn’t.",
        "isBest": false,
        "verdictNote": "Match the helper: has → hasn’t."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-have-ever-never",
      "mystery-are-you-like"
    ],
    "relatedSkillIds": [
      "skill-asking-questions",
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u1",
        "reason": "NH3 Unit 1: Have you ever…? — Yes, I have. / No, I haven’t."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (short answers)",
      "English Folder: Does anyone / Has anyone"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "Does anyone /Has anyone (Inference from baa baa black sheep” have you any wool ?“)",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Echo ball: the teacher throws a ball with a question; the catcher must echo the helper (\"Yes, I have!\") before throwing it on."
  },
  /* ==================== #140: "I KNOW HIM SINCE CHILDHOOD"? STATUE VERBS IN THE PERFECT ==================== */
  {
    "id": "mystery-known-since",
    "number": 140,
    "title": "\"I Know Him Since Childhood\"? Statue Verbs in the Perfect",
    "jaTitle": "「I know him since childhood」？ 状態動詞と現在完了",
    "emoji": "🤝",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I know Ken since we were five.",
    "situation": "Riko introduces her best friend in a speech.",
    "mysteryQuestion": "Japanese 「5歳のときから知っている」 uses the present. Why does English need \"have known\"?",
    "contextDescription": "\"Since\" links a past starting point to NOW, so the verb must reach from then to now: the present perfect. State verbs (know, like, have, be) use the simple perfect, not \"have been -ing\".",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "\"Since\" builds a bridge from the past to now. Which tense is a bridge?",
    "learnerExplanation": "\"I’ve known Ken since we were five.\" \"I’ve had this bike for three years.\" \"She’s been my teacher since April.\" The present tense alone can’t stretch back to the past, and state verbs don’t take -ing, so the simple present perfect is the answer.",
    "elementaryExplanation": "SINCE / FOR + state → have + known / had / been: \"I’ve known him since I was five.\" 🤝",
    "visualPattern": {
      "label": "Bridge from then to now",
      "tiles": [
        {
          "text": "since we were five",
          "role": "onset"
        },
        {
          "text": "have known",
          "role": "stress"
        },
        {
          "text": "now",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "since・for で「今まで続いている状態」は現在完了。know / have / be などの状態動詞は have been -ing ではなく「have known」「have had」「have been」。",
    "linguisticExplanation": "Durative \"since\" requires a reference interval ending at speech time, which the present tense alone cannot supply in English (unlike Japanese -te iru, German \"seit\" + present); stative predicates resist the progressive, so the universal perfect is simple.",
    "naturalAlternatives": [
      {
        "phrase": "I’ve known Ken since we were five.",
        "note": "State + since."
      },
      {
        "phrase": "We’ve had our dog for ten years.",
        "note": "State + for."
      },
      {
        "phrase": "She’s been sick since Monday.",
        "note": "be + since."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never with \"since\" in standard English."
    ],
    "exceptionsAndVariations": [
      "German and French use the present here (\"Ich kenne ihn seit…\"), so many European learners make this mistake too."
    ],
    "thinkPrompt": "Choose the natural sentence.",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "We are friends since kindergarten.",
        "isBest": false,
        "verdictNote": "\"Since\" needs the bridge tense."
      },
      {
        "id": "a1",
        "label": "We’ve been friends since kindergarten.",
        "isBest": true,
        "verdictNote": "Yes: since → present perfect."
      }
    ],
    "transferPrompt": "You got your phone two years ago and still use it:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I’ve had this phone for two years.",
        "isBest": true,
        "verdictNote": "Right: \"have\" (own) is a state verb."
      },
      {
        "id": "t2",
        "label": "I’ve been having this phone for two years.",
        "isBest": false,
        "verdictNote": "\"Have\" meaning own doesn’t take -ing."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-been-waiting",
      "mystery-stative-im-knowing",
      "mystery-since-vs-for"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2: continuation with state verbs (have known / have been)."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (since)",
      "English Folder: 'Miss': Stative Verbs in Modern English"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "'Miss': Stative Verbs in Modern English",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Friendship timeline: students draw a line from when they met a friend to now and write \"I’ve known ___ since…\"."
  },
  /* ==================== #141: "SHE HAS HAD A FEVER": WHY TWO "HAD"S? ==================== */
  {
    "id": "mystery-has-had",
    "number": 141,
    "title": "\"She Has Had a Fever\": Why Two \"Had\"s?",
    "jaTitle": "「has had」：なぜ had が2つ？",
    "emoji": "🤒",
    "theme": "Tense & Time",
    "explorerCategory": "Word Secrets",
    "gradeLevel": "Junior High",
    "challengeKind": "exception_hunt",
    "originalExpression": "My daughter has had a fever since last night.",
    "situation": "A parent calls the school office in the morning.",
    "mysteryQuestion": "\"Has had\" looks like a typing mistake. Is it really correct?",
    "contextDescription": "The first \"has\" is the helper of the present perfect. The second \"had\" is the past participle of the main verb \"have\" (have a fever). Every verb has a past participle, even \"have\" itself!",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Pattern: has + past participle. What is the past participle of \"have\"?",
    "learnerExplanation": "Present perfect = have/has + past participle. For \"eat\" → has eaten. For \"have\" (have a fever, have lunch, have a dog) → has had. So \"She has had a fever since last night\" = she got a fever last night and still has it. Even \"I have had lunch\" is normal!",
    "elementaryExplanation": "HAS (helper) + HAD (the verb \"have\") = has had 🤒. It’s not a mistake!",
    "visualPattern": {
      "label": "Helper + main verb",
      "tiles": [
        {
          "text": "has (helper)",
          "role": "stress"
        },
        {
          "text": "had (have → had)",
          "role": "rime"
        },
        {
          "text": "a fever",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "has had の has は現在完了の助動詞、had は動詞 have（持つ・〜がある）の過去分詞。「has had a fever」で「昨夜からずっと熱がある」。まちがいではありません。",
    "linguisticExplanation": "The perfect auxiliary \"have\" selects a past-participle complement; lexical \"have\" has the participle \"had\", yielding the homophonous sequence has had. Similar doubling: \"had had\" (past perfect of have).",
    "naturalAlternatives": [
      {
        "phrase": "I’ve had a headache all day.",
        "note": "have + had."
      },
      {
        "phrase": "We’ve had snow since Monday.",
        "note": "Weather."
      },
      {
        "phrase": "He had had breakfast before he left.",
        "note": "Past perfect: had had!"
      }
    ],
    "whenOriginalIsCorrect": [
      "Perfectly correct and common."
    ],
    "exceptionsAndVariations": [
      "British English often says \"She’s got a fever\" for the present state."
    ],
    "thinkPrompt": "Is \"I have had enough\" correct?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "Yes: have (helper) + had (verb).",
        "isBest": true,
        "verdictNote": "Yes! It means \"That’s enough for me\"."
      },
      {
        "id": "a2",
        "label": "No: it should be \"I have have enough\".",
        "isBest": false,
        "verdictNote": "The past participle of \"have\" is \"had\"."
      }
    ],
    "transferPrompt": "You got a cold three days ago and still have it:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I have a cold for three days.",
        "isBest": false,
        "verdictNote": "\"For three days\" up to now needs the perfect."
      },
      {
        "id": "t1",
        "label": "I’ve had a cold for three days.",
        "isBest": true,
        "verdictNote": "Right: still going → have had."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-known-since",
      "mystery-lived-vs-have-lived"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2: present perfect for continuation."
      }
    ],
    "sources": [
      "English Folder: (Jeraldine) My daughter has had a high fever since last night.",
      "Swan: Practical English Usage (have)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "(Jeraldine)My daughter has had a high fever since last night.",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Double-word hunt: students find \"has had\" or \"had had\" in a short story and explain each word’s job."
  },
  /* ==================== #142: "I HAVEN’T SEEN HIM SINCE MONDAY": WHEN WAS THE LAST TIME? ==================== */
  {
    "id": "mystery-havent-seen-since",
    "number": 142,
    "title": "\"I Haven’t Seen Him Since Monday\": When Was the Last Time?",
    "jaTitle": "「I haven’t seen him since Monday」：最後に会ったのはいつ？",
    "emoji": "👀",
    "theme": "Tense & Time",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "I haven’t seen Ken since Monday.",
    "situation": "It’s Friday. Yui is worried about her classmate.",
    "mysteryQuestion": "\"Haven’t seen… since Monday.\" Did Yui see Ken on Monday or not?",
    "contextDescription": "Negative + since points to the LAST time something happened. \"I haven’t seen him since Monday\" = I saw him on Monday, and not after that.",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "The since-day is the last time it happened.",
    "learnerExplanation": "Yes, Yui saw Ken on Monday. From Monday to now (Friday): no Ken. Compare: \"It’s been a long time since I last saw you!\" \"I haven’t eaten since breakfast\" (breakfast was the last meal).",
    "elementaryExplanation": "HAVEN’T … SINCE MONDAY = last time: Monday. After that: none 👀.",
    "visualPattern": {
      "label": "Last time → now",
      "tiles": [
        {
          "text": "saw him Monday",
          "role": "onset"
        },
        {
          "text": "haven’t seen since",
          "role": "schwa"
        },
        {
          "text": "Friday (now)",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「haven’t seen him since Monday」は「月曜日に会ったのが最後で、それ以来会っていない」。否定＋since は「最後に〜したとき」を表します。",
    "linguisticExplanation": "Negated continuative perfects with since-adverbials assert that no event of the type occurs in the interval from the since-point to speech time; the since-point itself is implicated to contain the last event.",
    "naturalAlternatives": [
      {
        "phrase": "I haven’t eaten since breakfast.",
        "note": "Breakfast = last meal."
      },
      {
        "phrase": "It’s been ages since we met!",
        "note": "Long time, no see."
      },
      {
        "phrase": "When did you last see him?",
        "note": "Asking the last time."
      }
    ],
    "whenOriginalIsCorrect": [
      "Natural and common."
    ],
    "exceptionsAndVariations": [
      "\"I haven’t seen him for four days\" means the same, counting the days."
    ],
    "thinkPrompt": "\"I haven’t played the piano since I was ten.\" Do you play now?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "No: I stopped when I was ten.",
        "isBest": true,
        "verdictNote": "Yes: ten = the last time."
      },
      {
        "id": "a2",
        "label": "Yes: I started when I was ten.",
        "isBest": false,
        "verdictNote": "That would be \"I’ve played the piano since I was ten.\""
      }
    ],
    "transferPrompt": "Your last meal was breakfast. It’s 4 p.m. Say:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I didn’t eat since breakfast.",
        "isBest": false,
        "verdictNote": "\"Since\" needs the present perfect."
      },
      {
        "id": "t1",
        "label": "I haven’t eaten since breakfast.",
        "isBest": true,
        "verdictNote": "Right: up to now → haven’t eaten."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-since-vs-for",
      "mystery-known-since"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2: since / for with the present perfect, including negatives."
      }
    ],
    "sources": [
      "English Folder: I have not seen him since yesterday (Claude)",
      "Swan: Practical English Usage (since)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "I have not seen him since yesterday (Claude)",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "\"It’s been ages!\" role play: two old friends meet and use \"I haven’t ___ since…\" to catch up."
  },
  /* ==================== #143: "KEN HAS WON!" WHY NEWS STARTS WITH THE PRESENT PERFECT ==================== */
  {
    "id": "mystery-hot-news-perfect",
    "number": 143,
    "title": "\"Ken Has Won!\" Why News Starts With the Present Perfect",
    "jaTitle": "「Ken has won!」ニュースは現在完了で始まる",
    "emoji": "📰",
    "theme": "Tense & Time",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "Big news! Ken has won the speech contest. He gave his speech at 2 p.m.",
    "situation": "A school announcement on the speaker.",
    "mysteryQuestion": "The announcement starts with \"has won\" but then changes to \"gave\". Why switch tenses?",
    "contextDescription": "News first tells WHAT happened and why it matters now (present perfect: \"has won\"). Then the details with times and places come in the simple past (\"gave\", \"at 2 p.m.\").",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Headline first (no time), details later (with time).",
    "learnerExplanation": "\"Ken has won!\" = fresh news, important now 🎉. \"He gave his speech at 2 p.m.\" = a detail with a finished time. TV news and messages work the same way: \"There has been an earthquake. It happened at 6:15.\"",
    "elementaryExplanation": "NEWS headline → has + done 📰. Details with times → past ⏰.",
    "visualPattern": {
      "label": "Headline, then story",
      "tiles": [
        {
          "text": "has won (news)",
          "role": "stress"
        },
        {
          "text": "gave … at 2 (detail)",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "ニュースはまず現在完了で「何が起きたか（今に関係あること）」を伝え、くわしい時間や場所は過去形で続けます。",
    "linguisticExplanation": "The \"hot news\" perfect introduces a new topic as currently relevant; once the event is established as a definite past event, subsequent clauses switch to the simple past (McCawley 1971; tense switching in news discourse).",
    "naturalAlternatives": [
      {
        "phrase": "Guess what? I’ve passed the test!",
        "note": "Fresh news."
      },
      {
        "phrase": "I took it last Friday.",
        "note": "Detail with time: past."
      },
      {
        "phrase": "Oh no, I’ve broken my glasses!",
        "note": "Fresh bad news."
      }
    ],
    "whenOriginalIsCorrect": [
      "Natural: this is how English news works."
    ],
    "exceptionsAndVariations": [
      "American English often uses the past for news too: \"Ken won!\""
    ],
    "thinkPrompt": "You have exciting news for your family. Start with:",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "I’ve made the soccer team yesterday!",
        "isBest": false,
        "verdictNote": "With \"yesterday\" use the past: \"I made the team yesterday.\""
      },
      {
        "id": "a1",
        "label": "I’ve made the soccer team!",
        "isBest": true,
        "verdictNote": "Yes: news, no time word."
      }
    ],
    "transferPrompt": "Continue the news with a detail:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "The coach told me after practice.",
        "isBest": true,
        "verdictNote": "Right: details with time → past."
      },
      {
        "id": "t2",
        "label": "The coach has told me after practice.",
        "isBest": false,
        "verdictNote": "\"After practice\" is a finished time → past."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-lost-key-present-perfect",
      "mystery-already-yet-just"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect",
      "skill-reasons-presentations"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2: present perfect for results and news."
      }
    ],
    "sources": [
      "McCawley (1971) on the hot-news perfect",
      "English Folder: The Persistence of Result"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "The Persistence of Result",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "School news show: groups write a 3-line news report: headline with \"has/have\", two details in the past. Read it like TV news!"
  },
  /* ==================== #144: "WHEN I ARRIVED, THE TRAIN HAD LEFT": ONE STEP FURTHER BACK ==================== */
  {
    "id": "mystery-train-had-left",
    "number": 144,
    "title": "\"When I Arrived, the Train Had Left\": One Step Further Back",
    "jaTitle": "「When I arrived, the train had left」：過去のさらに前",
    "emoji": "🚉",
    "theme": "Tense & Time",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "When I arrived, the train left. / When I arrived, the train had left.",
    "situation": "Sho tells his friend about a bad morning.",
    "mysteryQuestion": "In one sentence Sho sees the train leave. In the other he sees only an empty platform. Which is which?",
    "contextDescription": "The past perfect (had + past participle) is the \"past of the past\": it puts one event before another past event. Without it, the events happen one after the other.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "\"Had left\" happened BEFORE \"arrived\".",
    "learnerExplanation": "\"When I arrived, the train left\" = I arrived, then it left (I saw it go 👋). \"When I arrived, the train had left\" = it was already gone before I got there (empty platform 😩). It’s the present perfect moved one step into the past.",
    "elementaryExplanation": "HAD + done = earlier than another past thing ⏪⏪. \"The train had left\" = gone before I came.",
    "visualPattern": {
      "label": "Before the past",
      "tiles": [
        {
          "text": "train had left",
          "role": "onset"
        },
        {
          "text": "I arrived",
          "role": "stress"
        },
        {
          "text": "now",
          "role": "schwa"
        }
      ]
    },
    "jaSummary": "過去完了（had＋過去分詞）は「過去のある時点よりさらに前」。「When I arrived, the train had left.」＝着いたときには電車はもう出ていた。",
    "linguisticExplanation": "The past perfect places event time before a past reference time (Reichenbach E < R < S). With \"when\"-clauses, simple past + simple past yields sequence or overlap; past perfect forces anteriority. It is the past analogue of the present perfect.",
    "naturalAlternatives": [
      {
        "phrase": "By the time we got there, the movie had started.",
        "note": "Started before we arrived."
      },
      {
        "phrase": "I had never seen snow before I went to Hokkaido.",
        "note": "Experience up to a past point."
      },
      {
        "phrase": "In 2018 a ticket cost 5 dollars, but by 2020 the price had risen.",
        "note": "Change up to a past time."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct; they tell different stories.",
      "With \"after\" or \"before\", the order is already clear, so the past is fine: \"After the train left, I arrived.\""
    ],
    "exceptionsAndVariations": [
      "NH teaches the present perfect; the past perfect is a natural next step for strong students."
    ],
    "thinkPrompt": "\"When the teacher came in, we had cleaned the room.\" Was the room clean when she came in?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "Yes, we cleaned it before she came.",
        "isBest": true,
        "verdictNote": "Yes: \"had cleaned\" = earlier."
      },
      {
        "id": "a2",
        "label": "No, we started cleaning after she came.",
        "isBest": false,
        "verdictNote": "\"Had cleaned\" puts the cleaning first."
      }
    ],
    "transferPrompt": "You saw a famous movie for the first time last year. Before that, never. Say:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I have never seen it before last year.",
        "isBest": false,
        "verdictNote": "\"Before last year\" is a past point, so use \"had\"."
      },
      {
        "id": "t1",
        "label": "I had never seen it before last year.",
        "isBest": true,
        "verdictNote": "Right: experience up to a past point → had."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-lost-key-present-perfect",
      "mystery-was-eating-when"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "Extension after NH3 Unit 2: the present perfect moved one step into the past."
      }
    ],
    "sources": [
      "Reichenbach (1947) Elements of Symbolic Logic",
      "English Folder: In 2018, a ticket cost $5, but by 2020, the price had risen to $7.5."
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "The Past Perfect Tense",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Story order: the teacher reads a two-event sentence; students put two picture cards in order. \"Had\" means the card goes first!"
  },
  /* ==================== #145: "I AM FINISHED" OR "I HAVE FINISHED"? BOTH ARE DONE! ==================== */
  {
    "id": "mystery-i-am-finished",
    "number": 145,
    "title": "\"I Am Finished\" or \"I Have Finished\"? Both Are Done!",
    "jaTitle": "「I am finished」と「I have finished」：どちらも「終わった」",
    "emoji": "✅",
    "theme": "Tense & Time",
    "explorerCategory": "Exceptions & Surprises",
    "gradeLevel": "Junior High",
    "challengeKind": "exception_hunt",
    "originalExpression": "I am finished. / I have finished.",
    "situation": "A student hands in a test and says \"I’m finished!\" The JTE wonders if it should be \"I have finished\".",
    "mysteryQuestion": "\"Am finished\" looks like the passive. Is it wrong?",
    "contextDescription": "\"Finished\" can be an adjective meaning \"done\" (I’m done / I’m finished), like \"I’m ready\". \"I have finished\" is the present perfect action. Both are natural; the adjective form is very common in speech.",
    "usageVerdict": "formal_vs_informal",
    "clueHint": "Is \"finished\" an action here, or a state, like \"ready\"?",
    "learnerExplanation": "\"I’m finished!\" = I’m in a done state (= I’m done ✅). \"I’ve finished my homework\" = I completed the action, and you can add what you finished. With an object, use the perfect: \"I have finished the test\" (not \"I am finished the test\").",
    "elementaryExplanation": "I’M FINISHED = I’m done ✅. I’VE FINISHED + something = I completed it.",
    "visualPattern": {
      "label": "State vs. action",
      "tiles": [
        {
          "text": "I’m finished (= done)",
          "role": "rime"
        },
        {
          "text": "I’ve finished the test",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "「I’m finished.」は形容詞として「終わった状態（= I’m done）」でよく使われます。「I have finished the test.」は現在完了の動作。目的語があるときは have finished を使います。",
    "linguisticExplanation": "\"Finished\" in \"I am finished\" is a resultative adjectival participle (cf. \"I am done\", \"gone\"), historically related to the old be-perfect of change-of-state verbs (\"He is come\"). It cannot take a direct object.",
    "naturalAlternatives": [
      {
        "phrase": "I’m finished! Can I go?",
        "note": "Done state."
      },
      {
        "phrase": "I’ve finished my homework.",
        "note": "Perfect + object."
      },
      {
        "phrase": "Are you done?",
        "note": "Very common in speech."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct.",
      "\"Are you finished with the scissors?\" = are you done using them?"
    ],
    "exceptionsAndVariations": [
      "\"You’re finished!\" can also mean \"You’re in big trouble!\" in movies."
    ],
    "thinkPrompt": "Which sentence is NOT natural?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "I am finished my lunch.",
        "isBest": true,
        "verdictNote": "Yes: \"am finished\" can’t take an object. Use \"have finished\" or \"I’m done with my lunch.\""
      },
      {
        "id": "a2",
        "label": "I have finished my lunch.",
        "isBest": false,
        "verdictNote": "This one is fine: perfect + object."
      }
    ],
    "transferPrompt": "You put your pencil down after a quiz. Say quickly:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I’m doing!",
        "isBest": false,
        "verdictNote": "\"I’m doing\" means you’re still working."
      },
      {
        "id": "t1",
        "label": "I’m done!",
        "isBest": true,
        "verdictNote": "Right: done = finished state."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-lost-key-present-perfect",
      "mystery-window-was-broken"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect",
      "skill-everyday-dialogues"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u2",
        "reason": "NH3 Unit 2: present perfect for completed actions (already / just)."
      }
    ],
    "sources": [
      "English Folder: I am finished /I have finished",
      "Swan: Practical English Usage (finished)"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "I am finished /I have finished",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Done signals: after each task students say \"I’m done!\" or \"I’ve finished the ___!\" with the thing they finished."
  },
  /* ==================== #146: "I’VE GOT A COLD": A PERFECT THAT MEANS "HAVE" ==================== */
  {
    "id": "mystery-have-got",
    "number": 146,
    "title": "\"I’ve Got a Cold\": A Perfect That Means \"Have\"",
    "jaTitle": "「I’ve got a cold」：現在完了なのに「持っている」",
    "emoji": "🤧",
    "theme": "Tense & Time",
    "explorerCategory": "Exceptions & Surprises",
    "gradeLevel": "Junior High",
    "challengeKind": "exception_hunt",
    "originalExpression": "I’ve got a cold. / I’ve got two brothers.",
    "situation": "In a British TV show, a character says \"I’ve got two brothers.\"",
    "mysteryQuestion": "\"Have got\" looks like a present perfect (got = received). Did he just receive two brothers?!",
    "contextDescription": "\"Have got\" is a special everyday phrase that simply means \"have\" (own, have a feature or illness). It looks like the perfect but works like the present, especially in British English.",
    "usageVerdict": "regional_variation",
    "clueHint": "Swap \"have got\" for \"have\". Does the meaning change?",
    "learnerExplanation": "\"I’ve got two brothers\" = \"I have two brothers\". \"I’ve got a cold\" = \"I have a cold\". \"Have you got a pen?\" = \"Do you have a pen?\" It’s very common in conversation; American English also says \"I’ve got to go\" (= I have to go). In tests, \"I have\" is always safe.",
    "elementaryExplanation": "HAVE GOT = HAVE 🤧 \"I’ve got a cold\" = \"I have a cold\".",
    "visualPattern": {
      "label": "Looks perfect, means have",
      "tiles": [
        {
          "text": "I’ve got",
          "role": "stress"
        },
        {
          "text": "= I have",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「have got」は「have（持っている）」と同じ意味の会話表現（特にイギリス英語）。「I’ve got a cold.」＝「I have a cold.」現在完了の「手に入れた」ではありません。",
    "linguisticExplanation": "\"Have got\" is a grammaticalized stative possessive, historically a perfect of \"get\" (have obtained → have). It has no non-finite forms (*to have got a car) and is more frequent in British conversation (Biber et al.); \"have got to\" = \"have to\".",
    "naturalAlternatives": [
      {
        "phrase": "Have you got a pencil?",
        "note": "British: do you have…?"
      },
      {
        "phrase": "Do you have a pencil?",
        "note": "American / tests."
      },
      {
        "phrase": "I’ve got to go now.",
        "note": "have got to = have to."
      }
    ],
    "whenOriginalIsCorrect": [
      "Perfectly natural in conversation.",
      "It can also be a real perfect: \"I’ve got a letter from Mai\" (I received one)."
    ],
    "exceptionsAndVariations": [
      "American English: \"I’ve gotten better at math\" (gotten = become / received)."
    ],
    "thinkPrompt": "\"Have you got any brothers or sisters?\" Which answer fits?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "Yes, I’ve got one sister.",
        "isBest": true,
        "verdictNote": "Yes: have got = have."
      },
      {
        "id": "a2",
        "label": "Yes, I got one sister yesterday.",
        "isBest": false,
        "verdictNote": "Nobody gets a sister yesterday!"
      }
    ],
    "transferPrompt": "Which means the same as \"I have a headache\"?",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I’ve been a headache.",
        "isBest": false,
        "verdictNote": "\"I’ve been a headache\" means you were annoying!"
      },
      {
        "id": "t1",
        "label": "I’ve got a headache.",
        "isBest": true,
        "verdictNote": "Right: have got = have."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-has-had",
      "mystery-uk-vs-us-pronunciation"
    ],
    "relatedSkillIds": [
      "skill-everyday-dialogues"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u1",
        "reason": "Seen alongside NH3 Unit 1 perfect forms in British-English listening."
      }
    ],
    "sources": [
      "English Folder: 'Have Got' in English",
      "Biber et al.: Longman Grammar of Spoken and Written English (have got)"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "'Have Got' in English",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "UK or US? Read short dialogues; students guess where the speaker is from by \"have got\" vs \"have\"."
  },
  /* ==================== #147: SEE, LOOK AT, WATCH: OPEN EYES, POINTED EYES, FOLLOWING EYES ==================== */
  {
    "id": "mystery-see-look-watch",
    "number": 147,
    "title": "See, Look At, Watch: Open Eyes, Pointed Eyes, Following Eyes",
    "jaTitle": "see・look at・watch：見えている／目を向ける／じっと見続ける",
    "emoji": "👁️",
    "theme": "Collocations & Verbs",
    "explorerCategory": "Word Secrets",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "I saw a bird. / Look at the bird! / We watched the birds for an hour.",
    "situation": "A nature walk with the class.",
    "mysteryQuestion": "All three are 見る. How do English speakers choose?",
    "contextDescription": "SEE = it comes into your eyes (no effort). LOOK AT = you point your eyes at something still. WATCH = you follow something that moves or changes, for a while (TV, a game, birds flying).",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Did it just appear? Did you point your eyes? Did you follow it over time?",
    "learnerExplanation": "\"I saw a rainbow\" (it came into my eyes). \"Look at this photo!\" (point your eyes). \"We watched a soccer game\" (followed moving action). So: watch TV, watch a movie (but \"see a movie\" at the cinema is common too), look at a picture, see the doctor (= meet).",
    "elementaryExplanation": "SEE 👁️ = it comes to your eyes. LOOK AT 👉 = point your eyes. WATCH 📺 = follow the action.",
    "visualPattern": {
      "label": "Three ways of seeing",
      "tiles": [
        {
          "text": "see (comes in)",
          "role": "onset"
        },
        {
          "text": "look at (point)",
          "role": "stress"
        },
        {
          "text": "watch (follow)",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "see は「自然に見える」、look at は「目を向けて見る（止まっているもの）」、watch は「動くものを（しばらく）見続ける」。watch TV, look at a picture, see a rainbow。",
    "linguisticExplanation": "Perception verbs differ in agentivity and aspect: \"see\" is a stative/achievement experiencer verb; \"look (at)\" is an agentive activity directed at a target; \"watch\" is an agentive activity tracking a dynamic stimulus over time (cf. hear/listen).",
    "naturalAlternatives": [
      {
        "phrase": "Did you see the fireworks?",
        "note": "Experience."
      },
      {
        "phrase": "Look at the board, please.",
        "note": "Point your eyes."
      },
      {
        "phrase": "I watched the baseball game on TV.",
        "note": "Follow the action."
      }
    ],
    "whenOriginalIsCorrect": [
      "All three are correct in the right situation."
    ],
    "exceptionsAndVariations": [
      "\"See a movie\" (cinema) and \"watch a movie\" (TV/home) are both common."
    ],
    "thinkPrompt": "Your teacher points at a map. She says:",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "Watch the map.",
        "isBest": false,
        "verdictNote": "A map doesn’t move, so \"look at\"."
      },
      {
        "id": "a1",
        "label": "Look at the map.",
        "isBest": true,
        "verdictNote": "Yes: point your eyes at something still."
      }
    ],
    "transferPrompt": "Last night you followed a whole soccer match on TV:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I watched a soccer match.",
        "isBest": true,
        "verdictNote": "Right: moving action over time."
      },
      {
        "id": "t2",
        "label": "I looked at a soccer match.",
        "isBest": false,
        "verdictNote": "\"Looked at\" sounds like a quick glance."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-hear-vs-listen"
    ],
    "relatedSkillIds": [
      "skill-collocations"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u3",
        "reason": "NH1 classroom English: Look at… / Watch… / Can you see…?"
      }
    ],
    "sources": [
      "English Folder: See, Look At, Watch",
      "Swan: Practical English Usage (see, look and watch)"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "See,Look At,Watch",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Eye actions: the teacher says a verb; students act: see (eyes open, surprised), look at (point), watch (follow a moving hand)."
  },
  /* ==================== #148: "SPEAK ENGLISH" BUT "TALK WITH FRIENDS": WHAT’S THE DIFFERENCE? ==================== */
  {
    "id": "mystery-speak-vs-talk",
    "number": 148,
    "title": "\"Speak English\" but \"Talk With Friends\": What’s the Difference?",
    "jaTitle": "speak と talk：英語を「話す」と友だちと「話す」",
    "emoji": "🗣️",
    "theme": "Collocations & Verbs",
    "explorerCategory": "Word Secrets",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I can talk English. / I talked with my friends.",
    "situation": "Haruto writes a self-introduction.",
    "mysteryQuestion": "Why is \"talk English\" strange, but \"talk with my friends\" perfect?",
    "contextDescription": "SPEAK focuses on the voice and the language (speak English, speak loudly, speak at a ceremony). TALK focuses on a conversation between people (talk with friends, talk about games).",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "Is it about a language/voice, or about chatting with someone?",
    "learnerExplanation": "Languages → speak: \"I speak Japanese and a little English.\" Chatting → talk: \"We talked about the trip.\" One-way, formal → speak: \"The principal spoke at the ceremony.\" On the phone: \"May I speak to Ms. Ito?\" (polite).",
    "elementaryExplanation": "SPEAK + language 🗣️ (speak English). TALK + with someone 💬 (talk with friends).",
    "visualPattern": {
      "label": "Language or chat",
      "tiles": [
        {
          "text": "speak English",
          "role": "onset"
        },
        {
          "text": "talk with friends",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "言語を話すときは speak（speak English）。だれかとおしゃべりするときは talk（talk with friends, talk about ~）。",
    "linguisticExplanation": "\"Speak\" profiles the act of producing speech and takes language names as objects; \"talk\" is an interactive, typically intransitive verb profiling conversation (with/about PPs). Collocational preferences, not strict rules (cf. \"talk sense\").",
    "naturalAlternatives": [
      {
        "phrase": "Do you speak English?",
        "note": "Language."
      },
      {
        "phrase": "Let’s talk about our weekend.",
        "note": "Conversation."
      },
      {
        "phrase": "Please speak more slowly.",
        "note": "Voice / way of speaking."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Talk English\" is heard in casual speech, but \"speak English\" is standard."
    ],
    "exceptionsAndVariations": [
      "\"We need to talk.\" = a serious conversation."
    ],
    "thinkPrompt": "Which is natural?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "My grandmother talks Chinese.",
        "isBest": false,
        "verdictNote": "Use \"speak\" with a language."
      },
      {
        "id": "a1",
        "label": "My grandmother speaks Chinese.",
        "isBest": true,
        "verdictNote": "Yes: languages → speak."
      }
    ],
    "transferPrompt": "After school you chatted with friends about games:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I talked with my friends about games.",
        "isBest": true,
        "verdictNote": "Right: chatting → talk with."
      },
      {
        "id": "t2",
        "label": "I spoke my friends about games.",
        "isBest": false,
        "verdictNote": "\"Speak\" doesn’t take a person directly."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-told-vs-said",
      "mystery-hear-vs-listen"
    ],
    "relatedSkillIds": [
      "skill-collocations",
      "skill-everyday-dialogues"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u1",
        "reason": "NH1 self-introductions: I speak… / Let’s talk."
      }
    ],
    "sources": [
      "English Folder: 'Speak' and 'Talk'",
      "Swan: Practical English Usage (speak and talk)"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "'Speak' and 'Talk'",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Speak or talk? Bingo: squares show situations (a speech, a phone call, a chat). Students say the right verb to mark the square."
  },
  /* ==================== #149: "DO A MISTAKE"? MAKE BUILDS, DO WORKS ==================== */
  {
    "id": "mystery-make-vs-do",
    "number": 149,
    "title": "\"Do a Mistake\"? Make Builds, Do Works",
    "jaTitle": "「do a mistake」？ make は作る、do は取り組む",
    "emoji": "🛠️",
    "theme": "Collocations & Verbs",
    "explorerCategory": "Word Secrets",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I did a mistake on the test.",
    "situation": "After the test, Sora tells the ALT what happened.",
    "mysteryQuestion": "Both mean する. Why \"make a mistake\" but \"do my homework\"?",
    "contextDescription": "MAKE = create or produce something new (a cake, a mistake, a plan, a noise, friends). DO = carry out an activity or job (homework, the dishes, my best, judo).",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Does something new appear (make), or are you doing a task (do)?",
    "learnerExplanation": "A mistake is something you produce, so: make a mistake. Homework is a task: do my homework. More: make a speech, make a decision, make a wish · do the dishes, do your best, do exercise. Some just need memorising, so learn them as chunks!",
    "elementaryExplanation": "MAKE = something new appears 🛠️ (make a cake, make a mistake). DO = a task ✅ (do homework).",
    "visualPattern": {
      "label": "Create vs. carry out",
      "tiles": [
        {
          "text": "make a mistake",
          "role": "onset"
        },
        {
          "text": "do my homework",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "make は「何かを作り出す」（make a cake, make a mistake, make friends）、do は「作業・活動をする」（do homework, do the dishes, do my best）。チャンクで覚えよう。",
    "linguisticExplanation": "Both are light verbs in many collocations; \"make\" tends to take effected objects (created by the action), \"do\" takes affected or activity objects. The division is historically lexicalized and partly arbitrary, so it is best learned as collocations (Wray 2002).",
    "naturalAlternatives": [
      {
        "phrase": "I made a mistake on the test.",
        "note": "Created an error."
      },
      {
        "phrase": "I did my homework after dinner.",
        "note": "A task."
      },
      {
        "phrase": "I made a new friend at camp.",
        "note": "Make friends."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never \"do a mistake\" in standard English."
    ],
    "exceptionsAndVariations": [
      "\"I can make origami\" (create it) and \"I do origami\" (as a hobby activity) are both fine."
    ],
    "thinkPrompt": "Which is natural?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "Please make your best!",
        "isBest": false,
        "verdictNote": "\"Do your best\" is the fixed chunk."
      },
      {
        "id": "a1",
        "label": "Please do your best!",
        "isBest": true,
        "verdictNote": "Yes: do your best."
      }
    ],
    "transferPrompt": "Before the speech contest, you decided something:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I made a decision.",
        "isBest": true,
        "verdictNote": "Right: make a decision."
      },
      {
        "id": "t2",
        "label": "I did a decision.",
        "isBest": false,
        "verdictNote": "Decisions are made, not done."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-sports-verbs",
      "mystery-chunks-real-fluency"
    ],
    "relatedSkillIds": [
      "skill-collocations"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u1",
        "reason": "NH2 experiences and plans: make plans, do activities."
      }
    ],
    "sources": [
      "English Folder: The Difference Between 'Do' and 'Make'",
      "Wray (2002) Formulaic Language and the Lexicon"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "The Difference Between 'Do' and 'Make'",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Make/Do sort: word cards (a cake, homework, a mistake, the dishes, friends, my best). Teams race to put them under MAKE or DO. Then play Chunk Dominoes!"
  },
  /* ==================== #150: "BRING" OR "TAKE"? IT DEPENDS WHERE THE SPEAKER STANDS ==================== */
  {
    "id": "mystery-bring-vs-take",
    "number": 150,
    "title": "\"Bring\" or \"Take\"? It Depends Where the Speaker Stands",
    "jaTitle": "bring と take：話す人がどこにいるかで決まる",
    "emoji": "📦",
    "theme": "Collocations & Verbs",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "situation_choice",
    "originalExpression": "Please take your recorder to school tomorrow. / Please bring your recorder to school tomorrow.",
    "situation": "The music teacher (at school) and Mom (at home) both remind Aoi about her recorder.",
    "mysteryQuestion": "Same recorder, same school. Why does the teacher say \"bring\" and Mom say \"take\"?",
    "contextDescription": "BRING = move something toward the speaker (here). TAKE = move something away from the speaker (there). Japanese 持ってくる / 持っていく work the same way.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Where is the speaker standing?",
    "learnerExplanation": "The teacher is at school: the recorder comes to her → \"bring it to school\". Mom is at home: the recorder goes away from her → \"take it to school\". Also: \"Can I bring a friend to your party?\" (toward the listener’s place).",
    "elementaryExplanation": "BRING ⬅️ = to HERE (持ってくる). TAKE ➡️ = to THERE (持っていく).",
    "visualPattern": {
      "label": "Toward or away",
      "tiles": [
        {
          "text": "bring → here",
          "role": "rime"
        },
        {
          "text": "take → there",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "bring は話し手（や聞き手）のところへ「持ってくる」、take は話し手から離れて「持っていく」。日本語の「くる／いく」と同じ考え方です。",
    "linguisticExplanation": "Bring/take encode deictic direction relative to the speaker’s (or addressee’s) location, paralleling come/go. Some languages (e.g. Malayalam) encode direction by the actor instead, a common source of L1 transfer.",
    "naturalAlternatives": [
      {
        "phrase": "Bring your textbook next class.",
        "note": "Teacher at school."
      },
      {
        "phrase": "Take an umbrella. It’s going to rain.",
        "note": "Parent at home."
      },
      {
        "phrase": "I’ll bring cake to your party.",
        "note": "Toward the listener."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct; the speaker’s place decides."
    ],
    "exceptionsAndVariations": [
      "In some regions, \"bring\" is used for both directions in casual speech."
    ],
    "thinkPrompt": "You are at home, talking to your little brother leaving for school:",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "Bring your lunch!",
        "isBest": false,
        "verdictNote": "You are at home, so the lunch moves away: take."
      },
      {
        "id": "a1",
        "label": "Take your lunch!",
        "isBest": true,
        "verdictNote": "Yes: it goes away from you."
      }
    ],
    "transferPrompt": "Your friend invites you to a party at her house. You ask:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "Can I bring my sister?",
        "isBest": true,
        "verdictNote": "Right: toward the listener’s place → bring."
      },
      {
        "id": "t2",
        "label": "Can I take my sister?",
        "isBest": false,
        "verdictNote": "\"Take\" sounds like you’re taking her somewhere else."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-borrow-lend"
    ],
    "relatedSkillIds": [
      "skill-collocations",
      "skill-directions-places"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u3",
        "reason": "NH1 school life: bring / take things to school."
      }
    ],
    "sources": [
      "English Folder: “Bring” vs. “Take”",
      "English Folder: Malayalam: Actor-Based Direction"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "“Bring” vs. “Take”",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Play Classroom Courier, then act it out: the speaker stands at the board; students carry an eraser toward (\"bring!\") or away (\"take!\")."
  },
];
