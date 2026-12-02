import { Item, distinctPicCount, isSimpleWord } from '../lib/core';
import { useEffect, useState } from 'react';
/* ⚡ speed audit (15 Nov 2026): the checks below live inside the big game files, so importing them here put nearly
   every game into the Home page's first download. They now load on demand (needsHeavy.ts): Home starts fetching
   them once it is on screen, the Unit page waits for them (useNeedsReady), and the game player loads them first. */
type NeedsMod = typeof import('./needsHeavy');
let N: NeedsMod | null = null; let NP: Promise<NeedsMod> | null = null;
export const needsReady = (): boolean => !!N;
/** the game player already has the checks in its own download: it hands them over so they are ready at once */
export function provideNeeds(m: NeedsMod) { N = m; if (!NP) NP = Promise.resolve(m); }
export function loadNeeds(): Promise<NeedsMod> { if (!NP) NP = import('./needsHeavy').then(m => { N = m; return m; }); return NP; }
/** true once the checks are loaded (starts loading them) */
export function useNeedsReady(): boolean {
  const [ok, setOk] = useState(needsReady());
  useEffect(() => { if (ok) return; let on = true; void loadNeeds().then(() => { if (on) setOk(true); }); return () => { on = false; }; }, [ok]);
  return ok;
}
const lazyNeed = <K extends keyof NeedsMod>(k: K): NeedsMod[K] => ((...a: unknown[]) => {
  if (!N) throw new Error('game checks not loaded yet: call loadNeeds() first');
  return (N[k] as (...x: unknown[]) => unknown)(...a);
}) as NeedsMod[K];
const abcNeed = lazyNeed('abcNeed'), sentenceNeed = lazyNeed('sentenceNeed'), soundNeed = lazyNeed('soundNeed');
const slipNeed = lazyNeed('slipNeed'), comicNeed = lazyNeed('comicNeed'), langNeed = lazyNeed('langNeed'), jhsNeed = lazyNeed('jhsNeed');
const typeNeed = lazyNeed('typeNeed'), readAlongLines = lazyNeed('readAlongLines'), gmClipsFor = lazyNeed('gmClipsFor');
const rallyQuestions = lazyNeed('rallyQuestions'), lwNeed = lazyNeed('lwNeed'), ibNeedMsg = lazyNeed('ibNeedMsg');
export type Tab = 'Warm up' | 'Listen' | 'Sounds' | 'Speak' | 'Read & Write' | 'Sentences' | 'Think!' | 'Team' | 'Activities' | 'Fun';
export type Meta = { id: string; name: string; emoji: string; tab: Tab; desc: string; modes: string; isNew?: boolean; need: (pool: Item[], sents: string[], all: Item[]) => string | null };
const pics = (n: number) => (pool: Item[]) => distinctPicCount(pool) >= n ? null : `This game needs at least ${n} different pictures.`;
const g3Units = (units: readonly string[], label: string) => () => {
  try {
    const m = /^#?\/?g3\/(u\d+)\b/.exec(window.location.hash);
    return m && units.includes(m[1]!) ? null : `${label} is for Grade 3 (${units.join(', ')}).`;
  } catch {
    return null;
  }
};
export const GAME_META: Meta[] = [
  { id: 'flash', name: 'Flashcards', emoji: '🃏', tab: 'Warm up', desc: 'Tap to flip, or let Beat mode run for a class drill.', modes: '📱📺', need: p => p.length ? null : 'No words.' },
  { id: 'beat', name: 'Beat Chant', emoji: '🥁', tab: 'Warm up', desc: 'Say each word on the beat. It gets faster!', modes: '📺📱', isNew: true, need: pics(4) },
  { id: 'livingwords', name: 'Living Words', emoji: '💃', tab: 'Warm up', desc: 'Words act out their meaning: jump jumps, big grows, cold shivers! Copy them, act first, or guess the word.', modes: '📺📱', isNew: true, need: p => lwNeed(p) },
  { id: 'listen', name: 'Listen & Pick', emoji: '👂', tab: 'Listen', desc: 'Hear a word, then tap the right answer.', modes: '📱📺', need: pics(3) },
  { id: 'readalong', name: 'Read Along', emoji: '🎤', tab: 'Listen', desc: 'Karaoke reading: words light up, the ball bounces on the strong beats. Then read it yourself!', modes: '📱📺', isNew: true, need: (_p, s, _a) => readAlongLines('', s).length ? null : 'This unit has no complete sentences to read yet.' },
  { id: 'keygrab', name: 'Keyword Grab', emoji: '🔑', tab: 'Listen', desc: 'Tsunagi reads the words, you repeat and clap 👏👏. Hear the KEYWORD? Grab the eraser! TV teams, pair duel or solo.', modes: '📺📱', isNew: true, need: p => p.filter(i => /^[A-Za-z][A-Za-z' -]*[A-Za-z]$/.test(i.w || '')).length >= 3 ? null : 'This game needs at least 3 words.' },
  { id: 'carwash', name: 'Colour Car Wash', emoji: '🚗', tab: 'Listen', desc: 'A dirty toy car drives in. Listen for the colour and tap the right paint bucket!', modes: '📱📺', isNew: true, need: () => { try { return /^#?\/?g[3-6]\//.test(window.location.hash) ? null : 'Colour Car Wash is for elementary school (Grades 3–6).'; } catch { return null; } } },
  { id: 'g3howmany', name: 'How Many? 3D', emoji: '🍎', tab: 'Speak', desc: 'Count 1–20 clay 3D objects and practise asking and answering “How many…?”. Classroom TV ready!', modes: '📺📱', isNew: true, need: g3Units(['u3'], 'How Many? 3D') },
  { id: 'g3listenfind', name: 'Listen & Find 3D', emoji: '👂', tab: 'Listen', desc: 'Listen to the English quantity and find the matching group of 3D objects!', modes: '📺📱', isNew: true, need: g3Units(['u3', 'u5', 'u7', 'u8', 'u9'], 'Listen & Find 3D') },
  { id: 'g3train', name: 'Number Train 1–20', emoji: '🚂', tab: 'Think!', desc: 'Order, missing-number, mixed, and listening challenges on the 1–20 Number Train.', modes: '📺📱', isNew: true, need: g3Units(['u3'], 'Number Train 1–20') },
  { id: 'g3missingnum', name: 'Missing Number', emoji: '🧩', tab: 'Think!', desc: 'Find the missing number in 1–20 ordered or mixed sequences.', modes: '📺📱', isNew: true, need: g3Units(['u3'], 'Missing Number') },
  { id: 'g3qa', name: 'How Many? Q&A', emoji: '💬', tab: 'Speak', desc: 'Pair and whole-class speaking practice: ask “How many…?” and swap roles!', modes: '📺📱', isNew: true, need: g3Units(['u3', 'u5', 'u8', 'u9'], 'How Many? Q&A') },
  { id: 'g3fruitmarket', name: 'Fruit Market 3D', emoji: '🏪', tab: 'Speak', desc: '3D fruit shop role-play! Take turns as Shopkeeper and Customer asking “How many apples?”', modes: '📺📱', isNew: true, need: g3Units(['u5'], 'Fruit Market 3D') },
  { id: 'g3shapes', name: 'Shape Counter 3D', emoji: '🔺', tab: 'Listen', desc: 'Count circles, triangles, squares and stars among up to 20 mixed 3D shapes!', modes: '📺📱', isNew: true, need: g3Units(['u7'], 'Shape Counter 3D') },
  { id: 'g3treasure', name: 'Classroom Treasure Hunt', emoji: '✏️', tab: 'Listen', desc: 'Find and count hidden pencils, erasers, rulers, crayons and books among up to 20 objects!', modes: '📺📱', isNew: true, need: g3Units(['u8'], 'Classroom Treasure Hunt') },
  { id: 'balloon', name: 'Balloon Pop', emoji: '🎈', tab: 'Listen', desc: 'Pop the balloon you hear before it flies away.', modes: '📱📺', isNew: true, need: pics(4) },
  { id: 'whack', name: 'Whack-a-Word', emoji: '🔨', tab: 'Listen', desc: 'Moles pop up. Whack the one you hear!', modes: '📱📺', isNew: true, need: pics(4) },
  { id: 'karuta', name: 'Karuta Duel', emoji: '🎴', tab: 'Listen', desc: 'Two players. Be first to touch the card!', modes: '📱📺', isNew: true, need: pics(4) },
  { id: 'bingo', name: 'Bingo', emoji: '🎯', tab: 'Listen', desc: 'Call words aloud and mark the card.', modes: '📺📱', need: pics(4) },
  { id: 'bomb', name: 'Bomb Pass', emoji: '💣', tab: 'Speak', desc: 'Say the word and pass it on before it goes POP!', modes: '📺📱', isNew: true, need: p => p.length ? null : 'No words.' },
  { id: 'mystery', name: 'Mystery Picture', emoji: '🔍', tab: 'Speak', desc: 'Guess the picture before all the tiles are gone.', modes: '📺📱', isNew: true, need: pics(4) },
  { id: 'papercomic', name: 'Paper Peek Comic', emoji: '📖', tab: 'Read & Write', desc: 'A paper cut-out comic you can look around: tilt or drag, peek behind things to find ⭐ words, then a quiz.', modes: '📱📺', isNew: true, need: () => comicNeed() },
  { id: 'memory', name: 'Memory Match', emoji: '🧠', tab: 'Read & Write', desc: 'Match each picture with its word.', modes: '📱📺', need: pics(3) },
  { id: 'sent', name: 'Sentence Builder', emoji: '🧩', tab: 'Read & Write', desc: 'Tap the words into the right order.', modes: '📱📺', need: (_p, s) => s.length ? null : 'This unit has no sentences yet.' },
  { id: 'spell', name: 'Spell Rescue', emoji: '✏️', tab: 'Read & Write', desc: 'Fill in the missing letters.', modes: '📱', isNew: true, need: p => p.filter(i => isSimpleWord(i.w)).length >= 3 ? null : 'This game needs at least 3 single words (like “apple”).' },
  { id: 'slips', name: 'Slip Master', emoji: '🕵️', tab: 'Read & Write', desc: 'Find the slip and fix it! Smart Slips, Tough Zone and ⭐ stars.', modes: '📱📺', isNew: true, need: () => slipNeed() },
  { id: 'sound', name: 'Sound Detective', emoji: '🕵️', tab: 'Read & Write', desc: 'Find words that start or end with the same sound.', modes: '📱📺', isNew: true, need: p => p.filter(i => isSimpleWord(i.w)).length >= 6 ? null : 'This game needs more single words (like “bus”).' },
  { id: 'scramble', name: 'Scramble Sprint', emoji: '🌀', tab: 'Sentences', desc: 'Unscramble the sentence before time runs out!', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('scramble', p, s) },
  { id: 'gap', name: 'Missing Word', emoji: '🕳️', tab: 'Sentences', desc: 'One word fell out. Put it back!', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('gap', p, s) },
  { id: 'emoji', name: 'Emoji Decoder', emoji: '🔐', tab: 'Sentences', desc: 'Crack the emoji code. Which sentence is it?', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('emoji', p, s) },
  { id: 'qa', name: 'Question Match', emoji: '💬', tab: 'Sentences', desc: 'Match each question with its answer.', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('qa', p, s) },
  { id: 'slot', name: 'Sentence Slot Machine', emoji: '🎰', tab: 'Sentences', desc: 'Spin silly sentences and say them aloud!', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('slot', p, s) },
  { id: 'odd', name: 'Odd One Out', emoji: '🧐', tab: 'Think!', desc: 'Which one doesn’t belong, and why?', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('odd', p, s) },
  { id: 'riddle', name: 'Who Am I?', emoji: '❓', tab: 'Think!', desc: 'Guess the word from clues. Fewer clues, more points!', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('riddle', p, s) },
  { id: 'secret', name: 'Secret Word', emoji: '🟩', tab: 'Think!', desc: 'Guess the hidden word with color clues.', modes: '📱', isNew: true, need: (p, s) => sentenceNeed('secret', p, s) },
  { id: 'ladder', name: 'Talk Ladder', emoji: '🪜', tab: 'Sentences', desc: 'Put a small-talk conversation in order, then act it out.', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('ladder', p, s) },
  { id: 'headsup', name: 'Heads Up!', emoji: '🙆', tab: 'Speak', desc: 'Tablet on your head. Friends give English clues!', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('headsup', p, s) },
  { id: 'guesswho', name: 'Guess Who?', emoji: '🕵️‍♀️', tab: 'Think!', desc: 'Ask yes/no questions to find the mystery friend.', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('guesswho', p, s) },
  { id: 'trace', name: 'Letter Trace', emoji: '✍️', tab: 'Read & Write', desc: 'Trace the letter on 4-line paper, then copy it on your own. Get 3 stars!', modes: '📱📺', isNew: true, need: abcNeed },
  { id: 'bubbles', name: 'Bubble Letters', emoji: '🫧', tab: 'Listen', desc: 'Listen and pop the letter. Then spell words, bubble by bubble!', modes: '📱📺', isNew: true, need: abcNeed },
  { id: 'picletters', name: 'Picture Letters', emoji: '🖼️', tab: 'Read & Write', desc: 'A blurry picture gets clear. Find its first letter, then build the word.', modes: '📱📺', isNew: true, need: abcNeed },
  { id: 'showdown', name: 'Letter Showdown', emoji: '👥', tab: 'Team', desc: 'Red team vs Blue team on one screen. Listen and race to tap the letter!', modes: '📺📱', isNew: true, need: abcNeed },
  { id: 'ibaraki', name: 'Tsunagi and Ibaraki-dōji', emoji: '🏮', tab: 'Team', desc: 'One class, one mission! Read a card, Tsunagi walks on through the forest. One card hides the oni…', modes: '📺📱', isNew: true, need: p => ibNeedMsg(p) },
  { id: 'crisscross', name: 'Criss Cross Attack', emoji: '⚔️', tab: 'Team', desc: 'Answer, shout STOP, flip a card: rows, lines and crosses stand up or sit down! Goal: the whole class sits before time runs out.', modes: '📺', isNew: true, need: () => null },
  { id: 'zombie', name: 'Zombie Outbreak', emoji: '🧟', tab: 'Team', desc: 'Play Janken, ask and answer in English, and survive the classroom outbreak! Earn Survival Energy for Shields and Antidotes.', modes: '📺📱', isNew: true, need: () => null },
  { id: 'livequiz', name: 'Live Quiz', emoji: '🏆', tab: 'Team', desc: 'The TV asks, every tablet answers. Fast right answers win! Live leaderboard.', modes: '📺', isNew: true, need: () => null },
  { id: 'gomoku', name: 'Gomoku Talk', emoji: '⭕', tab: 'Team', desc: 'Say the sentence to win a square. Get 4 in a row!', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('gomoku', p, s) },
  { id: 'auction', name: 'Sentence Auction', emoji: '🔨', tab: 'Team', desc: 'Bid on correct sentences. Watch out for broken ones!', modes: '📺', isNew: true, need: (p, s) => sentenceNeed('auction', p, s) },
  { id: 'truths', name: 'Two Truths and a Lie', emoji: '🤥', tab: 'Sentences', desc: 'Two true sentences, one lie. Can the class find it?', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('truths', p, s) },
  { id: 'charades', name: 'Gesture Charades', emoji: '🤸', tab: 'Speak', desc: 'Act it out with no words. Friends guess in English!', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('charades', p, s) },
  { id: 'survey', name: 'Survey Reporter', emoji: '📊', tab: 'Speak', desc: 'Ask classmates, count the answers, then report.', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('survey', p, s) },
  { id: 'corners', name: 'Four Corners Bomb', emoji: '💥', tab: 'Team', desc: 'Move to a corner, say its word, and hope the bomb misses!', modes: '📺', isNew: true, need: (p, s) => sentenceNeed('corners', p, s) },
  { id: 'missing', name: 'What’s Missing?', emoji: '🙈', tab: 'Warm up', desc: 'Remember the cards. Which one disappeared?', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('missing', p, s) },
  { id: 'shuffle', name: 'Shell Shuffle', emoji: '🔀', tab: 'Listen', desc: 'Watch the cards move. Where is the word?', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('shuffle', p, s) },
  { id: 'quizrally', name: 'Tsukuba Quiz Rally', emoji: '🚀', tab: 'Fun', desc: 'Ride the 3D town: every road has an answer. Take the right road, and launch the rocket!', modes: '📺📱', isNew: true, need: (p, _s, a) => (rallyQuestions({ gid: (location.hash.replace(/^#\/?/, '').split('/')[0] || ''), pool: p, all: a }, 8).length >= 3 ? null : 'This unit needs at least 3 quiz questions or picture words.') },
  { id: 'statue', name: 'Statue vs Actor', emoji: '🗿', tab: 'Sentences', desc: 'Action verbs act (I\'m running), state verbs freeze like statues (I know, not I\'m knowing). Sort them, spot shape-shifters and fix the slips.', modes: '📺📱', isNew: true, need: () => ((() => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } })() >= 7 ? null : 'Statue vs Actor is for junior high (NH1–NH3).') },
  { id: 'dominoes', name: 'Chunk Dominoes', emoji: '🁫', tab: 'Sentences', desc: 'Build a domino chain of word chunks: make + a mistake, take + a photo, go + swimming. Then watch it topple!', modes: '📺📱', isNew: true, need: () => ((() => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } })() >= 5 ? null : 'Chunk Dominoes is for Grades 5–6 and junior high.') },
  { id: 'tomstreet', name: 'Mystery on Tom’s Street', emoji: '🕵️', tab: 'Sentences', desc: 'Something happened at Tom’s house! Hear the neighbours’ alibis (“I’ve been reading!”), check the clues and catch who isn’t telling the truth.', modes: '📺📱', isNew: true, need: () => ((() => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } })() >= 7 ? null : 'Mystery on Tom’s Street is for junior high (NH1–NH3).') },
  { id: 'bugzoo', name: 'Bug Zoo', emoji: '🐛', tab: 'Sentences', desc: 'Grammar bugs are stuck in jars! Spot the mistake, name the bug and fix the sentence to set each creature free. 20 bugs to collect.', modes: '📺📱', isNew: true, need: () => null },
  { id: 'roots', name: 'Grammar Roots', emoji: '🌳', tab: 'Sentences', desc: 'All grammar grows from Grade 3 roots! Tap a leaf on the grammar tree and watch the sentence shrink, step by step, back to “I like cats.”', modes: '📺📱', isNew: true, need: () => null },
  { id: 'buildtree', name: 'Build-a-Tree', emoji: '🌸', tab: 'Sentences', desc: 'Grammar Roots in reverse! Plant “I like cats.” and grow your own branch, one piece at a time (+ will, + -ing, + have…), up to a JHS 3 sentence.', modes: '📺📱', isNew: true, need: () => null },
  { id: 'bughunt', name: 'Bug Hunt', emoji: '🐽', tab: 'Sentences', desc: 'Check your own writing! Type or paste your sentences and the 20 Bug Zoo creatures sniff for the mistakes they know. Their jars light up when they smell one.', modes: '📱', isNew: true, need: () => null },
  { id: 'detective', name: 'Grammar Detective', emoji: '🕵️', tab: 'Sentences', desc: 'Each Hidden English grammar mystery is a 2-minute case: read it, vote, see the answer, then solve a new one.', modes: '📺📱', isNew: true, need: () => ((() => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } })() >= 7 ? null : 'Grammar Detective is for junior high (NH1–NH3).') },
  { id: 'timetrain', name: 'Tense Time Machine', emoji: '🚂', tab: 'Sentences', desc: 'Send the time train to the right station: yesterday, up to now, right now, every day or tomorrow.', modes: '📺📱', isNew: true, need: () => ((() => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } })() >= 7 ? null : 'Tense Time Machine is for junior high (NH1–NH3).') },
  { id: 'politemeter', name: 'Polite-o-Meter', emoji: '🎚️', tab: 'Sentences', desc: 'Line requests up from blunt 😠 to polite 😊, then pick the right one for a friend, the principal or a shop.', modes: '📺📱', isNew: true, need: () => ((() => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } })() >= 5 ? null : 'Polite-o-Meter is for Grades 5–6 and junior high.') },
  { id: 'doer', name: 'Mystery Doer', emoji: '🔍', tab: 'Sentences', desc: 'Who broke the vase? Passive clues (“was seen by…”) cross out the suspects until only the doer is left.', modes: '📺📱', isNew: true, need: () => ((() => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } })() >= 7 ? null : 'Mystery Doer is for junior high (NH1–NH3).') },
  { id: 'courier', name: 'Classroom Courier', emoji: '📦', tab: 'Sentences', desc: 'Bring it HERE, take it THERE: deliver parcels and choose bring or take from where the speaker stands.', modes: '📺📱', isNew: true, need: () => ((() => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } })() >= 5 ? null : 'Classroom Courier is for Grades 5–6 and junior high.') },
  { id: 'grammarmagic', name: 'Grammar Magic', emoji: '🧮', tab: 'Sentences', desc: 'Watch the words move (“is” jumps to the front!), then do the magic yourself.', modes: '📺📱', isNew: true, need: () => (gmClipsFor('').grade.length ? null : 'Grammar Magic is for junior high units (NH1–NH3).') },
  { id: 'ride3d', name: 'Tsukuba 3D Ride', emoji: '🚲', tab: 'Listen', desc: 'Ride a bike through a 3D Tsukuba town. Listen to the way, or tell a friend the way!', modes: '📺📱', isNew: true, need: (p, s, a) => sentenceNeed('map', p, s, a) },
  { id: 'map', name: 'Map Directions', emoji: '🗺️', tab: 'Speak', desc: 'Go straight, turn left… Where do you arrive?', modes: '📱📺', isNew: true, need: (p, s, a) => sentenceNeed('map', p, s, a) },
  { id: 'shark', name: 'Sharknado', emoji: '🦈', tab: 'Team', desc: 'Flip cards for points. Beware the shark and the tornado!', modes: '📺', isNew: true, need: (p, s) => sentenceNeed('shark', p, s) },
  { id: 'pintail', name: 'Pin the Tail', emoji: '🐈‍⬛', tab: 'Speak', desc: 'Guide the blindfolded mover with directions. Pin the cat’s tail!', modes: '📺', isNew: true, need: (p, s) => sentenceNeed('pintail', p, s) },
  { id: 'sushi', name: 'Sushi Train', emoji: '🍣', tab: 'Sentences', desc: 'Catch the sentence pieces in order as they ride by.', modes: '📱📺', isNew: true, need: (p, s) => sentenceNeed('sushi', p, s) },
  { id: 'fortune', name: 'Fortune Teller', emoji: '🎋', tab: 'Sentences', desc: 'Draw an omikuji and read your future: “You will…”', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('fortune', p, s) },
  { id: 'battleship', name: 'Sentence Battleship', emoji: '🚢', tab: 'Team', desc: 'Say the row + column sentence to fire. Sink the ships!', modes: '📺📱', isNew: true, need: (p, s) => sentenceNeed('battleship', p, s) },
  { id: 'vgarden', name: 'Vowel Garden', emoji: '🌸', tab: 'Sounds', desc: 'Hear a word. Which flower has the same vowel sound?', modes: '📱📺', isNew: true, need: p => soundNeed('vgarden', p) },
  { id: 'pairs', name: 'Ship or Sheep?', emoji: '🐑', tab: 'Sounds', desc: 'Two words, one sound different. Which one do you hear?', modes: '📱📺', isNew: true, need: p => soundNeed('pairs', p) },
  { id: 'mouth', name: 'Mouth Detective', emoji: '👄', tab: 'Sounds', desc: 'How does your mouth make the first sound? Buzz or no buzz?', modes: '📱📺', isNew: true, need: p => soundNeed('mouth', p) },
  { id: 'stress', name: 'Stress Hop', emoji: '🦘', tab: 'Sounds', desc: 'Tap the STRONG beat, where the kangaroo jumps.', modes: '📱📺', isNew: true, need: p => soundNeed('stress', p) },
  { id: 'beats', name: 'Clap the Beats', emoji: '👏', tab: 'Sounds', desc: 'Tap the drum once for each beat. No extra katakana vowels!', modes: '📺📱', isNew: true, need: p => soundNeed('beats', p) },
  { id: 'mochi', name: 'Mochi Map', emoji: '🍡', tab: 'Sounds', desc: 'Hear a word. Drop the mochi where your tongue goes: front or back, high or low.', modes: '📱📺', isNew: true, need: p => soundNeed('mochi', p) },
  { id: 'tongue', name: 'Tongue Shapes', emoji: '👅', tab: 'Sounds', desc: 'Hear a word. Which side view of the mouth makes its vowel?', modes: '📱📺', isNew: true, need: p => soundNeed('tongue', p) },
  { id: 'air', name: 'Pop, Hiss or Hum?', emoji: '💨', tab: 'Sounds', desc: 'What does the air do on the first sound? Pop, long air, or out of the nose?', modes: '📱📺', isNew: true, need: p => soundNeed('air', p) },
  { id: 'ninja', name: 'Sound Ninja', emoji: '🥷', tab: 'Sounds', desc: 'Throw the shuriken for a hiss, the hammer for a buzz, before the oni gets you!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'puff', name: 'Puff Balloons', emoji: '🎈', tab: 'Sounds', desc: 'Pop only the balloons that start with a puff of air: p, t, k.', modes: '📱📺', isNew: true, need: () => null },
  { id: 'bottles', name: 'Bottle Band', emoji: '🍶', tab: 'Sounds', desc: 'Your tongue is the water! Which bottle sings like this vowel?', modes: '📱📺', isNew: true, need: () => null },
  { id: 'ghost', name: 'The Schwa Heist', emoji: '👻', tab: 'Sounds', desc: 'The vowels are hiding! Full-curriculum detective adventure to catch the schwa /ə/ sound across Grades 3–9.', modes: '📱📺', isNew: true, need: p => soundNeed('ghost', p) },
  { id: 'robot', name: 'Robot or Real?', emoji: '🤖', tab: 'Sounds', desc: 'Two voices say a word. Which one is real English?', modes: '📱📺', isNew: true, need: p => soundNeed('robot', p) },
  { id: 'shift', name: 'Stress Shift', emoji: '🔀', tab: 'Sounds', desc: 'Add an ending and the strong beat jumps! Noun or verb?', modes: '📱📺', isNew: true, need: () => null },
  { id: 'heartbeat', name: 'Beat Catcher', emoji: '💓', tab: 'Sounds', desc: 'Tap the words that carry the heartbeat of the sentence.', modes: '📱📺', isNew: true, need: () => null },
  { id: 'pron', name: 'Pronunciation Studio', emoji: '🗣️', tab: 'Speak', desc: 'Textbook sentences split into beats (beau/ti/ful) with stress, rhythm and katakana traps. Count beats, spot stress, record yourself, and peer-listen with a Word/PDF report.', modes: '📺📱', isNew: true, need: () => null },
  { id: 'echorunner', name: 'Echo Runner', emoji: '🏃', tab: 'Speak', desc: 'The sentence is the level! Run across the words; red, blue and green words are lava, fire and electric rails you clear with clean English beats. Then fight Mecha-Katakana!', modes: '📺📱', isNew: true, need: () => null },
  { id: 'chintap', name: 'Chin-Tap Rocket', emoji: '🚀', tab: 'Sounds', desc: 'Lay the tablet flat, hover your chin over the red button and say the word: one tap per beat launches the rocket. Cat-to? SYSTEM OVERLOAD!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'ghostbust', name: 'Ghost Vowel Busters', emoji: '👻', tab: 'Sounds', desc: 'Katakana adds ghost vowels: desk → de-su-ku, country → coun-to-ri. Bust them and the word shrinks back to English beats!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'customs', name: 'Katakana Customs', emoji: '🛂', tab: 'Sounds', desc: 'Europe or ヨーロッパ? Two travellers say the same word. Stamp the passport that speaks real English.', modes: '📱📺', isNew: true, need: () => null },
  { id: 'sushi', name: 'Sushi Sound Train', emoji: '🍣', tab: 'Sounds', desc: 'Sea and she are both シー! Hear the word and grab the right sushi plate before it leaves: s/sh, th/s, v/b, l/r, f/h.', modes: '📱📺', isNew: true, need: () => null },
  { id: 'flutter', name: 'Tissue Flutter Olympics', emoji: '🧻', tab: 'Sounds', desc: 'p, t, k puff a tissue strip, b, d, g don\'t! Hear pear or bear, pick the word and win medals in three events.', modes: '📱📺', isNew: true, need: () => null },
  { id: 'onsetrime', name: 'Onset & Rime Rockets', emoji: '🚀', tab: 'Sounds', desc: 'Split words into onset + rime (st + op), build word families (cat, hat, flat) and find who rhymes.', modes: '📱📺', isNew: true, need: () => null },
  { id: 'soundlab', name: 'Sound Lab', emoji: '🔬', tab: 'Sounds', desc: 'Open The Sound Garden, The Sound Forge (with its mic arcade and battle zones) and StressScope.', modes: '📺📱', isNew: true, need: () => null },
  { id: 'quiz', name: 'Team Quiz', emoji: '🏆', tab: 'Team', desc: 'Teams take turns. Watch for chance cards!', modes: '📺', need: pics(3) },
  { id: 'wheel', name: 'Lucky Wheel', emoji: '🎡', tab: 'Team', desc: 'Spin for a word and a challenge.', modes: '📺', isNew: true, need: p => p.length ? null : 'No words.' },
  { id: 'shop', name: 'Shop Challenge', emoji: '🛒', tab: 'Team', desc: 'Order a meal within your budget.', modes: '📱📺', isNew: true, need: (_p, _s, all) => all.filter(i => i.price !== undefined).length >= 6 ? null : 'Only for units with prices (Grade 5 Unit 6).' },
  { id: 'catapult', name: 'Catapult Critters', emoji: '🐦', tab: 'Fun', desc: 'Answer a question, then fling birds at the block towers!', modes: '📱', isNew: true, need: () => null },
  { id: 'slicer', name: 'Word Slicer', emoji: '🍉', tab: 'Fun', desc: 'Swipe the fruit with the right answer. Avoid the 💣!', modes: '📱', isNew: true, need: () => null },
  { id: 'checkmate', name: 'Checkmate Quest', emoji: '♟️', tab: 'Fun', desc: 'Answer to unlock each mate-in-one chess puzzle.', modes: '📱📺', isNew: true, need: () => null },
  { id: 'radar', name: 'Blunder Radar', emoji: '🛡️', tab: 'Fun', desc: 'JHS chess: review YOUR chess.com / Lichess game. Stop and check threats before every move!', modes: '📱📺', isNew: true, need: () => { try { return /^#?\/?g[789]\//.test(window.location.hash) ? null : 'Blunder Radar is for JHS (中1–中3). Everyone can open it from the 🎮 Fun Zone on the Home page.'; } catch { return null; } } },
  { id: 'skyfour', name: 'Sky Four', emoji: '🛩️', tab: 'Fun', desc: 'Answer to drop a checker. Four in a row wins!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'snake', name: 'Word Snake', emoji: '🐍', tab: 'Read & Write', desc: 'Steer the snake and eat the letters in order to spell the word.', modes: '📱💻', isNew: true, need: p => p.filter(i => /^[a-z]{3,7}$/i.test(i.w)).length >= 3 ? null : 'This game needs at least 3 single words (3 to 7 letters).' },
  { id: 'directions', name: 'Monkey Directions', emoji: '🧭', tab: 'Listen', desc: 'Go straight, turn left, turn right! Hear the way and find the place, guide the monkey to the jungle gate, or tell the monkey the way yourself.', modes: '📺📱', isNew: true, need: () => null },
  { id: 'monkey', name: 'Monkey Escape', emoji: '🐵', tab: 'Fun', desc: '3-level Mt. Tsukuba jungle run! Vine swings, Banana Shields, Slow-Time Vines & Kong-Dōji Boss Chase!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'echo', name: 'Echo Chain', emoji: '🔁', tab: 'Listen', desc: 'Listen and repeat a chain of words. It grows every round!', modes: '📱📺', isNew: true, need: (p, _s, a) => (p.length >= 4 || a.length >= 4) ? null : 'This game needs at least 4 words.' },
  { id: 'sudoku', name: 'Picture Sudoku', emoji: '🧩', tab: 'Think!', desc: 'Every row, column and box has each word once. Find the missing ones!', modes: '📱📺', isNew: true, need: (p, _s, a) => (new Set(p.map(i => i.p || i.w)).size >= 4 || new Set(a.map(i => i.p || i.w)).size >= 4) ? null : 'This game needs at least 4 different words.' },
  { id: 'n2048', name: 'Number 2048', emoji: '🔢', tab: 'Think!', desc: 'Slide and join number tiles. Read the English number words!', modes: '📱💻', isNew: true, need: () => null },
  { id: 'reels', name: 'Lucky Reels', emoji: '🎰', tab: 'Fun', desc: 'Bet, spin, then answer to collect your coins!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'turtles', name: 'Turtle Dash', emoji: '🐢', tab: 'Fun', desc: 'Tap the turtle with the right answer before it reaches the beach!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'lily', name: 'Lily Leap', emoji: '🐸', tab: 'Fun', desc: 'Hop on the lily pad with the right answer. Cross the river!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'swapsquad', name: 'Swap Squad', emoji: '🔄', tab: 'Fun', desc: 'Puzzle! Swap between friends to reach the star.', modes: '📱💻📺', isNew: true, need: () => null },
  { id: 'paint', name: 'Paint Splat', emoji: '🎨', tab: 'Fun', desc: 'Paint the board before the robots! Answer ❓ for paint bombs.', modes: '📱💻📺', isNew: true, need: () => null },
  { id: 'snowfort', name: 'Snowball Fort', emoji: '❄️', tab: 'Fun', desc: 'Tap the snowmen, not the penguin! Answer to make snowballs.', modes: '📱💻', isNew: true, need: () => null },
  { id: 'blockquest', name: 'Block Quest', emoji: '🧱', tab: 'Fun', desc: 'Dig, build and climb to the star or find the gems! Answer ❓ for a super pickaxe.', modes: '📱💻📺', isNew: true, need: () => null },
  { id: 'firefly', name: 'Firefly Maze', emoji: '✨', tab: 'Fun', desc: 'Lost in the dark! Find the way out of the maze.', modes: '📱💻📺', isNew: true, need: () => null },
  { id: 'wave', name: 'Wave Rider', emoji: '🌊', tab: 'Fun', desc: 'Hold to rise, let go to fall. Fly through the right answer!', modes: '📱', isNew: true, need: () => null },
  { id: 'gapglimpse', name: 'Gap Glimpse', emoji: '🕳️', tab: 'Read & Write', desc: 'A word slides past a tiny gap. Catch a glimpse, then type it!', modes: '📱', isNew: true, need: p => typeNeed(p) },
  { id: 'blinktype', name: 'Blink & Type', emoji: '⚡', tab: 'Read & Write', desc: 'The word flashes or floats away. Remember it and type it!', modes: '📱', isNew: true, need: p => typeNeed(p) },
  { id: 'halfhalf', name: 'Half & Half', emoji: '🧩', tab: 'Read & Write', desc: 'Match the two halves of each sentence. 1 or 2 players!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'spyfall', name: 'Spyfall', emoji: '🕵️‍♀️', tab: 'Activities', desc: 'Everyone knows the secret place… except the spy. Ask questions to find them!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'haunted', name: 'Haunted House', emoji: '🏚️', tab: 'Activities', desc: 'Choose your path with reasons. Ghosts ask you real questions!', modes: '📺', isNew: true, need: () => null },
  { id: 'mewo', name: 'Where’s Mewo?', emoji: '🐱', tab: 'Activities', desc: 'Hide the cat in, on, under or by something. Ask to find it!', modes: '📺📱', isNew: true, need: () => null },
  { id: 'dreamfriend', name: 'Dream Friend Dictation', emoji: '🎨', tab: 'Activities', desc: 'Describe a crazy friend. Everyone draws it. Whose is closest?', modes: '📺', isNew: true, need: () => null },
  { id: 'zoom', name: 'Zoom Detective', emoji: '🔍', tab: 'Activities', desc: 'A super-zoomed picture. Each question zooms out. Guess it early!', modes: '📺', isNew: true, need: () => null },
  { id: 'sayitlike', name: 'Say It Like…!', emoji: '😮', tab: 'Activities', desc: 'Same words, secret feeling. Can the class guess how you feel?', modes: '📺', isNew: true, need: () => null },
  { id: 'strike', name: 'Secret Strike', emoji: '⚔️', tab: 'Activities', desc: 'Teams hide a TRUE answer. Ask the right question to strike their hearts!', modes: '📺', isNew: true, need: () => null },
  { id: 'jsteal', name: 'Janken Steal', emoji: '✊', tab: 'Activities', desc: 'Ask a classmate, report the answer, then janken to steal points!', modes: '📺', isNew: true, need: () => null },
  { id: 'gacha', name: 'Gacha Talk', emoji: '🎰', tab: 'Activities', desc: 'Pull a capsule: a talk mission. Common, rare… LEGENDARY!', modes: '📺', isNew: true, need: () => null },
  { id: 'psych', name: 'Psychology Test', emoji: '🔮', tab: 'Activities', desc: 'Predict your partner’s answer, ask, then reveal the (silly) meaning!', modes: '📺', isNew: true, need: () => null },
  { id: 'hotline', name: 'Advice Hotline', emoji: '☎️', tab: 'Activities', desc: 'Give advice to the caller… who has a SECRET problem!', modes: '📺', isNew: true, need: () => null },
  { id: 'monster', name: 'Name the Monster', emoji: '👾', tab: 'Activities', desc: 'Invent a name and a sentence. Next time, shout it first!', modes: '📺📱', isNew: true, need: () => null },
  { id: 'orderup', name: 'Order Up!', emoji: '🍔', tab: 'Activities', desc: 'The order is secret. The waiter builds it by listening!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'feud', name: 'Class Feud', emoji: '🏆', tab: 'Activities', desc: 'Secret class survey, then guess the top 3 answers!', modes: '📺', isNew: true, need: () => null },
  { id: 'alibi', name: 'Alibi', emoji: '🕵️', tab: 'Activities', desc: 'Two suspects invent a story. Interrogate them one by one and catch the differences!', modes: '📺', isNew: true, need: () => null },
  { id: 'escape', name: 'Escape Room', emoji: '🔐', tab: 'Activities', desc: 'Each clue is seen by one student only. Share in English, think, unlock the door!', modes: '📺📱', isNew: true, need: () => null },
  { id: 'island', name: 'Desert Island', emoji: '🏝️', tab: 'Activities', desc: 'Take only 3 items. Then twist cards: how will your items save you?', modes: '📺', isNew: true, need: () => null },
  { id: 'twin', name: 'Find Your Twin', emoji: '👯', tab: 'Activities', desc: 'Make a secret A/B code with your choices. Find the classmate with the same code!', modes: '📺', isNew: true, need: () => null },
  { id: 'fortunately', name: 'Fortunately / Unfortunately', emoji: '🍀', tab: 'Activities', desc: 'Two teams pull a crazy story. Use the word card in your sentence!', modes: '📺', isNew: true, need: () => null },
  { id: 'magicstick', name: 'Magic Stick', emoji: '🪄', tab: 'Activities', desc: 'Pass the wand or a hot potato, then ask a question with a word from the chalkboard!', modes: '📺', isNew: true, need: () => null },
  { id: 'fsw', name: 'Find Someone Who', emoji: '🙋', tab: 'Activities', desc: 'JHS mingle: ask the unit question, find classmates, report what you learned.', modes: '📺', isNew: true, need: () => jhsNeed('fsw') },
  { id: 'opinion', name: 'Opinion Line', emoji: '🗳️', tab: 'Activities', desc: 'JHS: the class decides. Vote, give reasons, vote again.', modes: '📺', isNew: true, need: () => jhsNeed('opinion') },
  { id: 'hotseat', name: 'Hot Seat', emoji: '🔥', tab: 'Activities', desc: 'JHS: teams ask one classmate questions. Complete the grammar missions!', modes: '📺', isNew: true, need: () => jhsNeed('hotseat') },
  { id: 'spotdiff', name: 'Spot the Difference Talk', emoji: '🔍', tab: 'Activities', desc: 'A and B see different rooms. Ask “Is there…?” to find 3 differences.', modes: '📱📺', isNew: true, need: () => jhsNeed('spotdiff') },
  { id: 'reveal', name: 'Mystery Reveal', emoji: '🎁', tab: 'Activities', desc: 'Hidden card → ask and guess from all options → react and decide.', modes: '📺', isNew: true, need: p => langNeed('reveal', p, []) },
  { id: 'builder', name: 'Secret Sentence', emoji: '🧩', tab: 'Activities', desc: 'Build a TRUE sentence in secret. Classmates ask to find it.', modes: '📺', isNew: true, need: (p, s) => langNeed('builder', p, s) },
  { id: 'spectrum', name: 'Class Spectrum', emoji: '📏', tab: 'Activities', desc: 'Never ↔ Always: where does the class stand? Then ask “Why?”', modes: '📺', isNew: true, need: p => langNeed('spectrum', p, []) },
  { id: 'speedtalk', name: 'Speed Talk', emoji: '⏱️', tab: 'Activities', desc: 'Big question + timer + “Switch partners!” Janken rule inside.', modes: '📺', isNew: true, need: () => null },
  { id: 'flashcount', name: 'Flash Count', emoji: '⚡', tab: 'Activities', desc: 'Flash, hide, “How many?” Then decide: enough for the party?', modes: '📺', isNew: true, need: p => langNeed('flashcount', p, []) },
  { id: 'secretnum', name: 'Secret Number', emoji: '🔢', tab: 'Activities', desc: 'Higher or lower? Then: why is that number special to you?', modes: '📺', isNew: true, need: () => null },
  { id: 'survey2', name: 'Survey → Chart → Report', emoji: '📊', tab: 'Activities', desc: 'Integrated skills: ask classmates, tally, read the chart, write a report.', modes: '📱📺', isNew: true, need: () => null },
  { id: 'recrev', name: 'Record → Replay → Revise', emoji: '🎙️', tab: 'Activities', desc: 'ICT: record a 30-second speech, listen back, check, improve.', modes: '📱', isNew: true, need: () => null },
  /* 🌟 Part B Classroom Suite (Items 8–14) */
  { id: 'voicemirror', name: 'Voice Mirror', emoji: '🎙️', tab: 'Speak', desc: 'Record a unit word or sentence: race your waveform beside the American voice + slow-motion stress replay!', modes: '📱📺', isNew: true, need: () => null },
  { id: 'teachtsunagi', name: 'Students Teach Tsunagi', emoji: '🧑‍🏫', tab: 'Speak', desc: 'Tsunagi says a unit sentence with 1 sneaky mistake. Shout the fix, tap ✓ to teach her, and hear her thank you!', modes: '📺📱', isNew: true, need: () => null },
  { id: 'treasurejar', name: 'Wrong Answers Are Treasure', emoji: '💎', tab: 'Think!', desc: 'Every mistake drops a gem into our class jar! Open Friday Reveal for a mini Hidden English mystery & retry game.', modes: '📺📱', isNew: true, need: () => null },
  { id: 'silentenglish', name: 'Silent English', emoji: '🤫', tab: 'Speak', desc: 'No audio and no text! Look at the pictures, gestures & Tsunagi pose, say the English, then reveal!', modes: '📺📱', isNew: true, need: () => null },
  { id: 'liedetector', name: 'Lie Detector', emoji: '🤥', tab: 'Think!', desc: '1 picture scene + 3 Tsunagi sentences (1 lie). Catch the lie, say the truth, or write a lie for classmates!', modes: '📺📱', isNew: true, need: () => null },
  { id: 'tomo', name: 'The Invisible Student (Tomo)', emoji: '👻', tab: 'Speak', desc: 'Empty desk on the TV! Read the sentence together so Tomo fades into view and answers back!', modes: '📺📱', isNew: true, need: () => null },
  { id: 'diary', name: 'Tsunagi’s Diary', emoji: '📔', tab: 'Read & Write', desc: 'Unlock this unit’s diary page, tap & fix 2–3 hidden mistakes, and collect pages in your class’s storybook!', modes: '📱📺', isNew: true, need: () => null },
];
export const TABS: Tab[] = ['Warm up', 'Listen', 'Sounds', 'Speak', 'Read & Write', 'Sentences', 'Think!', 'Team', 'Activities', 'Fun'];
