/* 📖 Tsunagi's Day: the clay comic episodes (pilot, 2026-11). Text only: the clay sets are in
   components/tsunagiday/claySets.ts (same panel ids), the lite-mode stills in public/tsunagi/days/<episode>/.
   Approved script: "Two Tsunagis" (Stage 5A review, with Panel 5: Tsunagi 「ツナギも！」).
   Voice: the existing American voice pack only (sayPackOnly: never the tablet voice).
   - reuse: an existing clip that matches the words. It plays only after Renjith has listened to it and set listened: true.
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
export type DayPanel = { id: string; title: string; alt: string; lines: DayLine[] };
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
      alt: "Morning at the foot of the purple twin peaks. Tsunagi runs happily out of a round little house toward a tiny wooden camera on a tripod.",
      lines: [
        {
          who: "tsunagi",
          en: "Good morning!",
          ja: "おはよう！",
          x: 32,
          y: 8,
          w: 24,
          tail: "b",
          voice: { kind: "reuse", listened: false },
        },
        {
          who: "tsunagi",
          en: "It's photo day!",
          ja: "今日は 写真の日！",
          x: 56,
          y: 20,
          w: 26,
          tail: "l",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p2",
      title: "Someone is watching",
      alt: "From behind a red torii pillar, Pon the tanuki peeks out with a leaf on his head and shining eyes. Far away, Tsunagi does a V-sign by the camera.",
      lines: [
        {
          who: "pon",
          en: "I want to be in the photo, too!",
          ja: "ぼくも 写真に 写りたい！",
          x: 4,
          y: 6,
          w: 34,
          tail: "b",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p3",
      title: "The disguise",
      alt: "A puff of smoke clears. Pon is now an orange, lumpy copy of Tsunagi, with a leaf where the badge should be, his striped tail sticking out, and his V-sign on the wrong hand.",
      lines: [
        {
          who: "pon",
          en: "Hello! I'm Tsunagi!",
          ja: "こんにちは！ ツナギです！",
          x: 58,
          y: 8,
          w: 32,
          tail: "l",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p4",
      title: "Kyu",
      alt: "Kyu the kappa arrives holding a cucumber like a microphone and stares, completely calm. Orange Pon sweats.",
      lines: [
        {
          who: "kyu",
          en: "…You're orange.",
          ja: "…オレンジ色だね。",
          x: 60,
          y: 6,
          w: 28,
          tail: "b",
          voice: { kind: "new" },
        },
        {
          who: "pon",
          en: "I like orange!",
          ja: "オ、オレンジが 好きなんだ！",
          x: 6,
          y: 10,
          w: 28,
          tail: "b",
          voice: { kind: "new" },
        },
        {
          who: "kyu",
          en: "Cucumber?",
          ja: "…きゅうり、食べる？",
          x: 62,
          y: 40,
          w: 22,
          tail: "l",
          voice: { kind: "new" },
        },
      ],
    },
    {
      id: "p5",
      title: "Two Tsunagis",
      alt: "The real Tsunagi and orange Pon face each other like a mirror, both doing a V-sign; Pon uses the wrong hand. Kyu watches from behind.",
      lines: [
        {
          who: "tsunagi",
          en: "Who are you?",
          ja: "だれ？",
          x: 6,
          y: 8,
          w: 20,
          tail: "b",
          voice: { kind: "reuse", listened: false },
        },
        {
          who: "pon",
          en: "I'm Tsunagi!",
          ja: "ツナギだよ！",
          x: 72,
          y: 8,
          w: 22,
          tail: "b",
          voice: { kind: "new" },
        },
        {
          who: "tsunagi",
          en: "Me, too!",
          ja: "ツナギも！",
          x: 8,
          y: 40,
          w: 18,
          tail: "r",
          voice: { kind: "reuse", listened: false },
        },
      ],
    },
    {
      id: "p6",
      title: "The photo",
      alt: "The photo: Tsunagi does a neat V-sign, Pon’s leaf is falling off and his tanuki ears pop up, Kyu is biting the cucumber. High in the clouds above the peaks, a huge sleepy purple eye is half open.",
      lines: [
        {
          who: "caption",
          en: "Nice!",
          ja: "いいね！",
          x: 40,
          y: 82,
          w: 20,
          tail: "n",
          voice: { kind: "reuse", listened: false },
        },
        {
          who: "tsunagi",
          en: "Which one is Tsunagi?",
          ja: "ツナギは どっちでしょう？",
          x: 64,
          y: 70,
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
