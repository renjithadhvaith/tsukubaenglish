// @ts-nocheck -- drawn pieces; checked in Chromium + WebKit by the Blunder Radar harness
/* ♚ Blunder Radar pieces (Nov 2026): an ORIGINAL classic (Staunton-style) set drawn for the Learning Hub.
   SVG, so every phone and tablet shows the same pieces (iPhone turns the ♟ character into a black emoji).
   viewBox 0 0 45 45. White = ivory fill + dark outline. Black = dark fill + light detail lines. */

const INK = '#1b1e2b';
type Part = { d?: string; c?: [number, number, number]; r?: [number, number, number, number, number]; line?: boolean };
/* body parts (filled), then detail lines (line: true) */
const SHAPES: Record<string, Part[]> = {
  p: [
    { r: [10, 34, 25, 5.2, 2.2] },
    { d: 'M17.6 21.2 C17.6 26 15.4 30 12.6 34.2 H32.4 C29.6 30 27.4 26 27.4 21.2 Z' },
    { r: [15.6, 19.2, 13.8, 3, 1.5] },
    { c: [22.5, 13.2, 5.2] },
  ],
  r: [
    { r: [9, 34.2, 27, 5, 1.8] },
    { r: [11.8, 30.6, 21.4, 3.8, 1] },
    { d: 'M14.4 30.6 L15.6 16.8 H29.4 L30.6 30.6 Z' },
    { r: [12.4, 13.4, 20.2, 3.6, 1] },
    { d: 'M12 13.6 V7.6 H16.6 V10.4 H20.2 V7.6 H24.8 V10.4 H28.4 V7.6 H33 V13.6 Z' },
    { d: 'M15.6 16.8 H29.4 M15 27.6 H30', line: true },
  ],
  n: [
    { r: [9.8, 34.2, 25.4, 5, 2] },
    { d: 'M14.2 34.4 C13.6 28.6 16.4 24.6 20.6 21.2 C18.2 22.2 15.6 22.8 13.4 24.6 C11.8 25.9 10 25.4 9.2 23.8 C8.4 22.2 8.9 20.6 10.4 19 C13.4 15.9 15.6 13.6 16.6 10.6 L16.1 6.8 L18.9 9.2 L20.6 6.4 L22.3 9.9 C28.6 10.4 33.4 15.4 33.6 22.6 C33.8 27.4 32.6 31.2 31.6 34.4 Z' },
    { d: 'M22.6 10.2 C27.8 11.8 31 16.8 31 23.2 C31 27.4 30 30.8 29.2 33.2', line: true },
    { d: 'M9.6 23 C10.6 22.6 11.8 22.4 12.9 22.6', line: true },
    { c: [16.9, 14.6, 1.2] },
    { c: [11.2, 20.9, 0.7] },
  ],
  b: [
    { r: [10.4, 34.2, 24.2, 5, 2] },
    { d: 'M16 34.4 C16 30 17.8 27.6 19.2 26 H25.8 C27.2 27.6 29 30 29 33.6 C25 34.6 20 34.6 16 33.6 Z' },
    { r: [16.6, 23.4, 11.8, 3.2, 1.6] },
    { d: 'M22.5 8.6 C16.8 12.4 14.8 17 16.4 21 C17.4 22.8 19.6 23.6 22.5 23.6 C25.4 23.6 27.6 22.8 28.6 21 C30.2 17 28.2 12.4 22.5 8.6 Z' },
    { c: [22.5, 6.6, 2.3] },
    { d: 'M25.4 12.4 L20.6 18.6', line: true },
  ],
  q: [
    { r: [9.4, 34.2, 26.2, 5, 2] },
    { r: [11, 30.4, 23, 3.8, 1.2] },
    { d: 'M11.2 30.6 L8.6 15 L15.4 24.6 L16.2 12.2 L21.2 23.6 L22.5 10.6 L23.8 23.6 L28.8 12.2 L29.6 24.6 L36.4 15 L33.8 30.6 Z' },
    { c: [8.6, 13.4, 2] }, { c: [16.2, 10.6, 2] }, { c: [22.5, 9, 2] }, { c: [28.8, 10.6, 2] }, { c: [36.4, 13.4, 2] },
    { d: 'M12.4 27.6 C19 26.2 26 26.2 32.6 27.6', line: true },
  ],
  k: [
    { r: [9.4, 34.2, 26.2, 5, 2] },
    { d: 'M12.2 34.2 C11 29.6 9.6 25.4 11.8 21.8 C14.2 18.2 19 18.8 22.5 23.2 C26 18.8 30.8 18.2 33.2 21.8 C35.4 25.4 34 29.6 32.8 34.2 Z' },
    { d: 'M19.6 22.4 C19.6 19.4 20.6 17.2 22.5 15.8 C24.4 17.2 25.4 19.4 25.4 22.4 Z' },
    { r: [21.2, 5.6, 2.6, 10.6, 0.8] },
    { r: [18.2, 8.4, 8.6, 2.6, 0.8] },
    { d: 'M13.2 30 C19.2 28.4 25.8 28.4 31.8 30 M22.5 23.6 V28.8', line: true },
  ],
};

/** one piece. `p` is the board letter: 'P N B R Q K' white, 'p n b r q k' black */
export function Piece({ p }: { p: string }) {
  const white = p === p.toUpperCase(); const parts = SHAPES[p.toLowerCase()]; if (!parts) return null;
  const fill = white ? 'url(#rbp-w)' : 'url(#rbp-b)'; const detail = white ? INK : '#e9ecf5';
  return (
    <svg className="rb-piece" viewBox="0 0 45 45" aria-hidden="true">
      <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
        {parts.map((x, i) => x.line ? <path key={i} d={x.d} fill="none" stroke={detail} strokeWidth="1.3" />
          : x.c ? <circle key={i} cx={x.c[0]} cy={x.c[1]} r={x.c[2]} fill={i >= parts.length - 2 && x.c[2] < 1.5 ? (white ? INK : '#e9ecf5') : fill} stroke={x.c[2] < 1.5 ? 'none' : INK} />
          : x.r ? <rect key={i} x={x.r[0]} y={x.r[1]} width={x.r[2]} height={x.r[3]} rx={x.r[4]} fill={fill} />
          : <path key={i} d={x.d} fill={fill} />)}
      </g>
    </svg>
  );
}
/** gradients used by the pieces (put once inside each board) */
export function PieceDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="rbp-w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e6e2d6" /></linearGradient>
        <linearGradient id="rbp-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a5068" /><stop offset="1" stopColor="#14162a" /></linearGradient>
      </defs>
    </svg>
  );
}
