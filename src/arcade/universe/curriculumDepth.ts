/* 📚 Tsukuba Learning Universe — Curriculum Depth & Cognitive Progression Metadata
   Separates official project/textbook sources (units.ts, keySentences.ts, comics.ts, jhsQuiz.ts)
   from clearly labeled teacher-created supplementary examples.
   Never misrepresents generated examples as official textbook quotations. */

export interface UnitCurriculumDepth {
  communicationObjective: string;
  languageFunctions: string[];
  priorLearning: string;
  supportsLaterLearning: string;
  /** Clearly labeled teacher-created supplementary examples — NOT official textbook quotes. */
  supplementaryExamples: string[];
  sourceNote: string;
}

export interface SkillProficiencyProgression {
  recognition: string;
  comprehension: string;
  controlledProduction: string;
  independentProduction: string;
  interaction: string;
  transfer: string;
}

/* ==================== GRADE 7 DEPTH (g7/u3–g7/u9) + g6/u9 + g8/u0 ==================== */
export const UNIT_CURRICULUM_DEPTH: Record<string, UnitCurriculumDepth> = {
  'g6/u9': {
    communicationObjective:
      'Grade-wide consolidation placeholder intended to review vocabulary and expressions across New Horizon 6 (Units 1–8).',
    languageFunctions: [
      'Recalling Grade 6 vocabulary across daily life, weekend stories, countries, animals, and future dreams.',
    ],
    priorLearning: 'New Horizon 6 Units 0–8.',
    supportsLaterLearning: 'Smooth transition into Junior High Year 1 (New Horizon 1).',
    supplementaryExamples: [],
    sourceNote:
      'Intentionally an empty review placeholder in units.ts (review: true, 0 words, 0 sentences, no KEY_SENTENCES). Retained as needs_review rather than artificially forced into a new skill.',
  },
  'g7/u3': {
    communicationObjective:
      'Introduce your school, ask and answer Wh-questions (What / Who / How / When / Where), and explain how and when you take part in school life.',
    languageFunctions: [
      'Asking and answering What/Who questions with be-verb',
      'Explaining daily commute & schedules with How/When/Where',
      'Using days of the week, months, dates, and school locations',
    ],
    priorLearning: 'Elementary days/months (G4 U3, G5 U2), daily routines (G4 U9, G6 U2), and basic What/Where questions.',
    supportsLaterLearning: '3rd-person present (G7 U5), school-life comparisons (G8 U6), and indirect questions (G9 U4).',
    supplementaryExamples: [
      'What is your school symbol? — It is a blue bird.',
      'Who is your favorite character? — My favorite character is Tsunagi.',
      'When do you have music class? — I have music class on Friday.',
    ],
    sourceNote:
      'Official grammar goal & 76 words in units.ts + 11 official patterns in keySentences.ts + comic "The Aliens Visit Our School!". Supplementary examples above are teacher-created.',
  },
  'g7/u4': {
    communicationObjective:
      'Ask about quantities, time, and sports with a friend in New Zealand, and give simple friendly instructions using imperatives.',
    languageFunctions: [
      'Asking exact quantities ("How many + plural noun + do you have?")',
      'Asking and telling time ("What time is it?")',
      'Asking about sports ("What sports do you play?") and giving imperatives ("Come to…", "Don’t…")',
    ],
    priorLearning: 'Counting 1–20 (G3 U3), sports vocabulary (G3 U5, G5 U3), telling time (G4 U4).',
    supportsLaterLearning: 'Countability & regional plurals (kiwifruit/sheep), polite requests vs. imperatives (G8 U4).',
    supplementaryExamples: [
      'How many puppies do you have? — I have two puppies.',
      'What sports do you play? — I play basketball and tennis.',
      'Don’t worry! Come to the front of the class.',
    ],
    sourceNote:
      'Official grammar goal & 40 words in units.ts + 9 official patterns in keySentences.ts + comic "The Aliens Visit New Zealand!". Supplementary examples above are teacher-created.',
  },
  'g7/u5': {
    communicationObjective:
      'Describe another person’s daily life, hobbies, and work using 3rd-person singular present tense (affirmative, negative, and Does-questions).',
    languageFunctions: [
      'Describing a third person’s habits ("He lives / speaks / writes…")',
      'Negating 3rd-person statements ("She does not speak…")',
      'Asking and answering Does-questions ("Does he live near the beach?")',
    ],
    priorLearning: '1st/2nd-person present simple (G7 U1) and 3rd-person pronouns he/she (G5 U4, G7 U2).',
    supportsLaterLearning: 'Contrasting present habits with present continuous (G7 U7) and narrating others’ experiences in Present Perfect (G9 U1).',
    supplementaryExamples: [
      'My brother lives in Hawaii and works as a tour guide.',
      'Does he write a travel blog on weekends? — Yes, he does.',
      'He does not surf every day, but he swims with dolphins.',
    ],
    sourceNote:
      'Official grammar goal & 37 words in units.ts + 7 official patterns in keySentences.ts + comic "Zib’s Brother in Hawaii". Supplementary examples above are teacher-created.',
  },
  'g7/u6': {
    communicationObjective:
      'Talk about a cultural performance (rakugo), ask about ownership, refer to people with object pronouns, and ask preference choices.',
    languageFunctions: [
      'Referring to people with object pronouns ("Do you know him/her?")',
      'Asking and stating possession ("Whose cushion is this? — It is mine.")',
      'Asking A-or-B choice questions ("Which do you like, A or B?")',
    ],
    priorLearning: 'Subject pronouns & possessive determiners my/your (G5 U4, G7 U2) and expressing likes (G3 U4–U5).',
    supportsLaterLearning: 'Clear pronoun tracking in longer JHS2–3 narratives, passive evaluations (G8 U7), and relative clauses (G9 U5).',
    supplementaryExamples: [
      'Whose towel is this? — It is hers.',
      'Which do you like better, the fan or the cushion? — I like the fan.',
      'Do you know him? — Yes, he is a rakugo performer from the U.K.',
    ],
    sourceNote:
      'Official grammar goal & 37 words in units.ts + 4 official patterns in keySentences.ts + comic "A Rakugo Show from the U.K.". Supplementary examples above are teacher-created.',
  },
  'g7/u7': {
    communicationObjective:
      'Describe actions happening right now during an online town tour, contrast them with daily habits, and react with exclamations.',
    languageFunctions: [
      'Contrasting daily habits (present simple) with actions in progress (present continuous)',
      'Asking about ongoing actions ("Are you watching…?", "What are they doing?")',
      'Reacting naturally with exclamatory patterns ("How nice!", "What a big market!")',
    ],
    priorLearning: 'Be-verb am/is/are (G7 U1–U2) and present simple habits (G6 U2, G7 U1/U5).',
    supportsLaterLearning: 'Past continuous (G7 U10) and future "be going to" (G8 U1).',
    supplementaryExamples: [
      'I walk to the market every day, but I am taking a bus now.',
      'Are you buying a souvenir right now? — Yes, I am.',
      'Look at that palace! What a beautiful place!',
    ],
    sourceNote:
      'Official grammar goal & 41 words in units.ts + 9 official patterns in keySentences.ts + 2 comics ("The Cat Takes the Tour!", "It Is Raining on Our Tour"). Supplementary examples above are teacher-created.',
  },
  'g7/u8': {
    communicationObjective:
      'Express personal goals and global volunteer actions using want/try + to-infinitive, and describe impressions with linking verbs.',
    languageFunctions: [
      'Expressing intentions and effort ("She wants to help", "I try to reduce waste")',
      'Asking about goals ("What do you want to do?")',
      'Describing appearances and states ("The children look happy.")',
    ],
    priorLearning: 'Elementary "I want to go to / join…" (G6 U4, G6 U8) and basic adjectives.',
    supportsLaterLearning: 'Adverbial/adjectival infinitives & Dummy "It" (G8 U3), Wh- + to-infinitive (G8 U5), and "want + object + to" (G9 U3).',
    supplementaryExamples: [
      'My cousin works as a volunteer in Kenya and wants to build a well.',
      'What do you want to do for our town? — I want to reduce plastic waste.',
      'The children look very happy in this photo.',
    ],
    sourceNote:
      'Official grammar goal & 55 words in units.ts (0 complete sentences in units.ts) + 6 official patterns in keySentences.ts + comic "Think Globally, Act Locally!". Supplementary examples above are teacher-created.',
  },
  'g7/u9': {
    communicationObjective:
      'Share and ask about winter vacation memories using regular (-ed) and irregular simple past tense verbs and Did-questions.',
    languageFunctions: [
      'Narrating past events with regular (-ed) and irregular (went, ate, bought) verbs',
      'Forming past negatives ("I did not buy…")',
      'Asking and answering past Yes/No questions ("Did you eat…?")',
    ],
    priorLearning: 'Elementary past-tense story chunks (G6 U3 My Weekend, G6 U7 My Best Memory) and Do/Does questions (G7 U1/U5).',
    supportsLaterLearning: 'Past be & past continuous (G7 U10), Spring Vacation bridge (G8 U0), and Present Perfect experience (G9 U1).',
    supplementaryExamples: [
      'I stayed with my grandparents and went snowboarding during winter vacation.',
      'Did you buy a New Year’s charm? — Yes, I did.',
      'I did not play board games, but I relaxed at home.',
    ],
    sourceNote:
      'Official grammar goal & 49 words in units.ts + 10 official patterns in keySentences.ts + comic "The Aliens’ Winter Vacation". Supplementary examples above are teacher-created.',
  },
  'g8/u0': {
    communicationObjective:
      'Warm-up JHS2 bridge unit: recount spring vacation experiences using simple past verbs and casual conversational markers ("actually", "by the way").',
    languageFunctions: [
      'Revisiting simple past regular & irregular verbs ("I went to…", "I stayed…", "We had…")',
      'Asking and answering about past holidays ("How was your spring vacation?")',
      'Adding natural spoken transitions ("actually", "by the way")',
    ],
    priorLearning: 'JHS1 simple past & past be-verb (G7 U9–U10).',
    supportsLaterLearning: 'Future travel planning (G8 U1) and local food storytelling (G8 U2).',
    supplementaryExamples: [
      'How was your spring vacation? — It was great! I stayed in Hokkaido.',
      'Actually, I ate instant ramen at home instead of going to a shop.',
      'By the way, did you have a fun spring break?',
    ],
    sourceNote:
      'Incomplete data entry in units.ts (generic goal, 7 words, 0 sentences), verified via keySentences.ts ("I went to ___.", "I ___ ed."), jhsQuiz.ts, quizExtra.ts, and comic "Sora’s Ramen Vacation". Marked partially_mapped until units.ts goal & sentences are completed.',
  },
};

/* ==================== COGNITIVE PROGRESSION STAGES FOR ALL 22 SKILLS ==================== */
export const SKILL_PROFICIENCY_PROGRESSION: Record<string, SkillProficiencyProgression> = {
  'skill-alphabet-phonics': {
    recognition: 'Identify uppercase A–Z and lowercase a–z shapes and distinguish mirror letters (b/d, p/q).',
    comprehension: 'Match spoken letter names and initial phonics sounds to target words.',
    controlledProduction: 'Trace and copy letters accurately on 4-line guides.',
    independentProduction: 'Spell own name and familiar nouns aloud without visual prompts.',
    interaction: 'Ask and answer "How do you spell your name?" with a partner.',
    transfer: 'Decode unfamiliar textbook words using initial and common letter-sound patterns.',
  },
  'skill-nouns-recognition': {
    recognition: 'Recognise spoken and written everyday nouns (foods, animals, shapes, school items).',
    comprehension: 'Connect English noun pronunciation to real objects without katakana confusion.',
    controlledProduction: 'Name pictured objects in drills, chants, and flashcards.',
    independentProduction: 'Select accurate nouns to describe personal favorites and belongings.',
    interaction: 'Exchange object/item names in guessing games and classroom Q&A.',
    transfer: 'Categorise newly encountered nouns into themes (food, nature, school, world).',
  },
  'skill-singular-plural': {
    recognition: 'Notice -s/-es endings and zero-plural nouns (fish, sheep, kiwifruit) in speech and text.',
    comprehension: 'Distinguish whether a speaker means one item or multiple items.',
    controlledProduction: 'Convert singular nouns to plural after numbers 2–20.',
    independentProduction: 'Describe quantities of objects, animals, or days accurately in sentences.',
    interaction: 'Ask and answer "How many…?" using matching singular/plural forms.',
    transfer: 'Recognise context-dependent plurals (e.g. "fishes" for species, "kiwifruit" in NZ).',
  },
  'skill-countability': {
    recognition: 'Spot countable items (apples, sandwiches) vs. uncountable substances (bread, lettuce, rice).',
    comprehension: 'Understand how "a/an" vs. bare noun shifts meaning ("a chicken" vs. "chicken").',
    controlledProduction: 'Pair foods with "some" or partitives ("a slice of bread", "a head of lettuce").',
    independentProduction: 'Order dishes or describe local food ingredients naturally.',
    interaction: 'Role-play restaurant or market ordering with countable and uncountable items.',
    transfer: 'Interpret type-coercion plurals ("five artisan breads", "two lettuces" at a market).',
  },
  'skill-quantities-natural': {
    recognition: 'Identify numbers 1–20, prices, "a/an", "some", and measure expressions.',
    comprehension: 'Understand exact quantities, prices, and subtle "a" vs. "one" emphasis.',
    controlledProduction: 'State item counts and prices accurately in structured Q&A.',
    independentProduction: 'Describe quantities naturally in shopping, cooking, or class reports.',
    interaction: 'Negotiate orders and quantities in shop/restaurant role-plays.',
    transfer: 'Choose naturally between neutral "a/an" and contrastive "one" in real conversations.',
  },
  'skill-articles-basic': {
    recognition: 'Notice "a/an", "the", and zero article before nouns and institutions.',
    comprehension: 'Distinguish institutional meaning ("go to school") from building reference ("go to the school").',
    controlledProduction: 'Choose "a" vs. "an" before consonant/vowel sounds ("a pen", "an umbrella").',
    independentProduction: 'Describe daily routines and belongings using accurate determiners.',
    interaction: 'Clarify which specific object or place is meant during classroom exchanges.',
    transfer: 'Apply zero-article institution logic to new phrases ("go to bed", "at school", BrE "in hospital").',
  },
  'skill-generic-vs-specific': {
    recognition: 'Spot bare plurals/uncountables ("Hamburgers are…", "Curry is…") vs. possessive/specific forms ("My hamburger…").',
    comprehension: 'Tell whether a speaker means a general category or one specific item.',
    controlledProduction: 'Rewrite specific sentences into general cultural/factual statements.',
    independentProduction: 'Present food origins, animal habitats, or pop culture facts generically.',
    interaction: 'Discuss cultural products and personal favorites without mixing reference.',
    transfer: 'Interpret encyclopedic or news generalizations about new cultural topics.',
  },
  'skill-pronouns-reference': {
    recognition: 'Identify subject (he/she), object (him/her), possessive (mine/hers), and "There is/are".',
    comprehension: 'Track who owns what and who is being referred to across a short dialogue.',
    controlledProduction: 'Substitute nouns with accurate object or possessive pronouns.',
    independentProduction: 'Introduce family, heroes, and neighbourhood places clearly.',
    interaction: 'Ask and answer "Who is this?", "Whose is this?", and "Is there…?" in pairs.',
    transfer: 'Maintain clear pronoun reference across multi-sentence stories and phone calls.',
  },
  'skill-asking-questions': {
    recognition: 'Identify Wh-words (What, Who, How, When, Where, Whose, Which) and Yes/No auxiliaries.',
    comprehension: 'Match each question type to the exact kind of information requested.',
    controlledProduction: 'Assemble accurate question word order in drills and sentence builders.',
    independentProduction: 'Write original survey or interview questions for classmates.',
    interaction: 'Sustain multi-turn Q&A exchanges and follow-up questions.',
    transfer: 'Embed direct questions accurately inside polite indirect questions ("Do you know where…?").',
  },
  'skill-can-ability-vs-request': {
    recognition: 'Recognise "Let’s…", "Can you…?", and "Could you…?" in spoken and written prompts.',
    comprehension: 'Distinguish literal ability questions from indirect polite requests.',
    controlledProduction: 'Form affirmative/negative ability sentences and polite request frames.',
    independentProduction: 'State personal abilities and politely ask for help in role-plays.',
    interaction: 'Respond appropriately to requests ("Sure!") vs. ability checks ("Yes, I can.").',
    transfer: 'Adjust request politeness across peers, teachers, homestay hosts, and emergencies.',
  },
  'skill-preferences-wishes': {
    recognition: 'Recognise expressions of feelings, likes/dislikes, wants ("want to"), and wishes ("I wish…").',
    comprehension: 'Understand what others enjoy, hope to do, or wish were true.',
    controlledProduction: 'Complete "I like / don’t like / want to / wish I could…" frames accurately.',
    independentProduction: 'Share personal interests, future dreams, and global wishes.',
    interaction: 'Compare preferences and goals in class surveys and interviews.',
    transfer: 'Soften desires appropriately in real contexts ("I’d like…" at restaurants, "I wish…" for empathy).',
  },
  'skill-directions-places': {
    recognition: 'Identify town/school place names and directional commands (go straight, turn left/right).',
    comprehension: 'Follow spoken multi-step directions on a map to reach the target destination.',
    controlledProduction: 'Give 2–3 step directions using landmarks ("at the corner", "for two blocks").',
    independentProduction: 'Guide a visitor to a favorite place in town or school.',
    interaction: 'Ask "Where is…?" and confirm directions interactively.',
    transfer: 'Navigate unfamiliar maps or explain real Tsukuba/local routes.',
  },
  'skill-collocations': {
    recognition: 'Notice natural verb-noun pairings (play/go/do sports, borrow/lend, hear/listen to).',
    comprehension: 'Spot meaning differences in perception/direction verbs (hear vs. listen, borrow vs. lend).',
    controlledProduction: 'Choose the natural verb for sports, classroom favors, and media hobbies.',
    independentProduction: 'Describe hobbies, clubs, and everyday actions without literal L1 verb transfer.',
    interaction: 'Make natural classroom requests ("Can I borrow…?") and talk about music/sports.',
    transfer: 'Apply collocation patterns (ball/team vs. -ing vs. martial arts) to newly learned activities.',
  },
  'skill-verbs-time': {
    recognition: 'Recognise weather/time "It’s…", daily routine verbs, and frequency adverbs (always/usually/sometimes).',
    comprehension: 'Understand spoken schedules, clock times, and weather descriptions.',
    controlledProduction: 'State clock times, weather, and daily routines with "at + time".',
    independentProduction: 'Present a complete daily schedule with accurate time and frequency expressions.',
    interaction: 'Ask and compare daily routines and weekend plans with classmates.',
    transfer: 'Recognise placeholder "It" across weather, time, distance, and later preparatory "It is… to…".',
  },
  'skill-present-tense-forms': {
    recognition: 'Distinguish be-verb, general verbs (with 3rd-person -s/does), and present continuous (be + -ing).',
    comprehension: 'Tell whether a sentence describes a permanent fact/habit or an action happening right now.',
    controlledProduction: 'Conjugate affirmative, negative, and question forms accurately without mixing be + base verb.',
    independentProduction: 'Describe self, friends, and live scenes in short paragraphs.',
    interaction: 'Ask and answer Yes/No and Wh-questions about habits vs. current actions.',
    transfer: 'Self-monitor 3rd-person -s and be + -ing during spontaneous speaking and writing.',
  },
  'skill-past-future-perfect': {
    recognition: 'Recognise past (-ed / irregular), future (be going to / will), and Present Perfect (have/has + pp).',
    comprehension: 'Locate events accurately on a timeline (finished past vs. ongoing/experienced present vs. future).',
    controlledProduction: 'Form past statements/Did-questions, future plans, and Present Perfect with ever/never/yet/for/since.',
    independentProduction: 'Narrate past weekend/vacation memories, travel plans, and life experiences.',
    interaction: 'Ask follow-up questions about past events ("Did you…?", "How was it?") and experiences ("Have you ever…?").',
    transfer: 'Shift smoothly between past, present perfect, and future when telling real personal stories.',
  },
  'skill-infinitives-gerunds-modals': {
    recognition: 'Identify to-infinitives, gerunds (-ing nouns), obligation modals (have to/must), and causative help/let.',
    comprehension: 'Distinguish "must not" (prohibition) vs. "do not have to" (no obligation) and purpose infinitives.',
    controlledProduction: 'Construct "want/try to", "how to", "It is + adj + (for…) + to", and gerund subjects/objects.',
    independentProduction: 'Explain career goals, homestay rules, and conservation actions clearly.',
    interaction: 'Give advice and explain how to use products or follow shared rules.',
    transfer: 'Use preparatory "It is + adj + to…" and modals accurately in unfamiliar persuasive topics.',
  },
  'skill-clauses-comparisons-passive': {
    recognition: 'Identify conjunctions (when/if/because/that), comparatives/superlatives, passive voice, relatives, and indirect questions.',
    comprehension: 'Unpack multi-clause sentences to track cause, condition, comparison, and modified nouns.',
    controlledProduction: 'Combine two simple sentences using because, if, comparative/superlative, passive, or relative pronouns.',
    independentProduction: 'Present heritage sites, leadership qualities, or hypothetical wishes in complex sentences.',
    interaction: 'Ask polite indirect questions and defend opinions with comparisons and reasons.',
    transfer: 'Read and produce authentic multi-clause explanations in unfamiliar global or academic topics.',
  },
  'skill-register-politeness': {
    recognition: 'Notice politeness cues ("Would you like…?", "Sorry? / Pardon?", "This is…", "Speaking.").',
    comprehension: 'Gauge formality and social distance across friends, restaurants, teachers, and phone calls.',
    controlledProduction: 'Use polite conversation starters, reactions, and telephone phrases in guided dialogues.',
    independentProduction: 'Navigate restaurant ordering, homestay etiquette, and phone introductions naturally.',
    interaction: 'Keep a conversation going with natural reactions ("Really?", "How about you?") and clarification.',
    transfer: 'Adapt tone appropriately to unfamiliar real-world or cross-cultural situations.',
  },
  'skill-greetings-introductions': {
    recognition: 'Recognise greetings, self-introductions, and descriptive traits for family, teachers, and heroes.',
    comprehension: 'Understand key personal details (name, country, favorites, abilities, admired qualities).',
    controlledProduction: 'Deliver structured 2–4 sentence introductions of self or another person.',
    independentProduction: 'Introduce a personal hero, treasure, or club interest with supporting details.',
    interaction: 'Exchange warm greetings and follow-up questions with new classmates or visitors.',
    transfer: 'Introduce oneself confidently to international guests or online exchange partners.',
  },
  'skill-reasons-presentations': {
    recognition: 'Identify claim + reason structures ("Why? / Because…"), survey evidence, and presentation signposts.',
    comprehension: 'Follow a speaker’s main argument, supporting examples, and conclusion.',
    controlledProduction: 'Pair an opinion or recommendation with a clear "because" reason or comparison.',
    independentProduction: 'Plan and deliver a short structured presentation on Japan, animals, design, or global issues.',
    interaction: 'Respond to audience questions and discuss different viewpoints respectfully.',
    transfer: 'Present and justify personal opinions on unfamiliar social or school topics.',
  },
  'skill-everyday-dialogues': {
    recognition: 'Recognise turn-taking cues, short elliptical answers, and real-world dialogue patterns.',
    comprehension: 'Follow authentic multi-turn conversations in shops, trips, classrooms, and global topics.',
    controlledProduction: 'Rehearse scripted role-plays and information-gap exchanges.',
    independentProduction: 'Improvise natural responses based on what a partner actually says.',
    interaction: 'Collaborate in two-way dialogues, interviews, and cross-cultural discussions.',
    transfer: 'Communicate flexibly in real-world English encounters outside the textbook.',
  },
};
