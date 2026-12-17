// @ts-nocheck -- checked by Puzzle Dojo tests; the rules live in logic.ts (strict)
/* 🥷 Tsunagi's Puzzle Dojo (Dec 2026) — sixteen logic puzzles (12 + Detective Grid, Sea Battle, Island Bridges, Picture Sudoku on 17 Dec) inspired by Simon Tatham's Portable Puzzle Collection
   (https://www.chiark.greenend.org.uk/~sgtatham/puzzles/ — the puzzle ideas only; every line of code here is our own).
   English is woven in, never in the way:
   💡 a hint costs one English question (answer it → the hint appears; wrong → the right answer is shown, try again later);
   ⭐ after each solved puzzle a bonus question can add +50 points;
   🔤 Word Slide spells the unit's words, 🎨 Paint Flood and 🔮 Color Code say the color words, 🖼️ Picture Logic draws an English word.
   Belts (white → black) grow with the stars kept on this device. 3 levels each: ⭐ Easy · ⭐⭐ Medium · ⭐⭐⭐ Hard. */
import { useEffect, useRef, useState } from 'react';
import type { Hooks, Q } from '../funzone';
import { Gate } from '../funzone';
import { store } from '../../lib/core';
import { sfx } from '../../lib/sfx';
import { isDemo } from '../../lib/demo';
import { Tsunagi } from '../../components/tsunagi';
import { FlipBoard, SlideBoard, PopBoard, MinesBoard, FloodBoard, UntangleBoard, NetBoard, PegBoard, CodeBoard, PictureBoard, TentsBoard, AkariBoard } from './boards';
import { DetectiveBoard, SeaBoard, BridgesBoard, SudokuBoard } from './boards2';
import { HOW } from './rules';
import './puzzledojo.css';

export const PUZZLES: { id: string; emoji: string; name: string; ja: string; from: string; C: any; rule: string; ruleJa: string; tint: string }[] = [
  { id: 'flip', emoji: '🏮', name: 'Lantern Flip', ja: 'ちょうちんフリップ', from: 'Flip', C: FlipBoard, tint: '#f97316', rule: 'Tap a lantern: it and its neighbours (up, down, left, right) switch on or off. Light every lantern!', ruleJa: 'タップすると、そのちょうちんと上下左右がON/OFF。ぜんぶ光らせよう！' },
  { id: 'slide', emoji: '🔤', name: 'Word Slide', ja: 'ワードスライド', from: 'Fifteen', C: SlideBoard, tint: '#0ea5e9', rule: 'Slide the letter tiles into the empty space to spell the word (⭐ tiles go after the word). Tap any tile in line with the gap.', ruleJa: 'タイルをすべらせて、英単語をつくろう。⭐は単語のあと。' },
  { id: 'pop', emoji: '🍬', name: 'Candy Pop', ja: 'キャンディポップ', from: 'Same Game', C: PopBoard, tint: '#ec4899', rule: 'Tap a group of 2 or more matching candies to pop them. Big groups = big points! Clear the whole box for ⭐⭐⭐.', ruleJa: '同じキャンディが2つ以上つながっていたらタップ。大きなグループほど高得点！' },
  { id: 'mines', emoji: '🥷', name: 'Ninja Mines', ja: '忍者マインズ', from: 'Mines', C: MinesBoard, tint: '#475569', rule: 'Numbers tell you how many traps touch that square. Open every safe square! Long-press (or 🚩 mode) to flag a trap. The first tap is always safe.', ruleJa: '数字はまわりのワナの数。安全なマスをぜんぶ開けよう。長押しで🚩。' },
  { id: 'flood', emoji: '🎨', name: 'Paint Flood', ja: 'ペイントフラッド', from: 'Flood', C: FloodBoard, tint: '#8b5cf6', rule: 'The paint starts in the top-left corner. Choose a color (say it!) and the paint spreads. Make the whole board one color before the moves run out.', ruleJa: '左上から色を広げよう。色の名前を言いながら選んでね。' },
  { id: 'untangle', emoji: '🧶', name: 'Yarn Untangle', ja: '毛糸ほどき', from: 'Untangle', C: UntangleBoard, tint: '#ef4444', rule: 'Drag the yarn balls so that no two strings cross. Red strings cross something; green strings are free.', ruleJa: '毛糸玉を動かして、糸が交わらないようにしよう。赤＝交わっている。' },
  { id: 'net', emoji: '⚡', name: 'Power Town', ja: 'パワータウン', from: 'Net', C: NetBoard, tint: '#eab308', rule: 'Tap a tile to turn it. Connect every house 🏠 to the power station ⚡ with no loose wires.', ruleJa: 'タイルを回して、すべての家🏠に電気⚡をとどけよう。' },
  { id: 'pegs', emoji: '🪵', name: 'Peg Jump', ja: 'ペグジャンプ', from: 'Pegs', C: PegBoard, tint: '#a16207', rule: 'Tap a peg, then tap an empty hole two steps away: it jumps over a peg and that peg is taken away. Finish with only ONE peg!', ruleJa: 'ペグをとびこえて取ろう。最後に1本だけ残せばクリア！' },
  { id: 'code', emoji: '🔮', name: 'Color Code', ja: 'カラーコード', from: 'Guess', C: CodeBoard, tint: '#6366f1', rule: 'Guess the secret colors. ● = right color in the right place. ○ = right color, wrong place. Say each color as you tap it!', ruleJa: 'ひみつの色をあてよう。●＝場所も色も正解、○＝色だけ正解。' },
  { id: 'picture', emoji: '🖼️', name: 'Picture Logic', ja: 'お絵かきロジック', from: 'Pattern', C: PictureBoard, tint: '#14b8a6', rule: 'The numbers say how many squares in a row are filled, in order. Fill the right squares and an English word appears! Drag to paint.', ruleJa: '数字のヒントでマスをぬると、英単語の絵が出てくるよ！' },
  { id: 'tents', emoji: '⛺', name: 'Camp Tsukuba', ja: 'キャンプつくば', from: 'Tents', C: TentsBoard, tint: '#16a34a', rule: 'Every tree 🌳 gets one tent ⛺ next to it (up, down, left or right). Tents never touch, not even corners. The numbers say how many tents are in each row and column.', ruleJa: '木🌳のとなりにテント⛺を1つ。テントどうしはくっつかない。数字は列のテントの数。' },
  { id: 'akari', emoji: '💡', name: 'Lantern House', ja: 'ちょうちんハウス', from: 'Light Up', C: AkariBoard, tint: '#f59e0b', rule: 'Put lanterns 🏮 in the rooms. Light shines up, down, left and right until a wall. Light every room, but two lanterns must never see each other. A number = lanterns touching that wall.', ruleJa: 'ちょうちんで部屋をぜんぶ明るく。ちょうちんどうしが見えてはダメ。数字＝となりのちょうちんの数。' },
  { id: 'detective', emoji: '🕵️', name: 'Detective Grid', ja: '名たんていグリッド', from: 'logic grid puzzles', C: DetectiveBoard, tint: '#6366f1', rule: 'Read the English clues and find out who has which pet (and who likes which color or food). Mark ✗ for "no" and ✓ for "yes".', ruleJa: '英語のヒントを読んで、だれがどのペットか（好きな色・食べ物も）を当てよう。✗＝ちがう、✓＝そう。' },
  { id: 'sea', emoji: '🚢', name: 'Sea Battle', ja: 'シーバトル', from: 'Battleships', C: SeaBoard, tint: '#0284c7', rule: 'Find all the hidden ships. The numbers say how many ship squares are in each row and column. Ships never touch, not even at corners. Say the square: “B-4!”', ruleJa: 'かくれた船をぜんぶ見つけよう。数字はその列の船のマスの数。船どうしはくっつかない。マスの名前を言おう：「B-4！」' },
  { id: 'bridges', emoji: '🌉', name: 'Island Bridges', ja: 'アイランドブリッジ', from: 'Hashi (Bridges)', C: BridgesBoard, tint: '#0f766e', rule: 'Join the islands with bridges. Each island’s number = how many bridges touch it. Bridges go straight, never cross, and at most 2 join the same two islands. All islands must be joined.', ruleJa: '島を橋でつなごう。島の数字＝その島の橋の数。橋はまっすぐ、交わらない、同じ島どうしは2本まで。ぜんぶの島をつなげよう。' },
  { id: 'sudoku', emoji: '🍱', name: 'Picture Sudoku', ja: 'ピクチャー数独', from: 'Sudoku', C: SudokuBoard, tint: '#f97316', rule: 'Put the fruits in the squares. Every row, every column and every box has each fruit exactly once. Say each fruit as you place it!', ruleJa: 'マスにフルーツを入れよう。どの行・列・ブロックにも、同じフルーツは1つずつ。置くときにフルーツの名前を言おう！' },
];
export const BELTS: { at: number; name: string; ja: string; c: string }[] = [
  { at: 0, name: 'White Belt', ja: '白帯', c: '#f8fafc' }, { at: 5, name: 'Yellow Belt', ja: '黄帯', c: '#facc15' }, { at: 12, name: 'Orange Belt', ja: 'オレンジ帯', c: '#fb923c' },
  { at: 20, name: 'Green Belt', ja: '緑帯', c: '#22c55e' }, { at: 30, name: 'Blue Belt', ja: '青帯', c: '#3b82f6' }, { at: 45, name: 'Purple Belt', ja: '紫帯', c: '#a855f7' },
  { at: 62, name: 'Brown Belt', ja: '茶帯', c: '#92400e' }, { at: 80, name: 'Black Belt', ja: '黒帯', c: '#111827' }, { at: 100, name: 'Puzzle Master', ja: '名人', c: '#d4af37' },
];
export const beltFor = (stars: number) => [...BELTS].reverse().find(b => stars >= b.at)!;
const DIFF = [{ s: '⭐', n: 'Easy', ja: 'かんたん', pts: 100 }, { s: '⭐⭐', n: 'Medium', ja: 'ふつう', pts: 200 }, { s: '⭐⭐⭐', n: 'Hard', ja: 'むずかしい', pts: 300 }];
type Prog = Record<string, number[]>;
const PKEY = 'pdojo.prog';
export const totalStars = (p: Prog) => Object.values(p).reduce((s, a) => s + a.reduce((x, y) => x + (y || 0), 0), 0);

function Belt({ c, small }: { c: string; small?: boolean }) { return <svg className={'pd-belt' + (small ? ' sm' : '')} viewBox="0 0 64 28" aria-hidden><rect x="2" y="8" width="60" height="9" rx="3" fill={c} stroke="#0003" /><path d="M26 6h12v13H26z" fill={c} stroke="#0004" /><path d="M28 18l-6 9M36 18l6 9" stroke={c} strokeWidth="5" strokeLinecap="round" /><path d="M28 18l-6 9M36 18l6 9" stroke="#0002" strokeWidth="1" /></svg>; }
function Confetti() { return <div className="pd-confetti" aria-hidden>{[...Array(36)].map((_, i) => <i key={i} style={{ left: (i * 37) % 100 + '%', animationDelay: (i % 9) * 0.07 + 's', background: ['#f43f5e', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#fb923c'][i % 6], transform: `rotate(${i * 29}deg)` }} />)}</div>; }

/** 📖 the full rules: short line, numbered steps, small picture examples, a tip — English, or Japanese with one tap */
function Rules({ P, ja, setJa, onOk }) {
  const h = HOW[P.id]; const L = ja ? 1 : 0;
  return <div className="pd-rules">
    <p className="pd-rlead">{ja ? P.ruleJa : P.rule}</p>
    {h && <>
      <ol className="pd-steps" lang={ja ? 'ja' : 'en'}>{h.steps.map((st, i) => <li key={i}>{st[L]}</li>)}</ol>
      {h.ex?.map((e, i) => <div key={i} className="pd-ex"><div className="pd-expic" aria-hidden>{e.pic.map((r, j) => <div key={j}>{r}</div>)}</div><p lang={ja ? 'ja' : 'en'}>{ja ? e.ja : e.en}</p></div>)}
      <p className="pd-tip" lang={ja ? 'ja' : 'en'}>💡 <b>{ja ? 'コツ' : 'Tip'}:</b> {h.tip[L]}</p>
    </>}
    <div className="u-row pd-rbtns"><button className="u-btn pd-mini" onClick={() => setJa(v => !v)} aria-pressed={ja}>{ja ? '🇬🇧 English' : '🇯🇵 日本語'}</button><button className="u-btn u-main pd-mini" onClick={onOk}>OK 👍</button></div>
  </div>;
}

export function PuzzleDojoFZ({ hooks, items = [] }: { hooks: Hooks; items?: { w: string; p: string }[] }) {
  const [prog, setProg] = useState<Prog>(() => store.get<Prog>(PKEY, {})); const [pid, setPid] = useState<string | null>(null); const [d, setD] = useState(() => store.get<number>('pdojo.diff', 0));
  const [seed, setSeed] = useState(() => (Math.random() * 1e9) | 0); const [hint, setHint] = useState(0); const [gate, setGate] = useState<{ q: Q; why: 'hint' | 'bonus' } | null>(null);
  const [win, setWin] = useState<{ stars: number; note?: string; pts: number; belt?: string; bonus?: boolean | null } | null>(null); const [lose, setLose] = useState(''); const [rules, setRules] = useState(true); const [ja, setJa] = useState(false);
  const [score, setScore] = useState(0); const stats = useRef({ c: 0, a: 0 }); const [hintsUsed, setHintsUsed] = useState(0); const [secs, setSecs] = useState(0); const [moved, setMoved] = useState(false); const root = useRef<HTMLDivElement>(null); const [fs, setFs] = useState(false);
  const P = PUZZLES.find(p => p.id === pid);
  useEffect(() => { if (!P || win || lose || !moved) return; const t = setInterval(() => setSecs(s => s + 1), 1000); return () => clearInterval(t); }, [pid, win, lose, moved]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const on = () => setFs(document.fullscreenElement === root.current); document.addEventListener('fullscreenchange', on); return () => document.removeEventListener('fullscreenchange', on); }, []);
  const fresh = () => { setSeed((Math.random() * 1e9) | 0); setHint(0); setWin(null); setLose(''); setHintsUsed(0); setSecs(0); setMoved(false); };
  const open = (id: string) => { setPid(id); setRules(!store.get<boolean>('pdojo.seen.' + id, false)); store.set('pdojo.seen.' + id, true); fresh(); sfx.whoosh(); };
  const askQ = (why: 'hint' | 'bonus') => { const q = hooks.ask(); if (!q) { if (why === 'hint') { setHint(h => h + 1); setHintsUsed(n => n + 1); } return; } setGate({ q, why }); };
  const gateDone = (ok: boolean) => {
    const g = gate!; setGate(null); stats.current.a++; if (ok) stats.current.c++; hooks.record(g.q.word, ok);
    if (g.why === 'hint') { if (ok) { setHint(h => h + 1); setHintsUsed(n => n + 1); } }
    else { setWin(w => w && { ...w, bonus: ok, pts: w.pts + (ok ? 50 : 0) }); if (ok) setScore(s => s + 50); }
  };
  const onWin = (stars0: number, note?: string) => {
    const cap = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1; /* 💡 hints: 0 → ★★★, 1–2 → ★★ at most, 3+ → ★ */
    const stars = Math.max(1, Math.min(3, stars0, cap)); const pts = Math.round(DIFF[d]!.pts * stars / 3) + Math.max(0, 60 - secs) ;
    const before = beltFor(totalStars(prog)); let next = prog;
    if (!isDemo()) { const cur = (prog[pid!] || [0, 0, 0]).slice(); if (stars > (cur[d] || 0)) { cur[d] = stars; next = { ...prog, [pid!]: cur }; setProg(next); store.set(PKEY, next); } }
    const after = beltFor(totalStars(next)); setScore(s => s + pts); sfx.win();
    setTimeout(() => setWin({ stars, note, pts, belt: after.name !== before.name ? after.name : undefined, bonus: null }), 650);
  };
  const full = () => { try { if (document.fullscreenElement) void document.exitFullscreen(); else void (root.current as any)?.requestFullscreen?.().catch(() => {}); } catch { /* ignore */ } };
  const tot = totalStars(prog); const belt = beltFor(tot); const nextBelt = BELTS.find(b => b.at > tot);
  const mmss = `${(secs / 60) | 0}:${String(secs % 60).padStart(2, '0')}`;

  return <div className={'pd-root' + (fs ? ' fs' : '')} ref={root}>
    {!P && <>
      <header className="pd-head">
        <div className="pd-title"><span className="pd-logo"><Tsunagi pose="chalk" size={92} listen={false} always /></span><div><h2>Tsunagi’s Puzzle Dojo</h2><p lang="ja">ツナギのパズル道場 · 16 brain puzzles</p></div></div>
        <div className="pd-beltbox"><Belt c={belt.c} /><div><b>{belt.name}</b> <span lang="ja">{belt.ja}</span><div className="pd-bar"><i style={{ width: nextBelt ? Math.min(100, ((tot - belt.at) / (nextBelt.at - belt.at)) * 100) + '%' : '100%' }} /></div><span className="u-small">⭐ {tot} {nextBelt ? `· ${nextBelt.at - tot} more for ${nextBelt.name}` : '· the highest rank!'}</span></div></div>
      </header>
      <div className="pd-diffs" role="radiogroup" aria-label="Level">{DIFF.map((x, i) => <button key={i} role="radio" aria-checked={d === i} className={'pd-diff' + (d === i ? ' on' : '')} onClick={() => { setD(i); store.set('pdojo.diff', i); sfx.tick(); }}>{x.s} {x.n} <span lang="ja">{x.ja}</span></button>)}</div>
      <div className="pd-cards">{PUZZLES.map((p, i) => { const st = prog[p.id] || [0, 0, 0]; return <button key={p.id} className="pd-card" style={{ '--tint': p.tint, animationDelay: i * 0.03 + 's' }} onClick={() => open(p.id)}>
        <span className="pd-cemo">{p.emoji}</span><b>{p.name}</b><span className="u-small" lang="ja">{p.ja}</span>
        <span className="pd-cstars" aria-label={`best ${st[d] || 0} stars`}>{[0, 1, 2].map(k => <i key={k} className={(st[d] || 0) > k ? 'on' : ''}>★</i>)}</span></button>; })}</div>
      <div className="pd-foot"><span>🏅 This session: <b>{score}</b> points · 🧠 {stats.current.c}/{stats.current.a} questions</span><span className="pd-footbtns"><button className="u-btn" onClick={full}>⛶ {fs ? 'Exit full screen' : 'Full screen'}</button><button className="u-btn u-main" onClick={() => hooks.done(score, stats.current.c, stats.current.a)}>🏁 Finish</button></span></div>
      <p className="u-small pd-credit">Puzzle ideas from Simon Tatham’s Portable Puzzle Collection (Flip, Fifteen, Same Game, Mines, Flood, Untangle, Net, Pegs, Guess, Pattern, Tents, Light Up) and classic logic puzzles (logic grids, Battleships, Hashi, Sudoku). Made new for the Learning Hub.</p>
    </>}

    {P && <div className="pd-play" style={{ '--tint': P.tint }}>
      <div className="pd-bar2">
        <button className="u-btn" onClick={() => { setPid(null); setGate(null); }}>← Dojo</button>
        <b className="pd-pname">{P.emoji} {P.name} <span className="pd-dtag">{DIFF[d]!.s}</span></b>
        <span className="pd-time">⏱ {mmss}</span>
        <button className="u-btn" onClick={() => setRules(r => !r)} aria-expanded={rules}>❓ Rules</button>
        <button className="u-btn pd-hintbtn" disabled={!!win || !!lose} onClick={() => askQ('hint')}>💡 Hint <span className="u-small">= 1 question</span></button>
        <button className="u-btn" onClick={() => { fresh(); sfx.whoosh(); }}>🔁 New</button>
        <button className="u-btn" onClick={full} aria-label="Full screen">⛶</button>
      </div>
      {rules && <Rules P={P} ja={ja} setJa={setJa} onOk={() => setRules(false)} />}
      <div className="pd-stage"><P.C key={pid + ':' + seed + ':' + d} d={d} seed={seed} hint={hint} items={items} onWin={onWin} onMove={() => setMoved(true)} onLose={(m: string) => { sfx.bad(); setTimeout(() => setLose(m), 700); }} /></div>
      {lose && <div className="pd-over"><div className="pd-overbox"><p className="pd-big">😵</p><p>{lose}</p><div className="u-row"><button className="u-btn u-main" onClick={fresh}>🔁 Try a new one</button><button className="u-btn" onClick={() => setPid(null)}>← Dojo</button></div></div></div>}
      {win && <div className="pd-over"><Confetti /><div className="pd-overbox win">
        <div className="pd-wtsu"><Tsunagi pose="hero" mood="cheer" size={win.stars >= 3 ? 130 : 104} listen={false} /></div><p className="pd-wstars">{[0, 1, 2].map(k => <span key={k} className={win.stars > k ? 'on' : ''} style={{ animationDelay: 0.15 + k * 0.22 + 's' }}>★</span>)}</p>
        <h3>Solved! <span lang="ja">クリア！</span></h3>{win.note && <p>{win.note}</p>}<p>⏱ {mmss} · +{win.pts} points</p>
        {win.belt && <p className="pd-newbelt"><Belt c={beltFor(tot).c} small /> New rank: <b>{win.belt}</b>! 🎉</p>}
        {win.bonus === null && <button className="u-btn pd-bonus" onClick={() => askQ('bonus')}>❓ Bonus question: +50</button>}
        {win.bonus === true && <p>✅ Bonus +50!</p>}{win.bonus === false && <p className="u-small">Bonus missed, but the puzzle is yours! 🥷</p>}
        <div className="u-row"><button className="u-btn u-main" onClick={fresh}>▶ Next puzzle</button>{d < 2 && <button className="u-btn" onClick={() => { setD(d + 1); store.set('pdojo.diff', d + 1); fresh(); }}>⬆ Harder</button>}<button className="u-btn" onClick={() => setPid(null)}>← Dojo</button></div>
      </div></div>}
      {hintsUsed > 0 && !win && <p className="u-small pd-hused">💡 Hints used: {hintsUsed} (best now: {hintsUsed <= 2 ? '★★' : '★'})</p>}
    </div>}
    {gate && <Gate q={gate.q} title={gate.why === 'hint' ? '💡 Answer to get a hint!' : '⭐ Bonus question: +50 points!'} ja={gate.why === 'hint' ? '答えるとヒントが出るよ！' : 'ボーナス問題！正解で+50点'} onDone={gateDone} />}
  </div>;
}
