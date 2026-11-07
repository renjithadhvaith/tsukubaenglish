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
import { makeBank, Gate } from './funzone';
import './classics.css';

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

/* =====================================================================
   🐍 Word Snake
   ===================================================================== */
const N = 11; const ROUNDS = 6;
const DV = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
const OPP = { u: 'd', d: 'u', l: 'r', r: 'l' };
export const snakeWords = (pool) => uniqBy(pool.filter(i => /^[a-z]{3,7}$/i.test(i.w)), i => i.w.toLowerCase());
function WordSnake({ ctx }) {
  const words = useMemo(() => shuffle(snakeWords(ctx.pool.length >= 3 ? ctx.pool : ctx.all)).slice(0, ROUNDS), [ctx]);
  const [wi, setWi] = useState(0); const [got, setGot] = useState(0);
  const [snake, setSnake] = useState([[5, 6], [4, 6], [3, 6]]); const [dir, setDir] = useState('r');
  const [food, setFood] = useState([]); const [lives, setLives] = useState(3); const [score, setScore] = useState(0);
  const [run, setRun] = useState(false); const [msg, setMsg] = useState('Press ▶ Start, then steer with the arrows or swipe.'); const [hits, setHits] = useState(0);
  const st = useRef({}); const board = useRef(null); const dirQ = useRef([]);
  const item = words[wi]; const word = item ? item.w.toLowerCase() : '';
  st.current = { snake, dir, food, word, got, lives, run, wi };
  const place = (sn, w, g) => {
    if (!w) return [];
    const need = w[g]; const pool = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(c => c !== need);
    const letters = [need, ...shuffle(pool).slice(0, 3)];
    const taken = new Set(sn.map(([x, y]) => x + ',' + y)); const out = [];
    for (const l of letters) { let g2 = 0, x, y; do { x = rnd(N); y = rnd(N); g2++; } while ((taken.has(x + ',' + y) || Math.abs(x - sn[0][0]) + Math.abs(y - sn[0][1]) < 3) && g2 < 200); taken.add(x + ',' + y); out.push({ x, y, l }); }
    return out;
  };
  const reset = (keepWord) => { const sn = [[5, 6], [4, 6], [3, 6]]; setSnake(sn); setDir('r'); dirQ.current = []; setFood(place(sn, word, keepWord ? st.current.got : 0)); };
  useEffect(() => { if (item) { setFood(place(snake, word, 0)); setGot(0); say(item.w); } }, [wi, item]); // eslint-disable-line react-hooks/exhaustive-deps
  const turn = (d) => { if (!st.current.run) { if (st.current.lives > 0 && item) { setRun(true); setMsg(''); } } const last = dirQ.current.length ? dirQ.current[dirQ.current.length - 1] : st.current.dir; if (d !== last && d !== OPP[last] && dirQ.current.length < 3) dirQ.current.push(d); };
  useDirs(turn, board, [item]);
  const lose = (why) => { sfx.bad(); setHits(h => h + 1); const nl = st.current.lives - 1; setLives(nl); setRun(false); setMsg(why + (nl > 0 ? ' Press a direction to go again.' : '')); ctx.record(st.current.word, false); reset(true); };
  useEffect(() => {
    if (!run) return;
    const speed = ctx.relax ? 330 : Math.max(150, 260 - wi * 15);
    const t = setInterval(() => {
      const s = st.current; let d = s.dir; if (dirQ.current.length) { d = dirQ.current.shift(); setDir(d); }
      const [hx, hy] = s.snake[0]; const nx = hx + DV[d][0], ny = hy + DV[d][1];
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) { lose('💥 Bump! The wall.'); return; }
      if (s.snake.some(([x, y]) => x === nx && y === ny)) { lose('💥 Ouch! You bit your tail.'); return; }
      const f = s.food.find(q => q.x === nx && q.y === ny);
      let sn = [[nx, ny], ...s.snake];
      if (!f) { sn.pop(); setSnake(sn); return; }
      if (f.l !== s.word[s.got]) { setSnake(sn.slice(0, -1)); lose('❌ “' + f.l + '” is not next. The word needs “' + s.word[s.got] + '”.'); return; }
      sfx.tick(); const g = s.got + 1; setGot(g); setSnake(sn);
      if (g >= s.word.length) {
        sfx.good(); say(s.word); ctx.record(s.word, true); setScore(x => x + 10 * s.word.length); setRun(false);
        setMsg('🎉 ' + s.word + '!'); setFood([]);
        setTimeout(() => { if (s.wi + 1 >= words.length) { setWi(words.length); } else { setWi(s.wi + 1); setSnake([[5, 6], [4, 6], [3, 6]]); setDir('r'); dirQ.current = []; setMsg('Next word! Press a direction.'); } }, 900);
      } else setFood(place(sn, s.word, g));
    }, speed);
    return () => clearInterval(t);
  }, [run, wi]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = wi >= words.length || lives <= 0;
  useEffect(() => { if (done && words.length) { const t = setTimeout(() => ctx.finish(Math.min(wi, words.length), words.length, { title: '🐍 Word Snake: ' + score + ' points' }), lives <= 0 ? 1500 : 600); return () => clearTimeout(t); } }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!words.length) return <p className="u-msg">This game needs at least 3 single words (3 to 7 letters).</p>;
  const cells = []; const body = new Map(snake.map(([x, y], i) => [x + ',' + y, i]));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = x + ',' + y; const b = body.get(k); const f = food.find(q => q.x === x && q.y === y); cells.push(<span key={k} className={'cl-c' + (b === 0 ? ' head' : b !== undefined ? ' body' : '') + (f ? ' food' : '')}>{b === 0 ? '🐍' : f ? f.l : ''}</span>); }
  return (
    <div className="cl-wrap">
      <div className="cl-hud"><span>Word {Math.min(wi + 1, words.length)}/{words.length}</span><span>⭐ {score}</span><span>{'❤️'.repeat(Math.max(0, lives))}{'🖤'.repeat(Math.max(0, 3 - lives))}</span></div>
      {item && !done && <div className="cl-target"><Pic p={item.p} w={item.w} className="cl-tpic" /><span className="cl-tj">{meaning(item) && meaning(item) !== item.p ? meaning(item) : ''}</span>
        <span className="cl-spell" data-w={word} aria-label={'Letters so far: ' + word.slice(0, got)}>{word.split('').map((c, i) => <b key={i} className={i < got ? 'on' : ''}>{i < got ? c : '_'}</b>)}</span>
        <button className="u-btn" onClick={() => say(item.w)} aria-label="Hear the word">🔊</button></div>}
      <div ref={board} className="cl-board" style={{ ['--n']: N }} role="img" aria-label="Snake board">{cells}</div>
      <p className="cl-msg">{msg}</p>
      {!run && !done && <button className="u-btn u-main" onClick={() => { setRun(true); setMsg(''); }}>▶ Start</button>}
      <Pad onDir={turn} />
      <p className="u-small u-center">Eat the letters in order to spell the word. Wrong letter, wall or tail = lose a heart. <span lang="ja">正しい順に文字を食べて単語を作ろう！</span></p>
    </div>
  );
}

/* =====================================================================
   🔁 Echo Chain (Simon)
   ===================================================================== */
const PADC = ['#FF6B6B', '#4DABF7', '#51CF66', '#FCC419'];
const GOAL = 8;
function EchoChain({ ctx }) {
  const items = useMemo(() => shuffle(uniqBy(ctx.pool.length >= 4 ? ctx.pool : ctx.all, i => i.w)).slice(0, 4), [ctx]);
  const [seq, setSeq] = useState([]); const [pos, setPos] = useState(0); const [lit, setLit] = useState(-1);
  const [phase, setPhase] = useState('ready'); const [hard, setHard] = useState(false); const [best, setBest] = useState(0); const [msg, setMsg] = useState('');
  const alive = useRef(true); useEffect(() => () => { alive.current = false; }, []);
  const play = async (s) => {
    setPhase('show'); setMsg('👂 Listen and watch…');
    await new Promise(r => setTimeout(r, 700));
    for (const i of s) {
      if (!alive.current) return;
      if (!hard) setLit(i); say(items[i].w, 0.9);
      await new Promise(r => setTimeout(r, Math.max(650, 1050 - s.length * 40)));
      setLit(-1); await new Promise(r => setTimeout(r, 220));
    }
    if (alive.current) { setPhase('you'); setPos(0); setMsg('👆 Your turn! Tap them in the same order.'); }
  };
  const start = () => { const s = [rnd(4)]; setSeq(s); setBest(0); play(s); };
  const tap = (i) => {
    if (phase !== 'you') return; say(items[i].w, 1); setLit(i); setTimeout(() => setLit(l => (l === i ? -1 : l)), 250);
    if (i !== seq[pos]) {
      sfx.bad(); ctx.record(items[seq[pos]].w, false); setPhase('over');
      setMsg('❌ It was “' + items[seq[pos]].w + '”. Your chain: ' + (seq.length - 1) + '.');
      setTimeout(() => ctx.finish(Math.min(GOAL, seq.length - 1), GOAL, { title: '🔁 Echo Chain: ' + (seq.length - 1) + ' in a row' }), 1800);
      return;
    }
    ctx.record(items[i].w, true);
    if (pos + 1 < seq.length) { setPos(pos + 1); return; }
    const n = seq.length; setBest(n); sfx.good();
    if (n >= GOAL) { setPhase('over'); sfx.win(); setMsg('🏆 ' + GOAL + ' in a row! Amazing memory!'); setTimeout(() => ctx.finish(GOAL, GOAL, { title: '🔁 Echo Chain: ' + GOAL + ' in a row!' }), 1500); return; }
    const s = [...seq, rnd(4)]; setSeq(s); setMsg('✅ ' + n + '! One more…'); setTimeout(() => play(s), 700);
  };
  if (items.length < 4) return <p className="u-msg">This game needs at least 4 words.</p>;
  return (
    <div className="cl-wrap">
      <div className="cl-hud"><span>Chain {phase === 'ready' ? 0 : seq.length}</span><span>Best {best}</span><span>Goal {GOAL}</span></div>
      <div className="u-row"><button className={'u-chip' + (!hard ? ' on' : '')} disabled={phase === 'show' || phase === 'you'} onClick={() => setHard(false)}>👀 Lights + sound</button><button className={'u-chip' + (hard ? ' on' : '')} disabled={phase === 'show' || phase === 'you'} onClick={() => setHard(true)}>👂 Sound only (hard)</button></div>
      <div className="cl-simon">
        {items.map((it, i) => (
          <button key={i} className={'cl-sp' + (lit === i ? ' lit' : '')} style={{ ['--pc']: PADC[i] }} onClick={() => tap(i)} disabled={phase !== 'you'} aria-label={it.w}>
            <Pic p={it.p} w={it.w} /><b>{it.w}</b>
          </button>
        ))}
      </div>
      <p className="cl-msg" aria-live="polite">{msg || 'Words light up and speak. Repeat the chain! It gets longer each time.'}</p>
      {phase === 'ready' && <button className="u-btn u-main" onClick={start}>▶ Start</button>}
      <p className="u-small u-center">Remember the order of the words. <span lang="ja">聞いた順番に単語をタップしよう！だんだん長くなるよ。</span></p>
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


/* =====================================================================
   🐵 Monkey Escape — directions (Go straight / Turn left / Turn right / Stop)
   👂 Listen: hear the directions, then tap where the monkey ends up.
   🧭 Guide: tap direction cards to lead the monkey to the jungle gate before the zookeeper catches it.
   ===================================================================== */
const MN = 5;
const FACE = ['u', 'r', 'd', 'l']; // clockwise
const FV = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] };
const DEF_PLACES = [{ w: 'post office', p: '🏤' }, { w: 'bank', p: '🏦' }, { w: 'park', p: '🌳' }, { w: 'station', p: '🚉' }, { w: 'bakery', p: '🥖' }, { w: 'school', p: '🏫' }, { w: 'hospital', p: '🏥' }, { w: 'shrine', p: '⛩️' }];
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five'];
const PLACE_RE = /^(park|station|post office|supermarket|convenience store|bank|gym|pool|swimming pool|shrine|temple|flower shop|bakery|restaurant|fire station|police box|police station|hospital|school|library|museum|zoo|aquarium|castle|hotel|department store|bookstore|book store|stadium|amusement park|city hall|bus stop|hamburger shop|cafe|café|fish shop|shoe shop|toy shop|clothes shop|drugstore|playground|garden|river|bridge|beach|mountain|farm|gas station|theater|movie theater|tower)$/i;
const isDirWord = (w) => /^(go straight|turn (left|right)|stop|go|turn)$/i.test(w);
export const isDirectionsUnit = (pool, sents) => pool.some(i => /^(go straight|turn (left|right))$/i.test(i.w)) || (sents || []).some(x => /go straight|turn (left|right)/i.test(x));
const key = (x, y) => x + ',' + y;
function bfs(walls, from, to) {
  const q = [from]; const prev = new Map([[key(...from), null]]);
  while (q.length) { const [x, y] = q.shift(); if (x === to[0] && y === to[1]) break;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const nx = x + dx, ny = y + dy, k = key(nx, ny); if (nx < 0 || ny < 0 || nx >= MN || ny >= MN || walls.has(k) || prev.has(k)) continue; prev.set(k, [x, y]); q.push([nx, ny]); } }
  if (!prev.has(key(...to))) return null; const path = []; let c = to; while (c) { path.unshift(c); c = prev.get(key(...c)); } return path;
}
function makeMap(places) {
  for (let tries = 0; tries < 200; tries++) {
    const start = [2, 4]; const gate = [rnd(MN), 0];
    const walls = new Set(); const nW = 5 + rnd(3);
    while (walls.size < nW) { const x = rnd(MN), y = rnd(MN); if ((x === start[0] && y === start[1]) || (x === gate[0] && y === gate[1])) continue; walls.add(key(x, y)); }
    if (!bfs(walls, start, gate)) continue;
    const free = []; for (let y = 0; y < MN; y++) for (let x = 0; x < MN; x++) { const k = key(x, y); if (!walls.has(k) && !(x === start[0] && y === start[1]) && !(x === gate[0] && y === gate[1]) && bfs(walls, start, [x, y])) free.push([x, y]); }
    if (free.length < 4) continue;
    const spots = shuffle(free).slice(0, Math.min(4, places.length)).map((c, i) => ({ x: c[0], y: c[1], ...places[i] }));
    return { start, gate, walls, spots };
  }
  return null;
}
/* path → commands, starting facing up */
function toCommands(path) {
  let f = 'u'; const cmds = [];
  for (let i = 1; i < path.length; i++) {
    const dx = path[i][0] - path[i - 1][0], dy = path[i][1] - path[i - 1][1];
    const nd = Object.keys(FV).find(k => FV[k][0] === dx && FV[k][1] === dy);
    const turn = (FACE.indexOf(nd) - FACE.indexOf(f) + 4) % 4;
    if (turn === 1) cmds.push('Turn right'); else if (turn === 3) cmds.push('Turn left'); else if (turn === 2) { cmds.push('Turn right', 'Turn right'); }
    f = nd; const last = cmds[cmds.length - 1];
    if (last && last.startsWith('Go straight')) { const n = +(last.match(/\d+/) || [1])[0] + 1; cmds[cmds.length - 1] = 'Go straight ' + n; } else cmds.push('Go straight 1');
  }
  return cmds;
}
const sayCmd = (c) => (c.startsWith('Go straight') ? 'Go straight for ' + NUMW[+c.split(' ')[2]] + (c.endsWith(' 1') ? ' block.' : ' blocks.') : c + '.');
function MonkeyEscape({ ctx }) {
  const places = useMemo(() => {
    const ok = (i) => i.p && !isDirWord(i.w) && !/^[A-Za-z0-9¥#]/.test(i.p) && !/[\u3040-\u9fff]/.test(i.p);
    const mine = uniqBy([...ctx.pool, ...ctx.all].filter(i => ok(i) && PLACE_RE.test(i.w.trim())), i => i.w);
    const pick = shuffle(mine).slice(0, 4);
    return pick.length >= 4 ? pick : shuffle(DEF_PLACES).slice(0, 4);
  }, [ctx]);
  const [mode, setMode] = useState('listen'); const [round, setRound] = useState(0); const ROUNDS = 5;
  const [map, setMap] = useState(() => makeMap(places)); const [mon, setMon] = useState({ x: 2, y: 4, f: 'u' }); const [keeper, setKeeper] = useState(null);
  const [cmds, setCmds] = useState([]); const [target, setTarget] = useState(null); const [log, setLog] = useState([]);
  const [msg, setMsg] = useState(''); const [score, setScore] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 }); const [busy, setBusy] = useState(false); const [showText, setShowText] = useState(false); const [answered, setAnswered] = useState(false);
  const alive = useRef(true); useEffect(() => () => { alive.current = false; }, []);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const newRound = (m = mode, r = round) => {
    const mp = makeMap(places); setMap(mp); setMon({ x: mp.start[0], y: mp.start[1], f: 'u' }); setLog([]); setBusy(false); setShowText(false); setAnswered(false);
    if (m === 'listen') {
      const t = mp.spots[rnd(mp.spots.length)]; const c = toCommands(bfs(mp.walls, mp.start, [t.x, t.y]));
      setTarget(t); setCmds(c); setKeeper(null); setMsg('👂 Listen to the directions. Where does the monkey go?');
      setTimeout(() => alive.current && speakAll(c), 500);
    } else { setTarget(null); setCmds([]); { const c = [[0, MN - 1], [MN - 1, MN - 1], [0, MN - 2], [MN - 1, MN - 2]].find(([x, y]) => !mp.walls.has(key(x, y)) && bfs(mp.walls, [x, y], mp.start)) || [0, MN - 1]; setKeeper({ x: c[0], y: c[1], wait: 3 }); } setMsg('🧭 Lead the monkey to the 🌴 jungle gate! The zookeeper starts chasing after 3 moves.'); }
  };
  useEffect(() => { newRound(mode, 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const speakAll = async (c) => { setBusy(true); for (const x of c) { if (!alive.current) return; say(sayCmd(x), 0.85); await wait(1700 + (x.startsWith('Go') ? 400 : 0)); } if (alive.current) { say('Stop. Where are you?', 0.9); setBusy(false); } };
  const animate = async (c) => {
    let m = { x: map.start[0], y: map.start[1], f: 'u' }; setMon(m);
    for (const x of c) { if (!alive.current) return; await wait(350);
      if (x === 'Turn right') m = { ...m, f: FACE[(FACE.indexOf(m.f) + 1) % 4] }; else if (x === 'Turn left') m = { ...m, f: FACE[(FACE.indexOf(m.f) + 3) % 4] };
      else { const n = +x.split(' ')[2]; for (let i = 0; i < n; i++) { m = { ...m, x: m.x + FV[m.f][0], y: m.y + FV[m.f][1] }; setMon(m); await wait(320); } }
      setMon(m); }
  };
  const next = () => { const r = round + 1; if (r >= ROUNDS) { ctx.finish(stats.c, Math.max(1, stats.a), { title: '🐵 Monkey Escape: ' + score + ' points' }); return; } setRound(r); newRound(mode, r); };
  const pickPlace = async (s) => {
    if (mode !== 'listen' || busy || !target) return; setBusy(true); const ok = s.w === target.w;
    ctx.record(target.w, ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 })); setShowText(true); setAnswered(true);
    if (ok) { sfx.good(); setScore(x => x + 100); setMsg('✅ Yes! The ' + target.w + '. Watch the monkey…'); } else { sfx.bad(); setMsg('❌ Not the ' + s.w + '. It was the ' + target.w + '. Watch…'); }
    await animate(cmds); say('It’s the ' + target.w + '.', 0.95); await wait(1200); if (alive.current) next();
  };
  /* Guide mode */
  const doCmd = async (c) => {
    if (mode !== 'guide' || busy) return; say(c + '.', 1); setLog(l => [...l, c]);
    let m = { ...mon };
    if (c === 'Turn right') m.f = FACE[(FACE.indexOf(m.f) + 1) % 4]; else if (c === 'Turn left') m.f = FACE[(FACE.indexOf(m.f) + 3) % 4];
    else { const nx = m.x + FV[m.f][0], ny = m.y + FV[m.f][1]; if (nx < 0 || ny < 0 || nx >= MN || ny >= MN || map.walls.has(key(nx, ny))) { sfx.bad(); setMsg('💥 Bump! You can’t go straight here. Turn left or right.'); ctx.record('Go straight', false); setStats(st => ({ ...st, a: st.a + 1 })); } else { m.x = nx; m.y = ny; sfx.tick(); } }
    setMon(m);
    if (m.x === map.gate[0] && m.y === map.gate[1]) { setBusy(true); sfx.win(); const pts = Math.max(30, 200 - log.length * 10); setScore(x => x + pts); ctx.record('Go straight', true); setStats(st => ({ c: st.c + 1, a: st.a + 1 })); setMsg('🌴 Escaped! +' + pts + ' (' + (log.length + 1) + ' moves)'); say('Stop! You escaped!', 1); await wait(1600); if (alive.current) next(); return; }
    // zookeeper
    setKeeper(k => {
      if (!k) return k; if (k.wait > 0) return { ...k, wait: k.wait - 1 };
      const pth = bfs(map.walls, [k.x, k.y], [m.x, m.y]); const nk = pth && pth.length > 1 ? { x: pth[1][0], y: pth[1][1], wait: 1 } : k; // moves every other turn
      if (nk.x === m.x && nk.y === m.y) { setBusy(true); sfx.bad(); setMsg('🧑‍🌾 Caught! Try a shorter way.'); setStats(st => ({ ...st, a: st.a + 1 })); setTimeout(() => alive.current && next(), 1800); }
      return nk;
    });
  };
  if (!map) return <p className="u-msg">Could not make a map. Try again.</p>;
  const spotAt = (x, y) => map.spots.find(s => s.x === x && s.y === y);
  const ROT = { u: 0, r: 90, d: 180, l: 270 };
  return (
    <div className="cl-wrap">
      <div className="cl-hud"><span>Round {round + 1}/{ROUNDS}</span><span>⭐ {score}</span>{mode === 'guide' && <span>Moves {log.length}</span>}</div>
      <div className="u-row"><button className={'u-chip' + (mode === 'listen' ? ' on' : '')} disabled={busy} onClick={() => { setMode('listen'); setRound(0); newRound('listen', 0); }}>👂 Listen & find</button><button className={'u-chip' + (mode === 'guide' ? ' on' : '')} disabled={busy} onClick={() => { setMode('guide'); setRound(0); newRound('guide', 0); }}>🧭 Guide the monkey</button></div>
      <div className="cl-town" role="grid" aria-label="Town map">
        {Array.from({ length: MN * MN }, (_, i) => { const x = i % MN, y = Math.floor(i / MN); const k = key(x, y); const s = spotAt(x, y); const isM = mon.x === x && mon.y === y; const isK = keeper && keeper.x === x && keeper.y === y; const isG = mode === 'guide' && map.gate[0] === x && map.gate[1] === y;
          return (
            <button key={k} className={'cl-tc' + (map.walls.has(k) ? ' wall' : '') + (s ? ' spot' : '') + (isG ? ' gate' : '') + (answered && target && s && s.w === target.w ? ' good' : '')} disabled={!s || mode !== 'listen' || busy || !target} onClick={() => s && pickPlace(s)} aria-label={s ? s.w : map.walls.has(k) ? 'building' : 'road'}>
              {map.walls.has(k) ? <span aria-hidden="true">🏠</span> : isG ? <span aria-hidden="true">🌴</span> : s ? <><Pic p={s.p} w={s.w} /><small>{s.w}</small></> : null}
              {isM && <span className="cl-mon" aria-label="monkey">🐵<i style={{ transform: 'rotate(' + ROT[mon.f] + 'deg)' }}>▲</i></span>}
              {isK && <span className="cl-keep" aria-label="zookeeper">🧑‍🌾</span>}
            </button>
          ); })}
      </div>
      <p className="cl-msg" aria-live="polite">{msg}</p>
      {mode === 'listen' && <div className="u-row">
        <button className="u-btn" disabled={busy} onClick={() => speakAll(cmds)}>🔊 Hear again</button>
        <button className="u-btn" onClick={() => setShowText(t => !t)}>{showText ? '🙈 Hide words' : '👀 Show words'}</button>
      </div>}
      {mode === 'listen' && showText && <ol className="cl-dirs">{cmds.map((c, i) => <li key={i}>{sayCmd(c)}</li>)}<li>Stop.</li></ol>}
      {mode === 'guide' && <div className="cl-cards">
        <button className="u-btn" disabled={busy} onClick={() => doCmd('Turn left')}>⬅️ Turn left</button>
        <button className="u-btn u-main" disabled={busy} onClick={() => doCmd('Go straight')}>⬆️ Go straight</button>
        <button className="u-btn" disabled={busy} onClick={() => doCmd('Turn right')}>➡️ Turn right</button>
      </div>}
      {mode === 'guide' && log.length > 0 && <p className="u-small u-center">{log.map(c => c + '.').join(' ')}</p>}
      <p className="u-small u-center">{mode === 'listen' ? 'The monkey starts at the bottom, facing up (▲). Listen, follow the way in your head, then tap the place.' : 'The ▲ shows where the monkey is facing. “Turn” only changes the direction. Say each card out loud!'} <span lang="ja">{mode === 'listen' ? 'サルは下から上向きにスタート。道案内を聞いて、着いた場所をタップ！' : '▲がサルの向き。カードを声に出して言いながら、ジャングルの門まで連れて行こう！'}</span></p>
    </div>
  );
}

export const CLASSIC_GAMES = { monkey: MonkeyEscape, snake: WordSnake, echo: EchoChain, sudoku: PicSudoku, n2048: Number2048 };
