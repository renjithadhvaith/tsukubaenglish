// @ts-nocheck -- checked in Chromium by the Blunder Radar harness; strict index-signature style skipped like the other game files
/* 👁️ Blink Test (Nov 2026, v8): see a position for 2–4 seconds… BLINK… then answer from memory.
   Loose pieces, free pieces, double hits, stuck pieces, checks, piece counts, “where was their queen?”.
   10 rounds, 3 hearts, combos, speed bonus, ranks (😴 Sleepy Owl → 🥷 Radar Ninja), personal best per level. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Board } from './chess';
import { parsePGN } from './pgn';
import { SAMPLES } from './importers';
import { OPENINGS } from './openings';
import { RadarBoard } from './RadarBoard';
import { SHAPES } from './dangerMap';
import { PUZZLES, blinkQuestion, blinkGrade, BLINK_LEVELS, BLINK_RANKS, blinkRank, type BlinkQ } from './radarTrain';
import { store } from '../lib/core';
import { sfx } from '../lib/sfx';
import { say } from '../lib/speech';

type Level = 'easy' | 'normal' | 'hard';
const ROUNDS = 10; const HEARTS = 3;

/** positions for the test: sample games, opening lines and traps, puzzles, and your own reviewed games */
function positions(K: (k: string) => string): string[] {
  const out = new Set<string>();
  const add = (pgn: string) => { try { const g = parsePGN(pgn)[0]; g?.plies.forEach((p: any, i: number) => { if (i >= 6) out.add(p.fenBefore); }); } catch { /* */ } };
  SAMPLES.forEach(s => add(s.pgn));
  for (const o of OPENINGS) { for (const L of o.lines) { const B = new Board(); L.moves.forEach(([san]: any, i: number) => { const m = B.parse(san); if (!m) return; B.make(m); if (i >= 7) out.add(B.fen()); }); } for (const t of o.traps) add(t.moves); }
  PUZZLES.forEach(p => out.add(p.fen));
  try { (store.get<any[]>(K('games'), []) || []).forEach(g => add(g.pgn)); } catch { /* */ }
  return Array.from(out);
}
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function BlinkTab({ K, onPoints, onBack }: { K: (k: string) => string; onPoints: (n: number) => void; onBack: () => void }) {
  const [level, setLevel] = useState<Level>(() => store.get('radar.blink.level', 'normal'));
  const [best, setBest] = useState<Record<string, number>>(() => store.get(K('blink'), {}));
  const [phase, setPhase] = useState<'menu' | 'show' | 'blink' | 'ask' | 'result' | 'done'>('menu');
  const pool = useMemo(() => positions(K), []); // eslint-disable-line react-hooks/exhaustive-deps
  const deck = useRef<string[]>([]); const lastKind = useRef('');
  const [round, setRound] = useState(0); const [hearts, setHearts] = useState(HEARTS); const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0); const [bestStreak, setBestStreak] = useState(0); const [right, setRight] = useState(0);
  const [fen, setFen] = useState(''); const [Q, setQ] = useState<BlinkQ | null>(null);
  const [left, setLeft] = useState(0); const [taps, setTaps] = useState<number[]>([]); const [num, setNum] = useState<number | undefined>(undefined);
  const [res, setRes] = useState<any>(null); const askedAt = useRef(0); const [record, setRecord] = useState(false);
  const L = BLINK_LEVELS[level];

  const nextRound = () => {
    for (let tries = 0; tries < 40; tries++) {
      if (!deck.current.length) deck.current = shuffle(pool);
      const f = deck.current.pop()!; const q = blinkQuestion(f, level);
      if (!q || (q.kind === lastKind.current && tries < 30)) continue;
      lastKind.current = q.kind; setFen(f); setQ(q); setTaps([]); setNum(undefined); setRes(null); setLeft(L.secs); setPhase('show'); sfx.flip(); return;
    }
  };
  const start = () => { store.set('radar.blink.level', level); setRound(1); setHearts(HEARTS); setScore(0); setStreak(0); setBestStreak(0); setRight(0); setRecord(false); deck.current = shuffle(pool); nextRound(); };
  /* countdown → blink → ask */
  useEffect(() => {
    if (phase === 'show') { if (left <= 0) { setPhase('blink'); sfx.whoosh(); return undefined; } const t = setTimeout(() => { setLeft(x => +(x - 1).toFixed(1)); sfx.tick(); }, 1000); return () => clearTimeout(t); }
    if (phase === 'blink') { const t = setTimeout(() => { askedAt.current = Date.now(); setPhase('ask'); }, 650); return () => clearTimeout(t); }
    return undefined;
  }, [phase, left]);
  const submit = (tp: number[], n?: number) => {
    if (!Q || phase !== 'ask') return;
    const G = blinkGrade(Q, tp, n); const secs = (Date.now() - askedAt.current) / 1000;
    let gain = 0;
    if (G.ok) { const s2 = streak + 1; const combo = Math.min(2, 1 + 0.25 * streak); gain = Math.round((100 + Math.max(0, Math.round(50 - secs * 10))) * combo * (level === 'hard' ? 1.5 : level === 'easy' ? 0.7 : 1));
      setStreak(s2); setBestStreak(b => Math.max(b, s2)); setRight(r => r + 1); setScore(s => s + gain); onPoints(Math.round(gain / 20)); sfx.coin(); }
    else { setStreak(0); setHearts(h => h - 1); sfx.boing(); }
    setRes({ ...G, gain, secs, combo: G.ok && streak >= 1 ? Math.min(2, 1 + 0.25 * streak) : 1 }); setPhase('result');
  };
  const next = () => {
    if (round >= ROUNDS || hearts <= 0) {
      const k = level; const rec = score > (best[k] || 0); if (rec) { const nb = { ...best, [k]: score }; setBest(nb); store.set(K('blink'), nb); setRecord(true); sfx.win(); }
      setPhase('done'); return;
    }
    setRound(r => r + 1); nextRound();
  };
  const tap = (s: number) => { if (phase !== 'ask' || !Q || Q.num !== undefined) return; sfx.tick(); if (!Q.multi) { submit([s]); return; } setTaps(t => (t.includes(s) ? t.filter(x => x !== s) : [...t, s])); };

  const B = fen ? new Board(fen) : new Board(); const flip = B.turn === 'b';
  const hidden = phase === 'ask' || phase === 'blink'; const empty = Array(64).fill('');
  const ghost = L.ghost ? B.b.map(p => (p ? p : '')) : empty;
  const hi: Record<number, string[]> = {};
  if (phase === 'ask') taps.forEach(s => { hi[s] = ['blue']; });
  if (phase === 'result' && res) { res.right.forEach((s: number) => { hi[s] = ['green']; }); res.missed.forEach((s: number) => { hi[s] = ['yellow']; }); res.wrong.forEach((s: number) => { hi[s] = ['red']; }); if (Q && Q.num === undefined && !res.right.length && !res.missed.length) Q.answer.forEach(s => { hi[s] = ['green']; }); }
  const R = blinkRank(score);

  if (phase === 'menu') return (
    <div className="rb-wrap rb-blink">
      <h3 className="u-center">👁️ Blink Test <span lang="ja" className="u-small">まばたきテスト</span></h3>
      <p className="u-center">Look at the board… <b>BLINK!</b> 😑 …then answer from memory. Strong players see the danger in <b>2 seconds</b>. Can you?</p>
      <p className="u-small u-center" lang="ja">盤面を数秒だけ見て、記憶で答えよう！</p>
      <div className="rb-modes" role="radiogroup" aria-label="Level">{(Object.keys(BLINK_LEVELS) as Level[]).map(l => <button key={l} role="radio" aria-checked={level === l} className={'rb-mode' + (level === l ? ' on' : '')} onClick={() => setLevel(l)}><span className="rb-mi">{BLINK_LEVELS[l].icon}</span><b>{BLINK_LEVELS[l].name}</b><span className="u-small">{BLINK_LEVELS[l].secs} seconds{BLINK_LEVELS[l].ghost ? ' · ghost pieces help you' : ' · empty board'}</span><span className="u-small">🏆 best: {best[l] || 0}</span></button>)}</div>
      <ul className="rb-facts rb-blink-rules"><li>🔟 10 rounds · ❤️❤️❤️ 3 hearts</li><li>⚡ Answer fast for a speed bonus · 🔥 combos multiply your points</li><li>Ranks: {BLINK_RANKS.map(r => `${r.icon} ${r.name}`).join(' → ')}</li></ul>
      <div className="u-row"><button className="u-btn u-main rb-big" onClick={start}>👁️ Start!</button><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
  if (phase === 'done') return (
    <div className="rb-wrap rb-blink">
      {record && <Confetti />}
      <h3 className="u-center">{hearts <= 0 ? '💔 Out of hearts!' : '🏁 Finished!'}</h3>
      <p className="rb-blink-score u-center">{score}<span className="u-small"> points</span></p>
      {record && <p className="rb-save u-center">🎉 NEW RECORD for {L.icon} {L.name}! しんきろく！</p>}
      <p className="u-center rb-blink-rank">{R.icon} <b>{R.name}</b> <span lang="ja" className="u-small">{R.ja}</span></p>
      <p className="u-center u-small">✅ {right}/{round} right · 🔥 best combo ×{bestStreak} · 🏆 best {Math.max(best[level] || 0, score)}</p>
      {(() => { const nx = BLINK_RANKS.find(r => r.min > score); return nx ? <p className="u-center u-small">Next rank: {nx.icon} {nx.name} at {nx.min} points</p> : <p className="u-center u-small">Top rank! 🥷</p>; })()}
      <div className="u-row"><button className="u-btn u-main" onClick={start}>🔁 Again</button><button className="u-btn" onClick={() => setPhase('menu')}>🎚️ Level</button><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
  return (
    <div className="rb-wrap rb-blink">
      <div className="rb-hud"><span>👁️ {L.icon} {L.name}</span><span>Round {round}/{ROUNDS}</span><span aria-label={`${hearts} hearts`}>{'❤️'.repeat(Math.max(0, hearts))}{'🤍'.repeat(Math.max(0, HEARTS - hearts))}</span><span>⭐ {score}</span>{streak >= 2 && <span className="rb-combo">🔥×{streak}</span>}</div>
      <p className="u-center u-small">You are {B.turn === 'w' ? '⚪ White' : '⚫ Black'} (your pieces are at the bottom).</p>
      <div className="rb-countrow" aria-live="assertive">{phase === 'show' ? <><span className="rb-count"><span>👁️</span><b>{Math.ceil(left)}</b></span><span className="rb-countbar"><i key={round} style={{ animationDuration: L.secs + 's' }} /></span></> : phase === 'blink' ? <span className="rb-count shut">😑</span> : <span className="rb-count">🧠 From memory!</span>}</div>
      <div className={'rb-blinkboard' + (phase === 'blink' ? ' shut' : '') + (phase === 'ask' && L.ghost ? ' ghosty' : '')}>
        <RadarBoard board={hidden ? (phase === 'ask' ? ghost : empty) : B.b} flip={flip} hi={hi} onTap={phase === 'ask' && Q && Q.num === undefined ? tap : undefined} label="Blink board" />
        {phase === 'blink' && <div className="rb-lids" aria-hidden="true"><i /><i /><b>😑 BLINK!</b></div>}
        {phase === 'ask' && L.ghost && <span className="rb-ghostnote">👻 ghost pieces</span>}
      </div>
      {phase === 'show' && <p className="u-center rb-memo">🧠 Remember: your loose pieces, their checks, where the queens are…</p>}
      {(phase === 'ask' || phase === 'result') && Q && <div className={'rb-step rb-blinkq' + (phase === 'result' ? (res?.ok ? ' ok' : ' no') : '')}>
        <p className="rb-q"><b>❓ {Q.q}</b> <button className="rb-say" onClick={() => say(Q.q)} aria-label="Listen">🔊</button><br /><span lang="ja" className="u-small">{Q.ja}</span></p>
        {phase === 'ask' && Q.num !== undefined && <div className="rb-chips rb-nums">{(Q.options || [0, 1, 2, 3]).map(n => <button key={n} className="u-btn" onClick={() => submit([], n)}>{n === 3 && Q.kind === 'checks' ? '3+' : n}</button>)}</div>}
        {phase === 'ask' && Q.multi && <div className="u-row"><button className="u-btn u-main" disabled={!taps.length} onClick={() => submit(taps)}>✅ Check ({taps.length})</button></div>}
        {phase === 'ask' && !Q.multi && Q.num === undefined && <p className="u-small u-center">👆 Tap the square on the board.</p>}
        {phase === 'result' && res && <>
          <p className={'rb-res ' + (res.ok ? 'ok' : 'no')}>{res.ok ? `✅ Sharp eyes! +${res.gain}${res.combo > 1 ? ` (🔥 ×${res.combo})` : ''}` : Q.num !== undefined ? `❌ The answer was ${Q.num}.` : '❌ Not quite. 💔'}</p>
          <p>{Q.explain}{Q.shape && SHAPES[Q.shape] ? <span className="u-small"> · {SHAPES[Q.shape].icon} {SHAPES[Q.shape].name}: {SHAPES[Q.shape].look}</span> : null}</p>
          {Q.num === undefined && <p className="u-small">🟩 right · 🟨 missed · 🟥 wrong</p>}
          <div className="u-row"><button className="u-btn u-main rb-snext" onClick={next}>{round >= ROUNDS || hearts <= 0 ? '🏁 Results' : 'Next ▶'}</button></div>
        </>}
      </div>}
      <div className="u-row"><button className="u-btn" onClick={() => setPhase('menu')}>⏹ Stop</button></div>
    </div>
  );
}
function Confetti() {
  const bits = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ e: ['🎉', '⭐', '👁️', '✨', '🥷', '🦅'][i % 6], l: Math.random() * 100, d: Math.random() * 0.8, s: 0.8 + Math.random() * 0.8 })), []);
  return <div className="rb-confetti" aria-hidden="true">{bits.map((b, i) => <span key={i} style={{ left: b.l + '%', animationDelay: b.d + 's', fontSize: b.s + 'rem' }}>{b.e}</span>)}</div>;
}
