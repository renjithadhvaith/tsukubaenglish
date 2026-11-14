/* 🧸 Clay tiles made in the app (Nov 2026): number cards, calendar cards and the "picture coming soon" stand-in for
   🧊 3D mode. Same clay rig as scripts/vocab-art.py (see docs/PICTURE-STYLE-GUIDE.md): light from the upper left
   (radial gradient), soft gloss, no ink outlines, soft contact shadow, transparent 160 × 160 box. Pure strings, cached. */

const mix = (c: string, d: string, t: number) => {
  const a = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const b = [1, 3, 5].map(i => parseInt(d.slice(i, i + 2), 16));
  return '#' + a.map((v, i) => Math.round(v + ((b[i] as number) - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
};
const grad = (id: string, col: string) => `<radialGradient id="${id}" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="${mix(col, '#FFFFFF', 0.42)}"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${mix(col, '#1A1430', 0.26)}"/></radialGradient>`;
const SHADOW = '<filter id="sb" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>';
const shadow = (cx = 80, cy = 146, rx = 50, ry = 7) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#1A2350" opacity=".16" filter="url(#sb)"/>`;
const gloss = (cx: number, cy: number, rx: number, ry: number) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF" opacity=".42" transform="rotate(-25 ${cx} ${cy})"/>`;
const FONT = 'Arial Rounded MT Bold, Nunito, Fredoka, Arial, sans-serif';
const svg = (title: string, defs: string, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"><title>${title}</title><defs>${SHADOW}${defs}</defs>${body}</svg>`;

const NUMC = ['#4E8EF0', '#F59BC0', '#55C08A', '#F79A3E', '#9A7BE6'];
const cache: Record<string, string> = {};

/** a clay number card (one, 12, hundred …) */
export function clayNumber(n: number): string {
  const k = 'n' + n; if (cache[k]) return cache[k] as string;
  const col = NUMC[n % NUMC.length] as string; const s = String(n); const size = s.length >= 4 ? 40 : s.length === 3 ? 50 : 66;
  return (cache[k] = svg(s, grad('t', col),
    shadow() + `<rect x="22" y="30" width="116" height="108" rx="26" fill="url(#t)"/>` + gloss(52, 48, 18, 6)
    + `<text x="80" y="${104 - (66 - size) / 3}" font-family="${FONT}" font-size="${size}" font-weight="900" fill="${mix(col, '#1A1430', 0.32)}" text-anchor="middle" opacity=".35">${s}</text>`
    + `<text x="78" y="${101 - (66 - size) / 3}" font-family="${FONT}" font-size="${size}" font-weight="900" fill="#FFFFFF" text-anchor="middle">${s}</text>`));
}

/** a clay calendar card: a coloured top band (DAY / DATE / JAN …) and a big label (MON / 1st / 1) */
export function clayCalendar(top: string, label: string, color: string): string {
  const k = 'c' + top + label + color; if (cache[k]) return cache[k] as string;
  const size = label.length >= 4 ? 30 : label.length === 3 ? 36 : 46;
  return (cache[k] = svg(top + ' ' + label, grad('w', '#F6F3EE') + grad('b', color) + grad('r', '#8E9AB5'),
    shadow() + `<rect x="26" y="34" width="108" height="104" rx="18" fill="url(#w)"/>`
    + `<path d="M26,58 V52 a18,18 0 0 1 18,-18 h72 a18,18 0 0 1 18,18 v6Z" fill="url(#b)"/>` + gloss(54, 42, 16, 4)
    + `<rect x="46" y="24" width="10" height="22" rx="5" fill="url(#r)"/><rect x="104" y="24" width="10" height="22" rx="5" fill="url(#r)"/>`
    + `<text x="80" y="54" font-family="${FONT}" font-size="15" font-weight="900" fill="#FFFFFF" text-anchor="middle">${top}</text>`
    + `<text x="80" y="${112 - (46 - size) / 3}" font-family="${FONT}" font-size="${size}" font-weight="900" fill="#2B2140" text-anchor="middle">${label}</text>`));
}

/** 🧊 the 3D stand-in while a word's own 3D picture is being made: a soft clay frame with a little sun and hill.
    It never shows the word (in a quiz the picture IS the question). */
export const CLAY_PLACEHOLDER = svg('picture coming soon', grad('f', '#DCD3F5') + grad('s', '#FFD25A') + grad('h', '#9FD9B8'),
  shadow() + `<rect x="26" y="34" width="108" height="100" rx="24" fill="url(#f)"/>` + gloss(54, 50, 16, 5)
  + `<rect x="40" y="48" width="80" height="72" rx="14" fill="#FFFFFF" opacity=".55"/>`
  + `<circle cx="98" cy="70" r="10" fill="url(#s)"/>`
  + `<path d="M42,118 Q62,82 80,104 Q94,90 118,118Z" fill="url(#h)"/>`);
