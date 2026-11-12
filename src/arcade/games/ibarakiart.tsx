// @ts-nocheck -- art file (like lilyart.tsx and paperart.tsx): checked by the build and the Unit Arcade tests, not tsc
/* 🏮 The forest of 🌲 Tsunagi and the Legend of Ibaraki-dōji — our own vector drawings.
   No images, no libraries, no downloads. Every colour comes from a CSS variable set in ibaraki.css, so the
   same drawing serves the day forest, the hush before Ibaraki and the bright escape without being redrawn.
   One light, from the upper left, on everything — the same rule as the clay vocabulary pictures
   (public/vocab/README.md), so the forest sits comfortably around Renjith's clay Tsunagi.

   Parts: IbDefs (shared gradients) · FarHills · FarTorii · Cedar · Bush · Rock · Flower · PathStones ·
   Lantern · Kodama · Bird · EscapeGate · OniEyes · IbarakiOni · PouchCloth.
   Nothing here knows the rules of the game; ibaraki.tsx places these and ibaraki.css moves them. */
import React from "react";

/** a small, steady "random" so every tree keeps its own shape between renders */
const r1 = (seed: number, n = 1) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * n;
};

/** Shared gradients. Rendered once inside the forest, so the CSS variables reach the stops. */
export function IbDefs() {
  const C = (v: string, o?: number) => ({ stopColor: `var(${v})`, ...(o === undefined ? {} : { stopOpacity: o }) });
  return (
    <svg className="ib-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ib-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={C("--ib-sky-1")} />
          <stop offset=".55" style={C("--ib-sky-2")} />
          <stop offset="1" style={C("--ib-haze")} />
        </linearGradient>
        <linearGradient id="ib-leaf" x1=".1" y1="0" x2=".9" y2="1">
          <stop offset="0" style={C("--ib-leaf-hi")} />
          <stop offset=".55" style={C("--ib-leaf")} />
          <stop offset="1" style={C("--ib-leaf-lo")} />
        </linearGradient>
        <linearGradient id="ib-bark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={C("--ib-bark-hi")} />
          <stop offset=".45" style={C("--ib-bark")} />
          <stop offset="1" style={C("--ib-bark-lo")} />
        </linearGradient>
        <linearGradient id="ib-stone" x1=".1" y1="0" x2=".9" y2="1">
          <stop offset="0" style={C("--ib-stone-hi")} />
          <stop offset="1" style={C("--ib-stone")} />
        </linearGradient>
        <radialGradient id="ib-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0" style={C("--ib-glow", 0.95)} />
          <stop offset=".45" style={C("--ib-glow", 0.4)} />
          <stop offset="1" style={C("--ib-glow", 0)} />
        </radialGradient>
        <radialGradient id="ib-gate-light" cx="50%" cy="60%" r="55%">
          <stop offset="0" stopColor="#fffdf2" stopOpacity=".98" />
          <stop offset=".5" style={C("--ib-glow", 0.8)} />
          <stop offset="1" style={C("--ib-glow", 0)} />
        </radialGradient>
        <radialGradient id="ib-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#15241c" stopOpacity=".38" />
          <stop offset=".65" stopColor="#15241c" stopOpacity=".14" />
          <stop offset="1" stopColor="#15241c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ib-oni-skin" x1=".2" y1="0" x2=".9" y2="1">
          <stop offset="0" style={C("--ib-oni-hi")} />
          <stop offset=".6" style={C("--ib-oni")} />
          <stop offset="1" style={C("--ib-oni-lo")} />
        </linearGradient>
        <linearGradient id="ib-cloth" x1=".15" y1="0" x2=".9" y2="1">
          <stop offset="0" style={C("--ib-cloth-hi")} />
          <stop offset=".6" style={C("--ib-cloth")} />
          <stop offset="1" style={C("--ib-cloth-lo")} />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ---------------- far away: hills, mist and the shrine gate in the haze ---------------- */

export function FarHills() {
  return (
    <svg className="ib-hills" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 150 L120 96 L210 132 L330 70 L430 124 L520 92 L640 140 L760 88 L880 128 L980 86 L1090 130 L1200 104 L1200 220 L0 220Z" fill="var(--ib-far-2)" opacity=".55" />
      <path d="M0 176 L140 140 L250 168 L380 126 L500 166 L620 138 L740 172 L860 134 L1000 170 L1120 140 L1200 164 L1200 220 L0 220Z" fill="var(--ib-far-1)" opacity=".75" />
      {/* a row of distant cedars along the ridge */}
      <g fill="var(--ib-far-1)" opacity=".85">
        {Array.from({ length: 34 }, (_, i) => {
          const x = i * 36 + r1(i + 7, 18);
          const h = 26 + r1(i + 2, 22);
          return <path key={i} d={`M${x} 190 L${x + 7} ${190 - h} L${x + 14} 190Z`} />;
        })}
      </g>
    </svg>
  );
}

/** the little red gate on the far hill: the shrine is always watching over the path */
export function FarTorii() {
  return (
    <svg className="ib-fartorii" viewBox="0 0 80 70" aria-hidden="true">
      <g fill="var(--ib-red-far)">
        <path d="M6 16 Q40 8 74 16 L74 22 Q40 15 6 22Z" />
        <rect x="14" y="26" width="52" height="5" rx="2" />
        <rect x="19" y="20" width="7" height="48" rx="2" />
        <rect x="54" y="20" width="7" height="48" rx="2" />
        <rect x="36" y="20" width="8" height="10" rx="1.5" />
      </g>
    </svg>
  );
}

/* ---------------- the trees and the ground ---------------- */

/** 🌲 an ancient Japanese cedar (sugi): a tall tapered trunk and six soft tiers, each one a little different */
export function Cedar({ seed = 0, bare = false }: { seed?: number; bare?: boolean }) {
  const lean = r1(seed, 6) - 3;
  const tiers = [];
  for (let k = 0; k < 6; k++) {
    const t = k / 5;
    const y = 232 - k * 38 - r1(seed + k, 6);
    const w = 62 - t * 34 + r1(seed + k * 3, 10);
    const drop = 20 + r1(seed + k, 10);
    tiers.push(
      <path
        key={k}
        d={`M${60 - w} ${y} Q${60 - w * 0.5} ${y - drop} 60 ${y - drop - 16} Q${60 + w * 0.5} ${y - drop} ${60 + w} ${y} Q${60 + w * 0.4} ${y + 11} 60 ${y + 7} Q${60 - w * 0.4} ${y + 11} ${60 - w} ${y}Z`}
        fill="url(#ib-leaf)"
        opacity={0.93 - k * 0.02}
      />,
    );
  }
  return (
    <svg className="ib-cedar" viewBox="0 0 120 300" aria-hidden="true" style={{ ["--lean" as string]: lean + "deg" }}>
      <ellipse cx="60" cy="286" rx="42" ry="9" fill="url(#ib-shadow)" />
      <path d="M48 288 Q52 210 56 150 L64 150 Q68 210 72 288 Q60 294 48 288Z" fill="url(#ib-bark)" />
      <path d="M53 286 Q56 206 58 152 L61 152 Q59 206 57 286Z" fill="var(--ib-bark-hi)" opacity=".45" />
      {/* roots */}
      <path d="M48 288 Q38 282 30 288 Q40 292 48 288Z M72 288 Q82 281 92 288 Q80 293 72 288Z" fill="var(--ib-bark-lo)" />
      {!bare && tiers}
      {!bare && <path d="M52 112 Q60 98 68 112 Q60 104 52 112Z" fill="var(--ib-leaf-hi)" opacity=".6" />}
    </svg>
  );
}

export function Bush({ seed = 0 }: { seed?: number }) {
  const lobes = Array.from({ length: 5 }, (_, k) => ({
    cx: 18 + k * 16 + r1(seed + k, 7),
    cy: 56 - r1(seed + k * 2, 14),
    r: 15 + r1(seed + k * 5, 9),
  }));
  return (
    <svg className="ib-bush" viewBox="0 0 110 80" aria-hidden="true">
      <ellipse cx="55" cy="72" rx="44" ry="7" fill="url(#ib-shadow)" />
      {lobes.map((l, k) => (
        <circle key={k} cx={l.cx} cy={l.cy} r={l.r} fill="url(#ib-leaf)" opacity=".96" />
      ))}
      {lobes.slice(0, 3).map((l, k) => (
        <circle key={"h" + k} cx={l.cx - l.r * 0.3} cy={l.cy - l.r * 0.35} r={l.r * 0.38} fill="var(--ib-leaf-hi)" opacity=".5" />
      ))}
    </svg>
  );
}

export function Rock({ seed = 0 }: { seed?: number }) {
  const w = 34 + r1(seed, 16);
  return (
    <svg className="ib-rock" viewBox="0 0 80 46" aria-hidden="true">
      <ellipse cx="40" cy="41" rx={w * 0.8} ry="5" fill="url(#ib-shadow)" />
      <path d={`M${40 - w} 40 Q${40 - w * 0.8} ${18 + r1(seed + 1, 8)} ${40 - w * 0.2} ${14 + r1(seed + 2, 6)} Q${40 + w * 0.5} ${10 + r1(seed + 3, 8)} ${40 + w * 0.9} 26 Q${40 + w} 36 ${40 + w * 0.7} 40Z`} fill="url(#ib-stone)" />
      <path d={`M${40 - w * 0.7} 36 Q${40 - w * 0.3} ${22 + r1(seed + 4, 5)} ${40 + w * 0.1} 20`} stroke="var(--ib-stone-hi)" strokeWidth="2.5" fill="none" opacity=".55" strokeLinecap="round" />
      <ellipse cx={40 - w * 0.2} cy="38" rx={w * 0.4} ry="4" fill="var(--ib-moss)" opacity=".7" />
    </svg>
  );
}

export function Flower({ seed = 0 }: { seed?: number }) {
  const tone = ["var(--ib-flower-1)", "var(--ib-flower-2)", "var(--ib-flower-3)"][Math.floor(r1(seed, 3))];
  return (
    <svg className="ib-flower" viewBox="0 0 24 34" aria-hidden="true">
      <path d="M12 34 Q11 24 12 18" stroke="var(--ib-leaf-lo)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M12 27 Q6 25 4 20 Q10 20 12 25Z" fill="var(--ib-leaf)" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="12" cy="10" rx="3.4" ry="5.4" fill={tone} transform={`rotate(${a + r1(seed, 20)} 12 15)`} />
      ))}
      <circle cx="12" cy="15" r="2.6" fill="var(--ib-glow)" />
    </svg>
  );
}

/** flat stepping stones along the forest path */
export function PathStones() {
  return (
    <svg className="ib-stones" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => {
        const x = 20 + i * 46 + r1(i + 3, 14);
        const y = 24 + r1(i + 9, 16);
        const w = 20 + r1(i + 1, 12);
        return (
          <g key={i}>
            <ellipse cx={x} cy={y + 2.5} rx={w} ry={w * 0.36} fill="#6d5c3a" opacity=".3" />
            <ellipse cx={x} cy={y} rx={w} ry={w * 0.36} fill="var(--ib-step)" />
            <ellipse cx={x - w * 0.2} cy={y - w * 0.1} rx={w * 0.55} ry={w * 0.18} fill="#fff" opacity=".3" />
          </g>
        );
      })}
    </svg>
  );
}

/** 🏮 a stone lantern (tōrō) with a warm light inside */
export function Lantern() {
  return (
    <svg className="ib-lantern" viewBox="0 0 90 150" aria-hidden="true">
      <ellipse cx="45" cy="144" rx="30" ry="6" fill="url(#ib-shadow)" />
      <circle className="ib-lantern-glow" cx="45" cy="57" r="44" fill="url(#ib-lamp)" />
      <g fill="url(#ib-stone)" stroke="var(--ib-stone-lo)" strokeWidth="1.2">
        <path d="M24 144 L66 144 L62 132 L28 132Z" />
        <rect x="37" y="92" width="16" height="42" rx="3" />
        <path d="M26 92 L64 92 L58 82 L32 82Z" />
        <path d="M30 80 L60 80 L60 56 L30 56Z" />
        <path d="M18 54 Q45 36 72 54 L66 46 Q45 28 24 46Z" />
        <path d="M14 56 Q45 34 76 56 L70 60 Q45 44 20 60Z" />
        <circle cx="45" cy="30" r="6" />
      </g>
      <rect className="ib-lantern-fire" x="34" y="60" width="22" height="18" rx="3" fill="var(--ib-glow)" />
      <path d="M30 56 L60 56" stroke="var(--ib-stone-lo)" strokeWidth="1.5" />
    </svg>
  );
}

/* ---------------- the small folk of the forest ---------------- */

/** 🌳 a kodama: a little tree spirit, pale as paper, that rattles its head when it is happy */
export function Kodama({ seed = 0 }: { seed?: number }) {
  const eye = 1.9 + r1(seed, 0.8);
  return (
    <svg className="ib-kodama" viewBox="0 0 40 52" aria-hidden="true">
      <g className="ib-kodama-head">
        <ellipse cx="20" cy="18" rx="13" ry="14.5" fill="var(--ib-kodama)" />
        <ellipse cx="15" cy="13" rx="5" ry="5.5" fill="#fff" opacity=".55" />
        <ellipse cx="15" cy="18" rx={eye} ry={eye * 1.25} fill="var(--ib-kodama-dark)" />
        <ellipse cx="25" cy="18" rx={eye} ry={eye * 1.25} fill="var(--ib-kodama-dark)" />
        <ellipse cx="20" cy="25" rx="2.4" ry="3" fill="var(--ib-kodama-dark)" />
      </g>
      <path d="M15 31 Q14 42 13 48 M25 31 Q26 42 27 48" stroke="var(--ib-kodama)" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <ellipse cx="20" cy="50" rx="10" ry="2.5" fill="url(#ib-shadow)" />
    </svg>
  );
}

export function Bird({ seed = 0 }: { seed?: number }) {
  return (
    <svg className="ib-bird" viewBox="0 0 30 16" aria-hidden="true" style={{ ["--flap" as string]: (0.26 + r1(seed, 0.2)).toFixed(2) + "s" }}>
      <g className="ib-bird-wings" fill="none" stroke="var(--ib-bird)" strokeWidth="2.4" strokeLinecap="round">
        <path d="M3 10 Q9 2 15 9" />
        <path d="M15 9 Q21 2 27 10" />
      </g>
    </svg>
  );
}

/* ---------------- the escape gate ---------------- */

/** ⛩️ the gate out of the forest: a torii full of light, with two panels that slide apart when it opens */
export function EscapeGate() {
  return (
    <svg className="ib-gateart" viewBox="0 0 260 300" aria-hidden="true">
      <ellipse cx="130" cy="288" rx="92" ry="11" fill="url(#ib-shadow)" />
      <circle className="ib-gate-halo" cx="130" cy="150" r="128" fill="url(#ib-gate-light)" />
      {/* the light that spills out of the gate, behind the posts so it never looks like sticks */}
      <g className="ib-gate-rays" stroke="var(--ib-glow)" strokeWidth="4" strokeLinecap="round" opacity="0">
        <path d="M130 150 L130 58" />
        <path d="M130 150 L64 88" />
        <path d="M130 150 L196 88" />
        <path d="M130 150 L48 150" />
        <path d="M130 150 L212 150" />
        <path d="M130 150 L72 214" />
        <path d="M130 150 L188 214" />
      </g>
      <rect className="ib-gate-fill" x="46" y="74" width="168" height="196" rx="6" fill="url(#ib-gate-light)" />
      {/* two misty panels close the way; they slide apart and melt into the light when the gate opens */}
      <g className="ib-gate-doors">
        <g className="ib-door l">
          <rect x="46" y="74" width="84" height="196" fill="var(--ib-door)" opacity=".92" />
          <g stroke="var(--ib-door-line)" strokeWidth="1.6" opacity=".55">
            <path d="M46 116h84M46 158h84M46 200h84M46 242h84M74 74v196M102 74v196" />
          </g>
        </g>
        <g className="ib-door r">
          <rect x="130" y="74" width="84" height="196" fill="var(--ib-door)" opacity=".92" />
          <g stroke="var(--ib-door-line)" strokeWidth="1.6" opacity=".55">
            <path d="M130 116h84M130 158h84M130 200h84M130 242h84M158 74v196M186 74v196" />
          </g>
        </g>
      </g>
      <g fill="var(--ib-red)" stroke="var(--ib-red-lo)" strokeWidth="2">
        <path d="M12 46 Q130 24 248 46 L248 62 Q130 40 12 62Z" />
        <path d="M22 66 Q130 48 238 66 L238 76 Q130 58 22 76Z" />
        <rect x="34" y="104" width="192" height="14" rx="4" />
        <rect x="44" y="62" width="26" height="218" rx="6" />
        <rect x="190" y="62" width="26" height="218" rx="6" />
        <rect x="118" y="62" width="24" height="30" rx="3" />
      </g>
      <g fill="var(--ib-red-hi)" opacity=".45">
        <rect x="47" y="66" width="7" height="212" rx="3" />
        <rect x="193" y="66" width="7" height="212" rx="3" />
      </g>
      <g fill="#231a14">
        <rect x="40" y="272" width="34" height="14" rx="4" />
        <rect x="186" y="272" width="34" height="14" rx="4" />
      </g>
    </svg>
  );
}

/* ---------------- Ibaraki-dōji ---------------- */

/** two glowing eyes in the dark behind a tree, before anybody knows who it is */
export function OniEyes() {
  return (
    <svg className="ib-eyes" viewBox="0 0 70 30" aria-hidden="true">
      <ellipse cx="20" cy="15" rx="13" ry="10" fill="var(--ib-glow)" opacity=".22" />
      <ellipse cx="50" cy="15" rx="13" ry="10" fill="var(--ib-glow)" opacity=".22" />
      <ellipse cx="20" cy="15" rx="7" ry="5.5" fill="#ffe99a" />
      <ellipse cx="50" cy="15" rx="7" ry="5.5" fill="#ffe99a" />
      <circle cx="21" cy="15" r="2.6" fill="#3a1010" />
      <circle cx="51" cy="15" r="2.6" fill="#3a1010" />
    </svg>
  );
}

/** 👹 Ibaraki-dōji: a round, grinning, clay-soft oni — mischievous, never frightening.
    The arms and legs are their own groups, so ibaraki.css can pose him: jumping out, or holding the pouch. */
export function IbarakiOni() {
  return (
    <svg className="ib-oniart" viewBox="0 0 200 230" aria-hidden="true">
      <ellipse cx="100" cy="222" rx="56" ry="9" fill="url(#ib-shadow)" />
      {/* legs */}
      <g className="ib-oni-leg l">
        <path d="M74 158 Q68 190 70 206" stroke="url(#ib-oni-skin)" strokeWidth="26" strokeLinecap="round" fill="none" />
        <ellipse cx="68" cy="212" rx="17" ry="9" fill="var(--ib-oni-lo)" />
      </g>
      <g className="ib-oni-leg r">
        <path d="M126 158 Q132 190 130 206" stroke="url(#ib-oni-skin)" strokeWidth="26" strokeLinecap="round" fill="none" />
        <ellipse cx="132" cy="212" rx="17" ry="9" fill="var(--ib-oni-lo)" />
      </g>
      {/* body */}
      <ellipse cx="100" cy="140" rx="48" ry="42" fill="url(#ib-oni-skin)" />
      <ellipse cx="100" cy="152" rx="30" ry="26" fill="var(--ib-oni-hi)" opacity=".35" />
      {/* tiger-skin shorts */}
      <path d="M58 150 Q100 170 142 150 L142 176 Q100 196 58 176Z" fill="var(--ib-tiger)" />
      <g stroke="var(--ib-tiger-line)" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".85">
        <path d="M70 158 L66 176" />
        <path d="M88 164 L86 184" />
        <path d="M110 164 L112 184" />
        <path d="M130 157 L134 175" />
      </g>
      {/* arms */}
      <g className="ib-oni-arm l">
        <path d="M58 126 Q34 112 26 92" stroke="url(#ib-oni-skin)" strokeWidth="23" strokeLinecap="round" fill="none" />
        <circle cx="24" cy="88" r="13" fill="var(--ib-oni-hi)" />
      </g>
      <g className="ib-oni-arm r">
        <path d="M142 126 Q166 112 174 92" stroke="url(#ib-oni-skin)" strokeWidth="23" strokeLinecap="round" fill="none" />
        <circle cx="176" cy="88" r="13" fill="var(--ib-oni-hi)" />
      </g>
      {/* head */}
      <g className="ib-oni-head">
        <ellipse cx="100" cy="68" rx="52" ry="48" fill="url(#ib-oni-skin)" />
        <path d="M50 54 Q64 20 100 18 Q136 20 150 54 Q132 34 100 36 Q68 34 50 54Z" fill="var(--ib-hair)" />
        <path d="M58 44 Q62 26 72 20 M100 36 Q98 22 104 16 M140 44 Q136 26 126 20" stroke="var(--ib-hair)" strokeWidth="7" strokeLinecap="round" fill="none" />
        {/* the horns sit on TOP of the hair, so they are always the first thing a child sees */}
        <path d="M58 40 Q50 14 44 2 Q66 10 78 30Z M142 40 Q150 14 156 2 Q134 10 122 30Z" fill="var(--ib-horn)" stroke="var(--ib-oni-lo)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M54 30 Q50 16 47 8 M146 30 Q150 16 153 8" stroke="var(--ib-oni-lo)" strokeWidth="1.6" fill="none" opacity=".5" />
        {/* brows, eyes, cheeks */}
        <path d="M64 56 Q76 48 88 56" stroke="var(--ib-oni-lo)" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M136 56 Q124 48 112 56" stroke="var(--ib-oni-lo)" strokeWidth="5" strokeLinecap="round" fill="none" />
        <ellipse cx="78" cy="70" rx="12" ry="12.5" fill="#fff" />
        <ellipse cx="122" cy="70" rx="12" ry="12.5" fill="#fff" />
        <circle className="ib-oni-pupil" cx="80" cy="72" r="6" fill="#2a1208" />
        <circle className="ib-oni-pupil" cx="124" cy="72" r="6" fill="#2a1208" />
        <circle cx="78" cy="69" r="2" fill="#fff" />
        <circle cx="122" cy="69" r="2" fill="#fff" />
        <ellipse cx="60" cy="86" rx="9" ry="6" fill="var(--ib-oni-lo)" opacity=".45" />
        <ellipse cx="140" cy="86" rx="9" ry="6" fill="var(--ib-oni-lo)" opacity=".45" />
        {/* a big laughing grin with two small, blunt fangs */}
        <path className="ib-oni-mouth" d="M72 92 Q100 122 128 92 Q100 104 72 92Z" fill="#5c1a14" />
        <path d="M80 95 L84 104 L88 95Z M112 95 L116 104 L120 95Z" fill="#fff" />
      </g>
    </svg>
  );
}

/** 🎒 the oni's big cloth bundle (furoshiki): the front of it, so a clay Tsunagi sits inside with his head out */
export function PouchCloth() {
  return (
    <svg className="ib-pouchart" viewBox="0 0 200 180" aria-hidden="true">
      <ellipse cx="100" cy="172" rx="70" ry="9" fill="url(#ib-shadow)" />
      <path d="M18 92 Q24 172 100 174 Q176 172 182 92 Q150 64 100 64 Q50 64 18 92Z" fill="url(#ib-cloth)" />
      <g opacity=".5" fill="var(--ib-cloth-hi)">
        <circle cx="54" cy="118" r="9" />
        <circle cx="100" cy="140" r="9" />
        <circle cx="146" cy="118" r="9" />
        <circle cx="76" cy="96" r="6" />
        <circle cx="124" cy="96" r="6" />
      </g>
      <path d="M18 92 Q100 118 182 92 Q100 74 18 92Z" fill="var(--ib-cloth-lo)" opacity=".55" />
      {/* the knot */}
      <path d="M58 74 Q40 48 62 42 Q78 40 82 64Z M142 74 Q160 48 138 42 Q122 40 118 64Z" fill="url(#ib-cloth)" />
      <ellipse cx="100" cy="68" rx="26" ry="15" fill="var(--ib-cloth-hi)" />
    </svg>
  );
}
