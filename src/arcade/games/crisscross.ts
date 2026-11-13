/* ⚔️ CRISS CROSS ATTACK — the rules (13 Nov 2026). The screen is games/crisscrossgame.tsx (NOT crisscross.tsx: a .ts and a
   .tsx with one name make `import('./crisscross')` ambiguous — see games/ibaraki.test.ts).
   From Renjith's "Criss Cross Attack – The RED SET" slides: the teacher asks a question, a student answers, says STOP,
   and a card is drawn: STAND UP / SIT DOWN for a ROW (横), a LINE (縦), a CROSS (十字), REVERSE, JANKEN WITH SENSEI,
   PICK 3 CARDS, and "people who …" cards (hair clip, katakana family name, student number a multiple of 3 …).
   New here: a live seat map (tap the student who answered; the card's beams show who stands or sits), new attack
   cards (✖ DIAGONAL, 🌟 STAR ATTACK, 🤝 NEIGHBOURS, 🏰 CORNERS, 🛡️ SHIELD), a timer, and the class goal:
   EVERYONE SITS DOWN before time runs out. Nothing here touches the DOM, so it is all tested in crisscross.test.ts. */

export type Act = 'stand' | 'sit';
export type Shape = 'row' | 'line' | 'cross' | 'diag' | 'star' | 'near' | 'corners' | 'reverse' | 'people' | 'janken' | 'pick3' | 'shield';
export type Card = { id: string; shape: Shape; act?: Act | undefined; en: string; ja: string; sub?: string | undefined; subJa?: string | undefined; icon: string; weight: number; custom?: boolean | undefined };
/** card types and how often they come (the RED SET had ~85 slides: rows, lines and crosses most often) */
export type CardType = { shape: Shape; key: string; en: string; ja: string; icon: string; sub?: string; subJa?: string; acts: Act[]; weight: number; seat: boolean; isNew?: boolean };
export const CARD_TYPES: CardType[] = [
  { shape: 'row', key: 'row', en: 'ROW', sub: 'left to right', ja: '横', icon: '↔️', acts: ['sit', 'stand'], weight: 7, seat: true },
  { shape: 'line', key: 'line', en: 'LINE', sub: 'front to back', ja: '縦', icon: '↕️', acts: ['sit', 'stand'], weight: 7, seat: true },
  { shape: 'cross', key: 'cross', en: 'CROSS', sub: 'line and row', ja: '十字', icon: '✚', acts: ['sit', 'stand'], weight: 5, seat: true },
  { shape: 'diag', key: 'diag', en: 'DIAGONAL', sub: 'both slants', ja: '斜め', icon: '✖️', acts: ['sit', 'stand'], weight: 3, seat: true, isNew: true },
  { shape: 'star', key: 'star', en: 'STAR ATTACK!', sub: 'cross + diagonal', ja: '全方向アタック', icon: '🌟', acts: ['sit'], weight: 1, seat: true, isNew: true },
  { shape: 'near', key: 'near', en: 'NEIGHBOURS', sub: 'front, back, left, right', ja: '前後左右の人', icon: '🤝', acts: ['sit', 'stand'], weight: 2, seat: true, isNew: true },
  { shape: 'corners', key: 'corners', en: 'FOUR CORNERS', sub: 'the 4 corner seats', ja: '四すみの席', icon: '🏰', acts: ['sit', 'stand'], weight: 1, seat: true, isNew: true },
  { shape: 'reverse', key: 'reverse', en: 'REVERSE', sub: 'Standing → sit. Sitting → stand.', ja: '立ってる人は座って、座ってる人は立って', icon: '🔄', acts: [], weight: 4, seat: true },
  { shape: 'janken', key: 'janken', en: 'JANKEN WITH SENSEI', sub: 'Win → REVERSE. Lose → draw one more card.', ja: '先生とジャンケン！ 勝ったら立っている人と座っている人交代。負けたらカードをもう一枚。', icon: '✊', acts: [], weight: 3, seat: false },
  { shape: 'pick3', key: 'pick3', en: 'PICK 3 CARDS!', sub: 'say STOP three times', ja: 'カードを3枚ひこう！', icon: '🃏', acts: [], weight: 3, seat: false },
  { shape: 'shield', key: 'shield', en: 'SHIELD', sub: 'Nothing happens. Phew!', ja: 'セーフ！ なにも起きない', icon: '🛡️', acts: [], weight: 1, seat: false, isNew: true },
];
/** "people who …" cards from the slides (the teacher looks, the students move). Teachers can add their own. */
export const PEOPLE: { key: string; en: string; ja: string; icon: string }[] = [
  { key: 'computer', en: 'Person whose computer is open', ja: 'コンピューターを開いている人', icon: '💻' },
  { key: 'desk', en: 'Person who has unnecessary things on their desk', ja: '机の上に必要のないものがある人', icon: '🗃️' },
  { key: 'clip', en: 'Hairstyle: hair clip', ja: '髪型：ヘアクリップ', icon: '📎' },
  { key: 'trimmed', en: 'Hairstyle: trimmed', ja: '髪型：刈り上げ', icon: '💇' },
  { key: 'katakana', en: 'Family name in KATAKANA', ja: '名字がカタカナ', icon: 'ア' },
  { key: 'kanji2', en: 'Family name has TWO characters', ja: '名字が漢字２文字', icon: '二' },
  { key: 'kanji3', en: 'Family name has THREE characters', ja: '名字が漢字３文字', icon: '三' },
  { key: 'tagon', en: 'Person properly wearing a name tag', ja: '正しく名札を付けている人', icon: '🏷️' },
  { key: 'tagoff', en: 'Person who isn’t wearing a name tag', ja: '名札をしていない人', icon: '🚫' },
  { key: 'pencil', en: 'Person whose pencil case is open', ja: '筆箱が開いている人', icon: '✏️' },
  { key: 'textbook', en: 'Person who forgot their textbook', ja: '教科書を忘れた人', icon: '📕' },
  { key: 'leaders', en: 'Today’s class leaders', ja: '今日の日直', icon: '⭐' },
  { key: 'm3', en: 'Student number is a multiple of 3', ja: '名前の順の番号が3の倍数の人', icon: '3️⃣' },
  { key: 'm5', en: 'Student number is a multiple of 5', ja: '名前の順の番号が5の倍数の人', icon: '5️⃣' },
  { key: 'm6', en: 'Student number is a multiple of 6', ja: '名前の順の番号が6の倍数の人', icon: '6️⃣' },
  { key: 'm8', en: 'Student number is a multiple of 8', ja: '名前の順の番号が8の倍数の人', icon: '8️⃣' },
];

export type Settings = { rows: number; cols: number; minutes: number; off: string[]; people: string[]; custom: { en: string; ja: string }[]; map: boolean };
export const DEFAULTS: Settings = { rows: 5, cols: 6, minutes: 5, off: [], people: PEOPLE.map(p => p.key), custom: [], map: true };
export function cleanSettings(s: Partial<Settings> | null | undefined): Settings {
  const n = (x: unknown, lo: number, hi: number, d: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : d);
  const o = s || {};
  return {
    rows: n(o.rows, 2, 8, DEFAULTS.rows), cols: n(o.cols, 2, 8, DEFAULTS.cols), minutes: n(o.minutes, 0, 30, DEFAULTS.minutes),
    off: Array.isArray(o.off) ? o.off.filter(k => k === 'people' || CARD_TYPES.some(t => t.key === k)) : [],
    people: Array.isArray(o.people) ? o.people.filter(k => PEOPLE.some(p => p.key === k)) : DEFAULTS.people.slice(),
    custom: Array.isArray(o.custom) ? o.custom.filter(c => c && typeof c.en === 'string' && c.en.trim()).slice(0, 12).map(c => ({ en: c.en.trim().slice(0, 80), ja: String(c.ja || '').trim().slice(0, 80) })) : [],
    map: o.map !== false,
  };
}

/** the deck: every enabled card type in its weight, stand and sit versions; "people" cards spread over the chosen people */
export function buildDeck(S: Settings): Card[] {
  const deck: Card[] = [];
  for (const t of CARD_TYPES) {
    if (S.off.includes(t.key)) continue;
    if (!t.acts.length) { for (let i = 0; i < t.weight; i++) deck.push({ id: `${t.key}-${i}`, shape: t.shape, en: t.en, ja: t.ja, sub: t.sub, icon: t.icon, weight: 1 }); continue; }
    /* sit down a little more often than stand up, so the class can win */
    t.acts.forEach(act => { const k = act === 'sit' ? Math.ceil(t.weight * 0.6) : Math.max(1, Math.floor(t.weight * 0.4)); for (let i = 0; i < k; i++) deck.push({ id: `${t.key}-${act}-${i}`, shape: t.shape, act, en: t.en, ja: t.ja, sub: t.sub, icon: t.icon, weight: 1 }); });
  }
  if (!S.off.includes('people')) {
    const people = [...PEOPLE.filter(p => S.people.includes(p.key)), ...S.custom.map((c, i) => ({ key: 'c' + i, en: c.en, ja: c.ja, icon: '📝' }))];
    people.forEach((p, i) => deck.push({ id: `people-${p.key}`, shape: 'people', act: i % 3 === 2 ? 'stand' : 'sit', en: p.en, ja: p.ja, icon: p.icon, weight: 1, custom: p.key.startsWith('c') }));
  }
  return deck;
}
export const DECK_KEYS = [...CARD_TYPES.map(t => t.key), 'people'];

/** a fair shuffle-bag: every card comes once before any card comes again; never the same card twice in a row */
export function draw(deck: Card[], bag: string[], rnd: () => number = Math.random, last?: string): { card: Card; bag: string[] } {
  if (!deck.length) throw new Error('empty deck');
  let b = bag.filter(id => deck.some(c => c.id === id));
  if (!b.length) { b = deck.map(c => c.id); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j] as string, b[i] as string]; } if (b.length > 1 && b[0] === last) b.push(b.shift() as string); }
  const id = b[0] as string; const card = deck.find(c => c.id === id) as Card;
  return { card, bag: b.slice(1) };
}

/* ---------------- the seat map ---------------- */
export type Seat = { r: number; c: number };
/** seats a card reaches from the seat of the student who answered (row 0 = the front row, col 0 = the left as the class sees the screen) */
export function targets(shape: Shape, at: Seat | null, rows: number, cols: number): Seat[] {
  const out: Seat[] = []; const add = (r: number, c: number) => { if (r >= 0 && r < rows && c >= 0 && c < cols && !out.some(s => s.r === r && s.c === c)) out.push({ r, c }); };
  if (shape === 'corners') { add(0, 0); add(0, cols - 1); add(rows - 1, 0); add(rows - 1, cols - 1); return out; }
  if (shape === 'reverse') { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) add(r, c); return out; }
  if (!at) return out;
  const row = () => { for (let c = 0; c < cols; c++) add(at.r, c); }; const line = () => { for (let r = 0; r < rows; r++) add(r, at.c); };
  const diag = () => { for (let k = -Math.max(rows, cols); k <= Math.max(rows, cols); k++) { add(at.r + k, at.c + k); add(at.r + k, at.c - k); } };
  if (shape === 'row') row(); else if (shape === 'line') line(); else if (shape === 'cross') { row(); line(); }
  else if (shape === 'diag') diag(); else if (shape === 'star') { row(); line(); diag(); }
  else if (shape === 'near') { add(at.r, at.c); add(at.r - 1, at.c); add(at.r + 1, at.c); add(at.r, at.c - 1); add(at.r, at.c + 1); }
  return out;
}
/** apply a card to the seats (true = standing). Cards that need the teacher's eyes (people, janken …) change nothing here. */
export function apply(stand: boolean[][], card: Card, at: Seat | null): boolean[][] {
  const rows = stand.length, cols = stand[0] ? stand[0].length : 0; const next = stand.map(r => r.slice());
  const T = targets(card.shape, at, rows, cols);
  if (card.shape === 'reverse') { T.forEach(s => { (next[s.r] as boolean[])[s.c] = !(stand[s.r] as boolean[])[s.c]; }); return next; }
  if (!card.act || card.shape === 'people') return next;
  T.forEach(s => { (next[s.r] as boolean[])[s.c] = card.act === 'stand'; });
  return next;
}
export const needsSeat = (card: Card) => ['row', 'line', 'cross', 'diag', 'star', 'near'].includes(card.shape);
export const standingCount = (stand: boolean[][]) => stand.reduce((n, r) => n + r.filter(Boolean).length, 0);
export const allStanding = (rows: number, cols: number) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => true));
/** toggle one seat by hand (people cards, or a student who moved) */
export const toggleSeat = (stand: boolean[][], s: Seat) => stand.map((row, r) => row.map((v, c) => (r === s.r && c === s.c ? !v : v)));
