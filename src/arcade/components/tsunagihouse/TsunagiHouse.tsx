// @ts-nocheck -- paper-art room (SVG builders), checked by the Learning Hub tests; three loose shapes per line read better than types
/* 🏠 Tsunagi's House (2026-11-09) — the little farmhouse behind Mount Tsukuba, on the island (tap it twice).
   A cosy paper-cut room in the same collage look as 📖 Paper Peek Comics (games/paperart.tsx):
   - the big window looks out at Mount Tsukuba FROM THE BACK (north side): the higher, sharper Nyotai is on the LEFT
     from here, the rice terraces are in front, and now and then a purple dragon flies past
   - things to tap: Tsunagi, the cat, the clock, the lamp, the window, the mikan, the books, Renji's photo from Kerala,
     🪐 Tsunagi's photo of Planet Kizuna (opens her welcome video with music and her voice, Dec 2026)
     (each answers with its own sound and a short caption — no human voice, like the island creatures)
   - 📺 the TV: "Renji's English Show". Tap it, pick your grade, and Mr. Renji (the ALT from Kerala, India, drawn as in
     the comics) asks you questions from YOUR grade's quiz bank (data/esQuiz.ts + the teacher's questions, with the
     right wording from data/quizFix.ts). He reads each question with the voice pack (the tablet voice if a clip is
     missing) and cheers when you are right.
   - 🧸 Tsunagi himself (2026-11-10): every visit he is doing something different — one of 66 poses from Renjith's
     sheets (data/tsunagiPoses.ts), in its own place in the room, moving in its own way (hops, sways, a run in from
     the door, a peek round the shelf…), with a short English/Japanese line in a speech bubble and its own sound.
     A shuffle bag kept on the device makes every pose come once before any comes again. Tap him for something new;
     turn the lamp off and he gets sleepy, on again and he wakes up. Left alone he finds something else to do.
   ✕, Esc or "Back to the island" closes. 🎛️ Effects off / reduce motion: everything holds still. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { P, rr, blob, cut, C, Person } from '../../games/paperart';
import '../../games/papercomic.css';
import { HOUSE_LINES, TAP_SOUND, RENJI, SHOW_GRADES, showQuestions } from '../../data/houseShow';
import { refreshCustom } from '../../lib/quizbank';
import { say, speakLine, stopSpeech } from '../../lib/speech';
import { playCritter } from '../../lib/critters';
import { sfx, getQuiet } from '../../lib/sfx';
import { juiceOn } from '../../lib/juice';
import { useTsuSrc, tsuReady, tsuIsReady } from '../../lib/tsutint';
import { TSU_POSES, poseById, poseSrc, nextFromBag, RETIRED_POSES, type PoseCard } from '../../data/tsunagiPoses';
import { useLocks } from '../../lib/locks';
import { partbVisible, usePartBFlags } from '../../lib/partbVis';
import { useStudentPreview } from '../../lib/view';
import { LockOverlay } from '../shell'; /* 🔒 the TV can be locked by the teacher (Nov 2026) */
import './tsunagihouse.css';

const still = () => { try { return !juiceOn() || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

/* ---------- the room ---------- */
const WOOD = '#7A4E2D', WOOD2 = '#5E3A20';
function Tatami() {
  const mats = [[0, 520, 300, 115], [300, 520, 300, 115], [600, 520, 300, 115], [900, 520, 300, 115], [0, 635, 450, 115], [450, 635, 300, 115], [750, 635, 450, 115]];
  return (<g>
    <P d={rr(-10, 515, 1220, 245, 0, 70100, 0.3)} c="#CFC88C" />
    {mats.map(([x, y, w, h], i) => <g key={i}>
      <P d={rr(x + 3, y + 3, w - 6, h - 6, 2, 70110 + i, 0.4)} c={i % 2 ? '#D8D196' : '#D2CB8D'} />
      <path d={`M${x + 4} ${y + 4}H${x + w - 4}`} stroke="#3F5E3A" strokeWidth={5} opacity={0.75} />
      <path d={`M${x + 4} ${y + h - 4}H${x + w - 4}`} stroke="#3F5E3A" strokeWidth={5} opacity={0.75} />
      {Array.from({ length: Math.floor(w / 26) }, (_, k) => <path key={k} d={`M${x + 14 + k * 26} ${y + 12}V${y + h - 12}`} stroke="#B9B277" strokeWidth={1} opacity={0.5} />)}
    </g>)}
  </g>);
}
function Wall() {
  return (<g>
    <rect x={0} y={0} width={1200} height={525} fill="#F4E4C9" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 197) % 1200} cy={40 + ((i * 89) % 470)} r={1.6 + (i % 3)} fill="#E6D2AE" opacity={0.6} />)}
    <P d={rr(-10, -10, 1220, 44, 0, 70200, 0.4)} c={WOOD} sh />
    <P d={rr(-10, 498, 1220, 26, 0, 70201, 0.4)} c={WOOD2} sh />
    <P d={rr(-6, 0, 34, 520, 0, 70202, 0.4)} c={WOOD} sh />
    <P d={rr(1172, 0, 34, 520, 0, 70203, 0.4)} c={WOOD} sh />
    <P d={rr(620, 30, 22, 470, 0, 70204, 0.4)} c={WOOD} sh />
  </g>);
}
/** Mount Tsukuba seen from behind (north): Nyotai, the higher sharp top, is on the LEFT from here */
function WindowView({ calm, onTap, night }) {
  return (<g className="th-tap" role="button" tabIndex={0} aria-label="The window: Mount Tsukuba" onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())}>
    <defs>
      <clipPath id="th-win"><rect x={80} y={70} width={520} height={360} rx={4} /></clipPath>
      <linearGradient id="th-sky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={night ? '#24366F' : '#8ECDF0'} /><stop offset="1" stopColor={night ? '#7F78B8' : '#E8F5FB'} />
      </linearGradient>
    </defs>
    <g clipPath="url(#th-win)">
      <rect x={80} y={70} width={520} height={360} fill="url(#th-sky)" />
      {night ? <circle cx={520} cy={120} r={22} fill="#FFF6D6" /> : <circle cx={520} cy={120} r={24} fill={C.yellow} />}
      <g className={calm ? '' : 'th-drift'}><P d={blob(180, 120, 46, 14, 70300)} c="#FFFFFF" /><P d={blob(215, 110, 30, 14, 70301)} c="#FFFFFF" /></g>
      <g className={calm ? '' : 'th-drift2'}><P d={blob(420, 160, 38, 11, 70302)} c="#FFFFFF" /></g>
      {/* the mountain (violet 紫峰) on its green lower slopes */}
      <P d={cut([[60, 380], [170, 300], [235, 205], [262, 190], [292, 222], [340, 262], [372, 248], [410, 225], [440, 235], [500, 300], [640, 380]], 70310, 0.6)} c={C.tsukuba} sh />
      <P d={cut([[60, 395], [180, 330], [330, 315], [480, 330], [640, 395]], 70311, 0.8)} c={C.green2} />
      {/* rice terraces in front, the same ones as on the island */}
      {[0, 1, 2, 3].map((i) => <P key={i} d={cut([[60, 360 + i * 22], [640, 352 + i * 22], [640, 382 + i * 22], [60, 390 + i * 22]], 70320 + i, 0.4)} c={['#A6DC83', '#8FD6DC', '#F0D06A', '#A6DC83'][i]} />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M60 ${383 + i * 22}L640 ${375 + i * 22}`} stroke="#C9A06F" strokeWidth={3} />)}
      {/* a small purple dragon crosses now and then */}
      {!calm && <g className="th-dragon"><MiniDragon x={700} y={150} /></g>}
    </g>
    {/* frame + shoji panels slid open at the sides */}
    <rect x={80} y={70} width={520} height={360} fill="none" stroke={WOOD} strokeWidth={12} />
    <path d="M340 70V430M80 250H600" stroke={WOOD} strokeWidth={6} opacity={0.9} />
    {[46, 600].map((sx, k) => <g key={k}>
      <P d={rr(sx, 60, 52, 380, 2, 70330 + k, 0.4)} c="#FBF6EC" sh />
      {[0, 1, 2, 3, 4, 5].map((r) => <path key={r} d={`M${sx} ${60 + r * 63}H${sx + 52}`} stroke="#B98A57" strokeWidth={2} />)}
      <path d={`M${sx + 26} 60V440`} stroke="#B98A57" strokeWidth={2} />
    </g>)}
  </g>);
}
function MiniDragon({ x, y }) {
  return (<g transform={`translate(${x} ${y}) scale(-1 1)`}>
    <P d={cut([[-60, 6], [-30, -6], [0, 4], [30, -4], [50, 2], [30, 10], [0, 14], [-30, 6]], 70400, 0.4)} c="#9B7FE0" />
    <P d={cut([[-8, 0], [6, -26], [16, -2]], 70401, 0.3)} c="#C9B6F2" />
    <P d={blob(58, -2, 12, 9, 70402)} c="#A88BE8" />
    <circle cx={62} cy={-4} r={2} fill="#231915" />
    <path d="M52 -10l-3 -8M58 -11l1 -8" stroke="#F2E4C4" strokeWidth={3} strokeLinecap="round" />
  </g>);
}
function Clock({ onTap, calm }) {
  return (<g className="th-tap" role="button" tabIndex={0} aria-label="The clock" onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())}>
    <P d={blob(700, 300, 40, 40, 70500, 0.02)} c={WOOD} sh />
    <P d={blob(700, 300, 32, 32, 70501, 0.02)} c="#FBF6EC" />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={700 + Math.sin(a) * 25} cy={300 - Math.cos(a) * 25} r={2} fill="#3B2A1E" />; })}
    <path d="M700 300L700 282" stroke="#2B2320" strokeWidth={4} strokeLinecap="round" />
    <path d="M700 300L714 306" stroke="#2B2320" strokeWidth={3} strokeLinecap="round" />
    <g className={calm ? '' : 'th-tick'} style={{ transformOrigin: '700px 300px' }}><path d="M700 304L700 276" stroke={C.red} strokeWidth={1.6} strokeLinecap="round" /></g>
    <circle cx={700} cy={300} r={3} fill={C.red} />
  </g>);
}
function AbcPoster() {
  return (<g>
    <P d={rr(660, 80, 96, 150, 3, 70600, 0.5)} c="#FFFFFF" sh />
    <text x={708} y={112} textAnchor="middle" fontSize={22} fontWeight={800} fill={C.blue} fontFamily="Fredoka, Nunito, sans-serif">ABC</text>
    {['A 🍎', 'B 🐻', 'C 🐱'].map((t, i) => <text key={i} x={708} y={145 + i * 26} textAnchor="middle" fontSize={17} fontWeight={700} fill="#3B2A1E" fontFamily="Fredoka, Nunito, sans-serif">{t}</text>)}
    <circle cx={672} cy={88} r={4} fill={C.red} /><circle cx={744} cy={88} r={4} fill={C.blue} />
  </g>);
}
/** Mr. Renji's photo of Kerala: coconut palms, the backwaters and a kettuvallam (houseboat) */
function KeralaPhoto({ onTap }) {
  return (<g className="th-tap" role="button" tabIndex={0} aria-label="A photo of Kerala from Mr. Renji" onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())} transform="rotate(3 1090 140)">
    <P d={rr(1020, 70, 140, 120, 3, 70700, 0.5)} c="#FFFFFF" sh />
    <rect x={1030} y={80} width={120} height={84} fill="#9FD8E8" />
    <rect x={1030} y={138} width={120} height={26} fill="#3B9AB8" />
    <Palm x={1048} y={140} s={0.55} />
    <Palm x={1132} y={142} s={0.45} flip />
    <path d="M1072 146h46l-6 8h-34z" fill="#8A5A36" /><path d="M1078 146q17 -14 34 0" fill="#D9B77E" />
    <text x={1090} y={182} textAnchor="middle" fontSize={13} fontWeight={800} fill="#3B2A1E" fontFamily="Fredoka, Nunito, sans-serif">Kerala ♡ Renji</text>
  </g>);
}
/** 🪐 Tsunagi's photo of her home, Planet Kizuna (Dec 2026, made in Google Flow): tap it to watch the welcome video */
const PLANET = '/tsunagi/kizuna/';
function PlanetPhoto({ onTap }) {
  return (<g className="th-tap" role="button" tabIndex={0} aria-label="Tsunagi's photo of her home, Planet Kizuna. Tap to watch the video." data-testid="house-planet-photo" onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())} transform="rotate(-4 1124 248)">
    <P d={rr(1062, 200, 124, 98, 3, 70720, 0.5)} c="#FFFFFF" sh />
    <image href={PLANET + 'home-planet-thumb.webp'} x={1069} y={206} width={110} height={62} preserveAspectRatio="xMidYMid slice" />
    <circle cx={1124} cy={237} r={13} fill="#1F2547" opacity={0.55} /><path d="M1119 230l12 7l-12 7z" fill="#FFFFFF" />
    <text x={1124} y={287} textAnchor="middle" fontSize={12} fontWeight={800} fill="#3B2A1E" fontFamily="Fredoka, Nunito, sans-serif">Planet Kizuna ✨</text>
  </g>);
}
const PLANET_HELLO = { en: 'Hi! Welcome to Planet Kizuna!', ja: 'やあ！きずな星へようこそ！' };
/** the welcome video, big: loops quietly (no sound of its own), with the music and Tsunagi's Kokoro voice line.
    Music: on by default, 🔇 remembers the choice on this device; Classroom quiet plays it softly. Reduced motion: the still photo. */
function HomePlanet({ onClose, calm }) {
  const music = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(() => { try { return localStorage.getItem('ua.house.planetMusic') !== '0'; } catch { return true; } });
  const close = useRef<HTMLButtonElement | null>(null);
  const level = () => (getQuiet() ? 0.22 : 0.5);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const t = window.setTimeout(() => say(PLANET_HELLO.en), 500);
    return () => { clearTimeout(t); stopSpeech(); try { music.current?.pause(); } catch { /* ignore */ } };
  }, []);
  useEffect(() => {
    const a = music.current; if (!a) return undefined;
    try { localStorage.setItem('ua.house.planetMusic', on ? '1' : '0'); } catch { /* ignore */ }
    if (!on) { a.pause(); return undefined; }
    a.volume = level() * 0.45; /* softer while Tsunagi speaks, then up */
    const p = a.play(); if (p && p.catch) p.catch(() => { /* needs a tap first */ });
    const up = window.setTimeout(() => { try { a.volume = level(); } catch { /* ignore */ } }, 3200);
    return () => clearTimeout(up);
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  return (<div className="th-show th-planet" role="dialog" aria-modal="true" aria-label="Planet Kizuna, Tsunagi's home">
    <div className="th-pset">
      <div className="th-pscreen">
        {calm
          ? <img src={PLANET + 'home-planet.webp'} alt="Tsunagi waving at her blue house on Planet Kizuna" />
          : <video src={PLANET + 'home-planet.mp4'} poster={PLANET + 'home-planet.webp'} autoPlay muted loop playsInline aria-label="Tsunagi waves hello at her blue house on Planet Kizuna" />}
      </div>
      <audio ref={music} src={PLANET + 'home-planet-music.mp3'} loop preload="auto" />
      <div className="th-say"><b>{PLANET_HELLO.en}</b><span lang="ja">{PLANET_HELLO.ja}</span></div>
      <div className="th-knobs">
        <button type="button" className="u-btn" onClick={() => say(PLANET_HELLO.en)}>🔊 Hear Tsunagi</button>
        <button type="button" className="u-btn" aria-pressed={on} onClick={() => setOn(v => !v)}>{on ? '🎵 Music on' : '🔇 Music off'}</button>
        <button ref={close} type="button" className="u-btn u-main" data-testid="house-planet-close" onClick={onClose}>✕ Back to my room</button>
      </div>
    </div>
  </div>);
}
function Palm({ x, y, s = 1, flip = false }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M0 0Q-6 -40 6 -78" stroke="#8A5A36" strokeWidth={7} fill="none" strokeLinecap="round" />
    {[-150, -110, -60, -20, 20].map((a, i) => <path key={i} d={`M6 -78q${Math.cos((a * Math.PI) / 180) * 26} ${Math.sin((a * Math.PI) / 180) * 18 - 8} ${Math.cos((a * Math.PI) / 180) * 42} ${Math.sin((a * Math.PI) / 180) * 26 + 10}`} stroke="#3F8F4A" strokeWidth={6} fill="none" strokeLinecap="round" />)}
    <circle cx={4} cy={-74} r={4} fill="#8A5A36" /><circle cx={10} cy={-72} r={4} fill="#8A5A36" />
  </g>);
}
function Lamp({ on, onTap }) {
  return (<g className="th-tap" role="button" tabIndex={0} aria-label={on ? 'The lamp (on)' : 'The lamp (off)'} onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())}>
    <path d="M880 34V96" stroke="#3B2A1E" strokeWidth={3} />
    {on && <circle cx={880} cy={130} r={70} fill="#FFE9A8" opacity={0.35} />}
    <P d={cut([[848, 96], [912, 96], [930, 150], [830, 150]], 70800, 0.4)} c={on ? '#FFE9A8' : '#E8DCC0'} sh />
    {[0, 1, 2].map((i) => <path key={i} d={`M${846 + i * 2} ${110 + i * 14}H${914 - i * 2}`} stroke="#C9A06F" strokeWidth={1.5} opacity={0.7} />)}
  </g>);
}
function Books({ onTap }) {
  const cols = [C.red, C.blue, C.yellow, C.green, '#9B7FE0', C.orange, C.navy, C.pink2];
  return (<g className="th-tap" role="button" tabIndex={0} aria-label="The bookshelf" onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())}>
    <P d={rr(1086, 300, 96, 222, 3, 70900, 0.4)} c={WOOD2} sh />
    {[0, 1, 2].map((r) => <g key={r}>
      <P d={rr(1092, 310 + r * 70, 84, 60, 2, 70910 + r, 0.3)} c="#4A2D18" />
      {[0, 1, 2, 3, 4].map((k) => <P key={k} d={rr(1096 + k * 16, 318 + r * 70 + (k % 2) * 6, 13, 52 - (k % 2) * 6, 2, 70920 + r * 5 + k, 0.3)} c={cols[(r * 3 + k) % cols.length]} />)}
    </g>)}
  </g>);
}
function Plant() {
  return (<g>
    <P d={rr(36, 470, 54, 50, 6, 71000, 0.5)} c={C.orange} sh />
    {[-40, -15, 10, 35].map((a, i) => <P key={i} d={blob(63 + a * 0.6, 430 - Math.abs(a) * 0.3, 14, 30, 71010 + i)} c={i % 2 ? C.leaf : C.leaf2} />)}
  </g>);
}
function Kotatsu({ onMikan, onDiary, showDiary, calm }) {
  return (<g>
    <P d={cut([[240, 585], [640, 585], [672, 690], [208, 690]], 71100, 0.6)} c="#C9543F" sh />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${255 + i * 44} 590L${238 + i * 48} 686`} stroke="#E8C06A" strokeWidth={4} opacity={0.6} />)}
    <P d={rr(226, 560, 428, 30, 6, 71101, 0.4)} c={WOOD} sh />
    {/* 📔 Tsunagi's Diary on the kotatsu */}
    {showDiary && (
      <g className="th-tap" role="button" tabIndex={0} aria-label="Tsunagi's Diary: tap to open" onClick={onDiary} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onDiary())}>
        <P d={rr(268, 536, 74, 30, 6, 71140, 0.35)} c="#7C6CF0" sh />
        <rect x={274} y={541} width={62} height={20} rx={4} fill="#FEF9C3" />
        <text x={305} y={556} textAnchor="middle" fontSize={14} fontWeight={800} fill="#16203F" fontFamily="Fredoka, Nunito, sans-serif">📔 Diary</text>
      </g>
    )}
    {/* mikan bowl */}
    <g className="th-tap" role="button" tabIndex={0} aria-label="Mikan oranges" onClick={onMikan} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onMikan())}>
      <P d={cut([[380, 548], [460, 548], [450, 566], [390, 566]], 71110, 0.3)} c="#2E6EA6" sh />
      {[[398, 538], [420, 532], [442, 538], [410, 524], [432, 524]].map(([x, y], i) => <g key={i}><P d={blob(x, y, 12, 11, 71120 + i)} c={C.orange} /><circle cx={x + 2} cy={y - 9} r={2} fill={C.leaf} /></g>)}
    </g>
    {/* tea */}
    <P d={rr(520, 534, 30, 28, 6, 71130, 0.4)} c="#FBF6EC" sh />
    <path d="M524 548H546" stroke={C.green2} strokeWidth={3} />
    {!calm && <g className="th-steam">{[0, 1].map((i) => <path key={i} d={`M${529 + i * 10} 528q-6 -10 0 -18q6 -8 0 -18`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.8} strokeLinecap="round" />)}</g>}
  </g>);
}
function Cat({ onTap, calm }) {
  return (<g className="th-tap" role="button" tabIndex={0} aria-label="Mikan the cat" onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())}>
    <P d={rr(70, 660, 130, 44, 12, 71200, 0.5)} c="#7FB6E0" sh />
    <g className={calm ? '' : 'th-breathe'} style={{ transformOrigin: '135px 668px' }}>
      <P d={blob(135, 652, 46, 24, 71201)} c={C.orange} sh />
      <P d={blob(100, 640, 20, 17, 71202)} c={C.orange} />
      <path d="M86 628l4 -14l8 10M106 624l6 -12l5 13" fill={C.orange} stroke={C.orange} strokeWidth={2} />
      <path d="M92 642q4 3 8 0M104 642q4 3 8 0" stroke="#2B2320" strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M170 660q26 -4 16 -22" stroke={C.orange} strokeWidth={9} fill="none" strokeLinecap="round" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${126 + i * 14} 634q4 8 0 16`} stroke="#D97A2E" strokeWidth={3} fill="none" />)}
    </g>
    {!calm && <text className="th-zzz" x={84} y={606} fontSize={20} fontWeight={800} fill="#5B6FA8" fontFamily="Fredoka, Nunito, sans-serif">z z</text>}
  </g>);
}
/** the TV: a retro set with rabbit-ear antennas; the small screen shows the show's title card */
function TV({ onTap, calm }) {
  return (<g className="th-tap th-tv" role="button" tabIndex={0} aria-label="The TV: Renji's English Show. Tap to watch." onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())}>
    <P d={rr(780, 470, 270, 52, 4, 71300, 0.4)} c={WOOD} sh />
    <path d="M880 330L846 266M950 330L990 262" stroke="#3B2A1E" strokeWidth={4} strokeLinecap="round" />
    <circle cx={846} cy={264} r={6} fill={C.red} /><circle cx={990} cy={260} r={6} fill={C.red} />
    <P d={rr(770, 326, 290, 150, 22, 71301, 0.4)} c="#F2C14E" sh />
    <defs><clipPath id="th-screen"><rect x={790} y={342} width={214} height={118} rx={14} /></clipPath></defs>
    <rect x={790} y={342} width={214} height={118} rx={14} fill="#2B2F3A" />
    <g clipPath="url(#th-screen)">
      <rect x={790} y={342} width={214} height={118} fill="#9FD8E8" />
      <rect x={790} y={420} width={214} height={40} fill="#3B9AB8" />
      <Palm x={812} y={430} s={0.6} /><Palm x={986} y={432} s={0.5} flip />
      <g transform="translate(897 470) scale(0.62)"><Person x={0} y={0} h={170} who="renji" armL={150} animL={calm ? undefined : 'pc-wave'} armR={-16} mouth="open" seed={71310} /></g>
      <rect x={790} y={342} width={214} height={22} fill="rgba(43,47,58,.75)" />
      <text x={897} y={358} textAnchor="middle" fontSize={13} fontWeight={800} fill="#FFFFFF" fontFamily="Fredoka, Nunito, sans-serif">Renji’s English Show</text>
      <circle cx={802} cy={353} r={4} fill={C.red} className={calm ? '' : 'th-live'} />
    </g>
    <circle cx={1030} cy={372} r={9} fill={WOOD2} /><circle cx={1030} cy={400} r={9} fill={WOOD2} />
    {[0, 1, 2].map((i) => <path key={i} d={`M1020 ${424 + i * 10}H1040`} stroke={WOOD2} strokeWidth={3} />)}
    {!calm && <g className="th-tapme"><P d={rr(842, 290, 110, 30, 14, 71320, 0.3)} c={C.red} /><text x={897} y={311} textAnchor="middle" fontSize={16} fontWeight={800} fill="#FFFFFF" fontFamily="Fredoka, Nunito, sans-serif">Tap me! 📺</text></g>}
  </g>);
}

/* ---------- 🧸 Tsunagi (a new pose every visit) ---------- */
/** where his feet go (room units) for each kind of place */
const SPOT = { kotatsu: [722, 708], front: [440, 746], floor: [318, 744], shelf: [1004, 736], edge: [0, 748] };
const ROOM_EDGE = 1200; /* 'edge': the picture's own door edge lines up with the right side of the room */
const TSU_H = 165; /* standing Tsunagi, in room units (the old hero picture was 160) */
const BAG_KEY = 'th-pose-bag';
const IDS = TSU_POSES.filter((p) => !RETIRED_POSES.has(p.id)).map((p) => p.id);
function drawFromBag(prefer?: string[]) {
  let saved = { bag: [], last: null };
  try { saved = { ...saved, ...JSON.parse(localStorage.getItem(BAG_KEY) || '{}') }; } catch { /* private mode: a fresh bag */ }
  let pick;
  if (prefer && prefer.length) {
    const ok = prefer.filter((x) => x !== saved.last);
    pick = ok[Math.floor(Math.random() * ok.length)] || prefer[0];
  } else {
    const r = nextFromBag(Array.isArray(saved.bag) ? saved.bag : [], IDS, saved.last);
    pick = r.pick; saved.bag = r.bag;
  }
  saved.last = pick;
  try { localStorage.setItem(BAG_KEY, JSON.stringify(saved)); } catch { /* ignore */ }
  return poseById(pick) || TSU_POSES[0];
}
/** the box of a pose in the room: picture position and size, plus where its head is (for the bubble) */
export function placePose(p: PoseCard) {
  const [cx, feet] = SPOT[p.spot] || SPOT.kotatsu;
  const u = TSU_H / p.fig;
  const x = p.spot === 'edge' ? ROOM_EDGE - p.x1 * u : cx - ((p.x0 + p.x1) / 2) * u, y = feet - p.foot * u;
  const mid = p.spot === 'edge' ? x + ((p.x0 + p.x1) / 2) * u : cx;
  return { x, y, w: p.w * u, h: p.h * u, cx: mid, feet, head: y + p.top * u };
}
function HouseTsunagi({ pose, n, calm, onTap }) {
  const b = placePose(pose);
  const src = useTsuSrc(poseSrc(pose.id)); /* 🎨 21 Nov 2026: the 🌓 skin's colour, like Home and the island */
  const enter = calm ? '' : pose.move === 'run' ? ' th-in-run' : pose.move === 'peek' ? ' th-in-peek' : ' th-in-pop';
  return (<g className="th-tap" role="button" tabIndex={0} aria-label={'Tsunagi: ' + pose.en} onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap())}>
    <ellipse cx={b.cx} cy={b.feet + 4} rx={Math.min(90, b.w * 0.36)} ry={11} fill="#3a2410" opacity={0.16} />
    <g key={n} className={'th-tsu' + enter}>
      <g className={calm ? '' : 'th-mv-' + pose.move}>
        {src && <image href={src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="xMidYMax meet" />}
      </g>
    </g>
  </g>);
}
function Bubble({ pose, n, calm }) {
  const b = placePose(pose);
  /* near a wall the bubble leans into the room, and its tail still points at his head */
  const bx = b.cx > 880 ? 84 : b.cx < 300 ? 18 : 50;
  const top = Math.max(b.head - 16, 70) / 7.5;
  return (<div key={n} className={'th-bubble' + (calm ? '' : ' th-bubble-in')} style={{ left: b.cx / 12 + '%', top: top + '%', '--bx': '-' + bx + '%', '--tail': bx + '%' }} aria-hidden="true">
    <b>{pose.en}</b><span lang="ja">{pose.ja}</span>
  </div>);
}

/* ---------- 📺 the show ---------- */
function Studio({ pose, calm }) {
  const happy = pose === 'great'; const oops = pose === 'nice';
  return (<svg className="th-studio" viewBox="0 0 400 210" aria-hidden="true">
    <defs><linearGradient id="th-st" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7FD0E8" /><stop offset="1" stopColor="#D8F2F7" /></linearGradient></defs>
    <rect width={400} height={210} fill="url(#th-st)" />
    <rect y={150} width={400} height={60} fill="#3B9AB8" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${20 + i * 140} ${170 + (i % 2) * 14}q20 -6 40 0`} stroke="#BFE8F2" strokeWidth={3} fill="none" />)}
    <Palm x={40} y={160} s={1} /><Palm x={362} y={162} s={0.9} flip />
    {/* the houseboat (kettuvallam) on the backwaters */}
    <path d="M250 168h84l-10 14h-64z" fill="#8A5A36" /><path d="M262 168q30 -26 60 0" fill="#D9B77E" />
    {/* Tsukuba far away, on the other side of the world */}
    <path d="M300 150l18 -22l10 8l12 -14l22 28z" fill={C.tsukuba2} opacity={0.6} />
    {/* Mr. Renji: both hands up to cheer when you are right, a friendly wave the rest of the time */}
    <g className={calm ? '' : 'pc-live'}>
      <Person x={180} y={204} h={172} who="renji" mouth={happy ? 'open' : oops ? 'o' : 'smile'}
        armL={150} animL={calm ? undefined : happy ? 'pc-cheer' : 'pc-wave'} armR={happy ? -150 : -20} animR={calm || !happy ? undefined : 'pc-cheer2'} seed={71400} />
    </g>
    <rect x={0} y={0} width={400} height={24} fill="rgba(178,49,41,.92)" />
    <text x={12} y={17} fontSize={13} fontWeight={800} fill="#FFFFFF" fontFamily="Fredoka, Nunito, sans-serif">📺 Renji’s English Show · Mr. Renji, from Kerala, India 🇮🇳</text>
    {happy && !calm && [0, 1, 2, 3, 4, 5].map((i) => <text key={i} className="th-pop" style={{ animationDelay: i * 0.08 + 's' }} x={60 + i * 55} y={60 + (i % 3) * 30} fontSize={26}>{['⭐', '🎉', '✨'][i % 3]}</text>)}
  </svg>);
}

function Show({ onClose, calm }) {
  const [gid, setGid] = useState<string | null>(null);
  const [q, setQ] = useState(null); const [opts, setOpts] = useState([]); const [pick, setPick] = useState(null);
  const [stars, setStars] = useState(0); const [asked, setAsked] = useState(0);
  const deck = useRef([]);
  const first = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { say(RENJI.hello); first.current?.focus({ preventScroll: true }); return () => stopSpeech(); }, []);
  const next = (g = gid) => {
    if (!g) return;
    if (!deck.current.length) deck.current = shuffle(showQuestions(g));
    const n = deck.current.pop(); if (!n) { setQ(null); return; }
    setQ(n); setOpts(shuffle([n.a, ...n.x.slice(0, 3)])); setPick(null); setAsked((k) => k + 1);
    say(n.q);
  };
  const choose = (o) => {
    if (pick || !q) return; setPick(o);
    if (o === q.a) { sfx.good(); setStars((s) => s + 1); say(RENJI.great); }
    else { sfx.bad(); speakLine(RENJI.nice, 0.85, { onEnd: () => say(q.a) }); }
  };
  const pose = !pick || !q ? 'talk' : pick === q.a ? 'great' : 'nice';
  return (<div className="th-show" role="dialog" aria-label="Renji's English Show">
    <div className="th-set">
      <div className="th-ant" aria-hidden="true"><i /><i /></div>
      <div className="th-screen">
        <Studio pose={pose} calm={calm} />
        <div className="th-say" role="status" aria-live="polite">
          {!gid && <><b>{RENJI.hello}</b><span lang="ja">こんにちは！インドのケララから来たレンジです。何年生かな？</span></>}
          {gid && q && <>
            {q.pic && <span className="th-pic" aria-hidden="true">{q.pic}</span>}
            <b>{q.q}</b>{q.ja && <span lang="ja">{q.ja}</span>}
            {pick && <em className={pick === q.a ? 'good' : 'bad'}>{pick === q.a ? '⭐ Great job! すごい！' : `Nice try! The answer is “${q.a}”. おしい！`}</em>}
          </>}
          {gid && !q && <b>That’s all for today! See you next time! また見てね！</b>}
        </div>
        {!gid && <div className="th-grades">{SHOW_GRADES.map((g, i) => (
          <button key={g.id} ref={i === 0 ? first : undefined} type="button" className="u-btn" onClick={() => { sfx.good?.(); setGid(g.id); deck.current = []; setStars(0); setAsked(0); next(g.id); }}>
            {g.en}<span lang="ja">{g.ja}</span></button>))}</div>}
        {gid && q && <div className="th-opts">{opts.map((o) => (
          <button key={o} type="button" className={'u-btn' + (pick ? (o === q.a ? ' good' : o === pick ? ' bad' : '') : '')} onClick={() => choose(o)} disabled={!!pick && o !== pick && o !== q.a}>{o}</button>))}</div>}
      </div>
      <div className="th-knobs">
        {gid && <span className="th-score">⭐ {stars} / {asked}</span>}
        {gid && q && pick && <button type="button" className="u-btn th-next" onClick={() => next()} autoFocus>Next question ▶</button>}
        {gid && <button type="button" className="u-btn" onClick={() => { stopSpeech(); setGid(null); setQ(null); setPick(null); say(RENJI.hello); }}>Change grade</button>}
        <button type="button" className="u-btn" onClick={onClose}>📺 Turn off</button>
      </div>
    </div>
  </div>);
}

export default function TsunagiHouse({ onClose }) {
  const calm = useMemo(() => still(), []);
  const [cap, setCap] = useState(HOUSE_LINES.intro);
  const [lamp, setLamp] = useState(true);
  const [tv, setTv] = useState(false);
  const [planet, setPlanet] = useState(false); const planetR = useRef(false); planetR.current = planet;
  const L = useLocks(); const [tvLock, setTvLock] = useState(false);
  const [dragon, setDragon] = useState(0);
  /* 🧸 what Tsunagi is doing: a fresh pose every visit (n restarts his moves when it changes) */
  const [scene, setScene] = useState(() => ({ pose: drawFromBag(), n: 0 }));
  const [bubble, setBubble] = useState(false);
  /* 🖼️ the scene whose picture is ready: Tsunagi and his bubble only show once his pose has downloaded, so the
     bubble can never float in an empty room on a slow connection */
  const [shown, setShown] = useState(() => (tsuIsReady(poseSrc(scene.pose.id)) ? 0 : -1));
  const bubT = useRef(0), idleT = useRef(0);
  const closeBtn = useRef<HTMLButtonElement | null>(null);
  const capT = useRef(0);
  const tvR = useRef(false); tvR.current = tv;
  /* once, when the door opens: knock knock, the newest teacher questions, no page scrolling behind */
  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
    void refreshCustom(); /* the teacher's newest questions for the show */
    void playCritter('knock');
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); if (tvR.current) { stopSpeech(); setTv(false); } else if (planetR.current) setPlanet(false); else onClose(); } };
    document.addEventListener('keydown', onKey);
    const root = document.documentElement; const old = root.style.overflow; root.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); root.style.overflow = old; stopSpeech(); clearTimeout(capT.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* 🧸 a new scene: sound, bubble for a while, and if nobody taps him he finds something else to do */
  const showScene = (pose, cap = false) => {
    setScene((s) => ({ pose, n: s.n + 1 }));
    if (cap) { setCap({ en: pose.en, ja: pose.ja }); clearTimeout(capT.current); capT.current = window.setTimeout(() => setCap(HOUSE_LINES.tv), 7000); }
  };
  useEffect(() => { let on = true; void tsuReady(poseSrc(scene.pose.id)).then(() => { if (on) setShown(scene.n); }); return () => { on = false; }; }, [scene.n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (shown !== scene.n) return undefined;
    const first = scene.n === 0;
    const sayT = window.setTimeout(() => { if (!tvR.current && !planetR.current) void playCritter(scene.pose.sound); setBubble(true); }, first ? 1300 : calm ? 0 : 450);
    clearTimeout(bubT.current); bubT.current = window.setTimeout(() => setBubble(false), (first ? 1300 : 450) + 6500);
    clearTimeout(idleT.current);
    if (!calm) idleT.current = window.setTimeout(() => { if (!tvR.current && !planetR.current) showScene(drawFromBag()); }, 26000);
    return () => clearTimeout(sayT);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.n, shown]);
  useEffect(() => () => { clearTimeout(bubT.current); clearTimeout(idleT.current); }, []);
  const tapTsunagi = () => { void playCritter('boing'); setBubble(false); showScene(drawFromBag(), true); };
  const tap = (k) => () => {
    if (TAP_SOUND[k]) void playCritter(TAP_SOUND[k]);
    if (k === 'lamp') {
      /* lights off: Tsunagi gets sleepy; lights on: he wakes up */
      const dark = lamp; setLamp(!lamp);
      const ids = TSU_POSES.filter((p) => (dark ? p.isle.includes('nap') || p.isle.includes('sleep') || p.id === '010-sleeping-in-bed' : p.isle.includes('wake'))).map((p) => p.id);
      window.setTimeout(() => showScene(drawFromBag(ids)), 500);
    }
    if (k === 'window') setDragon((n) => n + 1);
    setCap(HOUSE_LINES[k]); clearTimeout(capT.current);
    capT.current = window.setTimeout(() => setCap(HOUSE_LINES.tv), 6000);
  };
  const openDiary = () => {
    void playCritter('page');
    setCap(HOUSE_LINES.diary);
    void import('../../games/tsunagidiary').then(m => m.openTsunagiDiary());
  };
  const pv = useStudentPreview();
  usePartBFlags();
  const diaryAllowed = partbVisible('diary', L || { teacher: false }, pv);
  return (<div className={'th' + (calm ? ' th-calm' : '')} role="dialog" aria-modal="true" aria-label="Tsunagi's House">
    <div className="th-top">
      <h2 className="th-title">🏠 Tsunagi’s House <span lang="ja">ツナギの家</span></h2>
      <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
        {diaryAllowed && (
          <button type="button" className="u-btn u-main" data-testid="house-open-diary" onClick={openDiary}>
            📔 Tsunagi’s Diary
          </button>
        )}
        <button ref={closeBtn} type="button" className="u-btn th-close" onClick={onClose} aria-label="Back to the island">✕ <span>Back</span></button>
      </div>
    </div>
    <div className={'th-room' + (calm ? '' : ' pc-live')}>
      <svg viewBox="0 0 1200 750" className="th-svg" role="group" aria-label="Tsunagi's room">
        <Wall />
        <WindowView calm={calm} night={!lamp} onTap={tap('window')} key={'w' + dragon} />
        <AbcPoster />
        <Clock calm={calm} onTap={tap('clock')} />
        <KeralaPhoto onTap={tap('photo')} />
        <PlanetPhoto onTap={() => { tap('planet')(); setPlanet(true); }} />
        <Lamp on={lamp} onTap={tap('lamp')} />
        <Books onTap={tap('books')} />
        <Tatami />
        <Plant />
        <TV calm={calm} onTap={() => { if (L && !L.isOpen('xtra.tv')) { setTvLock(true); return; } void playCritter('switch'); setTv(true); }} />
        <Kotatsu calm={calm} onMikan={tap('mikan')} onDiary={openDiary} showDiary={diaryAllowed} />
        <Cat calm={calm} onTap={tap('cat')} />
        {scene.pose.spot === 'kotatsu' && <P d={rr(650, 690, 140, 26, 10, 71500, 0.4)} c="#7FB6E0" sh />}
        {shown === scene.n && <HouseTsunagi pose={scene.pose} n={scene.n} calm={calm} onTap={tapTsunagi} />}
        {!lamp && <rect width={1200} height={750} fill="#0E1640" opacity={0.28} pointerEvents="none" />}
      </svg>
      {bubble && !planet && shown === scene.n && <Bubble pose={scene.pose} n={scene.n} calm={calm} />}
    </div>
    <div className="th-cap" role="status" aria-live="polite"><b>{cap.en}</b><span lang="ja">{cap.ja}</span></div>
    {planet && <HomePlanet calm={calm} onClose={() => { stopSpeech(); setPlanet(false); }} />}
    {tv && <Show calm={calm} onClose={() => { stopSpeech(); setTv(false); }} />}
    {tvLock && <LockOverlay id="xtra.tv" onOpen={() => { setTvLock(false); void playCritter('switch'); setTv(true); }} onClose={() => setTvLock(false)} />}
  </div>);
}
