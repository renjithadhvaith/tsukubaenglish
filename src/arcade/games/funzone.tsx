// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Fun Zone: three original arcade games with English multiple-choice gates.
   🐦 Catapult Critters (slingshot physics) · 🍉 Word Slicer (swipe the right answer) · ♟️ Checkmate Quest (mate-in-one).
   Open to everyone from the Home page (no unit codes). Results go to statistics when a student is signed in,
   and best scores (name + grade) are kept on the device. Also playable inside each unit (🎮 Fun tab). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { DATA, unitContent, store } from '../lib/core';
import { KEY_SENTENCES } from '../data/keySentences';
import { logAttempt, logAnswer } from '../lib/tracking';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './funzone.css';

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(p);
export const GRADES = [['g3', 'Grade 3'], ['g4', 'Grade 4'], ['g5', 'Grade 5'], ['g6', 'Grade 6'], ['g7', '中1'], ['g8', '中2'], ['g9', '中3']];

/* ---------- question bank ---------- */
type Q = { prompt: string; pic?: string; options: string[]; answer: string; word: string; speak?: string };
type Item = { w: string; p: string; j: string; group?: string };
function gradeItems(gid: string): Item[] {
  const G: any = DATA.find((g: any) => g.id === gid); if (!G) return [];
  const out: Item[] = []; G.units.forEach((u: any) => { try { unitContent(G.id, u).sets.forEach((s: any) => s.items.forEach((it: any) => out.push({ ...it, group: s.name }))); } catch { /* ignore */ } });
  const seen = new Set<string>(); return out.filter(i => /^[A-Za-z]/.test(i.w) && i.w.length <= 24 && !seen.has(i.w.toLowerCase()) && (seen.add(i.w.toLowerCase()), true));
}
function gradeSents(gid: string): string[] { return Object.keys(KEY_SENTENCES).filter(k => k.startsWith(gid + '/')).flatMap(k => KEY_SENTENCES[k]).filter(s => !s.includes('___') && s.split(' ').length >= 3 && s.split(' ').length <= 9); }
export function makeBank(items: Item[], sents: string[], jhs: boolean) {
  const words = items.filter(i => i.w.split(' ').length <= 3);
  const next = (): Q | null => {
    if (words.length < 4) return null;
    const r = Math.random();
    if (sents.length && r < 0.25) {
      const s = rand(sents); const toks = s.split(' '); const cand = toks.map((t, i) => ({ t: t.replace(/[.,!?]/g, ''), i })).filter(x => x.t.length > 2 && /^[A-Za-z’']+$/.test(x.t));
      if (cand.length) { const pick = rand(cand); const wrong = shuffle(words.map(w => w.w).filter(w => w.toLowerCase() !== pick.t.toLowerCase() && !w.includes(' '))).slice(0, 3); if (wrong.length === 3) { const blank = toks.map((t, i) => (i === pick.i ? t.replace(pick.t, '____') : t)).join(' '); return { prompt: blank, options: shuffle([pick.t, ...wrong]), answer: pick.t, word: pick.t, speak: s }; } }
    }
    const it = rand(words); const others = shuffle(words.filter(w => w.w !== it.w && w.p !== it.p));
    const meaning = jhs ? it.p : (it.j || it.p);
    if (r < 0.62) { // picture / meaning → English
      return { prompt: isEmoji(it.p) ? 'What is this?' : `“${meaning}” in English?`, pic: isEmoji(it.p) ? it.p : undefined, options: shuffle([it.w, ...others.slice(0, 3).map(o => o.w)]), answer: it.w, word: it.w, speak: it.w };
    }
    const mean = (x: Item) => (jhs ? x.p : x.j || x.p); const opts = shuffle([mean(it), ...others.filter(o => mean(o) && mean(o) !== mean(it)).slice(0, 3).map(mean)]);
    if (opts.length < 4 || !mean(it)) return { prompt: 'What is this?', pic: it.p, options: shuffle([it.w, ...others.slice(0, 3).map(o => o.w)]), answer: it.w, word: it.w, speak: it.w };
    return { prompt: `What does “${it.w}” mean?`, options: opts, answer: mean(it), word: it.w, speak: it.w };
  };
  return { next, ok: words.length >= 4 };
}

/* ---------- quiz gate ---------- */
function Gate({ q, onDone, title }: { q: Q; onDone: (ok: boolean) => void; title: string }) {
  const [pick, setPick] = useState<string | null>(null);
  useEffect(() => { setPick(null); }, [q]);
  const choose = (o: string) => { if (pick) return; setPick(o); const ok = o === q.answer; ok ? sfx.good() : sfx.bad(); if (q.speak) say(q.speak); setTimeout(() => onDone(ok), ok ? 700 : 1500); };
  return (
    <div className="fz-gate" role="dialog" aria-label="Question">
      <p className="fz-gtitle">{title}</p>
      {q.pic && <div className="fz-gpic"><span className="u-pic">{q.pic}</span></div>}
      <p className="fz-gq">{q.prompt}</p>
      <div className="fz-gopts">{q.options.map(o => <button key={o} className={'fz-gopt' + (pick ? (o === q.answer ? ' good' : o === pick ? ' bad' : '') : '')} onClick={() => choose(o)}>{o}</button>)}</div>
    </div>
  );
}
type Hooks = { ask: () => Q | null; record: (w: string, ok: boolean) => void; done: (score: number, correct: number, asked: number) => void };

/* =====================================================================
   🐦 Catapult Critters
   ===================================================================== */
type Block = { x: number; y: number; w: number; h: number; alive: boolean };
type Mon = { x: number; y: number; on: number; alive: boolean; vy: number };
function layout(level: number): { blocks: Block[]; mons: Mon[] } {
  const blocks: Block[] = []; const mons: Mon[] = []; const n = Math.min(4, 1 + Math.floor((level + 1) / 2));
  for (let t = 0; t < n; t++) {
    const bx = 230 + t * (150 / n) + Math.random() * 10; const hgt = 1 + ((level + t) % 3);
    for (let s = 0; s < hgt; s++) blocks.push({ x: bx, y: 214 - (s + 1) * 22, w: 22, h: 22, alive: true });
    mons.push({ x: bx + 11, y: 214 - hgt * 22 - 10, on: blocks.length - 1, alive: true, vy: 0 });
  }
  return { blocks, mons };
}
function Catapult({ hooks }: { hooks: Hooks }) {
  const [level, setLevel] = useState(1); const [q, setQ] = useState<Q | null>(() => hooks.ask()); const statsR = useRef({ c: 0, a: 0 });
  const [score, setScore] = useState(0); const [shots, setShots] = useState(3); const [world, setWorld] = useState(() => layout(1)); const [msg, setMsg] = useState('');
  const svg = useRef<SVGSVGElement>(null); const bird = useRef({ x: 70, y: 170, vx: 0, vy: 0, fly: false }); const drag = useRef<{ x: number; y: number } | null>(null); const raf = useRef(0); const [, force] = useState(0);
  const W = useRef(world); W.current = world;
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const pt = (e: any) => { const s = svg.current; if (!s || !s.getScreenCTM) return { x: 0, y: 0 }; const m = s.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const P = s.createSVGPoint(); P.x = e.clientX; P.y = e.clientY; const r = P.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; };
  const alive = world.mons.filter(m => m.alive).length;
  const endLevel = (sc: number) => {
    const left = W.current.mons.filter(m => m.alive).length;
    if (left === 0) { const bonus = shotsRef.current * 50; setScore(s => s + bonus); setMsg(`🎉 Level ${level} clear! +${bonus} bonus`); sfx.win(); setTimeout(() => { setLevel(l => l + 1); setWorld(layout(level + 1)); setShots(3); shotsRef.current = 3; setMsg(''); setQ(hooks.ask()); }, 1400); }
    else if (shotsRef.current <= 0) { setMsg('Out of birds!'); sfx.boom(); setTimeout(() => hooks.done(sc, statsR.current.c, statsR.current.a), 1200); }
  };
  const shotsRef = useRef(3); const scoreRef = useRef(0); scoreRef.current = score;
  const fire = (vx: number, vy: number) => {
    bird.current = { x: 70, y: 170, vx, vy, fly: true }; shotsRef.current -= 1; setShots(shotsRef.current); sfx.whoosh();
    let last = performance.now(); let gained = 0;
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now; const b = bird.current;
      b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const wd = W.current; let changed = false;
      wd.blocks.forEach(bl => { if (bl.alive && b.x > bl.x - 7 && b.x < bl.x + bl.w + 7 && b.y > bl.y - 7 && b.y < bl.y + bl.h + 7) { bl.alive = false; b.vx *= 0.55; b.vy *= 0.6; changed = true; gained += 20; sfx.pop(); } });
      wd.mons.forEach(m => { if (m.alive && Math.hypot(b.x - m.x, b.y - m.y) < 18) { m.alive = false; changed = true; gained += 100; sfx.coin(); } });
      wd.mons.forEach(m => { if (!m.alive) return; const sup = wd.blocks[m.on]; if (!sup || !sup.alive) { const below = wd.blocks.filter(bl => bl.alive && Math.abs(bl.x + 11 - m.x) < 14 && bl.y > m.y).sort((a, c) => a.y - c.y)[0]; const floor = below ? below.y - 10 : 204; m.vy += 620 * dt; m.y += m.vy * dt; if (m.y >= floor) { if (m.vy > 160) { m.alive = false; gained += 100; sfx.coin(); } m.y = floor; m.vy = 0; m.on = below ? wd.blocks.indexOf(below) : -1; } changed = true; } });
      if (changed) setWorld({ ...wd });
      force(x => x + 1);
      if (b.y > 206 || b.x > 420 || b.x < -20) { b.fly = false; const sc = scoreRef.current + gained; setScore(sc); setTimeout(() => { bird.current = { x: 70, y: 170, vx: 0, vy: 0, fly: false }; force(x => x + 1); endLevel(sc); }, 350); return; }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const down = (e: any) => { if (q || bird.current.fly || shotsRef.current <= 0 || msg) return; const p = pt(e); if (Math.hypot(p.x - 70, p.y - 170) < 40) { drag.current = p; (e.target as any).setPointerCapture?.(e.pointerId); } };
  const move = (e: any) => { if (!drag.current) return; const p = pt(e); const dx = Math.max(-60, Math.min(0, p.x - 70)), dy = Math.max(-50, Math.min(50, p.y - 170)); bird.current = { ...bird.current, x: 70 + dx, y: 170 + dy }; force(x => x + 1); };
  const up = () => { if (!drag.current) return; drag.current = null; const b = bird.current; const dx = 70 - b.x, dy = 170 - b.y; if (Math.hypot(dx, dy) < 8) { bird.current = { ...b, x: 70, y: 170 }; force(x => x + 1); return; } fire(dx * 9.5, dy * 9.5); };
  const b = bird.current; const aim = drag.current ? Array.from({ length: 8 }, (_, i) => { const t = (i + 1) * 0.08; const vx = (70 - b.x) * 9.5, vy = (170 - b.y) * 9.5; return [b.x + vx * t, b.y + vy * t + 310 * t * t]; }) : [];
  const gateDone = (ok: boolean) => { hooks.record(q.word, ok); statsR.current = { c: statsR.current.c + (ok ? 1 : 0), a: statsR.current.a + 1 }; if (ok) { setQ(null); } else { setQ(hooks.ask()); } };
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>Level {level}</span><span>⭐ {score}</span><span>🐦 × {shots}</span><span>👾 left: {alive}</span></div>
      <svg ref={svg} viewBox="0 0 400 240" className="fz-stage cat" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} style={{ touchAction: 'none' }}>
        <rect x="0" y="0" width="400" height="240" fill="#BDE6FF" /><circle cx="340" cy="40" r="18" fill="#FFE58A" />
        <path d="M0 214 L400 214 L400 240 L0 240 Z" fill="#7FC97F" />
        <path d="M66 214 L66 182 L58 160 M66 182 L76 160" stroke="#8B5A2B" strokeWidth="6" strokeLinecap="round" fill="none" />
        {drag.current && <path d={`M58 162 L${b.x} ${b.y} L76 162`} stroke="#5A3E2B" strokeWidth="3" fill="none" />}
        {aim.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#fff" opacity={0.9 - i * 0.1} />)}
        {world.blocks.filter(bl => bl.alive).map((bl, i) => <rect key={i} x={bl.x} y={bl.y} width={bl.w} height={bl.h} rx="3" fill="#E8B67A" stroke="#8B5A2B" strokeWidth="2" />)}
        {world.mons.filter(m => m.alive).map((m, i) => <g key={i} transform={`translate(${m.x} ${m.y})`}><circle r="10" fill="#8BC34A" stroke="#2F6B2F" strokeWidth="2" /><circle cx="-3.5" cy="-2" r="2.2" fill="#fff" /><circle cx="3.5" cy="-2" r="2.2" fill="#fff" /><circle cx="-3.5" cy="-2" r="1" fill="#111" /><circle cx="3.5" cy="-2" r="1" fill="#111" /><path d="M-4 4 Q0 6 4 4" stroke="#2F6B2F" strokeWidth="1.5" fill="none" /></g>)}
        {(shots > 0 || b.fly) && <g transform={`translate(${b.x} ${b.y})`}><circle r="9" fill="#FF5C6C" stroke="#8A2233" strokeWidth="2" /><circle cx="3" cy="-2" r="2.4" fill="#fff" /><circle cx="3.6" cy="-2" r="1.1" fill="#111" /><path d="M8 0 L13 2 L8 4 Z" fill="#FFC83D" /><path d="M-6 -8 L-2 -12 L0 -7" fill="#8A2233" /></g>}
        {!q && !msg && !b.fly && shots > 0 && <text x="70" y="140" textAnchor="middle" className="fz-hint">drag back ↙ and let go!</text>}
      </svg>
      {msg && <p className="fz-msg">{msg}</p>}
      {q && <Gate q={q} title={`🐦 Answer to start level ${level}!`} onDone={gateDone} />}
    </div>
  );
}

/* =====================================================================
   🍉 Word Slicer
   ===================================================================== */
type Fruit = { id: number; x: number; y: number; vx: number; vy: number; label: string; good: boolean; bomb?: boolean; cut: boolean; emo: string; r: number; t: number };
const FRUITS = ['🍉', '🍊', '🍎', '🍋', '🍇', '🍑', '🍍', '🥝'];
function Slicer({ hooks }: { hooks: Hooks }) {
  const [q, setQ] = useState<Q | null>(() => hooks.ask()); const [lives, setLives] = useState(3); const [score, setScore] = useState(0); const [level, setLevel] = useState(1); const [combo, setCombo] = useState(0);
  const fr = useRef<Fruit[]>([]); const raf = useRef(0); const [, force] = useState(0); const trail = useRef<{ x: number; y: number; t: number }[]>([]); const svg = useRef<SVGSVGElement>(null);
  const st = useRef({ c: 0, a: 0, right: 0, over: false, waveDone: false }); const lv = useRef(1); lv.current = level;
  const launch = (qq: Q) => {
    st.current.waveDone = false; const speed = 1 + (lv.current - 1) * 0.12; const opts = qq.options.slice();
    const list: Fruit[] = opts.map((o, i) => ({ id: Math.random(), x: 60 + i * 90 + Math.random() * 20, y: 270, vx: (Math.random() - 0.5) * 40, vy: -(330 + Math.random() * 50) * speed, label: o, good: o === qq.answer, cut: false, emo: rand(FRUITS), r: 22, t: i * 0.35 }));
    if (lv.current >= 2 && Math.random() < 0.6) list.push({ id: Math.random(), x: 200, y: 270, vx: 30, vy: -360 * speed, label: '', good: false, bomb: true, cut: false, emo: '💣', r: 18, t: 0.6 });
    fr.current = list;
  };
  useEffect(() => {
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (!q && !st.current.over) {
        fr.current.forEach(f => { if (f.t > 0) { f.t -= dt; return; } f.vy += 300 * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
        const target = fr.current.find(f => f.good);
        if (target && !target.cut && target.y > 280 && target.vy > 0 && !st.current.waveDone) { st.current.waveDone = true; loseLife('missed'); }
        trail.current = trail.current.filter(p => now - p.t < 180);
        force(x => (x + 1) % 1000);
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf.current);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const end = () => { st.current.over = true; sfx.boom(); setTimeout(() => hooks.done(scoreRef.current, st.current.c, st.current.a), 1000); };
  const scoreRef = useRef(0); scoreRef.current = score;
  const loseLife = (why: string) => { setCombo(0); hooks.record(curQ.current?.word || '', false); st.current.a++; setLives(l => { const n = l - 1; if (n <= 0) end(); else setTimeout(() => { const nq = hooks.ask(); curQ.current = nq; launch(nq); }, 700); return n; }); if (why === 'bomb') sfx.boom(); else sfx.bad(); };
  const curQ = useRef<Q | null>(q);
  const startWave = () => { const nq = hooks.ask(); curQ.current = nq; setQ(null); launch(nq); };
  const pt = (e: any) => { const s = svg.current; if (!s || !s.getScreenCTM) return null; const m = s.getScreenCTM(); if (!m) return null; const P = s.createSVGPoint(); P.x = e.clientX; P.y = e.clientY; const r = P.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; };
  const slash = (e: any) => {
    if (q || st.current.over || (e.buttons === 0 && e.pointerType === 'mouse')) return; const p = pt(e); if (!p) return; trail.current.push({ ...p, t: performance.now() });
    fr.current.forEach(f => { if (f.cut || f.t > 0 || Math.hypot(f.x - p.x, f.y - p.y) > f.r + 4) return; f.cut = true;
      if (f.bomb) { loseLife('bomb'); return; }
      if (f.good) { st.current.waveDone = true; st.current.c++; st.current.a++; st.current.right++; hooks.record(curQ.current?.word || '', true); sfx.good(); say(curQ.current?.speak || f.label); setCombo(c => c + 1); setScore(s => s + 100 + combo * 20); if (st.current.right % 5 === 0) setLevel(l => l + 1); setTimeout(() => { if (!st.current.over) { const nq = hooks.ask(); curQ.current = nq; launch(nq); } }, 900); }
      else if (!st.current.waveDone) { st.current.waveDone = true; loseLife('wrong'); }
    });
  };
  const cq = curQ.current;
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>Level {level}</span><span>⭐ {score}</span><span>{'❤️'.repeat(Math.max(0, lives))}</span>{combo > 1 && <span>🔥 combo ×{combo}</span>}</div>
      {!q && cq && <div className="fz-slq">{cq.pic && <span className="u-pic">{cq.pic}</span>} <b>{cq.prompt}</b> <span className="u-small">Slice the right answer! 💣 = no!</span></div>}
      <svg ref={svg} viewBox="0 0 400 260" className="fz-stage sl" onPointerMove={slash} onPointerDown={slash} style={{ touchAction: 'none' }}>
        <rect x="0" y="0" width="400" height="260" fill="#3B2A40" />
        {fr.current.map(f => f.t > 0 ? null : f.cut ? (
          <g key={f.id} opacity="0.7"><text x={f.x - 10} y={f.y + 10} fontSize="30" transform={`rotate(-25 ${f.x} ${f.y})`}>{f.emo}</text>{!f.bomb && <circle cx={f.x} cy={f.y} r="26" fill={f.good ? '#36C27A' : '#FF5C6C'} opacity="0.35" />}</g>
        ) : (
          <g key={f.id}><text x={f.x} y={f.y + 12} fontSize="38" textAnchor="middle">{f.emo}</text>{f.label && <g><rect x={f.x - Math.max(24, f.label.length * 4.4)} y={f.y + 18} width={Math.max(48, f.label.length * 8.8)} height="18" rx="9" fill="#fff" opacity="0.92" /><text x={f.x} y={f.y + 31} textAnchor="middle" className="fz-flab">{f.label}</text></g>}</g>
        ))}
        {trail.current.length > 1 && <polyline points={trail.current.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />}
      </svg>
      {q && <div className="fz-gate"><p className="fz-gtitle">🍉 Word Slicer</p><p>A question appears at the top. Fruits fly up with answers. <b>Swipe the fruit with the right answer!</b> Don’t touch 💣.</p><p className="u-small" lang="ja">正しい答えのフルーツをスワイプして切ろう！ばくだんはダメ！</p><button className="u-btn u-main u-big-btn" onClick={startWave}>Start</button></div>}
    </div>
  );
}

/* =====================================================================
   ♟️ Checkmate Quest (mate in one)
   ===================================================================== */
const PZ: { name: string; pos: Record<string, string>; sol: string[]; hint: string }[] = [
  { name: 'Back-rank mate', pos: { g1: 'K', a1: 'R', f2: 'P', g2: 'P', h2: 'P', g8: 'k', f7: 'p', g7: 'p', h7: 'p' }, sol: ['a1a8'], hint: 'The black king is trapped behind its own pawns.' },
  { name: 'Smothered knight', pos: { a1: 'K', g5: 'N', h8: 'k', g8: 'r', g7: 'p', h7: 'p' }, sol: ['g5f7'], hint: 'A knight can jump to check the king.' },
  { name: 'Queen and king', pos: { g6: 'K', a1: 'Q', h8: 'k' }, sol: ['a1a8', 'a1g7'], hint: 'Your king guards the squares next to the black king.' },
  { name: 'Rook roller', pos: { e1: 'K', h7: 'R', g1: 'R', a8: 'k' }, sol: ['g1g8'], hint: 'One rook already guards row 7.' },
  { name: 'Queen kiss', pos: { e6: 'K', h4: 'Q', e8: 'k' }, sol: ['h4e7'], hint: 'Put the queen right next to the king, protected by your king.' },
  { name: 'Four-move trap', pos: { e1: 'K', c4: 'B', h5: 'Q', e8: 'k', d8: 'q', f8: 'b', g8: 'n', f7: 'p', d7: 'p', e5: 'p', g7: 'p', h7: 'p' }, sol: ['h5f7'], hint: 'Attack the weak f7 pawn with two pieces.' },
];
const GLY: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
function Chess({ hooks }: { hooks: Hooks }) {
  const [lvl, setLvl] = useState(0); const [q, setQ] = useState<Q | null>(() => hooks.ask()); const [sel, setSel] = useState<string | null>(null); const [msg, setMsg] = useState(''); const [score, setScore] = useState(0); const [tries, setTries] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 }); const [pos, setPos] = useState(PZ[0].pos);
  const P = PZ[lvl % PZ.length];
  useEffect(() => { setPos(P.pos); setSel(null); setTries(0); setMsg(''); }, [lvl]); // eslint-disable-line react-hooks/exhaustive-deps
  const files = 'abcdefgh'; const sq = (f: number, r: number) => files[f] + (r + 1);
  const tap = (s: string) => {
    if (q || msg.startsWith('✅')) return;
    if (sel && sel !== s) {
      const mv = sel + s;
      if (P.sol.includes(mv)) { const np = { ...pos }; np[s] = np[sel]; delete np[sel]; setPos(np); setSel(null); const pts = tries === 0 ? 200 : 100; setScore(x => x + pts); setMsg(`✅ Checkmate! +${pts}`); sfx.win(); say('Checkmate!'); setTimeout(() => { setLvl(l => l + 1); setQ(hooks.ask()); }, 1600); }
      else { setTries(t => t + 1); setSel(null); setMsg(tries >= 1 ? `💡 Hint: ${P.hint}` : '❌ Not checkmate. Try again!'); sfx.bad(); }
      return;
    }
    if (pos[s] && pos[s] === pos[s].toUpperCase()) { setSel(s); sfx.tick(); }
  };
  const gateDone = (ok: boolean) => { hooks.record(q.word, ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 })); if (ok) setQ(null); else setQ(hooks.ask()); };
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>Puzzle {lvl + 1}</span><span>⭐ {score}</span><span>White to move: mate in 1</span></div>
      <p className="u-center"><b>{P.name}</b> · tap a white piece, then where it goes.</p>
      <div className="fz-board" role="grid" aria-label="Chess board">
        {Array.from({ length: 8 }, (_, ri) => 7 - ri).map(r => Array.from({ length: 8 }, (_, f) => { const s = sq(f, r); const pc = pos[s]; return <button key={s} className={'fz-sq ' + ((f + r) % 2 ? 'l' : 'd') + (sel === s ? ' sel' : '')} onClick={() => tap(s)} aria-label={s + (pc ? ' ' + pc : '')}>{pc ? <span className={pc === pc.toUpperCase() ? 'w' : 'b'}>{GLY[pc]}</span> : null}{f === 0 && <i className="rk">{r + 1}</i>}{r === 0 && <i className="fl">{files[f]}</i>}</button>; }))}
      </div>
      {msg && <p className="fz-msg">{msg}</p>}
      <div className="u-row"><button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button></div>
      {q && <Gate q={q} title={`♟️ Answer to unlock puzzle ${lvl + 1}!`} onDone={gateDone} />}
    </div>
  );
}

export const FUN_GAMES: Record<string, { name: string; emoji: string; desc: string; C: (p: { hooks: Hooks }) => any }> = {
  catapult: { name: 'Catapult Critters', emoji: '🐦', desc: 'Answer, then fling birds at the block towers!', C: Catapult },
  slicer: { name: 'Word Slicer', emoji: '🍉', desc: 'Swipe the fruit with the right answer. Avoid 💣!', C: Slicer },
  checkmate: { name: 'Checkmate Quest', emoji: '♟️', desc: 'Answer to unlock each mate-in-one chess puzzle.', C: Chess },
};

/* ---------- leaderboard (this device) ---------- */
type Best = { name: string; score: number; date: string };
const bestKey = (g: string, gid: string) => `fun.best.${g}.${gid}`;
export function bestOf(g: string, gid: string): Best[] { return store.get<Best[]>(bestKey(g, gid), []); }
function saveBest(g: string, gid: string, name: string, score: number) { const l = bestOf(g, gid).concat([{ name: name || 'Player', score, date: new Date().toISOString().slice(0, 10) }]).sort((a, b) => b.score - a.score).slice(0, 10); store.set(bestKey(g, gid), l); return l; }

/** Home-page Fun Zone: open for everyone. */
export function FunZone() {
  const [open, setOpen] = useState(false); const [game, setGame] = useState<string | null>(null);
  const [name, setName] = useState(() => store.get<string>('fun.name', '')); const [gid, setGid] = useState(() => store.get<string>('fun.grade', 'g5'));
  const [result, setResult] = useState<{ score: number; c: number; a: number } | null>(null); const [runKey, setRunKey] = useState(0);
  const bank = useMemo(() => makeBank(gradeItems(gid), gradeSents(gid), /^g[789]$/.test(gid)), [gid]);
  const hooks: Hooks = { ask: () => bank.next(), record: (w, ok) => { try { void logAnswer(w, ok, { grade: gid, unit: 'fun', game: game || '' }); } catch { /* ignore */ } }, done: (score, c, a) => { const tot = Math.max(1, a); const stars = c / tot >= 0.9 ? 3 : c / tot >= 0.7 ? 2 : c ? 1 : 0; try { void logAttempt({ score: c, total: tot, stars, grade: gid, unit: 'fun', game: game || '' }); } catch { /* ignore */ } saveBest(game, gid, name, score); setResult({ score, c, a }); } };
  if (!open) return (
    <div className="fz-card"><div><b>🎮 Fun Zone</b> <span className="u-small">open for everyone · no code needed</span><p className="u-small">🐦 Catapult Critters · 🍉 Word Slicer · ♟️ Checkmate Quest: answer English questions to reach the next level!</p></div><button className="u-btn u-main" onClick={() => setOpen(true)}>Play ▶</button></div>
  );
  const G = game ? FUN_GAMES[game] : null; const top = game ? bestOf(game, gid) : [];
  return (
    <div className="fz-zone">
      <div className="u-row left"><button className="u-btn" onClick={() => { if (game) { setGame(null); setResult(null); } else setOpen(false); }}>← {game ? 'Fun Zone' : 'Close'}</button><b>🎮 Fun Zone</b></div>
      <div className="fz-who">
        <label className="u-sel">Name <input value={name} maxLength={16} placeholder="your name" onChange={e => { setName(e.target.value); store.set('fun.name', e.target.value); }} /></label>
        <label className="u-sel">Grade <select value={gid} onChange={e => { setGid(e.target.value); store.set('fun.grade', e.target.value); setResult(null); }}>{GRADES.map(([g, l]) => <option key={g} value={g}>{l}</option>)}</select></label>
      </div>
      {!G && <div className="fz-list">{Object.entries(FUN_GAMES).map(([id, x]) => <button key={id} className="fz-pick" onClick={() => { setGame(id); setResult(null); setRunKey(k => k + 1); }}><span className="fz-emo">{x.emoji}</span><b>{x.name}</b><span className="u-small">{x.desc}</span><span className="u-small">🏆 best: {bestOf(id, gid)[0] ? `${bestOf(id, gid)[0].score} (${bestOf(id, gid)[0].name})` : '—'}</span></button>)}</div>}
      {G && !result && (bank.ok ? <G.C key={runKey} hooks={hooks} /> : <p className="u-msg">Not enough words for this grade yet.</p>)}
      {G && result && <div className="fz-res"><p className="act-report">🎉 {G.name}: {result.score} points</p><p>Questions: {result.c} / {result.a} correct.</p><div className="u-row"><button className="u-btn u-main" onClick={() => { setResult(null); setRunKey(k => k + 1); }}>🔄 Play again</button></div></div>}
      {G && <div className="fz-top"><h3>🏆 Best scores · {G.name} · {(GRADES.find(x => x[0] === gid) || [])[1]}</h3>{top.length ? <ol>{top.map((t, i) => <li key={i}><b>{t.name}</b> {t.score} <span className="u-small">{t.date}</span></li>)}</ol> : <p className="u-small">No scores yet. Be the first!</p>}<p className="u-small">Scores are kept on this device. Signed-in students’ results also go to the teacher’s statistics.</p></div>}
    </div>
  );
}

/* inside a unit (🎮 Fun tab): questions from the unit's words */
function unitHooks(ctx: GameCtx, id: string): Hooks {
  const bank = makeBank(ctx.pool.length >= 4 ? ctx.pool : ctx.all, ctx.sents.filter(s => !s.includes('___')), ctx.grade >= 7);
  let c = 0, a = 0;
  return { ask: () => bank.next(), record: (w, ok) => { a++; if (ok) c++; ctx.record(w, ok); }, done: (score, cc, aa) => ctx.finish(cc || c, Math.max(1, aa || a), { title: `${FUN_GAMES[id].name}: ${score} points` }) };
}
export const FUN_UNIT_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = {
  catapult: ({ ctx }) => { const h = useMemo(() => unitHooks(ctx, 'catapult'), [ctx]); return <Catapult hooks={h} />; },
  slicer: ({ ctx }) => { const h = useMemo(() => unitHooks(ctx, 'slicer'), [ctx]); return <Slicer hooks={h} />; },
  checkmate: ({ ctx }) => { const h = useMemo(() => unitHooks(ctx, 'checkmate'), [ctx]); return <Chess hooks={h} />; },
};
