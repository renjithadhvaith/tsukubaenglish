// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Classic games rebuilt for English lessons (ideas from the open-source "Games on GitHub" list;
   all code here is our own):
   🐍 Word Snake (Snake)          → Read & Write: eat the letters in order to spell the word.
   🔁 Echo Chain (Simon)          → Listen: remember a growing chain of spoken words.
   🧩 Picture Sudoku (Sudoku)     → Think!: 4×4, every row, column and box has each word once.
   🔢 Number 2048 (2048)          → Think!: slide and join tiles; the tiles are English number words. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pic } from '../components/ui';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { refreshCustom } from '../lib/quizbank';
import { esQuizFor } from '../data/esQuiz';
import { lazyGame } from './lazyGame';
import { makeBank, Gate } from './funzone';
import './classics.css';
import { CuteLoader } from '../components/CuteLoader';
import { WordSnake } from './snake';

const rnd = (n) => Math.floor(Math.random() * n);
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const uniqBy = (arr, f) => { const s = new Set(); return arr.filter(x => { const k = f(x); if (s.has(k)) return false; s.add(k); return true; }); };
const meaning = (it) => it.j || (it.p && it.p !== it.w && !it.p.startsWith('#') ? it.p : '');

/* swipe + arrow keys → direction */
function useDirs(onDir, el, deps = []) {
  useEffect(() => {
    const key = (e) => {
      const m = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r' }[e.key];
      if (m && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) { e.preventDefault(); onDir(m); }
    };
    window.addEventListener('keydown', key);
    const node = el.current; let sx = 0, sy = 0, on = false;
    const down = (e) => { on = true; sx = e.clientX; sy = e.clientY; };
    const up = (e) => { if (!on) return; on = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; onDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); };
    node?.addEventListener('pointerdown', down); window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('keydown', key); node?.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}
function Pad({ onDir }) {
  return (
    <div className="cl-pad" aria-label="Direction buttons">
      <button className="u-btn" onClick={() => onDir('u')} aria-label="Up">▲</button>
      <button className="u-btn" onClick={() => onDir('l')} aria-label="Left">◀</button>
      <button className="u-btn" onClick={() => onDir('d')} aria-label="Down">▼</button>
      <button className="u-btn" onClick={() => onDir('r')} aria-label="Right">▶</button>
    </div>
  );
}

/* 🐍 Word Snake lives in ./snake.tsx (v2: canvas snake, wide board, Big screen, teacher options) */
export { snakeWords } from './snake';

/* =====================================================================
   🔁 Echo Chain (Simon) — 🐚 Echo Reef (10 Dec 2026)
   Four clay sea friends (the Google Flow sprites from Clay Ocean Chain) on a real reef photo. Each one holds a word card.
   The friends sing the chain; their word echoes in rings and bubbles. Then the class sings it back by tapping them.
   Swimmers (turtle, dolphin) swim in mid-water; the crab and the octopus stand on the sand with a contact shadow.
   ===================================================================== */
const PADC = ['#FF8A65', '#4DABF7', '#FF6B6B', '#FFA94D'];
const GOAL = 8;
const SEA = (import.meta as any).env?.BASE_URL || '/';
const FRIENDS = [
  { id: 'turtle', name: 'Kame the turtle', swim: true },
  { id: 'crab', name: 'Kani the crab', swim: false },
  { id: 'dolphin', name: 'Iruka the dolphin', swim: true },
  { id: 'octopus', name: 'Tako the octopus', swim: false },
];
const seaImg = (id, mood) => `${SEA}oceanchain/art/${id}-${mood}.webp`;
function useSeaArt() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let left = 0, live = true; const done = () => { if (--left <= 0 && live) setReady(true); };
    const srcs = [`${SEA}oceanchain/art/reef.webp`, ...FRIENDS.flatMap(f => [seaImg(f.id, 'idle'), seaImg(f.id, 'happy')])];
    left = srcs.length; srcs.forEach(src => { const im = new Image(); im.onload = im.onerror = done; im.src = src; });
    const t = setTimeout(() => live && setReady(true), 6000);
    return () => { live = false; clearTimeout(t); };
  }, []);
  return ready;
}
function EchoChain({ ctx }) {
  const items = useMemo(() => shuffle(uniqBy(ctx.pool.length >= 4 ? ctx.pool : ctx.all, i => i.w)).slice(0, 4), [ctx]);
  const ready = useSeaArt();
  const [seq, setSeq] = useState([]); const [pos, setPos] = useState(0); const [lit, setLit] = useState(-1); const [pulse, setPulse] = useState(0);
  const [phase, setPhase] = useState('ready'); const [hard, setHard] = useState(false); const [best, setBest] = useState(0); const [msg, setMsg] = useState('');
  const alive = useRef(true); useEffect(() => () => { alive.current = false; }, []);
  const light = (i) => { setLit(i); setPulse(p => p + 1); };
  const play = async (s) => {
    setPhase('show'); setMsg('👂 Listen and watch… / よく聞いてね');
    await new Promise(r => setTimeout(r, 800));
    for (const i of s) {
      if (!alive.current) return;
      if (!hard) light(i); say(items[i].w, 0.9);
      await new Promise(r => setTimeout(r, Math.max(700, 1100 - s.length * 40)));
      setLit(-1); await new Promise(r => setTimeout(r, 240));
    }
    if (alive.current) { setPhase('you'); setPos(0); setMsg('👆 Your turn! Sing it back: tap the friends in the same order.'); }
  };
  const start = () => { const s = [rnd(4)]; setSeq(s); setBest(0); play(s); };
  const tap = (i) => {
    if (phase !== 'you') return; say(items[i].w, 1); light(i); setTimeout(() => setLit(l => (l === i ? -1 : l)), 420);
    if (i !== seq[pos]) {
      sfx.bad(); ctx.record(items[seq[pos]].w, false); setPhase('over');
      setMsg('🫧 Oops! It was “' + items[seq[pos]].w + '”. Your chain: ' + (seq.length - 1) + '.');
      setTimeout(() => ctx.finish(Math.min(GOAL, seq.length - 1), GOAL, { title: '🐚 Echo Reef: ' + (seq.length - 1) + ' in a row' }), 2000);
      return;
    }
    ctx.record(items[i].w, true);
    if (pos + 1 < seq.length) { setPos(pos + 1); return; }
    const n = seq.length; setBest(n); sfx.good();
    if (n >= GOAL) { setPhase('win'); sfx.win(); setMsg('🏆 ' + GOAL + ' in a row! The whole reef is singing!'); setTimeout(() => ctx.finish(GOAL, GOAL, { title: '🐚 Echo Reef: ' + GOAL + ' in a row!' }), 2600); return; }
    const s = [...seq, rnd(4)]; setSeq(s); setMsg('✨ ' + n + '! One more…'); setTimeout(() => play(s), 800);
  };
  if (items.length < 4) return <p className="u-msg">This game needs at least 4 words.</p>;
  if (!ready) return <CuteLoader emoji="🐢" label="Waking up the sea friends…" ja="うみの なかまを おこしているよ…" />;
  const chain = phase === 'ready' ? 0 : phase === 'you' ? pos : seq.length;
  return (
    <div className="er-wrap">
      <div className="er-top">
        <div className="er-shells" aria-label={'Chain ' + best + ' of ' + GOAL}>
          {Array.from({ length: GOAL }, (_, k) => <span key={k} className={k < best ? 'on' : ''}>🐚</span>)}
        </div>
        <div className="u-row er-modes"><button className={'u-chip' + (!hard ? ' on' : '')} disabled={phase === 'show' || phase === 'you'} onClick={() => setHard(false)}>👀 Lights + sound</button><button className={'u-chip' + (hard ? ' on' : '')} disabled={phase === 'show' || phase === 'you'} onClick={() => setHard(true)}>👂 Sound only (hard)</button></div>
      </div>
      <div className={'er-scene' + (phase === 'win' ? ' party' : '') + (phase === 'you' ? ' yours' : '')} style={{ backgroundImage: `url(${SEA}oceanchain/art/reef.webp)` }}>
        <div className="er-rays" />
        {FRIENDS.map((f, i) => {
          const on = lit === i || phase === 'win';
          return (
            <button key={f.id} className={'er-f ' + (f.swim ? 'swim' : 'sand') + (on ? ' lit' : '')} style={{ ['--pc']: PADC[i], ['--col']: i }}
              onClick={() => tap(i)} disabled={phase !== 'you'} aria-label={items[i].w + ', ' + f.name}>
              <span className="er-card"><Pic p={items[i].p} w={items[i].w} /><b>{items[i].w}</b></span>
              <span className="er-body">
                {!f.swim && <i className="er-shadow" />}
                <img src={seaImg(f.id, on ? 'happy' : 'idle')} alt="" draggable={false} />
                {on && <span className="er-echo" key={pulse}><i /><i /><i /><em /><em /><em /><em /></span>}
              </span>
            </button>
          );
        })}
        {phase === 'ready' && <button className="u-btn u-main er-start" onClick={start}>▶ Start</button>}
      </div>
      <p className="cl-msg er-msg" aria-live="polite">{msg || 'The sea friends sing their words. Remember the order and sing it back! It gets longer each time.'}{phase === 'you' && <small> {chain} / {seq.length}</small>}</p>
      <p className="u-small u-center">Remember the order of the words. <span lang="ja">聞いた順番に、うみの なかまを タップしよう！だんだん長くなるよ。</span></p>
    </div>
  );
}

/* =====================================================================
   🧩 Picture Sudoku (4×4)
   ===================================================================== */
function sudoku4() {
  let g = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
  const sym = shuffle([0, 1, 2, 3]); g = g.map(r => r.map(v => sym[v]));
  const sw = (a, i, j) => { const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; return b; };
  if (Math.random() < .5) g = sw(g, 0, 1); if (Math.random() < .5) g = sw(g, 2, 3); if (Math.random() < .5) g = [g[2], g[3], g[0], g[1]];
  const T = (m) => m[0].map((_, c) => m.map(r => r[c]));
  g = T(g); if (Math.random() < .5) g = sw(g, 0, 1); if (Math.random() < .5) g = sw(g, 2, 3); if (Math.random() < .5) g = [g[2], g[3], g[0], g[1]]; g = T(g);
  return g;
}
const PUZZLES = 3;
function PicSudoku({ ctx }) {
  const items = useMemo(() => shuffle(uniqBy(ctx.pool.length >= 4 ? ctx.pool : ctx.all, i => i.p || i.w)).slice(0, 4), [ctx]);
  const mk = (n) => { const sol = sudoku4(); const holes = 6 + n * 2; const cells = shuffle([...Array(16).keys()]).slice(0, holes); const grid = sol.map(r => r.slice()); cells.forEach(k => { grid[Math.floor(k / 4)][k % 4] = -1; }); return { sol, grid, given: sol.map((r, y) => r.map((_, x) => grid[y][x] >= 0)) }; };
  const [n, setN] = useState(0); const [pz, setPz] = useState(() => mk(0)); const [sel, setSel] = useState(null);
  const [bad, setBad] = useState(null); const [stats, setStats] = useState({ c: 0, a: 0 }); const [msg, setMsg] = useState('Tap an empty square, then choose a word.');
  const put = (v) => {
    if (!sel) return; const [y, x] = sel; if (pz.grid[y][x] >= 0) return;
    const ok = pz.sol[y][x] === v; say(items[v].w, 1);
    setStats(s => ({ c: s.c + (ok ? 1 : 0), a: s.a + 1 })); ctx.record(items[pz.sol[y][x]].w, ok);
    if (!ok) { sfx.bad(); setBad(y * 4 + x); setTimeout(() => setBad(null), 500); setMsg('Not there: “' + items[v].w + '” is already in that row, column or box. Look again!'); return; }
    sfx.tick(); const grid = pz.grid.map(r => r.slice()); grid[y][x] = v; setPz({ ...pz, grid }); setSel(null); setMsg('');
    if (grid.every(r => r.every(c => c >= 0))) {
      sfx.win();
      if (n + 1 >= PUZZLES) { setMsg('🏆 All ' + PUZZLES + ' puzzles solved!'); setTimeout(() => ctx.finish(stats.c + 1, stats.a + 1, { title: '🧩 Picture Sudoku: ' + PUZZLES + ' puzzles' }), 1300); }
      else { setMsg('🎉 Solved! Next puzzle has more empty squares.'); setTimeout(() => { setN(n + 1); setPz(mk(n + 1)); }, 1200); }
    }
  };
  useEffect(() => { const k = (e) => { const d = +e.key; if (d >= 1 && d <= 4) put(d - 1); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); });
  if (items.length < 4) return <p className="u-msg">This game needs at least 4 different words.</p>;
  return (
    <div className="cl-wrap">
      <div className="cl-hud"><span>Puzzle {n + 1}/{PUZZLES}</span><span>✅ {stats.c}</span><span>Tries {stats.a}</span></div>
      <p className="u-small u-center">Each row ↔, column ↕ and 2×2 box has every word once. <span lang="ja">たて・よこ・2×2のブロックに、どの単語も1回ずつ！</span></p>
      <div className="cl-sudoku" role="grid" aria-label="Picture sudoku">
        {pz.grid.map((r, y) => r.map((v, x) => (
          <button key={y + '-' + x} className={'cl-sq' + (pz.given[y][x] ? ' given' : '') + (sel && sel[0] === y && sel[1] === x ? ' sel' : '') + (bad === y * 4 + x ? ' bad' : '') + (x === 1 ? ' br' : '') + (y === 1 ? ' bb' : '')}
            onClick={() => { if (v < 0) setSel([y, x]); else say(items[v].w, 1); }} aria-label={v >= 0 ? items[v].w : 'empty square, row ' + (y + 1) + ' column ' + (x + 1)}>
            {v >= 0 ? <><Pic p={items[v].p} w={items[v].w} /><small>{items[v].w}</small></> : <span className="cl-q">?</span>}
          </button>
        )))}
      </div>
      <div className="cl-pal" aria-label="Choose a word">
        {items.map((it, i) => <button key={i} className="cl-pb" disabled={!sel} onClick={() => put(i)}><Pic p={it.p} w={it.w} /><b>{it.w}</b><kbd>{i + 1}</kbd></button>)}
      </div>
      <p className="cl-msg">{msg}</p>
    </div>
  );
}

/* =====================================================================
   🔢 Number 2048 — tiles are English number words
   ===================================================================== */
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function words(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + words(n % 100) : '');
  return words(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + words(n % 1000) : '');
}
function slide(row) { const a = row.filter(Boolean); const out = []; let gain = 0, made = []; for (let i = 0; i < a.length; i++) { if (a[i] === a[i + 1]) { out.push(a[i] * 2); gain += a[i] * 2; made.push(a[i] * 2); i++; } else out.push(a[i]); } while (out.length < 4) out.push(0); return { out, gain, made }; }
function move(g, d) {
  const rot = (m) => m[0].map((_, c) => m.map(r => r[c]).reverse()); // clockwise
  let m = g.map(r => r.slice()); const times = { l: 0, d: 1, r: 2, u: 3 }[d];
  for (let i = 0; i < times; i++) m = rot(m);
  let gain = 0, made = []; m = m.map(r => { const s = slide(r); gain += s.gain; made.push(...s.made); return s.out; });
  for (let i = 0; i < (4 - times) % 4; i++) m = rot(m);
  return { g: m, gain, made, moved: JSON.stringify(m) !== JSON.stringify(g) };
}
const addTile = (g) => { const e = []; g.forEach((r, y) => r.forEach((v, x) => { if (!v) e.push([y, x]); })); if (!e.length) return g; const [y, x] = e[rnd(e.length)]; const n = g.map(r => r.slice()); n[y][x] = Math.random() < .9 ? 2 : 4; return n; };
const stuck = (g) => ['l', 'r', 'u', 'd'].every(d => !move(g, d).moved);
/* 🔢 Number 2048 + unit questions: after some joins a question from the unit (same bank as the Fun Zone games) pops up.
   Modes: third = every 3rd move that joins tiles (default) · every = every joining move · big = every new biggest tile · off.
   The join always stays; a right answer = +20 bonus ⭐, a wrong one never takes anything away. Only the teacher sees the mode chips. */
const N2Q_MODES = [['third', '❓ Every 3rd join'], ['big', '🆕 New biggest tile'], ['every', '❓ Every join'], ['off', '🚫 No questions']];
function Number2048({ ctx }) {
  const goal = ctx.grade <= 4 ? 128 : ctx.grade <= 6 ? 256 : 2048;
  const L = useLocks();
  const [g, setG] = useState(() => addTile(addTile([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])));
  const [score, setScore] = useState(0); const [digits, setDigits] = useState(true); const [msg, setMsg] = useState('Swipe or use the arrows. Join the same numbers!'); const [over, setOver] = useState(false); const [last, setLast] = useState(0);
  const [mode, setModeS] = useState(() => { const m = store.get('n2048.q', 'third'); return N2Q_MODES.some(x => x[0] === m) ? m : 'third'; });
  const setMode = (m) => { setModeS(m); store.set('n2048.q', m); modeR.current = m; };
  const [q, setQ] = useState(null); const [joins, setJoins] = useState(0);
  const board = useRef(null); const gr = useRef(g); gr.current = g; const ov = useRef(false); ov.current = over;
  const modeR = useRef(mode); modeR.current = mode;
  const asking = useRef(false); const alive = useRef(true); const joinN = useRef(0); const bigMade = useRef(2);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const bank = useMemo(() => {
    void refreshCustom();
    const uid = typeof location !== 'undefined' ? (location.hash.replace(/^#\/?/, '').split('/')[1] || '') : '';
    try { return makeBank(ctx.pool.length >= 4 ? ctx.pool : ctx.all, ctx.sents.filter(x => !x.includes('___')), ctx.grade >= 7, esQuizFor(ctx.gid, uid)); } catch { return null; }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const maxT = Math.max(...g.flat());
  const openQ = () => {
    const nq = bank && bank.ok ? bank.next(false) : null;
    if (!nq) { asking.current = false; return; }
    setQ(nq); if (nq.speak) say(nq.speak);
  };
  const answered = (ok) => {
    ctx.record(q.word, ok);
    if (ok) { setScore(s => s + 20); setMsg('⭐ Correct! +20 bonus'); } else setMsg('The answer was “' + q.answer + '”. Keep going!');
    setQ(null); asking.current = false;
  };
  const go = (d) => {
    if (ov.current || asking.current) return; const r = move(gr.current, d); if (!r.moved) return;
    const ng = addTile(r.g); setG(ng); setScore(s => s + r.gain);
    const mx = Math.max(...ng.flat());
    const finished = mx >= goal || stuck(ng);
    let top = 0;
    if (r.made.length) { top = Math.max(...r.made); setLast(top); say(words(top), 1); sfx.tick(); }
    if (mx >= goal) { setOver(true); sfx.win(); setMsg('🏆 You made ' + words(goal) + '!'); setTimeout(() => ctx.finish(1, 1, { title: '🔢 Number 2048: ' + words(goal) + '!' }), 1600); }
    else if (finished) { setOver(true); sfx.bad(); setMsg('No more moves. Your biggest: ' + words(mx) + '.'); setTimeout(() => ctx.finish(Math.round(Math.log2(mx)), Math.round(Math.log2(goal)), { title: '🔢 Number 2048: ' + words(mx) }), 2000); }
    if (top) {
      joinN.current += 1; setJoins(joinN.current);
      const m = modeR.current; const newBig = top > bigMade.current; if (newBig) bigMade.current = top;
      const want = m === 'every' || (m === 'third' && joinN.current % 3 === 0) || (m === 'big' && newBig);
      if (want && !finished && bank && bank.ok) { asking.current = true; setTimeout(() => { if (alive.current) openQ(); else asking.current = false; }, 700); }
    }
  };
  useDirs(go, board, []);
  const left = 3 - (joins % 3);
  return (
    <div className="cl-wrap">
      <div className="cl-hud"><span>⭐ {score}</span><span>Biggest: {maxT}</span><span>Goal: {goal}</span>{mode === 'third' && bank && bank.ok && <span>❓ in {left} join{left > 1 ? 's' : ''}</span>}</div>
      <div className="u-row"><button className={'u-chip' + (digits ? ' on' : '')} onClick={() => setDigits(true)}>🔢 Words + numbers</button><button className={'u-chip' + (!digits ? ' on' : '')} onClick={() => setDigits(false)}>🔤 Words only</button></div>
      {L.teacher && bank && bank.ok && <div className="u-row u-small cl-qmode"><b>🧑‍🏫 Questions:</b>{N2Q_MODES.map(([k, t]) => <button key={k} className={'u-chip' + (mode === k ? ' on' : '')} onClick={() => setMode(k)}>{t}</button>)}</div>}
      <div className={'cl-gwrap' + (q ? ' asking' : '')}>
        <div ref={board} className="cl-2048" role="grid" aria-label="Number board">
          {g.flat().map((v, i) => <span key={i} className={'cl-t' + (v ? ' v' + Math.min(v, 4096) : '')}>{v ? <><b>{words(v)}</b>{digits && <small>{v}</small>}</> : ''}</span>)}
        </div>
        {q && <Gate q={q} title="❓ Join question!" ja="正解するとボーナス⭐＋20" onDone={answered} />}
      </div>
      <p className="cl-msg">{last ? '“' + words(last) + '”  ' : ''}{msg}</p>
      <Pad onDir={go} />
      <p className="u-small u-center">Two of the same join into one: two + two = four! Read the number words. <span lang="ja">同じ数をくっつけよう。英語の数の読み方を覚えよう！</span>{mode !== 'off' && bank && bank.ok ? <> {mode === 'third' ? 'Every 3rd join' : mode === 'every' ? 'Every join' : 'Every new biggest tile'}: a question about your unit! <span lang="ja">問題に答えるとボーナス！</span></> : null}</p>
    </div>
  );
}


/* 🧭 Monkey Directions lives in games/monkeydirections.tsx (Dec 2026 video-game makeover). */
export const isDirectionsUnit = (pool, sents) => pool.some(i => /^(go straight|turn (left|right))$/i.test(i.w)) || (sents || []).some(x => /go straight|turn (left|right)/i.test(x));
const MonkeyDirectionsLazy = lazyGame(() => import('./monkeydirections').then(m => m.MonkeyDirections));
const MonkeyEscapeLazy = lazyGame(() => import('./monkeyescape').then(m => m.MonkeyEscape), { icon: 'monkey', emoji: '🐒' });
export const CLASSIC_GAMES = { monkey: MonkeyEscapeLazy, directions: MonkeyDirectionsLazy, snake: WordSnake, echo: EchoChain, sudoku: PicSudoku, n2048: Number2048 };
