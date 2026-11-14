/* ✏️ Feelings set, hand-drawn (Nov 2026): ONE child drawn 14 ways, in the textbook style of the original drawings
   (bold ink outline, flat colours printed slightly off-register, 120 × 100 frame). The same child as the 🧊 clay
   feelings set (green top, dark bob hair), so a class sees the same friend in both picture modes.
   Keyed by WORD (not by emoji), like data/vocabEmoji.ts: the picture replaces only the emoji listed for the word,
   so a teacher's own different picture is kept. Style rules: docs/PICTURE-STYLE-GUIDE.md. */
import { ink, COLORS } from './drawings';

const { art, f, w, o, k, col, c, e, p, star } = ink;
const { INK, Y, SKIN, WHITE, RED, BLUE, PINK } = COLORS;
type Part = ReturnType<typeof f>;

const SHIRT = '#36C27A', HAIR = '#2E2A3A', MOUTH = '#B22C35', TONGUE = '#FF8A8A', WATER = '#9ED8FF';
/** an arm: ink tube + shirt colour (shoulder → elbow → hand) and the hand */
const arm = (d: string, hx: number, hy: number): Part[] => [col(INK, 10.5, p(d)), col(SHIRT, 6, p(d)), f(SKIN, c(hx, hy, 5))];
const drop = (x: number, y: number, s = 1, cl = BLUE) => f(cl, p(`M${x} ${y} Q${x + 5 * s} ${y + 8 * s} ${x} ${y + 11 * s} Q${x - 5 * s} ${y + 8 * s} ${x} ${y} Z`));

type Kid = { arms?: Part[]; front?: Part[]; eyes?: Part[]; mouth?: Part[]; brows?: Part[]; extra?: Part[]; cheeks?: string; dy?: number };
/** the feelings child: torso, bob hair, face; parts given by each feeling */
function kid(o2: Kid): string {
  const dy = o2.dy || 0; const t = (parts: Part[] | undefined) => (parts || []).map(pt => (dy ? { ...pt, s: `<g transform="translate(0 ${dy})">${pt.s}</g>` } : pt));
  return art(
    ...t([f(HAIR, p('M39 46 Q35 18 60 17 Q85 18 81 46 L80 60 Q73 62 70 57 L50 57 Q47 62 40 60 Z'))]),
    f(SHIRT, p('M28 99 Q28 71 60 67 Q92 71 92 99 Z')),
    ...(o2.arms || []),
    ...t([f(SKIN, c(60, 42, 19)), f(HAIR, p('M41 41 Q41 22 60 22 Q79 22 79 41 Q73 30 63 32 Q53 27 41 41 Z'))]),
    ...t([w(o2.cheeks || PINK, e(48, 50, 4.2, 2.6), e(72, 50, 4.2, 2.6))]),
    ...t(o2.eyes || [k(c(53, 44, 2.5), c(67, 44, 2.5))]),
    ...t(o2.brows || []),
    ...t(o2.mouth || [o(p('M54 51 Q60 56 66 51'))]),
    ...(o2.front || []),
    ...(o2.extra || []),
  );
}
const happyEyes = [o(p('M49 45 Q53 40 57 45 M63 45 Q67 40 71 45'))];
const openSmile = (wd = 8, dp = 10) => [f(MOUTH, p(`M${60 - wd} 49 Q60 ${49 + dp * 1.3} ${60 + wd} 49 Z`))];
const down = arm('M38 75 Q29 84 30 94', 30, 94).concat(arm('M82 75 Q91 84 90 94', 90, 94));
const wideEyes = [f(WHITE, c(53, 43, 5), c(67, 43, 5)), k(c(53, 44, 2.3), c(67, 44, 2.3))];
const sparkle = (x: number, y: number, s = 1) => f(Y, p(`M${x} ${y - 7 * s} Q${x + 1.4 * s} ${y - 1.4 * s} ${x + 7 * s} ${y} Q${x + 1.4 * s} ${y + 1.4 * s} ${x} ${y + 7 * s} Q${x - 1.4 * s} ${y + 1.4 * s} ${x - 7 * s} ${y} Q${x - 1.4 * s} ${y - 1.4 * s} ${x} ${y - 7 * s} Z`));

export const FEELING_DRAWINGS: Record<string, string> = {
  happy: kid({ eyes: happyEyes, mouth: openSmile(), arms: down, extra: [sparkle(18, 30), sparkle(102, 24, 0.8)] }),
  sad: kid({ dy: 2, brows: [o(p('M48 37 L56 35 M72 37 L64 35'))], mouth: [o(p('M54 54 Q60 49 66 54'))], arms: arm('M39 77 L37 94', 37, 95).concat(arm('M81 77 L83 94', 83, 95)),
    extra: [drop(49, 49, 1, WATER), drop(99, 22, 0.8, WATER)], cheeks: '#C9D8F0' }),
  angry: kid({ brows: [o(p('M46 35 L56 40 M74 35 L64 40'))], mouth: [o(p('M53 54 Q60 49 67 54'))], cheeks: '#FF8A6B',
    arms: arm('M38 76 Q26 82 30 90', 30, 90).concat(arm('M82 76 Q94 82 90 90', 90, 90)),
    extra: [col(RED, 3, p('M92 16 Q96 20 100 16 M96 12 Q100 16 96 20 M100 24 Q104 20 108 24 M104 28 Q100 24 104 20')), o(p('M20 22 Q16 14 22 10 M28 18 Q26 10 32 8'))] }),
  sleepy: kid({ eyes: [o(p('M49 45 Q53 48 57 45 M63 45 Q67 48 71 45'))], mouth: [f(MOUTH, e(60, 53, 4, 5))],
    arms: arm('M38 75 Q29 84 30 94', 30, 94).concat(arm('M82 76 Q84 64 68 56', 67, 56)),
    extra: [o(p('M88 12 L98 12 L88 22 L98 22 M102 28 L109 28 L102 35 L109 35'))] }),
  hungry: kid({ brows: [o(p('M48 37 L56 35 M72 37 L64 35'))], mouth: [o(p('M53 52 Q55.5 50 58 52 Q60.5 54 63 52 Q65.5 50 68 52'))],
    arms: arm('M38 75 Q36 90 52 88', 52, 88).concat(arm('M82 75 Q84 90 68 88', 68, 88)),
    extra: [o(p('M24 84 Q20 81 24 78 Q28 75 24 72 M96 84 Q100 81 96 78 Q92 75 96 72')), f('#DCEBFF', c(86, 24, 2.6), c(92, 16, 4)), f(WHITE, p('M106 0 Q109 0 111 3 L118 15 Q119 19 115 19 L97 19 Q93 19 94 15 L101 3 Q103 0 106 0 Z')), k(p('M100 13 L112 13 L112 19 L100 19 Z'))] }),
  thirsty: kid({ eyes: [o(p('M49 44 Q53 47 57 44 M63 44 Q67 47 71 44'))], brows: [o(p('M48 37 L56 35 M72 37 L64 35'))],
    mouth: [f(MOUTH, p('M54 51 Q60 57 66 51 Z')), f(TONGUE, p('M57 53 Q60 62 63 53 Z'))],
    arms: arm('M38 75 Q29 84 30 94', 30, 94).concat(arm('M82 76 Q92 70 98 62', 98, 62)),
    extra: [f(WATER, p('M100 46 L114 46 L112 72 L102 72 Z')), w(BLUE, p('M101.5 58 L112.5 58 L112 72 L102 72 Z')), o(p('M100 46 L114 46 L112 72 L102 72 Z')), drop(36, 28, 0.8, WATER)] }),
  tired: kid({ dy: 3, eyes: [o(p('M49 45 L57 45 M63 45 L71 45')), k(p('M50 45 Q53 48 56 45 Z M64 45 Q67 48 70 45 Z'))], mouth: [o(p('M55 54 Q60 51 65 54'))], cheeks: '#D8CDEB',
    arms: arm('M39 78 L38 96', 38, 96).concat(arm('M81 78 L82 96', 82, 96)), extra: [drop(84, 24, 0.9, WATER), drop(92, 34, 0.6, WATER), o(p('M24 20 Q30 26 24 32'))] }),
  sick: kid({ eyes: [o(p('M49 44 Q53 41 57 44 M63 44 Q67 41 71 44'))], brows: [o(p('M48 37 L56 35 M72 37 L64 35'))], mouth: [o(p('M55 53 Q60 51 65 53'))], cheeks: '#FF7A7A',
    arms: down, front: [f('#9ED8FF', p('M44 24 Q60 16 76 24 L74 32 Q60 26 46 32 Z')), f(WHITE, p('M64 52 L84 60 L82 64 L62 56 Z')), f(RED, c(85, 62, 3.2))], extra: [o(p('M98 30 Q104 36 98 42'))] }),
  fine: kid({ eyes: happyEyes, arms: arm('M38 75 Q29 84 30 94', 30, 94).concat([col(INK, 10.5, p('M82 76 Q94 70 96 56')), col(SHIRT, 6, p('M82 76 Q94 70 96 56'))]),
    front: [f(SKIN, p('M90 58 L90 48 Q90 44 94 44 L97 44 L97 36 Q97 31 101 32 Q104 33 103 38 L102 46 L104 46 Q108 46 108 50 L107 60 Q107 64 102 64 L94 64 Q90 64 90 58 Z'))],
    extra: [sparkle(110, 18), sparkle(18, 40, 0.7)] }),
  great: kid({ eyes: happyEyes, mouth: openSmile(9, 13), arms: arm('M38 76 Q24 62 22 42', 22, 41).concat(arm('M82 76 Q96 62 98 42', 98, 41)),
    extra: [f(Y, star(14, 18, 8, 3.5)), f(Y, star(106, 14, 7, 3)), sparkle(30, 6, 0.6), sparkle(88, 4, 0.6)] }),
  hot: kid({ brows: [o(p('M48 37 L56 35 M72 37 L64 35'))], mouth: [f(MOUTH, p('M53 51 Q60 58 67 51 Z')), f(TONGUE, p('M57 53 Q60 60 63 53 Z'))], cheeks: '#FF6B5B',
    arms: arm('M38 75 Q29 84 30 94', 30, 94).concat(arm('M82 76 Q92 66 86 52', 86, 51)),
    extra: [f('#FFC83D', c(108, 12, 9)), o(p('M108 -2 L108 0 M96 4 L98 6 M94 14 L96 14')), drop(40, 26, 0.9, WATER), drop(78, 26, 0.7, WATER), drop(24, 46, 0.7, WATER)] }),
  cold: kid({ brows: [o(p('M48 36 L56 38 M72 36 L64 38'))], mouth: [f(WHITE, p('M52 50 L68 50 L68 55 L52 55 Z')), o(p('M52 50 L68 50 L68 55 L52 55 Z M56 50 L56 55 M60 50 L60 55 M64 50 L64 55'))], cheeks: '#9EC8FF',
    arms: arm('M38 76 Q46 86 64 80', 64, 80).concat(arm('M82 76 Q74 86 56 82', 56, 82)),
    front: [f(BLUE, p('M42 62 Q60 70 78 62 L80 68 Q60 76 40 68 Z')), f(BLUE, p('M66 68 L72 88 L64 88 L60 70 Z'))],
    extra: [o(p('M20 60 Q16 64 20 68 Q24 72 20 76 M100 60 Q104 64 100 68 Q96 72 100 76')), o(p('M108 12 L108 30 M100 16 L116 26 M116 16 L100 26'))] }),
  scared: kid({ eyes: wideEyes, brows: [o(p('M47 34 Q52 31 57 34 M63 34 Q68 31 73 34'))], mouth: [f(MOUTH, e(60, 55, 5, 6.5))], cheeks: '#CFE8FF',
    arms: arm('M38 76 Q32 62 40 52', 41, 52).concat(arm('M82 76 Q88 62 80 52', 79, 52)),
    extra: [o(p('M22 30 Q18 36 22 42 M98 30 Q102 36 98 42 M16 26 Q10 36 16 46 M104 26 Q110 36 104 46')), drop(86, 30, 0.7, WATER)] }),
  surprised: kid({ eyes: wideEyes, brows: [o(p('M47 32 Q53 28 58 32 M62 32 Q67 28 73 32'))], mouth: [f(MOUTH, e(60, 55, 4.5, 5.5))],
    arms: arm('M38 76 Q28 72 26 62', 26, 61).concat(arm('M82 76 Q92 72 94 62', 94, 61)),
    extra: [f(Y, p('M102 4 L110 4 L107 24 L105 24 Z')), f(Y, c(106, 31, 3.5)), o(p('M30 14 L36 22 M22 22 L30 26 M90 14 L84 22'))] }),
  /* the other feelings words (Grade 5 / JHS): the same child */
  good: kid({ eyes: happyEyes, mouth: openSmile(), arms: [col(INK, 10.5, p('M38 76 Q26 72 24 60')), col(SHIRT, 6, p('M38 76 Q26 72 24 60')), col(INK, 10.5, p('M82 76 Q94 72 96 60')), col(SHIRT, 6, p('M82 76 Q94 72 96 60'))],
    front: [f(SKIN, p('M16 62 L16 52 Q16 48 20 48 L23 48 L23 40 Q23 35 27 36 Q30 37 29 42 L28 50 L30 50 Q34 50 34 54 L33 64 Q33 68 28 68 L20 68 Q16 68 16 62 Z')),
      f(SKIN, p('M88 62 L88 52 Q88 48 92 48 L95 48 L95 40 Q95 35 99 36 Q102 37 101 42 L100 50 L102 50 Q106 50 106 54 L105 64 Q105 68 100 68 L92 68 Q88 68 88 62 Z'))], extra: [f(Y, star(110, 16, 7, 3))] }),
  nervous: kid({ brows: [o(p('M48 37 L56 35 M72 37 L64 35'))], mouth: [o(p('M53 52 Q55.5 50 58 52 Q60.5 54 63 52 Q65.5 50 68 52'))], cheeks: '#CFE8FF',
    arms: arm('M38 76 Q42 84 48 84', 48, 84).concat(arm('M82 76 Q78 84 72 84', 72, 84)),
    front: [f(WHITE, p('M44 72 L76 70 L77 94 L45 96 Z')), o(p('M50 78 L70 77 M50 84 L70 83 M50 90 L64 89')), f(SKIN, c(48, 84, 5), c(72, 84, 5))],
    extra: [drop(86, 26, 0.9, WATER), drop(94, 38, 0.6, WATER), o(p('M22 80 Q18 84 22 88 M98 80 Q102 84 98 88'))] }),
  busy: kid({ eyes: wideEyes, brows: [o(p('M48 37 L56 35 M72 37 L64 35'))], mouth: [f(MOUTH, e(60, 54, 3.5, 4))],
    arms: arm('M38 76 Q24 62 22 42', 22, 41).concat(arm('M82 76 Q96 62 98 42', 98, 41)),
    extra: [f(RED, p('M10 18 L28 12 L32 24 L14 30 Z')), f('#3A3550', p('M54 2 L66 2 L66 16 L54 16 Z')), w('#9ED8FF', p('M56 4 L64 4 L64 13 L56 13 Z')), f(WHITE, c(104, 14, 9)), o(p('M104 9 L104 14 L108 16'))] }),
};

/** word → the emoji its feelings drawing replaces (the units.ts emoji; 👍 and 🙂 for fine, like data/vocabEmoji.ts) */
export const FEELING_EMOJI: Record<string, string[]> = {
  happy: ['😊'], sad: ['😢'], angry: ['😠'], sleepy: ['😴'], hungry: ['🍽️'], thirsty: ['🥤'], tired: ['😩'], sick: ['🤒'],
  fine: ['👍', '🙂'], great: ['😁'], hot: ['🥵'], cold: ['🥶'], scared: ['😱'], surprised: ['😲'],
  good: ['👍'], nervous: ['😰'], busy: ['💼'],
};
/** the 14 feelings of Let’s Try 1 Unit 2 (the first set); FEELING_EMOJI also has good, nervous and busy */
export const FEELINGS = Object.keys(FEELING_EMOJI).slice(0, 14);
