/* ✏️ Jobs set, hand-drawn (Nov 2026): every job is a PERSON doing it, drawn like the existing job drawings
   (doctor, nurse, cook, police officer …: the ink `person()` bust from data/drawings.ts) with one clear prop.
   Before, 13 jobs showed only an object (a palette for artist, a microphone for singer, a paw for vet …).
   Keyed by word like the feelings set, so the emoji drawings (🎨, 🎤 …) stay for other words that use them. */
import { ink, COLORS } from './drawings';

const { art, f, w, o, k, col, c, e, r, p, g, star, person, tube, txt, x } = ink;
const { INK, Y, WHITE, RED, BLUE, GREEN, PINK } = COLORS;
const note = (nx: number, ny: number) => [f(INK, e(nx, ny, 4.5, 3.5)), o(p(`M${nx + 4} ${ny} L${nx + 4} ${ny - 16} Q${nx + 9} ${ny - 13} ${nx + 11} ${ny - 8}`))];

export const JOB_DRAWINGS: Record<string, string> = {
  artist: art(...person({ shirt: '#FF9F43', style: 'short', extra: [f(RED, p('M40 32 Q44 18 62 18 Q80 20 78 30 Q66 26 52 30 Q44 32 40 32 Z'), c(70, 16, 3)),
    f('#F2D29B', p('M6 78 Q6 62 24 62 Q40 62 40 76 Q40 86 30 84 Q24 82 22 88 Q18 94 12 90 Q6 86 6 78 Z')), w(RED, c(16, 70, 3)), w(BLUE, c(26, 68, 3)), w(GREEN, c(32, 76, 3)),
    ...tube('#B8834F', 'M90 92 L108 52', 3), f(BLUE, p('M106 50 L112 44 L114 56 Z'))] })),
  writer: art(...person({ shirt: '#5B8DEF', style: 'long', glasses: true, extra: [f(WHITE, p('M30 80 L90 80 L94 98 L26 98 Z')), o(p('M38 86 L80 86 M38 92 L74 92')),
    ...tube('#E8454B', 'M78 92 L100 62', 3), f(INK, p('M76 94 L80 88 L82 92 Z'))] })),
  singer: art(...person({ shirt: '#FF7EB6', style: 'long', mouth: 'M54 53 Q60 60 66 53 Z', extra: [f(INK, c(74, 60, 5)), ...tube('#5B6170', 'M76 64 L88 96', 3),
    ...note(16, 40), ...note(100, 28)] })),
  comedian: art(...person({ shirt: '#FFC83D', style: 'curly', mouth: 'M51 52 Q60 62 69 52 Z', extra: [f(RED, g('50,70 60,75 50,80'), g('70,70 60,75 70,80')), f(RED, c(60, 75, 2.5)),
    f(WHITE, p('M82 10 L114 10 Q118 10 118 14 L118 28 Q118 32 114 32 L96 32 L90 38 L90 32 L86 32 Q82 32 82 28 Z')), x(txt(100, 26, 12, INK, 'HA!'))] })),
  vet: art(...person({ shirt: WHITE, style: 'bun', hair: '#3B2A20', extra: [col('#5B6170', 2.5, p('M50 66 Q46 80 56 82 M70 66 Q74 80 64 82')),
    f('#C98A5B', e(44, 84, 6, 9), e(76, 84, 6, 9)), f('#E6B884', c(60, 84, 12)), f('#F6DDBA', e(60, 89, 6, 4)), k(c(56, 81, 1.8), c(64, 81, 1.8), e(60, 86, 2.2, 1.6)),
    f(RED, c(102, 22, 8)), col(WHITE, 3, p('M102 17 L102 27 M97 22 L107 22'))] })),
  zookeeper: art(...person({ shirt: '#C9B07A', style: 'none', extra: [f('#C9B07A', p('M38 34 Q38 18 60 18 Q82 18 82 34 Z')), f('#8E7650', r(30, 32, 60, 6, 3)),
    f('#8B5A2B', c(94, 58, 9), e(84, 56, 3, 4), e(104, 56, 3, 4)), f('#F2D29B', e(94, 61, 5.5, 4)), k(c(91, 57, 1.4), c(97, 57, 1.4)), o(p('M88 66 Q86 80 80 84'))] })),
  baker: art(...person({ shirt: WHITE, style: 'none', extra: [f(WHITE, p('M46 32 L74 32 L74 26 Q82 24 80 16 Q76 8 68 12 Q62 6 56 10 Q50 6 44 12 Q36 14 40 22 Q42 26 46 26 Z')),
    f('#D9A35B', r(24, 84, 72, 6, 3)), f('#E3A24A', e(38, 79, 11, 6), e(60, 78, 11, 6), e(82, 79, 11, 6)), o(p('M34 77 L38 81 M56 76 L60 80 M78 77 L82 81'))] })),
  programmer: art(...person({ shirt: '#4A5568', style: 'short', glasses: true, extra: [f('#C9CFD8', p('M28 82 L92 82 L98 96 L22 96 Z')), f('#3A4A6B', r(34, 62, 52, 22, 3)),
    x(txt(60, 78, 13, '#7CE0A0', '&lt;/&gt;'))] })),
  researcher: art(...person({ shirt: WHITE, style: 'short', glasses: true, extra: [f('#8A94A6', r(88, 86, 22, 6, 2)), f('#8A94A6', p('M96 86 L96 62 L104 62 L104 86 Z')), f('#5B6170', p('M92 46 L104 66 L98 70 L86 50 Z')),
    f(WHITE, r(20, 66, 22, 28, 3)), o(p('M24 74 L38 74 M24 80 L38 80 M24 86 L34 86'))] })),
  scientist: art(...person({ shirt: WHITE, style: 'curly', hair: '#3B2A20', extra: [f('#9ED8FF', p('M46 42 L58 42 L58 50 L46 50 Z M62 42 L74 42 L74 50 L62 50 Z')), o(p('M58 46 L62 46')),
    f(WHITE, p('M88 56 L96 56 L96 68 L106 88 Q108 94 102 94 L82 94 Q76 94 78 88 L88 68 Z')), w('#36C27A', p('M84 80 L100 80 L105 90 Q106 92 103 92 L81 92 Q78 92 79 90 Z')), o(p('M88 56 L96 56 L96 68 L106 88 Q108 94 102 94 L82 94 Q76 94 78 88 L88 68 Z')),
    f('#CFF2D0', c(96, 44, 3), c(102, 34, 4))] })),
  'flight attendant': art(...person({ shirt: '#2B3A6B', style: 'long', extra: [f('#2B3A6B', r(48, 22, 24, 7, 3)), f(Y, r(48, 26, 24, 2, 1)), f(RED, g('52,70 60,80 68,70')),
    f(WHITE, p('M86 18 L116 12 L117 16 L88 22 Z')), f('#C9CFD8', p('M100 15 L94 4 L99 4 L108 14 Z M98 19 L92 28 L97 28 L106 18 Z'))] })),
  'baseball player': art(...person({ shirt: WHITE, style: 'none', extra: [f(BLUE, p('M40 34 Q40 18 60 18 Q80 18 80 34 Z')), f(BLUE, p('M74 32 L92 34 L80 38 Z')),
    ...tube('#D9A35B', 'M84 92 L108 30', 4.5), x(txt(60, 92, 14, BLUE, '7'))] })),
  mountaineer: art(f('#8A94A6', g('94,96 108,40 120,96')), f(WHITE, g('103,58 108,40 113,58 110,55 108,60 106,55')),
    ...person({ shirt: GREEN, style: 'none', extra: [f(RED, p('M40 36 Q40 20 60 20 Q80 20 80 36 Z')), f('#FF9F43', r(18, 70, 14, 26, 4)), col('#C98A5B', 3, p('M70 76 Q82 84 70 92 Q58 98 74 98'))] })),
};
/** word → the emoji its drawing replaces (the units.ts emoji) */
export const JOB_EMOJI: Record<string, string[]> = {
  artist: ['🎨'], writer: ['✍️'], singer: ['🎤'], comedian: ['🤡'], vet: ['🐾'], zookeeper: ['🐒'], baker: ['🥐'], programmer: ['💻'],
  researcher: ['🔬'], scientist: ['🧪'], 'flight attendant': ['🛫'], 'baseball player': ['⚾'], mountaineer: ['🧗'],
};
void PINK; void star;
