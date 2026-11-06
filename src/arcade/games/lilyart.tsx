// @ts-nocheck -- art file (like paperart.tsx): checked by the build and tests, not tsc
/* 🐸 Lily Leap art (v1): our own vector drawings. No images, no libraries, no downloads.
   Colours come from CSS variables set per skin in lilyleap.css (.lp-scene[data-skin=…]), so one drawing serves all skins.
   Parts: LilyDefs (shared gradients) · PadArt (lily pad) · FrogArt (top-view frog, poses set by data-pose) · FarBank (far shore per skin). */
import React from 'react';

const C = (v: string) => ({ stopColor: `var(${v})` });

/** Shared gradients. Render once inside .lp-scene (so the CSS variables of the skin reach the stops). */
export function LilyDefs() {
  return (
    <svg className="lp-defs" width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="lp-padg" cx="40%" cy="34%" r="80%"><stop offset="0" style={C('--pad-hi')} /><stop offset=".55" style={C('--pad-mid')} /><stop offset="1" style={C('--pad-lo')} /></radialGradient>
        <radialGradient id="lp-shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#000" stopOpacity=".42" /><stop offset=".6" stopColor="#000" stopOpacity=".16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <radialGradient id="lp-glow" cx="50%" cy="50%" r="50%"><stop offset="0" style={C('--glow')} stopOpacity=".75" /><stop offset="1" style={C('--glow')} stopOpacity="0" /></radialGradient>
        <radialGradient id="lp-fbody" cx="50%" cy="30%" r="75%"><stop offset="0" style={C('--frog-hi')} /><stop offset=".5" style={C('--frog-mid')} /><stop offset="1" style={C('--frog-lo')} /></radialGradient>
        <linearGradient id="lp-fleg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style={C('--frog-hi')} /><stop offset=".6" style={C('--frog-mid')} /><stop offset="1" style={C('--frog-lo')} /></linearGradient>
        <radialGradient id="lp-iris" cx="42%" cy="36%" r="70%"><stop offset="0" style={C('--iris-hi')} /><stop offset=".7" style={C('--iris')} /><stop offset="1" style={C('--iris-lo')} /></radialGradient>
        <radialGradient id="lp-eyesock" cx="50%" cy="40%" r="70%"><stop offset="0" style={C('--frog-hi')} /><stop offset="1" style={C('--frog-lo')} /></radialGradient>
        <linearGradient id="lp-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
    </svg>
  );
}

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (r: number, a: number) => `${(r * Math.cos(rad(a))).toFixed(1)} ${(r * Math.sin(rad(a))).toFixed(1)}`;

/** A lily pad seen from an angle. seed makes each pad a little different (notch position, vein bend). */
export function PadArt({ seed = 0, home = false }: { seed?: number; home?: boolean }) {
  const rot = (seed * 97 + 31) % 360;
  const half = 17 + (seed % 3) * 5; /* half-width of the notch, in degrees */
  const top = `M0 0 L${pt(100, -half)} A100 100 0 1 0 ${pt(100, half)} Z`;
  const veins: React.ReactNode[] = [];
  const n = 15;
  for (let k = 0; k < n; k++) {
    const a = half + 8 + (k * (360 - 2 * half - 16)) / (n - 1);
    const bend = (k % 2 ? 1 : -1) * 7;
    veins.push(<path key={k} d={`M${pt(10, a)} Q${pt(52, a + bend)} ${pt(94, a + bend * 0.4)}`} />);
  }
  return (
    <svg className={'lp-padsvg' + (home ? ' lp-homesvg' : '')} viewBox="0 0 220 140" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <ellipse cx="114" cy="92" rx="104" ry="30" fill="url(#lp-shadow)" />
      <ellipse className="lp-padglow" cx="110" cy="70" rx="116" ry="46" fill="url(#lp-glow)" />
      <g transform="translate(110 66) scale(1 .56)">
        <g transform={`rotate(${rot})`}>
          <g transform="translate(0 13)"><path d={top} style={{ fill: 'var(--pad-under)' }} /></g>
          <path d={top} fill="url(#lp-padg)" />
          <g className="lp-veins" fill="none" strokeLinecap="round">{veins}</g>
          <path d={top} fill="none" className="lp-padrim" strokeLinejoin="round" />
          <path className="lp-padhi" d={`M${pt(88, 150)} A88 88 0 0 1 ${pt(88, 250)}`} fill="none" strokeLinecap="round" />
        </g>
      </g>
      <g className="lp-drops">
        <circle cx="64" cy="52" r="3.2" /><circle cx="70" cy="50" r="1.4" className="h" />
        <circle cx="148" cy="60" r="2.6" /><circle cx="153" cy="58" r="1.2" className="h" />
        <circle cx="118" cy="40" r="2" /><circle cx="94" cy="76" r="2.4" /><circle cx="98" cy="75" r="1" className="h" />
      </g>
    </svg>
  );
}

/** The frog, seen from above. data-pose on the wrapper (sit / leap / sink) changes the legs with CSS. */
export function FrogArt() {
  return (
    <svg className="lp-frogsvg" viewBox="0 0 200 230" aria-hidden="true" focusable="false">
      {/* back legs: thigh, shin, webbed foot */}
      <g className="lp-bl">
        <ellipse cx="46" cy="160" rx="25" ry="40" transform="rotate(-14 46 160)" fill="url(#lp-fleg)" />
        <ellipse cx="34" cy="196" rx="11" ry="30" transform="rotate(14 34 196)" fill="url(#lp-fleg)" />
        <g className="lp-toes"><ellipse cx="22" cy="222" rx="5" ry="11" transform="rotate(22 22 222)" /><ellipse cx="32" cy="226" rx="5" ry="11" transform="rotate(6 32 226)" /><ellipse cx="43" cy="225" rx="5" ry="11" transform="rotate(-10 43 225)" /></g>
        <ellipse className="lp-hi" cx="40" cy="146" rx="6" ry="17" transform="rotate(-14 40 146)" />
      </g>
      <g className="lp-br">
        <ellipse cx="154" cy="160" rx="25" ry="40" transform="rotate(14 154 160)" fill="url(#lp-fleg)" />
        <ellipse cx="166" cy="196" rx="11" ry="30" transform="rotate(-14 166 196)" fill="url(#lp-fleg)" />
        <g className="lp-toes"><ellipse cx="178" cy="222" rx="5" ry="11" transform="rotate(-22 178 222)" /><ellipse cx="168" cy="226" rx="5" ry="11" transform="rotate(-6 168 226)" /><ellipse cx="157" cy="225" rx="5" ry="11" transform="rotate(10 157 225)" /></g>
        <ellipse className="lp-hi" cx="160" cy="146" rx="6" ry="17" transform="rotate(14 160 146)" />
      </g>
      {/* body + head */}
      <g className="lp-body">
        <path d="M100 16 C124 16 148 34 151 62 C153 80 139 96 131 104 C124 113 128 128 140 150 C150 174 142 206 100 212 C58 206 50 174 60 150 C72 128 76 113 69 104 C61 96 47 80 49 62 C52 34 76 16 100 16 Z" fill="url(#lp-fbody)" className="lp-skin" />
        <path className="lp-stripe" d="M100 24 C103 70 104 130 100 196 C96 130 97 70 100 24 Z" />
        <g className="lp-spots">
          <ellipse cx="84" cy="106" rx="9" ry="6" transform="rotate(-24 84 106)" /><ellipse cx="118" cy="120" rx="10" ry="6" transform="rotate(20 118 120)" />
          <ellipse cx="80" cy="146" rx="9" ry="7" /><ellipse cx="122" cy="156" rx="8" ry="6" /><ellipse cx="100" cy="176" rx="12" ry="7" /><ellipse cx="94" cy="84" rx="6" ry="4" /><ellipse cx="108" cy="92" rx="5" ry="3.4" />
        </g>
        <ellipse className="lp-gloss" cx="88" cy="46" rx="20" ry="7" transform="rotate(-24 88 46)" fill="url(#lp-gloss)" />
        <ellipse className="lp-gloss" cx="76" cy="138" rx="5" ry="22" transform="rotate(8 76 138)" fill="url(#lp-gloss)" />
        <circle className="lp-nostril" cx="92" cy="24" r="1.8" /><circle className="lp-nostril" cx="108" cy="24" r="1.8" />
        <circle className="lp-ear" cx="48" cy="76" r="9" /><circle className="lp-ear" cx="152" cy="76" r="9" />
      </g>
      {/* front legs and hands */}
      <g className="lp-fl">
        <path d="M70 104 Q40 112 46 84" fill="none" stroke="url(#lp-fleg)" strokeWidth="15" strokeLinecap="round" />
        <g className="lp-toes"><circle cx="38" cy="72" r="5.5" /><circle cx="47" cy="68" r="5.5" /><circle cx="56" cy="72" r="5.5" /></g>
      </g>
      <g className="lp-fr">
        <path d="M130 104 Q160 112 154 84" fill="none" stroke="url(#lp-fleg)" strokeWidth="15" strokeLinecap="round" />
        <g className="lp-toes"><circle cx="162" cy="72" r="5.5" /><circle cx="153" cy="68" r="5.5" /><circle cx="144" cy="72" r="5.5" /></g>
      </g>
      {/* eyes */}
      <g className="lp-eyes">
        <g className="lp-eye">
          <circle cx="68" cy="46" r="21" fill="url(#lp-eyesock)" className="lp-sock" />
          <circle cx="68" cy="46" r="14.5" fill="url(#lp-iris)" />
          <ellipse cx="68" cy="47" rx="10.5" ry="4.6" className="lp-pupil" />
          <circle cx="62.5" cy="40.5" r="4.2" className="lp-spec" /><circle cx="74" cy="52" r="1.8" className="lp-spec" />
          <ellipse className="lp-lid" cx="68" cy="46" rx="21.5" ry="21.5" fill="url(#lp-eyesock)" />
        </g>
        <g className="lp-eye lp-eye2">
          <circle cx="132" cy="46" r="21" fill="url(#lp-eyesock)" className="lp-sock" />
          <circle cx="132" cy="46" r="14.5" fill="url(#lp-iris)" />
          <ellipse cx="132" cy="47" rx="10.5" ry="4.6" className="lp-pupil" />
          <circle cx="126.5" cy="40.5" r="4.2" className="lp-spec" /><circle cx="138" cy="52" r="1.8" className="lp-spec" />
          <ellipse className="lp-lid" cx="132" cy="46" rx="21.5" ry="21.5" fill="url(#lp-eyesock)" />
        </g>
      </g>
    </svg>
  );
}

/** The far shore at the top of the pond (one drawing per skin). */
export function FarBank({ skin }: { skin: string }) {
  if (skin === 'night') {
    return (
      <svg className="lp-far" viewBox="0 0 400 80" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <circle cx="322" cy="26" r="30" fill="#CFE3FF" opacity=".12" /><circle cx="322" cy="26" r="15" fill="#F2F7FF" /><circle cx="316" cy="22" r="3" fill="#C9D9F2" opacity=".6" /><circle cx="328" cy="31" r="2" fill="#C9D9F2" opacity=".5" />
        {[[40, 12], [88, 30], [140, 8], [200, 22], [250, 10], [372, 14], [20, 40], [170, 40]].map((s, k) => <circle key={k} cx={s[0]} cy={s[1]} r={k % 3 === 0 ? 1.4 : 0.9} fill="#fff" opacity=".8" />)}
        <path d="M0 80 L0 54 C30 46 52 50 80 46 C112 42 130 52 160 48 C200 44 230 54 270 50 C310 46 360 52 400 48 L400 80 Z" fill="#08132b" />
        <path d="M0 80 L0 62 C40 58 70 64 110 60 C160 55 200 64 250 60 C310 56 350 64 400 60 L400 80 Z" fill="#050c1f" />
        {[18, 44, 70, 104, 150, 236, 286, 340, 372].map((x, k) => <g key={k}><path d={`M${x} 80 L${x} ${44 - (k % 4) * 5}`} stroke="#050c1f" strokeWidth="2" /><ellipse cx={x} cy={42 - (k % 4) * 5} rx="2.6" ry="6.5" fill="#050c1f" /></g>)}
      </svg>
    );
  }
  if (skin === 'scifi') {
    return (
      <svg className="lp-far" viewBox="0 0 400 80" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <defs><radialGradient id="lp-planet" cx="35%" cy="32%" r="75%"><stop offset="0" stopColor="#FF9BE6" /><stop offset=".55" stopColor="#8A4DFF" /><stop offset="1" stopColor="#1B1052" /></radialGradient>
          <linearGradient id="lp-hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3DF5FF" stopOpacity="0" /><stop offset="1" stopColor="#3DF5FF" stopOpacity=".55" /></linearGradient></defs>
        {[[30, 10], [74, 26], [128, 8], [186, 20], [232, 6], [270, 30], [30, 38], [160, 36], [388, 36]].map((s, k) => <circle key={k} cx={s[0]} cy={s[1]} r={k % 3 === 0 ? 1.3 : 0.8} fill="#BFF8FF" opacity=".85" />)}
        <g className="lp-planet"><ellipse cx="318" cy="30" rx="38" ry="8.5" fill="none" stroke="#9FF" strokeOpacity=".35" strokeWidth="2.2" transform="rotate(-14 318 30)" /><circle cx="318" cy="30" r="19" fill="url(#lp-planet)" /><path d="M280 34 Q318 44 356 24" fill="none" stroke="#C9FFFF" strokeOpacity=".7" strokeWidth="2.2" transform="rotate(-14 318 30)" strokeDasharray="38 200" strokeDashoffset="-60" /></g>
        <rect x="0" y="52" width="400" height="28" fill="url(#lp-hz)" />
        {[[14, 30, 9], [30, 18, 7], [44, 38, 8], [64, 24, 10], [92, 34, 7], [118, 14, 6], [136, 30, 9], [168, 40, 8], [214, 28, 7], [236, 12, 6], [256, 36, 10], [346, 30, 8], [370, 20, 7], [388, 36, 9]].map((b, k) => (
          <g key={k}><rect x={b[0]} y={80 - b[1] - 22} width={b[2]} height={b[1] + 22} fill="#06122a" stroke="#3DF5FF" strokeOpacity=".5" strokeWidth=".8" />
            {Array.from({ length: Math.min(5, Math.floor(b[1] / 8)) }).map((_, j) => <rect key={j} x={b[0] + 2 + (j % 2) * 3} y={80 - b[1] - 18 + j * 8} width="2" height="2.6" fill={j % 3 ? '#3DF5FF' : '#FF4FD8'} opacity=".9" />)}</g>
        ))}
        <path d="M118 8 L118 14" stroke="#3DF5FF" strokeWidth="1.2" /><path d="M236 -2 L236 12" stroke="#FF4FD8" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg className="lp-far" viewBox="0 0 400 80" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path d="M0 80 L0 46 C40 30 70 42 110 36 C150 30 190 44 230 38 C280 30 330 44 400 34 L400 80 Z" fill="#8FB0A8" opacity=".55" />
      <path d="M0 80 L0 56 C20 40 36 50 56 44 C76 36 92 52 120 48 C150 44 160 56 196 50 C230 44 250 54 290 46 C330 38 350 52 400 46 L400 80 Z" fill="#5E8C80" opacity=".8" />
      {[[30, 52, 14], [84, 56, 12], [150, 54, 15], [214, 55, 12], [292, 52, 16], [356, 54, 13]].map((t, k) => <g key={k}><ellipse cx={t[0]} cy={t[1] - t[2] * 0.9} rx={t[2]} ry={t[2] * 1.05} fill="#3F6B5C" /><ellipse cx={t[0] - 3} cy={t[1] - t[2] * 1.1} rx={t[2] * 0.6} ry={t[2] * 0.6} fill="#4F7D6B" opacity=".8" /></g>)}
      <path d="M0 80 L0 64 C50 58 90 66 140 62 C200 57 250 66 310 61 C350 58 380 64 400 62 L400 80 Z" fill="#35604F" />
      {[10, 26, 52, 70, 120, 168, 250, 304, 338, 380].map((x, k) => <g key={k}><path d={`M${x} 80 Q${x + (k % 2 ? 3 : -3)} ${60 - (k % 3) * 4} ${x + (k % 2 ? 4 : -2)} ${44 - (k % 3) * 5}`} stroke="#2A4F40" strokeWidth="1.8" fill="none" /><ellipse cx={x + (k % 2 ? 4 : -2)} cy={44 - (k % 3) * 5} rx="2.6" ry="7" fill="#6B4A2E" /></g>)}
    </svg>
  );
}

/** A small dragonfly for the Rainy Pond skin (flies across now and then). */
export function Dragonfly() {
  return (
    <svg className="lp-dfsvg" viewBox="0 0 80 50" aria-hidden="true" focusable="false">
      <g className="lp-dw"><ellipse cx="34" cy="14" rx="20" ry="5" transform="rotate(-18 34 14)" /><ellipse cx="34" cy="36" rx="20" ry="5" transform="rotate(18 34 36)" /></g>
      <g className="lp-dw lp-dw2"><ellipse cx="46" cy="16" rx="18" ry="4.4" transform="rotate(-8 46 16)" /><ellipse cx="46" cy="34" rx="18" ry="4.4" transform="rotate(8 46 34)" /></g>
      <path d="M26 25 L74 25" stroke="#1E7A8C" strokeWidth="3.4" strokeLinecap="round" /><path d="M48 25 L74 25" stroke="#0F4F63" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="25" r="5" fill="#2FB5C9" /><circle cx="22" cy="23" r="1.6" fill="#fff" opacity=".8" />
    </svg>
  );
}
