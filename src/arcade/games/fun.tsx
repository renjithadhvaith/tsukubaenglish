import { requiredAt } from '../lib/arrays';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GameCtx } from './types';
import { Item, isSimpleWord, pickDistinct, rand, shuffle } from '../lib/core';
import { Options, Pic, Progress, Scoreboard, TEAM_NAMES, confetti, useKey } from '../components/ui';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { MicButton } from './classic';

function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds);
  const endRef = useRef(onEnd); endRef.current = onEnd;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t); setTimeout(() => endRef.current(), 0); return 0; } return l - 1; }), 1000);
    return () => clearInterval(t);
  }, [running]);
  return left;
}

/* 7. Balloon Pop
   v34: (1) the answer balloon ALWAYS comes back: if it floats away, a new one is sent at once and the word is said again;
        (2) after 2 misses the right balloon glows; (3) words / phrases are drawn inside the balloon only (long ones are
        shrunk, and items that cannot fit are not used); (4) balloons spread out instead of piling up. */
type Bal = { id: number; it: Item; x: number; y: number; v: number; gold: boolean; popped?: boolean; bad?: boolean; gone?: boolean };
const CJK_RE = /[\u3040-\u30ff\u4e00-\u9faf]/;
const wlen = (s: string) => Array.from(s).reduce((n, ch) => n + (CJK_RE.test(ch) ? 2 : 1), 0);
const textPic = (p: string) => !!p && p[0] !== '#' && (/^[A-Za-z0-9¥]/.test(p) || CJK_RE.test(p));
/** the text a balloon shows, or null when it shows a picture */
const balText = (it: Item, word: boolean): string | null => (word ? it.w : textPic(it.p) ? it.p : null);
const balFits = (it: Item, word: boolean) => { const t = balText(it, word); return t === null || wlen(t.trim()) <= 16; };
const balSize = (t: string) => { const n = wlen(t.trim()); return n <= 4 ? 1.7 : n <= 6 ? 1.4 : n <= 9 ? 1.12 : n <= 12 ? 0.95 : n <= 16 ? 0.82 : 0.7; };

export function Balloon({ ctx }: { ctx: GameCtx }) {
  const word = ctx.choice === 'word';
  const bpool = useMemo(() => { const f = ctx.pool.filter(x => balFits(x, word)); return f.length >= 4 ? f : ctx.pool; }, [ctx.pool, word]);
  const poolRef = useRef(bpool); poolRef.current = bpool;
  const [started, setStarted] = useState(false);
  const [target, setTarget] = useState<Item>(() => rand(bpool));
  const [bals, setBals] = useState<Bal[]>([]);
  const [score, setScore] = useState(0); const [hits, setHits] = useState(0); const [combo, setCombo] = useState(0);
  const [hint, setHint] = useState(false);
  const balsRef = useRef<Bal[]>([]); const idRef = useRef(0); const goldUsed = useRef(false); const failsRef = useRef(0); const hitsRef = useRef(0);
  const tgtRef = useRef(target); tgtRef.current = target;
  hitsRef.current = hits;
  const goal = 15;
  const end = () => ctx.finish(Math.min(hits, goal), goal, { title: score + ' points!' });
  const left = useCountdown(60, started && !ctx.relax, end);
  const commit = (next: Bal[]) => { balsRef.current = next; setBals(next); };
  const failed = () => { failsRef.current++; if (failsRef.current >= 2) setHint(true); };
  useEffect(() => { if (started) say(target.w); }, [target, started]);
  useEffect(() => {
    if (!started) return;
    const mk = (it: Item, gold: boolean, bs: Bal[]): Bal => {
      let x = 50, best = -1; // pick the free-est column so balloons do not pile up
      for (let i = 0; i < 8; i++) {
        const cx = 9 + Math.random() * 74;
        const d = bs.reduce((m, b) => (b.popped || b.y < 70 ? m : Math.min(m, Math.abs(b.x - cx))), 100);
        if (d > best) { best = d; x = cx; }
      }
      return { id: idRef.current++, it, x, y: 105, v: 0.25 + Math.random() * 0.2 + Math.min(hitsRef.current, 12) * 0.012, gold };
    };
    const spawn = setInterval(() => {
      const bs = balsRef.current; const t = tgtRef.current;
      const alive = bs.filter(b => !b.popped && !b.gone);
      if (!alive.some(b => b.it.w === t.w && b.y > -25)) { commit([...bs, mk(t, false, bs)]); return; } // the answer is always on its way
      if (alive.length >= 7) return;
      const others = poolRef.current.filter(x => x.w !== t.w && x.p !== t.p && !alive.some(b => b.it.w === x.w));
      const it = others.length ? rand(others) : t;
      const gold = !goldUsed.current && Math.random() < 0.08; if (gold) goldUsed.current = true;
      commit([...bs, mk(it, gold, bs)]);
    }, 900);
    const again = setInterval(() => say(tgtRef.current.w), 10000); // say it again now and then
    let raf = 0; let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.67); last = now; // same speed on 60 Hz and 120 Hz screens
      let missed = false; const next: Bal[] = [];
      for (const b of balsRef.current) {
        let nb: Bal = { ...b, y: b.y - b.v * dt };
        if (!nb.popped && !nb.gone && nb.y < -30) { nb = { ...nb, gone: true }; if (nb.it.w === tgtRef.current.w) missed = true; }
        if (nb.y < -45 || (nb.popped && nb.y < -5)) continue;
        next.push(nb);
      }
      commit(next);
      if (missed) { // the answer flew away: say it again and send a new one right now
        failed(); say(tgtRef.current.w);
        commit([...balsRef.current, mk(tgtRef.current, false, balsRef.current)]);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { clearInterval(spawn); clearInterval(again); cancelAnimationFrame(raf); };
  }, [started]); // eslint-disable-line react-hooks/exhaustive-deps
  useKey(e => { if (e.key.toLowerCase() === 'r') say(target.w); }, [target]);
  const tap = (b: Bal) => {
    if (b.popped) return;
    if (b.it.w === target.w) {
      sfx.pop(); sfx.good(); ctx.record(target.w, true);
      const c = combo + 1; setCombo(c); const mult = c >= 6 ? 3 : c >= 3 ? 2 : 1;
      setScore(s => s + (b.gold ? 5 : 1) * mult); const h = hits + 1; setHits(h);
      commit(balsRef.current.map(x => (x.id === b.id ? { ...x, popped: true } : x)));
      failsRef.current = 0; setHint(false);
      if (b.gold) confetti(50);
      if (h >= goal && ctx.relax) { setTimeout(end, 500); return; }
      const nxt = rand(poolRef.current.filter(x => x.w !== target.w)) || target; setTarget(nxt);
    } else {
      sfx.bad(); setCombo(0); ctx.record(target.w, false); failed();
      commit(balsRef.current.map(x => (x.id === b.id ? { ...x, bad: true } : x)));
      setTimeout(() => commit(balsRef.current.map(x => (x.id === b.id ? { ...x, bad: false } : x))), 400);
      setTimeout(() => say(tgtRef.current.w), 600); // hear it again
    }
  };
  if (!started) return <div className="u-start"><div className="u-big">🎈</div><p>Listen. Pop the balloon you hear!</p><button className="u-btn u-main u-big-btn" onClick={() => setStarted(true)}>Start</button></div>;
  return (
    <div>
      <div className="u-stats"><span>⭐ {score}</span><span>{combo >= 3 ? `Combo x${combo >= 6 ? 3 : 2}!` : 'Combo ' + combo}</span><span>{ctx.relax ? `${hits} / ${goal}` : `⏱ ${left}s`}</span><button className="u-btn" onClick={() => say(target.w)}>🔊 Again</button></div>
      <div className="u-sky">
        {bals.map(b => {
          const t = balText(b.it, word);
          const glow = hint && !b.popped && b.it.w === target.w;
          return (
            <button key={b.id} className={'u-bal' + (b.gold ? ' gold' : '') + (b.popped ? ' popped' : '') + (glow ? ' hint' : '') + (b.bad ? ' u-bshake' : '')} style={{ left: b.x + '%', top: b.y + '%' }} onClick={() => tap(b)} aria-label={word ? b.it.w : 'Balloon'}>
              {b.popped ? '💥' : t !== null ? <span className="u-bal-txt" style={{ fontSize: balSize(t) + 'rem' }}>{t}</span> : <Pic p={b.it.p} w={b.it.w} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 8. Whack-a-Word */
export function Whack({ ctx }: { ctx: GameCtx }) {
  const [started, setStarted] = useState(false); const [reading, setReading] = useState(false);
  const [target, setTarget] = useState<Item>(() => rand(ctx.pool));
  const [holes, setHoles] = useState<(null | { it: Item; id: number; hit?: 'good' | 'bad' })[]>(Array(9).fill(null));
  const [hits, setHits] = useState(0); const [score, setScore] = useState(0);
  const tgt = useRef(target); tgt.current = target; const id = useRef(0); const goal = 15;
  const end = () => ctx.finish(Math.min(hits, goal), goal, { title: score + ' whacks!' });
  const left = useCountdown(45, started && !ctx.relax, end);
  useEffect(() => { if (started && !reading) say(target.w); }, [target, started, reading]);
  useEffect(() => {
    if (!started) return;
    const speed = Math.max(650, 1300 - hits * 40);
    const t = setInterval(() => {
      setHoles(hs => {
        const n = hs.slice(); const free = n.map((h, i) => (h ? -1 : i)).filter(i => i >= 0);
        n.forEach((h, i) => { if (h && Math.random() < 0.45) n[i] = null; });
        if (!free.length) return n;
        const showTarget = !n.some(h => h && h.it === tgt.current) && Math.random() < 0.6;
        const others = ctx.pool.filter(x => x.p !== tgt.current.p && !n.some(h => h && h.it.p === x.p));
        const it = showTarget || !others.length ? tgt.current : rand(others);
        n[rand(free)] = { it, id: id.current++ }; return n;
      });
    }, speed);
    return () => clearInterval(t);
  }, [started, hits]); // eslint-disable-line react-hooks/exhaustive-deps
  useKey(e => { if (e.key.toLowerCase() === 'r') say(target.w); }, [target]);
  const whack = (i: number) => {
    const h = holes[i]; if (!h || h.hit) return;
    const ok = h.it.w === target.w; ctx.record(target.w, ok);
    setHoles(hs => hs.map((x, k) => (k === i && x ? { ...x, hit: ok ? 'good' : 'bad' } : x)));
    setTimeout(() => setHoles(hs => hs.map((x, k) => (k === i ? null : x))), 350);
    if (ok) {
      sfx.boing(); setScore(s => s + 1); const nh = hits + 1; setHits(nh);
      if (ctx.relax && nh >= goal) { setTimeout(end, 400); return; }
      setTarget(rand(ctx.pool.filter(x => x.w !== target.w)) || target);
    } else sfx.bad();
  };
  if (!started) return (
    <div className="u-start"><div className="u-big">🔨</div><p>{reading ? 'Read the word on each mole. Whack the one that matches the picture!' : 'Listen. Whack the mole with the right picture!'}</p>
      <label className="u-sel"><input type="checkbox" checked={reading} onChange={e => setReading(e.target.checked)} /> Reading mode</label>
      <button className="u-btn u-main u-big-btn" onClick={() => setStarted(true)}>Start</button></div>
  );
  return (
    <div>
      <div className="u-stats"><span>⭐ {score}</span><span>{ctx.relax ? `${hits} / ${goal}` : `⏱ ${left}s`}</span>
        {reading ? <span className="u-target"><Pic p={target.p} w={target.w} /></span> : <button className="u-btn" onClick={() => say(target.w)}>🔊 Again</button>}</div>
      <div className="u-holes">
        {holes.map((h, i) => (
          <button key={i} className={'u-hole' + (h ? ' up' : '') + (h?.hit ? ' ' + h.hit : '')} onClick={() => whack(i)} aria-label={h ? (reading ? h.it.w : 'Mole') : 'Empty hole'}>
            {h && <span className="u-mole"><span className="u-mole-face" aria-hidden="true">🐹</span><span className="u-mole-card">{reading || ctx.choice === 'word' ? <span className="u-w">{h.it.w}</span> : <Pic p={h.it.p} w={h.it.w} />}</span></span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 9. Karuta Duel */
export function Karuta({ ctx }: { ctx: GameCtx }) {
  const cards = useMemo(() => pickDistinct(ctx.pool, 8), [ctx.pool]);
  const [orders] = useState(() => [shuffle(cards), shuffle(cards)]);
  const [left, setLeft] = useState<Item[]>(cards); const [reading, setReading] = useState<Item | null>(null);
  const [score, setScore] = useState([0, 0]); const [freeze, setFreeze] = useState([false, false]); const [flash, setFlash] = useState<string>('');
  const readNext = (pool = left) => { if (!pool.length) return; const c = rand(pool); setReading(c); setTimeout(() => say(c.w), 400); };
  useEffect(() => { readNext(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useKey(e => { if (e.key.toLowerCase() === 'r' && reading) say(reading.w); }, [reading]);
  const tap = (p: number, c: Item) => {
    if (!reading || freeze[p] || !left.includes(c)) return;
    if (c === reading) {
      sfx.good(); const s = score.slice(); s[p] = (s[p] ?? 0) + 1; setScore(s); setFlash(p === 0 ? 'Player 1 got it!' : 'Player 2 got it!');
      const nl = left.filter(x => x !== c); setLeft(nl); setReading(null);
      setTimeout(() => { setFlash(''); if (!nl.length) { const w = s[0] === s[1] ? 'It’s a tie!' : (s[0] ?? 0) > (s[1] ?? 0) ? 'Player 1 wins!' : 'Player 2 wins!'; confetti(); ctx.finish(1, 1, { title: w + ` (${s[0]} – ${s[1]})` }); } else readNext(nl); }, 1100);
    } else {
      sfx.bad(); const f = freeze.slice(); f[p] = true; setFreeze(f);
      setTimeout(() => setFreeze(ff => { const g = ff.slice(); g[p] = false; return g; }), 1500);
    }
  };
  const half = (p: number) => (
    <div className={'u-kside' + (p === 0 && !ctx.tv ? ' flip' : '') + (freeze[p] ? ' frozen' : '')}>
      <div className="u-kscore">Player {p + 1}: {score[p]}{freeze[p] ? ' ❄️' : ''}</div>
      <div className="u-kgrid">
        {requiredAt(orders, p).map(c => (
          <button key={c.w} className={'u-kcard' + (left.includes(c) ? '' : ' gone')} onClick={() => tap(p, c)} aria-label={ctx.choice === 'word' ? c.w : 'Card'}>
            {ctx.choice === 'word' ? <span className="u-w">{c.w}</span> : <Pic p={c.p} w={c.w} />}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div>
      <div className={'u-karuta' + (ctx.tv ? ' side' : '')}>
        {half(0)}
        <div className="u-kmid"><button className="u-btn" onClick={() => reading && say(reading.w)}>🔊 Again</button><span>{flash || (reading ? 'Listen…' : '')}</span></div>
        {half(1)}
      </div>
    </div>
  );
}

/* 10. Bomb Pass */
const CHALLENGES = ['Say it like a robot 🤖', 'Whisper it 🤫', 'Say it very slowly 🐢', 'Say it 3 times fast ⚡', 'Sing it 🎵', 'Say it like a lion 🦁', 'Say it with a big smile 😁'];
export function Bomb({ ctx }: { ctx: GameCtx }) {
  const [phase, setPhase] = useState<'ready' | 'play' | 'boom'>('ready');
  const [it, setIt] = useState<Item>(() => rand(ctx.pool)); const [showWord, setShowWord] = useState(false);
  const [sentenceMode, setSentenceMode] = useState(false); const [turns, setTurns] = useState(0); const [chal, setChal] = useState('');
  const fuse = useRef(0); const startAt = useRef(0);
  const frame = useMemo(() => {
    if (!sentenceMode || !ctx.sents.length) return '';
    const s = rand(ctx.sents); const words = s.split(' ');
    const k = words.findIndex(w => w.replace(/[^A-Za-z]/g, '').toLowerCase() === it.w.toLowerCase());
    if (k >= 0) { words[k] = '___'; return words.join(' '); }
    return 'Make a sentence with “' + it.w + '”.';
  }, [it, sentenceMode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase !== 'play') return;
    let alive = true;
    const loop = () => {
      if (!alive) return;
      const el = (Date.now() - startAt.current) / 1000; const remain = fuse.current - el;
      if (remain <= 0) { sfx.boom(); confetti(140); setChal(rand(CHALLENGES)); setPhase('boom'); return; }
      sfx.tick(); setTimeout(loop, Math.max(120, Math.min(900, remain * 60)));
    };
    loop(); return () => { alive = false; };
  }, [phase]);
  const start = () => { fuse.current = 15 + Math.random() * 25; startAt.current = Date.now(); setTurns(0); setPhase('play'); };
  const next = () => { setTurns(t => t + 1); setShowWord(false); setIt(rand(ctx.pool.filter(x => x !== it)) || it); sfx.whoosh(); };
  useKey(e => { if (e.key === ' ' && phase === 'play') { e.preventDefault(); next(); } }, [phase, it]);
  if (phase === 'ready') return (
    <div className="u-start"><div className="u-big u-bomb-ic">💣</div><p>Say the word, then tap <b>Next</b> (or pass the tablet). Don’t be holding it when it goes POP!</p>
      <label className="u-sel"><input type="checkbox" checked={sentenceMode} onChange={e => setSentenceMode(e.target.checked)} /> Sentence mode</label>
      <button className="u-btn u-main u-big-btn" onClick={start}>Light the fuse!</button></div>
  );
  if (phase === 'boom') return (
    <div className="u-start"><div className="u-big">💥</div><h2>POP!</h2><p className="u-q">Challenge: {chal}</p><p className="u-muted">Word: {it.w}. {turns} words before the POP!</p>
      <div className="u-row"><button className="u-btn u-main" onClick={start}>Again!</button><button className="u-btn" onClick={() => ctx.finish(turns, Math.max(turns, 1), { title: turns + ' words before the POP!' })}>Finish</button></div></div>
  );
  return (
    <div className="u-bomb">
      <div className="u-bomb-ic shake" aria-hidden="true">💣</div>
      <div className="u-big"><Pic p={it.p} w={it.w} /></div>
      {frame ? <p className="u-q">{frame}</p> : null}
      <div className="u-cw">{showWord ? it.w : ''}</div>
      <div className="u-row">
        <button className="u-btn" onClick={() => { setShowWord(true); say(it.w); }}>Help: show word</button>
        <MicButton word={it.w} enabled={ctx.speech} />
        <button className="u-btn u-main u-big-btn" onClick={next}>Next ➜</button>
      </div>
    </div>
  );
}

/* 11. Beat Chant */
export function Beat({ ctx }: { ctx: GameCtx }) {
  const [bpm, setBpm] = useState(90); const [running, setRunning] = useState(false);
  const [round, setRound] = useState(1); const [pos, setPos] = useState(-1); const [voice, setVoice] = useState(false);
  const [grid, setGrid] = useState(() => { const d = pickDistinct(ctx.pool, 8); while (d.length < 8) d.push(rand(d)); return shuffle(d); });
  const posRef = useRef(-1); const roundRef = useRef(1);
  const ROUNDS = 4; const mystery = round === ROUNDS;
  useEffect(() => {
    if (!running) return;
    posRef.current = -1;
    const t = setInterval(() => {
      const p = posRef.current + 1;
      if (p >= 8) {
        if (roundRef.current >= ROUNDS) { clearInterval(t); setRunning(false); setPos(-1); sfx.win(); ctx.finish(ROUNDS, ROUNDS, { title: 'Chant champions!' }); return; }
        roundRef.current += 1; setRound(roundRef.current); setBpm(b => b + 10);
        setGrid(g => shuffle(g)); posRef.current = -1; setPos(-1); sfx.hat(); return;
      }
      posRef.current = p; setPos(p); sfx.kick(); setTimeout(() => sfx.hat(), 60000 / bpm / 2);
      if (voice) say(requiredAt(grid, p).w, 1.1);
    }, 60000 / bpm);
    return () => clearInterval(t);
  }, [running, bpm]); // eslint-disable-line react-hooks/exhaustive-deps
  useKey(e => { if (e.key === ' ' || e.key.toLowerCase() === 't') { e.preventDefault(); setRunning(r => !r); } }, []);
  return (
    <div>
      <div className="u-stats"><span>Round {round} / {ROUNDS}{mystery ? ' 🙈 Mystery!' : ''}</span><span>{bpm} BPM</span></div>
      <div className="u-beat">
        {grid.map((it, i) => (
          <div key={i} className={'u-bcell' + (pos === i ? ' on' : '')} aria-label={it.w}>
            {mystery && pos !== i ? <span className="u-pic">❓</span> : mystery ? <span className="u-pic">🙈</span> : <Pic p={it.p} w={it.w} />}
            {!ctx.tv && !mystery && <span className="u-os">{it.w}</span>}
          </div>
        ))}
      </div>
      <div className="u-row">
        <button className="u-btn u-main u-big-btn" onClick={() => { if (!running) { roundRef.current = round; } setRunning(r => !r); }}>{running ? '⏸ Pause' : '▶ Start the beat'}</button>
        <label className="u-sel">Speed <select value={bpm} onChange={e => setBpm(+e.target.value)} disabled={running}><option value={80}>80</option><option value={90}>90</option><option value={100}>100</option><option value={120}>120</option></select></label>
        <label className="u-sel"><input type="checkbox" checked={voice} onChange={e => setVoice(e.target.checked)} /> Voice helper</label>
      </div>
      <p className="u-muted u-center">Everyone says the word on each beat. The last round is a mystery!</p>
    </div>
  );
}

/* 12. Mystery Picture */
export function Mystery({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = Math.min(6, ctx.pool.length);
  const order = useMemo(() => pickDistinct(ctx.pool, ROUNDS), [ctx.pool, ROUNDS]);
  const [r, setR] = useState(0); const [gone, setGone] = useState<number[]>([]); const [score, setScore] = useState(0);
  const [marks, setMarks] = useState<Record<number, any>>({}); const [solved, setSolved] = useState(false);
  const [spot, setSpot] = useState(false); const [hideChoices, setHideChoices] = useState(ctx.tv); const [auto, setAuto] = useState(!ctx.tv);
  const [xy, setXy] = useState({ x: 50, y: 50 });
  const it = requiredAt(order, r);
  const choices = useMemo(() => it ? shuffle(pickDistinct(ctx.pool, 4, it)) : [], [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const tiles = useMemo(() => shuffle(Array.from({ length: 12 }, (_, i) => i)), [r]);
  useEffect(() => { setGone([]); setMarks({}); setSolved(false); }, [r]);
  useEffect(() => {
    if (!auto || solved || spot) return;
    const t = setInterval(() => setGone(g => (g.length >= 12 ? g : [...g, requiredAt(tiles, g.length)])), ctx.relax ? 2500 : 1500);
    return () => clearInterval(t);
  }, [auto, solved, r, spot, ctx.relax, tiles]);
  const reveal = () => { setSolved(true); setGone(Array.from({ length: 12 }, (_, i) => i)); say(it.w); sfx.win(); };
  const next = () => { if (r + 1 >= ROUNDS) ctx.finish(score, ROUNDS * 12, { title: score + ' mystery points!' }); else setR(r + 1); };
  useKey(e => { if (e.key === ' ') { e.preventDefault(); solved ? next() : setGone(g => (g.length >= 12 ? g : [...g, requiredAt(tiles, g.length)])); } }, [solved, r, tiles]);
  const pick = (c: Item, i: number) => {
    if (solved) return;
    if (c === it) { const pts = Math.max(1, 12 - gone.length); setScore(s => s + pts); setMarks({ [i]: 'good' }); ctx.record(it.w, true); confetti(50); reveal(); }
    else { setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); ctx.record(it.w, false); }
  };
  if (!it) return null;
  return (
    <div>
      <div className="u-stats"><span>Picture {r + 1} / {ROUNDS}</span><span>⭐ {score}</span><span>Points now: {Math.max(1, 12 - gone.length)}</span></div>
      <div className="u-mys" onPointerMove={e => { const b = (e.currentTarget as HTMLElement).getBoundingClientRect(); setXy({ x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 }); }}>
        <div className="u-mys-pic"><Pic p={it.p} w={it.w} /></div>
        {!spot && <div className="u-mys-tiles">{Array.from({ length: 12 }, (_, i) => <button key={i} className={'u-tile' + (gone.includes(i) ? ' gone' : '')} onClick={() => !gone.includes(i) && setGone([...gone, i])} aria-label="Remove tile" />)}</div>}
        {spot && !solved && <div className="u-spot" style={{ background: `radial-gradient(circle at ${xy.x}% ${xy.y}%, transparent 0, transparent 14%, rgba(0,0,0,.96) 17%)` }} />}
        {solved && <div className="u-mys-name">{it.w}</div>}
      </div>
      {!solved && !hideChoices && (gone.length >= 3 || spot) && <Options items={choices} mode={ctx.choice} onPick={pick} marks={marks} />}
      <div className="u-row">
        {!solved ? <><button className="u-btn" onClick={() => setGone(g => (g.length >= 12 ? g : [...g, requiredAt(tiles, g.length)]))}>Remove a tile</button><button className="u-btn u-main" onClick={reveal}>Reveal</button><MicButton word={it.w} enabled={ctx.speech} /></>
          : <button className="u-btn u-main u-big-btn" onClick={next}>Next picture ➜</button>}
      </div>
      <div className="u-row">
        <label className="u-sel"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> Tiles disappear by themselves</label>
        <label className="u-sel"><input type="checkbox" checked={hideChoices} onChange={e => setHideChoices(e.target.checked)} /> Hide choices (shout it!)</label>
        <label className="u-sel"><input type="checkbox" checked={spot} onChange={e => setSpot(e.target.checked)} /> Spotlight</label>
      </div>
    </div>
  );
}

/* 13. Sound Detective */
type SRound = { key: Item; ans: Item; opts: Item[]; kind: 'start' | 'end' };
function buildSoundRounds(pool: Item[]): SRound[] {
  const words = pool.filter(i => isSimpleWord(i.w));
  const rounds: SRound[] = [];
  for (const key of shuffle(words)) {
    if (rounds.length >= 8) break;
    const kw = key.w.toLowerCase();
    const kind: 'start' | 'end' = rounds.length % 2 === 0 ? 'start' : 'end';
    const same = (w: string) => kind === 'start' ? w[0] === kw[0] : w.slice(-2) === kw.slice(-2);
    const matches = words.filter(x => x !== key && x.p !== key.p && same(x.w.toLowerCase()));
    const others = words.filter(x => x !== key && x.p !== key.p && !same(x.w.toLowerCase()));
    if (!matches.length || others.length < 2) continue;
    const ans = rand(matches);
    const opts = shuffle([ans, ...pickDistinct(others.filter(o => o.p !== ans.p), 2)]);
    if (opts.length < 3) continue;
    rounds.push({ key, ans, opts, kind });
  }
  return rounds;
}
export function Sound({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => buildSoundRounds(ctx.pool), [ctx.pool]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, any>>({}); const [first, setFirst] = useState(true); const [lock, setLock] = useState(false);
  const cur = rounds[r];
  const ask = () => cur && say(cur.key.w + '. ' + (cur.kind === 'start' ? 'Which one starts like ' : 'Which one ends like ') + cur.key.w + '?');
  useEffect(() => { const t = setTimeout(ask, 300); return () => clearTimeout(t); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  useKey(e => { if (e.key.toLowerCase() === 'r') ask(); }, [r]);
  if (!cur) return <p className="u-msg">Not enough matching words in this group. Try “All words”.</p>;
  const pick = (it: Item, i: number) => {
    if (lock) return; say(it.w);
    if (it === cur.ans) {
      setLock(true); setMarks({ [i]: 'good' }); sfx.good(); const ns = score + (first ? 1 : 0); setScore(ns);
      setTimeout(() => { if (r + 1 >= rounds.length) ctx.finish(ns, rounds.length); else { setR(r + 1); setMarks({}); setFirst(true); setLock(false); } }, 1200);
    } else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); }
  };
  const hl = (w: string) => cur.kind === 'start' ? <><b className="u-hl">{w[0]}</b>{w.slice(1)}</> : <>{w.slice(0, -2)}<b className="u-hl">{w.slice(-2)}</b></>;
  return (
    <div>
      <Progress v={r / rounds.length} />
      <div className="u-qbox">
        <div className="u-big"><Pic p={cur.key.p} w={cur.key.w} /></div>
        <div className="u-cw">{hl(cur.key.w)}</div>
        <p className="u-q">{cur.kind === 'start' ? 'Which one starts with the same sound?' : 'Which one ends with the same sound?'}</p>
        <button className="u-btn" onClick={ask}>🔊 Listen</button>
      </div>
      <Options items={cur.opts} mode="pic" showWord onPick={pick} marks={marks} cols={3} />
    </div>
  );
}

/* 14. Spell Rescue */
export function Spell({ ctx }: { ctx: GameCtx }) {
  const words = useMemo(() => pickDistinct(ctx.pool.filter(i => isSimpleWord(i.w)), 8), [ctx.pool]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [miss, setMiss] = useState(0);
  const it = words[r]; const w = it ? it.w : '';
  const level = r < 3 ? 1 : r < 6 ? 2 : 3;
  const blanks = useMemo(() => {
    if (!w) return [] as number[];
    if (level === 3) return Array.from({ length: w.length }, (_, i) => i);
    const idx = shuffle(Array.from({ length: w.length }, (_, i) => i)).slice(0, Math.min(level, w.length - 1));
    return idx.sort((a, b) => a - b);
  }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const [filled, setFilled] = useState(0); const [bounce, setBounce] = useState(-1); const [done, setDone] = useState(false);
  const tiles = useMemo(() => {
    const letters = blanks.map(i => w.charAt(i));
    const extra = level === 3 ? [] : shuffle('abcdefghijklmnoprstuwy'.split('').filter(c => !letters.includes(c))).slice(0, 2);
    return shuffle([...letters, ...extra]).map((c, k) => ({ c, k }));
  }, [blanks]); // eslint-disable-line react-hooks/exhaustive-deps
  const [used, setUsed] = useState<number[]>([]);
  useEffect(() => { setFilled(0); setUsed([]); setDone(false); setMiss(0); const t = setTimeout(() => say(w), 300); return () => clearTimeout(t); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!it) return null;
  const tap = (t: { c: string; k: number }) => {
    if (done || used.includes(t.k)) return;
    const blank = blanks[filled]; if (blank === undefined) return; const need = w.charAt(blank);
    if (t.c.toLowerCase() === need.toLowerCase()) {
      sfx.flip(); setUsed([...used, t.k]); const f = filled + 1; setFilled(f);
      if (f >= blanks.length) { setDone(true); sfx.good(); say(w); if (!miss) setScore(s => s + 1); ctx.record(w, !miss); }
    } else { setBounce(t.k); sfx.bad(); setMiss(m => m + 1); setTimeout(() => setBounce(-1), 400); }
  };
  const next = () => { if (r + 1 >= words.length) ctx.finish(score, words.length); else setR(r + 1); };
  return (
    <div className="u-spell">
      <p className="u-cnt u-center">Word {r + 1} of {words.length}, level {level}</p>
      <div className="u-big u-center"><Pic p={it.p} w={it.w} /></div>
      <div className="u-letters" aria-live="polite">
        {w.split('').map((ch, i) => {
          const bi = blanks.indexOf(i);
          const show = bi === -1 || bi < filled;
          return <span key={i} className={'u-letter' + (bi >= 0 ? ' blank' : '') + (bi === filled && !done ? ' next' : '')}>{show ? ch : ''}</span>;
        })}
      </div>
      <div className="u-bank">
        {tiles.map(t => <button key={t.k} className={'u-tok' + (used.includes(t.k) ? ' used' : '') + (bounce === t.k ? ' u-shake' : '')} onClick={() => tap(t)} disabled={used.includes(t.k)}>{t.c}</button>)}
      </div>
      <div className="u-row">
        <button className="u-btn" onClick={() => say(w)}>🔊 Hear it</button>
        {done && <button className="u-btn u-main u-big-btn" onClick={next}>Next word ➜</button>}
      </div>
      {done && <p className="u-center u-note">✏️ Now copy “{w}” in your notebook!</p>}
    </div>
  );
}

/* 15. Lucky Wheel */
export function Wheel({ ctx }: { ctx: GameCtx }) {
  const slices = useMemo(() => {
    const s = ['Say it!', 'Make a sentence', 'Gesture it', ctx.grade >= 5 ? 'Spell it' : 'Say it twice', 'Ask a friend', 'Double points', 'Steal 1 point', 'Teacher’s turn!'];
    return s;
  }, [ctx.grade]);
  const colors = ['#FF5C6C', '#3FA7FF', '#36C27A', '#FFC83D', '#A58BFF', '#FF9F43', '#2EC4B6', '#F78FB3'];
  const [teams, setTeams] = useState(2); const [scores, setScores] = useState([0, 0, 0, 0, 0, 0]); const [turn, setTurn] = useState(0);
  const [angle, setAngle] = useState(0); const [spinning, setSpinning] = useState(false); const [res, setRes] = useState<{ s: string; it: Item } | null>(null);
  const [spins, setSpins] = useState(0); const [clue, setClue] = useState(false);
  const spin = () => {
    if (spinning) return; setRes(null); setClue(false); setSpinning(true); sfx.roll(2.2);
    const k = Math.floor(Math.random() * 8); const target = 360 * 5 + (360 - (k * 45 + 22.5));
    const na = angle - (angle % 360) + target; setAngle(na);
    setTimeout(() => { setSpinning(false); const it = rand(ctx.pool); setRes({ s: requiredAt(slices, k), it }); sfx.coin(); say(it.w); setSpins(x => x + 1); }, 3200);
  };
  useKey(e => { if (e.key === ' ') { e.preventDefault(); spin(); } }, [spinning, angle]);
  const award = (pts: number) => {
    const sc = scores.slice();
    if (res?.s === 'Steal 1 point') { let bi = -1, best = 0; sc.slice(0, teams).forEach((v, k) => { if (k !== turn && v > best) { best = v; bi = k; } }); if (bi >= 0) { sc[bi] = (sc[bi] ?? 0) - 1; sc[turn] = (sc[turn] ?? 0) + 1; } }
    else sc[turn] = (sc[turn] ?? 0) + (res?.s === 'Double points' ? pts * 2 : pts);
    setScores(sc); setRes(null); setClue(false); setTurn((turn + 1) % teams); if (pts) sfx.good();
  };
  const sentenceFor = (it: Item) => {
    const s = ctx.sents.find(x => x.toLowerCase().includes(it.w.toLowerCase()));
    return s ? s.replace(new RegExp(it.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '___') : 'Make your own sentence with “' + it.w + '”.';
  };
  /* 💡 clue: the English for this turn (the whole model sentence when the slice is "Make a sentence", else the word / phrase) */
  const englishFor = (it: Item, s: string) => { if (s === 'Make a sentence') { const f = ctx.sents.find(x => x.toLowerCase().includes(it.w.toLowerCase())); if (f) return f; } return it.w; };
  const grad = 'conic-gradient(' + colors.map((c, i) => `${c} ${i * 45}deg ${(i + 1) * 45}deg`).join(',') + ')';
  return (
    <div className="u-wheelgame">
      <div className="u-row"><label className="u-sel">Teams <select value={teams} onChange={e => setTeams(+e.target.value)}>{[2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
        <button className="u-btn" onClick={() => ctx.finish(1, 1, { title: 'Great spinning! ' + spins + ' spins.' })}>Finish</button></div>
      <Scoreboard scores={scores.slice(0, teams)} turn={turn} onTap={(i, d) => { const sc = scores.slice(); sc[i] = Math.max(0, (sc[i] ?? 0) + d); setScores(sc); }} />
      <div className="u-wheel-wrap">
        <div className="u-pointer" aria-hidden="true">▼</div>
        <div className="u-wheel" style={{ background: grad, transform: `rotate(${angle}deg)` }}>
          {/* each word sits in a full-size layer turned to its slice; the word is placed near the rim (percent of the wheel, so it fits any size) */}
          {slices.map((s, i) => <div key={i} aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transform: `rotate(${i * 45 + 22.5}deg)` }}><span className="u-slice" style={{ top: '8%', width: '30%', marginLeft: '-15%', transform: 'none', fontSize: 'clamp(.6rem, 2.7vw, .85rem)', textShadow: '0 1px 0 rgba(255,255,255,.55)' }}>{s}</span></div>)}
        </div>
        <button className="u-spin" onClick={spin} disabled={spinning}>{spinning ? '…' : 'SPIN'}</button>
      </div>
      {res && (
        <div className="u-wres">
          <h2>{TEAM_NAMES[turn]} team: {res.s}</h2>
          {res.s !== 'Teacher’s turn!' && <div className="u-big"><Pic p={res.it.p} w={res.it.w} /></div>}
          {res.s === 'Make a sentence' && <p className="u-q">{sentenceFor(res.it)}</p>}
          {res.s === 'Teacher’s turn!' && <p className="u-q">The teacher says a word. Everyone answers!</p>}
          {res.s !== 'Teacher’s turn!' && (clue
            ? <p className="u-q">👀 <b>{englishFor(res.it, res.s)}</b></p>
            : <div className="u-row"><button className="u-btn" onClick={() => setClue(true)}>💡 Clue: show the English</button></div>)}
          <div className="u-row"><button className="u-btn u-main" onClick={() => award(1)}>Done! +1</button><button className="u-btn" onClick={() => award(0)}>No point</button><button className="u-btn" onClick={() => say(clue ? englishFor(res.it, res.s) : res.it.w)}>🔊</button></div>
        </div>
      )}
    </div>
  );
}

/* 16. Shop Challenge */
const isFood = (g: string) => /food/i.test(g); const isDrink = (g: string) => /drink/i.test(g); const isDessert = (g: string) => /dessert/i.test(g);
export function Shop({ ctx }: { ctx: GameCtx }) {
  const menu = useMemo(() => ctx.all.filter(i => i.price !== undefined), [ctx.all]);
  const [mode, setMode] = useState<'' | 'budget' | 'price'>('');
  if (!mode) return (
    <div className="u-start"><div className="u-big">🛒</div><p>Welcome to the Learning Hub Restaurant!</p>
      <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => setMode('budget')}>Budget Lunch</button><button className="u-btn u-big-btn" onClick={() => setMode('price')}>How much is it?</button></div></div>
  );
  return mode === 'budget' ? <ShopBudget ctx={ctx} menu={menu} /> : <ShopPrice ctx={ctx} menu={menu} />;
}
function ShopBudget({ ctx, menu }: { ctx: GameCtx; menu: Item[] }) {
  const R = 3;
  const [r, setR] = useState(0); const [ok, setOk] = useState(0);
  const budget = useMemo(() => rand([500, 800, 1000]), [r]);
  const [tray, setTray] = useState<Item[]>([]); const [wiggle, setWiggle] = useState(false); const [order, setOrder] = useState('');
  const total = tray.reduce((a, b) => a + (b.price || 0), 0);
  const has = { food: tray.some(i => isFood(i.group)), drink: tray.some(i => isDrink(i.group)), dessert: tray.some(i => isDessert(i.group)) };
  const add = (it: Item) => { if (order) return; if (total + (it.price || 0) > budget) { setWiggle(true); sfx.bad(); setTimeout(() => setWiggle(false), 450); return; } setTray([...tray, it]); sfx.coin(); say(it.w); };
  const finish = () => {
    if (!has.food || !has.drink || !has.dessert) { sfx.bad(); return; }
    const names = tray.map(i => i.w); const list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
    const s = 'I’d like ' + list + '.'; setOrder(s); say(s); setTimeout(() => say('That’s ' + total + ' yen.'), 2600); setOk(o => o + 1); sfx.win();
  };
  const next = () => { if (r + 1 >= R) ctx.finish(ok, R, { title: 'Great shopping!' }); else { setR(r + 1); setTray([]); setOrder(''); } };
  const groups = ['Food', 'Japanese food', 'Drinks', 'Dessert'].map(g => ({ g, items: menu.filter(i => i.group === g) })).filter(x => x.items.length);
  return (
    <div className="u-shop">
      <div className="u-stats"><span>Customer {r + 1} / {R}</span><span>💴 Budget: {budget} yen</span><span className={wiggle ? 'u-shake' : ''}>🧾 Total: {total} yen</span></div>
      <p className="u-q u-center">Order a lunch: one food {has.food ? '✓' : ''}, one drink {has.drink ? '✓' : ''} and one dessert {has.dessert ? '✓' : ''}.</p>
      <div className={'u-tray' + (wiggle ? ' u-shake' : '')}>
        {tray.length ? tray.map((i, k) => <button key={k} className="u-titem" onClick={() => !order && setTray(tray.filter((_, x) => x !== k))}><Pic p={i.p} w={i.w} /><span>{i.w}</span></button>) : <span className="u-muted">Your tray is empty. Tap the menu!</span>}
      </div>
      {order ? <div className="u-center"><p className="u-q">Say it: “{order}”</p><p className="u-q">“That’s {total} yen.”</p><button className="u-btn u-main u-big-btn" onClick={next}>Next customer ➜</button></div>
        : <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={finish} disabled={!tray.length}>Order!</button></div>}
      {groups.map(G => (
        <div key={G.g}><h3 className="u-menu-h">{G.g}</h3>
          <div className="u-menu">{G.items.map(i => <button key={i.w} className="u-mitem" onClick={() => add(i)}><Pic p={i.p} w={i.w} /><span>{i.w}</span><b>{i.price} yen</b></button>)}</div>
        </div>
      ))}
    </div>
  );
}
function ShopPrice({ ctx, menu }: { ctx: GameCtx; menu: Item[] }) {
  const order = useMemo(() => shuffle(menu).slice(0, Math.min(8, menu.length)), [menu]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, any>>({}); const [lock, setLock] = useState(false); const [first, setFirst] = useState(true);
  const it = requiredAt(order, r);
  const prices = useMemo(() => {
    const p = it.price || 0; const s = new Set<number>([p]);
    while (s.size < 4) { const d = (Math.floor(Math.random() * 20) + 1) * 10 * (Math.random() < 0.5 ? -1 : 1); if (p + d >= 0) s.add(p + d); }
    return shuffle(Array.from(s));
  }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { say('How much is the ' + it.w + '?'); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const items = prices.map(p => ({ w: p + ' yen', p: '¥' + p, j: '', group: '' })) as Item[];
  const pick = (_c: Item, i: number) => {
    if (lock) return;
    if (prices[i] === it.price) {
      setLock(true); setMarks({ [i]: 'good' }); sfx.good(); say('It’s ' + it.price + ' yen.'); const ns = score + (first ? 1 : 0); setScore(ns);
      setTimeout(() => { if (r + 1 >= order.length) ctx.finish(ns, order.length); else { setR(r + 1); setMarks({}); setLock(false); setFirst(true); } }, 1500);
    } else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); }
  };
  return (
    <div>
      <Progress v={r / order.length} />
      <div className="u-qbox"><div className="u-big"><Pic p={it.p} w={it.w} /></div><div className="u-cw">{it.w}</div><p className="u-q">How much is it?</p></div>
      <Options items={items} mode="word" onPick={pick} marks={marks} />
    </div>
  );
}
