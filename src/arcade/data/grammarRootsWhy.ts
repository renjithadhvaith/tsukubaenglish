/* 🧠 Grammar Roots: a linguist's explanation for every pattern and every branch (26 Nov 2026).
   ROOT_IDEA[id]: the big idea from first principles (what job the pattern does) + a picture (analogy or metaphor).
   ROOT_DEEP['child>simpler']: why the simpler pattern must come first: what the two share, and the ONE new step. */
export const ROOT_IDEA: Record<string, { idea: string; pic: string }> = {
 "1": {
  "idea": "Every language needs a way to say what something IS. English does it with a tiny linking verb, be (am / is / are), which joins a thing to a name or a description. It carries almost no meaning of its own; its job is to connect, and to show who and when.",
  "pic": "Be is an equals sign with a clock on it: “I = Ken”, “it = a cat”, and the form (am / is / was) tells you who and when."
 },
 "2": {
  "idea": "The second basic sentence is doer + action + thing: I like cats. English is strict about the order (Subject–Verb–Object), because word order, not little endings like Japanese が and を, tells you who does what to whom.",
  "pic": "A train with three carriages that are always coupled in the same order: engine (who), coupling (does), wagon (what). Swap them and the meaning crashes: “Cats like I.”"
 },
 "3": {
  "idea": "To turn a statement into a yes/no question, English moves a helper word to the front. A sentence with no helper borrows the empty helper do: You like cats → Do you like cats? The rest of the sentence stays the same.",
  "pic": "A flag raised in front of the sentence: “Question coming!” In Japanese the flag (か) flies at the end; in English it flies at the start."
 },
 "4": {
  "idea": "A wh-question asks for a missing piece. The gap is filled with a wh-word (what, where, who), and that word jumps to the very front: You like WHAT? → What do you like? It uses the yes/no question machinery, plus a jump.",
  "pic": "A sentence with one puzzle piece missing; the wh-word is the empty-shaped piece held up at the front: “Which piece goes here?”"
 },
 "5": {
  "idea": "Adjectives describe. In English an adjective can’t make a sentence alone (✗ The cat cute); it needs be to link it to the noun: The cat is cute. Japanese adjectives work like verbs (かわいい is complete), which is why learners drop be.",
  "pic": "The adjective is a sticker and be is the glue. Without the glue the sticker falls off."
 },
 "6": {
  "idea": "“have” is an ordinary action-shaped verb in the present simple: I have a cat. Its meaning is possession or relationship, but its grammar is exactly I like cats. Later, have also becomes a helper (I have seen), so knowing it as a normal verb first matters.",
  "pic": "A familiar tool that later gets a second job: today it holds things (I have a cat); in JHS 3 it holds time (I have seen…)."
 },
 "7": {
  "idea": "The imperative is a sentence with the subject left out: (You) look at the cat! The verb is in its bare base form, with no -s and no tense, because the action hasn’t happened yet; it is a request for the future.",
  "pic": "A remote control button: just the action word, pressed for the listener. No “who” is needed, because the who is always you."
 },
 "8": {
  "idea": "“want” expresses desire, and in English it behaves exactly like like: subject + want + thing. It matters as a root because want is the doorway to “want to + verb”, the to-infinitive.",
  "pic": "A shopping list with one item on it: I want a cat. Soon the list will hold actions, not only things (I want to see…)."
 },
 "9": {
  "idea": "Can is a modal: a helper that adds a meaning (ability or possibility) and is followed by the bare base verb. Modals never take -s or to: Cats can jump (✗ cans jump, ✗ can to jump).",
  "pic": "Can is a booster pack clipped in front of the verb. The verb itself stays plain; the booster carries the extra meaning."
 },
 "10": {
  "idea": "“would like” is the polite cousin of want. It combines a modal (would, the past/distant form of will) with like. The distance of would softens the request, the way past-like forms make Japanese politer (〜たいのですが).",
  "pic": "Taking one step back before you ask: the step back (would) is what makes it polite."
 },
 "11": {
  "idea": "A gerund turns an action into a thing: see → seeing. Because it now acts like a noun, it can sit in the object slot of I like ___: I like seeing cats. Same sentence shape, new kind of filler.",
  "pic": "Freezing an action into an ice cube: the moving verb becomes a solid thing you can put in a box (the object slot)."
 },
 "12": {
  "idea": "The infinitive of purpose answers WHY: I go out to see the cat. It is the to + verb chunk you already know, now attached to a whole sentence to explain its goal (= in order to).",
  "pic": "An arrow pointing at a target: the action happens, and “to see the cat” is where the arrow is aimed."
 },
 "13": {
  "idea": "The to-infinitive is a verb packed for travel: to + base verb. It lets one verb become the object of another: I want to see the cat. The base verb is the same one used in imperatives.",
  "pic": "A verb in a suitcase marked “to”: it can travel into places only nouns usually go."
 },
 "14": {
  "idea": "Adverbs describe HOW an action happens: The cat runs fast. They add detail to the verb, not to the noun, so they attach to a complete action sentence.",
  "pic": "Adjectives paint the things; adverbs paint the movement."
 },
 "15": {
  "idea": "English has no future ending on verbs. It builds the future with helpers: will + base verb (a decision or prediction) or be going to + base verb (a plan already in motion), which reuses be.",
  "pic": "English future is a vehicle you assemble: a helper engine (will or am going to) plus the plain verb as the passenger."
 },
 "16": {
  "idea": "The simple past moves the whole sentence back in time by changing the verb: see → saw, like → liked. Everything else stays: I saw a cat has the same shape as I see a cat.",
  "pic": "Same photo, older date stamp: the picture (sentence shape) is unchanged; only the time label on the verb changes."
 },
 "17": {
  "idea": "Modal verbs (may, should, must) all work like can: helper + bare verb, never -s or to. Each one adds an attitude: advice (should), permission (may), strong necessity (must).",
  "pic": "A family of booster packs with the same plug: once you know how can plugs in, every modal plugs in the same way."
 },
 "18": {
  "idea": "Frequency adverbs (always, often, sometimes, never) say how often. They have a fixed home: before the main verb (I always see cats) but after be (I am always happy).",
  "pic": "A dial from 0% to 100% placed just before the action: never… sometimes… often… always."
 },
 "19": {
  "idea": "The present continuous (be + verb-ing) shows an action in the middle of happening: I am watching the cat. It glues two roots together: be (am) as the link, and the -ing form of an action verb.",
  "pic": "A live camera: be says “right now”, and -ing shows the action still running."
 },
 "20": {
  "idea": "The past of be (was / were) moves descriptions back in time: The cat was small. It is the be root with a past date stamp.",
  "pic": "The equals sign from the be root, written in yesterday’s ink."
 },
 "21": {
  "idea": "The past continuous (was + verb-ing) is a live camera from the past: I was watching the cat (when the phone rang). It needs the live camera (be + -ing) and the past of be.",
  "pic": "Rewinding the live video to a moment in the past and pressing pause while the action is still running."
 },
 "22": {
  "idea": "The past participle (V3: seen, eaten, loved) is the verb form for “completed / done-to”. It is not a tense by itself; it is a building block used by the passive and the perfect.",
  "pic": "A spare part made in the factory of past forms: it doesn’t drive alone, but the perfect and the passive engines both need it."
 },
 "23": {
  "idea": "The third-person -s marks a present-tense verb when the subject is one other person or thing: Ken likes cats. It is the only person ending left in English, a fossil from Old English.",
  "pic": "An alarm bell that rings only when the subject is “he / she / it”: present tense + one other person → -s."
 },
 "24": {
  "idea": "“There is / are” introduces something new into the conversation: There is a cat. The dummy subject there fills the subject slot, so the real (new) thing can come later, where new information naturally sits.",
  "pic": "The stage curtain opening: “There is…” and a new actor walks on."
 },
 "25": {
  "idea": "Have to and must express necessity. Must is a modal (must + verb); have to is built from the ordinary verb have + to + verb, so it can change tense (had to) and take do in questions.",
  "pic": "Two keys for the same door: must is the modal key; have to is a homemade key built from have, so it fits more locks (past, questions)."
 },
 "26": {
  "idea": "“It is fun to see cats” moves a heavy to-infinitive subject (To see cats is fun) to the end and puts a dummy it in its place. English prefers short subjects and long endings.",
  "pic": "Putting the big suitcase at the back of the car so the driver (subject slot) can see: it holds the seat, the suitcase rides at the end."
 },
 "27": {
  "idea": "Wh- + to-infinitive (how to feed, what to say) is a shortened question used as an object: I know how to feed the cat = I know how I should feed the cat.",
  "pic": "A question folded into a small package: the wh-word labels the package, and the to-infinitive is what’s inside."
 },
 "28": {
  "idea": "The first conditional links a possible condition to its result: If it is sunny, I will see the cat. The if-part uses the present (it states the condition); only the result uses will.",
  "pic": "A domino setup: if the first domino (the condition) falls, the second (will…) falls too."
 },
 "29": {
  "idea": "Conjunctions (when, because, if) join two full sentences and show how they relate: time, reason, condition. Each half is a complete sentence by itself.",
  "pic": "A coupling between two complete train cars; the coupling’s shape (because / when) tells you the relationship."
 },
 "30": {
  "idea": "A that-clause puts a whole sentence inside another as its object: I think [that cats are cute]. The word that is a container label and is often dropped: I think cats are cute.",
  "pic": "A sentence inside an envelope: that is the envelope, and it fits into the object slot of think, know or hope."
 },
 "31": {
  "idea": "SVOC (make + object + description) says a thing causes someone to be in a state: The cat makes me happy (= I am happy because of the cat). Inside it hides a mini be-sentence: me = happy.",
  "pic": "A sentence with a hidden equals sign: make me happy contains “I am happy”."
 },
 "32": {
  "idea": "SVOO (give + person + thing) lets a verb carry two objects: I gave Ken a cat. The receiver comes first and the gift second, unless you use to: I gave a cat to Ken.",
  "pic": "A delivery: first the address (Ken), then the parcel (a cat)."
 },
 "33": {
  "idea": "Comparatives and superlatives grade adjectives: cute → cuter (than) → cutest. Short words take -er/-est; long words take more/most. It is the adjective root with a measuring scale added.",
  "pic": "A ruler laid next to the adjective: it now shows how much, compared with something else."
 },
 "34": {
  "idea": "The passive (be + past participle) puts the receiver of the action in the subject slot: The cat is loved (by everyone). Be shows tense; the V3 shows “done-to”. The doer becomes optional.",
  "pic": "Turning the camera around: the same scene filmed from the receiver’s side; be + V3 is the camera’s new lens."
 },
 "35": {
  "idea": "The present perfect (have + V3) connects a past event to NOW: I have seen the cat (and that matters now: experience, result or continuation). It reuses have as a helper and the V3 form.",
  "pic": "A bridge from the past to today: have is the near bank (now), the V3 is the far bank (the event)."
 },
 "36": {
  "idea": "The present perfect continuous (have been + -ing) is an action that started in the past and is still running now: I have been watching the cat for an hour. It combines the bridge (have + V3: been) with the live camera (-ing).",
  "pic": "A bridge with a live camera on it: the action began on the far bank and is still moving across."
 },
 "37": {
  "idea": "An indirect question puts a question inside a statement or another question: Do you know [where the cat is]? Inside the box, the question loses its question word order and becomes a normal statement.",
  "pic": "A question wrapped in polite gift paper: the wrapper (Do you know…) is the question; the gift inside calms down to statement order."
 },
 "38": {
  "idea": "“It is easy for me to feed cats” adds who the experience is for: for + person, placed before the to-infinitive. It is the It is ~ to ~ pattern with a person label added.",
  "pic": "The same suitcase at the back of the car, now with a name tag: for me."
 },
 "39": {
  "idea": "The second conditional (if + past, would + verb) talks about unreal or unlikely situations now: If I had a cat, I would be happy (but I don’t). The past form here means distance from reality, not past time.",
  "pic": "Stepping back from reality: the past tense is a step away from what is true, and would is the result on that imaginary side."
 },
 "40": {
  "idea": "A reduced relative clause drops “who is / which is” from a relative clause: the cat (that is) sleeping there. What is left is an -ing or V3 phrase hanging after the noun.",
  "pic": "A ghost eraser that rubs out only “who is / which is”; the -ing or V3 part stays and does the describing."
 },
 "41": {
  "idea": "A relative clause attaches a whole sentence to a noun to describe it: cats [that are yellow]. The relative word (who / which / that) points back to the noun, like a wh-word does in a question.",
  "pic": "A name tag that is itself a sentence, clipped onto the noun."
 },
 "42": {
  "idea": "“I wish + past” wants something that is not true now: I wish I had a cat (I don’t). It uses the same distance-from-reality past as the second conditional.",
  "pic": "Looking through a window into an imaginary room; the past tense is the glass between reality and the dream."
 },
 "43": {
  "idea": "Causatives (let / make / help + person + bare verb) say who allows or causes someone else’s action: My mom let me keep the cat. The second verb is bare, like an imperative.",
  "pic": "A command passed along: mom gives the go-ahead, and the bare verb (keep) is the action she allows."
 },
 "44": {
  "idea": "“want + person + to + verb” wants someone else to do something: I want you to feed the cat. It combines want to + verb with an object person in the middle.",
  "pic": "The want-to suitcase handed to another person: the person (you) is who will carry it."
 }
};
export const ROOT_DEEP: Record<string, string> = {
 "6>2": "I have a cat is built exactly like I like cats: subject + present verb + object. Only the verb changes. Learning have here first, as a normal verb, prevents confusion in JHS 3, when have also becomes a helper (I have seen).",
 "7>2": "An imperative is a present-simple sentence with the subject you removed: (You) look at the cat. If students already control the bare verb in I like cats, they know what is left when the subject disappears. Like taking the driver out of a car whose engine already runs.",
 "8>2": "I want a cat is I like cats with a new verb in the same slot. The skill being reused is the S-V-O order. Want matters because it is the gateway to want to + verb.",
 "9>2": "Cats can jump adds a helper in front of the bare verb of a present-simple sentence. Without a solid plain verb (jump, like), there is nothing for can to boost. First the engine, then the turbo.",
 "10>8": "I would like a cat means the same as I want a cat, said more gently. Students must know the plain meaning (want) before they can learn its polite version, like knowing the word before learning its honorific form.",
 "10>9": "Would is a modal like can: helper + bare verb, no -s, no to. Students who already plug can into a sentence can plug would in the same way. Same plug, softer meaning.",
 "11>2": "I like seeing cats keeps the I like ___ frame and puts an action (seeing) where a thing (cats) used to be. The frame must be automatic first, so the only new step is freezing the verb into a noun with -ing.",
 "12>13": "In I go out to see the cat, the to see chunk is the same to-infinitive as in I want to see the cat. The new step is its job: not the object of want, but the reason for the whole action (in order to). You learn the tool before using it for a new purpose.",
 "13>7": "To see uses the bare verb see, the same form as the imperative Look! Students who know that the bare verb means the action, with no time and no person, can pack it into to + verb. The imperative is the raw ingredient; the to-infinitive is the packed lunch.",
 "13>8": "I want to see the cat is I want a cat with an action in the object slot instead of a thing. Want first takes nouns (a cat), then actions (to see). Same slot, bigger content.",
 "14>2": "The cat runs fast is a present-simple sentence with a how-word added after the verb. The adverb describes the action, so there must first be a complete action sentence to describe. You need the dance before you can say how it is danced.",
 "15>1": "I am going to see the cat uses am as its helper, so the be root must be automatic. If be is shaky, learners say “I going to” or “I am go to”. The future-with-be is a be-sentence pointing forward.",
 "15>2": "In I will see a cat, the verb see is the same bare verb as in present-simple sentences. Will only adds the future time. English future is the present-simple engine with a time helper in front.",
 "16>2": "I saw a cat is I see a cat with a past form of the verb. The sentence shape is identical, so the only new thing to learn is the verb’s past form. Same photo, new date.",
 "17>9": "Should, may and must plug into a sentence exactly like can: helper + bare verb. Once can works, every other modal is just a new meaning in the same socket.",
 "18>14": "Always and often are adverbs too, but about how often, not how. Students who know that adverbs add detail to an action learn one new rule: frequency adverbs go before the main verb (I always see) but after be (I am always).",
 "19>1": "I am watching uses am as its first half. The be root (am / is / are matching the subject) must be secure, or learners drop it: “I watching”. The present continuous is a be-sentence whose description is an action in progress.",
 "19>2": "The -ing half (watching) comes from an action verb the learner already uses in the present simple (watch). The continuous adds the be glue and the -ing ending. One known verb, two new pieces of clothing.",
 "20>1": "The cat was small is The cat is small moved into the past. Was / were must match the subject, just as am / is / are do. Same equals sign, past ink.",
 "20>16": "Was is the past of be, so it follows the same idea as saw for see: a past form of the verb. Students who already feel that past = a changed verb form see that be changes too: is → was, are → were.",
 "21>19": "I was watching is the live camera (I am watching) set in the past. The -ing action in progress is already understood; only the be helper changes to was.",
 "21>20": "The helper in the past continuous is was / were, so the past of be must already match subjects automatically (I was, they were). Then adding -ing is the only new step.",
 "22>16": "For regular verbs, the past participle looks the same as the simple past (liked, liked), so the simple past is the first step. Irregular verbs then show the difference (saw → seen, ate → eaten): a second form for “done”.",
 "23>2": "Ken likes cats is I like cats with the subject changed to one other person, and the verb gets -s. The -s is a small change on a sentence students already own. Without the base sentence, the -s has nothing to attach to.",
 "24>1": "There is a cat is a be-sentence with a dummy subject (there) in front. The verb must match what comes after it (There is a cat / There are cats), which is the be agreement learned at the root.",
 "25>17": "Must works like should (modal + bare verb). Have to means almost the same but is built from have, so it can change tense (had to) and use do in questions. Knowing modals first shows what have to is copying.",
 "26>13": "It is fun to see cats rests on the to-infinitive to see cats. The new step is moving that to-infinitive out of the subject position and leaving it as a placeholder. You can only move a block you can already build.",
 "27>4": "How to feed the cat starts with a wh-word, just like How do you feed the cat? Students who know what each wh-word asks (how = way, what = thing, where = place) understand what kind of answer the phrase stands for.",
 "27>13": "The second half, to feed, is the to-infinitive. Wh- + to-infinitive is a question word plus the to-chunk, meaning “what someone should do”. Two known pieces joined into one new unit.",
 "28>15": "The result half of a conditional (I will see the cat) is a future sentence. Learners must already use will + bare verb before attaching it to a condition.",
 "28>29": "If works like when and because: it joins two complete sentences. Students who already join I like cats + they are cute with because can join it is sunny + I will see the cat with if. The new rule: no will inside the if part.",
 "29>2": "Each half of I like cats because they are cute is a complete present-simple sentence. A conjunction only joins sentences; it cannot fix a broken one. Two good bricks first, then the mortar.",
 "30>29": "That in I think that cats are cute joins two sentences like because does, but here the second sentence becomes the object of think (what I think). Joining sentences is already familiar; the new idea is a sentence used as a thing.",
 "31>2": "The cat makes me happy has the familiar S-V-O frame (The cat makes me…). The new piece is one extra word describing the object.",
 "31>5": "The extra word (happy) is an adjective, and SVOC hides a small be-sentence inside: makes me happy = makes “I am happy” true. Without the adjective root (The cat is cute), the hidden equals sign is invisible.",
 "32>2": "I gave Ken a cat is an S-V-O sentence (I gave a cat) with a second object added before the first: the receiver. You add a second parcel only after you can deliver one.",
 "33>5": "Cuter than measures the adjective cute. Students must use adjectives with be first (This cat is cute); the comparative then adds -er / more and than. You need the thing before you can measure it.",
 "34>1": "In The cat is loved, the helper is a be-verb, and it carries the tense and agreement (is / was / are). Weak be means broken passives: “The cat loved by everyone.”",
 "34>22": "The other half of the passive is the past participle (loved, eaten). Without the V3 form, learners write “The window is broke”. The passive is be + V3; both pieces must be ready.",
 "35>6": "I have seen uses have as a helper, and it behaves like the have in I have a cat: have / has agreement and contractions (I’ve). Knowing the verb have first makes the helper familiar, and the meaning link helps: I “hold” this experience now.",
 "35>22": "The second half of the present perfect is the V3 form: have seen, have eaten. Students who can’t produce seen / eaten produce “have saw”. The bridge needs both banks.",
 "36>19": "Have been watching ends with the -ing action in progress from the present continuous (am watching). The live-camera idea must already be clear.",
 "36>35": "Have been comes from the present perfect: have + been (the V3 of be). The perfect continuous is the perfect bridge with an action still running on it, so the bridge comes first.",
 "37>3": "Do you know where the cat is? is wrapped in a yes/no question (Do you know…?). Students use that frame first, then learn to put a second question inside it.",
 "37>4": "The inside of the box (where the cat is) is a wh-question that has lost its question order. Students must first know the normal wh-question (Where is the cat?) to see what changes inside: the inversion is undone.",
 "38>26": "It is easy for me to feed cats is It is fun to see cats with for + person added. The dummy-it frame must be automatic before a third piece is added.",
 "39>16": "If I had a cat uses the past form had, but it means “not true now”, not yesterday. Students who already use the past for time can learn its second job: distance from reality. The past works like a telescope: it can look back in time or away from what is real.",
 "39>28": "The second conditional has the same if + result shape as the first. Only the distance changes: real possibility (if it is, I will) vs. imagination (if it were, I would). Students compare a known pattern with its imaginary twin.",
 "40>22": "Many reduced relatives use participles: the cat sleeping there (-ing), a window broken by Ken (V3). Students need these verb forms before they can hang them after a noun.",
 "40>41": "A reduced relative is a full relative clause with who is / which is erased: the cat (that is) sleeping there. You can only shorten a sentence you can say in full.",
 "41>2": "The clause inside (that are yellow, that I like) is a complete small sentence. Relative clauses attach whole sentences to nouns, so building simple sentences must be automatic.",
 "41>4": "Relative words (who, which, where) are the same words as question words, and they work in a similar way: they point to a missing piece. Cats that I like: the object of like has moved to the front and become that.",
 "41>5": "Many relative clauses describe like adjectives: yellow cats → cats that are yellow. Students who know adjectives describe nouns see a relative clause as a big adjective placed after the noun.",
 "42>16": "I wish I had a cat uses the past form had to mean not true now. The past form must be known first, before its second use (unreal now) can be taught.",
 "42>39": "Wish uses the same unreal past as the second conditional: If I had a cat… / I wish I had a cat. Learning one shows how the other works. It is the if-half without the result.",
 "43>7": "Let me keep the cat: the verb after the person (keep) is bare, like an imperative. Students already know bare verbs as commands, so let me keep reads like “permission to do the command keep”.",
 "43>31": "Let / make + person + action has the SVOC frame (make me happy) with an action instead of a description. Students who understand that the object can be followed by what happens to it are ready for causatives.",
 "44>13": "I want you to feed the cat is I want to feed the cat with another person inserted as the one who will do it. The want to + verb chunk must already be solid.",
 "44>31": "The object person in the middle (want YOU to…) follows the SVOC idea: verb + object + what the object does or is. Same frame as make me happy, now with a to-infinitive."
};
