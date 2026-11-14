/* ✏️ Places set, hand-drawn (Nov 2026): every place is the PLACE, like the drawn school, hospital, station and bank.
   Before, 10 places showed only a thing (books for library, a cart for supermarket, a fork and knife for restaurant …).
   Shop fronts: ink building + roof or striped awning + window + door + a sign that shows the old drawing small, so a
   child still sees the same clue. Keyed by word; the emoji drawings stay for other words that use them. */
import { ink, COLORS, drawingFor } from './drawings';

const { art, f, w, o, r, p, c, x, col } = ink;
const { WHITE, RED, BLUE, GREEN, Y } = COLORS;
/** an existing drawing, small, placed inside a sign */
const mini = (emoji: string, sx: number, sy: number, sw: number, sh: number) => {
  const d = drawingFor(emoji) || ''; return d ? d.replace('<svg ', `<svg x="${sx}" y="${sy}" width="${sw}" height="${sh}" `) : '';
};
function shop(wall: string, roof: string, sign: string, opts: { awning?: boolean; window?: string } = {}): string {
  const stripes = opts.awning ? [w(WHITE, p('M20 34 L28 34 L26 46 L16 46 Z M44 34 L52 34 L52 46 L42 46 Z M68 34 L76 34 L78 46 L68 46 Z M92 34 L100 34 L104 46 L94 46 Z'))] : [];
  return art(
    f(wall, r(14, 40, 92, 56, 3)),
    opts.awning ? f(roof, p('M10 34 L110 34 L106 46 L14 46 Z')) : f(roof, p('M8 42 L60 26 L112 42 Z')),
    ...stripes,
    f(opts.window || '#BFE6FF', r(22, 56, 40, 26, 2)), o(p('M42 56 L42 82')),
    f('#B8834F', r(70, 56, 26, 40, 2)), f(Y, c(90, 77, 2)),
    f(WHITE, r(36, 2, 48, 24, 6)), x(mini(sign, 40, 4, 40, 20)),
  );
}

export const PLACE_DRAWINGS: Record<string, string> = {
  library: shop('#E6ECF8', '#2B3A6B', '📚'),
  supermarket: shop('#F6F3EE', GREEN, '🛒', { awning: true }),
  gym: art(f('#F2E1C8', p('M10 96 L10 52 Q60 10 110 52 L110 96 Z')), f('#5C6F9E', p('M6 54 Q60 6 114 54 L114 60 Q60 14 6 60 Z')),
    f('#BFE6FF', r(20, 66, 18, 14, 2), r(82, 66, 18, 14, 2)), f('#B8834F', r(48, 64, 24, 32, 2)), f('#FF9F43', c(60, 40, 10)), o(p('M50 40 L70 40 M60 30 L60 50 M53 32 Q58 40 53 48 M67 32 Q62 40 67 48'))),
  pool: art(f('#E9EEF6', r(6, 36, 108, 58, 8)), f('#6CC0F5', r(14, 44, 92, 42, 5)), col(WHITE, 2.5, p('M16 58 L104 58 M16 72 L104 72')),
    w(RED, c(24, 58, 1.8), c(36, 58, 1.8), c(48, 58, 1.8), c(60, 58, 1.8), c(72, 58, 1.8), c(84, 58, 1.8), c(96, 58, 1.8)), o(p('M96 18 L96 46 M106 18 L106 46 M96 26 L106 26 M96 36 L106 36'))),
  'flower shop': shop('#FFF4F8', '#FF9BB8', '💐', { awning: true }),
  bakery: shop('#FBE7CF', '#C27A3A', '🥖', { awning: true }),
  restaurant: shop('#F6EEE6', '#3E9C6A', '🍴', { awning: true, window: '#FFE9B8' }),
  'fire station': art(f('#F6E3DA', r(10, 34, 100, 62, 3)), f(RED, r(6, 26, 108, 12, 4)), f('#E7E1DA', r(18, 50, 38, 46, 2)), o(p('M20 60 L54 60 M20 70 L54 70 M20 80 L54 80')),
    f('#3A2E40', r(64, 50, 38, 46, 2)), f(RED, r(68, 64, 30, 28, 4)), f('#BFE6FF', r(72, 68, 22, 10, 2)), f(WHITE, r(40, 2, 40, 22, 6)), x(mini('🚒', 44, 4, 32, 18))),
  'police box': art(f('#5C6F9E', p('M22 40 L60 22 L98 40 Z')), f('#F2E6D2', r(28, 40, 64, 56, 3)), f(RED, c(60, 16, 6)), f('#2B3A6B', r(40, 48, 40, 12, 3)),
    f(Y, p('M60 50 L62 54 L66 54 L63 57 L64 61 L60 59 L56 61 L57 57 L54 54 L58 54 Z')), f('#B8834F', r(48, 64, 24, 32, 2)), f('#BFE6FF', r(52, 68, 16, 10, 2))),
  park: art(f('#B9E8A0', p('M4 96 Q60 80 116 96 Z')), f('#8B5A2B', r(28, 54, 8, 36, 2)), f(GREEN, c(32, 40, 18), c(20, 52, 10), c(44, 52, 10)),
    f('#B8834F', r(62, 76, 34, 5, 2)), o(p('M66 81 L66 90 M92 81 L92 90')), f(BLUE, p('M96 40 L110 40 L114 92 L106 92 Z')), o(p('M96 40 L96 92 M100 52 L110 52 M100 64 L111 64 M100 76 L112 76')), f(Y, c(104, 14, 7))),
};
export const PLACE_EMOJI: Record<string, string[]> = {
  library: ['📚'], supermarket: ['🛒'], gym: ['🏋️'], pool: ['🏊'], 'flower shop': ['💐'], bakery: ['🥖'], restaurant: ['🍴'],
  'fire station': ['🚒'], 'police box': ['🚓'], park: ['🌳'],
};
void RED;
