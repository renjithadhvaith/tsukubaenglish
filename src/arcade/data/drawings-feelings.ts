/* ✏️ Feelings set, hand-drawn (Nov 2026): ONE child drawn 14 ways, in the textbook style of the original drawings
   (bold ink outline, flat colours printed slightly off-register, 120 × 100 frame). The same child as the 🧊 clay
   feelings set (green top, dark bob hair), so a class sees the same friend in both picture modes.
   Keyed by WORD (not by emoji), like data/vocabEmoji.ts: the picture replaces only the emoji listed for the word,
   so a teacher's own different picture is kept. Style rules: docs/PICTURE-STYLE-GUIDE.md. */
import { ink, COLORS } from './drawings';
import { JOB_DRAWINGS, JOB_EMOJI } from './drawings-jobs';
import { PLACE_DRAWINGS, PLACE_EMOJI } from './drawings-places';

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

/* ✏️ "How was it?" (感想・様子) set, Nov 2026: the same drawn child reacts to something (Reference B's idea: a
   person showing the feeling of each word). Keyed by word, like the feelings above. */
const star5 = (x: number, y: number, r2: number, cl = Y) => f(cl, star(x, y, r2, r2 * 0.45));
const heartP = (x: number, y: number, s2: number, cl = PINK) => f(cl, p(`M${x} ${y + s2 * 0.9} C${x - s2 * 1.5} ${y} ${x - s2 * 0.8} ${y - s2 * 1.2} ${x} ${y - s2 * 0.4} C${x + s2 * 0.8} ${y - s2 * 1.2} ${x + s2 * 1.5} ${y} ${x} ${y + s2 * 0.9} Z`));
const upV = arm('M38 76 Q24 62 22 42', 22, 41).concat(arm('M82 76 Q96 62 98 42', 98, 41));
const rightUp = (hx: number, hy: number) => arm('M38 75 Q29 84 30 94', 30, 94).concat(arm(`M82 76 Q${(82 + hx) / 2 + 6} ${(76 + hy) / 2 + 6} ${hx} ${hy}`, hx, hy));
export const IMPRESSION_DRAWINGS: Record<string, string> = {
  bad: kid({ brows: [o(p('M48 37 L56 35 M72 37 L64 35'))], mouth: [o(p('M54 54 Q60 49 66 54'))], cheeks: '#D8D8E6',
    arms: arm('M38 75 Q29 84 30 94', 30, 94).concat([col(INK, 10.5, p('M82 76 Q90 74 94 70')), col(SHIRT, 6, p('M82 76 Q90 74 94 70'))]),
    front: [f(SKIN, p('M88 62 L104 62 Q108 62 108 66 L108 72 Q108 76 104 76 L100 76 L100 92 Q100 96 96 96 Q92 96 92 92 L92 76 L88 76 Q84 76 84 72 L84 66 Q84 62 88 62 Z')), o(p('M90 67 L102 67 M90 71 L102 71'))],
    extra: [f('#C9CFD8', c(16, 16, 8), c(28, 12, 10), c(38, 17, 7))] }),
  nice: kid({ eyes: happyEyes, arms: rightUp(94, 54), front: [o(p('M94 52 L98 20')), f(PINK, c(98, 12, 4), c(104, 16, 4), c(102, 23, 4), c(94, 23, 4), c(92, 16, 4)), f(Y, c(98, 18, 3)), f(SKIN, c(94, 54, 5))],
    extra: [heartP(20, 26, 5), heartP(110, 40, 4)] }),
  amazing: kid({ eyes: wideEyes, brows: [o(p('M47 32 Q53 28 58 32 M62 32 Q67 28 73 32'))], mouth: [f(MOUTH, e(60, 55, 4.5, 5.5))],
    arms: arm('M38 76 Q32 62 40 52', 41, 52).concat(arm('M82 76 Q88 62 80 52', 79, 52)),
    extra: [col('#FF9F43', 3, p('M104 6 L104 14 M104 28 L104 36 M90 21 L98 21 M110 21 L118 21 M94 11 L99 16 M109 26 L114 31 M114 11 L109 16 M99 26 L94 31')), sparkle(18, 26, 0.8)] }),
  fantastic: kid({ eyes: [f(Y, star(53, 44, 4.5, 2)), f(Y, star(67, 44, 4.5, 2)), o(star(53, 44, 4.5, 2), star(67, 44, 4.5, 2))], mouth: openSmile(9, 12), arms: upV,
    extra: [f('#B8834F', p('M92 80 L118 80 L118 98 L92 98 Z')), f('#FFC83D', c(98, 78, 4), c(106, 76, 4.5), c(113, 78, 4)), f('#D9A35B', p('M92 80 L118 80 L116 72 Q105 64 94 72 Z')), sparkle(14, 74, 0.7)] }),
  wonderful: kid({ eyes: wideEyes, mouth: openSmile(8, 11), arms: arm('M38 76 Q24 70 16 60', 16, 59).concat(arm('M82 76 Q96 70 104 60', 104, 59)),
    extra: [sparkle(20, 24, 1.1), sparkle(100, 20, 1.1), sparkle(30, 44, 0.6), sparkle(94, 40, 0.6)] }),
  beautiful: kid({ eyes: [o(p('M49 45 Q53 48 57 45 M63 45 Q67 48 71 45'))], arms: arm('M38 76 Q26 70 28 58', 28, 57).concat(arm('M82 75 Q91 84 90 94', 90, 94)),
    front: [col('#36C27A', 3, p('M28 56 L30 36')), f('#36C27A', p('M29 48 Q20 46 20 40 Q27 41 29 48 Z')), f(RED, p('M22 30 Q30 14 38 30 Q38 38 30 40 Q22 38 22 30 Z')), o(p('M26 29 Q30 23 34 29 M28 33 Q30 30 32 33')), f(SKIN, c(28, 57, 5))],
    extra: [sparkle(16, 16, 0.8), sparkle(98, 22, 1), sparkle(46, 18, 0.5)] }),
  cool: kid({ eyes: [k(p('M46 40 L57 40 Q58 46 52 48 Q46 47 46 40 Z M63 40 L74 40 Q74 47 68 48 Q62 46 63 40 Z')), o(p('M57 41 L63 41'))], mouth: [o(p('M54 52 Q61 55 67 50'))],
    arms: rightUp(80, 40), extra: [sparkle(102, 18, 0.9)] }),
  cute: kid({ eyes: happyEyes, arms: arm('M38 76 Q42 86 50 86', 50, 86).concat(arm('M82 76 Q78 86 70 86', 70, 86)),
    front: [f('#C9CFD8', e(60, 86, 12, 9)), f('#C9CFD8', c(60, 74, 9), p('M52 70 L53 61 L58 67 Z M68 70 L67 61 L62 67 Z')), k(c(56.5, 74, 1.4), c(63.5, 74, 1.4)), o(p('M58 78 Q60 80 62 78')), f(SKIN, c(50, 86, 5), c(70, 86, 5))],
    extra: [heartP(98, 26, 6), heartP(108, 46, 4)] }),
  favorite: kid({ eyes: happyEyes, mouth: openSmile(6, 8), arms: arm('M38 76 Q42 84 48 84', 48, 84).concat(arm('M82 76 Q78 84 72 84', 72, 84)),
    front: [f(BLUE, p('M46 70 L74 70 L74 98 L46 98 Z')), w('#2F6DB5', p('M46 70 L51 70 L51 98 L46 98 Z')), heartP(62, 82, 5, WHITE), f(SKIN, c(48, 84, 5), c(72, 84, 5))],
    extra: [heartP(100, 24, 7, RED), sparkle(20, 30, 0.7)] }),
  interesting: kid({ brows: [o(p('M48 35 L56 33 M64 37 L72 37'))], mouth: [o(p('M55 52 Q61 54 66 51'))], arms: rightUp(88, 62),
    front: [o(p('M88 62 L96 52')), f('#E4F4FF', c(102, 44, 10)), o(c(102, 44, 10)), f(RED, e(104, 46, 4, 3)), k(c(102, 45, 0.9), c(106, 47, 0.9)), f(SKIN, c(88, 62, 5))],
    extra: [f(Y, p('M20 10 Q28 10 28 20 Q28 26 23 28 L23 32 L17 32 L17 28 Q12 26 12 20 Q12 10 20 10 Z'))] }),
  exciting: kid({ eyes: happyEyes, mouth: openSmile(9, 12), arms: arm('M38 76 Q24 62 22 42', 22, 41).concat(arm('M82 76 Q92 64 94 50', 94, 50)),
    front: [f('#FF9F43', p('M90 54 L100 30 L108 40 Z')), w(Y, p('M94 46 L100 34 L102 38 Z'))],
    extra: [w(RED, p('M104 16 L110 14 L111 19 L105 21 Z')), w(BLUE, p('M112 28 L118 26 L119 31 L113 33 Z')), w('#36C27A', p('M96 10 L101 6 L104 10 L99 14 Z')), w(PINK, c(116, 12, 2.5)), w(Y, c(10, 24, 2.5)), sparkle(30, 18, 0.6)] }),
  famous: kid({ eyes: happyEyes, arms: rightUp(94, 50), extra: [star5(60, 8, 7), f('#3A3550', p('M6 30 L20 30 L20 40 L6 40 Z M100 66 L114 66 L114 76 L100 76 Z')), w(WHITE, c(13, 35, 2.5), c(107, 71, 2.5)), col('#FFC83D', 2.4, p('M22 26 L28 20 M24 34 L30 34 M102 62 L98 56 M116 64 L120 58'))] }),
  popular: kid({ eyes: happyEyes, mouth: openSmile(7, 9), arms: down,
    extra: [f('#FF9F43', p('M2 99 Q2 80 18 78 Q34 80 34 99 Z')), f(SKIN, c(18, 66, 11)), f('#8B5A2B', p('M7 64 Q8 52 18 52 Q29 52 29 64 Q23 58 18 58 Q13 58 7 64 Z')), k(c(14, 67, 1.6), c(22, 67, 1.6)), o(p('M15 71 Q18 74 21 71')),
      f('#5B8DEF', p('M86 99 Q86 80 102 78 Q118 80 118 99 Z')), f(SKIN, c(102, 66, 11)), f('#3B2A20', p('M91 64 Q92 52 102 52 Q113 52 113 64 Q107 58 102 58 Q97 58 91 64 Z')), k(c(98, 67, 1.6), c(106, 67, 1.6)), o(p('M99 71 Q102 74 105 71')),
      heartP(30, 30, 5), heartP(92, 26, 5, RED)] }),
  colorful: kid({ eyes: happyEyes, mouth: openSmile(), arms: rightUp(92, 58),
    extra: [o(p('M92 58 L92 36 M92 58 L102 30 M92 58 L110 40 M92 58 L84 30')), f(RED, e(92, 28, 6, 7.5)), f(Y, e(102, 22, 6, 7.5)), f('#36C27A', e(111, 34, 6, 7.5)), f(BLUE, e(83, 23, 6, 7.5)), f('#A57BFF', e(101, 40, 5, 6.5))] }),
  international: kid({ eyes: happyEyes, mouth: openSmile(6, 8), arms: arm('M38 76 Q42 86 48 84', 48, 84).concat(arm('M82 76 Q78 86 72 84', 72, 84)),
    front: [f(BLUE, c(60, 82, 15)), w('#36C27A', p('M50 74 Q56 70 60 76 Q56 82 50 80 Z M62 84 Q70 80 72 88 Q66 94 62 90 Z')), o(c(60, 82, 15)), f(SKIN, c(48, 84, 5), c(72, 84, 5))],
    extra: [o(p('M10 8 Q60 0 110 8')), f(WHITE, p('M18 7 L28 6 L23 18 Z')), w(RED, c(23, 10, 2)), f(BLUE, p('M44 4 L54 3 L49 15 Z')), f('#36C27A', p('M66 3 L76 4 L71 15 Z')), f(RED, p('M92 6 L102 7 L97 18 Z'))] }),
  fun: kid({ eyes: happyEyes, mouth: openSmile(9, 12), arms: upV,
    extra: [o(p('M4 99 L4 34 M14 99 L14 34 M4 46 L14 46 M4 60 L14 60 M4 74 L14 74 M4 88 L14 88')), col(INK, 10, p('M14 34 Q22 36 24 56 Q26 80 32 98')), col('#FF6B6B', 6, p('M14 34 Q22 36 24 56 Q26 80 32 98')), f(Y, c(106, 82, 7)), sparkle(104, 62, 0.6)] }),
};
/** word → the emoji its "How was it?" drawing replaces (the units.ts emoji) */
export const IMPRESSION_EMOJI: Record<string, string[]> = {
  bad: ['👎'], nice: ['😊'], amazing: ['😲'], fantastic: ['🤩'], wonderful: ['✨'], beautiful: ['🌹'], cool: ['😎'], cute: ['🥰'],
  favorite: ['💖'], interesting: ['🧐'], exciting: ['🎉'], famous: ['🏆'], popular: ['👥'], colorful: ['🌈'], international: ['🌐'], fun: ['😄'],
};

/* ✏️ Body words that showed something else (a giraffe for neck, a grey silhouette for head, a haircut for hair):
   the drawn child with the part ringed in yellow, like the 3D magnifier close-ups. */
const glow = (...shapes: string[]) => col('#FFC83D', 3.4, ...shapes);
export const BODY_DRAWINGS: Record<string, string> = {
  hair: kid({ eyes: happyEyes, arms: down, extra: [glow(e(60, 27, 24, 12))] }),
  head: kid({ eyes: happyEyes, arms: down, extra: [glow(e(60, 40, 25, 26))] }),
  face: kid({ eyes: happyEyes, mouth: openSmile(), arms: down, extra: [glow(e(60, 46, 17, 15))] }),
  neck: kid({ arms: down, extra: [w(SKIN, p('M54 58 L66 58 L66 68 L54 68 Z')), glow(e(60, 64, 11, 7))] }),
  shoulder: kid({ arms: down, extra: [glow(e(38, 76, 11, 8), e(82, 76, 11, 8))] }),
};
export const BODY_EMOJI: Record<string, string[]> = { hair: ['💇'], head: ['👤'], face: ['😀'], neck: ['🦒'], shoulder: ['🤷'] };

/** every word-level drawing: word → { drawing, the emoji it replaces } */
export const WORD_DRAWINGS: Record<string, { svg: string; emoji: string[] }> = {};
for (const [w2, svg] of Object.entries({ ...FEELING_DRAWINGS, ...IMPRESSION_DRAWINGS, ...JOB_DRAWINGS, ...PLACE_DRAWINGS, ...BODY_DRAWINGS })) {
  const em = FEELING_EMOJI[w2] || IMPRESSION_EMOJI[w2] || JOB_EMOJI[w2] || PLACE_EMOJI[w2] || BODY_EMOJI[w2]; if (em) WORD_DRAWINGS[w2] = { svg, emoji: em };
}
