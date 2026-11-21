/* 🎨 World Gateway artwork: plain SVG in the app's clay rig (light from the upper left, soft gloss, soft contact
   shadow, no ink outlines — the same rules as data/clayTiles.ts and lib/clay.ts). Decoration only: everything here is
   aria-hidden; the islands' real buttons are HTML laid over the picture (WorldGateway.tsx).
   Colours come from CSS variables (worldGateway.css), so the dark theme and the town skins can re-tint the map. */
import type { DestId } from './gatewayDestinations';
import type { ConnPath, MapLayout } from './gatewayLayout';

/* ------------------------------------------------------------------ shared defs */
export function WorldDefs() {
  const stop = (o: string, cls: string) => <stop offset={o} className={cls} />;
  return (
    <defs>
      <linearGradient id="wg-sky" x1="0" y1="0" x2="0" y2="1">{stop('0', 'wg-c-sky1')}{stop('1', 'wg-c-sky2')}</linearGradient>
      <radialGradient id="wg-meadow" cx=".5" cy=".25" r=".9">{stop('0', 'wg-c-mead1')}{stop('1', 'wg-c-mead2')}</radialGradient>
      <linearGradient id="wg-peak" x1="0" y1="0" x2="0" y2="1">{stop('0', 'wg-c-peak1')}{stop('1', 'wg-c-peak2')}</linearGradient>
      <linearGradient id="wg-forest" x1="0" y1="0" x2="0" y2="1">{stop('0', 'wg-c-for1')}{stop('1', 'wg-c-for2')}</linearGradient>
      <radialGradient id="wg-pool" cx=".42" cy=".35" r=".75">{stop('0', 'wg-c-wat1')}{stop('1', 'wg-c-wat2')}</radialGradient>
      <radialGradient id="wg-grass" cx=".36" cy=".3" r=".8">{stop('0', 'wg-c-gr1')}{stop('.65', 'wg-c-gr2')}{stop('1', 'wg-c-gr3')}</radialGradient>
      <linearGradient id="wg-earth" x1="0" y1="0" x2="0" y2="1">{stop('0', 'wg-c-earth1')}{stop('1', 'wg-c-earth2')}</linearGradient>
      <radialGradient id="wg-tree" cx=".35" cy=".3" r=".8">{stop('0', 'wg-c-tree1')}{stop('1', 'wg-c-tree2')}</radialGradient>
      <filter id="wg-soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="5" /></filter>
      <filter id="wg-mistblur" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="9" /></filter>
      <filter id="wg-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" /></filter>
    </defs>
  );
}

/* ------------------------------------------------------------------ land, sky, Mount Tsukuba */
export function Backdrop({ L }: { L: MapLayout }) {
  const p = L.peaks; const horizon = p.y + 112 * p.s;
  return (
    <g className="wg-backdrop">
      <rect x="0" y="0" width={L.w} height={L.h} fill="url(#wg-meadow)" />
      <path d={`M0 0 H${L.w} V${horizon + 10} Q${L.w * 0.75} ${horizon - 16} ${L.w / 2} ${horizon} T0 ${horizon + 6} Z`} fill="url(#wg-sky)" />
      {/* clouds */}
      <g className="wg-clouds" opacity=".9">
        <Cloud x={L.w * 0.16} y={p.y - 70 * p.s} s={p.s * 1.1} />
        <Cloud x={L.w * 0.82} y={p.y - 92 * p.s} s={p.s * 0.9} />
        {L.name === 'wide' && <Cloud x={L.w * 0.5} y={p.y - 132} s={0.7} />}
      </g>
      <MountTsukuba x={p.x} y={p.y} s={p.s} wide={L.name === 'wide'} />
      <Paddies L={L} />
    </g>
  );
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className="wg-cloud">
      <ellipse cx="0" cy="8" rx="64" ry="12" className="wg-f-cloudsh" />
      <ellipse cx="-26" cy="0" rx="30" ry="18" className="wg-f-cloud" />
      <ellipse cx="6" cy="-8" rx="34" ry="24" className="wg-f-cloud" />
      <ellipse cx="38" cy="2" rx="26" ry="15" className="wg-f-cloud" />
    </g>
  );
}

/** ⛰️ Mount Tsukuba: Nantai (男体山, west) and Nyotai (女体山, east, a little higher) in 紫峰 violet, forest below */
export function MountTsukuba({ x, y, s, wide }: { x: number; y: number; s: number; wide: boolean }) {
  const span = wide ? 340 : 320;
  /* drawn a little wider than tall: Tsukuba is a broad, gentle mountain, not a pair of spikes */
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (wide ? 1.32 : 1.25)} ${s * 0.86})`} className="wg-mountain">
      <ellipse cx="0" cy="116" rx={span + 20} ry="18" fill="#1A2350" opacity=".10" filter="url(#wg-soft)" />
      {/* far ridge */}
      {/* two rounded summits with a gentle saddle between them, on a broad base: the shape everyone in Ibaraki knows */}
      <path d={`M${-span} 112 C${-span + 100} 82 -200 44 -146 8 C-120 -10 -104 -38 -92 -54 C-82 -68 -64 -70 -54 -56 C-42 -40 -28 -18 -12 -10 Q0 -5 12 -11 C30 -22 42 -50 54 -64 C66 -79 86 -79 96 -62 C108 -42 122 -12 150 8 C200 42 ${span - 100} 82 ${span} 112 Z`} fill="url(#wg-peak)" />
      {/* lit western faces (light from the upper left) */}
      <path d="M-74 -66 C-86 -62 -98 -42 -110 -24 C-124 -4 -150 14 -190 40 C-140 26 -112 8 -96 -14 C-86 -30 -80 -48 -74 -66 Z" className="wg-f-peaklit" />
      <path d="M74 -76 C62 -74 52 -58 42 -44 C32 -28 22 -16 10 -8 C30 -14 46 -34 56 -50 C62 -60 68 -70 74 -76 Z" className="wg-f-peaklit" />
      {/* the two summits' rocks (Nantai 871 m, Nyotai 877 m) */}
      <ellipse cx="-72" cy="-66" rx="10" ry="5" className="wg-f-rock" />
      <ellipse cx="75" cy="-76" rx="11" ry="5" className="wg-f-rock" />
      {/* forest skirt */}
      <path d={`M${-span} 112 C${-span + 70} 84 -230 64 -170 54 C-130 48 -110 66 -70 58 C-40 52 -20 40 0 44 C24 48 40 60 80 54 C120 48 150 60 190 56 C250 52 ${span - 60} 86 ${span} 112 Z`} fill="url(#wg-forest)" />
      {[-230, -176, -120, -64, -12, 44, 104, 162, 222].map((tx, i) => (
        <ellipse key={i} cx={tx} cy={62 + (i % 3) * 6} rx="20" ry="13" className="wg-f-forestbump" />
      ))}
      {/* a tiny ropeway line and the shrine roof on the saddle (御幸ヶ原) */}
      <path d="M-40 -16 Q-10 -6 22 -22" fill="none" className="wg-s-rope" />
      <path d="M-8 -4 L0 -11 L8 -4 Z" className="wg-f-shrine" />
    </g>
  );
}

/** rice paddies on the plain below the mountain (a quiet Tsukuba detail) */
function Paddies({ L }: { L: MapLayout }) {
  const p = L.peaks; const y0 = p.y + 128 * p.s;
  const rows = L.name === 'wide'
    ? [[p.x - 330, y0], [p.x - 250, y0 + 14], [p.x + 220, y0 + 6], [p.x + 300, y0 + 20]]
    : [[p.x - 230, y0 + 10], [p.x + 170, y0 + 18]];
  return (
    <g className="wg-paddies">
      {rows.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) skewX(-18)`}>
          <rect x="0" y="0" width="58" height="22" rx="5" className="wg-f-paddy" />
          <rect x="62" y="0" width="58" height="22" rx="5" className="wg-f-paddy2" />
          <path d="M6 7 H52 M6 15 H52 M68 7 H114 M68 15 H114" className="wg-s-paddyrow" />
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ water, bridges, trails */
export function SourceStream({ d }: { d: string }) {
  return (
    <g className="wg-water wg-source">
      <path d={d} className="wg-s-bank" />
      <path d={d} className="wg-s-water" />
      <path d={d} className="wg-s-flow" />
    </g>
  );
}

export function ConnectionArt({ c, state }: { c: ConnPath; state: 'on' | 'off' | 'rest' }) {
  const k = c.conn.kind;
  const cls = `wg-conn wg-conn-${k} is-${state}`;
  if (k === 'water') {
    return (
      <g className={cls} data-conn={c.key}>
        <path d={c.d} className="wg-s-glow" />
        <path d={c.d} className="wg-s-bank" />
        <path d={c.d} className="wg-s-water" />
        <path d={c.d} className="wg-s-flow" />
      </g>
    );
  }
  if (k === 'bridge') {
    /* a wooden boardwalk: dark rails, light planks; a little arched bridge at the middle */
    return (
      <g className={cls} data-conn={c.key}>
        <path d={c.d} className="wg-s-glow" />
        <path d={c.d} className="wg-s-rail" />
        <path d={c.d} className="wg-s-plank" />
        <g transform={`translate(${c.mid.x} ${c.mid.y}) rotate(${c.angle})`}>
          <path d="M-30 6 Q0 -14 30 6" className="wg-s-arch" />
          <path d="M-30 6 Q0 -14 30 6" className="wg-s-archplank" />
          {[-22, -8, 8, 22].map(px => <line key={px} x1={px} y1={px * px * 0.012 - 6} x2={px} y2={px * px * 0.012 - 16} className="wg-s-post" />)}
        </g>
      </g>
    );
  }
  return (
    <g className={cls} data-conn={c.key}>
      <path d={c.d} className="wg-s-glow" />
      <path d={c.d} className="wg-s-trailbed" />
      <path d={c.d} className="wg-s-stones" />
    </g>
  );
}

/* ------------------------------------------------------------------ trees and grass */
export function Tree({ x, y, s = 1, kind = 'round' }: { x: number; y: number; s?: number; kind?: 'round' | 'pine' | 'sakura' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className="wg-tree">
      <ellipse cx="0" cy="2" rx="13" ry="4" fill="#1A2350" opacity=".16" />
      <rect x="-2.5" y="-14" width="5" height="16" rx="2" className="wg-f-trunk" />
      {kind === 'pine'
        ? <path d="M0 -46 L15 -12 Q0 -6 -15 -12 Z" className="wg-f-pine" />
        : <circle cx="0" cy="-24" r="15" className={kind === 'sakura' ? 'wg-f-sakura' : 'wg-f-crown'} />}
      <ellipse cx={kind === 'pine' ? -4 : -5} cy={kind === 'pine' ? -28 : -30} rx="5" ry="3.4" fill="#fff" opacity=".35" />
    </g>
  );
}

function Reeds({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="wg-reeds">
      <path d="M0 0 Q-2 -14 -6 -24 M4 0 Q5 -16 8 -26 M8 0 Q12 -10 16 -16" className="wg-s-reed" />
      <ellipse cx="-6" cy="-25" rx="2.2" ry="5" className="wg-f-cattail" />
      <ellipse cx="8" cy="-27" rx="2.2" ry="5" className="wg-f-cattail" />
    </g>
  );
}

/* ------------------------------------------------------------------ the six islands */
/** the island under every destination: a pool of water, an earthen side, a grass top with a soft gloss */
function IslandBase({ r, id }: { r: number; id: DestId }) {
  const ry = r * 0.4;
  return (
    <g className="wg-base">
      <ellipse cx="0" cy={ry * 0.55} rx={r * 1.28} ry={ry * 1.62} fill="url(#wg-pool)" className="wg-pool" />
      <ellipse cx="0" cy={ry * 0.55} rx={r * 1.28} ry={ry * 1.62} className="wg-s-poolrim" />
      <ellipse cx="4" cy={ry + 14} rx={r * 1.02} ry={ry * 0.9} fill="#1A2350" opacity=".18" filter="url(#wg-soft)" />
      <ellipse cx="0" cy="12" rx={r} ry={ry} fill="url(#wg-earth)" />
      <ellipse cx="0" cy="0" rx={r} ry={ry} fill="url(#wg-grass)" className={'wg-top wg-top-' + id} />
      <ellipse cx={-r * 0.38} cy={-ry * 0.42} rx={r * 0.32} ry={ry * 0.26} fill="#fff" opacity=".28" />
    </g>
  );
}

function HomeArt() {
  return (
    <g>
      {/* rice paddy in front */}
      <g transform="translate(18 10) skewX(-16)"><rect x="0" y="0" width="40" height="14" rx="3" className="wg-f-paddy" /><path d="M4 5 H36 M4 10 H36" className="wg-s-paddyrow" /></g>
      {/* Tsunagi's little farmhouse */}
      <g transform="translate(-22 -2)">
        <rect x="-24" y="-30" width="44" height="30" rx="5" className="wg-f-wall" />
        <path d="M-32 -28 L-2 -54 L28 -28 Q-2 -24 -32 -28 Z" className="wg-f-roofblue" />
        <rect x="-6" y="-18" width="11" height="18" rx="3" className="wg-f-door" />
        <rect x="-19" y="-22" width="9" height="8" rx="2" className="wg-f-window" />
      </g>
      {/* a little red torii */}
      <g transform="translate(40 -4)">
        <rect x="-14" y="-34" width="4.5" height="34" rx="1.5" className="wg-f-torii" />
        <rect x="9.5" y="-34" width="4.5" height="34" rx="1.5" className="wg-f-torii" />
        <path d="M-21 -36 Q0 -42 21 -36 L21 -32 Q0 -37 -21 -32 Z" className="wg-f-toriitop" />
        <rect x="-16" y="-27" width="32" height="3.6" rx="1.4" className="wg-f-torii" />
      </g>
      {/* Tsunagi's cobalt flag */}
      <g transform="translate(-58 -4)">
        <rect x="-1.5" y="-48" width="3" height="48" rx="1.5" className="wg-f-trunk" />
        <path d="M1.5 -47 Q14 -43 24 -46 L24 -32 Q14 -29 1.5 -33 Z" className="wg-f-cobalt" />
      </g>
    </g>
  );
}

function LibraryArt() {
  const spines = ['wg-f-book1', 'wg-f-book2', 'wg-f-book3', 'wg-f-book4', 'wg-f-book1', 'wg-f-book3'];
  return (
    <g transform="translate(0 2)">
      <rect x="-44" y="-44" width="88" height="44" rx="6" className="wg-f-wall" />
      {spines.map((c, i) => <rect key={i} x={-38 + i * 13} y="-40" width="11" height="40" rx="2.5" className={c} />)}
      {spines.map((_, i) => <rect key={'b' + i} x={-36 + i * 13} y="-31" width="7" height="2.4" rx="1" fill="#fff" opacity=".55" />)}
      {/* an open book for a roof */}
      <path d="M-50 -44 Q-26 -66 0 -52 Q26 -66 50 -44 Q26 -54 0 -44 Q-26 -54 -50 -44 Z" className="wg-f-page" />
      <path d="M0 -52 L0 -44" className="wg-s-spine" />
      <path d="M-40 -50 Q-24 -60 -8 -52 M8 -52 Q24 -60 40 -50" className="wg-s-lines" />
      <rect x="-8" y="-16" width="16" height="16" rx="3" className="wg-f-door" />
    </g>
  );
}

function ArcadeArt() {
  return (
    <g>
      {/* a striped clay tent */}
      <g transform="translate(-6 0)">
        <path d="M-38 -4 L-30 -40 Q0 -70 30 -40 L38 -4 Q0 4 -38 -4 Z" className="wg-f-tent1" />
        <path d="M-30 -40 Q-16 -58 -6 -62 L-12 -2 Q-26 -2 -38 -4 Z M6 -62 Q16 -58 30 -40 L38 -4 Q26 -2 12 -2 Z" className="wg-f-tent2" />
        <path d="M-10 -2 Q0 -26 10 -2 Z" className="wg-f-door" />
        <rect x="-1" y="-82" width="2.4" height="20" className="wg-f-trunk" />
        <path d="M1.4 -82 L16 -77 L1.4 -72 Z" className="wg-f-pennant" />
      </g>
      {/* the Schwa Heist ghost peeking out */}
      <g transform="translate(46 -22)" className="wg-ghost">
        <path d="M-12 10 L-12 -6 Q-12 -20 0 -20 Q12 -20 12 -6 L12 10 L8 6 L4 10 L0 6 L-4 10 L-8 6 Z" className="wg-f-ghost" />
        <circle cx="-4.5" cy="-7" r="2.4" className="wg-f-eye" /><circle cx="4.5" cy="-7" r="2.4" className="wg-f-eye" />
        <ellipse cx="0" cy="0" rx="2.6" ry="2" className="wg-f-eye" />
      </g>
      {/* a clay joystick */}
      <g transform="translate(-56 -2)">
        <rect x="-11" y="-8" width="22" height="9" rx="4" className="wg-f-joybase" />
        <rect x="-1.6" y="-24" width="3.2" height="17" rx="1.6" className="wg-f-trunk" />
        <circle cx="0" cy="-26" r="6" className="wg-f-joyball" />
      </g>
    </g>
  );
}

function RiversArt({ r }: { r: number }) {
  const ry = r * 0.4;
  return (
    <g>
      {/* Gama-chan's pond in the middle of the island */}
      <ellipse cx="2" cy="0" rx={r * 0.58} ry={ry * 0.6} fill="url(#wg-pool)" />
      <ellipse cx="2" cy="0" rx={r * 0.58} ry={ry * 0.6} className="wg-s-poolrim" />
      {([[-24, -2, 9], [14, 4, 8], [30, -6, 6], [-6, 8, 6]] as const).map(([x, y, s], i) => (
        <path key={i} d={`M${x} ${y} m-${s} 0 a${s} ${s * 0.6} 0 1 0 ${s * 2} 0 l-${s} 0 Z`} className="wg-f-lily" />
      ))}
      <circle cx="16" cy="1" r="3.4" className="wg-f-lotus" />
      {/* stepping stones across */}
      {[-46, -36, 40, 50].map((x, i) => <ellipse key={i} cx={x} cy={i % 2 ? 4 : -2} rx="6" ry="3.4" className="wg-f-stone" />)}
      <Reeds x={-58} y={-4} />
      <Reeds x={58} y={-2} />
    </g>
  );
}

function DiscoveryArt() {
  return (
    <g>
      {/* observatory */}
      <g transform="translate(-14 0)">
        <rect x="-24" y="-30" width="48" height="30" rx="5" className="wg-f-wall" />
        <path d="M-26 -30 A26 24 0 0 1 26 -30 Z" className="wg-f-dome" />
        <path d="M-4 -53 L4 -53 L3 -30 L-3 -30 Z" className="wg-f-slit" />
        <ellipse cx="-10" cy="-42" rx="7" ry="4" fill="#fff" opacity=".35" />
        <rect x="-6" y="-16" width="12" height="16" rx="3" className="wg-f-door" />
      </g>
      {/* a giant magnifying glass leaning on it */}
      <g transform="translate(34 -18) rotate(-24)">
        <rect x="-3" y="10" width="6" height="26" rx="3" className="wg-f-handle" />
        <circle cx="0" cy="-4" r="15" className="wg-f-lensrim" />
        <circle cx="0" cy="-4" r="11" className="wg-f-lens" />
        <ellipse cx="-4" cy="-9" rx="4" ry="2.6" fill="#fff" opacity=".7" />
      </g>
      <path d="M58 -46 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" className="wg-f-spark wg-sparkle" />
    </g>
  );
}

function MapArt() {
  return (
    <g>
      {/* compass rose on the ground */}
      <g transform="translate(22 6) scale(1 .45)">
        <circle r="24" className="wg-f-compassbg" />
        <path d="M0 -24 L5 -5 L24 0 L5 5 L0 24 L-5 5 L-24 0 L-5 -5 Z" className="wg-f-compass" />
        <path d="M0 -24 L5 -5 L0 0 Z" className="wg-f-compassn" />
      </g>
      {/* a wooden lookout tower */}
      <g transform="translate(-26 0)">
        <path d="M-14 0 L-8 -46 M14 0 L8 -46 M-12 -16 L12 -30 M12 -16 L-12 -30" className="wg-s-tower" />
        <rect x="-16" y="-52" width="32" height="8" rx="3" className="wg-f-deck" />
        <path d="M-14 -52 L0 -66 L14 -52 Z" className="wg-f-towerroof" />
        <rect x="-1" y="-86" width="2.4" height="20" className="wg-f-trunk" />
        <path d="M1.4 -86 L18 -81 L1.4 -76 Z" className="wg-f-teal" />
      </g>
      {/* a rolled map */}
      <g transform="translate(-58 -2) rotate(-10)">
        <rect x="-10" y="-6" width="20" height="10" rx="3" className="wg-f-page" />
        <path d="M-6 -2 Q0 -5 6 0" className="wg-s-maproute" />
      </g>
    </g>
  );
}

/** trees around each island (local coordinates); different plants give each place its own feel */
const ISLAND_PLANTS: Record<DestId, { x: number; y: number; s: number; k: 'round' | 'pine' | 'sakura' }[]> = {
  home: [{ x: -72, y: 6, s: 0.8, k: 'sakura' }, { x: 70, y: 10, s: 0.75, k: 'round' }],
  library: [{ x: -70, y: 8, s: 0.8, k: 'round' }, { x: 66, y: 4, s: 0.85, k: 'pine' }],
  arcade: [{ x: 72, y: 8, s: 0.75, k: 'sakura' }],
  rivers: [{ x: -74, y: 8, s: 0.7, k: 'round' }, { x: 74, y: 10, s: 0.7, k: 'sakura' }],
  discovery: [{ x: -66, y: 8, s: 0.8, k: 'pine' }, { x: 66, y: 10, s: 0.7, k: 'round' }],
  map: [{ x: 62, y: 10, s: 0.75, k: 'pine' }],
};

export function IslandArt({ id, x, y, r, locked, active }: { id: DestId; x: number; y: number; r: number; locked: boolean; active: boolean }) {
  const scale = r / 92;
  return (
    <g transform={`translate(${x} ${y})`} className={'wg-island wg-island-' + id + (locked ? ' is-locked' : '') + (active ? ' is-active' : '')} data-island={id}>
      <ellipse cx="0" cy="4" rx={r * 1.12} ry={r * 0.5} className="wg-halo" />
      <g transform={`scale(${scale})`}>
        <IslandBase r={92} id={id} />
        <g className="wg-landmark">
          {id === 'home' && <HomeArt />}
          {id === 'library' && <LibraryArt />}
          {id === 'arcade' && <ArcadeArt />}
          {id === 'rivers' && <RiversArt r={92} />}
          {id === 'discovery' && <DiscoveryArt />}
          {id === 'map' && <MapArt />}
        </g>
        {ISLAND_PLANTS[id].map((t, i) => <Tree key={i} x={t.x} y={t.y} s={t.s} kind={t.k} />)}
      </g>
      {locked && <Mist r={r} />}
    </g>
  );
}

/** 🌫️ the mist over an island the teacher has not opened yet */
function Mist({ r }: { r: number }) {
  return (
    <g className="wg-mist" aria-hidden="true">
      <g filter="url(#wg-mistblur)">
        <ellipse cx="0" cy="-10" rx={r * 1.25} ry={r * 0.62} className="wg-f-mist" />
        <ellipse cx={-r * 0.6} cy={-r * 0.3} rx={r * 0.6} ry={r * 0.36} className="wg-f-mist wg-mist-a" />
        <ellipse cx={r * 0.62} cy={-r * 0.22} rx={r * 0.62} ry={r * 0.34} className="wg-f-mist wg-mist-b" />
      </g>
      <g className="wg-mist-puffs">
        <ellipse cx={-r * 0.32} cy={-r * 0.12} rx={r * 0.42} ry={r * 0.18} className="wg-f-mistpuff" />
        <ellipse cx={r * 0.36} cy={r * 0.02} rx={r * 0.46} ry={r * 0.17} className="wg-f-mistpuff" />
      </g>
    </g>
  );
}

/** meadow trees outside the islands, per layout (hand placed so they never sit on a path) */
export const MEADOW_TREES: Record<'wide' | 'tall', { x: number; y: number; s: number; k: 'round' | 'pine' | 'sakura' }[]> = {
  wide: [
    { x: 70, y: 300, s: 1, k: 'pine' }, { x: 110, y: 330, s: 0.8, k: 'round' }, { x: 1130, y: 300, s: 1, k: 'pine' }, { x: 1090, y: 336, s: 0.85, k: 'sakura' },
    { x: 430, y: 700, s: 0.9, k: 'round' }, { x: 770, y: 704, s: 0.9, k: 'round' }, { x: 60, y: 700, s: 0.9, k: 'sakura' }, { x: 1150, y: 700, s: 0.9, k: 'pine' },
    { x: 455, y: 250, s: 0.7, k: 'round' }, { x: 748, y: 246, s: 0.7, k: 'sakura' },
  ],
  tall: [
    { x: 46, y: 360, s: 0.9, k: 'pine' }, { x: 556, y: 370, s: 0.9, k: 'sakura' }, { x: 40, y: 760, s: 0.9, k: 'round' }, { x: 560, y: 760, s: 0.9, k: 'pine' },
    { x: 300, y: 1190, s: 0.9, k: 'round' }, { x: 60, y: 1200, s: 0.8, k: 'sakura' }, { x: 540, y: 1200, s: 0.8, k: 'pine' },
  ],
};
