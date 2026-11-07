// @ts-nocheck -- checked by Learning Hub tests; game UI, skip strict type rules for this file
/* 🔤 Alphabet games (only shown in alphabet units: Grade 3 Unit 6 capitals, Grade 4 Unit 6 small letters,
   Grade 6 Unit 0 both). Our own games:
   ✍️ Letter Trace: trace the letter on 4-line paper (4線), then copy it on your own. Stars for neat writing.
   🫧 Bubble Letters: listen and pop the letter, then spell a word by popping letters in order. ✨ golden bubble.
   🖼️ Picture Letters: a blurry picture slowly gets clear. Find its first letter, then build the word.
   👥 Letter Showdown: Red team vs Blue team on one screen. Listen and race to tap the letter. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { Pic, confetti } from '../components/ui';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';

/* example word + picture for every letter (the unit’s own words first) */
const EX: Record<string, [string, string][]> = {
  a: [['apple', '🍎'], ['ant', '🐜']], b: [['bear', '🐻'], ['banana', '🍌']], c: [['cat', '🐱'], ['car', '🚗']], d: [['dog', '🐶'], ['duck', '🦆']],
  e: [['egg', '🥚'], ['elephant', '🐘']], f: [['fish', '🐟'], ['frog', '🐸']], g: [['grapes', '🍇'], ['guitar', '🎸']], h: [['horse', '🐴'], ['hat', '🎩']],
  i: [['ice cream', '🍦']], j: [['juice', '🧃'], ['jet', '✈️']], k: [['kite', '🪁'], ['key', '🔑']], l: [['lion', '🦁'], ['lemon', '🍋']],
  m: [['monkey', '🐵'], ['moon', '🌙']], n: [['nose', '👃'], ['nine', '9️⃣']], o: [['octopus', '🐙'], ['orange', '🍊']], p: [['pizza', '🍕'], ['pig', '🐷']],
  q: [['queen', '👑']], r: [['rabbit', '🐰'], ['robot', '🤖']], s: [['sun', '☀️'], ['star', '⭐']], t: [['tiger', '🐯'], ['tomato', '🍅']],
  u: [['umbrella', '☂️']], v: [['violin', '🎻'], ['van', '🚐']], w: [['whale', '🐳'], ['watch', '⌚']], x: [['box', '📦'], ['fox', '🦊']],
  y: [['yo-yo', '🪀']], z: [['zebra', '🦓']],
};
/* letters that look alike: the best wrong answers */
const LOOK: Record<string, string> = { b: 'dpq', d: 'bpq', p: 'qbd', q: 'pgd', m: 'nw', n: 'mhu', u: 'nv', v: 'wu', w: 'vm', i: 'lj', l: 'it', j: 'ig', e: 'co', c: 'eo', o: 'ca', a: 'oe', g: 'qj', h: 'nb', f: 't', t: 'fl', s: 'z', z: 's', k: 'x', x: 'k', r: 'n', y: 'v',
  B: 'PRD', D: 'BOP', P: 'RB', R: 'PB', E: 'FB', F: 'EP', M: 'NW', N: 'MH', W: 'MV', V: 'UW', U: 'VO', O: 'QC', Q: 'OG', C: 'OG', G: 'CO', I: 'LJ', L: 'IT', J: 'IL', T: 'IL', H: 'NK', K: 'XH', X: 'KY', Y: 'VX', S: 'Z', Z: 'SN', A: 'HV' };
const ABC = 'abcdefghijklmnopqrstuvwxyz';
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** is this word pool an alphabet unit? */
export const isAbcPool = (pool: { w: string }[]) => pool.filter(i => /^[A-Za-z]$/.test((i.w || '').trim())).length >= 5;
export const abcNeed = (pool: { w: string }[]) => (isAbcPool(pool) ? null : 'Only for the alphabet units (Grade 3 Unit 6, Grade 4 Unit 6, Grade 6 Unit 0).');
/** 'upper' (Let’s Try 1), 'lower' (Let’s Try 2) or 'both' (Grade 6 review) */
function caseOf(ctx: GameCtx): 'upper' | 'lower' | 'both' {
  const ws = ctx.pool.map(i => (i.w || '').trim()).filter(w => /^[A-Za-z]$/.test(w));
  const pics = ctx.pool.map(i => (i.p || '').trim());
  if (pics.some(p => /^[a-z]$/.test(p)) && ws.some(w => /^[A-Z]$/.test(w))) return 'both';
  return ws.filter(w => /^[a-z]$/.test(w)).length > ws.length / 2 ? 'lower' : 'upper';
}
/** the unit’s letters (lower-case keys), in A→Z order */
function unitLetters(ctx: GameCtx): string[] {
  const set = new Set(ctx.pool.map(i => (i.w || '').trim().toLowerCase()).filter(w => /^[a-z]$/.test(w)));
  const out = ABC.split('').filter(c => set.has(c)); return out.length >= 5 ? out : ABC.split('');
}
const show = (c: string, mode: string) => (mode === 'lower' ? c.toLowerCase() : c.toUpperCase());
function wrongLetters(c: string, n: number, pool: string[]): string[] {
  const look = (LOOK[c] || '').split('').filter(x => x !== c);
  const rest = shuffle(pool.filter(x => x !== c && !look.includes(x)));
  return look.concat(rest).filter((x, i, a) => a.indexOf(x) === i).slice(0, n);
}
const exFor = (c: string): [string, string] => rnd(EX[c.toLowerCase()] || [['', '']]);
const sayLetter = (c: string) => say(c.toUpperCase() + '.');

/* ============================================ ✍️ Letter Trace ============================================ */
function fourLines(x: CanvasRenderingContext2D, w: number, h: number) {
  const top = h * 0.14, gap = h * 0.24; const ys = [top, top + gap, top + gap * 2, top + gap * 3];
  ys.forEach((y, i) => { x.strokeStyle = i === 2 ? '#E5484D' : '#7FA6D6'; x.lineWidth = i === 2 ? 2.5 : 1.6; x.setLineDash(i === 1 ? [8, 7] : []); x.beginPath(); x.moveTo(8, y); x.lineTo(w - 8, y); x.stroke(); });
  x.setLineDash([]); return ys;
}
/** draw the letter so capitals fill lines 1→3 and small letters sit on line 3 (like a Japanese English notebook) */
function drawGlyph(x: CanvasRenderingContext2D, ch: string, w: number, h: number, style: string) {
  const ys = [h * 0.14, h * 0.38, h * 0.62, h * 0.86]; const cap = ys[2] - ys[0];
  let size = cap * 1.38; x.font = `bold ${size}px "Arial Rounded MT Bold", "Nunito", "Arial", sans-serif`;
  const m = x.measureText('H'); const capH = m.actualBoundingBoxAscent || size * 0.72; size = size * cap / capH;
  x.font = `bold ${size}px "Arial Rounded MT Bold", "Nunito", "Arial", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillStyle = style; x.fillText(ch, w / 2, ys[2]); return size;
}
type Ink = [number, number][][];
function scoreInk(ink: Ink, ch: string, w: number, h: number, copy: boolean): { cover: number; outside: number; stars: number } {
  const mk = (stroke: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; const size = drawGlyph(x, ch, w, h, '#000'); if (stroke) { x.lineWidth = size * stroke; x.strokeStyle = '#000'; x.lineJoin = 'round'; x.strokeText(ch, w / 2, h * 0.62); } return x.getImageData(0, 0, w, h).data; };
  const letter = mk(0); const near = mk(copy ? 0.32 : 0.2);
  /* paint the child’s strokes into a canvas (for copy mode, slide them sideways onto the letter) */
  const pts = ink.flat(); if (!pts.length) return { cover: 0, outside: 1, stars: 0 };
  let dx = 0;
  if (copy) { let lx = 1e9, rx = -1e9; for (let y = 0; y < h; y += 4) for (let xx = 0; xx < w; xx += 4) if (letter[(y * w + xx) * 4 + 3] > 0) { lx = Math.min(lx, xx); rx = Math.max(rx, xx); } const ix = pts.map(p => p[0]); dx = (lx + rx) / 2 - (Math.min(...ix) + Math.max(...ix)) / 2; }
  const ic = document.createElement('canvas'); ic.width = w; ic.height = h; const x = ic.getContext('2d')!;
  x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = Math.max(14, h * (copy ? 0.085 : 0.07)); x.strokeStyle = '#000';
  ink.forEach(s => { x.beginPath(); s.forEach(([px, py], i) => (i ? x.lineTo(px + dx, py) : x.moveTo(px + dx, py))); if (s.length === 1) x.lineTo(s[0][0] + dx + 0.1, s[0][1]); x.stroke(); });
  const d = x.getImageData(0, 0, w, h).data; let L = 0, C = 0, I = 0, O = 0;
  for (let y = 0; y < h; y += 3) for (let xx = 0; xx < w; xx += 3) { const k = (y * w + xx) * 4 + 3; const inL = letter[k] > 0; const ink1 = d[k] > 0;
    if (inL) { L++; if (ink1) C++; } if (ink1) { I++; if (!near[k]) O++; } }
  const cover = L ? C / L : 0; const outside = I ? O / I : 1;
  const stars = cover >= (copy ? 0.62 : 0.75) && outside <= (copy ? 0.25 : 0.18) ? 3 : cover >= (copy ? 0.45 : 0.58) && outside <= (copy ? 0.4 : 0.32) ? 2 : cover >= (copy ? 0.3 : 0.42) && outside <= 0.55 ? 1 : 0;
  return { cover, outside, stars };
}

export function LetterTrace({ ctx }: { ctx: GameCtx }) {
  const mode = caseOf(ctx);
  const plan = useMemo(() => { const ls = unitLetters(ctx); const start = Math.floor(Math.random() * Math.max(1, ls.length - 5)); const pick = ls.slice(start, start + 5); return mode === 'both' ? pick.flatMap(c => [c.toUpperCase(), c]) : pick.map(c => show(c, mode)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0); const [step, setStep] = useState<'trace' | 'copy'>('trace'); const [stars, setStars] = useState<number[]>([]);
  const [res, setRes] = useState<{ stars: number; cover: number } | null>(null); const [, force] = useState(0);
  const cv = useRef<HTMLCanvasElement | null>(null); const ink = useRef<Ink>([]); const drawing = useRef(false); const size = useRef({ w: 600, h: 360 }); const hue = useRef(0);
  const ch = plan[i]; const [word, emoji] = useMemo(() => exFor(ch), [ch]);
  const paint = () => {
    const c = cv.current; if (!c) return; const box = c.parentElement!; const w = Math.min(box.clientWidth, 640); const h = Math.round(w * 0.62);
    const dpr = Math.min(window.devicePixelRatio || 1, 2); if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px'; }
    size.current = { w, h }; const x = c.getContext('2d')!; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); x.fillStyle = '#FFFDF6'; x.fillRect(0, 0, w, h);
    fourLines(x, w, h);
    if (step === 'trace') { drawGlyph(x, ch, w, h, 'rgba(120,140,170,.28)'); x.save(); x.setLineDash([6, 6]); x.lineWidth = 2; x.strokeStyle = 'rgba(80,100,140,.55)'; drawGlyph(x, ch, w, h, 'rgba(0,0,0,0)'); x.strokeText(ch, w / 2, h * 0.62); x.restore(); }
    x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = Math.max(12, h * 0.06);
    ink.current.forEach((s, k) => { x.strokeStyle = `hsl(${(k * 47 + 300) % 360} 85% 55%)`; x.beginPath(); s.forEach(([px, py], j) => (j ? x.lineTo(px, py) : x.moveTo(px, py))); if (s.length === 1) x.lineTo(s[0][0] + 0.1, s[0][1]); x.stroke(); });
  };
  useEffect(() => { paint(); const f = () => paint(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); });
  useEffect(() => { ink.current = []; setRes(null); paint(); if (step === 'trace') setTimeout(() => say(ch.toUpperCase() + '. ' + (word ? ch.toUpperCase() + ' is for ' + word + '.' : '')), 250); }, [i, step]); // eslint-disable-line react-hooks/exhaustive-deps
  const pos = (e: any): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [(e.clientX - r.left) * size.current.w / r.width, (e.clientY - r.top) * size.current.h / r.height]; };
  const down = (e: any) => { if (res) return; e.preventDefault(); cv.current?.setPointerCapture?.(e.pointerId); drawing.current = true; ink.current.push([pos(e)]); hue.current++; paint(); };
  const move = (e: any) => { if (!drawing.current) return; e.preventDefault(); const s = ink.current[ink.current.length - 1]; const p = pos(e); const l = s[s.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 2) { s.push(p); paint(); } };
  const up = () => { if (drawing.current) force(x => x + 1); drawing.current = false; }; // re-draw the buttons (Done needs ink)
  const check = () => {
    const r = scoreInk(ink.current, ch, size.current.w, size.current.h, step === 'copy'); setRes(r); ctx.record(ch, r.stars > 0);
    if (r.stars >= 2) { sfx.good(); if (r.stars === 3) confetti(60); say(r.stars === 3 ? 'Perfect!' : 'Good job!'); } else if (r.stars === 1) { sfx.good(); say('OK! Try to stay in the letter.'); } else { sfx.bad(); say('Try again!'); }
  };
  const next = () => {
    const st = res ? res.stars : 0; if (step === 'trace') { setStep('copy'); return; }
    const all = stars.concat(st); setStars(all); setStep('trace');
    if (i + 1 >= plan.length) ctx.finish(all.reduce((a, b) => a + b, 0), plan.length * 3, { title: '✍️ ' + all.filter(s => s > 0).length + ' letters written!' }); else setI(i + 1);
  };
  return (
    <div className="abc abc-trace">
      <style>{CSS}</style>
      <div className="abc-top"><span className="abc-step">{step === 'trace' ? '1️⃣ Trace' : '2️⃣ Copy'}</span><b className="abc-model">{ch}</b>{word && <span className="abc-ex"><Pic p={emoji} w={word} /> {word}</span>}<span>{i + 1} / {plan.length}</span><button className="u-btn" onClick={() => say(ch.toUpperCase() + '. ' + (word ? ch.toUpperCase() + ' is for ' + word + '.' : ''))} aria-label="Hear the letter">🔊</button></div>
      <p className="u-small u-center">{step === 'trace' ? 'Trace the letter with your finger. Follow the dotted line!' : 'Now write it on your own, on the same lines.'} <span lang="ja">{step === 'trace' ? '点線をなぞろう！' : 'こんどは自分で書いてみよう。4本線に気をつけて！'}</span></p>
      <div className="abc-paper"><canvas ref={cv} className="abc-canvas" style={{ touchAction: 'none' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} aria-label={'Writing area for the letter ' + ch} />
        {res && <div className={'abc-result s' + res.stars}><span className="abc-stars">{res.stars ? '⭐'.repeat(res.stars) : '💪'}</span><b>{res.stars === 3 ? 'Perfect!' : res.stars === 2 ? 'Good!' : res.stars === 1 ? 'OK!' : 'Try again!'}</b>{res.stars > 0 && step === 'copy' && word && <span className="abc-alive"><Pic p={emoji} w={word} /></span>}</div>}</div>
      <div className="u-row">
        {!res && <><button className="u-btn" onClick={() => { ink.current = []; paint(); force(x => x + 1); }}>🧽 Erase</button><button className="u-btn u-main" disabled={!ink.current.length} onClick={check}>✅ Done</button></>}
        {res && res.stars === 0 && <button className="u-btn u-main" onClick={() => { ink.current = []; setRes(null); paint(); }}>🔁 Try again</button>}
        {res && <button className={'u-btn' + (res.stars ? ' u-main' : '')} onClick={next}>{step === 'trace' ? '▶ Now copy it' : i + 1 >= plan.length ? '🏁 Finish' : '▶ Next letter'}</button>}
      </div>
      {stars.length > 0 && <div className="abc-shelf" aria-label="Your letters">{plan.slice(0, stars.length).map((c, k) => <span key={k} className={'s' + stars[k]}>{c}<i>{'⭐'.repeat(stars[k])}</i></span>)}</div>}
    </div>
  );
}

/* ============================================ 🫧 Bubble Letters ============================================ */
type Bub = { id: number; ch: string; x: number; gold: boolean; t0: number; dur: number; popped?: 'ok' | 'bad' };
export function BubbleLetters({ ctx }: { ctx: GameCtx }) {
  const mode = caseOf(ctx); const letters = useMemo(() => unitLetters(ctx), []); // eslint-disable-line react-hooks/exhaustive-deps
  const rounds = useMemo(() => {
    const words = shuffle(Object.values(EX).flat().filter(([w]) => /^[a-z]{3,4}$/.test(w))).slice(0, 3);
    const finds = shuffle(letters).slice(0, 3);
    return [{ k: 'find', c: finds[0] }, { k: 'spell', w: words[0] }, { k: 'find', c: finds[1] }, { k: 'spell', w: words[1] }, { k: 'find', c: finds[2] }, { k: 'spell', w: words[2] }];
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [ri, setRi] = useState(0); const [got, setGot] = useState(0); const [score, setScore] = useState(0); const [miss, setMiss] = useState(0); const [bubs, setBubs] = useState<Bub[]>([]); const [slow, setSlow] = useState(0);
  const field = useRef<HTMLDivElement | null>(null); const seq = useRef(0); const R = rounds[ri];
  const word = R.k === 'spell' ? R.w[0] : ''; const pic = R.k === 'spell' ? R.w[1] : '';
  const need = R.k === 'find' ? 3 : word.length; const want = R.k === 'find' ? R.c : word[got];
  const disp = (c: string) => (mode === 'upper' ? c.toUpperCase() : c.toLowerCase());
  const findPrompt = () => (mode === 'both' && R.k === 'find' ? 'Pop the small letter for ' + R.c.toUpperCase() + '!' : 'Pop ' + R.c.toUpperCase() + '!');
  useEffect(() => { setGot(0); setBubs([]); setTimeout(() => say(R.k === 'find' ? findPrompt() : 'Spell ' + word + '.'), 300); }, [ri]); // eslint-disable-line react-hooks/exhaustive-deps
  /* spawn bubbles: the needed letter often, look-alike letters as traps */
  useEffect(() => {
    const iv = setInterval(() => {
      const now = Date.now(); setBubs(b => {
        const live = b.filter(x => now - x.t0 < x.dur + 600);
        if (live.filter(x => !x.popped).length >= 7) return live;
        const target = Math.random() < 0.4; const ch = target ? want : rnd(wrongLetters(want, 4, letters.length >= 8 ? letters : ABC.split('')));
        const gold = !target && Math.random() < 0.06;
        return live.concat({ id: ++seq.current, ch: gold ? '✨' : ch, x: 6 + Math.random() * 82, gold, t0: now, dur: (6200 + Math.random() * 2500) * (now < slow ? 1.8 : 1) });
      });
    }, 700);
    return () => clearInterval(iv);
  }, [want, slow]); // eslint-disable-line react-hooks/exhaustive-deps
  const pop = (b: Bub) => {
    if (b.popped) return;
    if (b.gold) { setScore(s => s + 3); setSlow(Date.now() + 4000); sfx.win(); say('Golden bubble!'); setBubs(x => x.map(y => (y.id === b.id ? { ...y, popped: 'ok' } : y))); return; }
    const ok = b.ch === want; setBubs(x => x.map(y => (y.id === b.id ? { ...y, popped: ok ? 'ok' : 'bad' } : y)));
    ctx.record(R.k === 'find' ? R.c : word, ok);
    if (!ok) { setMiss(m => m + 1); sfx.bad(); return; }
    sfx.pop ? sfx.pop() : sfx.good(); sayLetter(b.ch); setScore(s => s + 1);
    const g = got + 1; setGot(g);
    if (g >= need) { sfx.win(); if (R.k === 'spell') setTimeout(() => say(word + '!'), 500); setTimeout(() => { if (ri + 1 >= rounds.length) ctx.finish(Math.max(0, score + 1 - Math.floor(miss / 2)), rounds.reduce((t, r) => t + (r.k === 'find' ? 3 : r.w[0].length), 0) + 3, { title: '🫧 Bubble champion!' }); else setRi(ri + 1); }, 1100); }
  };
  return (
    <div className="abc abc-bubbles">
      <style>{CSS}</style>
      <div className="abc-top"><span>Round {ri + 1} / {rounds.length}</span><span>⭐ {score}</span>{miss > 0 && <span>❌ {miss}</span>}<button className="u-btn" onClick={() => say(R.k === 'find' ? findPrompt() : 'Spell ' + word + '.')} aria-label="Hear it again">🔊</button></div>
      <div className="abc-goal">{R.k === 'find'
        ? <><b>{mode === 'both' ? 'Find the small letter:' : 'Pop:'}</b> <span className="abc-big">{mode === 'both' ? R.c.toUpperCase() : '🔊 ?'}</span> <span className="abc-dots">{'●'.repeat(got)}{'○'.repeat(need - got)}</span></>
        : <><Pic p={pic} w={word} /> <span className="abc-spell">{word.split('').map((c, k) => <i key={k} className={k < got ? 'on' : ''}>{k < got ? disp(c) : '_'}</i>)}</span></>}</div>
      <p className="u-small u-center">{R.k === 'find' ? 'Listen and pop the letter. Watch out for look-alike letters!' : 'Pop the letters in order to spell the word.'} <span lang="ja">{R.k === 'find' ? '聞こえた文字のあわをわろう！' : '順番に文字のあわをわって、単語をつくろう！'}</span> ✨ = bonus!</p>
      <div className="abc-field" ref={field}>
        {bubs.map(b => <Bubble key={b.id} b={b} disp={disp} onPop={() => pop(b)} />)}
      </div>
    </div>
  );
}
function Bubble({ b, disp, onPop }: { b: Bub; disp: (c: string) => string; onPop: () => void }) {
  const el = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { const e = el.current; if (!e || !e.animate) return; const h = (e.parentElement?.clientHeight || 400) + 90; const a = e.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${-h}px)` }], { duration: b.dur, easing: 'linear', fill: 'forwards' }); return () => a.cancel(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <button ref={el} className={'abc-bub' + (b.gold ? ' gold' : '') + (b.popped ? ' ' + b.popped : '')} style={{ left: b.x + '%' }} onPointerDown={e => { e.preventDefault(); onPop(); }} aria-label={b.gold ? 'Golden bubble' : 'Bubble ' + b.ch}>{b.gold ? '✨' : disp(b.ch)}</button>;
}

/* ============================================ 🖼️ Picture Letters ============================================ */
export function PictureLetters({ ctx }: { ctx: GameCtx }) {
  const mode = caseOf(ctx); const letters = useMemo(() => unitLetters(ctx), []); // eslint-disable-line react-hooks/exhaustive-deps
  const rounds = useMemo(() => shuffle(letters.filter(c => c !== 'x')).slice(0, 8).map(c => { const [w, p] = rnd(EX[c].filter(([ww]) => ww[0] === c)); return { c, w, p, opts: shuffle([c, ...wrongLetters(c, 3, letters)]) }; }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [ri, setRi] = useState(0); const [stage, setStage] = useState<'first' | 'build' | 'done'>('first'); const [pick, setPick] = useState<string | null>(null);
  const [built, setBuilt] = useState<number[]>([]); const [score, setScore] = useState(0); const [t0, setT0] = useState(Date.now()); const [, force] = useState(0);
  const R = rounds[ri]; const disp = (c: string) => (mode === 'upper' ? c.toUpperCase() : c);
  const short = R && /^[a-z]{3,5}$/.test(R.w);
  const tiles = useMemo(() => (R ? shuffle(R.w.split('').map((c, k) => ({ c, k }))) : []), [ri]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setStage('first'); setPick(null); setBuilt([]); setT0(Date.now()); const iv = setInterval(() => force(x => x + 1), 200); return () => clearInterval(iv); }, [ri]);
  const blur = stage === 'first' ? Math.max(0, 16 - (Date.now() - t0) / 450) : 0;
  const nextRound = () => { if (ri + 1 >= rounds.length) ctx.finish(score, rounds.length * 3, { title: '🖼️ Picture detective!' }); else setRi(ri + 1); };
  const choose = (c: string) => {
    if (pick) return; setPick(c); const ok = c === R.c; ctx.record(R.c, ok);
    if (ok) { const fast = blur > 6 ? 2 : 1; setScore(s => s + fast); sfx.good(); say(R.c.toUpperCase() + '. ' + R.w + '.'); setTimeout(() => (short ? setStage('build') : (setStage('done'), setTimeout(nextRound, 1300))), 1100); }
    else { sfx.bad(); say(R.w + ' starts with ' + R.c.toUpperCase() + '.'); setTimeout(() => { setStage('done'); setTimeout(nextRound, 1400); }, 900); }
  };
  const tap = (k: number) => {
    if (stage !== 'build' || built.includes(k)) return; const nextIdx = built.length; const t = tiles.find(x => x.k === k)!;
    if (t.c !== R.w[nextIdx]) { sfx.bad(); return; }
    const b = built.concat(k); setBuilt(b); sayLetter(t.c);
    if (b.length >= R.w.length) { setScore(s => s + 1); sfx.win(); setTimeout(() => say(R.w + '!'), 400); setStage('done'); setTimeout(nextRound, 1500); }
  };
  if (!R) return <p className="u-msg">No pictures for these letters.</p>;
  return (
    <div className="abc abc-pics">
      <style>{CSS}</style>
      <div className="abc-top"><span>{ri + 1} / {rounds.length}</span><span>⭐ {score}</span><button className="u-btn" onClick={() => say(R.w)} aria-label="Hear the word">🔊</button></div>
      <div className="abc-picbox" style={{ filter: `blur(${blur}px)` }}><Pic p={R.p} w={R.w} /></div>
      {stage === 'first' && <><p className="abc-q">What is the first letter? <span lang="ja" className="u-small">最初の文字はどれ？</span>{blur > 6 && <span className="abc-fast"> ⚡ Fast = 2 ⭐</span>}</p>
        <div className="abc-opts">{R.opts.map(c => <button key={c} className={'abc-opt' + (pick ? (c === R.c ? ' ok' : c === pick ? ' bad' : ' dim') : '')} onClick={() => choose(c)}>{disp(c)}</button>)}</div></>}
      {stage !== 'first' && <p className="abc-word">{R.w.split('').map((c, k) => <i key={k} className={stage === 'done' || k < built.length || k === 0 ? 'on' : ''}>{stage === 'done' || k < built.length ? disp(c) : k === 0 && !short ? disp(c) : '_'}</i>)}</p>}
      {stage === 'build' && <><p className="abc-q">Now build the word! <span lang="ja" className="u-small">文字をならべて単語をつくろう！</span></p>
        <div className="abc-opts">{tiles.map(t => <button key={t.k} className={'abc-opt small' + (built.includes(t.k) ? ' used' : '')} disabled={built.includes(t.k)} onClick={() => tap(t.k)}>{disp(t.c)}</button>)}</div></>}
    </div>
  );
}

/* ============================================ 👥 Letter Showdown ============================================ */
export function LetterShowdown({ ctx }: { ctx: GameCtx }) {
  const mode = caseOf(ctx); const letters = useMemo(() => unitLetters(ctx), []); // eslint-disable-line react-hooks/exhaustive-deps
  const ROUNDS = 10;
  const make = () => {
    const c = rnd(letters); const kinds = ['name', 'word', mode === 'both' ? 'pair' : 'name']; const k = rnd(kinds);
    const [w, p] = rnd((EX[c] || [['', '']]).filter(([ww]) => ww[0] === c).concat([['', '']]).slice(0, 1));
    const opts = shuffle([c, ...wrongLetters(c, 5, letters)]);
    return { c, k: k === 'word' && !w ? 'name' : k, w, p, red: shuffle(opts), blue: shuffle(opts) };
  };
  const [r, setR] = useState(0); const [Q, setQ] = useState(make); const [pts, setPts] = useState([0, 0]); const [frozen, setFrozen] = useState([0, 0]); const [winner, setWinner] = useState(-1); const [, force] = useState(0);
  const prompt = (q = Q) => (q.k === 'word' ? q.w + '. What is the first letter?' : q.k === 'pair' ? 'Find the small letter for ' + q.c.toUpperCase() + '.' : 'Find ' + q.c.toUpperCase() + '.');
  useEffect(() => { setTimeout(() => say(prompt()), 300); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const iv = setInterval(() => force(x => x + 1), 250); return () => clearInterval(iv); }, []);
  const disp = (c: string) => (mode === 'upper' ? c.toUpperCase() : c);
  const tap = (team: number, c: string) => {
    if (winner >= 0 || Date.now() < frozen[team]) return;
    if (c !== Q.c) { sfx.bad(); const f = frozen.slice(); f[team] = Date.now() + 2000; setFrozen(f); return; }
    const p = pts.slice(); p[team]++; setPts(p); setWinner(team); sfx.good(); ctx.record(Q.c, true); say((team ? 'Blue' : 'Red') + ' team! ' + Q.c.toUpperCase() + '.');
    setTimeout(() => { if (r + 1 >= ROUNDS) { const best = Math.max(p[0], p[1]); confetti(120); ctx.finish(best, ROUNDS, { title: p[0] === p[1] ? '🤝 A draw! Great teams!' : (p[0] > p[1] ? '🔴 Red' : '🔵 Blue') + ' team wins!' }); } else { setWinner(-1); setFrozen([0, 0]); setQ(make()); setR(r + 1); } }, 1500);
  };
  const Side = ({ team }: { team: number }) => { const ice = Date.now() < frozen[team]; return (
    <div className={'abc-team t' + team + (ice ? ' ice' : '') + (winner === team ? ' won' : '')}>
      <p className="abc-tname">{team ? '🔵 Blue' : '🔴 Red'} <b>{pts[team]}</b></p>
      <div className="abc-grid">{(team ? Q.blue : Q.red).map(c => <button key={c} className={'abc-opt' + (winner >= 0 && c === Q.c ? ' ok' : '')} onClick={() => tap(team, c)} disabled={ice}>{disp(c)}</button>)}</div>
      {ice && <p className="abc-ice">❄️ Frozen!</p>}
    </div>); };
  return (
    <div className="abc abc-show">
      <style>{CSS}</style>
      <div className="abc-top"><span>Round {r + 1} / {ROUNDS}</span><span className="abc-prompt">{Q.k === 'word' ? <><Pic p={Q.p} w={Q.w} /> first letter?</> : Q.k === 'pair' ? <>small letter for <b>{Q.c.toUpperCase()}</b></> : <>🔊 Find the letter!</>}</span><button className="u-btn" onClick={() => say(prompt())} aria-label="Hear it again">🔊</button></div>
      <p className="u-small u-center">Two teams, one screen. Listen and tap first! A wrong tap freezes your team for 2 seconds. <span lang="ja">先にタップしたチームの勝ち！まちがえると2秒こおるよ。</span></p>
      <div className="abc-teams"><Side team={0} /><Side team={1} /></div>
    </div>
  );
}

const CSS = `
.abc{ max-width:900px; margin:0 auto; }
.abc .abc-top{ display:flex; flex-wrap:wrap; gap:.5rem 1rem; align-items:center; justify-content:center; font-weight:800; font-size:1.15rem; margin:.2rem 0 .4rem; }
.abc .abc-top .u-btn{ color:var(--u-ink); padding:.3rem .6rem; }
.abc .abc-step{ background:var(--u-soft); border-radius:99px; padding:.15rem .7rem; }
.abc .abc-model{ font-family:"Arial Rounded MT Bold","Nunito",Arial,sans-serif; font-size:2.4rem; line-height:1; }
.abc .abc-ex{ display:inline-flex; align-items:center; gap:.3rem; } .abc .abc-ex .u-pic, .abc .abc-ex svg{ width:2rem; height:2rem; font-size:1.6rem; }
.abc .abc-paper{ position:relative; display:flex; justify-content:center; margin:.4rem 0; }
.abc .abc-canvas{ border:4px solid var(--u-line); border-radius:16px; box-shadow:0 5px 0 var(--u-shade); background:#FFFDF6; cursor:crosshair; max-width:100%; }
.abc .abc-result{ position:absolute; top:.6rem; right:max(.6rem, calc(50% - 310px)); background:rgba(255,255,255,.94); border:3px solid var(--u-line); border-radius:14px; padding:.4rem .7rem; display:flex; flex-direction:column; align-items:center; color:#16203F; animation:sg-in .3s; }
.abc .abc-stars{ font-size:1.6rem; } .abc .abc-alive{ font-size:2.6rem; animation:abc-hop .6s ease-out 2; } .abc .abc-alive svg{ width:3rem; height:3rem; }
@keyframes abc-hop{ 50%{ transform:translateY(-14px) rotate(-8deg); } }
.abc .abc-shelf{ display:flex; flex-wrap:wrap; gap:.4rem; justify-content:center; margin:.5rem 0; }
.abc .abc-shelf span{ font-family:"Arial Rounded MT Bold","Nunito",Arial,sans-serif; font-size:1.6rem; font-weight:800; border:3px solid var(--u-line); border-radius:12px; padding:.1rem .5rem; background:var(--u-card); display:flex; flex-direction:column; align-items:center; line-height:1.1; }
.abc .abc-shelf i{ font-style:normal; font-size:.7rem; min-height:.8rem; } .abc .abc-shelf .s0{ opacity:.5; }
.abc .abc-goal{ display:flex; align-items:center; justify-content:center; gap:.6rem; font-size:1.3rem; min-height:3.4rem; }
.abc .abc-goal .u-pic, .abc .abc-goal svg{ width:3rem; height:3rem; font-size:2.4rem; }
.abc .abc-big{ font-family:"Arial Rounded MT Bold","Nunito",Arial,sans-serif; font-size:2.4rem; font-weight:800; }
.abc .abc-dots{ letter-spacing:.15em; color:#2E9E5B; }
.abc .abc-spell i, .abc .abc-word i{ font-style:normal; display:inline-block; min-width:1.6ch; text-align:center; font-family:"Arial Rounded MT Bold","Nunito",Arial,sans-serif; font-size:2.2rem; font-weight:800; border-bottom:4px solid var(--u-line); margin:0 .12rem; opacity:.45; }
.abc .abc-spell i.on, .abc .abc-word i.on{ opacity:1; color:#2E9E5B; }
.abc .abc-field{ position:relative; height:min(58vh,520px); overflow:hidden; border:4px solid var(--u-line); border-radius:20px; background:linear-gradient(#C9F1FF,#E9FBFF 60%,#B8E6C8); touch-action:manipulation; }
.abc .abc-bub{ all:unset; position:absolute; bottom:-80px; width:clamp(58px,13vw,84px); height:clamp(58px,13vw,84px); margin-left:-36px; border-radius:50%; cursor:pointer; display:grid; place-items:center;
  font-family:"Arial Rounded MT Bold","Nunito",Arial,sans-serif; font-size:clamp(1.8rem,6vw,2.6rem); font-weight:800; color:#16203F;
  background:radial-gradient(circle at 30% 28%,rgba(255,255,255,.95) 0 12%,rgba(255,255,255,.35) 13% 40%,rgba(160,200,255,.35) 41% 70%,rgba(200,140,255,.45) 71%); border:2px solid rgba(255,255,255,.9); box-shadow:inset 0 -6px 14px rgba(120,80,200,.25); -webkit-tap-highlight-color:transparent; }
.abc .abc-bub.gold{ background:radial-gradient(circle at 30% 28%,#fff 0 12%,#FFE680 13% 60%,#FFC83D 61%); }
.abc .abc-bub.ok{ animation:abc-pop .35s forwards; pointer-events:none; } .abc .abc-bub.bad{ animation:abc-shake .35s; background:rgba(255,120,120,.6); }
@keyframes abc-pop{ to{ transform:scale(1.6); opacity:0; } } @keyframes abc-shake{ 25%{ margin-left:-42px; } 75%{ margin-left:-30px; } }
.abc .abc-picbox{ display:grid; place-items:center; width:min(42vw,200px); height:min(42vw,200px); margin:.3rem auto; border:4px solid var(--u-line); border-radius:22px; background:var(--u-card); font-size:min(28vw,130px); transition:filter .2s linear; overflow:hidden; }
.abc .abc-picbox svg{ width:80%; height:80%; } .abc .abc-picbox .u-pic{ font-size:inherit; }
.abc .abc-q{ text-align:center; font-weight:800; font-size:1.2rem; margin:.3rem 0; } .abc .abc-fast{ color:#B7791F; }
.abc .abc-word{ text-align:center; margin:.3rem 0; }
.abc .abc-opts{ display:flex; flex-wrap:wrap; gap:.6rem; justify-content:center; margin:.4rem 0; }
.abc .abc-opt{ all:unset; box-sizing:border-box; cursor:pointer; min-width:4.2rem; height:4.2rem; padding:0 .6rem; display:grid; place-items:center; border:4px solid var(--u-line); border-radius:18px; background:var(--u-card); color:var(--u-ink); box-shadow:0 5px 0 var(--u-shade);
  font-family:"Arial Rounded MT Bold","Nunito",Arial,sans-serif; font-size:2.4rem; font-weight:800; -webkit-tap-highlight-color:transparent; }
.abc .abc-opt:active{ transform:translateY(3px); box-shadow:0 2px 0 var(--u-shade); } .abc .abc-opt.small{ font-size:2rem; min-width:3.6rem; height:3.6rem; }
.abc .abc-opt.ok{ background:#D4F5DD; border-color:#2E9E5B; } .abc .abc-opt.bad{ background:#FFD6D6; border-color:#E5484D; } .abc .abc-opt.dim, .abc .abc-opt.used{ opacity:.35; }
.abc .abc-prompt{ display:inline-flex; align-items:center; gap:.4rem; } .abc .abc-prompt svg, .abc .abc-prompt .u-pic{ width:2.4rem; height:2.4rem; font-size:2rem; }
.abc .abc-teams{ display:grid; grid-template-columns:1fr 1fr; gap:.8rem; }
.abc .abc-team{ border:4px solid var(--u-line); border-radius:20px; padding:.5rem; position:relative; transition:transform .2s; }
.abc .abc-team.t0{ background:#FFE3E3; } .abc .abc-team.t1{ background:#DCEBFF; } .abc .abc-team.won{ transform:scale(1.03); box-shadow:0 0 0 5px #FFC83D; }
.abc .abc-team.ice{ filter:saturate(.3) brightness(1.1); } .abc .abc-ice{ position:absolute; inset:0; display:grid; place-items:center; font-size:2rem; font-weight:800; margin:0; color:#1F6FEB; pointer-events:none; }
.abc .abc-tname{ text-align:center; font-weight:800; font-size:1.3rem; margin:.1rem 0 .4rem; } .abc .abc-tname b{ font-size:1.8rem; margin-left:.4rem; }
.abc .abc-grid{ display:grid; grid-template-columns:repeat(3,1fr); gap:.5rem; } .abc .abc-grid .abc-opt{ width:100%; min-width:0; height:clamp(3.4rem,10vw,5rem); color:#16203F; background:#fff; }
`;
