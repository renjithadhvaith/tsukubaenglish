// @ts-nocheck -- checked by matchcut.test.tsx; skip strict type rules like the other game files
/* 🎞️ Match-Cut Mystery (Dec 2026). Real museum objects from 5,000 years (public domain, The Met via Wikimedia),
   lined up so the same thing appears in the same spot, cut after cut — like a movie match cut.
     🔍 Mystery Cut   the cut starts blurry and gets sharper; guess the word early for more points
     🕵️ Imposter      cat, cat, cat, DOG, cat… hit STOP when the imposter is on screen
     🥁 Word Beat     the class says the word on every cut (TV choral); the word secretly switches;
                      then: "How many cats? How many dogs?" → "There are five cats."
   After each round: Time Travel — every object with its age ("This cat is from Egypt. It is 2,600 years old!"). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say, speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { confetti } from '../components/ui';
import { MATCH_SETS, mcUrl, mcPage, frameStyle, type MCSet } from '../data/matchcut';
import './matchcut.css';

function shuffle<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const plural = (w: string, n: number) => (n === 1 ? w : w + (/(s|x|ch|sh)$/.test(w) ? 'es' : 's'));
export const aN = (w: string) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
export const thereAre = (w: string, n: number) => (n === 1 ? `There is one ${w}.` : `There are ${NUM[n] || n} ${plural(w, n)}.`);
function preload(urls: string[]) { urls.forEach(u => { const i = new Image(); i.src = u; }); }

/** one aligned frame */
function Frame({ set, k, blur = 0, flash }: { set: MCSet; k: number; blur?: number; flash?: boolean }) {
  const it = set.items[k % set.items.length];
  return <img key={set.w + k + (flash ? 'f' : '')} className="mc-img" src={mcUrl(it.f)} alt="" draggable={false} style={{ ...frameStyle(it), filter: blur ? `blur(${blur}px) saturate(.6)` : undefined }} />;
}
function Stage({ children, frame }: any) { return <div className={'mc-stage' + (frame ? ' cut' : '')}><div className="mc-film l" /><div className="mc-film r" /><div className="mc-off">🎞️<small>Pictures need the internet<br /><span lang="ja">インターネットが必要です</span></small></div>{children}<div className="mc-vign" /></div>; }

function TimeTravel({ set }: { set: MCSet }) {
  return (
    <div className="mc-tt">
      <p className="mc-q">🕰️ Time Travel: every {set.w} <span lang="ja">ぜんぶ本物の美術館の作品！</span></p>
      <div className="mc-strip">{set.items.map((it, i) => <a key={i} className="mc-card" href={mcPage(it.f)} target="_blank" rel="noreferrer"><span className="mc-thumb"><img src={mcUrl(it.f, 240)} alt={set.w} style={frameStyle(it, .8)} /></span><small>{it.d}</small></a>)}</div>
      <p className="mc-credit">Pictures: The Metropolitan Museum of Art (public domain), via Wikimedia Commons. Tap a picture for details.</p>
    </div>
  );
}

export function MatchCut({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'menu' | 'mystery' | 'imposter' | 'beat' | 'end'>('menu');
  const order = useMemo(() => shuffle(MATCH_SETS), [mode]); // eslint-disable-line
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [total, setTotal] = useState(0);
  const [f, setF] = useState(0); const [phase, setPhase] = useState<'play' | 'answer' | 'reveal'>('play');
  const [picked, setPicked] = useState(''); const [gain, setGain] = useState(0);
  const timer = useRef<any>(0); const alive = useRef(true);
  useEffect(() => () => { alive.current = false; clearTimeout(timer.current); }, []);
  const set = order[r % order.length];
  const ROUNDS = 5;
  useEffect(() => { order.slice(0, ROUNDS + 1).forEach(s => preload(s.items.map(i => mcUrl(i.f)))); }, [order]);

  /* ---------- 🔍 mystery: blurry → sharp; earlier answer = more points ---------- */
  const choices = useMemo(() => shuffle([set.w, ...shuffle(MATCH_SETS.filter(s => s.w !== set.w)).slice(0, 3).map(s => s.w)]), [set, mode]);
  /* ---------- 🕵️ imposter ---------- */
  const imp = useMemo(() => { const o = shuffle(MATCH_SETS.filter(s => s.w !== set.w))[0]; const at = 3 + Math.floor(Math.random() * 3); return { o, at, k: Math.floor(Math.random() * o.items.length) }; }, [set, mode]);
  const IMP_LEN = 9;
  /* ---------- 🥁 beat: first word for a, then another for b ---------- */
  const beat = useMemo(() => { const o = shuffle(MATCH_SETS.filter(s => s.w !== set.w))[0]; const a = 3 + Math.floor(Math.random() * 3), b = 2 + Math.floor(Math.random() * 3); return { o, a, b }; }, [set, mode]);
  const [askA, setAskA] = useState(0); const [askB, setAskB] = useState(0);

  const speed = mode === 'mystery' ? 950 - r * 60 : mode === 'imposter' ? 850 - r * 60 : 1150;
  useEffect(() => {
    if (phase !== 'play' || mode === 'menu' || mode === 'end') return undefined;
    const lim = mode === 'imposter' ? IMP_LEN : mode === 'beat' ? beat.a + beat.b : 14;
    if (f >= lim) { if (mode === 'imposter') { sfx.bad(); setTotal(t => t + 1); setPicked('late'); setPhase('reveal'); } else if (mode === 'beat') setPhase('answer'); else { setPhase('answer'); } return undefined; }
    if (mode === 'beat') sfx.tick();
    timer.current = setTimeout(() => alive.current && setF(x => x + 1), speed);
    return () => clearTimeout(timer.current);
  }, [f, phase, mode]); // eslint-disable-line

  const start = (m: any) => { setMode(m); setR(0); setScore(0); setTotal(0); setF(0); setPhase('play'); setPicked(''); setAskA(0); setAskB(0); };
  const next = () => { if (r + 1 >= ROUNDS) { setMode('end'); return; } setR(r + 1); setF(0); setPhase('play'); setPicked(''); setAskA(0); setAskB(0); };
  const guess = (w: string) => {
    if (picked) return; setPicked(w); clearTimeout(timer.current); const ok = w === set.w; ctx.record(set.w, ok); setTotal(t => t + 1);
    const pts = ok ? Math.max(20, 120 - Math.min(f, 10) * 10) : 0; setGain(pts);
    if (ok) { setScore(s => s + pts); sfx.win(); confetti(40); } else sfx.bad();
    setPhase('reveal'); setTimeout(() => say(`It’s ${aN(set.w)}!`), 300);
  };
  const stop = () => {
    if (picked || phase !== 'play') return; clearTimeout(timer.current); const on = f === imp.at || f === imp.at + 1; // a little grace after the cut
    setPicked(on ? 'hit' : f < imp.at ? 'early' : 'late'); ctx.record(imp.o.w, on); setTotal(t => t + 1);
    if (on) { const pts = f === imp.at ? 120 : 80; setGain(pts); setScore(s => s + pts); sfx.win(); confetti(40); } else sfx.bad();
    setPhase('reveal'); setTimeout(() => say(`That was ${aN(imp.o.w)}!`), 300);
  };
  const checkBeat = () => { const ok = askA === beat.a && askB === beat.b; ctx.record(set.w, ok); setTotal(t => t + 1); setPicked(ok ? 'hit' : 'miss'); if (ok) { setScore(s => s + 100); setGain(100); sfx.win(); confetti(50); } else { setGain(0); sfx.bad(); } setPhase('reveal'); setTimeout(() => speakLine(thereAre(set.w, beat.a), undefined, { onEnd: () => alive.current && say(thereAre(beat.o.w, beat.b)) }), 300); };

  if (mode === 'menu') return (
    <div className="mc-wrap"><div className="mc-card0">
      <div className="mc-title"><span>🎞️</span> MATCH-CUT MYSTERY</div>
      <p className="mc-lead">Real museum treasures from 5,000 years ago to 1890, cut together like a movie. Cats from ancient Egypt! A dog toy from 1390! A lion that is a water jug! <span lang="ja">本物の美術館の作品が映画みたいにつながるよ！</span></p>
      <div className="mc-modes">
        <button className="mc-mode m1" onClick={() => start('mystery')}><b>🔍 Mystery Cut</b><small>Blurry → sharp. Guess early, win big!</small></button>
        <button className="mc-mode m2" onClick={() => start('imposter')}><b>🕵️ Imposter</b><small>cat, cat, cat, DOG… hit STOP!</small></button>
        <button className="mc-mode m3" onClick={() => start('beat')}><b>🥁 Word Beat</b><small>Say the word on every cut. Then count: “There are five cats.”</small></button>
      </div>
    </div></div>
  );
  if (mode === 'end') return (
    <div className="mc-wrap"><div className="mc-card0 mc-center">
      <div className="mc-title"><span>🏆</span> THE END</div>
      <h2>{score} points</h2>
      <button className="mc-go" onClick={() => ctx.finish(Math.round(score / 20), total * 6, { title: '🎞️ Match-Cut Mystery: ' + score + ' points' })}>See my score ➜</button>
    </div></div>
  );
  /* frame for the current mode */
  const showImp = mode === 'imposter' && f === imp.at;
  const beatSet = mode === 'beat' && f >= beat.a ? beat.o : set;
  const blur = mode === 'mystery' && phase === 'play' ? Math.max(0, 14 - f * 1.6) : 0;
  return (
    <div className="mc-wrap">
      <div className="mc-hud"><span>🎞️ {r + 1}/{ROUNDS}</span><span>⭐ {score}</span><span>{mode === 'mystery' ? '🔍 Mystery Cut' : mode === 'imposter' ? '🕵️ Imposter' : '🥁 Word Beat'}</span></div>
      <Stage frame={f}>
        {phase !== 'reveal' || mode !== 'imposter'
          ? (showImp ? <Frame set={imp.o} k={imp.k} /> : <Frame set={beatSet} k={mode === 'beat' && f >= beat.a ? f - beat.a : f} blur={blur} />)
          : <Frame set={imp.o} k={imp.k} />}
        {mode === 'beat' && phase === 'play' && <div className="mc-say">SAY IT! <b key={f}>🔊</b></div>}
        {mode === 'mystery' && phase === 'play' && <div className="mc-pts">+{Math.max(20, 120 - Math.min(f, 10) * 10)}</div>}
        {gain > 0 && phase === 'reveal' && <div className="mc-gain">+{gain}</div>}
      </Stage>
      {mode === 'mystery' && phase !== 'reveal' && <div className="mc-choices">{choices.map(w => <button key={w} className="mc-choice" onClick={() => guess(w)}>{w}</button>)}</div>}
      {mode === 'imposter' && phase === 'play' && <><p className="mc-q">Watch the {set.w}s… <span lang="ja">ちがうものが出たらSTOP！</span></p><button className="mc-stop" onClick={stop}>🛑 STOP!</button></>}
      {mode === 'beat' && phase === 'play' && <p className="mc-q">Everybody: say the word on every cut! <span lang="ja">切りかわるたびに単語を言おう！</span></p>}
      {mode === 'beat' && phase === 'answer' && <div className="mc-count">
        <p className="mc-q">How many did you see? <span lang="ja">いくつ見えた？</span></p>
        {[[set, askA, setAskA], [beat.o, askB, setAskB]].map(([s, v, sv]: any) => <div key={s.w} className="mc-counter"><span>{s.e} {plural(s.w, 2)}</span><button onClick={() => sv(Math.max(0, v - 1))}>−</button><b>{v}</b><button onClick={() => sv(Math.min(12, v + 1))}>＋</button></div>)}
        <button className="mc-go" onClick={checkBeat}>✓ Check</button>
      </div>}
      {mode === 'mystery' && phase === 'answer' && <p className="mc-q">Time’s up! Guess now. <span lang="ja">さあ、答えて！</span></p>}
      {phase === 'reveal' && <div className="mc-reveal">
        {mode === 'mystery' && <p className="mc-big">{picked === set.w ? '🎉' : '🙈'} It’s {aN(set.w).split(' ')[0]} <b>{set.w}</b>! {set.e}</p>}
        {mode === 'imposter' && <p className="mc-big">{picked === 'hit' ? '🕵️ Caught it!' : picked === 'early' ? '⏪ Too early!' : '⏩ Too late!'} That was {aN(imp.o.w).split(' ')[0]} <b>{imp.o.w}</b> {imp.o.e}, not {aN(set.w)}!</p>}
        {mode === 'beat' && <p className="mc-big">{picked === 'hit' ? '🎯 Perfect count!' : '🤔 Not quite.'} {thereAre(set.w, beat.a)} {thereAre(beat.o.w, beat.b)}</p>}
        <TimeTravel set={mode === 'imposter' ? imp.o : set} />
        <button className="mc-go" onClick={next}>Next cut ➜</button>
      </div>}
    </div>
  );
}
export const MATCH_CUT_GAMES = { matchcut: MatchCut };
