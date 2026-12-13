/* 📖 Tsunagi's Day: the clay comic episodes (pilot, 2026-11). The panels are clay sets rendered in Blender
   (public/tsunagi/days/<episode>/p1…p6.webp, and p1-lite… for light mode; that folder's README says how they are made).
   Panels also have an open-mouth twin (p1b.webp …) for the 2-frame talking loop; the reader flips to it while it
   reads a line and simply does not flip if the file is missing.
   badge: where Tsunagi's medallion sits in the picture (centre x, y and diameter d, in % of the panel's width /
   height / width), measured by Blender from the camera; the reader lays the exact original badge pixels there.
   Approved script: "Two Tsunagis" (Stage 5A review). Panels 3–6 rewritten by Renjith, 8 Nov 2026: Tsunagi answers
   Pon, Kyu sees through the disguise, Pon claims to be a brother, and the two Tsunagis finish in chorus.
   Voice: the existing American voice pack only (sayPackOnly: never the tablet voice).
   - reuse: an existing clip that matches the words. It plays only after Renjith has listened to it and set
     listened: true. Nov 2026: the pilot's reused clips are approved — set one back to false to mute that line.
   - new:   needs recording through the Colab voice notebook (scripts/voice-tsunagi.ts writes the lines). Until then
     the reader still walks the bubble and holds it on screen, it just stays silent.
   Bubble places are in % of the panel (x, y = top-left; w = width); tail points toward the speaker. */

/** Dec 2026: the clay grammar comics (data/clayComics.ts) add the Tsukuba clay cast */
export type Who =
  | "tsunagi"
  | "pon"
  | "kyu"
  | "caption"
  | "gama"
  | "hoot"
  | "kitsune"
  | "usagi"
  | "kame"
  | "shiba";
export type DayLine = {
  who: Who;
  en: string;
  ja: string;
  x: number;
  y: number;
  w: number;
  /** t = a thought bubble (two little dots under it point at the thinker) */
  tail: "l" | "r" | "b" | "n" | "t";
  /** "b" = y is the bubble's BOTTOM edge, so a tall bubble low in the frame is never cut off */
  anchor?: "b";
  /** where the tail sits along the bubble's edge, in % of its width (default: near the left corner). Dec 2026 */
  tx?: number;
  voice: { kind: "reuse"; listened: boolean } | { kind: "new" };
  /** Dec 2026: a wrong sentence on purpose (the mistake a character makes, e.g. "I wish I can pass"). It is shown, but
      never recorded or read aloud, so students only hear correct English (docs/CLAY-ACTIVITY-CHECKLIST.md). */
  mute?: true;
};
export type DayPanel = {
  id: string;
  title: string;
  alt: string;
  badge?: { x: number; y: number; d: number };
  /** shown as a printed photo lying on the clay table (Two Tsunagis panel 6) */
  photo?: boolean;
  /** Dec 13 2026 ("Which Left?"): this panel also has a short muted looping clip, public/tsunagi/days/<episode>/<id>.mp4
      (Google Flow, frames to video from this panel's still; docs/CLAY-COMICS.md "Moving panels"). The still stays the
      poster and the fallback: the clip is skipped under "reduce motion" or Data Saver, and if it fails to load. */
  motion?: true;
  lines: DayLine[];
};
/** Dec 2026: a ○× truth table on a grammar card page ("The Empty Plate"). head[n] labels column n (English + Japanese);
    each row has one cell per column. It is shown under the lines and is not read aloud. */
export type DayTable = {
  head: { en: string; ja: string }[];
  rows: string[][];
  /** one line under the table (how to read it); shown, not read aloud */
  note?: { en: string; ja: string };
  /** the first cell of each row names the row (a word), shown as a row heading; the other cells can be ○, × or a
      short phrase ("A Cup of the Sea?": word | cup test | one big place | say it). Dec 12 2026 */
  rowHead?: true;
};
/** Dec 2026: a short grammar explanation shown before panel 1 (clay grammar comics); en[n] and ja[n] are a pair */
export type DayIntro = {
  point: string;
  en: string[];
  ja: string[];
  /** what the Japanese voice says for ja[n] when the text has English words in it (kana reading) */
  jaSay?: string[];
  /** more pages after this one (Dec 2026: "Whose Park" page 2 explains priming); voice keys use part "intro<n>" */
  more?: DayIntro[];
  /** a truth table under the lines (Dec 2026) */
  table?: DayTable;
  /** a timeline with a slider (Dec 14 2026, "Who Ate the Cake?" page 5): each stop is a time word drawn as a period
      on the timeline, with its sentence and tense; components/tsunagiday/TimeSlider.tsx */
  timeline?: TimeStop[];
};
/** where NOW sits on a timeline (0 = far past, 100 = future edge) */
export const TL_NOW = 80;
export type TimeStop = {
  /** the time word(s), " / " between them, e.g. "already / yet" */
  word: string;
  wordJa: string;
  /** A finished past, B reaches now, C open or closed */
  group: "A" | "B" | "C";
  /** the period on the timeline, 0–100; B ends exactly at TL_NOW, an open C crosses it */
  from: number;
  to: number;
  en: string;
  ja: string;
  /** the verb form shown in colour in the sentence ("ate", "eaten"); have / has / had are coloured too */
  verb: string;
  /** past perfect only: the past moment the camera stands at (three o'clock); the event (from–to) is before it */
  r?: number;
};
export type DayEpisode = { id: string; title: string; titleJa: string; intro?: DayIntro; panels: DayPanel[] };
/** the voice-pack key of a Japanese line (made with Kokoro jf_alpha; Japanese text has no ASCII key of its own) */
export const jaKey = (ep: string, part: string, n: number) => `ja ${ep} ${part} ${n}`;

export const WHO_NAME: Record<Who, string> = {
  tsunagi: "Tsunagi",
  pon: "Pon",
  kyu: "Kyu",
  caption: "",
  gama: "Gama-chan",
  hoot: "Professor Hoot",
  kitsune: "Kitsune",
  usagi: "Usagi",
  kame: "Mayor Kame",
  shiba: "Shiba",
};

export const TWO_TSUNAGIS: DayEpisode = {
  id: "two-tsunagis",
  title: "Two Tsunagis",
  titleJa: "ツナギが ふたり？",
  panels: [
    {
      id: "p1",
      title: "Photo day",
      alt: "Morning at the foot of the purple twin peaks. Tsunagi bounces out of a round little stone house, one arm flung up, pointing excitedly at a tiny wooden camera on a tripod.",
      badge: { x: 46.45, y: 62.68, d: 6.86 },
      lines: [
        {
          who: "tsunagi",
          en: "Good morning!",
          ja: "おはよう！",
          x: 27,
          y: 10,
          w: 22,
          tail: "b",
          voice: { kind: "reuse", listened: true },
        },
        {
          who: "tsunagi",
          en: "It's photo day!",
          ja: "今日は 写真の日！",
          x: 55,
          y: 16,
          w: 26,
          tail: "l",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p2",
      title: "Someone is watching",
      alt: "Pon the tanuki hides behind a red torii pillar, a leaf on his head, peeking out with a grin. Through the gate, Tsunagi poses with a V-sign beside the camera on its tripod.",
      badge: { x: 63.52, y: 57.89, d: 5.32 },
      lines: [
        {
          who: "pon",
          en: "I want to be in the photo, too!",
          ja: "ぼくも 写真に 写りたい！",
          x: 8,
          y: 30,
          w: 32,
          tail: "r",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p3",
      title: "The disguise",
      alt: "Puffs of smoke drift away. Pon is now an orange, lumpy copy of Tsunagi, his tanuki face still showing, a leaf badge where the medallion should be, his striped tail sticking out, and his V-sign on the wrong hand. Behind him, the real Tsunagi throws both hands up in surprise and cannot believe it.",
      badge: { x: 72.29, y: 58.8, d: 8.1 },
      lines: [
        {
          who: "pon",
          en: "Hello! I'm Tsunagi!",
          ja: "こんにちは！ ツナギです！",
          x: 27,
          y: 4,
          w: 30,
          tail: "b",
          voice: { kind: "new" },
        },
        {
          who: "tsunagi",
          en: "Really?!",
          ja: "ほんとに？！",
          x: 70,
          y: 8,
          w: 17,
          tail: "b",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p4",
      title: "Kyu",
      alt: "Kyu the tall kappa holds a cucumber up beside his head like a microphone and stares at orange Pon, completely calm, asking whether he is really Pon. Pon sweats with a wobbly smile and insists he is Orange Tsunagi. Behind them, Tsunagi tilts its head, a hand at its chin.",
      badge: { x: 53.23, y: 61.86, d: 6.92 },
      lines: [
        {
          who: "kyu",
          en: "Aren't you Pon?",
          ja: "ポンじゃないの？",
          x: 74,
          y: 5,
          w: 24,
          tail: "l",
          voice: { kind: "new" },
        },
        {
          who: "pon",
          en: "No, I'm Orange Tsunagi.",
          ja: "ちがうよ。オレンジ・ツナギだよ。",
          x: 2,
          y: 22,
          w: 28,
          tail: "r",
          voice: { kind: "new" },
        },
        {
          who: "kyu",
          en: "OK, Orange Tsunagi. Do you want a cucumber?",
          ja: "わかった、オレンジ・ツナギ。きゅうり、食べる？",
          x: 75,
          y: 52,
          w: 24,
          tail: "l",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p5",
      title: "Two Tsunagis",
      alt: "The real Tsunagi and orange Pon face each other. Tsunagi shrugs, both hands open, head tilted in confusion, and asks who he is; Pon, holding up a V-sign on the wrong hand, answers that he is Tsunagi's brother. Kyu watches from behind.",
      badge: { x: 32.9, y: 64.58, d: 9.4 },
      lines: [
        {
          who: "tsunagi",
          en: "Who are you?",
          ja: "だれ？",
          x: 12,
          y: 5,
          w: 24,
          tail: "b",
          voice: { kind: "reuse", listened: true },
        },
        {
          who: "pon",
          en: "I'm your brother!",
          ja: "ぼく、きみの きょうだいだよ！",
          x: 62,
          y: 5,
          w: 27,
          tail: "b",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p6",
      photo: true,
      title: "The photo",
      alt: "The photo: Tsunagi jumps with both arms up in a cheer, Pon's leaf is falling off and his tanuki ears pop up as he gasps, and Kyu is biting the cucumber. The two Tsunagis call out together that they are both Tsunagis, and laugh. High in the clouds above the peaks, a huge sleepy purple eye is half open.",
      badge: { x: 28.66, y: 67.4, d: 8.51 },
      lines: [
        {
          who: "caption",
          en: "We're Tsunagis!",
          ja: "ぼくたち、ツナギ！",
          x: 4,
          y: 96,
          anchor: "b",
          w: 32,
          tail: "n",
          voice: { kind: "new" },
        },
        {
          who: "caption",
          en: "Hahaha!",
          ja: "ハハハ！",
          x: 41,
          y: 96,
          anchor: "b",
          w: 15,
          tail: "n",
          voice: { kind: "new" },
        },
        {
          who: "caption",
          en: "Nice!",
          ja: "いいね！",
          x: 76,
          y: 96,
          anchor: "b",
          w: 14,
          tail: "n",
          voice: { kind: "reuse", listened: true },
        },
      ],
    },
  ],
};

/** what Tsunagi says when the comic closes (via the island conversation) */
export const FAREWELL = { en: "See you tomorrow!", ja: "また明日ね！" };

/** every episode (one pilot for now); the date picker chooses among them */
export const DAYS: DayEpisode[] = [TWO_TSUNAGIS];
export function episodeFor(date = new Date()): DayEpisode {
  const day = Math.floor(date.getTime() / 86400000);
  return DAYS[day % DAYS.length] ?? TWO_TSUNAGIS;
}
/** all English lines of an episode (for the voice notebook) */
export function dayLines(e: DayEpisode): string[] {
  return e.panels.flatMap((p) => p.lines.map((l) => l.en));
}
