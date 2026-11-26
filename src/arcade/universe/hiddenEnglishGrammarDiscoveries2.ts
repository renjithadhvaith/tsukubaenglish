/* 🔬 Hidden English — Junior High Expansion 2 (Mysteries #109–#132, 26 Nov 2026)
   24 more junior-high mysteries: 8 on conditionals & wishes (if + present, zero vs first, when vs if,
   wish vs hope, the future unreal, were/was, regret, unless) and 16 on core New Horizon grammar
   (3rd-person -s, be/do questions, did + base form, past continuous, there is, SVOC, too…to, gerund verbs,
   superlative in/of, ever/never, want + O + to, participle position, who/which/that, zero relatives,
   -ing/-ed feelings, say/tell). Each one is linked to the New Horizon unit that
   teaches it (g7–g9 unit goals) and to the matching section of Renjith's English Folder notes
   (English_Folder_Complete_Index). Status "needs_linguistic_review" until Renjith checks them in class;
   switch an entry to 'teacher_reviewed' when approved. */

import type { HiddenDiscovery } from './hiddenEnglishData';

export const GRAMMAR_DISCOVERIES_2: readonly HiddenDiscovery[] = [
  /* ==================== #109: "IF IT WILL RAIN"? WHY "IF" DOESN’T WANT "WILL" ==================== */
  {
    "id": "mystery-if-it-rains-not-will",
    "number": 109,
    "title": "\"If It Will Rain\"? Why \"If\" Doesn’t Want \"Will\"",
    "jaTitle": "「If it will rain」？ if のあとに will を使わないわけ",
    "emoji": "☔",
    "theme": "Conditionals & Wishes",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "If it will rain tomorrow, I will stay home.",
    "situation": "Yui is talking about tomorrow’s plans. Tomorrow is the future, so she uses \"will\" twice.",
    "mysteryQuestion": "Tomorrow is the future… so why do English speakers say \"If it rains tomorrow\", not \"If it will rain\"?",
    "contextDescription": "Japanese も「明日雨が降ったら」と、条件の部分は未来の形にしません。English is the same: the \"if\" part is a condition, so it uses the present tense even for the future. Only the result part uses \"will\".",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Split the sentence in two: the \"if\" part (the condition) and the result part. Only one of them gets \"will\".",
    "learnerExplanation": "The \"if\" part sets up a possible situation, like a door you might open. English uses the present tense for it: \"If it rains tomorrow\". The result part tells what will happen after that door opens, so it uses \"will\": \"I will stay home.\" The same rule works for \"when\": \"When I get home, I’ll call you.\"",
    "elementaryExplanation": "IF part = present ☔ \"If it rains\". RESULT part = will 🏠 \"I will stay home.\"",
    "visualPattern": {
      "label": "Condition + result",
      "tiles": [
        {
          "text": "If it rains",
          "role": "onset"
        },
        {
          "text": "→",
          "role": "schwa"
        },
        {
          "text": "I will stay home",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "if のあとは未来のことでも現在形を使います。「If it rains tomorrow, I will stay home.」will を使うのは結果の部分だけ。when も同じです。",
    "linguisticExplanation": "In English adverbial clauses of condition and time, futurity is expressed by the present tense; \"will\" in the main clause carries the prediction. The conditional clause is presupposed as a hypothetical anchor, so modal future marking is redundant there (Quirk et al. §14.); \"if … will\" survives only with volition (\"If you will help me…\") or when the if-clause itself is a prediction.",
    "naturalAlternatives": [
      {
        "phrase": "If it rains tomorrow, I’ll stay home.",
        "note": "Present in the if part."
      },
      {
        "phrase": "When I finish my homework, I’ll play games.",
        "note": "\"When\" follows the same rule."
      },
      {
        "phrase": "I’ll stay home if it rains.",
        "note": "The if part can also come second."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"If you will wait here, I’ll get the teacher.\" Here \"will\" means \"are willing to\" (a polite request).",
      "\"If it will help, I’ll come early.\" The if part is itself a prediction about a result."
    ],
    "exceptionsAndVariations": [
      "Don’t forget the comma when the if part comes first.",
      "Some learners also write \"If it will be sunny\"; the fix is the same: \"If it is sunny\"."
    ],
    "thinkPrompt": "Which sentence would a native speaker say?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "If I have time, I’ll help you.",
        "isBest": true,
        "verdictNote": "Yes! Present tense in the if part."
      },
      {
        "id": "a2",
        "label": "If I will have time, I’ll help you.",
        "isBest": false,
        "verdictNote": "The if part doesn’t take \"will\". Say \"If I have time\"."
      }
    ],
    "transferPrompt": "Finish the sentence naturally: \"When Ken ____ home, we will eat dinner.\"",
    "transferOptions": [
      {
        "id": "t2",
        "label": "will come",
        "isBest": false,
        "verdictNote": "\"When\" + future time still takes the present: \"When Ken comes home\"."
      },
      {
        "id": "t1",
        "label": "comes",
        "isBest": true,
        "verdictNote": "Right: \"when\" works like \"if\": present tense."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-going-to-vs-will",
      "mystery-zero-vs-first-conditional"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive",
      "skill-verbs-time"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u2",
        "reason": "NH2 Unit 2 teaches when / if / because clauses."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (if: tenses)",
      "Quirk et al.: A Comprehensive Grammar of the English Language"
    ],
    "sourceProvenance": {
      "documentTitle": "Conditionals",
      "sectionHeading": "If it rains, I will/would.....",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Weather dice: roll a weather picture, then a plan card. Students say \"If it’s sunny tomorrow, I’ll go to the park.\" Anyone who says \"will\" twice gets a ☔ splash!"
  },
  /* ==================== #110: "IF YOU HEAT ICE, IT MELTS": ALWAYS TRUE, OR JUST TOMORROW? ==================== */
  {
    "id": "mystery-zero-vs-first-conditional",
    "number": 110,
    "title": "\"If You Heat Ice, It Melts\": Always True, or Just Tomorrow?",
    "jaTitle": "「氷を温めると溶ける」：いつも本当？それとも明日だけ？",
    "emoji": "🧊",
    "theme": "Conditionals & Wishes",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "If you heat ice, it melts. / If you study hard, you will pass the test.",
    "situation": "In science class the teacher says the first sentence. In homeroom she says the second one.",
    "mysteryQuestion": "Why is there no \"will\" in the science sentence, but there is one in the test sentence?",
    "contextDescription": "Some \"if\" sentences are always true, like rules of nature or habits. They use the present in BOTH parts (\"zero conditional\"). Others talk about one future situation and use \"will\" in the result (\"first conditional\").",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Is it true every time, for everyone? Or is it about one future day?",
    "learnerExplanation": "\"If you heat ice, it melts\" is a fact: every time, everywhere. Both parts use the present, and \"if\" means almost the same as \"when\". \"If you study hard, you will pass\" is a prediction about one future test, so the result part takes \"will\".",
    "elementaryExplanation": "ALWAYS true 🧊 → present + present. ONE future time 📝 → present + will.",
    "visualPattern": {
      "label": "Two kinds of if",
      "tiles": [
        {
          "text": "fact: present + present",
          "role": "rime"
        },
        {
          "text": "future: present + will",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "いつも本当のこと（自然のきまり・習慣）は両方とも現在形。「If you heat ice, it melts.」これからの一回のことは結果に will。「If you study hard, you will pass.」",
    "linguisticExplanation": "Zero conditionals express generic or habitual dependency (quantification over occasions); \"if\" is near-synonymous with \"whenever\". First conditionals express a predictive dependency for a specific future occasion, with epistemic \"will\" in the apodosis.",
    "naturalAlternatives": [
      {
        "phrase": "If you mix red and white, you get pink.",
        "note": "Always true: zero conditional."
      },
      {
        "phrase": "If I drink coffee at night, I can’t sleep.",
        "note": "A habit: zero conditional."
      },
      {
        "phrase": "If you mix the paint now, it’ll be ready at 3.",
        "note": "One future time: first conditional."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both sentences are correct; they do different jobs.",
      "Scientists and recipes love the zero conditional."
    ],
    "exceptionsAndVariations": [
      "\"If you heat ice, it will melt\" is also fine: it predicts one experiment.",
      "\"When\" can replace \"if\" in most zero conditionals."
    ],
    "thinkPrompt": "Which sentence is a fact that is always true?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "If you drop a ball, it falls.",
        "isBest": true,
        "verdictNote": "Yes: it happens every time."
      },
      {
        "id": "a2",
        "label": "If it’s sunny tomorrow, we’ll have a picnic.",
        "isBest": false,
        "verdictNote": "That’s about one day: a first conditional."
      }
    ],
    "transferPrompt": "Make a habit sentence: \"If I eat too much, I ____ sleepy.\"",
    "transferOptions": [
      {
        "id": "t1",
        "label": "get",
        "isBest": true,
        "verdictNote": "Right: a habit uses the present in both parts."
      },
      {
        "id": "t2",
        "label": "got",
        "isBest": false,
        "verdictNote": "\"Got\" is past. For a habit, use the present."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-if-it-rains-not-will",
      "mystery-present-not-now"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive",
      "skill-present-tense-forms"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u2",
        "reason": "NH2 Unit 2: if clauses for facts, habits and future plans."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (conditionals)",
      "Biber et al.: Longman Grammar of Spoken and Written English"
    ],
    "sourceProvenance": {
      "documentTitle": "Conditionals",
      "sectionHeading": "If it rains, I will/would.....",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Science or Future? The teacher reads an if-sentence; students show 🔬 (always true) or 📅 (one future time) cards."
  },
  /* ==================== #111: "WHEN I GET HOME" VS. "IF I GET HOME": SURE OR MAYBE? ==================== */
  {
    "id": "mystery-when-vs-if-sure",
    "number": 111,
    "title": "\"When I Get Home\" vs. \"If I Get Home\": Sure or Maybe?",
    "jaTitle": "「when」と「if」：かならず？それとも、もしかしたら？",
    "emoji": "🏠",
    "theme": "Conditionals & Wishes",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "When I get home, I’ll call you. / If I get home, I’ll call you.",
    "situation": "Ken is texting his friend after a long hike. He sends one of these two messages.",
    "mysteryQuestion": "One message sounds normal. The other sounds like Ken might be lost in the mountains! Which one?",
    "contextDescription": "Japanese 「〜たら」 covers both. English chooses: \"when\" = I’m sure it will happen; \"if\" = it may or may not happen.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Will Ken get home for sure? Which word shows that?",
    "learnerExplanation": "\"When I get home\" means getting home is certain, only the time is unknown. \"If I get home\" means maybe I won’t get home at all! So use \"when\" for things you expect (when I grow up, when summer comes) and \"if\" for things that are uncertain (if it snows, if I win).",
    "elementaryExplanation": "WHEN = it will happen for sure ✅. IF = maybe ❓.",
    "visualPattern": {
      "label": "Sure vs. maybe",
      "tiles": [
        {
          "text": "when = 100%",
          "role": "rime"
        },
        {
          "text": "if = maybe",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "日本語の「〜たら」は when も if も表せます。when は「かならず起こる（いつかはわからない）」、if は「起こるかどうかわからない」。",
    "linguisticExplanation": "\"When\" presupposes the occurrence of the event (factive temporal anchoring), while \"if\" leaves its truth open (non-factive). Hence \"If I get home\" implicates real doubt; Japanese -tara is neutral between the two readings.",
    "naturalAlternatives": [
      {
        "phrase": "When I grow up, I want to be a doctor.",
        "note": "Growing up is certain."
      },
      {
        "phrase": "If I win the lottery, I’ll buy a castle.",
        "note": "Winning is uncertain."
      },
      {
        "phrase": "When summer vacation starts, let’s go camping.",
        "note": "It will start for sure."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"If I get home\" is right if there is real danger or doubt: a storm, a lost train.",
      "Both are grammatical; the speaker’s certainty decides."
    ],
    "exceptionsAndVariations": [
      "For facts that always happen, \"if\" and \"when\" mean almost the same: \"If/When water boils, it bubbles.\""
    ],
    "thinkPrompt": "\"____ I become a high school student, I’ll join the soccer club.\" Which word fits best?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "When",
        "isBest": true,
        "verdictNote": "Yes: you will become a high school student for sure."
      },
      {
        "id": "a2",
        "label": "If",
        "isBest": false,
        "verdictNote": "\"If\" sounds like you might never become a high school student!"
      }
    ],
    "transferPrompt": "You hope to win the speech contest, but it is not sure. Which sentence fits?",
    "transferOptions": [
      {
        "id": "t2",
        "label": "When I win, I’ll treat everyone to ice cream.",
        "isBest": false,
        "verdictNote": "\"When\" sounds like you already know you’ll win. Confident!"
      },
      {
        "id": "t1",
        "label": "If I win, I’ll treat everyone to ice cream.",
        "isBest": true,
        "verdictNote": "Right: winning is uncertain."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-if-it-rains-not-will"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u2",
        "reason": "NH2 Unit 2 teaches \"when\" and \"if\" clauses side by side."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (if and when)",
      "Leech: Meaning and the English Verb"
    ],
    "sourceProvenance": {
      "documentTitle": "Conditionals",
      "sectionHeading": "Protasis and Apodosis in Conditional Sentences",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Sure or Maybe? Students write a future event on a card. The class decides together: \"when\" (sure) or \"if\" (maybe), then reads it aloud."
  },
  /* ==================== #112: "I WISH I HAVE A DOG"? WISH LOOKS BACK, HOPE LOOKS FORWARD ==================== */
  {
    "id": "mystery-wish-vs-hope",
    "number": 112,
    "title": "\"I Wish I Have a Dog\"? Wish Looks Back, Hope Looks Forward",
    "jaTitle": "「I wish I have a dog」？ wish と hope のちがい",
    "emoji": "🐶",
    "theme": "Conditionals & Wishes",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I wish I have a dog.",
    "situation": "Mai’s apartment doesn’t allow pets. She looks at a puppy video and says the sentence above.",
    "mysteryQuestion": "\"Wish\" means 願う, so why do English speakers say \"I wish I HAD a dog\" with a past form, when it’s about now?",
    "contextDescription": "\"Wish\" is for things that are NOT true and probably can’t come true now. English shows this \"not real\" feeling by stepping back in time: wish + past. \"Hope\" is for things that really might happen, so it keeps the normal tense.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Can Mai have a dog right now? If not, the verb steps back into the past.",
    "learnerExplanation": "\"I wish I had a dog\" = I don’t have one, and I can’t (sad 😢). \"I hope I can have a dog someday\" = it’s possible in the future (hopeful 🙂). After \"wish\", use a past form for now: had, could, were. After \"hope\", use present or will.",
    "elementaryExplanation": "WISH 🌠 = not real now → past form: \"I wish I had…\". HOPE 🌱 = it might happen → \"I hope I can…\".",
    "visualPattern": {
      "label": "Not real vs. possible",
      "tiles": [
        {
          "text": "wish + had (not real)",
          "role": "onset"
        },
        {
          "text": "hope + can (possible)",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "wish は「（今は）ありえないこと」を願う → 動詞を過去形に。「I wish I had a dog.」hope は「本当に起こりそうなこと」→ ふつうの時制。「I hope I can have a dog someday.」",
    "linguisticExplanation": "\"Wish\" selects an irrealis complement: past morphology marks counterfactual distance from the present (remote tense), as in second conditionals. \"Hope\" takes a realis complement whose truth is open, so it keeps present or future tense.",
    "naturalAlternatives": [
      {
        "phrase": "I wish I had a dog.",
        "note": "Not possible now."
      },
      {
        "phrase": "I hope I can have a dog someday.",
        "note": "Possible in the future."
      },
      {
        "phrase": "I wish I could fly.",
        "note": "Impossible: wish + could."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"I wish you a happy birthday\" uses wish + person + thing: a fixed greeting."
    ],
    "exceptionsAndVariations": [
      "\"I wish I was taller\" is common in speech; \"I wish I were taller\" is the textbook and formal form.",
      "\"I hope it rains\" (possible) vs. \"I wish it would rain\" (unlikely, frustrated)."
    ],
    "thinkPrompt": "Ren can’t swim. He says, \"I wish I ____ swim.\"",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "can",
        "isBest": false,
        "verdictNote": "After \"wish\", step back: \"could\"."
      },
      {
        "id": "a1",
        "label": "could",
        "isBest": true,
        "verdictNote": "Yes: wish + could, because he can’t now."
      }
    ],
    "transferPrompt": "Your friend has a test tomorrow and studied hard. What do you say?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "I hope you do well!",
        "isBest": true,
        "verdictNote": "Right: doing well is possible, so \"hope\"."
      },
      {
        "id": "t2",
        "label": "I wish you did well!",
        "isBest": false,
        "verdictNote": "\"I wish you did well\" sounds like you think they did badly!"
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-second-conditional-distance",
      "mystery-were-or-was-if-i"
    ],
    "relatedSkillIds": [
      "skill-preferences-wishes"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u6",
        "reason": "NH3 Unit 6 teaches \"I wish I were / could …\"."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (wish)",
      "Huddleston & Pullum: The Cambridge Grammar of the English Language"
    ],
    "sourceProvenance": {
      "documentTitle": "Conditionals",
      "sectionHeading": "“I Wish” and the Three Conditionals: Are They the Same?”",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Wish or Hope wall: students write one 🌠 wish (impossible now) and one 🌱 hope (possible) on sticky notes and sort them on the board."
  },
  /* ==================== #113: "IF IT RAINS TOMORROW" VS. "IF IT RAINED TOMORROW": HOW LIKELY? ==================== */
  {
    "id": "mystery-if-it-rained-tomorrow",
    "number": 113,
    "title": "\"If It Rains Tomorrow\" vs. \"If It Rained Tomorrow\": How Likely?",
    "jaTitle": "「If it rains tomorrow」と「If it rained tomorrow」：どれくらい起こりそう？",
    "emoji": "🌦️",
    "theme": "Conditionals & Wishes",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "If it rains tomorrow, we’ll cancel. / If it rained tomorrow, we’d cancel.",
    "situation": "Two teachers talk about tomorrow’s sports day. One looks at a cloudy forecast; the other at a sunny one.",
    "mysteryQuestion": "\"Rained\" is past tense, but \"tomorrow\" is the future! How can both be correct?",
    "contextDescription": "English can use the past form for the future to make something feel far away and unlikely. \"If it rains\" = quite possible. \"If it rained\" = I don’t really think it will.",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "The past form doesn’t mean yesterday here. It means \"far from reality\".",
    "learnerExplanation": "\"If it rains tomorrow, we’ll cancel\" = rain is a real possibility (cloudy forecast). \"If it rained tomorrow, we’d cancel\" = rain is unlikely (sunny forecast), but just imagine. The past form + would makes the idea more distant. This is the same \"distance\" as \"If I were a bird\".",
    "elementaryExplanation": "rains + will = it could really happen 🌧️. rained + would = I don’t think so, but just imagine 🌤️.",
    "visualPattern": {
      "label": "Near vs. far",
      "tiles": [
        {
          "text": "rains → will (likely)",
          "role": "rime"
        },
        {
          "text": "rained → would (unlikely)",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "未来のことでも、過去形＋would を使うと「起こりそうにない」気持ちになります。「If it rains」は可能性が高い、「If it rained」は可能性が低い想像。",
    "linguisticExplanation": "Past morphology in a future-referring protasis is modal, not temporal (remote/open conditional distinction, Quirk et al.; \"future unreal conditional\"). The speaker signals lower subjective probability by choosing the remote form.",
    "naturalAlternatives": [
      {
        "phrase": "If it rains tomorrow, we’ll have sports day in the gym.",
        "note": "Likely: open conditional."
      },
      {
        "phrase": "If you won a million yen, what would you buy?",
        "note": "Unlikely: a fun \"imagine\" question."
      },
      {
        "phrase": "If it should rain, …",
        "note": "Formal and very unlikely."
      }
    ],
    "whenOriginalIsCorrect": [
      "Both are correct; choose by how likely you think it is."
    ],
    "exceptionsAndVariations": [
      "\"If it were to rain tomorrow…\" is a formal way to say \"very unlikely\"."
    ],
    "thinkPrompt": "The forecast says 90% sunshine. Which sentence matches the teacher’s feeling?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "If it rained, we’d move inside.",
        "isBest": true,
        "verdictNote": "Yes: rain is unlikely, so the distant form fits."
      },
      {
        "id": "a2",
        "label": "If it rains, we’ll move inside.",
        "isBest": false,
        "verdictNote": "That sounds like rain is a real possibility."
      }
    ],
    "transferPrompt": "A friend asks a fun \"imagine\" question. Which is it?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "If you met a panda, what would you say?",
        "isBest": true,
        "verdictNote": "Right: meeting a panda is unlikely, so \"met … would\"."
      },
      {
        "id": "t2",
        "label": "If you meet a panda, what will you say?",
        "isBest": false,
        "verdictNote": "That sounds like you’re going to the zoo tomorrow!"
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-second-conditional-distance",
      "mystery-if-it-rains-not-will"
    ],
    "relatedSkillIds": [
      "skill-preferences-wishes",
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u6",
        "reason": "NH3 Unit 6 introduces \"If I were / If I had …, I would …\"."
      }
    ],
    "sources": [
      "Quirk et al.: A Comprehensive Grammar of the English Language (open vs. hypothetical conditions)",
      "Swan: Practical English Usage (if: unreal past)"
    ],
    "sourceProvenance": {
      "documentTitle": "Conditionals",
      "sectionHeading": "The Future Unreal Conditional",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Weather report game: show a forecast %. Students choose \"If it rains, we’ll…\" (high %) or \"If it rained, we’d…\" (low %)."
  },
  /* ==================== #114: "IF I WAS YOU" OR "IF I WERE YOU"? TEXTBOOK VS. EVERYDAY TALK ==================== */
  {
    "id": "mystery-were-or-was-if-i",
    "number": 114,
    "title": "\"If I Was You\" or \"If I Were You\"? Textbook vs. Everyday Talk",
    "jaTitle": "「If I was you」と「If I were you」：教科書と日常会話",
    "emoji": "🎭",
    "theme": "Conditionals & Wishes",
    "explorerCategory": "Exceptions & Surprises",
    "gradeLevel": "Junior High",
    "challengeKind": "exception_hunt",
    "originalExpression": "If I was you, I’d take the bus.",
    "situation": "In a movie, a character says \"If I was you…\". The textbook says \"If I were you…\".",
    "mysteryQuestion": "Is the movie wrong? Why does the textbook use \"were\" with \"I\"?",
    "contextDescription": "In imagination sentences, English traditionally uses \"were\" for every person (I were, he were). This special form is called the subjunctive. In casual speech many people say \"was\", but \"were\" is the standard choice, especially in tests and writing.",
    "usageVerdict": "formal_vs_informal",
    "clueHint": "Is the speaker REALLY you? No: it’s imagination. That’s when \"were\" appears.",
    "learnerExplanation": "\"If I were you\" is the classic, correct form for advice and imagination. \"If I was you\" is common in everyday speech, so the movie isn’t \"wrong\", just casual. In class, on tests and in writing, use \"were\". One fixed phrase, \"If I were you, I’d…\", is a great way to give advice.",
    "elementaryExplanation": "Imagine time ✨ → \"were\" for everyone: If I were a cat… If he were here…",
    "visualPattern": {
      "label": "Imagination form",
      "tiles": [
        {
          "text": "If I were …",
          "role": "stress"
        },
        {
          "text": "I’d …",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "想像の if では、主語が I でも he でも were を使うのが基本（仮定法）。会話では was もよく聞きますが、テストや文章では were を使いましょう。",
    "linguisticExplanation": "\"Were\" here is the remnant irrealis (past subjunctive) of \"be\"; the indicative \"was\" is replacing it in informal registers (Biber et al. report \"was\" as frequent in conversation). Prescriptive and formal usage retains \"were\", and fixed \"If I were you\" is highly entrenched.",
    "naturalAlternatives": [
      {
        "phrase": "If I were you, I’d say sorry.",
        "note": "Advice: standard."
      },
      {
        "phrase": "If he were here, he’d help us.",
        "note": "Imagination about another person."
      },
      {
        "phrase": "If I was you, I’d take the bus.",
        "note": "Casual speech: heard often in conversation."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"If I was you\" is accepted in casual speech in the UK and US.",
      "\"If I was late, I’m sorry\" is NOT imagination (maybe I really was late), so \"was\" is the only choice."
    ],
    "exceptionsAndVariations": [
      "\"I wish I were…\" follows the same pattern.",
      "Real past: \"If I was rude yesterday, I apologize.\" (was = maybe it really happened)."
    ],
    "thinkPrompt": "Your friend lost her umbrella. Which advice sentence is best for a test?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "If I were you, I’d ask the office.",
        "isBest": true,
        "verdictNote": "Yes: the classic imagination form."
      },
      {
        "id": "a2",
        "label": "If I am you, I will ask the office.",
        "isBest": false,
        "verdictNote": "You can’t really BE your friend, so use \"were … would\"."
      }
    ],
    "transferPrompt": "Which \"was\" is correct, because it may really have happened?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "If I was too loud yesterday, I’m sorry.",
        "isBest": true,
        "verdictNote": "Right: this is about a real past, not imagination."
      },
      {
        "id": "t2",
        "label": "If I was a bird, I’d fly.",
        "isBest": false,
        "verdictNote": "For imagination, the standard form is \"If I were a bird\"."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-second-conditional-distance",
      "mystery-wish-vs-hope"
    ],
    "relatedSkillIds": [
      "skill-preferences-wishes",
      "skill-register-politeness"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u6",
        "reason": "NH3 Unit 6 teaches \"If I were …\" and \"I wish I were …\"."
      }
    ],
    "sources": [
      "Biber et al.: Longman Grammar of Spoken and Written English (were-subjunctive)",
      "Swan: Practical English Usage (if I were you)"
    ],
    "sourceProvenance": {
      "documentTitle": "Conditionals",
      "sectionHeading": "“If I Were You...”: the Second Conditional to Adolescent Minds",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Advice booth: one student shares a small problem; three classmates give advice starting with \"If I were you, I’d…\". The class picks the best idea."
  },
  /* ==================== #115: "IF I HAD STUDIED…": THE GRAMMAR OF REGRET ==================== */
  {
    "id": "mystery-if-i-had-studied",
    "number": 115,
    "title": "\"If I Had Studied…\": The Grammar of Regret",
    "jaTitle": "「If I had studied…」：後悔の文法",
    "emoji": "😩",
    "theme": "Conditionals & Wishes",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "If I had studied, I would have passed.",
    "situation": "After a test, Taro looks at his score and sighs.",
    "mysteryQuestion": "Did Taro study? Did he pass? The sentence never says \"no\", so how do we know?",
    "contextDescription": "English can imagine a different PAST. To go back in time and change it, the verb steps back twice: had + studied, would have + passed. The real story is always the opposite.",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Imagination sentences are the opposite of reality. Flip both parts.",
    "learnerExplanation": "\"If I had studied, I would have passed\" means: I didn’t study, and I didn’t pass. 😩 It’s about the past, so it uses \"had + past participle\" in the if part and \"would have + past participle\" in the result. It’s the grammar of regret, and also of relief: \"If you hadn’t helped me, I would have been late!\"",
    "elementaryExplanation": "Imagine a different past ⏪: \"If I had…, I would have…\" = but really it didn’t happen.",
    "visualPattern": {
      "label": "Changing the past",
      "tiles": [
        {
          "text": "If I had studied",
          "role": "onset"
        },
        {
          "text": "I would have passed",
          "role": "rime"
        },
        {
          "text": "(real: no study, no pass)",
          "role": "schwa"
        }
      ]
    },
    "jaSummary": "「If I had studied, I would have passed.」は「勉強していたら合格していたのに（実際は勉強せず不合格）」という過去の後悔。実際とは反対のことを言います。",
    "linguisticExplanation": "The third (past counterfactual) conditional combines past perfect in the protasis with modal perfect in the apodosis; double past marking encodes both past time reference and counterfactual distance. Counterfactual implicature: ¬p and ¬q.",
    "naturalAlternatives": [
      {
        "phrase": "If I’d got up earlier, I wouldn’t have missed the bus.",
        "note": "Regret about this morning."
      },
      {
        "phrase": "If you hadn’t called me, I would have overslept!",
        "note": "Relief: thank you!"
      },
      {
        "phrase": "I should have studied more.",
        "note": "Simpler way to show regret."
      }
    ],
    "whenOriginalIsCorrect": [
      "Perfectly natural; you hear \"If I’d known…\" all the time."
    ],
    "exceptionsAndVariations": [
      "In speech, \"had\" and \"would\" both shorten to \"’d\": \"If I’d known, I’d have come.\"",
      "Some speakers say \"If I would have known\" in casual American English; tests expect \"If I had known\"."
    ],
    "thinkPrompt": "\"If it hadn’t rained, we would have gone to the beach.\" What really happened?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "It rained, so we didn’t go.",
        "isBest": true,
        "verdictNote": "Yes: flip both parts to find reality."
      },
      {
        "id": "a2",
        "label": "It didn’t rain, so we went.",
        "isBest": false,
        "verdictNote": "The sentence imagines the opposite of reality."
      }
    ],
    "transferPrompt": "You forgot your friend’s birthday, because you didn’t check the calendar. Which sentence fits?",
    "transferOptions": [
      {
        "id": "t1",
        "label": "If I had checked the calendar, I would have remembered.",
        "isBest": true,
        "verdictNote": "Right: regret about the past."
      },
      {
        "id": "t2",
        "label": "If I check the calendar, I will remember.",
        "isBest": false,
        "verdictNote": "That’s about the future, not about what already happened."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-second-conditional-distance",
      "mystery-were-or-was-if-i"
    ],
    "relatedSkillIds": [
      "skill-preferences-wishes",
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u6",
        "reason": "Extension after NH3 Unit 6 (\"If I were…\"): the same idea moved into the past."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (if: past situations)",
      "Dancygier: Conditionals and Prediction"
    ],
    "sourceProvenance": {
      "documentTitle": "Conditionals",
      "sectionHeading": "Mixed Conditionals: Combining Tenses",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Regret chain: the teacher tells a small disaster story; each student adds \"If I had…, I would have…\" to change it. Then try \"relief\" sentences: \"If you hadn’t…\"."
  },
  /* ==================== #116: "UNLESS" = "IF… NOT": ONE WORD HIDING A "NOT" ==================== */
  {
    "id": "mystery-unless-if-not",
    "number": 116,
    "title": "\"Unless\" = \"If… Not\": One Word Hiding a \"Not\"",
    "jaTitle": "「unless」＝「if … not」：ひとつの単語に not がかくれている",
    "emoji": "🚪",
    "theme": "Conditionals & Wishes",
    "explorerCategory": "Word Secrets",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "You can’t go out unless you finish your homework.",
    "situation": "Mom says this to Sho on Saturday morning.",
    "mysteryQuestion": "There is no \"not\" after \"unless\". So can Sho go out if he finishes his homework?",
    "contextDescription": "\"Unless\" packs \"if … not\" into one word. \"Unless you finish\" = \"if you don’t finish\". Japanese: 「〜しない限り」「〜しなければ」.",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Swap \"unless\" for \"if … don’t\" and read it again.",
    "learnerExplanation": "\"You can’t go out unless you finish your homework\" = \"If you don’t finish your homework, you can’t go out.\" So yes: finish it, and you can go! Be careful not to add another \"not\": \"unless you don’t finish\" is a double negative and confuses everyone.",
    "elementaryExplanation": "UNLESS = IF … NOT 🔑. \"Unless it rains\" = \"If it doesn’t rain\".",
    "visualPattern": {
      "label": "Hidden not",
      "tiles": [
        {
          "text": "unless",
          "role": "stress"
        },
        {
          "text": "= if … not",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "unless は「if … not（〜しなければ）」の意味。「unless you finish」＝「if you don’t finish」。unless のあとに not をつけないように注意。",
    "linguisticExplanation": "\"Unless\" is a negative conditional subordinator, roughly \"except if\"; it introduces the sole condition under which the main clause fails. It resists a second negation and is less natural for counterfactuals (\"Unless I had studied…\" is odd).",
    "naturalAlternatives": [
      {
        "phrase": "We’ll play outside unless it rains.",
        "note": "= if it doesn’t rain."
      },
      {
        "phrase": "Don’t call me unless it’s important.",
        "note": "= only call if it’s important."
      },
      {
        "phrase": "If you don’t hurry, you’ll miss the bus.",
        "note": "Same meaning with \"if … not\"."
      }
    ],
    "whenOriginalIsCorrect": [
      "Natural in speech and writing."
    ],
    "exceptionsAndVariations": [
      "Avoid \"unless … not\": ✗ \"Unless you don’t study\".",
      "For imagination, \"if … not\" is better: \"If I hadn’t studied…\" (not \"unless I had studied\")."
    ],
    "thinkPrompt": "\"We’ll have the picnic unless it rains.\" When is the picnic cancelled?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "When it rains.",
        "isBest": true,
        "verdictNote": "Yes: unless = if it doesn’t rain → picnic; rain → no picnic."
      },
      {
        "id": "a2",
        "label": "When it doesn’t rain.",
        "isBest": false,
        "verdictNote": "Swap it: \"if it doesn’t rain, we’ll have the picnic\"."
      }
    ],
    "transferPrompt": "Which sentence means the same as \"If you don’t practice, you won’t improve\"?",
    "transferOptions": [
      {
        "id": "t2",
        "label": "You won’t improve unless you don’t practice.",
        "isBest": false,
        "verdictNote": "Double negative: unless + don’t confuses the meaning."
      },
      {
        "id": "t1",
        "label": "You won’t improve unless you practice.",
        "isBest": true,
        "verdictNote": "Right: \"unless\" already has the not."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-if-it-rains-not-will",
      "mystery-dont-have-to-vs-must-not"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u2",
        "reason": "Extends NH2 Unit 2 \"if\" clauses."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (unless)",
      "Quirk et al.: A Comprehensive Grammar of the English Language"
    ],
    "sourceProvenance": {
      "documentTitle": "Conditionals",
      "sectionHeading": "Protasis and Apodosis in Conditional Sentences",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Class rules with \"unless\": \"You can’t use your phone unless…\" Groups write three funny but fair rules."
  },
  /* ==================== #117: "HE PLAY SOCCER"? THE LITTLE -S THAT POINTS AT SOMEONE ELSE ==================== */
  {
    "id": "mystery-he-plays-third-person-s",
    "number": 117,
    "title": "\"He Play Soccer\"? The Little -s That Points at Someone Else",
    "jaTitle": "「He play soccer」？ 三単現の -s のひみつ",
    "emoji": "⚽",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "My brother play soccer every day.",
    "situation": "Haru introduces his brother in a speech.",
    "mysteryQuestion": "\"I play\", \"you play\", \"we play\"… so why must it be \"he plays\"?",
    "contextDescription": "In the present tense, English adds -s to the verb when the subject is one other person or thing (he, she, it, Ken, my brother). It is a leftover from Old English, where every person had its own ending. Only this one survived!",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Is the subject \"I\" or \"you\"? Or one other person or thing?",
    "learnerExplanation": "One other person/thing (he, she, it, my brother, the dog) + present tense → verb + s: \"My brother plays soccer.\" With I, you, we, they and plural nouns, no -s. The -s also changes: have → has, go → goes, study → studies.",
    "elementaryExplanation": "HE / SHE / IT 👉 verb + s: He plays. She goes. It has.",
    "visualPattern": {
      "label": "One other person + s",
      "tiles": [
        {
          "text": "my brother",
          "role": "onset"
        },
        {
          "text": "play",
          "role": "vowel"
        },
        {
          "text": "s",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "主語が he / she / it や「1人・1つのもの」（Ken, my brother）で現在形のとき、動詞に -s。have → has、go → goes、study → studies。",
    "linguisticExplanation": "The third-person singular present -s is the sole surviving person-number agreement suffix of the Old English paradigm (-e, -est, -eth, -aþ). It is notoriously late-acquired by L1 and L2 learners because it is redundant (the subject already marks person) and phonologically weak.",
    "naturalAlternatives": [
      {
        "phrase": "My brother plays soccer every day.",
        "note": "One other person: -s."
      },
      {
        "phrase": "My brothers play soccer every day.",
        "note": "Plural: no -s."
      },
      {
        "phrase": "Ken studies English and goes to juku.",
        "note": "-ies and -es spellings."
      }
    ],
    "whenOriginalIsCorrect": [
      "After \"does/doesn’t\" or \"can\", no -s: \"Does he play?\" \"He can play.\"",
      "Past tense has no -s: \"He played.\""
    ],
    "exceptionsAndVariations": [
      "Some English dialects drop the -s (\"he don’t\"), but standard English keeps it.",
      "Say the -s clearly: /s/ (likes), /z/ (plays), /ɪz/ (watches)."
    ],
    "thinkPrompt": "Which sentence is right?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "My cat sleeps all day.",
        "isBest": true,
        "verdictNote": "Yes: one cat (it) → sleeps."
      },
      {
        "id": "a2",
        "label": "My cat sleep all day.",
        "isBest": false,
        "verdictNote": "One cat = \"it\", so add -s."
      }
    ],
    "transferPrompt": "\"Does your sister ____ the piano?\"",
    "transferOptions": [
      {
        "id": "t2",
        "label": "plays",
        "isBest": false,
        "verdictNote": "\"Does\" already took the -s, so the verb has none."
      },
      {
        "id": "t1",
        "label": "play",
        "isBest": true,
        "verdictNote": "Right: after \"does\", the verb goes back to its base form."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-present-not-now",
      "mystery-did-you-went"
    ],
    "relatedSkillIds": [
      "skill-present-tense-forms"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u5",
        "reason": "NH1 Unit 5 introduces he / she + verb-s."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (present simple)",
      "Ellis: The Study of Second Language Acquisition (morpheme order)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Subject-Verb Agreement",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "-s detective: the teacher reads sentences about class members; students clap once each time they hear the -s."
  },
  /* ==================== #118: "ARE YOU LIKE DOGS?" WHEN TO USE "ARE YOU" AND WHEN "DO YOU" ==================== */
  {
    "id": "mystery-are-you-like",
    "number": 118,
    "title": "\"Are You Like Dogs?\" When to Use \"Are You\" and When \"Do You\"",
    "jaTitle": "「Are you like dogs?」 Are you と Do you の使い分け",
    "emoji": "🐕",
    "theme": "Clauses & Questions",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "Are you like dogs?",
    "situation": "Aoi wants to ask her new ALT if he likes dogs.",
    "mysteryQuestion": "Both \"are\" and \"do\" start questions… so why is \"Are you like dogs?\" wrong?",
    "contextDescription": "English has two kinds of questions. If the sentence has be (am/is/are), move it to the front. If it has a normal action/feeling verb (like, play, eat), bring in \"do/does\" as a helper. A sentence never gets both.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Make the answer sentence first: \"You like dogs.\" Is there an \"are\" in it?",
    "learnerExplanation": "\"You like dogs.\" has no \"are\", so the question needs the helper \"do\": \"Do you like dogs?\" \"You are hungry.\" has \"are\", so just move it: \"Are you hungry?\" Rule: one helper per question, be OR do, never both.",
    "elementaryExplanation": "Is there AM/IS/ARE? → move it to the front. No? → add DO / DOES.",
    "visualPattern": {
      "label": "Pick one helper",
      "tiles": [
        {
          "text": "Are you hungry?",
          "role": "rime"
        },
        {
          "text": "Do you like dogs?",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "be動詞（am / is / are）がある文は be を前へ。「Are you hungry?」一般動詞（like など）の文は do / does をつける。「Do you like dogs?」両方は使わない。",
    "linguisticExplanation": "Yes/no questions require subject–auxiliary inversion. \"Be\" raises to the inversion position itself; lexical verbs cannot, so dummy \"do\" is inserted (do-support). Japanese learners often treat \"are\" as a general question marker like か, producing *Are you like…?",
    "naturalAlternatives": [
      {
        "phrase": "Do you like dogs?",
        "note": "Normal verb → do."
      },
      {
        "phrase": "Are you a dog person?",
        "note": "be + noun."
      },
      {
        "phrase": "Are you good at sports?",
        "note": "be + adjective."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"Are you like your father?\" is correct! Here \"like\" means 似ている (a preposition, not a verb)."
    ],
    "exceptionsAndVariations": [
      "Same rule in the past: \"Were you tired?\" / \"Did you sleep?\""
    ],
    "thinkPrompt": "Which question is natural?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "Do you play the guitar?",
        "isBest": true,
        "verdictNote": "Yes: \"play\" is a normal verb, so \"do\"."
      },
      {
        "id": "a2",
        "label": "Are you play the guitar?",
        "isBest": false,
        "verdictNote": "\"Play\" needs the helper \"do\", not \"are\"."
      }
    ],
    "transferPrompt": "Your friend looks sleepy. Ask her:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "Do you sleepy?",
        "isBest": false,
        "verdictNote": "\"Sleepy\" is not a verb; it needs \"are\"."
      },
      {
        "id": "t1",
        "label": "Are you sleepy?",
        "isBest": true,
        "verdictNote": "Right: \"sleepy\" is an adjective, so use \"be\"."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-he-plays-third-person-s",
      "mystery-did-you-went"
    ],
    "relatedSkillIds": [
      "skill-asking-questions"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u2",
        "reason": "NH1 early units contrast be-verb and do-verb questions."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (questions)",
      "Huddleston & Pullum: The Cambridge Grammar of the English Language (do-support)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Subject-Auxiliary Inversion and Negation in English",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Question relay: the teacher shows a picture (🍕, 😴, 🎸). Teams race to say the right question: \"Do you like…?\" or \"Are you…?\""
  },
  /* ==================== #119: "DID YOU WENT?" WHY THE PAST ONLY HAPPENS ONCE ==================== */
  {
    "id": "mystery-did-you-went",
    "number": 119,
    "title": "\"Did You Went?\" Why the Past Only Happens Once",
    "jaTitle": "「Did you went?」過去形は1回だけ",
    "emoji": "⏮️",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "Did you went to the summer festival?",
    "situation": "After summer vacation, Riku asks a classmate about the festival.",
    "mysteryQuestion": "The question is about the past, so why isn’t \"went\" correct after \"did\"?",
    "contextDescription": "\"Did\" is the past form of \"do\". In questions and negatives, \"did\" carries the past tense for the whole sentence, so the main verb goes back to its base form: did + go.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Count the past forms. \"Did\" is already past.",
    "learnerExplanation": "The past tense is like one backpack 🎒: only one word can carry it. In \"Did you go?\", \"did\" carries it, so \"go\" travels light. Same for negatives: \"I didn’t go\" (not \"didn’t went\"). In a normal sentence, the verb carries it: \"I went.\"",
    "elementaryExplanation": "DID + base form: Did you go? I didn’t eat. (One past word only!)",
    "visualPattern": {
      "label": "One past marker",
      "tiles": [
        {
          "text": "Did",
          "role": "stress"
        },
        {
          "text": "you",
          "role": "schwa"
        },
        {
          "text": "go?",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "did はすでに過去形なので、後ろの動詞は原形にもどります。「Did you go?」「I didn’t go.」過去を表すのは1語だけ。",
    "linguisticExplanation": "Tense is realized once per finite clause. Under do-support, tense attaches to \"do\" (did), leaving the lexical verb non-finite (bare infinitive). *Did you went double-marks tense.",
    "naturalAlternatives": [
      {
        "phrase": "Did you go to the summer festival?",
        "note": "did + base form."
      },
      {
        "phrase": "I didn’t eat breakfast.",
        "note": "Negative: didn’t + base form."
      },
      {
        "phrase": "I went to the festival.",
        "note": "Statement: the verb carries the past."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never in standard English. \"Did you\" + base form always."
    ],
    "exceptionsAndVariations": [
      "Emphatic \"did\": \"I DID go!\" also uses the base form."
    ],
    "thinkPrompt": "Choose the correct question.",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "Did you ate lunch?",
        "isBest": false,
        "verdictNote": "\"Did\" already shows the past."
      },
      {
        "id": "a1",
        "label": "Did you eat lunch?",
        "isBest": true,
        "verdictNote": "Yes: did + base form."
      }
    ],
    "transferPrompt": "\"I ____ see the movie. It was sold out.\"",
    "transferOptions": [
      {
        "id": "t1",
        "label": "didn’t",
        "isBest": true,
        "verdictNote": "Right: \"I didn’t see the movie.\""
      },
      {
        "id": "t2",
        "label": "didn’t saw",
        "isBest": false,
        "verdictNote": "Only one past word: \"didn’t see\"."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-are-you-like",
      "mystery-he-plays-third-person-s"
    ],
    "relatedSkillIds": [
      "skill-verbs-time",
      "skill-asking-questions"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u9",
        "reason": "NH1 Unit 9 teaches past-tense questions and negatives with \"did\"."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (do: auxiliary)",
      "English Folder: Did + Main Verb: Base Form or Past Tense Form?"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "Did + Main Verb: Base Form or Past Tense Form?",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Backpack game: a student wearing a \"PAST\" backpack can only be one word. Line up word cards \"Did / you / go\" and pass the backpack to \"Did\"."
  },
  /* ==================== #120: "I WAS EATING WHEN THE PHONE RANG": THE BACKGROUND AND THE SURPRISE ==================== */
  {
    "id": "mystery-was-eating-when",
    "number": 120,
    "title": "\"I Was Eating When the Phone Rang\": The Background and the Surprise",
    "jaTitle": "「I was eating when the phone rang」：背景とできごと",
    "emoji": "📞",
    "theme": "Tense & Time",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "I was eating dinner when the phone rang.",
    "situation": "Saki tells a story about last night.",
    "mysteryQuestion": "Both things happened in the past. Why is one \"was eating\" and the other \"rang\"?",
    "contextDescription": "The past continuous (was eating) is the background: something already going on, like a long movie scene. The simple past (rang) is a short event that happens in the middle of it.",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Which action was long and already going on? Which one was short and sudden?",
    "learnerExplanation": "\"I was eating\" = a long scene in progress 🍛. \"The phone rang\" = a quick event 📞 that interrupts it. English stories use this pair a lot: \"While I was walking home, I saw a rainbow.\"",
    "elementaryExplanation": "WAS + -ing = the long background 🎞️. Past = the short surprise ⚡.",
    "visualPattern": {
      "label": "Long + short",
      "tiles": [
        {
          "text": "was eating ~~~~~",
          "role": "rime"
        },
        {
          "text": "rang ⚡",
          "role": "stress"
        }
      ]
    },
    "jaSummary": "「was eating」は「（その時）〜していた」という背景、「rang」は途中で起きた短いできごと。話を語るときによく使う組み合わせです。",
    "linguisticExplanation": "The past progressive presents a situation as ongoing at a past reference point (imperfective, frame), while the simple past presents a bounded event (perfective) that falls within that frame (Comrie 1976).",
    "naturalAlternatives": [
      {
        "phrase": "While I was walking home, it started to rain.",
        "note": "Background + event."
      },
      {
        "phrase": "When I got home, my sister was watching TV.",
        "note": "Event + background."
      },
      {
        "phrase": "I ate dinner and then the phone rang.",
        "note": "Two events in order."
      }
    ],
    "whenOriginalIsCorrect": [
      "Natural and very common in stories."
    ],
    "exceptionsAndVariations": [
      "\"When the phone rang, I ate dinner\" means you started eating AFTER the call. Order changes meaning!"
    ],
    "thinkPrompt": "\"I was taking a bath when the earthquake happened.\" Which action started first?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "Taking a bath.",
        "isBest": true,
        "verdictNote": "Yes: the bath was already going on."
      },
      {
        "id": "a2",
        "label": "The earthquake.",
        "isBest": false,
        "verdictNote": "The -ing action was the background, already in progress."
      }
    ],
    "transferPrompt": "Tell a story: \"When the teacher came in, we ____.\"",
    "transferOptions": [
      {
        "id": "t2",
        "label": "talked",
        "isBest": false,
        "verdictNote": "\"We talked\" sounds like we started talking after she came in."
      },
      {
        "id": "t1",
        "label": "were talking",
        "isBest": true,
        "verdictNote": "Right: we were already talking (background)."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-present-not-now",
      "mystery-did-you-went"
    ],
    "relatedSkillIds": [
      "skill-verbs-time"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u10",
        "reason": "NH1 Unit 10 teaches the past continuous (was / were + -ing)."
      }
    ],
    "sources": [
      "Comrie: Aspect (1976)",
      "Swan: Practical English Usage (past progressive)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Aspect",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Freeze frame: a group mimes a long action (cooking, studying). The teacher rings a bell: \"What were you doing when the bell rang?\""
  },
  /* ==================== #121: "THERE IS A CAT" VS. "THE CAT IS THERE": NEW OR ALREADY KNOWN? ==================== */
  {
    "id": "mystery-there-is-a-cat",
    "number": 121,
    "title": "\"There Is a Cat\" vs. \"The Cat Is There\": New or Already Known?",
    "jaTitle": "「There is a cat」と「The cat is there」：新しい情報？知っている情報？",
    "emoji": "🐈",
    "theme": "Clauses & Questions",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "There is the cat on the bed.",
    "situation": "Nana is describing her room to the ALT, who has never seen it.",
    "mysteryQuestion": "Why do we say \"There is a cat on the bed\", but \"The cat is on the bed\" when we both know the cat?",
    "contextDescription": "\"There is/are\" introduces something NEW to the listener, so it usually takes \"a\" or \"some\". When the listener already knows the thing, use \"the … is …\" instead.",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "Does the ALT already know about the cat?",
    "learnerExplanation": "\"There is a cat on the bed\" = surprise! New information 🆕. \"The cat is on the bed\" = you know our cat; here’s where it is. So \"There is the cat\" sounds strange in a normal description. Plural: \"There are some books on the desk.\"",
    "elementaryExplanation": "NEW thing 🆕 → There is a … . KNOWN thing 👀 → The … is … .",
    "visualPattern": {
      "label": "Introduce, then talk",
      "tiles": [
        {
          "text": "There is a cat",
          "role": "onset"
        },
        {
          "text": "The cat is sleeping",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "There is / are は「新しく紹介するもの」に使い、ふつう a や some をつけます。相手が知っているものは「The cat is on the bed.」",
    "linguisticExplanation": "Existential \"there\" constructions show the definiteness effect: they favour indefinite (discourse-new) noun phrases (Milsark 1974). Known referents appear as subjects of locative predication instead.",
    "naturalAlternatives": [
      {
        "phrase": "There is a big tree in our school.",
        "note": "Introducing."
      },
      {
        "phrase": "There are three parks near my house.",
        "note": "Plural: there are."
      },
      {
        "phrase": "The tree is 100 years old.",
        "note": "Now it’s known: the."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"There’s the cat!\" = Look, found it! (pointing at something you were looking for)."
    ],
    "exceptionsAndVariations": [
      "In speech, \"There’s two cats\" is common, but \"There are two cats\" is standard."
    ],
    "thinkPrompt": "You start describing your town to a visitor. Which sentence is best?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "There is a big library near the station.",
        "isBest": true,
        "verdictNote": "Yes: new information takes \"a\"."
      },
      {
        "id": "a2",
        "label": "There is the big library near the station.",
        "isBest": false,
        "verdictNote": "\"The\" sounds like the visitor already knows it."
      }
    ],
    "transferPrompt": "Your friend asks, \"Where’s my pencil case?\" You answer:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "There is a pencil case on your desk.",
        "isBest": false,
        "verdictNote": "That sounds like a mystery pencil case appeared!"
      },
      {
        "id": "t1",
        "label": "It’s on your desk.",
        "isBest": true,
        "verdictNote": "Right: the pencil case is known."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-chicken",
      "mystery-one-vs-a"
    ],
    "relatedSkillIds": [
      "skill-articles-basic",
      "skill-directions-places"
    ],
    "relatedUnits": [
      {
        "gid": "g7",
        "uid": "u10",
        "reason": "NH1 Unit 10 introduces \"There is / There are\"."
      }
    ],
    "sources": [
      "Milsark (1974) on existential sentences",
      "Swan: Practical English Usage (there is)"
    ],
    "sourceProvenance": {
      "documentTitle": "Gerunds, Appositives, Determiners",
      "sectionHeading": "Definite Article 'The'",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Room tour: in pairs, one draws a secret room; the other asks \"Is there a … in your room?\" Then describe it with \"The … is next to the …\"."
  },
  /* ==================== #122: "MUSIC MAKES ME HAPPY": WHEN A THING CHANGES A PERSON ==================== */
  {
    "id": "mystery-make-me-happy",
    "number": 122,
    "title": "\"Music Makes Me Happy\": When a Thing Changes a Person",
    "jaTitle": "「Music makes me happy」：ものが人を変える文",
    "emoji": "🎵",
    "theme": "Verb Patterns",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "Music makes me to be happy.",
    "situation": "Mio writes about her favorite thing for a speech.",
    "mysteryQuestion": "Why does English say \"makes me happy\" with no \"to be\" in the middle?",
    "contextDescription": "Some verbs (make, call, name, keep, find) take a person/thing + a word that describes it: make me happy, call me Ken, keep the room clean. The description sits right after the person.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Me = happy. \"Make\" puts them side by side.",
    "learnerExplanation": "Pattern: make + person + feeling. \"Music makes me happy\" means music causes me = happy. It’s the same shape as \"Please call me Ren\" (me = Ren) and \"Keep your desk clean\" (desk = clean). No \"to be\" needed.",
    "elementaryExplanation": "MAKE + ME + HAPPY 😊. CALL + ME + REN. (person = word)",
    "visualPattern": {
      "label": "Thing → person = state",
      "tiles": [
        {
          "text": "Music makes",
          "role": "onset"
        },
        {
          "text": "me",
          "role": "vowel"
        },
        {
          "text": "happy",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "make / call / keep などは「人・もの＋様子」の形で使います。「Music makes me happy.」（me = happy）。to be は入れません。",
    "linguisticExplanation": "Complex-transitive (SVOC) verbs take an object and an object predicative; the small clause [me happy] has an implicit predication. \"To be\" is possible after some verbs (find, consider) in formal style but not after resultative \"make\".",
    "naturalAlternatives": [
      {
        "phrase": "This song makes me sad.",
        "note": "make + person + feeling."
      },
      {
        "phrase": "My friends call me Hiro.",
        "note": "call + person + name."
      },
      {
        "phrase": "Please keep the window open.",
        "note": "keep + thing + state."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"I found him to be kind\" (formal) allows \"to be\" after find/consider, but not after make."
    ],
    "exceptionsAndVariations": [
      "\"Make me laugh\" uses a verb with no \"to\": make + person + base verb."
    ],
    "thinkPrompt": "Which sentence is natural?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "The news made everyone to be surprised.",
        "isBest": false,
        "verdictNote": "Drop \"to be\": made everyone surprised."
      },
      {
        "id": "a1",
        "label": "The news made everyone surprised.",
        "isBest": true,
        "verdictNote": "Yes: make + person + feeling."
      }
    ],
    "transferPrompt": "Your name is Kentaro, but friends say \"Ken\". Tell the ALT:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "Please call me Ken.",
        "isBest": true,
        "verdictNote": "Right: call + me + Ken."
      },
      {
        "id": "t2",
        "label": "Please call Ken to me.",
        "isBest": false,
        "verdictNote": "\"Call Ken to me\" means \"bring Ken here\"!"
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-give-him-a-book",
      "mystery-look-happy-not-happily",
      "mystery-let-me-go"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u1",
        "reason": "Builds on NH2 Unit 1 (give/show + two objects): the next verb pattern after SVOO."
      }
    ],
    "sources": [
      "Quirk et al.: A Comprehensive Grammar of the English Language (complex-transitive)",
      "Swan: Practical English Usage (make)"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Transitive and Intransitive Actions in Language",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Feelings poster: students complete \"___ makes me happy / sad / excited\" with a photo or drawing and share with partners."
  },
  /* ==================== #123: "TOO TIRED TO WALK" VS. "SO TIRED THAT I WALKED SLOWLY" ==================== */
  {
    "id": "mystery-too-tired-to",
    "number": 123,
    "title": "\"Too Tired to Walk\" vs. \"So Tired That I Walked Slowly\"",
    "jaTitle": "「too ~ to」：「〜すぎて…できない」の文",
    "emoji": "🥵",
    "theme": "Comparison & Adjectives",
    "explorerCategory": "Context Changes Everything",
    "gradeLevel": "Junior High",
    "challengeKind": "predict_meaning",
    "originalExpression": "I was too tired to walk.",
    "situation": "After a long hike, Kai sits down and says this sentence.",
    "mysteryQuestion": "There is no \"not\" in the sentence. So did Kai walk or not?",
    "contextDescription": "\"Too + adjective + to do\" means \"so much that you CAN’T do it\". The \"not\" is hidden inside \"too\". Compare \"very\": \"I was very tired, but I walked.\"",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "\"Too\" means more than OK: over the line.",
    "learnerExplanation": "\"I was too tired to walk\" = I was so tired that I couldn’t walk. No walking! \"Too\" always has a negative result. \"This tea is too hot to drink\" = I can’t drink it (yet). If you can still do it, use \"very\" or \"so … that\": \"I was very tired, but I kept walking.\"",
    "elementaryExplanation": "TOO + adjective + TO = can’t do it ❌. \"Too hot to drink\" = can’t drink.",
    "visualPattern": {
      "label": "Over the line",
      "tiles": [
        {
          "text": "too tired",
          "role": "stress"
        },
        {
          "text": "to walk",
          "role": "rime"
        },
        {
          "text": "= couldn’t walk",
          "role": "schwa"
        }
      ]
    },
    "jaSummary": "「too ~ to …」は「〜すぎて…できない」。文に not はないけれど、意味は否定。「This tea is too hot to drink.」＝熱すぎて飲めない。",
    "linguisticExplanation": "\"Too\" is an excessive degree modifier whose infinitival complement denotes a consequence that fails: [too A to VP] ≈ [so A that ¬can VP]. It contrasts with \"enough\", which licenses the positive consequence.",
    "naturalAlternatives": [
      {
        "phrase": "This box is too heavy to carry.",
        "note": "Can’t carry."
      },
      {
        "phrase": "She is old enough to drive.",
        "note": "Positive: enough."
      },
      {
        "phrase": "I was so tired that I couldn’t walk.",
        "note": "Same meaning, longer."
      }
    ],
    "whenOriginalIsCorrect": [
      "Natural; very common in speech."
    ],
    "exceptionsAndVariations": [
      "\"Too\" before an adjective with no \"to\": \"It’s too expensive!\" still means a problem.",
      "Positive feelings use \"very/so\": \"too kind\" sounds like a complaint."
    ],
    "thinkPrompt": "\"This book is too difficult for me to read.\" Can the speaker read it?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "No, it’s too hard.",
        "isBest": true,
        "verdictNote": "Yes: \"too … to\" = can’t."
      },
      {
        "id": "a2",
        "label": "Yes, it’s a good challenge.",
        "isBest": false,
        "verdictNote": "\"Too\" means over the line, so it’s a no."
      }
    ],
    "transferPrompt": "You are 13. The roller coaster says 12+. Which is true?",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I’m too old to ride it.",
        "isBest": false,
        "verdictNote": "\"Too old\" means you can’t ride!"
      },
      {
        "id": "t1",
        "label": "I’m old enough to ride it.",
        "isBest": true,
        "verdictNote": "Right: \"enough\" = OK to do it."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-too-vs-very",
      "mystery-it-is-fun-to"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u3",
        "reason": "Extends the to-infinitive patterns of NH2 Unit 3."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (too and enough)",
      "English Folder: Too+adjective+infinitive"
    ],
    "sourceProvenance": {
      "documentTitle": "Adjectives",
      "sectionHeading": "Too+adjective+infinitive",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Too or enough? Show pictures (a huge sandwich, a tiny bike). Students say \"It’s too big to eat!\" or \"I’m tall enough to…\"."
  },
  /* ==================== #124: "I ENJOY TO SWIM"? VERBS THAT CHOOSE -ING OR TO ==================== */
  {
    "id": "mystery-enjoy-swimming",
    "number": 124,
    "title": "\"I Enjoy to Swim\"? Verbs That Choose -ing or To",
    "jaTitle": "「I enjoy to swim」？ -ing を選ぶ動詞、to を選ぶ動詞",
    "emoji": "🏊",
    "theme": "Verb Patterns",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I enjoy to swim in the sea.",
    "situation": "Kota writes about his summer in his diary.",
    "mysteryQuestion": "\"I want to swim\" is right. Why isn’t \"I enjoy to swim\"?",
    "contextDescription": "Some verbs only take -ing (enjoy, finish, stop, practice), some only take \"to\" (want, hope, decide, plan), and some take both (like, start, begin). A helpful feeling: \"to\" looks forward to the future; \"-ing\" is about something you are already doing or have done.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "When you enjoy something, are you doing it now or planning it?",
    "learnerExplanation": "You enjoy what you are doing → enjoy + -ing: \"I enjoy swimming.\" You want something in the future → want + to: \"I want to swim.\" Learn the -ing team: enjoy, finish, stop, practice, mind, give up. The to team: want, hope, decide, plan, need, would like.",
    "elementaryExplanation": "ENJOY / FINISH + -ing 🏊. WANT / HOPE + to 🎯.",
    "visualPattern": {
      "label": "Two teams",
      "tiles": [
        {
          "text": "enjoy / finish → -ing",
          "role": "rime"
        },
        {
          "text": "want / hope → to",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "enjoy・finish・stop などは -ing、want・hope・decide などは to＋動詞。to は「これから」、-ing は「している・したこと」のイメージ。",
    "linguisticExplanation": "Complement selection is lexically governed. Bolinger’s generalization: to-infinitives tend toward hypothetical/future (irrealis) complements, gerunds toward realized or ongoing ones; \"enjoy\" presupposes actual experience and so selects the gerund.",
    "naturalAlternatives": [
      {
        "phrase": "I enjoy swimming in the sea.",
        "note": "enjoy + -ing."
      },
      {
        "phrase": "I finished doing my homework.",
        "note": "finish + -ing."
      },
      {
        "phrase": "I decided to join the tennis club.",
        "note": "decide + to."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never with \"enjoy\". With \"like\", both are fine: \"I like to swim / I like swimming.\""
    ],
    "exceptionsAndVariations": [
      "\"Stop\" can take both, with different meanings (see \"Stop Smoking vs. Stop to Smoke\")."
    ],
    "thinkPrompt": "Which is correct?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "We finished to clean the classroom.",
        "isBest": false,
        "verdictNote": "\"Finish\" is on the -ing team."
      },
      {
        "id": "a1",
        "label": "We finished cleaning the classroom.",
        "isBest": true,
        "verdictNote": "Yes: finish + -ing."
      }
    ],
    "transferPrompt": "\"I hope ____ you again soon!\"",
    "transferOptions": [
      {
        "id": "t1",
        "label": "to see",
        "isBest": true,
        "verdictNote": "Right: hope + to (a future wish)."
      },
      {
        "id": "t2",
        "label": "seeing",
        "isBest": false,
        "verdictNote": "\"Hope\" is on the to team."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-stop-smoking-vs-stop-to",
      "mystery-remember-to-vs-ing"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u4",
        "reason": "NH2 Unit 4 teaches gerunds (enjoy / finish + -ing)."
      }
    ],
    "sources": [
      "Bolinger (1968) on infinitive vs. gerund",
      "Swan: Practical English Usage (-ing form or infinitive)"
    ],
    "sourceProvenance": {
      "documentTitle": "Gerunds, Appositives, Determiners",
      "sectionHeading": "Gerunds",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Two-team sort: verb cards go to the \"-ing house\" or the \"to house\". Then each student makes one true sentence about themselves."
  },
  /* ==================== #125: "THE TALLEST IN MY CLASS" OR "OF MY CLASS"? IN A PLACE, OF A GROUP ==================== */
  {
    "id": "mystery-tallest-in-of",
    "number": 125,
    "title": "\"The Tallest in My Class\" or \"Of My Class\"? In a Place, Of a Group",
    "jaTitle": "「in my class」と「of the three」：最上級の in と of",
    "emoji": "🏆",
    "theme": "Comparison & Adjectives",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "Ken is the tallest of my class.",
    "situation": "Students compare heights for a class survey.",
    "mysteryQuestion": "Both \"in\" and \"of\" mean の… so why \"the tallest in my class\" but \"the tallest of the three\"?",
    "contextDescription": "Use \"in\" + a place or group name (in my class, in Japan, in the world). Use \"of\" + a number or plural members (of the three, of all the students, of all).",
    "usageVerdict": "grammatically_possible_unnatural",
    "clueHint": "Is it a container (class, city) or a list of members (three, all)?",
    "learnerExplanation": "Think of \"in\" as a box 📦: in my class, in my family, in Tsukuba. Think of \"of\" as pieces 🧩 from a group: of the three, of all the subjects, of the four seasons. \"Ken is the tallest in my class.\" \"Summer is the best of the four seasons.\"",
    "elementaryExplanation": "IN + a box (class, Japan). OF + a number/group (the three, all).",
    "visualPattern": {
      "label": "Box or pieces",
      "tiles": [
        {
          "text": "in my class 📦",
          "role": "rime"
        },
        {
          "text": "of the three 🧩",
          "role": "onset"
        }
      ]
    },
    "jaSummary": "最上級の「〜の中で」は、場所・集団名なら in（in my class, in Japan）、数や「全部」なら of（of the three, of all）。",
    "linguisticExplanation": "\"In\" introduces a domain of quantification framed as a location/container, while \"of\" introduces a partitive set of comparable members. Both restrict the comparison class of the superlative; the choice follows the noun’s semantic type.",
    "naturalAlternatives": [
      {
        "phrase": "Mt. Fuji is the highest mountain in Japan.",
        "note": "Place: in."
      },
      {
        "phrase": "Math is the most difficult of all the subjects.",
        "note": "Group: of."
      },
      {
        "phrase": "She runs the fastest of the four.",
        "note": "Number: of."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"The tallest of the students in my class\" is fine: \"of\" + plural members."
    ],
    "exceptionsAndVariations": [
      "\"Of all time\" is fixed: \"the best movie of all time\"."
    ],
    "thinkPrompt": "Which is natural?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "Tokyo is the biggest city of Japan.",
        "isBest": false,
        "verdictNote": "For a place, use \"in\"."
      },
      {
        "id": "a1",
        "label": "Tokyo is the biggest city in Japan.",
        "isBest": true,
        "verdictNote": "Yes: Japan is a place → in."
      }
    ],
    "transferPrompt": "\"Curry is my favorite ____ all foods.\"",
    "transferOptions": [
      {
        "id": "t1",
        "label": "of",
        "isBest": true,
        "verdictNote": "Right: \"all foods\" is a group → of."
      },
      {
        "id": "t2",
        "label": "in",
        "isBest": false,
        "verdictNote": "\"All foods\" is a group of members, so \"of\"."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-more-fun-not-funner",
      "mystery-not-as-tall-as"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u6",
        "reason": "NH2 Unit 6 teaches comparatives and superlatives."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (superlatives)",
      "English Folder: Largest and Biggest"
    ],
    "sourceProvenance": {
      "documentTitle": "Adjectives",
      "sectionHeading": "Largest and Biggest",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Class records: survey the class (earliest bedtime, most pets) and write \"___ is the ___ in our class\" or \"of the five of us\"."
  },
  /* ==================== #126: "I HAVE EVER BEEN TO KYOTO"? WHERE "EVER" LIVES ==================== */
  {
    "id": "mystery-have-ever-never",
    "number": 126,
    "title": "\"I Have Ever Been to Kyoto\"? Where \"Ever\" Lives",
    "jaTitle": "「I have ever been to Kyoto」？ ever はどこで使う？",
    "emoji": "🗾",
    "theme": "Tense & Time",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I have ever been to Kyoto.",
    "situation": "The ALT asks, \"Have you ever been to Kyoto?\" Rin wants to say yes.",
    "mysteryQuestion": "The question had \"ever\"… so why can’t the answer use it?",
    "contextDescription": "\"Ever\" means \"at any time\", so it lives in questions (\"Have you ever…?\") and with negatives/never. In a positive answer, drop it, or say how many times.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "\"Ever\" = at any time. Does \"I have been at any time to Kyoto\" make sense?",
    "learnerExplanation": "Question: \"Have you ever been to Kyoto?\" Yes answer: \"Yes, I have. I’ve been there twice.\" No answer: \"No, I’ve never been there.\" So \"ever\" goes in questions, \"never\" in no-answers, and positive answers use once / twice / many times.",
    "elementaryExplanation": "Question → EVER. No → NEVER. Yes → once, twice, many times!",
    "visualPattern": {
      "label": "Ever in questions",
      "tiles": [
        {
          "text": "Have you ever…?",
          "role": "onset"
        },
        {
          "text": "I’ve been twice.",
          "role": "rime"
        },
        {
          "text": "I’ve never…",
          "role": "schwa"
        }
      ]
    },
    "jaSummary": "ever は「今までに一度でも」で、疑問文（Have you ever…?）に使います。肯定の答えには ever を入れず、once / twice などを使いましょう。否定は never。",
    "linguisticExplanation": "\"Ever\" is a negative-polarity item: it is licensed in questions, negative contexts, conditionals and superlatives (\"the best movie I’ve ever seen\"), but not in plain affirmative declaratives.",
    "naturalAlternatives": [
      {
        "phrase": "Yes, I have. I’ve been there three times.",
        "note": "Positive: number of times."
      },
      {
        "phrase": "No, I’ve never been there.",
        "note": "Negative: never."
      },
      {
        "phrase": "This is the best ramen I’ve ever eaten!",
        "note": "Superlative + ever: OK."
      }
    ],
    "whenOriginalIsCorrect": [
      "After superlatives: \"the most beautiful place I’ve ever been to\".",
      "In \"if\" clauses: \"If you ever come to Tsukuba, call me.\""
    ],
    "exceptionsAndVariations": [
      "\"I have never ever…\" is casual emphasis."
    ],
    "thinkPrompt": "\"Have you ever seen a koala?\" Answer yes naturally:",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "Yes, I have. I saw one in Australia.",
        "isBest": true,
        "verdictNote": "Yes: no \"ever\" in a positive answer."
      },
      {
        "id": "a2",
        "label": "Yes, I have ever seen one.",
        "isBest": false,
        "verdictNote": "\"Ever\" doesn’t go in a yes-sentence."
      }
    ],
    "transferPrompt": "Where is \"ever\" correct?",
    "transferOptions": [
      {
        "id": "t2",
        "label": "I’ve ever seen that movie.",
        "isBest": false,
        "verdictNote": "A plain positive sentence can’t have \"ever\"."
      },
      {
        "id": "t1",
        "label": "It’s the funniest movie I’ve ever seen.",
        "isBest": true,
        "verdictNote": "Right: superlative + ever."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-been-vs-gone",
      "mystery-lost-key-present-perfect"
    ],
    "relatedSkillIds": [
      "skill-past-future-perfect"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u1",
        "reason": "NH3 Unit 1 teaches \"Have you ever …?\" and \"never\"."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (ever)",
      "Ladusaw (1979) on negative polarity"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Present Perfect Tense",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Find someone who…: students walk around asking \"Have you ever…?\" and write the name and \"once / twice / never\"."
  },
  /* ==================== #127: "I WANT THAT YOU COME"? WANTING SOMEONE ELSE TO DO IT ==================== */
  {
    "id": "mystery-want-you-to",
    "number": 127,
    "title": "\"I Want That You Come\"? Wanting Someone Else to Do It",
    "jaTitle": "「I want that you come」？ 人に何かしてほしいとき",
    "emoji": "🙏",
    "theme": "Verb Patterns",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I want that you come to my party.",
    "situation": "Hina invites the ALT to her birthday party.",
    "mysteryQuestion": "Japanese says 「あなたに来てほしい」. Why can’t English say \"I want that you come\"?",
    "contextDescription": "\"Want\" doesn’t take a \"that\" sentence. To want SOMEONE ELSE to do something, use want + person + to + verb: \"I want you to come.\" Same with ask, tell, would like.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Put the person right after \"want\", then \"to\".",
    "learnerExplanation": "Me doing it: \"I want to come.\" Someone else doing it: \"I want YOU to come.\" The person slides in between \"want\" and \"to\". Polite version: \"I’d like you to come.\" Also: \"My mom told me to clean my room.\" \"She asked me to help.\"",
    "elementaryExplanation": "WANT + YOU + TO + verb 🙏: I want you to come!",
    "visualPattern": {
      "label": "Person in the middle",
      "tiles": [
        {
          "text": "I want",
          "role": "onset"
        },
        {
          "text": "you",
          "role": "stress"
        },
        {
          "text": "to come",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "「（人）に〜してほしい」は want + 人 + to + 動詞。「I want you to come.」want のあとに that 節は使いません。ask / tell も同じ形。",
    "linguisticExplanation": "\"Want\" selects a non-finite complement; with a distinct subject the pattern is an object-control/ECM structure [want [you to come]]. Finite that-complements are ungrammatical with \"want\", unlike \"hope\" or \"wish\".",
    "naturalAlternatives": [
      {
        "phrase": "I want you to come to my party.",
        "note": "want + person + to."
      },
      {
        "phrase": "I’d like you to meet my friend.",
        "note": "Polite."
      },
      {
        "phrase": "The teacher told us to be quiet.",
        "note": "tell + person + to."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never with \"want\". But \"I hope that you can come\" is fine: \"hope\" takes \"that\"."
    ],
    "exceptionsAndVariations": [
      "\"I want for you to come\" is heard in some US dialects, not standard."
    ],
    "thinkPrompt": "Which is natural?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "I want you to try this cake.",
        "isBest": true,
        "verdictNote": "Yes: want + you + to."
      },
      {
        "id": "a2",
        "label": "I want that you try this cake.",
        "isBest": false,
        "verdictNote": "\"Want\" doesn’t take \"that\"."
      }
    ],
    "transferPrompt": "Your teacher said \"Clean the board, please.\" Tell your friend:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "The teacher told that I clean the board.",
        "isBest": false,
        "verdictNote": "Use tell + me + to."
      },
      {
        "id": "t1",
        "label": "The teacher told me to clean the board.",
        "isBest": true,
        "verdictNote": "Right: tell + person + to."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-let-me-go",
      "mystery-it-is-fun-to"
    ],
    "relatedSkillIds": [
      "skill-infinitives-gerunds-modals",
      "skill-preferences-wishes"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u3",
        "reason": "NH3 Unit 3 teaches want / ask / tell + person + to."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (want)",
      "Huddleston & Pullum: The Cambridge Grammar of the English Language"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "The Pragmatic Limits of 'Want' with Cognitive Verbs: A Linguistic Analysis",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Wish list for the class: each student writes \"I want my classmates to…\" and \"I want my teacher to…\" (kindly!)."
  },
  /* ==================== #128: "A BROKEN WINDOW" VS. "THE WINDOW BROKEN BY KEN": BEFORE OR AFTER? ==================== */
  {
    "id": "mystery-broken-window-before-after",
    "number": 128,
    "title": "\"A Broken Window\" vs. \"The Window Broken by Ken\": Before or After?",
    "jaTitle": "「a broken window」と「the window broken by Ken」：名詞の前？後ろ？",
    "emoji": "🪟",
    "theme": "Clauses & Questions",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "This is a broken by Ken window.",
    "situation": "Daiki describes a photo for a news report.",
    "mysteryQuestion": "\"A broken window\" is fine. Why does \"broken by Ken\" have to move AFTER \"window\"?",
    "contextDescription": "One describing word goes before the noun (a broken window, a sleeping baby). A describing group of words goes after the noun (the window broken by Ken, the baby sleeping in the bed).",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Count the words that describe the window: one word or a group?",
    "learnerExplanation": "Short = before: \"a broken window\", \"a crying boy\". Long = after: \"the window broken by Ken\", \"the boy crying over there\". English doesn’t like long descriptions jammed in front of a noun; it adds the details after, like a tail 🐾. Japanese puts them all before: 「ケンが割った窓」.",
    "elementaryExplanation": "ONE word → before (a broken window). MANY words → after (the window broken by Ken).",
    "visualPattern": {
      "label": "Short front, long tail",
      "tiles": [
        {
          "text": "a broken window",
          "role": "onset"
        },
        {
          "text": "the window broken by Ken",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "分詞が1語なら名詞の前（a broken window）、2語以上のまとまりなら名詞の後ろ（the window broken by Ken）。日本語は全部前に置くので注意。",
    "linguisticExplanation": "English is head-initial for phrasal modifiers: single participles may premodify, but participial phrases with complements or adjuncts must postmodify (the head-final filter on prenominal modifiers; Williams 1982). Japanese, being head-final, places all relative/participial modifiers prenominally.",
    "naturalAlternatives": [
      {
        "phrase": "Look at the broken window.",
        "note": "One word: before."
      },
      {
        "phrase": "This is the window broken by Ken.",
        "note": "Phrase: after."
      },
      {
        "phrase": "The girl talking with Yui is my sister.",
        "note": "Phrase with -ing: after."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never; but short hyphenated forms can go first: \"a Ken-broken window\" (rare, playful)."
    ],
    "exceptionsAndVariations": [
      "Some single participles go after: \"the people involved\", \"the money stolen\"."
    ],
    "thinkPrompt": "Which sentence is natural?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "I have a made in Italy bag.",
        "isBest": false,
        "verdictNote": "Long describers go after the noun."
      },
      {
        "id": "a1",
        "label": "I have a bag made in Italy.",
        "isBest": true,
        "verdictNote": "Yes: the phrase \"made in Italy\" follows the noun."
      }
    ],
    "transferPrompt": "Choose the natural phrase:",
    "transferOptions": [
      {
        "id": "t1",
        "label": "a sleeping cat",
        "isBest": true,
        "verdictNote": "Right: one word goes before."
      },
      {
        "id": "t2",
        "label": "a cat sleeping",
        "isBest": false,
        "verdictNote": "One-word describers usually go before (\"a sleeping cat\"). Add a place to move it after: \"a cat sleeping on the sofa\"."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-invisible-who-is",
      "mystery-window-was-broken"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u4",
        "reason": "NH3 Unit 4 teaches participles that describe nouns (the boy running / a book written in English)."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (participle clauses)",
      "English Folder: Present participle postmodifiers"
    ],
    "sourceProvenance": {
      "documentTitle": "Auxiliary Verb Types,Infinitives",
      "sectionHeading": "Present participle postmodifiers",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Picture describer: show a busy park picture. Students say \"the boy ___ing ___\" or \"the bike ___ed by ___\" for each person or thing."
  },
  /* ==================== #129: "THE DOG WHO…" OR "THE DOG WHICH…"? CHOOSING THE LINKING WORD ==================== */
  {
    "id": "mystery-who-which-that",
    "number": 129,
    "title": "\"The Dog Who…\" or \"The Dog Which…\"? Choosing the Linking Word",
    "jaTitle": "関係代名詞 who・which・that：どれを使う？",
    "emoji": "🔗",
    "theme": "Clauses & Questions",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I have a friend which lives in Canada.",
    "situation": "Yuto writes about his pen pal.",
    "mysteryQuestion": "Both \"who\" and \"which\" mean the same thing in Japanese (なし！). So how do we choose?",
    "contextDescription": "Relative words link a noun to more information. \"Who\" is for people, \"which\" is for things and animals, and \"that\" works for both (very common in speech).",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Is the friend a person or a thing?",
    "learnerExplanation": "People → who: \"a friend who lives in Canada\". Things/animals → which: \"a book which I like\". \"That\" works for both: \"a friend that lives…\", \"a book that I like\". Pets are a special case: if you think of your dog as family, \"who\" is fine!",
    "elementaryExplanation": "PERSON 👧 → who. THING 📘 → which. BOTH → that.",
    "visualPattern": {
      "label": "Pick the link",
      "tiles": [
        {
          "text": "friend → who",
          "role": "onset"
        },
        {
          "text": "book → which",
          "role": "rime"
        },
        {
          "text": "both → that",
          "role": "vowel"
        }
      ]
    },
    "jaSummary": "人には who、ものや動物には which、that はどちらにも使えます。日本語には関係代名詞がないので、名詞が人かものかで選びましょう。",
    "linguisticExplanation": "English relative pronouns encode a [±human] feature (who/whom vs. which); \"that\" is a complementizer-like relativizer without the feature but excluded from non-restrictive clauses. Animacy-based \"who\" for pets reflects personification.",
    "naturalAlternatives": [
      {
        "phrase": "I have a friend who lives in Canada.",
        "note": "Person: who."
      },
      {
        "phrase": "This is the bike which I bought.",
        "note": "Thing: which."
      },
      {
        "phrase": "The movie that we saw was great.",
        "note": "That: everyday choice."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never for a person; \"which\" is for things."
    ],
    "exceptionsAndVariations": [
      "After \"the only / the first / all / everything\", \"that\" is preferred: \"Everything that he said\".",
      "In formal writing with commas, use who/which, not that."
    ],
    "thinkPrompt": "Which is right?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "She is the teacher which taught me math.",
        "isBest": false,
        "verdictNote": "\"Which\" is for things."
      },
      {
        "id": "a1",
        "label": "She is the teacher who taught me math.",
        "isBest": true,
        "verdictNote": "Yes: a teacher is a person → who."
      }
    ],
    "transferPrompt": "\"This is the cake ____ my grandma made.\"",
    "transferOptions": [
      {
        "id": "t1",
        "label": "that",
        "isBest": true,
        "verdictNote": "Right: a cake is a thing (that or which)."
      },
      {
        "id": "t2",
        "label": "who",
        "isBest": false,
        "verdictNote": "\"Who\" is for people."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-invisible-who-is",
      "mystery-the-book-i-bought"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u5",
        "reason": "NH3 Unit 5 teaches relative pronouns who / which / that."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (relative pronouns)",
      "English Folder: Relative pronouns"
    ],
    "sourceProvenance": {
      "documentTitle": "Pronouns, Markers, Abbreviations",
      "sectionHeading": "Relative pronouns",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Who am I? Students write a quiz: \"This is a person who…\" or \"This is a thing which…\". Classmates guess."
  },
  /* ==================== #130: "THE BOOK I BOUGHT": WHERE DID "THAT" GO? ==================== */
  {
    "id": "mystery-the-book-i-bought",
    "number": 130,
    "title": "\"The Book I Bought\": Where Did \"That\" Go?",
    "jaTitle": "「The book I bought」：that はどこへ消えた？",
    "emoji": "📕",
    "theme": "Clauses & Questions",
    "explorerCategory": "Hidden Grammar",
    "gradeLevel": "Junior High",
    "challengeKind": "spot_difference",
    "originalExpression": "This is the book I bought yesterday.",
    "situation": "A textbook dialogue says \"the book that I bought\". A song says \"the book I bought\".",
    "mysteryQuestion": "Is the song missing a word? When can \"that/which\" disappear?",
    "contextDescription": "When the relative word is the OBJECT (the thing someone does something to), English often drops it. \"The book (that) I bought\" → I bought the book. But when it’s the SUBJECT, it must stay: \"the boy who lives next door\".",
    "usageVerdict": "natural_and_appropriate",
    "clueHint": "Is there a new subject (I, you, he) right after the noun?",
    "learnerExplanation": "\"The book I bought\" = \"the book that I bought\". You can drop \"that\" because \"I\" follows and shows a new mini-sentence starts. You can’t drop it in \"the girl who sings well\", because then \"the girl sings well\" would sound like the main sentence. Natives drop it a LOT in speech.",
    "elementaryExplanation": "Noun + I / you / he… → \"that\" can hide: the book (that) I bought 📕.",
    "visualPattern": {
      "label": "Invisible that",
      "tiles": [
        {
          "text": "the book",
          "role": "onset"
        },
        {
          "text": "(that)",
          "role": "silent"
        },
        {
          "text": "I bought",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "目的格の関係代名詞（that / which）は省略できます。「the book (that) I bought」。名詞のすぐ後に I・you などの主語が来たら、that が隠れているサイン。主格（who lives…）は省略できません。",
    "linguisticExplanation": "Object (and other non-subject) relativizers are optional (\"zero relative\"), since the following subject marks the clause boundary. Subject relativizers are obligatory in standard English to avoid garden-path parses; this is the contact clause attested since Old English.",
    "naturalAlternatives": [
      {
        "phrase": "The movie we watched was scary.",
        "note": "Object: \"that\" dropped."
      },
      {
        "phrase": "Is this the key you lost?",
        "note": "Object: dropped."
      },
      {
        "phrase": "I have a friend who speaks French.",
        "note": "Subject: must stay."
      }
    ],
    "whenOriginalIsCorrect": [
      "Perfectly natural; the most common form in conversation."
    ],
    "exceptionsAndVariations": [
      "Can’t drop the subject relative: ✗ \"the boy lives next door is Ken\".",
      "Can’t drop \"who/which\" in comma clauses."
    ],
    "thinkPrompt": "In which sentence can you drop \"that\"?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "The song that we sang was beautiful.",
        "isBest": true,
        "verdictNote": "Yes: \"we\" follows, so \"that\" is an object."
      },
      {
        "id": "a2",
        "label": "The song that won the prize was beautiful.",
        "isBest": false,
        "verdictNote": "\"That\" is the subject of \"won\" here, so it must stay."
      }
    ],
    "transferPrompt": "Find the hidden \"that\": \"The cake my mom makes is the best.\"",
    "transferOptions": [
      {
        "id": "t2",
        "label": "Between \"mom\" and \"makes\".",
        "isBest": false,
        "verdictNote": "The hidden word sits right after the noun it describes."
      },
      {
        "id": "t1",
        "label": "Between \"cake\" and \"my\".",
        "isBest": true,
        "verdictNote": "Right: the cake (that) my mom makes."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-who-which-that",
      "mystery-invisible-who-is"
    ],
    "relatedSkillIds": [
      "skill-clauses-comparisons-passive"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u5",
        "reason": "NH3 Unit 5 teaches relative clauses, including dropping object \"that\"."
      }
    ],
    "sources": [
      "Biber et al.: Longman Grammar of Spoken and Written English (zero relatives)",
      "Swan: Practical English Usage (leaving out relative pronouns)"
    ],
    "sourceProvenance": {
      "documentTitle": "Pronouns, Markers, Abbreviations",
      "sectionHeading": "Relative Clauses",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Show and tell: \"This is the ___ I got for my birthday.\" Students circle where the invisible \"that\" is hiding."
  },
  /* ==================== #131: "I AM EXCITING"? THE CAMERA THAT POINTS TWO WAYS ==================== */
  {
    "id": "mystery-exciting-vs-excited",
    "number": 131,
    "title": "\"I Am Exciting\"? The Camera That Points Two Ways",
    "jaTitle": "「I am exciting」？ -ing と -ed の気持ちことば",
    "emoji": "🎢",
    "theme": "Comparison & Adjectives",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "I am exciting about the school trip!",
    "situation": "Before the school trip, Mei writes in her diary.",
    "mysteryQuestion": "She means ワクワクしている. Why does \"I am exciting\" make native speakers laugh?",
    "contextDescription": "-ing feeling words describe the CAUSE (the thing that gives the feeling): the trip is exciting. -ed words describe the PERSON who feels it: I am excited. \"I am exciting\" means \"I make other people excited\" (I’m a fun, thrilling person!).",
    "usageVerdict": "correct_but_context_mismatch",
    "clueHint": "Who has the feeling? Who gives it?",
    "learnerExplanation": "The trip 🎢 gives the feeling → \"The trip is exciting.\" Mei 😆 gets the feeling → \"I am excited.\" Same with boring/bored, interesting/interested, surprising/surprised, tiring/tired. \"I’m bored\" = 退屈している. \"I’m boring\" = 私はつまらない人間です 😅.",
    "elementaryExplanation": "-ING = gives the feeling 🎢 (exciting trip). -ED = has the feeling 😆 (I’m excited).",
    "visualPattern": {
      "label": "Cause → feeler",
      "tiles": [
        {
          "text": "exciting trip",
          "role": "onset"
        },
        {
          "text": "→",
          "role": "schwa"
        },
        {
          "text": "excited me",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "-ing は「気持ちを与えるもの」（The trip is exciting.）、-ed は「気持ちになる人」（I am excited.）。「I am boring」は「私はつまらない人」になってしまうので注意！",
    "linguisticExplanation": "Psych-verb participles: the present participle (-ing) is predicated of the stimulus (causer), the past participle (-ed) of the experiencer. Japanese expresses the experiencer state with -te iru, which leads learners to choose -ing.",
    "naturalAlternatives": [
      {
        "phrase": "I’m excited about the trip!",
        "note": "I feel it."
      },
      {
        "phrase": "The trip will be exciting!",
        "note": "The trip gives it."
      },
      {
        "phrase": "I was bored in the long meeting.",
        "note": "I felt it."
      }
    ],
    "whenOriginalIsCorrect": [
      "\"I am exciting\" is grammatical if you mean you are a thrilling person (a pop star might say it as a joke!)."
    ],
    "exceptionsAndVariations": [
      "\"Interested in\": \"I’m interested in music.\" (not \"interesting in\")."
    ],
    "thinkPrompt": "The movie was long and nothing happened. How do you feel?",
    "thinkOptions": [
      {
        "id": "a1",
        "label": "I was bored.",
        "isBest": true,
        "verdictNote": "Yes: you had the feeling."
      },
      {
        "id": "a2",
        "label": "I was boring.",
        "isBest": false,
        "verdictNote": "\"I was boring\" means you were a dull person!"
      }
    ],
    "transferPrompt": "Describe the book you loved:",
    "transferOptions": [
      {
        "id": "t2",
        "label": "The book was very interested.",
        "isBest": false,
        "verdictNote": "A book can’t feel interest!"
      },
      {
        "id": "t1",
        "label": "The book was very interesting.",
        "isBest": true,
        "verdictNote": "Right: the book gives the feeling."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-look-happy-not-happily",
      "mystery-make-me-happy"
    ],
    "relatedSkillIds": [
      "skill-preferences-wishes"
    ],
    "relatedUnits": [
      {
        "gid": "g8",
        "uid": "u4",
        "reason": "Feeling adjectives appear across NH2 (I’m interested in…, It was exciting)."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (-ing and -ed adjectives)",
      "English Folder: The Camera That Points Two Ways"
    ],
    "sourceProvenance": {
      "documentTitle": "Adjectives",
      "sectionHeading": "(JHS Kukizaki)The Camera That Points Two Ways:",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Feelings camera 📷: one student points a paper camera at a picture (cause → -ing word) or at a classmate’s face (feeler → -ed word)."
  },
  /* ==================== #132: "HE SAID ME…"? SAID SOMETHING, TOLD SOMEONE ==================== */
  {
    "id": "mystery-told-vs-said",
    "number": 132,
    "title": "\"He Said Me…\"? Said Something, Told Someone",
    "jaTitle": "「He said me」？ say と tell のちがい",
    "emoji": "💬",
    "theme": "Verb Patterns",
    "explorerCategory": "Strange English",
    "gradeLevel": "Junior High",
    "challengeKind": "compare_natural",
    "originalExpression": "My teacher said me to bring my notebook.",
    "situation": "Takumi explains why he brought his notebook.",
    "mysteryQuestion": "\"Said\" and \"told\" both mean 言った. Why is \"said me\" wrong?",
    "contextDescription": "\"Tell\" needs a person right after it: tell me, tell Ken. \"Say\" focuses on the words and doesn’t take a person directly (say to me). Instructions use tell + person + to.",
    "usageVerdict": "grammatically_incorrect",
    "clueHint": "Is there a person right after the verb?",
    "learnerExplanation": "TELL someone: \"My teacher told me to bring my notebook.\" \"She told us a story.\" SAY something: \"She said, ‘Bring your notebook.’\" \"He said (that) he was tired.\" If you want a person with \"say\", add \"to\": \"He said hello to me.\"",
    "elementaryExplanation": "TELL + person 👤 (told me). SAY + words 💬 (said \"hello\").",
    "visualPattern": {
      "label": "Person or words",
      "tiles": [
        {
          "text": "told me",
          "role": "onset"
        },
        {
          "text": "said \"hello\"",
          "role": "rime"
        }
      ]
    },
    "jaSummary": "tell のあとには人（tell me）、say のあとには言葉（say \"hello\"）。「先生が〜するように言った」は told me to …。say で人を入れるときは say to me。",
    "linguisticExplanation": "\"Tell\" is ditransitive with an obligatory recipient (and allows object-control infinitives); \"say\" is monotransitive with a propositional/quotation object, and the addressee appears only in a to-PP.",
    "naturalAlternatives": [
      {
        "phrase": "My teacher told me to bring my notebook.",
        "note": "tell + person + to."
      },
      {
        "phrase": "She said, \"Bring your notebook.\"",
        "note": "say + words."
      },
      {
        "phrase": "He said sorry to me.",
        "note": "say + to + person."
      }
    ],
    "whenOriginalIsCorrect": [
      "Never \"said me\". Fixed phrases: tell a lie, tell the truth, tell a story, say hello, say goodbye."
    ],
    "exceptionsAndVariations": [
      "\"Tell\" without a person in fixed phrases: \"tell the truth\", \"tell the time\"."
    ],
    "thinkPrompt": "Which is right?",
    "thinkOptions": [
      {
        "id": "a2",
        "label": "Ken said me about his trip.",
        "isBest": false,
        "verdictNote": "\"Say\" can’t take a person directly."
      },
      {
        "id": "a1",
        "label": "Ken told me about his trip.",
        "isBest": true,
        "verdictNote": "Yes: tell + person."
      }
    ],
    "transferPrompt": "\"She ____ goodbye and left.\"",
    "transferOptions": [
      {
        "id": "t1",
        "label": "said",
        "isBest": true,
        "verdictNote": "Right: say goodbye (the words)."
      },
      {
        "id": "t2",
        "label": "told",
        "isBest": false,
        "verdictNote": "\"Told goodbye\" needs a person and doesn’t fit."
      }
    ],
    "relatedDiscoveryIds": [
      "mystery-want-you-to",
      "mystery-hear-vs-listen"
    ],
    "relatedSkillIds": [
      "skill-everyday-dialogues",
      "skill-infinitives-gerunds-modals"
    ],
    "relatedUnits": [
      {
        "gid": "g9",
        "uid": "u3",
        "reason": "NH3 Unit 3 practises tell / ask + person + to."
      }
    ],
    "sources": [
      "Swan: Practical English Usage (say and tell)",
      "English Folder: Told and Said"
    ],
    "sourceProvenance": {
      "documentTitle": "Verbs",
      "sectionHeading": "Told and Said",
      "origin": "developed_from_observation",
      "note": "Grammar point from this section of Renjith’s English Folder notes, rewritten as a student-facing mystery and linked to the New Horizon unit that teaches it."
    },
    "reviewStatus": "needs_linguistic_review",
    "classroomPrompt": "Message relay: one student whispers an instruction; the next reports \"She told me to…\" and quotes \"She said, ‘…’\"."
  },
];
