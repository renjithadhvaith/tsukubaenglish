import type { PhraseEntry } from '../types';

/**
 * Easy-to-edit English connected speech (linking) phrase list for Taiko Festival Train.
 *
 * Each entry has:
 * - words: one word per paper-lantern train car
 * - gaps: array of length (words.length - 1), describing each coupling between cars:
 *     links: true  -> consonant + vowel linking (player hits the taiko drum to snap cars together!)
 *     links: false -> does NOT link (player leaves the cars apart)
 *     joinSound: short syllable shown on the shared glowing lantern when linked
 *     hintJp: brief Japanese explanation shown gently after a mistake
 */
export const ALL_PHRASES: PhraseEntry[] = [
  {
    id: 'an-apple',
    words: ['An', 'apple'],
    gaps: [
      { links: true, joinSound: 'na', hintJp: 'n + a → ナ (つながる!)' },
    ],
    spokenText: 'An apple.',
    jpMeaning: 'りんご1つ',
    linkedPreview: 'a-napple',
  },
  {
    id: 'thank-you',
    words: ['Thank', 'you!'],
    gaps: [
      { links: false, hintJp: 'k + y → はなれる!' },
    ],
    spokenText: 'Thank you!',
    jpMeaning: 'ありがとう！',
    linkedPreview: 'Thank / you!',
  },
  {
    id: 'get-up',
    words: ['Get', 'up!'],
    gaps: [
      { links: true, joinSound: 'tu', hintJp: 't + u → タ (つながる!)' },
    ],
    spokenText: 'Get up!',
    jpMeaning: '起きて！',
    linkedPreview: 'ge-tup!',
  },
  {
    id: 'come-on',
    words: ['Come', 'on!'],
    gaps: [
      { links: true, joinSound: 'mo', hintJp: 'm + o → モ (つながる!)' },
    ],
    spokenText: 'Come on!',
    jpMeaning: 'さあ、おいで！',
    linkedPreview: 'co-mon!',
  },
  {
    id: 'good-night',
    words: ['Good', 'night!'],
    gaps: [
      { links: false, hintJp: 'd + n → はなれる!' },
    ],
    spokenText: 'Good night!',
    jpMeaning: 'おやすみなさい！',
    linkedPreview: 'Good / night!',
  },
  {
    id: 'check-it-out',
    words: ['Check', 'it', 'out!'],
    gaps: [
      { links: true, joinSound: 'ki', hintJp: 'k + i → キ (つながる!)' },
      { links: true, joinSound: 'tou', hintJp: 't + ou → タウ (つながる!)' },
    ],
    spokenText: 'Check it out!',
    jpMeaning: '見てみて！',
    linkedPreview: 'che-ki-tout!',
  },
  {
    id: 'pick-it-up',
    words: ['Pick', 'it', 'up!'],
    gaps: [
      { links: true, joinSound: 'ki', hintJp: 'k + i → キ (つながる!)' },
      { links: true, joinSound: 'tu', hintJp: 't + u → タ (つながる!)' },
    ],
    spokenText: 'Pick it up!',
    jpMeaning: 'それを拾って！',
    linkedPreview: 'pi-ki-tup!',
  },
  {
    id: 'big-dog',
    words: ['A', 'big', 'dog'],
    gaps: [
      { links: false, hintJp: 'a + b → はなれる!' },
      { links: false, hintJp: 'g + d → はなれる!' },
    ],
    spokenText: 'A big dog.',
    jpMeaning: '大きな犬',
    linkedPreview: 'A / big / dog',
  },
  {
    id: 'look-at-it',
    words: ['Look', 'at', 'it!'],
    gaps: [
      { links: true, joinSound: 'ka', hintJp: 'k + a → カ (つながる!)' },
      { links: true, joinSound: 'ti', hintJp: 't + i → ティ (つながる!)' },
    ],
    spokenText: 'Look at it!',
    jpMeaning: 'これを見て！',
    linkedPreview: 'loo-ka-tit!',
  },
  {
    id: 'turn-it-off',
    words: ['Turn', 'it', 'off,', 'please'],
    gaps: [
      { links: true, joinSound: 'ni', hintJp: 'n + i → ニ (つながる!)' },
      { links: true, joinSound: 'to', hintJp: 't + o → ト (つながる!)' },
      { links: false, hintJp: 'f + p → はなれる!' },
    ],
    spokenText: 'Turn it off, please.',
    jpMeaning: '消してください',
    linkedPreview: 'tur-ni-toff / please',
  },
  {
    id: 'stand-up',
    words: ['Stand', 'up!'],
    gaps: [
      { links: true, joinSound: 'du', hintJp: 'd + u → ダ (つながる!)' },
    ],
    spokenText: 'Stand up!',
    jpMeaning: '立ってください',
    linkedPreview: 'stan-dup!',
  },
  {
    id: 'sit-down',
    words: ['Sit', 'down,', 'please'],
    gaps: [
      { links: false, hintJp: 't + d → はなれる!' },
      { links: false, hintJp: 'n + p → はなれる!' },
    ],
    spokenText: 'Sit down, please.',
    jpMeaning: '座ってください',
    linkedPreview: 'Sit / down / please',
  },
  {
    id: 'come-in',
    words: ['Come', 'in!'],
    gaps: [
      { links: true, joinSound: 'mi', hintJp: 'm + i → ミ (つながる!)' },
    ],
    spokenText: 'Come in!',
    jpMeaning: '入って！',
    linkedPreview: 'co-min!',
  },
  {
    id: 'wake-up',
    words: ['Wake', 'up!'],
    gaps: [
      { links: true, joinSound: 'ku', hintJp: 'k + u → カ (つながる!)' },
    ],
    spokenText: 'Wake up!',
    jpMeaning: '起きて！',
    linkedPreview: 'wa-kup!',
  },
  {
    id: 'good-morning',
    words: ['Good', 'morning!'],
    gaps: [
      { links: false, hintJp: 'd + m → はなれる!' },
    ],
    spokenText: 'Good morning!',
    jpMeaning: 'おはよう！',
    linkedPreview: 'Good / morning!',
  },
  {
    id: 'put-it-on',
    words: ['Put', 'it', 'on!'],
    gaps: [
      { links: true, joinSound: 'ti', hintJp: 't + i → ティ (つながる!)' },
      { links: true, joinSound: 'to', hintJp: 't + o → ト (つながる!)' },
    ],
    spokenText: 'Put it on!',
    jpMeaning: 'それを着て！',
    linkedPreview: 'pu-ti-ton!',
  },
  {
    id: 'not-at-all',
    words: ['Not', 'at', 'all.'],
    gaps: [
      { links: true, joinSound: 'ta', hintJp: 't + a → タ (つながる!)' },
      { links: true, joinSound: 'tall', hintJp: 't + a → トー (つながる!)' },
    ],
    spokenText: 'Not at all.',
    jpMeaning: 'どういたしまして',
    linkedPreview: 'no-ta-tall.',
  },
  {
    id: 'take-a-picture',
    words: ['Take', 'a', 'picture'],
    gaps: [
      { links: true, joinSound: 'ka', hintJp: 'k + a → カ (つながる!)' },
      { links: false, hintJp: 'a + p → はなれる!' },
    ],
    spokenText: 'Take a picture.',
    jpMeaning: '写真をとって',
    linkedPreview: 'ta-ka / picture',
  },
  {
    id: 'clean-up',
    words: ['Clean', 'up!'],
    gaps: [
      { links: true, joinSound: 'nu', hintJp: 'n + u → ナ (つながる!)' },
    ],
    spokenText: 'Clean up!',
    jpMeaning: 'かたづけよう！',
    linkedPreview: 'clea-nup!',
  },
  {
    id: 'have-a-nice-day',
    words: ['Have', 'a', 'nice', 'day!'],
    gaps: [
      { links: true, joinSound: 'va', hintJp: 'v + a → ヴァ (つながる!)' },
      { links: false, hintJp: 'a + n → はなれる!' },
      { links: false, hintJp: 'ce + d → はなれる!' },
    ],
    spokenText: 'Have a nice day!',
    jpMeaning: 'よい一日を！',
    linkedPreview: 'ha-va / nice / day!',
  },
  {
    id: 'i-like-it',
    words: ['I', 'like', 'it!'],
    gaps: [
      { links: false, hintJp: 'I + l → はなれる!' },
      { links: true, joinSound: 'ki', hintJp: 'k + i → キ (つながる!)' },
    ],
    spokenText: 'I like it!',
    jpMeaning: '気に入った！',
    linkedPreview: 'I / li-kit!',
  },
  {
    id: 'how-are-you',
    words: ['How', 'are', 'you?'],
    gaps: [
      { links: true, joinSound: 'war', hintJp: 'w + a → ワ (つながる!)' },
      { links: false, hintJp: 'r + y → はなれる!' },
    ],
    spokenText: 'How are you?',
    jpMeaning: '元気？',
    linkedPreview: 'ho-ware / you?',
  },
];

/** Learning Hub (Dec 2026): each game deals 10 of the phrases above in a new order (at least 3 with a gap that does NOT link). */
export const ROUNDS_PER_GAME = 10;
export const PHRASES: PhraseEntry[] = [];
export function dealPhrases(): void {
  const shuffled = ALL_PHRASES.slice().sort(() => Math.random() - 0.5);
  const hasApart = (p: PhraseEntry) => p.gaps.some((g) => !g.links);
  const apart = shuffled.filter(hasApart).slice(0, 3);
  const rest = shuffled.filter((p) => !apart.includes(p)).slice(0, ROUNDS_PER_GAME - apart.length);
  PHRASES.length = 0;
  PHRASES.push(...[...apart, ...rest].sort(() => Math.random() - 0.5));
}
dealPhrases();
