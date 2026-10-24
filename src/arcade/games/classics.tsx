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
      {item && !done && <div className="cl-target"><Pic p={item.p} className="cl-tpic" /><span className="cl-tj">{meaning(item) && meaning(item) !== item.p ? meaning(item) : ''}</span>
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
            <Pic p={it.p} /><b>{it.w}</b>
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
            {v >= 0 ? <><Pic p={items[v].p} /><small>{items[v].w}</small></> : <span className="cl-q">?</span>}
          </button>
        )))}
      </div>
      <div className="cl-pal" aria-label="Choose a word">
        {items.map((it, i) => <button key={i} className="cl-pb" disabled={!sel} onClick={() => put(i)}><Pic p={it.p} /><b>{it.w}</b><kbd>{i + 1}</kbd></button>)}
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
function Number2048({ ctx }) {
  const goal = ctx.grade <= 4 ? 128 : ctx.grade <= 6 ? 256 : 2048;
  const [g, setG] = useState(() => addTile(addTile([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])));
  const [score, setScore] = useState(0); const [digits, setDigits] = useState(true); const [msg, setMsg] = useState('Swipe or use the arrows. Join the same numbers!'); const [over, setOver] = useState(false); const [last, setLast] = useState(0);
  const board = useRef(null); const gr = useRef(g); gr.current = g; const ov = useRef(false); ov.current = over;
  const maxT = Math.max(...g.flat());
  const go = (d) => {
    if (ov.current) return; const r = move(gr.current, d); if (!r.moved) return;
    const ng = addTile(r.g); setG(ng); setScore(s => s + r.gain);
    if (r.made.length) { const top = Math.max(...r.made); setLast(top); say(words(top), 1); sfx.tick(); }
    const mx = Math.max(...ng.flat());
    if (mx >= goal) { setOver(true); sfx.win(); setMsg('🏆 You made ' + words(goal) + '!'); setTimeout(() => ctx.finish(1, 1, { title: '🔢 Number 2048: ' + words(goal) + '!' }), 1600); }
    else if (stuck(ng)) { setOver(true); sfx.bad(); setMsg('No more moves. Your biggest: ' + words(mx) + '.'); setTimeout(() => ctx.finish(Math.round(Math.log2(mx)), Math.round(Math.log2(goal)), { title: '🔢 Number 2048: ' + words(mx) }), 2000); }
  };
  useDirs(go, board, []);
  return (
    <div className="cl-wrap">
      <div className="cl-hud"><span>⭐ {score}</span><span>Biggest: {maxT}</span><span>Goal: {goal}</span></div>
      <div className="u-row"><button className={'u-chip' + (digits ? ' on' : '')} onClick={() => setDigits(true)}>🔢 Words + numbers</button><button className={'u-chip' + (!digits ? ' on' : '')} onClick={() => setDigits(false)}>🔤 Words only</button></div>
      <div ref={board} className="cl-2048" role="grid" aria-label="Number board">
        {g.flat().map((v, i) => <span key={i} className={'cl-t' + (v ? ' v' + Math.min(v, 4096) : '')}>{v ? <><b>{words(v)}</b>{digits && <small>{v}</small>}</> : ''}</span>)}
      </div>
      <p className="cl-msg">{last ? '“' + words(last) + '”  ' : ''}{msg}</p>
      <Pad onDir={go} />
      <p className="u-small u-center">Two of the same join into one: two + two = four! Read the number words. <span lang="ja">同じ数をくっつけよう。英語の数の読み方を覚えよう！</span></p>
    </div>
  );
}

export const CLASSIC_GAMES = { snake: WordSnake, echo: EchoChain, sudoku: PicSudoku, n2048: Number2048 };
