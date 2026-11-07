// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: memory-typing games and a sentence pair match.
   Gap Glimpse (a word slides past a narrow gap: catch it, type it), Blink & Type (flash / drift),
   Half & Half (match sentence halves, 1 or 2 players). Original implementations with unit data. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { KEY_SENTENCES, KEY_PAIRS } from '../data/keySentences';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './typegames.css';
import { VocabularyEmoji } from '../components/vocabemoji';

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const norm = (s: string) => (s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[.!?,]+$/g, '').replace(/\s+/g, ' ').trim();
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(p);
function unitKey(ctx: GameCtx): string { try { const p = window.location.hash.replace(/^#\/?/, '').split('/'); return p[0] + '/' + (p[1] || ''); } catch { return ''; } }

type Level = 'easy' | 'medium' | 'hard' | 'master';
const LEVELS: Level[] = ['easy', 'medium', 'hard', 'master'];
const LV_LABEL: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard', master: '達人 Master' };
function typeWords(ctx: GameCtx, max: number) {
  const seen = new Set<string>();
  return ctx.pool.filter(i => /^[A-Za-z][A-Za-z ’'.-]*$/.test(i.w) && i.w.length <= max && !seen.has(i.w.toLowerCase()) && (seen.add(i.w.toLowerCase()), true));
}
export function typeNeed(pool: any[]): string | null { return pool.filter(i => /^[A-Za-z][A-Za-z ’'.-]*$/.test(i.w)).length >= 3 ? null : 'This game needs at least 3 English words.'; }

/* ---------- answer box: keyboard or letter tiles ---------- */
function Answer({ target, tiles, onDone, hint }: { target: string; tiles: boolean; onDone: (ok: boolean, typed: string) => void; hint?: any }) {
  const [val, setVal] = useState(''); const ref = useRef<HTMLInputElement>(null);
  const pool = useMemo(() => { const letters = target.replace(/\s/g, '').split(''); const extra = shuffle('abcdefghijklmnoprstuwy'.split('').filter(c => !target.toLowerCase().includes(c))).slice(0, Math.min(3, Math.max(1, 8 - letters.length))); return shuffle([...letters.map(c => c.toLowerCase()), ...extra]).map((c, i) => ({ c, i })); }, [target]);
  const [used, setUsed] = useState<number[]>([]);
  useEffect(() => { setVal(''); setUsed([]); if (!tiles) setTimeout(() => ref.current?.focus(), 50); }, [target, tiles]);
  const submit = (v = val) => { if (!v.trim()) return; onDone(norm(v) === norm(target), v); };
  const spaced = (v: string) => { let out = ''; let k = 0; for (const ch of target) { if (ch === ' ') { out += ' '; continue; } if (k < v.length) out += v[k++]; } return out; };
  return (
    <div className="tg-answer">
      {hint}
      {tiles ? (
        <>
          <div className="tg-slots" aria-live="polite">{target.split('').map((ch, i) => <span key={i} className={ch === ' ' ? 'sp' : ''}>{ch === ' ' ? '' : (spaced(val)[i] || '')}</span>)}</div>
          <div className="tg-tiles">{pool.map(t => <button key={t.i} className="tg-tile" disabled={used.includes(t.i)} onClick={() => { const nv = val + t.c; setVal(nv); setUsed([...used, t.i]); sfx.tick(); if (nv.length === target.replace(/\s/g, '').length) setTimeout(() => submit(spaced(nv)), 150); }}>{t.c}</button>)}</div>
          <div className="u-row"><button className="u-btn" onClick={() => { setVal(val.slice(0, -1)); setUsed(used.slice(0, -1)); }}>⌫</button><button className="u-btn" onClick={() => { setVal(''); setUsed([]); }}>Clear</button></div>
        </>
      ) : (
        <div className="u-row">
          <input ref={ref} className="tg-input" value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submit(); }} autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder="Type the word…" aria-label="Type the word" />
          <button className="u-btn u-main" disabled={!val.trim()} onClick={() => submit()}>OK</button>
        </div>
      )}
    </div>
  );
}

/* ---------- the shared memory-typing engine ---------- */
type Show = 'gap' | 'flash' | 'drift';
function MemoryType({ ctx, show }: { ctx: GameCtx; show: Show }) {
  const words = useMemo(() => typeWords(ctx, show === 'gap' ? 16 : 22), [ctx, show]);
  const [lv, setLv] = useState<Level>(ctx.grade <= 4 ? 'easy' : 'medium'); const [axis, setAxis] = useState<'h' | 'v'>('h'); const [dir, setDir] = useState<'lr' | 'rl' | 'rand'>('lr');
  const [tiles, setTiles] = useState(ctx.grade <= 4); const [started, setStarted] = useState(false);
  const rounds = useMemo(() => shuffle(words).slice(0, 10), [words, started]); // eslint-disable-line react-hooks/exhaustive-deps
  const [r, setR] = useState(0); const [phase, setPhase] = useState<'count' | 'show' | 'type' | 'result'>('count'); const [n, setN] = useState(3); const [ok, setOk] = useState(false); const [score, setScore] = useState(0); const [replays, setReplays] = useState(0); const [typed, setTyped] = useState(''); const [runDir, setRunDir] = useState<'lr' | 'rl'>('lr'); const [run, setRun] = useState(0);
  const timers = useRef<any[]>([]); const later = (f: () => void, ms: number) => timers.current.push(setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const cur = rounds[r];
  const T = { easy: { gapT: 4200, gapW: 26, flash: 2600, drift: 3600 }, medium: { gapT: 3000, gapW: 16, flash: 1500, drift: 2800 }, hard: { gapT: 2200, gapW: 10, flash: 800, drift: 2000 }, master: { gapT: 1600, gapW: 6, flash: 400, drift: 1400 } }[lv];
  const dur = show === 'gap' ? T.gapT : show === 'flash' ? T.flash : T.drift;
  const begin = (again = false) => {
    timers.current.forEach(clearTimeout); timers.current = [];
    const d = dir === 'rand' ? (Math.random() < 0.5 ? 'lr' : 'rl') : dir; setRunDir(d);
    if (again) { setPhase('show'); setRun(x => x + 1); later(() => setPhase('type'), dur + 150); return; }
    setPhase('count'); setN(3); later(() => setN(2), 600); later(() => setN(1), 1200);
    later(() => { setPhase('show'); setRun(x => x + 1); sfx.whoosh(); }, 1800); later(() => setPhase('type'), 1800 + dur + 150);
  };
  useEffect(() => { if (started && cur) begin(); }, [r, started]); // eslint-disable-line react-hooks/exhaustive-deps
  const name = show === 'gap' ? 'Gap Glimpse' : 'Blink & Type';
  if (!started) return (
    <div className="u-start tg-setup">
      <div className="u-big">{show === 'gap' ? '🕳️' : '⚡'}</div>
      <p>{show === 'gap' ? 'A word slides past a tiny gap. Catch a glimpse, then type it!' : 'A word appears for a moment. Remember it, then type it!'}</p>
      <p className="u-small" lang="ja">{show === 'gap' ? 'すき間から一瞬だけ見える単語を覚えてタイピング！' : '一瞬だけ見える単語を覚えてタイピング！声に出して読むと覚えやすいよ。'}</p>
      {show === 'gap' && <>
        <div className="tg-opt"><b>Movement</b>{[['h', '↔ Sideways'], ['v', '↕ Up/down']].map(([k, l]) => <button key={k} className={'u-chip' + (axis === k ? ' on' : '')} onClick={() => setAxis(k as any)}>{l}</button>)}</div>
        <div className="tg-opt"><b>Direction</b>{[['lr', axis === 'h' ? 'Left → right' : 'Top → down'], ['rl', axis === 'h' ? 'Right → left' : 'Bottom → up'], ['rand', 'Random']].map(([k, l]) => <button key={k} className={'u-chip' + (dir === k ? ' on' : '')} onClick={() => setDir(k as any)}>{l}</button>)}</div>
      </>}
      <div className="tg-opt"><b>Level</b>{LEVELS.map(l => <button key={l} className={'u-chip' + (lv === l ? ' on' : '')} onClick={() => setLv(l)}>{LV_LABEL[l]}</button>)}</div>
      <div className="tg-opt"><b>Answer with</b><button className={'u-chip' + (!tiles ? ' on' : '')} onClick={() => setTiles(false)}>⌨️ Keyboard</button><button className={'u-chip' + (tiles ? ' on' : '')} onClick={() => setTiles(true)}>🔤 Letter tiles</button></div>
      {show === 'gap' && <div className="tg-preview"><div className={'tg-stage ' + axis}><span className="tg-pv">{words[0]?.w || 'English'}</span><div className={'tg-cover a ' + axis} style={{ [axis === 'h' ? 'right' : 'bottom']: 50 + T.gapW / 2 + '%' }} /><div className={'tg-cover b ' + axis} style={{ [axis === 'h' ? 'left' : 'top']: 50 + T.gapW / 2 + '%' }} /></div><p className="u-small">Preview: {LV_LABEL[lv]} · gap {T.gapW}%</p></div>}
      <button className="u-btn u-main u-big-btn" disabled={words.length < 3} onClick={() => setStarted(true)}>Start</button>
    </div>
  );
  if (!cur) return <p className="u-msg">Not enough words here.</p>;
  const done = (good: boolean, t: string) => {
    setOk(good); setTyped(t); setPhase('result'); ctx.record(cur.w, good);
    if (good) { sfx.good(); setScore(s => s + (replays ? 0.5 : 1)); } else sfx.bad();
    say(cur.w);
  };
  const next = () => { setReplays(0); if (r + 1 >= rounds.length) ctx.finish(Math.round(score), rounds.length, { title: name + ' complete!' }); else setR(r + 1); };
  const showPic = lv === 'easy' || ctx.grade <= 4;
  return (
    <div className="u-sent tg-wrap">
      <div className="u-prog"><i style={{ width: (r / rounds.length) * 100 + '%' }} /></div>
      <p className="u-cnt u-center">Word {r + 1} of {rounds.length} · ⭐ {score} · {LV_LABEL[lv]}</p>
      <div className={'tg-stage ' + (show === 'gap' ? axis : 'free')}>
        {phase === 'count' && <span className="tg-count">{n}</span>}
        {phase === 'show' && show === 'gap' && <span key={run} className={`tg-word move-${axis}-${runDir}`} style={{ animationDuration: dur + 'ms' }}>{cur.w}</span>}
        {phase === 'show' && show === 'flash' && <span key={run} className="tg-word flash" style={{ animationDuration: dur + 'ms' }}>{cur.w}</span>}
        {phase === 'show' && show === 'drift' && <span key={run} className={'tg-word drift d' + (run % 3)} style={{ animationDuration: dur + 'ms' }}>{cur.w}</span>}
        {(phase === 'type' || phase === 'result') && <span className="tg-q">{phase === 'result' ? cur.w : '❓'}</span>}
        {show === 'gap' && <><div className={'tg-cover a ' + axis} style={{ [axis === 'h' ? 'right' : 'bottom']: 50 + T.gapW / 2 + '%' }} /><div className={'tg-cover b ' + axis} style={{ [axis === 'h' ? 'left' : 'top']: 50 + T.gapW / 2 + '%' }} /></>}
      </div>
      {phase === 'type' && <Answer target={cur.w} tiles={tiles} onDone={done} hint={showPic && cur.p ? <div className="tg-hint"><VocabularyEmoji word={cur.w} p={cur.p} />{cur.j && <span className="u-small">{cur.j}</span>}</div> : null} />}
      {phase === 'type' && <div className="u-row"><button className="u-btn" onClick={() => { setReplays(x => x + 1); begin(true); }}>🔁 See it again (½ point)</button></div>}
      {phase === 'result' && (
        <div className={'tg-result ' + (ok ? 'good' : 'bad')}>
          <p className="act-report">{ok ? '✅ Correct!' : '❌ Not quite.'} <b>{cur.w}</b>{!ok && typed ? <span className="u-small"> (you typed “{typed}”)</span> : null}</p>
          <div className="u-row"><button className="u-btn" onClick={() => say(cur.w)}>🔊</button><button className="u-btn u-main u-big-btn" onClick={next}>{r + 1 >= rounds.length ? 'See my score' : 'Next ➜'}</button></div>
        </div>
      )}
    </div>
  );
}
export const GapGlimpse = ({ ctx }: { ctx: GameCtx }) => <MemoryType ctx={ctx} show="gap" />;
export function BlinkType({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<Show | ''>('');
  if (!mode) return (
    <div className="u-start">
      <div className="u-big">⚡</div>
      <p>How will the word appear?</p>
      <div className="tg-modes">
        <button className="tg-mode" onClick={() => setMode('flash')}><b>⚡ Flash</b><span>Pops up and disappears</span><span lang="ja">パッと出て消える</span></button>
        <button className="tg-mode" onClick={() => setMode('drift')}><b>🎈 Drift</b><span>Floats around the screen</span><span lang="ja">画面の中を動く</span></button>
      </div>
    </div>
  );
  return <MemoryType ctx={ctx} show={mode as Show} />;
}

/* =====================================================================
   Half & Half: match sentence halves (question ↔ answer, or start ↔ end). 1 or 2 players.
   ===================================================================== */
type Pair = { a: string; b: string };
function pairsFor(ctx: GameCtx): Pair[] {
  const k = unitKey(ctx); const mix = /\/mix$/.test(k);
  const kp = mix ? Object.keys(KEY_PAIRS).filter(x => x.startsWith(ctx.gid + '/')).flatMap(x => KEY_PAIRS[x]) : KEY_PAIRS[k] || [];
  const ks = mix ? Object.keys(KEY_SENTENCES).filter(x => x.startsWith(ctx.gid + '/')).flatMap(x => KEY_SENTENCES[x]) : KEY_SENTENCES[k] || [];
  const clean = (s: string) => s.replace(/___\([^)]*\)/g, '___');
  const out: Pair[] = kp.filter(([q, a]) => !q.includes('___') && !a.includes('___')).map(([q, a]) => ({ a: clean(q), b: clean(a) }));
  for (const s of [...ks, ...ctx.sents].map(clean)) {
    if (s.includes('___')) continue; const w = s.split(' '); if (w.length < 4) continue;
    const cut = Math.ceil(w.length / 2); out.push({ a: w.slice(0, cut).join(' ') + ' …', b: '… ' + w.slice(cut).join(' ') });
  }
  { const sa = new Set<string>(), sb = new Set<string>(); const u = out.filter(x => !sa.has(x.a) && !sb.has(x.b) && (sa.add(x.a), sb.add(x.b), true)); out.length = 0; out.push(...u); }
  if (out.length < 4) ctx.pool.filter(i => /^[A-Za-z]/.test(i.w)).map(i => ({ a: i.w, b: i.j || (i.p && i.p[0] !== '#' && i.p !== i.w ? i.p : '') })).filter(x => x.b).slice(0, 8).forEach(x => out.push(x));
  const seen = new Set<string>(), seenB = new Set<string>(); return shuffle(out.filter(p => !seen.has(p.a) && !seenB.has(p.b) && (seen.add(p.a), seenB.add(p.b), true)));
}
export function pairNeed(_pool: any[]): string | null { return null; }
function Board({ pairs, color, onWin, onMiss, label }: { pairs: Pair[]; color: string; onWin: () => void; onMiss: () => void; label?: string }) {
  const right = useMemo(() => shuffle(pairs.map((p, i) => ({ ...p, i }))), [pairs]);
  const [sel, setSel] = useState(-1); const [done, setDone] = useState<Record<number, boolean>>({}); const [bad, setBad] = useState(-1);
  useEffect(() => { if (pairs.length && Object.keys(done).length === pairs.length) onWin(); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (i: number) => { if (sel < 0 || done[i]) return; if (i === sel) { setDone({ ...done, [i]: true }); setSel(-1); sfx.good(); say(pairs[i].a.replace(' …', '') + ' ' + pairs[i].b.replace('… ', '')); } else { setBad(i); sfx.bad(); onMiss(); setTimeout(() => setBad(-1), 500); } };
  return (
    <div className="hh-board" style={{ ['--pc' as any]: color }}>
      {label && <h3 className="u-center">{label} · {Object.keys(done).length}/{pairs.length}</h3>}
      <div className="hh-cols">
        <div>{pairs.map((p, i) => <button key={i} className={'hh-card' + (sel === i ? ' sel' : '') + (done[i] ? ' done' : '')} disabled={done[i]} onClick={() => { setSel(i); sfx.tick(); }}>{p.a}</button>)}</div>
        <div>{right.map(p => <button key={p.i} className={'hh-card' + (done[p.i] ? ' done' : '') + (bad === p.i ? ' bad' : '')} disabled={done[p.i]} onClick={() => pick(p.i)}>{p.b}</button>)}</div>
      </div>
    </div>
  );
}
export function HalfHalf({ ctx }: { ctx: GameCtx }) {
  const all = useMemo(() => pairsFor(ctx), [ctx]);
  const [players, setPlayers] = useState(0); const [size, setSize] = useState(ctx.grade <= 4 ? 4 : 6); const [round, setRound] = useState(0);
  const [miss, setMiss] = useState([0, 0]); const [winner, setWinner] = useState(-1); const t0 = useRef(0); const [secs, setSecs] = useState(0);
  const set = useMemo(() => shuffle(all).slice(0, Math.min(size, all.length)), [all, size, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const setB = useMemo(() => shuffle(all).slice(0, Math.min(size, all.length)), [all, size, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (players) { t0.current = Date.now(); setMiss([0, 0]); setWinner(-1); } }, [players, round]);
  if (all.length < 3) return <p className="u-msg">This unit needs at least 3 sentence pairs.</p>;
  if (!players) return (
    <div className="u-start">
      <div className="u-big">🧩</div>
      <p>Match each half with its other half: a question and its answer, or the start and end of a sentence.</p>
      <p className="u-small" lang="ja">文の前半と後半（質問と答え）をペアにしよう！</p>
      <div className="tg-opt"><b>Pairs</b>{[4, 6, 8].map(n => <button key={n} className={'u-chip' + (size === n ? ' on' : '')} onClick={() => setSize(n)}>{n}</button>)}</div>
      <div className="tg-modes">
        <button className="tg-mode" onClick={() => setPlayers(1)}><b>👤 1 player</b><span>Beat your best time</span></button>
        <button className="tg-mode" onClick={() => setPlayers(2)}><b>👥 2 players</b><span>Side by side on one screen: who finishes first?</span></button>
      </div>
    </div>
  );
  const win = (p: number) => { if (winner >= 0) return; setWinner(p); setSecs(Math.round((Date.now() - t0.current) / 1000)); sfx.win(); };
  return (
    <div className="u-sent">
      {winner >= 0 ? (
        <div className="tg-result good">
          <p className="act-report">{players === 2 ? `🏆 Player ${winner + 1} wins!` : '🎉 All pairs matched!'} {secs}s · mistakes: {players === 2 ? `P1 ${miss[0]} / P2 ${miss[1]}` : miss[0]}</p>
          <div className="u-row"><button className="u-btn u-main" onClick={() => setRound(x => x + 1)}>🔄 New set</button><button className="u-btn" onClick={() => ctx.finish(Math.max(0, set.length - miss[0]), set.length, { title: players === 2 ? `Player ${winner + 1} wins!` : 'Pairs matched!' })}>Finish</button></div>
        </div>
      ) : <p className="u-center u-muted">Tap a left card, then its matching right card.</p>}
      <div className={players === 2 ? 'hh-two' : ''}>
        <Board key={'a' + round} pairs={set} color="#FF5C6C" label={players === 2 ? '🔴 Player 1' : undefined} onWin={() => win(0)} onMiss={() => setMiss(m => [m[0] + 1, m[1]])} />
        {players === 2 && <Board key={'b' + round} pairs={setB} color="#3FA7FF" label="🔵 Player 2" onWin={() => win(1)} onMiss={() => setMiss(m => [m[0], m[1] + 1])} />}
      </div>
    </div>
  );
}

export const TYPE_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = { gapglimpse: GapGlimpse, blinktype: BlinkType, halfhalf: HalfHalf };
