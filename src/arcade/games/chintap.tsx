// @ts-nocheck -- checked by chintap.test.tsx; skip strict type rules like the other game files
/* 🚀 Chin-Tap Rocket (Dec 2026, Renjith's idea): the touchscreen becomes a physical beat counter.
   The tablet lies flat; the child hovers the chin just above the big red button and says the word.
   Each beat (syllable) the jaw drops → the chin touches the button once. "cat" = ONE tap → the rocket flies.
   "cat-to" (katakana キャット) = two taps → SYSTEM OVERLOAD, the rocket bursts into fireworks with a goofy sound.
   Long words need one tap per beat: bas·ket·ball = 3. Too few taps = the engine fizzles.
   Words come from the unit (syllables from data/phonics.ts), with extra katakana-trap words for every grade.
   👆 Finger mode for the TV / laptop (tap the button or press Space on each beat). No camera, no microphone. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { syllables, KATAKANA, moraCount, ghostRisk } from '../lib/syllables';
import { vpPrefetch, vpWarm } from '../lib/voicepack';
import { HelpMeButton } from '../components/HelpMe';
import './chintap.css';

const ROUNDS = 8;
const QUIET_MS = 950; // after the last lift, this long with no tap = the word is finished
const PLANETS = ['🌍', '🌙', '🔴', '🪐', '🌟', '☄️', '🌌', '👽', '🏆'];
/* extra words for every grade: one-beat words that katakana stretches, and a few longer ones */
export const TRAP_WORDS = ['cat', 'dog', 'desk', 'milk', 'bed', 'bus', 'cake', 'test', 'bag', 'cup', 'pink', 'black', 'school', 'sport', 'drink', 'friend', 'tennis', 'apple', 'pencil', 'basketball', 'banana', 'chocolate', 'Europe', 'country'];

function shuffle<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/** pick the round words: unit words first (clear syllables, 1–3 beats), half of them one-beat katakana traps */
export function pickWords(pool: { w: string }[] = [], n = ROUNDS) {
  const ok = (w: string) => { if (!/^[A-Za-z]+$/.test(w)) return null; const s = syllables(w); return s && s.src !== 'rule' && s.n >= 1 && s.n <= 3 ? s : null; };
  const seen = new Set<string>(); const cand: { w: string; n: number; parts: string[]; trap: boolean }[] = [];
  const addW = (w: string) => { const k = w.toLowerCase(); if (seen.has(k)) return; const s = ok(w); if (!s) return; seen.add(k); cand.push({ w, n: s.n, parts: s.parts, trap: s.n === 1 && (ghostRisk(w) || !!KATAKANA[k]) }); };
  shuffle(pool.map(p => p.w)).forEach(addW);
  const unit = cand.slice(); shuffle(TRAP_WORDS).forEach(addW);
  const traps = shuffle(cand.filter(c => c.trap)), longs = shuffle(cand.filter(c => c.n > 1)), unitFirst = (a: typeof cand) => [...a.filter(c => unit.includes(c)), ...a.filter(c => !unit.includes(c))];
  const out: typeof cand = []; const A = unitFirst(traps), B = unitFirst(longs);
  while (out.length < n && (A.length || B.length)) { const src = (out.length % 3 === 2 && B.length) || !A.length ? B : A; const x = src.shift()!; if (!out.includes(x)) out.push(x); }
  return out;
}
/** judge a word: exactly one tap per beat */
export const judge = (taps: number, beats: number): 'ok' | 'over' | 'under' => (taps === beats ? 'ok' : taps > beats ? 'over' : 'under');

export function ChinTap({ ctx }: { ctx: GameCtx }) {
  const words = useMemo(() => pickWords(ctx.pool?.length ? ctx.pool : ctx.all), [ctx]);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [mode, setMode] = useState<'chin' | 'finger'>(() => store.get('ct.mode', ctx.tv ? 'finger' : 'chin'));
  const [i, setI] = useState(0); const [score, setScore] = useState(0);
  const [taps, setTaps] = useState(0); const [down, setDown] = useState(false); const [res, setRes] = useState<null | 'ok' | 'over' | 'under'>(null);
  const tapsRef = useRef(0); const timer = useRef<any>(0); const lastT = useRef(0); const later = useRef<any[]>([]);
  const w = words[i];
  useEffect(() => { try { const ws = words.map(x => x.w); vpPrefetch(ws); vpWarm(ws); } catch { /* ignore */ } return () => { clearTimeout(timer.current); later.current.forEach(clearTimeout); }; }, [words]);
  useEffect(() => { if (stage === 'play' && w) { tapsRef.current = 0; setTaps(0); setRes(null); const t = setTimeout(() => say(w.w), 500); return () => clearTimeout(t); } return undefined; }, [stage, i]); // eslint-disable-line

  const finish = () => {
    const n = tapsRef.current; if (!n || !w) return; const r = judge(n, w.n); setRes(r); ctx.record(w.w.toLowerCase(), r === 'ok');
    if (r === 'ok') { sfx.win(); setScore(s => s + 1); } else if (r === 'over') { sfx.boom ? sfx.boom() : sfx.bad(); later.current.push(setTimeout(() => sfx.boing ? sfx.boing() : null, 350)); } else sfx.bad();
  };
  const press = (e?: any) => {
    if (e) { try { e.preventDefault(); } catch { /* ignore */ } }
    if (stage !== 'play' || res) return; const now = Date.now(); if (now - lastT.current < 110) return; // one touch = one tap (chins and palms can send twin touches)
    lastT.current = now; clearTimeout(timer.current); tapsRef.current += 1; setTaps(tapsRef.current); setDown(true); sfx.kick ? sfx.kick() : sfx.tick();
  };
  const lift = () => { if (!down) return; setDown(false); clearTimeout(timer.current); timer.current = setTimeout(finish, QUIET_MS); };
  useEffect(() => {
    if (stage !== 'play' || mode !== 'finger') return undefined;
    const kd = (e: KeyboardEvent) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); press(); } };
    const ku = (e: KeyboardEvent) => { if (e.code === 'Space') lift(); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  });
  const next = () => { if (i + 1 >= words.length) { setStage('end'); return; } setI(i + 1); };
  const retry = () => { tapsRef.current = 0; setTaps(0); setRes(null); say(w.w); };
  const setM = (m: 'chin' | 'finger') => { setMode(m); store.set('ct.mode', m); };

  if (!words.length) return <p className="u-msg">No words with clear beats here.</p>;
  if (stage === 'intro') return (
    <div className="ct-wrap"><div className="ct-card">
      <h2 className="ct-h">🚀 Chin-Tap Rocket</h2>
      <div className="ct-how">
        <svg viewBox="0 0 220 120" className="ct-diagram" aria-hidden="true">
          <ellipse cx="110" cy="38" rx="30" ry="34" fill="#ffd8a8" stroke="#1f2a44" strokeWidth="3" />
          <circle cx="99" cy="32" r="3.5" fill="#1f2a44" /><circle cx="121" cy="32" r="3.5" fill="#1f2a44" />
          <path d="M100 52 Q110 60 120 52" fill="none" stroke="#1f2a44" strokeWidth="3" strokeLinecap="round" />
          <path d="M110 78 L110 92" stroke="#e8454b" strokeWidth="3" strokeDasharray="3 3" /><text x="128" y="90" fontSize="11" fontWeight="700" fill="#e8454b">1 cm</text>
          <rect x="30" y="96" width="160" height="18" rx="6" fill="#1f2a44" /><ellipse cx="110" cy="104" rx="28" ry="6" fill="#ff4d4d" />
        </svg>
        <ol className="ct-steps">
          <li>Lay the tablet <b>flat</b> on the desk. <span lang="ja">タブレットを机に平らに置く。</span></li>
          <li>Hold your chin <b>1 cm above</b> the red button. <span lang="ja">あごをボタンの1cm上に。</span></li>
          <li>Say the word. Your chin taps <b>once for each beat</b>: <b>cat</b> = 1 tap, <b>ten·nis</b> = 2. <span lang="ja">1拍＝1タップ！</span></li>
          <li>Say <b>cat-to</b> (キャット) and your chin taps twice… 💥 <b>SYSTEM OVERLOAD!</b></li>
        </ol>
      </div>
      <div className="ct-modes"><button className={mode === 'chin' ? 'on' : ''} onClick={() => setM('chin')}>🙂 Chin mode (tablet flat)</button><button className={mode === 'finger' ? 'on' : ''} onClick={() => setM('finger')}>👆 Finger mode (TV / PC: tap or Space)</button></div>
      <p className="ct-small">🧼 Sharing a tablet? Wipe the screen between students. 共有するときは画面をふいてね。</p>
      <button className="ct-go" onClick={() => { sfx.good(); setStage('play'); }}>🚀 Start the countdown</button>
    </div></div>
  );
  if (stage === 'end' || !w) return (
    <div className="ct-wrap"><div className="ct-card ct-center">
      <div className="ct-endplanet">{PLANETS[Math.min(score, PLANETS.length - 1)]}</div>
      <h2 className="ct-h">{score} / {words.length} clean launches</h2>
      <p>{score === words.length ? '🏆 Perfect! You reached the edge of the galaxy!' : 'Every beat = one tap. No extra katakana vowels!'}</p>
      <button className="ct-go" onClick={() => ctx.finish(score, words.length, { title: 'Chin-Tap Rocket' })}>See my score ➜</button>
    </div></div>
  );
  const kata = KATAKANA[w.w.toLowerCase()];
  return (
    <div className={'ct-wrap ct-play' + (mode === 'chin' ? ' chin' : '')}>
      <div className="ct-sky">
        <div className="ct-stars" aria-hidden="true" />
        <div className="ct-hud"><span>🚀 {i + 1} / {words.length}</span><span className="ct-path">{PLANETS.slice(0, words.length + 1).map((p, k) => <i key={k} className={k <= score ? 'on' : ''}>{p}</i>)}</span><span>⭐ {score}</span></div>
        <div className="ct-word" onClick={() => say(w.w)}>
          <b>{w.w}</b>
          <span className="ct-beats">{res ? w.parts.map((p, k) => <em key={k}>{p}</em>) : Array.from({ length: w.n }, (_, k) => <em key={k}>●</em>)}</span>
          <small>🔊 tap to hear · {w.n} beat{w.n > 1 ? 's' : ''} = {w.n} tap{w.n > 1 ? 's' : ''}</small>
        </div>
        <div className={'ct-rocket' + (down ? ' burn' : '') + (taps && !res ? ' lit' : '') + (res === 'ok' ? ' fly' : '') + (res === 'over' ? ' boom' : '') + (res === 'under' ? ' fizzle' : '')} aria-hidden="true">
          <svg viewBox="0 0 60 120"><path d="M30 4 C44 20 46 46 44 78 L16 78 C14 46 16 20 30 4Z" fill="#f1f3f5" stroke="#1f2a44" strokeWidth="3" /><circle cx="30" cy="40" r="8" fill="#6ee7ff" stroke="#1f2a44" strokeWidth="3" />
            <path d="M16 60 L4 84 L16 80Z M44 60 L56 84 L44 80Z" fill="#e8454b" stroke="#1f2a44" strokeWidth="3" strokeLinejoin="round" /><path d="M22 78 L38 78 L34 88 L26 88Z" fill="#868e96" stroke="#1f2a44" strokeWidth="3" /></svg>
          <span className="ct-flame" />
          {res === 'over' && <span className="ct-fireworks">🎆<i>🎇</i><b>✨</b><u>💥</u></span>}
        </div>
        <div className="ct-taps" aria-live="polite">{Array.from({ length: Math.max(taps, w.n) }, (_, k) => <span key={k} className={k < taps ? (k < w.n ? 'hit' : 'extra') : ''}>{k < taps ? (k < w.n ? '🟢' : '🔴') : '⚪'}</span>)}</div>
        {res && <div className={'ct-result ' + res}>
          {res === 'ok' ? <><b>🚀 LIFT-OFF!</b> {w.n === 1 ? 'One clean tap.' : `${w.n} beats, ${w.n} taps.`}</>
            : res === 'over' ? <><b>💥 SYSTEM OVERLOAD!</b> {taps} taps for {w.n} beat{w.n > 1 ? 's' : ''}. Extra vowel?{kata ? <> Not <span lang="ja">{kata}</span> ({moraCount(kata)})!</> : ''}</>
            : <><b>💨 Fizzle…</b> Only {taps} tap{taps > 1 ? 's' : ''}. Say every beat: {w.parts.join(' · ')}</>}
          <div className="ct-row"><button className="ct-btn" onClick={() => say(w.w)}>🔊 {w.w}</button>{res !== 'ok' && <HelpMeButton word={w.w} hint={res === 'over' ? 'ghost' : 'stress'} onDone={retry} />}{res !== 'ok' && <button className="ct-btn" onClick={retry}>↺ Try again</button>}<button className="ct-btn main" onClick={next}>Next ➜</button></div>
        </div>}
      </div>
      <button className={'ct-launch' + (down ? ' down' : '') + (res ? ' off' : '')} onPointerDown={press} onPointerUp={lift} onPointerCancel={lift} onPointerLeave={lift} onContextMenu={e => e.preventDefault()} aria-label="Launch button">
        <span className="ct-ring" /><span className="ct-cap">{mode === 'chin' ? '🙂 chin here' : '👆 tap / Space'}</span>
      </button>
    </div>
  );
}
export const CHIN_TAP_GAMES = { chintap: ChinTap };
