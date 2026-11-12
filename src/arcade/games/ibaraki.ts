/* 🏮 Tsunagi and the Legend of Ibaraki-dōji — the round logic, with no screen and no sound.
   Everything the round decides lives here, so the rules can be tested on their own (games/ibaraki.test.ts)
   and the drawing in games/ibarakiforest.tsx only shows what this file says.
   (The screen file is deliberately NOT called ibaraki.tsx: a .ts and a .tsx with the same name make
   `import('./ibaraki')` ambiguous, and the bundler takes the .ts — the game then loads with no component.)

   The rules (12 Nov 2026):
   - The cards are the unit's own vocabulary, handed in by pages/play.tsx as ctx.pool (ctx.all when a word
     group is too small). This file never knows a word of its own, so every grade, unit and word group in
     data/units.ts works, today's and the ones added later.
   - One card in the round, and exactly one, hides Ibaraki-dōji. Where he hides is drawn fresh every round.
   - 10 cards by default: if the unit has fewer than 10 different pictures, every one of them is used; if it
     has more, 10 are drawn at random. A teacher who wants a longer round can ask for 15 or 20, and gets as
     many as that unit really has.
   - The class needs CEILING(cards × 0.60) safe turns to reach the gate: 10 → 6, 15 → 9, 20 → 12, and for a
     short unit of 7 cards → 5. On that turn the round is won at once and the cards that were never turned
     over stop mattering, Ibaraki's among them.
   - A card is turned over once. A turn after the round has ended changes nothing. */
import type { Item } from "../lib/core";

/** how many cards a teacher can ask for (10 is the default; a unit with fewer different pictures gives all it has) */
export const IB_CARD_CHOICES: readonly number[] = [10, 15, 20];
export const IB_DEFAULT_CARDS = 10;
/** below this many different pictures a round would be over in two turns, so the game asks for a bigger word list */
export const IB_MIN_CARDS = 4;
/** the share of the journey the class must walk to reach the escape gate */
export const IB_ESCAPE_SHARE = 0.6;

/** safe turns needed to escape: CEILING(cards × 0.60) */
export const ibEscapeNeed = (cards: number): number =>
  Math.max(1, Math.ceil(Math.max(0, cards) * IB_ESCAPE_SHARE));

/** a source of chance; the tests hand in their own so a round can be checked card by card */
export type IbRnd = () => number;

/** Fisher–Yates with our own source of chance (lib/core's shuffle always uses Math.random) */
function shuffleWith<T>(list: readonly T[], rnd: IbRnd): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a === undefined || b === undefined) continue;
    out[i] = b;
    out[j] = a;
  }
  return out;
}

/** the cards this pool can make: one card per picture AND per word, so no two cards look or read the same
    (two cards with the same picture would make "which one did she pick?" impossible on a projector) */
export function ibCardPool(pool: readonly Item[]): Item[] {
  const out: Item[] = [];
  const pics = new Set<string>();
  const words = new Set<string>();
  for (const it of pool) {
    const p = String(it.p || "");
    const w = String(it.w || "").toLowerCase();
    if (!p || !w || pics.has(p) || words.has(w)) continue;
    pics.add(p);
    words.add(w);
    out.push(it);
  }
  return out;
}

/** how many cards a round really gets: what the teacher asked for, or everything this unit has */
export const ibCardCount = (available: number, want: number): number =>
  Math.max(0, Math.min(available, Math.max(1, Math.floor(want) || IB_DEFAULT_CARDS)));

/** "can the class play here?" — the message games/meta.ts shows when they cannot */
export function ibNeedMsg(pool: readonly Item[]): string | null {
  const n = ibCardPool(pool).length;
  if (n >= IB_MIN_CARDS) return null;
  return `Tsunagi's forest needs at least ${IB_MIN_CARDS} different pictures, and this word list has ${n}.`;
}

export type IbPhase = "play" | "caught" | "escaped";

export type IbRound = {
  /** the cards on the screen, already shuffled; the picture and word come straight from the unit */
  cards: Item[];
  /** the one card Ibaraki-dōji hides behind. Never shown until it is turned over. */
  oniAt: number;
  /** safe turns needed to escape */
  need: number;
  /** the cards turned over, in the order the teacher turned them */
  order: number[];
  /** safe turns so far = steps Tsunagi has walked */
  safe: number;
  phase: IbPhase;
};

/** a fresh round: new shuffle, new hiding place */
export function ibStart(pool: readonly Item[], want = IB_DEFAULT_CARDS, rnd: IbRnd = Math.random): IbRound {
  const deck = shuffleWith(ibCardPool(pool), rnd);
  const cards = deck.slice(0, ibCardCount(deck.length, want));
  return {
    cards,
    oniAt: cards.length ? Math.min(cards.length - 1, Math.floor(rnd() * cards.length)) : -1,
    need: ibEscapeNeed(cards.length),
    order: [],
    safe: 0,
    phase: "play",
  };
}

export const ibRevealed = (r: IbRound, i: number): boolean => r.order.includes(i);
export const ibOver = (r: IbRound): boolean => r.phase !== "play";
/** how far along the forest path Tsunagi stands, 0 … 1 */
export const ibProgress = (r: IbRound): number => (r.need > 0 ? Math.min(1, r.safe / r.need) : 0);
/** safe turns still to walk */
export const ibLeft = (r: IbRound): number => Math.max(0, r.need - r.safe);

/** what turning a card did: a step forward, Ibaraki-dōji, the step that opens the gate, or nothing at all */
export type IbTurn = "safe" | "escape" | "oni" | "ignored";

/** Turn one card over. Returns the round as it now is; a card already turned, a card that is not there and
    any turn after the round has ended leave it exactly as it was. */
export function ibReveal(r: IbRound, i: number): { round: IbRound; turn: IbTurn } {
  if (ibOver(r) || i < 0 || i >= r.cards.length || ibRevealed(r, i)) return { round: r, turn: "ignored" };
  const order = [...r.order, i];
  if (i === r.oniAt) return { round: { ...r, order, phase: "caught" }, turn: "oni" };
  const safe = r.safe + 1;
  const won = safe >= r.need;
  return {
    round: { ...r, order, safe, phase: won ? "escaped" : "play" },
    turn: won ? "escape" : "safe",
  };
}

/* 🗣️ What Tsunagi says (the American voice pack; scripts/voice-tsunagi.ts lists these for the voice notebook).
   After every safe card she turns round to the class and cheers them on; when Ibaraki-dōji finds her, she shouts. */
export const IB_CHEERS: readonly string[] = [
  "Great job! Keep going!",
  "Nice reading! Let's go!",
  "You can do it!",
  "Wow! We are getting closer!",
];
export const IB_LAST_CHEER = "One more card! You can do it!";
export const IB_HELP = "Help! Help!";
export const IB_WIN = "We did it! Thank you, everyone!";
export const IB_LINES: readonly string[] = [...IB_CHEERS, IB_LAST_CHEER, IB_HELP, IB_WIN];
/** the cheer after the n-th safe card (1, 2, 3 …), with the special one when only one card is left */
export const ibCheer = (safe: number, left: number): string =>
  left === 1 ? IB_LAST_CHEER : (IB_CHEERS[Math.max(0, safe - 1) % IB_CHEERS.length] ?? "Great job!");
