// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this game file
/* 🧮 Grammar Magic (JHS): a short Manim video where the words physically move ("is" jumps to the front…),
   then 🪄 Your turn: build the new sentence by tapping the word tiles in order (each tile flies into place).
   Videos: public/grammar/<id>.mp4 (silent apart from sound effects). The app speaks the sentences at the cue
   times with the chosen voice (🎙️ American / 🧑‍🏫 teacher / 🤖 tablet), so the videos never need re-making. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { GM_CLIPS, type GMClip } from '../data/grammarMagic';
import { speakLine, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './grammarmagic.css';

const routeParts = () => { try { return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); } catch { return []; } };
export function gmClipsFor(gid: string): { mine: GMClip[]; grade: GMClip[] } {
  const p = routeParts(); const g = gid || p[0] || ''; const u = p[0] === g ? p[1] || '' : '';
  const grade = GM_CLIPS.filter(c => c.unit.startsWith(g + '/'));
  return { mine: grade.filter(c => c.unit === g + '/' + u), grade };
}
const toks = (s: string) => s.match(/[A-Za-z’']+|[.,?!]/g) || [];
const shuffle = <T,>(a: T[]): T[] => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

/* ---------- the video with spoken cues ---------- */
function Player({ clip, onDone }: { clip: GMClip; onDone: () => void }) {
  const v = useRef<HTMLVideoElement>(null);
  const fired = useRef<Set<number>>(new Set()); const lastT = useRef(0);
  const [playing, setPlaying] = useState(false); const [missing, setMissing] = useState(false); const [ended, setEnded] = useState(false);
  const [slow, setSlow] = useState(false); const [voice, setVoice] = useState(true); const [line, setLine] = useState('');
  useEffect(() => () => stopSpeech(), []);
  useEffect(() => {
    const el = v.current; if (!el) return; let raf = 0;
    const tick = () => {
      const t = el.currentTime;
      if (t + 0.25 < lastT.current) fired.current = new Set(); /* went back: speak again */
      lastT.current = t;
      clip.cues.forEach(([ct, say], k) => { if (!fired.current.has(k) && t >= ct && t < ct + 2.5) { fired.current.add(k); setLine(say); if (voice) speakLine(say, slow ? 0.7 : 0.85); } });
      if (!el.paused && !el.ended) raf = requestAnimationFrame(tick);
    };
    const onPlay = () => { setPlaying(true); setEnded(false); raf = requestAnimationFrame(tick); };
    const onPause = () => { setPlaying(false); cancelAnimationFrame(raf); };
    const onEnd = () => { setPlaying(false); setEnded(true); cancelAnimationFrame(raf); };
    const onErr = () => setMissing(true);
    el.addEventListener('play', onPlay); el.addEventListener('pause', onPause); el.addEventListener('ended', onEnd); el.addEventListener('error', onErr);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('play', onPlay); el.removeEventListener('pause', onPause); el.removeEventListener('ended', onEnd); el.removeEventListener('error', onErr); };
  }, [clip, voice, slow]);
  useEffect(() => { if (v.current) v.current.playbackRate = slow ? 0.75 : 1; }, [slow]);
  const play = () => { const el = v.current; if (!el) return; if (el.ended) { el.currentTime = 0; fired.current = new Set(); } el.play().catch(() => setMissing(true)); };
  const again = () => { const el = v.current; if (!el) return; stopSpeech(); el.currentTime = 0; fired.current = new Set(); lastT.current = 0; el.play().catch(() => setMissing(true)); };
  return (
    <div className="gm-player">
      <div className="gm-screen">
        {!missing
          ? <video ref={v} src={'/grammar/' + clip.id + '.mp4'} playsInline preload="auto" onClick={() => (playing ? v.current?.pause() : play())} />
          : <div className="gm-missing">🎬 The video isn’t on the site yet.<br /><small>Upload <b>{clip.id}.mp4</b> into <b>public/grammar</b>. You can still do 🪄 Your turn.</small></div>}
        {!playing && !missing && <button className="gm-big" onClick={play} aria-label={ended ? 'Watch again' : 'Play'}>{ended ? '🔁' : '▶'}</button>}
      </div>
      <div className="gm-line" aria-live="polite">{line ? '🔊 ' + line : '\u00a0'}</div>
      <div className="u-row gm-ctl">
        <button className="u-btn" onClick={() => (playing ? v.current?.pause() : play())} disabled={missing}>{playing ? '⏸ Pause' : '▶ Play'}</button>
        <button className="u-btn" onClick={again} disabled={missing}>🔁 Again</button>
        <button className={'u-btn' + (slow ? ' gm-on' : '')} onClick={() => setSlow(s => !s)}>🐢 Slow</button>
        <button className={'u-btn' + (voice ? ' gm-on' : '')} onClick={() => setVoice(x => !x)}>{voice ? '🗣️ Voice on' : '🔇 Voice off'}</button>
        <button className="u-btn u-main" onClick={() => { v.current?.pause(); stopSpeech(); onDone(); }}>🪄 Your turn</button>
      </div>
      <div className="gm-rule"><b>{clip.rule}</b><span lang="ja">{clip.ja}</span></div>
    </div>
  );
}

/* ---------- 🪄 Your turn: tap the tiles in order ---------- */
function Practice({ clip, onFinish }: { clip: GMClip; onFinish: (score: number, total: number) => void }) {
  const items = clip.practice;
  const [k, setK] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]); /* indexes into pool */
  const [miss, setMiss] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false);
  const [ask, from, to] = items[k];
  const target = useMemo(() => toks(to), [to]);
  const pool = useMemo(() => shuffle(target.map((w, i) => ({ w, i }))), [to]);
  const ansRef = useRef<HTMLDivElement>(null); const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { setPlaced([]); setMiss(0); setDone(false); }, [k]);
  const tap = (pi: number) => {
    if (done || placed.includes(pi)) return;
    const want = target[placed.length];
    if (pool[pi].w !== want) { setMiss(m => m + 1); sfx.bad(); return; }
    /* fly the tile into the answer row (FLIP) */
    const el = tileRefs.current[pi]; const box = ansRef.current;
    if (el && box) {
      const a = el.getBoundingClientRect(); const ghost = el.cloneNode(true) as HTMLElement;
      ghost.className = 'gm-tile gm-ghost'; Object.assign(ghost.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px' });
      document.body.appendChild(ghost);
      requestAnimationFrame(() => {
        const slot = box.querySelector('.gm-slot.next') as HTMLElement | null; const b = (slot || box).getBoundingClientRect();
        try { ghost.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top - 30}px) scale(1.15)`, offset: 0.6 }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(1)` }], { duration: 380, easing: 'ease-out' }).onfinish = () => ghost.remove(); } catch { ghost.remove(); }
        setTimeout(() => ghost.remove(), 600);
      });
    }
    const np = [...placed, pi]; setPlaced(np); sfx.pop();
    if (np.length === target.length) {
      setDone(true); const ok = miss <= 1; if (ok) setScore(s => s + 1);
      setTimeout(() => { sfx.good(); speakLine(to); }, 420);
    }
  };
  const next = () => { if (k + 1 >= items.length) { onFinish(score, items.length); return; } setK(k + 1); };
  return (
    <div className="gm-prac">
      <div className="gm-top u-small">🪄 Your turn · {k + 1} / {items.length}</div>
      <div className="gm-ask">{ask}</div>
      <div className="gm-from"><span className="u-small">From:</span> <b>{from}</b> <button className="gm-say" onClick={() => speakLine(from)} aria-label="Listen">🔊</button></div>
      <div className="gm-ans" ref={ansRef}>
        {target.map((w, i) => <span key={i} className={'gm-slot' + (i < placed.length ? ' full' : '') + (i === placed.length ? ' next' : '') + (/^[.,?!]$/.test(w) ? ' p' : '')}>{i < placed.length ? w : ''}</span>)}
      </div>
      <div className="gm-pool">
        {pool.map((t, pi) => <button key={pi} ref={el => { tileRefs.current[pi] = el; }} className={'gm-tile' + (placed.includes(pi) ? ' used' : '') + (/^[.,?!]$/.test(t.w) ? ' p' : '')} disabled={placed.includes(pi) || done} onClick={() => tap(pi)}>{t.w}</button>)}
      </div>
      <div className="gm-msg">{done ? (miss <= 1 ? '🌟 Magic! ' : '🙂 You made it! ') + to : miss ? 'Try another word 👀' : 'Tap the words in the right order.'}</div>
      {done && <div className="u-row gm-ctl"><button className="u-btn" onClick={() => speakLine(to)}>🔊 Listen</button><button className="u-btn u-main" onClick={next}>{k + 1 >= items.length ? '🏁 Finish' : '➡️ Next'}</button></div>}
    </div>
  );
}

export function GrammarMagic({ ctx }: { ctx: GameCtx }) {
  const { mine, grade } = useMemo(() => gmClipsFor(ctx.gid), [ctx.gid]);
  const [pick, setPick] = useState<GMClip | null>(mine.length === 1 ? mine[0] : null);
  const [mode, setMode] = useState<'watch' | 'try'>('watch');
  if (!grade.length) return <div className="u-start"><div className="u-big">🧮</div><p>Grammar Magic is for junior high units (NH1–NH3).</p></div>;
  if (!pick) return (
    <div className="u-start gm-list">
      <div className="u-big">🧮</div>
      <p><b>Grammar Magic</b>: watch the words move, then do the magic yourself!</p>
      <p className="u-small">単語が動いて文法が変身！見たあと、自分でも並べてみよう。</p>
      <div className="gm-cards">
        {[...mine, ...grade.filter(c => !mine.includes(c))].map(c => (
          <button key={c.id} className={'gm-card' + (mine.includes(c) ? ' mine' : '')} onClick={() => { setPick(c); setMode('watch'); }}>
            <b>{c.title}</b><span>{c.book}{mine.includes(c) ? ' · ⭐ this unit' : ''}</span>
          </button>
        ))}
      </div>
      <p className="u-small">Colours: <span className="gm-key y">moves</span> <span className="gm-key p">new word</span> <span className="gm-key g">changes</span></p>
    </div>
  );
  return (
    <div className={'gm-wrap' + (ctx.tv ? ' gm-tv' : '')}>
      <div className="gm-head"><b>🧮 {pick.title}</b> <span className="u-small">{pick.book}</span>{(mine.length !== 1 || grade.length > 1) && <button className="gm-say" onClick={() => { stopSpeech(); setPick(null); }}>☰ All</button>}</div>
      {mode === 'watch' ? <Player clip={pick} onDone={() => setMode('try')} />
        : <Practice clip={pick} onFinish={(s, t) => ctx.finish(s, t, { title: s === t ? 'Grammar wizard!' : 'Nice magic!' })} />}
    </div>
  );
}
export const GM_GAMES = { grammarmagic: GrammarMagic };
