/* 📖 Tsunagi's Day: the clay comic episodes (pilot, 2026-11). The panels are clay sets rendered in Blender
   (public/tsunagi/days/<episode>/p1…p6.webp, and p1-lite… for light mode; that folder's README says how they are made).
   badge: where Tsunagi's medallion sits in the picture (centre x, y and diameter d, in % of the panel's width / height /
   width), measured by Blender from the camera; the reader lays the exact original badge pixels there.
   Approved script: "Two Tsunagis" (Stage 5A review, with Panel 5: Tsunagi 「ツナギも！」).
   Voice: the existing American voice pack only (sayPackOnly: never the tablet voice).
   - reuse: an existing clip that matches the words. It plays only after Renjith has listened to it and set listened: true.
   Nov 2026: the pilot's four reused clips are now approved (listened: true). They were all still false, which is why
   🔊 read only one bubble per panel — set one back to false to mute that line again.
   - new:   needs recording through the Colab voice notebook (scripts/voice-tsunagi.ts writes the lines). Until then: text only.
   Bubble places are in % of the panel (x, y = top-left; w = width); tail points toward the speaker. */

export type Who = "tsunagi" | "pon" | "kyu" | "caption";
export type DayLine = {
  who: Who;
  en: string;
  ja: string;
  x: number;
  y: number;
  w: number;
  tail: "l" | "r" | "b" | "n";
  voice: { kind: "reuse"; listened: boolean } | { kind: "new" };
};
export type DayPanel = {
  id: string;
  title: string;
  alt: string;
  badge?: { x: number; y: number; d: number };
  lines: DayLine[];
};
export type DayEpisode = { id: string; title: string; titleJa: string; panels: DayPanel[] };

export const WHO_NAME: Record<Who, string> = {
  tsunagi: "Tsunagi",
  pon: "Pon",
  kyu: "Kyu",
  caption: "",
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
      alt: "Puffs of smoke drift away. Pon is now an orange, lumpy copy of Tsunagi, his tanuki face still showing, a leaf where the badge should be, his striped tail sticking out, and his V-sign on the wrong hand. Behind him, the real Tsunagi throws both hands up in surprise.",
      badge: { x: 72.29, y: 58.8, d: 8.1 },
      lines: [
        {
          who: "pon",
          en: "Hello! I'm Tsunagi!",
          ja: "こんにちは！ ツナギです！",
          x: 47,
          y: 8,
          w: 30,
          tail: "l",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p4",
      title: "Kyu",
      alt: "Kyu the tall kappa holds a cucumber up like a microphone and stares at orange Pon, completely calm. Pon sweats with a wobbly smile. Behind them, Tsunagi tilts its head, a hand at its chin.",
      badge: { x: 53.23, y: 61.86, d: 6.92 },
      lines: [
        {
          who: "kyu",
          en: "…You're orange.",
          ja: "…オレンジ色だね。",
          x: 74,
          y: 10,
          w: 24,
          tail: "l",
          voice: { kind: "new" },
        },
        {
          who: "pon",
          en: "I like orange!",
          ja: "オ、オレンジが 好きなんだ！",
          x: 2,
          y: 14,
          w: 28,
          tail: "b",
          voice: { kind: "new" },
        },
        {
          who: "kyu",
          en: "Cucumber?",
          ja: "…きゅうり、食べる？",
          x: 74,
          y: 38,
          w: 22,
          tail: "l",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p5",
      title: "Two Tsunagis",
      alt: "The real Tsunagi and orange Pon face each other. Tsunagi shrugs, both hands open, head tilted in confusion; Pon proudly holds up a V-sign on the wrong hand. Kyu watches from behind.",
      badge: { x: 32.9, y: 64.58, d: 9.4 },
      lines: [
        {
          who: "tsunagi",
          en: "Who are you?",
          ja: "だれ？",
          x: 4,
          y: 6,
          w: 26,
          tail: "b",
          voice: { kind: "reuse", listened: true },
        },
        {
          who: "pon",
          en: "I'm Tsunagi!",
          ja: "ツナギだよ！",
          x: 72,
          y: 10,
          w: 24,
          tail: "b",
          voice: { kind: "new" },
        },
        {
          who: "tsunagi",
          en: "Me, too!",
          ja: "ツナギも！",
          x: 3,
          y: 34,
          w: 17,
          tail: "r",
          voice: { kind: "reuse", listened: true },
        },
      ],
    },
    {
      id: "p6",
      title: "The photo",
      alt: "The photo: Tsunagi jumps with both arms up in a cheer, Pon’s leaf is falling off and his tanuki ears pop up as he gasps, and Kyu is biting the cucumber. High in the clouds above the peaks, a huge sleepy purple eye is half open.",
      badge: { x: 28.66, y: 67.4, d: 8.51 },
      lines: [
        {
          who: "caption",
          en: "Nice!",
          ja: "いいね！",
          x: 64,
          y: 85,
          w: 16,
          tail: "n",
          voice: { kind: "reuse", listened: true },
        },
        {
          who: "tsunagi",
          en: "Which one is Tsunagi?",
          ja: "ツナギは どっちでしょう？",
          x: 3,
          y: 7,
          w: 30,
          tail: "n",
          voice: { kind: "new" },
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
