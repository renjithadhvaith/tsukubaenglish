// @ts-nocheck -- checked by Learning Hub tests (build + Chromium); skip strict type rules for this UI file
/* 🏆 Trophy stickers: three original animated characters, drawn in SVG, in the style of Japanese キラキラ (holo) stickers.
     🥇 Kira the Crown Star  – a gold star in a crown, sunburst behind, rainbow foil sweeping across, winks, sparkles orbit.
     🥈 Comet Mochi          – a silver comet with a face, its tail waves, little stars twinkle behind it.
     🥉 Bronze Bounce Bear   – a bear face on a bronze medal that hops and squashes while confetti falls.
   Every sticker has a white die-cut edge, a game badge (the game's emoji) and a ribbon (1st / 2nd / 3rd).
   Design notes (skills in NEXT-CHAT-PROMPT.md): frontend-design → start from the subject (school sticker culture),
   UI UX Pro Max → reward gold + playful gamification, transitions.dev tokens → 500 ms emphasis, bounce easing, 40 ms stagger.
   Plain SVG + CSS (no library); animations stop for "reduce motion". */
import { useEffect, useId, useState } from 'react';
import { confetti } from './ui';
import { sfx } from '../lib/sfx';
import { Tsunagi, tsuSay } from './tsunagi'; /* v34: 🐻 Tsunagi presents the sticker */
import { fetchTop3, myTrophies, PLACE_NAME, funGameLabels, type Top, type Trophy } from '../lib/trophies';

const INK = '#1F2547';
const CUT: Record<number, any> = {
  1: <><path d={starPathS(100, 112, 78, 42)} /><path d="M62 42 L74 64 L100 36 L126 64 L138 42 L134 78 H66Z" /><rect x="44" y="178" width="112" height="30" rx="10" /><circle cx="164" cy="38" r="22" /></>,
  2: <><circle cx="116" cy="112" r="58" /><g fill="none" strokeWidth="30" strokeLinecap="round"><path d="M80 96 Q44 70 16 44" /><path d="M84 82 Q58 54 36 22" /><path d="M78 110 Q46 98 20 86" /></g><rect x="44" y="178" width="112" height="30" rx="10" /><circle cx="164" cy="38" r="22" /></>,
  3: <><circle cx="100" cy="122" r="62" /><path d="M64 20 H92 L104 66 H86Z M136 20 H108 L96 66 H114Z" /><rect x="44" y="178" width="112" height="30" rx="10" /><circle cx="164" cy="38" r="22" /></>,
};
function starPathS(cx: number, cy: number, R: number, r: number, n = 5) { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n; const rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return d + 'Z'; }
const starPath = (cx: number, cy: number, R: number, r: number, n = 5) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n; const rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return d + 'Z'; };
const spark = (x: number, y: number, s: number) => `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`;

export function TrophySticker({ place, emoji = '🎮', size = 160, still = false, locked = false, label }: { place: 1 | 2 | 3; emoji?: string; size?: number; still?: boolean; locked?: boolean; label?: string }) {
  const uid = 'ts' + useId().replace(/[^a-zA-Z0-9]/g, ''); const u = (n: string) => `${uid}${n}`;
  const ribbon = place === 1 ? ['#FF5D73', '#D93A55'] : place === 2 ? ['#5CA8FF', '#2F78D6'] : ['#7CD67E', '#3E9F48'];
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} className={'tr-st tr-p' + place + (still ? ' tr-still' : '') + (locked ? ' tr-locked' : '')} role="img" aria-label={label || `${PLACE_NAME[place]} trophy sticker`}>
      <defs>
        <linearGradient id={u('holo')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF8FB1" stopOpacity="0" /><stop offset=".35" stopColor="#FFE27A" stopOpacity=".0" /><stop offset=".45" stopColor="#7CF2D0" stopOpacity=".75" /><stop offset=".5" stopColor="#FFFFFF" stopOpacity=".95" /><stop offset=".55" stopColor="#9AB8FF" stopOpacity=".75" /><stop offset=".65" stopColor="#FF8FB1" stopOpacity="0" /><stop offset="1" stopColor="#FF8FB1" stopOpacity="0" />
          {!still && <animateTransform attributeName="gradientTransform" type="translate" values="-1 -1; 1 1; 1 1" keyTimes="0;0.6;1" dur="3.2s" repeatCount="indefinite" />}
        </linearGradient>
        <radialGradient id={u('gold')} cx=".38" cy=".3" r=".8"><stop offset="0" stopColor="#FFF6B0" /><stop offset=".45" stopColor="#FFD34D" /><stop offset="1" stopColor="#E59A12" /></radialGradient>
        <radialGradient id={u('silver')} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".5" stopColor="#DCE4EF" /><stop offset="1" stopColor="#9AA6BA" /></radialGradient>
        <radialGradient id={u('bronze')} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFD9B0" /><stop offset=".5" stopColor="#E59A5C" /><stop offset="1" stopColor="#A85A24" /></radialGradient>
        <clipPath id={u('clip')}>{place === 1 ? <path d={starPath(100, 112, 70, 36)} /> : place === 2 ? <circle cx="116" cy="112" r="50" /> : <circle cx="100" cy="122" r="54" />}</clipPath>
      </defs>
      <g>
        {/* soft shadow (a dark copy of the die-cut shape: much cheaper than an SVG filter on tablets) */}
        <g transform="translate(0 6)" fill="#1F2547" stroke="#1F2547" strokeWidth="14" strokeLinejoin="round" opacity=".22">{CUT[place]}</g>
        {/* white die-cut edge */}
        <g className="tr-cut" fill="#fff" stroke="#fff" strokeWidth="14" strokeLinejoin="round">
          {CUT[place]}
        </g>
        {place === 1 && <g>
          <g className="tr-spin" style={{ transformOrigin: '100px 112px' }}>{Array.from({ length: 16 }, (_, i) => <path key={i} d="M100 112 L105 44 L95 44Z" fill="#FFE27A" opacity=".55" transform={`rotate(${i * 22.5} 100 112)`} />)}</g>
          <g className="tr-bob"><path d={starPath(100, 112, 70, 36)} fill={`url(#${u('gold')})`} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            <rect x="0" y="0" width="200" height="220" fill={`url(#${u('holo')})`} clipPath={`url(#${u('clip')})`} opacity=".6" />
            <path d="M68 44 L78 64 L100 40 L122 64 L132 44 L128 76 H72Z" fill="#FFD34D" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" /><circle cx="100" cy="58" r="5" fill="#FF5D73" stroke={INK} strokeWidth="2" /><circle cx="80" cy="66" r="3.5" fill="#5CC8FF" /><circle cx="120" cy="66" r="3.5" fill="#7CF29B" />
            <ellipse cx="86" cy="112" rx="6" ry="8" fill={INK} /><circle cx="88" cy="109" r="2.2" fill="#fff" />
            <g className="tr-wink" style={{ transformOrigin: '114px 112px' }}><ellipse cx="114" cy="112" rx="6" ry="8" fill={INK} /><circle cx="116" cy="109" r="2.2" fill="#fff" /></g>
            <ellipse cx="76" cy="126" rx="7" ry="4" fill="#FF8FA0" opacity=".7" /><ellipse cx="124" cy="126" rx="7" ry="4" fill="#FF8FA0" opacity=".7" />
            <path d="M90 128 Q100 140 110 128" stroke={INK} strokeWidth="3.5" fill="#FF8FA0" strokeLinecap="round" /></g>
          <g className="tr-orbit" style={{ transformOrigin: '100px 112px' }}><path d={spark(100, 26, 9)} fill="#fff" /><path d={spark(184, 120, 7)} fill="#FFF6B0" /><path d={spark(22, 150, 8)} fill="#fff" /></g>
        </g>}
        {place === 2 && <g>
          <g className="tr-wave" style={{ transformOrigin: '84px 80px' }}>
            <path d="M80 96 Q44 70 16 44" stroke="#BFD8FF" strokeWidth="16" strokeLinecap="round" fill="none" /><path d="M84 82 Q58 54 36 22" stroke="#E6F0FF" strokeWidth="12" strokeLinecap="round" fill="none" /><path d="M78 110 Q46 98 20 86" stroke="#9EC3FF" strokeWidth="10" strokeLinecap="round" fill="none" />
          </g>
          <g className="tr-twinkle"><path d={spark(30, 64, 6)} fill="#fff" /><path d={spark(52, 34, 5)} fill="#FFF6B0" /><path d={spark(22, 108, 5)} fill="#fff" /></g>
          <g className="tr-bob"><circle cx="116" cy="112" r="50" fill={`url(#${u('silver')})`} stroke={INK} strokeWidth="4" />
            <rect x="0" y="0" width="200" height="220" fill={`url(#${u('holo')})`} clipPath={`url(#${u('clip')})`} opacity=".6" />
            <path d="M84 84 Q96 70 112 70" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" />
            <ellipse cx="104" cy="108" rx="7" ry="9" fill={INK} /><ellipse cx="132" cy="108" rx="7" ry="9" fill={INK} /><circle cx="106" cy="104" r="2.5" fill="#fff" /><circle cx="134" cy="104" r="2.5" fill="#fff" />
            <ellipse cx="94" cy="124" rx="7" ry="4" fill="#FF8FA0" opacity=".6" /><ellipse cx="142" cy="124" rx="7" ry="4" fill="#FF8FA0" opacity=".6" />
            <path d="M108 124 Q118 136 128 124 Z" fill="#FF6F8A" stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>
        </g>}
        {place === 3 && <g>
          <path d="M64 20 H92 L104 66 H86Z" fill="#5CA8FF" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" /><path d="M136 20 H108 L96 66 H114Z" fill="#FF5D73" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <g className="tr-fall">{['#FFD34D', '#FF8FB1', '#7CF29B', '#5CC8FF', '#B79CFF'].map((c, i) => <rect key={i} x={30 + i * 34} y="40" width="8" height="5" rx="1.5" fill={c} style={{ animationDelay: `${i * 0.37}s` }} />)}</g>
          <g className="tr-hop" style={{ transformOrigin: '100px 176px' }}><circle cx="100" cy="122" r="54" fill={`url(#${u('bronze')})`} stroke={INK} strokeWidth="4" />
            <circle cx="100" cy="122" r="44" fill="none" stroke="#FFE2C4" strokeWidth="3" strokeDasharray="4 6" opacity=".8" />
            <rect x="0" y="0" width="200" height="220" fill={`url(#${u('holo')})`} clipPath={`url(#${u('clip')})`} opacity=".6" />
            <circle cx="72" cy="94" r="12" fill="#C9763A" stroke={INK} strokeWidth="3" /><circle cx="128" cy="94" r="12" fill="#C9763A" stroke={INK} strokeWidth="3" /><circle cx="72" cy="94" r="5" fill="#FFC9A0" /><circle cx="128" cy="94" r="5" fill="#FFC9A0" />
            <circle cx="100" cy="122" r="32" fill="#D98A4C" stroke={INK} strokeWidth="3" />
            <ellipse cx="88" cy="116" rx="4.5" ry="6" fill={INK} /><ellipse cx="112" cy="116" rx="4.5" ry="6" fill={INK} /><circle cx="89.5" cy="113.5" r="1.6" fill="#fff" /><circle cx="113.5" cy="113.5" r="1.6" fill="#fff" />
            <ellipse cx="100" cy="132" rx="13" ry="10" fill="#FFE2C4" stroke={INK} strokeWidth="2.5" /><ellipse cx="100" cy="128" rx="5" ry="3.5" fill={INK} /><path d="M94 136 Q100 141 106 136" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" /></g>
        </g>}
        {/* ribbon + game badge */}
        <g className="tr-ribbon"><path d="M40 184 L28 194 L40 204 Z" fill={ribbon[1]} /><path d="M160 184 L172 194 L160 204 Z" fill={ribbon[1]} />
          <rect x="44" y="178" width="112" height="30" rx="9" fill={ribbon[0]} stroke={INK} strokeWidth="3.5" />
          <text x="100" y="200" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" stroke={INK} strokeWidth="4" paintOrder="stroke" fontFamily="Fredoka, Nunito, system-ui, sans-serif">{place === 1 ? '1st' : place === 2 ? '2nd' : '3rd'}</text></g>
        <g className="tr-badge" style={{ transformOrigin: '164px 38px' }}><circle cx="164" cy="38" r="18" fill="#fff" stroke={INK} strokeWidth="3.5" /><text x="164" y="46" textAnchor="middle" fontSize="20">{emoji}</text></g>
      </g>
      <style>{STICKER_CSS}</style>
    </svg>
  );
}

const STICKER_CSS = `
.tr-st{ overflow:visible; }
.tr-st .tr-spin{ animation:trSpin 14s linear infinite; }
.tr-st .tr-bob{ animation:trBob 2.4s ease-in-out infinite; }
.tr-st .tr-wink{ animation:trWink 3.6s ease-in-out infinite; }
.tr-st .tr-orbit{ animation:trSpin 6s linear infinite; }
.tr-st .tr-wave{ animation:trWave 1.6s ease-in-out infinite; }
.tr-st .tr-twinkle path{ animation:trTw 1.4s ease-in-out infinite; transform-box:fill-box; transform-origin:center; } .tr-st .tr-twinkle path:nth-child(2){ animation-delay:.45s; } .tr-st .tr-twinkle path:nth-child(3){ animation-delay:.9s; }
.tr-st .tr-hop{ animation:trHop 1.1s cubic-bezier(.34,1.36,.64,1) infinite; }
.tr-st .tr-fall rect{ animation:trFall 1.9s linear infinite; transform-box:fill-box; transform-origin:center; }
.tr-st .tr-badge{ animation:trBadge 3s ease-in-out infinite; }
.tr-st.tr-still *, .tr-st.tr-locked *{ animation:none!important; }
.tr-st.tr-locked{ filter:grayscale(1) brightness(1.15) opacity(.45); }
@keyframes trSpin{ to{ transform:rotate(360deg); } }
@keyframes trBob{ 50%{ transform:translateY(-5px) rotate(-2deg); } }
@keyframes trWink{ 0%,86%,100%{ transform:scaleY(1); } 90%,94%{ transform:scaleY(.12); } }
@keyframes trWave{ 50%{ transform:rotate(-7deg) translate(-3px,2px); } }
@keyframes trTw{ 50%{ transform:scale(.3); opacity:.4; } }
@keyframes trHop{ 0%,100%{ transform:translateY(0) scale(1.06,.94); } 45%{ transform:translateY(-12px) scale(.97,1.03); } }
@keyframes trFall{ 0%{ transform:translateY(-20px) rotate(0); opacity:0; } 15%{ opacity:1; } 100%{ transform:translateY(150px) rotate(540deg); opacity:0; } }
@keyframes trBadge{ 0%,80%,100%{ transform:rotate(0); } 85%{ transform:rotate(-14deg); } 90%{ transform:rotate(12deg); } 95%{ transform:rotate(-6deg); } }
@media (prefers-reduced-motion:reduce){ .tr-st *{ animation:none!important; } }
`;

/* ---------- 🎉 the reveal: a sticker peels in when you reach this week's top 3 ---------- */
export function TrophyReveal() {
  const [t, setT] = useState<any>(null);
  useEffect(() => { const f = (e: any) => { setT(e.detail); sfx.win(); confetti(160); setTimeout(() => tsuSay(`You won the ${PLACE_NAME[e.detail.place].toLowerCase()} sticker!`), 500); }; window.addEventListener('ua-trophy', f); return () => window.removeEventListener('ua-trophy', f); }, []);
  if (!t) return null;
  return (
    <div className="tr-reveal" role="dialog" aria-label="You won a trophy sticker" onClick={() => setT(null)}>
      <div className="tr-card" onClick={e => e.stopPropagation()}>
        <p className="tr-kicker">This week · {t.name}</p>
        <div className="tr-peel"><TrophySticker place={t.place} emoji={t.emoji} size={210} /></div>
        <Tsunagi pose="hero" size={92} mood="cheer" bubble={`You won the ${PLACE_NAME[t.place].toLowerCase()} sticker!`} className="tr-tsu" />
        <h2 className="tr-title">{t.place === 1 ? '🥇 You are No. 1!' : t.place === 2 ? '🥈 You are No. 2!' : '🥉 You are No. 3!'}</h2>
        <p className="tr-sub">{t.points} points · Top 3 in your grade this week. <span lang="ja">今週の学年トップ3！ステッカーをゲット！</span></p>
        <p className="u-small">Saved to your 🎒 account. See it in ⭐ Sticker Book on any tablet.</p>
        <div className="u-row"><button className="u-btn u-main" onClick={() => setT(null)}>🎉 Yay!</button><button className="u-btn" onClick={() => { setT(null); location.hash = '#/stickers'; }}>⭐ Sticker Book</button></div>
      </div>
      <style>{REVEAL_CSS}</style>
    </div>
  );
}
const REVEAL_CSS = `
.tr-reveal{ position:fixed; inset:0; z-index:1000; display:grid; place-items:center; padding:1rem; background:radial-gradient(circle at 50% 40%, rgba(255,226,122,.35), rgba(20,24,60,.72)); -webkit-backdrop-filter:blur(4px); backdrop-filter:blur(4px); animation:trIn 250ms cubic-bezier(.22,1,.36,1) both; }
.tr-card{ width:min(420px, 94vw); text-align:center; padding:1rem 1rem 1.1rem; border-radius:26px; background:linear-gradient(170deg,#FFFFFF,#FFF4D6); color:#1F2547; border:4px solid #1F2547; box-shadow:0 8px 0 #1F2547, 0 30px 60px -20px rgba(0,0,0,.6); animation:trCard 500ms cubic-bezier(.34,1.36,.64,1) both; }
.tr-kicker{ margin:0!important; font-weight:800; font-size:.9rem; opacity:.75; }
.tr-peel{ display:grid; place-items:center; perspective:700px; margin:.2rem 0; }
.tr-peel > svg{ animation:trPeel 900ms 150ms cubic-bezier(.34,1.36,.64,1) both; transform-origin:0% 100%; }
.tr-title{ margin:.1rem 0!important; font:900 clamp(1.5rem,6vw,2rem)/1.1 var(--u-display,"Fredoka",system-ui); }
.tr-sub{ margin:.2rem 0!important; font-weight:700; } .tr-sub [lang=ja]{ display:block; font-weight:600; font-size:.85em; opacity:.8; }
@keyframes trIn{ from{ opacity:0; } }
@keyframes trCard{ from{ transform:scale(.6) translateY(30px); opacity:0; } }
@keyframes trPeel{ 0%{ transform:rotateY(-95deg) rotateZ(-12deg) scale(.5); opacity:0; } 60%{ transform:rotateY(12deg) rotateZ(3deg) scale(1.06); opacity:1; } 100%{ transform:none; } }
@media (prefers-reduced-motion:reduce){ .tr-reveal, .tr-card, .tr-peel > svg{ animation:none!important; } }
`;

/* ---------- 🏆 this week's top 3 (Fun Zone page) ---------- */
export function WeekTop3({ game, grade, refresh = 0 }: { game: string; grade: string; refresh?: number }) {
  const [top, setTop] = useState<Top[] | null | undefined>(undefined);
  useEffect(() => { let on = true; setTop(undefined); fetchTop3(game, grade).then(r => on && setTop(r)); return () => { on = false; }; }, [game, grade, refresh]);
  if (top === undefined) return null;
  return (
    <div className="tr-week">
      <h3>🏆 This week’s top 3 <span className="u-small">(win an animated sticker!)</span></h3>
      {top === null ? <p className="u-small">🎒 <a href="#/account">Sign in</a> to win trophy stickers. The top 3 each week get one! <span lang="ja">サインインすると、今週のトップ3でステッカーがもらえるよ！</span></p>
        : top.length === 0 ? <p className="u-small">No scores this week yet. Be the first! <span lang="ja">今週はまだだれもいないよ！</span></p>
          : <><ol className="tr-list">{top.map(t => <li key={t.place} className={t.is_me ? 'me' : ''}><TrophySticker place={t.place as any} size={46} still /><b>{t.nickname}{t.is_me ? ' (you)' : ''}</b><span>{t.points}</span></li>)}</ol>
            {top.length < 3 && <p className="u-small">Stickers start when 3 players have played this game this week. Ask a friend to play! <span lang="ja">今週3人がプレイしたらステッカーがもらえるよ。</span></p>}</>}
      <style>{`.tr-week{ margin:.6rem auto; max-width:560px; padding:.5rem .8rem; border:3px solid var(--u-line); border-radius:16px; background:var(--u-card); color:var(--u-ink); }
.tr-week h3{ margin:.1rem 0 .3rem; font-size:1rem; } .tr-list{ list-style:none; margin:0; padding:0; display:grid; gap:.25rem; }
.tr-list li{ display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:.5rem; padding:.1rem .4rem; border-radius:12px; } .tr-list li.me{ background:#FFF4C2; color:#1F2547; }
.tr-list li span{ font-weight:900; font-variant-numeric:tabular-nums; }`}</style>
    </div>
  );
}

/* ---------- ⭐ Sticker Book shelf ---------- */
export function TrophyShelf() {
  const [list, setList] = useState<Trophy[] | null | undefined>(undefined); const [names, setNames] = useState<Record<string, { name: string; emoji: string }>>({});
  /* the Fun Zone registers its game names when it loads; since 15 Nov 2026 it loads on demand, so the shelf loads it here */
  useEffect(() => { let on = true; myTrophies().then(setList); setNames(funGameLabels()); void import('../games/funzone').then(() => { if (on) setNames({ ...funGameLabels() }); }).catch(() => undefined); return () => { on = false; }; }, []);
  if (list === undefined) return null;
  const n = (g: string) => names[g] || { name: g, emoji: '🎮' };
  return (
    <section className="tr-shelf">
      <h2>🏆 Trophy stickers <span className="u-small">Fun Zone · top 3 each week</span></h2>
      {list === null || list.length === 0 ? <div className="tr-teaser">
        {[1, 2, 3].map(p => <div key={p}><TrophySticker place={p as any} size={120} locked={list === null} /><span className="u-small">{PLACE_NAME[p]}</span></div>)}
        <p className="u-small">{list === null ? <>🎒 <a href="#/account">Sign in</a>, then get into this week’s top 3 in any 🎮 Fun Zone game to win one! <span lang="ja">サインインして、Fun Zoneで今週のトップ3に入るとゲット！</span></>
          : <>Get into this week’s top 3 in any 🎮 Fun Zone game to win one! <span lang="ja">Fun Zoneで今週のトップ3に入るとゲット！</span></>}</p>
      </div> : <div className="tr-grid">{list.map((t, i) => <figure key={i}><TrophySticker place={t.place as any} emoji={n(t.game).emoji} size={130} /><figcaption><b>{n(t.game).name}</b><br /><span className="u-small">{t.week} · {t.points} pts</span></figcaption></figure>)}</div>}
      <style>{`.tr-shelf{ margin:.4rem 0 1rem; padding:.7rem .9rem; border-radius:22px; border:3px solid var(--u-line); background:linear-gradient(160deg, var(--u-card), color-mix(in srgb, #FFE27A 18%, var(--u-card))); color:var(--u-ink); }
.tr-shelf h2{ margin:.1rem 0 .5rem; } .tr-teaser{ display:flex; flex-wrap:wrap; gap:.8rem; align-items:flex-end; justify-content:center; text-align:center; } .tr-teaser > div{ display:flex; flex-direction:column; align-items:center; } .tr-teaser p{ flex-basis:100%; margin:.2rem 0 0; }
.tr-grid{ display:grid; grid-template-columns:repeat(auto-fill, minmax(140px, 1fr)); gap:.6rem; } .tr-grid figure{ margin:0; text-align:center; } .tr-grid figcaption{ font-size:.9rem; }`}</style>
    </section>
  );
}
