/* 🥁 Beat Chant v2 (11 Nov 2026): a real backing track to chant over.
   Renjith asked for exciting music the children repeat to (the kind of chant ALTs use in class).

   How a game goes:
     1, 2, 3, 4!          a count-in bar (big numbers)
     👂 Listen → 🗣️ You!   "Repeat after me" (default): the app says a word on one beat, the class repeats it on the next
     🥁 Together           or "Say it together": one word on every beat, like before
     🔥 Faster!           a drum-roll bar between rounds; every round is a little faster
     🙈 Mystery           the last round hides the pictures (same order as the round before). In "Repeat after me"
                          the class goes FIRST, and the app answers, so they can check themselves.
   Music: three styles made in code (games/chantmusic.ts). Nothing to download. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { pickDistinct, rand, shuffle, type Item } from '../lib/core';
import { requiredAt } from '../lib/arrays';
import { Pic, useKey } from '../components/ui';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { useSettings } from '../lib/settings';
import { createGroove, CHANT_STYLES, type ChantStyle, type Groove } from './chantmusic';
import './beatchant.css';

export type ChantMode = 'repeat' | 'together';
export type Slot =
  | { kind: 'count'; n: number }
  | { kind: 'listen' | 'say' | 'together'; round: number; idx: number }
  | { kind: 'break'; round: number };
export const CHANT_ROUNDS = 4;
export const WORDS_PER_ROUND = 8;

/** Every beat of a game, from the count-in to the last word. Index = beat number (4 beats = 1 bar).
    Starts at `from` (a round number) so Pause → Start carries on where the class stopped. */
export function chantPlan(mode: ChantMode, from = 0, rounds = CHANT_ROUNDS): Slot[] {
  const out: Slot[] = [1, 2, 3, 4].map(n => ({ kind: 'count' as const, n }));
  for (let r = from; r < rounds; r++) {
    if (r > from) for (let k = 0; k < 4; k++) out.push({ kind: 'break', round: r });
    const mystery = r === rounds - 1;
    for (let idx = 0; idx < WORDS_PER_ROUND; idx++) {
      if (mode === 'together') out.push({ kind: 'together', round: r, idx });
      else if (mystery) { out.push({ kind: 'say', round: r, idx }); out.push({ kind: 'listen', round: r, idx }); }
      else { out.push({ kind: 'listen', round: r, idx }); out.push({ kind: 'say', round: r, idx }); }
    }
  }
  return out;
}
/** the bars that are drum-roll breaks (bar = beat / 4) */
export const breakBars = (plan: Slot[]): number[] => Array.from(new Set(plan.map((s, i) => (s.kind === 'break' ? Math.floor(i / 4) : -1)).filter(b => b >= 0)));
export const roundBpm = (base: number, round: number) => base + round * 8;

const STORE = 'beat.v2';
type Saved = { mode: ChantMode; style: ChantStyle; music: boolean; bpm: number };
function load(): Saved {
  try { const v = JSON.parse(localStorage.getItem(STORE) || 'null'); if (v && typeof v === 'object') return { mode: v.mode === 'together' ? 'together' : 'repeat', style: CHANT_STYLES.some(s => s.id === v.style) ? v.style : 'pop', music: v.music !== false, bpm: [80, 90, 100, 110, 120].includes(v.bpm) ? v.bpm : 90 }; } catch { /* private mode */ }
  return { mode: 'repeat', style: 'pop', music: true, bpm: 90 };
}

export function BeatChant({ ctx }: { ctx: GameCtx }) {
  const { s: settings } = useSettings();
  const first = useMemo(load, []);
  const [mode, setMode] = useState<ChantMode>(first.mode);
  const [style, setStyle] = useState<ChantStyle>(first.style);
  const [music, setMusic] = useState(first.music);
  const [bpm, setBpm] = useState(first.bpm);
  const [voice, setVoice] = useState(false); /* "Say it together" only: the app says each word too */
  const [running, setRunning] = useState(false);
  const [round, setRound] = useState(0);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [beatInBar, setBeatInBar] = useState(-1);
  const [grid, setGrid] = useState<Item[]>(() => { const d = pickDistinct(ctx.pool, WORDS_PER_ROUND); while (d.length < WORDS_PER_ROUND && d.length) d.push(rand(d)); return shuffle(d); });
  const [seen, setSeen] = useState<Set<number>>(new Set()); /* mystery round: cells already revealed */

  const groove = useRef<Groove | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const gridRef = useRef(grid); gridRef.current = grid;
  const voiceRef = useRef(voice); voiceRef.current = voice;
  const roundRef = useRef(round); roundRef.current = round;
  const volume = settings.sound ? settings.volume : 0;

  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify({ mode, style, music, bpm })); } catch { /* ignore */ } }, [mode, style, music, bpm]);
  useEffect(() => { groove.current?.setStyle(style); }, [style]);
  useEffect(() => { groove.current?.setVolume(music ? volume : 0); }, [music, volume]);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const halt = () => { clearTimers(); groove.current?.stop(); stopSpeech(); setRunning(false); setSlot(null); setBeatInBar(-1); };
  useEffect(() => () => { clearTimers(); groove.current?.stop(); stopSpeech(); }, []);

  const start = () => {
    if (!grid.length) return;
    const g = groove.current || (groove.current = createGroove());
    const from = roundRef.current;
    const plan = chantPlan(mode, from);
    g.setStyle(style); g.setVolume(music ? volume : 0); g.setBpm(roundBpm(bpm, from));
    clearTimers(); setRunning(true); setSeen(new Set());
    const later = (ms: number, f: () => void) => { timers.current.push(setTimeout(f, Math.max(0, ms))); };
    let over = false; /* the band keeps counting beats until it is stopped: finish only once */
    g.start(roundBpm(bpm, from), (n, inSec) => {
      const ms = inSec * 1000;
      const sl = plan[n];
      if (!sl) { /* the song is over */
        if (over) return; over = true;
        later(ms, () => { g.stop(); setRunning(false); setSlot(null); setBeatInBar(-1); setRound(0); sfx.win(); ctx.finish(CHANT_ROUNDS - from, CHANT_ROUNDS - from, { title: 'Chant champions!' }); });
        return;
      }
      if (sl.kind === 'break' && plan[n - 1]?.kind !== 'break') { /* a new round: faster, and (except the mystery round) a new order */
        g.setBpm(roundBpm(bpm, sl.round));
        later(ms, () => { setRound(sl.round); if (sl.round < CHANT_ROUNDS - 1) setGrid(x => shuffle(x)); setSeen(new Set()); });
      }
      const beatSec = 60 / roundBpm(bpm, sl.kind === 'count' ? from : sl.round);
      const word = sl.kind === 'listen' || sl.kind === 'together' ? requiredAt(gridRef.current, sl.idx).w : '';
      if (word && (sl.kind === 'listen' || voiceRef.current)) {
        later(ms - 60, () => { g.duck(beatSec * 0.95); say(word, 1.05); });
      }
      later(ms, () => {
        setSlot(sl); setBeatInBar(n % 4);
        if (sl.kind !== 'count' && sl.kind !== 'break' && sl.round === CHANT_ROUNDS - 1 && sl.kind !== 'say') setSeen(x => new Set(x).add(sl.idx));
      });
    });
    breakBars(plan).forEach(b => g.breakAt(b)); /* known in advance, so the drum roll is played in time */
  };
  const toggle = () => { if (running) { halt(); } else start(); };
  useKey(e => { if (e.key === ' ' || e.key.toLowerCase() === 't') { e.preventDefault(); toggle(); } }, [running, mode, style, music, bpm, grid]);

  const mystery = round === CHANT_ROUNDS - 1;
  const active = slot && slot.kind !== 'count' && slot.kind !== 'break' ? slot.idx : -1;
  const cue = !slot ? null
    : slot.kind === 'count' ? <span className="bc-count" key={'c' + slot.n}>{slot.n}{slot.n === 4 ? '!' : ''}</span>
    : slot.kind === 'break' ? <span className="bc-cue fire">🔥 Faster! <span lang="ja">はやくなるよ！</span>{slot.round === CHANT_ROUNDS - 1 ? <> · 🙈 Mystery!</> : null}</span>
    : slot.kind === 'listen' ? <span className="bc-cue listen">👂 Listen <span lang="ja">きいて</span></span>
    : slot.kind === 'say' ? <span className="bc-cue say">🗣️ {mystery && mode === 'repeat' ? 'You first!' : 'Your turn!'} <span lang="ja">{mystery && mode === 'repeat' ? 'さきに言って！' : '言ってみよう！'}</span></span>
    : <span className="bc-cue say">🥁 Together! <span lang="ja">いっしょに！</span></span>;

  return (
    <div className="bc">
      <div className="u-stats"><span>Round {round + 1} / {CHANT_ROUNDS}{mystery ? ' 🙈 Mystery!' : ''}</span><span>{roundBpm(bpm, round)} BPM</span></div>

      <div className="bc-stage" aria-live="polite">
        <div className="bc-dots" aria-hidden="true">{[0, 1, 2, 3].map(i => <i key={i} className={beatInBar === i ? 'on' : ''} />)}</div>
        <div className="bc-cuebox">{cue || <span className="bc-cue idle">{mode === 'repeat' ? '👂 Listen, then 🗣️ repeat!' : '🥁 Say each word on the beat!'}</span>}</div>
      </div>

      <div className={'u-beat bc-grid' + (running ? ' live' : '')} style={{ ['--bc-beat' as string]: `${60 / roundBpm(bpm, round)}s` }}>
        {grid.map((it, i) => {
          const on = active === i;
          const hidden = mystery && running && !seen.has(i);
          const state = on ? (slot?.kind === 'listen' ? ' listen' : ' say') : '';
          return (
            <div key={i} className={'u-bcell' + (on ? ' on' : '') + state} aria-label={hidden ? 'mystery' : it.w}>
              {on && <span className="bc-badge" aria-hidden="true">{slot?.kind === 'listen' ? '👂' : '🗣️'}</span>}
              {hidden ? <span className="u-pic">{on ? '🙈' : '❓'}</span> : <Pic p={it.p} w={it.w} />}
              {!ctx.tv && !hidden && <span className="u-os">{it.w}</span>}
            </div>
          );
        })}
      </div>

      <div className="u-row">
        <button className="u-btn u-main u-big-btn" onClick={toggle}>{running ? '⏸ Pause' : round > 0 ? '▶ Carry on' : '▶ Start the music'}</button>
        {!running && round > 0 && <button className="u-btn" onClick={() => setRound(0)}>↺ From round 1</button>}
      </div>

      <div className="bc-settings" aria-disabled={running}>
        <div className="bc-group" role="group" aria-label="How to chant">
          <button className={'u-chip' + (mode === 'repeat' ? ' on' : '')} disabled={running} onClick={() => setMode('repeat')}>👂→🗣️ Repeat after me</button>
          <button className={'u-chip' + (mode === 'together' ? ' on' : '')} disabled={running} onClick={() => setMode('together')}>🥁 Say it together</button>
        </div>
        <div className="bc-group" role="group" aria-label="Music">
          {CHANT_STYLES.map(st => <button key={st.id} className={'u-chip' + (style === st.id ? ' on' : '')} onClick={() => setStyle(st.id)} title={st.ja}>{st.label}</button>)}
          <button className={'u-chip' + (music ? ' on' : '')} aria-pressed={music} onClick={() => setMusic(m => !m)}>{music ? '🔊 Music on' : '🔇 Music off'}</button>
        </div>
        <div className="bc-group">
          <label className="u-sel">Speed <select value={bpm} onChange={e => setBpm(+e.target.value)} disabled={running}>{[80, 90, 100, 110, 120].map(v => <option key={v} value={v}>{v}</option>)}</select></label>
          {mode === 'together' && <label className="u-sel"><input type="checkbox" checked={voice} onChange={e => setVoice(e.target.checked)} /> Voice helper</label>}
        </div>
      </div>
      <p className="u-muted u-center">{mode === 'repeat' ? 'The app says a word, then the class repeats it on the next beat. Every round is faster. The last round: you say it first!' : 'Everyone says the word on each beat. Every round is faster. The last round is a mystery!'} <span lang="ja">{mode === 'repeat' ? '聞いて、つぎのビートでくりかえそう。' : 'ビートに合わせて言おう。'}</span></p>
    </div>
  );
}
