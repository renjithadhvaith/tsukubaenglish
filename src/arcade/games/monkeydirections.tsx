// @ts-nocheck -- checked by monkeydirections.test.tsx; skip strict type rules like the other game files
/* 🧭 Monkey Directions — video-game makeover (Dec 2026). Same lesson, same 4 words (Go straight / Turn left /
   Turn right / Stop), now in a living little town:
   - the town builds itself (buildings drop in), trees sway, clouds drift, cars drive on the ring road
   - the monkey walks block by block (step bounce), a direction ring on the ground turns with it, it bonks walls
     (spinning stars), and the place it reaches celebrates; the camera zooms in a little on arrival
   - the route draws itself as a glowing dotted line; the direction being said lights up in the card strip
   - coins, "+100" pops and a 🔥 combo for answers in a row
   Modes: 👂 Listen & find · 🧭 Guide (zookeeper jeep chases) · 🗣️ Tell the way · 📦 Delivery (beat the clock, earn tips)
   Dec 2026 (2): a real city grid. The monkey walks on STREETS between crossings; houses and places sit INSIDE the
   city blocks, so "Go straight for one block" = walk past one block to the next crossing. Every route ends the
   textbook way: "Stop. You can see it on your left / right." (the place is at the corner right beside the monkey).
   No new libraries: CSS + SVG + the app's own confetti and sounds. Every spoken line finishes before the next step. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pic, confetti } from '../components/ui';
import { say, speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './monkeydirections.css';

export const N = 4; // crossings per side → 3 × 3 city blocks
const FACE = ['u', 'r', 'd', 'l'];
const FV = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] };
const ANG = { u: 0, r: 90, d: 180, l: 270 };
const DEF_PLACES = [{ w: 'post office', p: '🏤' }, { w: 'bank', p: '🏦' }, { w: 'park', p: '🌳' }, { w: 'station', p: '🚉' }, { w: 'bakery', p: '🥖' }, { w: 'school', p: '🏫' }, { w: 'hospital', p: '🏥' }, { w: 'shrine', p: '⛩️' }, { w: 'library', p: '📚' }, { w: 'supermarket', p: '🛒' }];
const PLACE_RE = /^(park|station|post office|supermarket|convenience store|bank|gym|pool|swimming pool|shrine|temple|flower shop|bakery|restaurant|fire station|police box|police station|hospital|school|library|museum|zoo|aquarium|castle|hotel|department store|bookstore|book store|stadium|amusement park|city hall|bus stop|hamburger shop|cafe|café|fish shop|shoe shop|toy shop|clothes shop|drugstore|playground|garden|river|bridge|beach|mountain|farm|gas station|theater|movie theater|tower)$/i;
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five'];
const HOUSES = ['🏠', '🏡', '🏢', '🌳', '🏬', '🏠', '🌲', ''];
const PARCELS = [{ e: '🍞', w: 'some bread' }, { e: '💐', w: 'some flowers' }, { e: '📦', w: 'a box' }, { e: '✉️', w: 'a letter' }, { e: '🍙', w: 'a rice ball' }, { e: '🎁', w: 'a present' }];
const ROUNDS = 5;
/** % position of crossing i (streets on the edge too, with a grass margin outside) */
export const POS = (i: number) => 12 + (i * 76) / (N - 1);
const SW = 8; // street width in %

const rnd = (n: number) => Math.floor(Math.random() * n);
function shuffle<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const key = (x: number, y: number) => x + ',' + y;
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N;
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const turnR = (f: string) => FACE[(FACE.indexOf(f) + 1) % 4], turnL = (f: string) => FACE[(FACE.indexOf(f) + 3) % 4];
/** speak a line and resolve when it has finished (or after a safety timeout) */
export const sayDone = (t: string, max = 5000) => new Promise<void>(res => { let d = false; const f = () => { if (!d) { d = true; res(); } }; try { speakLine(t, undefined, { onEnd: f }); } catch { f(); } setTimeout(f, max); });

/** the place at corner (cx, cy) of block (bx, by) touches crossing (bx+cx, by+cy).
    Coming to that crossing along either street beside the block, the place is right there on one side. */
export function arrivals(pl: any) {
  const nx = pl.bx + pl.cx, ny = pl.by + pl.cy; const qx = pl.cx ? -1 : 1, qy = pl.cy ? -1 : 1; // block lies this way from the crossing
  return [{ from: [nx, ny + qy], f: qy < 0 ? 'd' : 'u' }, { from: [nx + qx, ny], f: qx > 0 ? 'l' : 'r' }].filter(a => inside(a.from[0], a.from[1])).map(a => ({ ...a, node: [nx, ny] }));
}
/** which side the block is on after arriving facing f */
export function sideOf(pl: any, f: string): 'left' | 'right' {
  const qx = pl.cx ? -1 : 1, qy = pl.cy ? -1 : 1; const L = FV[turnL(f)];
  return L[0] * qx + L[1] * qy > 0 ? 'left' : 'right';
}
/** fewest steps (turns cost a little more): from start facing up to the place's crossing along a street beside it */
export function route(start: number[], pl: any): { acts: string[]; f: string } | null {
  const goals = arrivals(pl); const S = (x: number, y: number, f: string, fw: number) => x + ',' + y + ',' + f + ',' + fw;
  const dist = new Map<string, number>(); const prev = new Map<string, any>(); const q: any[] = [[0, start[0], start[1], 'u', 0]]; dist.set(S(start[0], start[1], 'u', 0), 0);
  while (q.length) {
    q.sort((a, b) => a[0] - b[0]); const [d, x, y, f, fw] = q.shift(); if (d > (dist.get(S(x, y, f, fw)) ?? 1e9)) continue;
    if (fw && goals.some(g => g.node[0] === x && g.node[1] === y && g.f === f)) { const acts: string[] = []; let k = S(x, y, f, fw); while (prev.has(k)) { const [pk, a] = prev.get(k); acts.unshift(a); k = pk; } return { acts, f }; }
    const nxt: any[] = [['L', x, y, turnL(f), 0, 1.3], ['R', x, y, turnR(f), 0, 1.3]]; const fx = x + FV[f][0], fy = y + FV[f][1]; if (inside(fx, fy)) nxt.push(['F', fx, fy, f, 1, 1]);
    for (const [a, X, Y, F, FW, c] of nxt) { const k2 = S(X, Y, F, FW), nd = d + c; if (nd < (dist.get(k2) ?? 1e9)) { dist.set(k2, nd); prev.set(k2, [S(x, y, f, fw), a]); q.push([nd, X, Y, F, FW]); } }
  }
  return null;
}
/** F F R F → ['Go straight 2', 'Turn right', 'Go straight 1'] */
export function toCommands(acts: string[]) {
  const cmds: string[] = [];
  for (const a of acts) { const last = cmds[cmds.length - 1];
    if (a === 'F') { if (last && last.startsWith('Go straight')) cmds[cmds.length - 1] = 'Go straight ' + (+last.split(' ')[2] + 1); else cmds.push('Go straight 1'); }
    else cmds.push(a === 'L' ? 'Turn left' : 'Turn right'); }
  return cmds;
}
export function makeMap(places: any[]) {
  for (let tries = 0; tries < 200; tries++) {
    const start = [1 + rnd(2), N - 1]; const gate = [rnd(N), 0]; const used = new Set<string>([key(start[0], start[1])]);
    const blocks = shuffle(Array.from({ length: (N - 1) * (N - 1) }, (_, i) => [i % (N - 1), Math.floor(i / (N - 1))]));
    const spots: any[] = [];
    for (const [bx, by] of blocks) { if (spots.length >= Math.min(4, places.length)) break;
      const corners = shuffle([[0, 0], [1, 0], [0, 1], [1, 1]]).filter(([cx, cy]) => !used.has(key(bx + cx, by + cy)));
      if (!corners.length) continue; const [cx, cy] = corners[0]; used.add(key(bx + cx, by + cy));
      const sp = { bx, by, cx, cy, ...places[spots.length] }; const r = route(start, sp); if (!r || !r.acts.length) continue;
      spots.push({ ...sp, node: [bx + cx, by + cy] }); }
    if (spots.length < Math.min(4, places.length)) continue;
    const deco: Record<string, string> = {};
    for (let by = 0; by < N - 1; by++) for (let bx = 0; bx < N - 1; bx++) for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (!spots.some(s => s.bx === bx && s.by === by && s.cx === cx && s.cy === cy)) deco[bx + ',' + by + ',' + cx + ',' + cy] = HOUSES[rnd(HOUSES.length)];
    return { start, gate, spots, deco };
  }
  return null;
}
export function bfs(from: number[], to: number[]) {
  const q = [from]; const prev = new Map<string, any>([[key(from[0], from[1]), null]]);
  while (q.length) { const [x, y] = q.shift()!; if (x === to[0] && y === to[1]) break;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const nx = x + dx, ny = y + dy, k = key(nx, ny); if (!inside(nx, ny) || prev.has(k)) continue; prev.set(k, [x, y]); q.push([nx, ny]); } }
  if (!prev.has(key(to[0], to[1]))) return null; const path: number[][] = []; let c: any = to; while (c) { path.unshift(c); c = prev.get(key(c[0], c[1])); } return path;
}
export const sayCmd = (c: string) => (c.startsWith('Go straight') ? 'Go straight for ' + NUMW[+c.split(' ')[2]] + (c.endsWith(' 1') ? ' block.' : ' blocks.') : c === 'see left' ? 'You can see it on your left.' : c === 'see right' ? 'You can see it on your right.' : c + '.');
const cmdIcon = (c: string) => (c.startsWith('Go') ? '⬆️' : c === 'Turn left' ? '⬅️' : c === 'Turn right' ? '➡️' : c === 'see left' ? '👈' : c === 'see right' ? '👉' : '🛑');

/* ---------- the monkey (our own SVG, front view; the ring under it shows where it faces) ---------- */
function MonkeySprite({ f, walking, bonk, happy }: any) {
  return (
    <div className={'md-mon' + (walking ? ' walk' : '') + (bonk ? ' bonk' : '') + (happy ? ' happy' : '')}>
      <div className="md-ring" style={{ transform: `rotate(${ANG[f]}deg)` }}><i /></div>
      <svg viewBox="0 0 100 110" className={'md-monkey' + (f === 'l' ? ' flip' : '')} aria-hidden="true">
        <path d="M70 78 Q96 74 90 50 Q86 40 80 46" fill="none" stroke="#7a4a24" strokeWidth="7" strokeLinecap="round" className="md-tail" />
        <ellipse cx="50" cy="78" rx="22" ry="24" fill="#8b5a2b" stroke="#3b2414" strokeWidth="3" />
        <ellipse cx="50" cy="82" rx="13" ry="15" fill="#f3d3a5" />
        <g className="md-legs"><rect x="34" y="94" width="11" height="14" rx="5" fill="#7a4a24" className="md-legL" /><rect x="55" y="94" width="11" height="14" rx="5" fill="#7a4a24" className="md-legR" /></g>
        <circle cx="22" cy="40" r="11" fill="#8b5a2b" stroke="#3b2414" strokeWidth="3" /><circle cx="22" cy="40" r="5.5" fill="#f3b38a" />
        <circle cx="78" cy="40" r="11" fill="#8b5a2b" stroke="#3b2414" strokeWidth="3" /><circle cx="78" cy="40" r="5.5" fill="#f3b38a" />
        <circle cx="50" cy="40" r="28" fill="#8b5a2b" stroke="#3b2414" strokeWidth="3" />
        <path d="M30 44 Q30 26 44 28 Q50 34 56 28 Q70 26 70 44 Q70 62 50 62 Q30 62 30 44Z" fill="#f3d3a5" />
        <g className="md-eyes"><circle cx="41" cy="40" r="4.2" fill="#2b1a0f" /><circle cx="59" cy="40" r="4.2" fill="#2b1a0f" /><circle cx="42.4" cy="38.6" r="1.4" fill="#fff" /><circle cx="60.4" cy="38.6" r="1.4" fill="#fff" /></g>
        <path d={happy ? 'M40 50 Q50 60 60 50' : 'M43 52 Q50 56 57 52'} fill="none" stroke="#3b2414" strokeWidth="3" strokeLinecap="round" />
        <circle cx="35" cy="49" r="3" fill="#f59b9b" opacity=".7" /><circle cx="65" cy="49" r="3" fill="#f59b9b" opacity=".7" />
      </svg>
      {bonk && <div className="md-stars" aria-hidden="true">⭐<i>✨</i><b>⭐</b></div>}
    </div>
  );
}

export function MonkeyDirections({ ctx }) {
  const places = useMemo(() => {
    const ok = (i: any) => i.p && !/^(go straight|turn (left|right)|stop|go|turn)$/i.test(i.w) && !/^[A-Za-z0-9¥#]/.test(i.p) && !/[぀-鿿]/.test(i.p);
    const seen = new Set<string>(); const mine = [...(ctx.pool || []), ...(ctx.all || [])].filter(i => ok(i) && PLACE_RE.test(String(i.w).trim()) && !seen.has(i.w) && seen.add(i.w));
    const pick = shuffle(mine).slice(0, 4);
    return pick.length >= 4 ? pick : shuffle(DEF_PLACES).slice(0, 4);
  }, [ctx]);
  const [mode, setMode] = useState<'listen' | 'guide' | 'tell' | 'deliver'>('listen');
  const [round, setRound] = useState(0); const [score, setScore] = useState(0); const [combo, setCombo] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 });
  const [map, setMap] = useState<any>(() => makeMap(places)); const [build, setBuild] = useState(0);
  const [mon, setMon] = useState({ x: 1, y: N - 1, f: 'u' }); const [walking, setWalking] = useState(false); const [bonk, setBonk] = useState(false); const [happy, setHappy] = useState(false);
  const [trail, setTrail] = useState<number[][]>([]); const [keeper, setKeeper] = useState<any>(null);
  const [cmds, setCmds] = useState<string[]>([]); const [side, setSide] = useState<'left' | 'right'>('left'); const [target, setTarget] = useState<any>(null); const [plan, setPlan] = useState<string[]>([]); const [log, setLog] = useState<string[]>([]);
  const [playing, setPlaying] = useState(-1); const [busy, setBusy] = useState(false); const [answered, setAnswered] = useState(false); const [showText, setShowText] = useState(false);
  const [msg, setMsg] = useState(''); const [pops, setPops] = useState<any[]>([]); const [party, setParty] = useState(''); const [zoom, setZoom] = useState<any>(null);
  const [parcel, setParcel] = useState<any>(null); const [clock, setClock] = useState(0);
  const alive = useRef(true); useEffect(() => () => { alive.current = false; }, []);

  const pop = (text: string, x: number, y: number) => { const id = Math.random(); setPops(p => [...p, { id, text, x, y }]); setTimeout(() => alive.current && setPops(p => p.filter(q => q.id !== id)), 1300); };
  const reward = (pts: number, x: number, y: number) => { setScore(s => s + pts); pop('+' + pts, x, y); sfx.coin(); };
  const spotKey = (s: any) => s.bx + ',' + s.by + ',' + s.cx + ',' + s.cy;

  const newRound = (m = mode) => {
    const mp = makeMap(places); setMap(mp); setBuild(b => b + 1); setMon({ x: mp.start[0], y: mp.start[1], f: 'u' }); setTrail([[mp.start[0], mp.start[1]]]);
    setLog([]); setPlan([]); setBusy(true); setShowText(false); setAnswered(false); setPlaying(-1); setParty(''); setZoom(null); setHappy(false); setKeeper(null); setParcel(null); setClock(0);
    const t = mp.spots[rnd(mp.spots.length)]; const r = route(mp.start, t); const c = toCommands(r.acts); const sd = sideOf(t, r.f);
    const go = async () => {
      await wait(900); if (!alive.current) return; // the town builds itself first
      if (m === 'listen') { setTarget(t); setCmds(c); setSide(sd); setMsg('👂 Listen to the directions. Where does the monkey go?'); await speakAll(c, sd); }
      else if (m === 'tell' || m === 'deliver') {
        setTarget(t); setCmds(c); setSide(sd);
        if (m === 'deliver') { const pc = PARCELS[rnd(PARCELS.length)]; setParcel(pc); setClock(45); setMsg(`📦 Delivery! Take ${pc.e} ${pc.w} to the ${t.w}. Give the directions before the clock runs out!`); await sayDone(`Please take ${pc.w} to the ${t.w}.`); }
        else { setMsg('🗣️ Tell the monkey the way to the ' + t.w + '! Say each card out loud, then ▶ Go.'); await sayDone('Tell me the way to the ' + t.w + '.'); }
        setBusy(false);
      } else {
        setTarget(null); setCmds([]);
        const k = mp.start[0] < N / 2 ? [N - 1, N - 1] : [0, N - 1]; setKeeper({ x: k[0], y: k[1], wait: 3 });
        setMsg('🧭 Lead the monkey to the 🌴 jungle gate at the top! The zookeeper jeep starts after 3 moves.'); setBusy(false);
      }
    };
    void go();
  };
  useEffect(() => { newRound('listen'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* ⏱️ delivery clock */
  useEffect(() => { if (mode !== 'deliver' || !clock || busy) return undefined; const t = setTimeout(() => { if (!alive.current) return; if (clock <= 1) { setClock(0); sfx.bad(); setMsg('⏰ Time is up! One good way: ' + [...cmds, 'see ' + side].map(sayCmd).join(' ')); setCombo(0); setStats(s => ({ ...s, a: s.a + 1 })); setBusy(true); setTimeout(() => alive.current && next(), 3600); } else { if (clock <= 6) sfx.tick(); setClock(clock - 1); } }, 1000); return () => clearTimeout(t); }, [clock, busy, mode]); // eslint-disable-line

  const speakAll = async (c: string[], sd = side) => {
    setBusy(true);
    for (let i = 0; i < c.length; i++) { if (!alive.current) return; setPlaying(i); await sayDone(sayCmd(c[i])); await wait(350); }
    if (!alive.current) return; setPlaying(c.length); await sayDone('Stop. You can see it on your ' + sd + '.'); if (alive.current) { setPlaying(-1); setBusy(false); }
  };
  /** walk the move cards along the streets; returns where it stopped and whether it bonked */
  const walk = async (c: string[], speak = false) => {
    let m = { x: map.start[0], y: map.start[1], f: 'u' }; const tr = [[m.x, m.y]]; setMon(m); setTrail(tr.slice()); let bump = false;
    for (let i = 0; i < c.length; i++) { const x = c[i]; if (!alive.current) return { m, bump };
      setPlaying(i); if (speak) await sayDone(sayCmd(x)); else await wait(250);
      if (x.startsWith('see')) continue;
      if (x === 'Turn right') { m = { ...m, f: turnR(m.f) }; sfx.tick(); }
      else if (x === 'Turn left') { m = { ...m, f: turnL(m.f) }; sfx.tick(); }
      else { const n = +x.split(' ')[2]; setWalking(true);
        for (let s = 0; s < n; s++) { const nx = m.x + FV[m.f][0], ny = m.y + FV[m.f][1]; if (!inside(nx, ny)) { bump = true; break; }
          m = { ...m, x: nx, y: ny }; tr.push([nx, ny]); setMon(m); setTrail(tr.slice()); await wait(520); }
        setWalking(false); }
      setMon(m);
      if (bump) { setBonk(true); sfx.boing ? sfx.boing() : sfx.bad(); await wait(900); setBonk(false); break; }
      await wait(200);
    }
    setPlaying(-1); return { m, bump };
  };
  const celebrate = async (spot: any) => { if (spot.bx !== undefined) setParty(spotKey(spot)); setHappy(true); setZoom({ x: spot.node ? spot.node[0] : spot.x, y: spot.node ? spot.node[1] : spot.y }); confetti(70); sfx.win(); await wait(1200); setZoom(null); };
  const next = () => { const r = round + 1; if (r >= ROUNDS) { ctx.finish(stats.c, Math.max(1, stats.a), { title: '🧭 Monkey Directions: ' + score + ' points' }); return; } setRound(r); newRound(mode); };
  const switchMode = (m: any) => { if (busy) return; setMode(m); setRound(0); setCombo(0); newRound(m); };

  /* 👂 listen: tap the place */
  const pickPlace = async (s: any) => {
    if (mode !== 'listen' || busy || !target || answered) return; setBusy(true); setAnswered(true); const ok = s.w === target.w;
    ctx.record(target.w, ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 }));
    if (ok) { const cb = combo + 1; setCombo(cb); reward(100 + (cb > 1 ? 20 * (cb - 1) : 0), target.node[0], target.node[1]); setMsg('✅ Yes! The ' + target.w + '. Watch the monkey…'); } else { setCombo(0); sfx.bad(); setMsg('❌ Not the ' + s.w + '. It was the ' + target.w + '. Watch…'); }
    await walk(cmds); if (!alive.current) return;
    if (ok) await celebrate(target); else setParty(spotKey(target)); await sayDone('It’s the ' + target.w + '. You can see it on your ' + side + '.'); await wait(500); if (alive.current) next();
  };
  /* 🗣️ tell / 📦 deliver: build the plan */
  const addPlan = (c: string) => { if (busy) return; sfx.tick(); say(c.startsWith('Go') ? 'Go straight.' : sayCmd(c)); setPlan(pl => { const base = pl.filter(x => !x.startsWith('see')); if (c.startsWith('see')) return [...base, c]; const last = base[base.length - 1]; if (c === 'Go straight 1' && last && last.startsWith('Go straight')) return [...base.slice(0, -1), 'Go straight ' + Math.min(N - 1, +last.split(' ')[2] + 1)]; return [...base, c]; }); };
  const runPlan = async () => {
    if (busy || !plan.some(x => !x.startsWith('see')) || !target) return; setBusy(true); const left = clock;
    const { m, bump } = await walk(plan, true); if (!alive.current) return;
    const ok = !bump && m.x === target.node[0] && m.y === target.node[1]; ctx.record('directions', ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 })); setAnswered(true);
    const said = plan.find(x => x.startsWith('see')); const realSide = ok ? sideOf(target, m.f) : side;
    if (ok) { const cb = combo + 1; setCombo(cb); const sideOk = said === 'see ' + realSide; const moves = plan.filter(x => !x.startsWith('see')).length;
      const pts = Math.max(50, 150 - Math.max(0, moves - cmds.length) * 20) + (sideOk ? 50 : 0) + (mode === 'deliver' ? left * 5 : 0); reward(pts, m.x, m.y); await celebrate(target);
      setMsg((mode === 'deliver' ? `🎉 Delivered! +${pts}` : '🎉 You told the way! +' + pts) + (sideOk ? ' (👌 +50: you said the right side!)' : ` · Tip: end with “You can see it on your ${realSide}.”`));
      await sayDone('Stop. You can see it on your ' + realSide + '.'); }
    else { setCombo(0); sfx.bad(); setParty(spotKey(target)); setMsg((bump ? '💥 Bonk! That is the edge of the town.' : '🤔 Not at the ' + target.w + '.') + ' One good way: ' + [...cmds, 'see ' + side].map(sayCmd).join(' ')); await sayDone('Oops! Not here.'); await wait(2800); }
    if (alive.current) next();
  };
  /* 🧭 guide: one card = one move, the jeep chases */
  const doCmd = async (c: string) => {
    if (mode !== 'guide' || busy) return; setLog(l => [...l, c === 'Go straight' ? 'Go straight 1' : c]); say(c + '.');
    let m = { ...mon };
    if (c === 'Turn right') m.f = turnR(m.f); else if (c === 'Turn left') m.f = turnL(m.f);
    else { const nx = m.x + FV[m.f][0], ny = m.y + FV[m.f][1];
      if (!inside(nx, ny)) { setBonk(true); sfx.boing ? sfx.boing() : sfx.bad(); setTimeout(() => alive.current && setBonk(false), 800); setMsg('💥 Bonk! That is the edge of the town. Turn left or right.'); ctx.record('Go straight', false); setStats(st => ({ ...st, a: st.a + 1 })); }
      else { m.x = nx; m.y = ny; setWalking(true); setTimeout(() => alive.current && setWalking(false), 520); setTrail(t => [...t, [nx, ny]]); sfx.tick(); } }
    setMon(m);
    if (m.x === map.gate[0] && m.y === map.gate[1]) { setBusy(true); const pts = Math.max(30, 200 - log.length * 10); setCombo(cb => cb + 1); reward(pts, m.x, m.y); ctx.record('Go straight', true); setStats(st => ({ c: st.c + 1, a: st.a + 1 })); await celebrate({ x: m.x, y: m.y }); setMsg('🌴 Escaped! +' + pts + ' (' + (log.length + 1) + ' moves)'); await sayDone('Stop! You escaped!'); await wait(400); if (alive.current) next(); return; }
    setKeeper(k => {
      if (!k) return k; if (k.wait > 0) return { ...k, wait: k.wait - 1 };
      const pth = bfs([k.x, k.y], [m.x, m.y]); const nk = pth && pth.length > 1 ? { x: pth[1][0], y: pth[1][1], wait: 1 } : k;
      if (nk.x === m.x && nk.y === m.y) { setBusy(true); setCombo(0); sfx.bad(); setMsg('🚙 Caught by the zookeeper! Try a shorter way.'); setStats(st => ({ ...st, a: st.a + 1 })); setTimeout(() => alive.current && next(), 2000); }
      return nk;
    });
  };

  if (!map) return <p className="u-msg">Could not make a map. Try again.</p>;
  const at = (x: number, y: number) => ({ left: POS(x) + '%', top: POS(y) + '%' });
  const strip = mode === 'listen' ? cmds : mode === 'guide' ? log : plan;
  const showStrip = mode === 'listen' ? showText || answered : true;
  const blockW = POS(1) - POS(0) - SW;
  return (
    <div className="md-wrap">
      <div className="md-hud">
        <span className="md-chip">Round {round + 1}/{ROUNDS}</span>
        <span className="md-chip md-score">🪙 {score}</span>
        {combo > 1 && <span className="md-chip md-combo" key={combo}>🔥 ×{combo}</span>}
        {mode === 'deliver' && clock > 0 && <span className={'md-chip md-clock' + (clock <= 10 ? ' hurry' : '')}>⏱️ {clock}</span>}
        {parcel && <span className="md-chip">{parcel.e} → {target?.w}</span>}
      </div>
      <div className="md-modes">
        {[['listen', '👂 Listen & find'], ['guide', '🧭 Guide'], ['tell', '🗣️ Tell the way'], ['deliver', '📦 Delivery']].map(([m, l]) => <button key={m} className={'md-mode' + (mode === m ? ' on' : '')} disabled={busy} onClick={() => switchMode(m)}>{l}</button>)}
      </div>
      <div className="md-world">
        <div className="md-ringroad top" aria-hidden="true"><span className="md-car c1">🚗</span><span className="md-car c2">🚌</span><span className="md-car c3">🚲</span></div>
        <div className="md-board" style={zoom ? { transform: 'scale(1.12)', transformOrigin: `${POS(zoom.x)}% ${POS(zoom.y)}%` } : undefined}>
          {/* 🛣️ streets between the crossings, with lane lines and zebra crossings */}
          <svg className="md-roads" viewBox="0 0 100 100" aria-hidden="true">
            <g className="md-curbs">{Array.from({ length: N }, (_, i) => <g key={i}><line x1={POS(0)} y1={POS(i)} x2={POS(N - 1)} y2={POS(i)} /><line x1={POS(i)} y1={POS(0)} x2={POS(i)} y2={POS(N - 1)} /></g>)}</g>
            <g className="md-asph">{Array.from({ length: N }, (_, i) => <g key={i}><line x1={POS(0)} y1={POS(i)} x2={POS(N - 1)} y2={POS(i)} /><line x1={POS(i)} y1={POS(0)} x2={POS(i)} y2={POS(N - 1)} /></g>)}</g>
            <g className="md-lane">{Array.from({ length: N }, (_, i) => Array.from({ length: N - 1 }, (_, j) => <g key={i + '-' + j}><line x1={POS(j) + SW / 2 + 1} y1={POS(i)} x2={POS(j + 1) - SW / 2 - 1} y2={POS(i)} /><line x1={POS(i)} y1={POS(j) + SW / 2 + 1} x2={POS(i)} y2={POS(j + 1) - SW / 2 - 1} /></g>))}</g>
          </svg>
          {/* 🏘️ city blocks: houses and places sit inside, at the corners */}
          <div key={build}>
            {Array.from({ length: (N - 1) * (N - 1) }, (_, i) => { const bx = i % (N - 1), by = Math.floor(i / (N - 1));
              return (
                <div key={i} className="md-block" style={{ left: POS(bx) + SW / 2 + '%', top: POS(by) + SW / 2 + '%', width: blockW + '%', height: blockW + '%', animationDelay: (bx + by) * 70 + 'ms' }}>
                  {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy]) => { const sp = map.spots.find((s: any) => s.bx === bx && s.by === by && s.cx === cx && s.cy === cy); const k = bx + ',' + by + ',' + cx + ',' + cy;
                    const isTarget = sp && target && sp.w === target.w && (answered || mode === 'tell' || mode === 'deliver');
                    const cls = 'md-slot c' + cx + cy + (sp ? ' place' : '') + (isTarget ? ' target' : '') + (party === k ? ' party' : '');
                    return sp ? <button key={k} className={cls} disabled={mode !== 'listen' || busy || !target || answered} onClick={() => pickPlace(sp)} aria-label={sp.w}><Pic p={sp.p} w={sp.w} /><small className="md-sign">{sp.w}</small></button>
                      : <span key={k} className={cls + (map.deco[k] === '🌳' || map.deco[k] === '🌲' ? ' sway' : '')} aria-hidden="true">{map.deco[k] ? <Pic p={map.deco[k]} w="" /> : null}</span>; })}
                </div>
              ); })}
          </div>
          {mode === 'guide' && <div className="md-gate" style={{ left: POS(map.gate[0]) + '%' }} aria-label="jungle gate"><span className="sway">🌴</span>⛩️<span className="sway d2">🌴</span></div>}
          <svg className="md-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={trail.map(([x, y]) => `${POS(x)},${POS(y)}`).join(' ')} />
          </svg>
          <div className="md-clouds" aria-hidden="true"><i /><i /></div>
          {keeper && <div className="md-actor md-jeep" style={at(keeper.x, keeper.y)} aria-label="zookeeper"><span>🚙</span><i className="md-siren" /></div>}
          <div className="md-actor" style={at(mon.x, mon.y)}><MonkeySprite f={mon.f} walking={walking} bonk={bonk} happy={happy} /></div>
          {pops.map(p => <div key={p.id} className="md-pop" style={at(p.x, p.y)}>{p.text}</div>)}
        </div>
        <div className="md-ringroad bottom" aria-hidden="true"><span className="md-car c4">🚕</span><span className="md-car c5">🛵</span></div>
      </div>
      <p className="md-msg" aria-live="polite">{msg}</p>
      {showStrip && strip.length > 0 && <div className="md-strip">{strip.map((c, i) => <span key={i + c} className={'md-card' + (playing === i ? ' now' : '')}><b>{cmdIcon(c)}</b>{sayCmd(c)}</span>)}
        {mode === 'listen' && <span className={'md-card stop' + (playing === strip.length ? ' now' : '')}><b>🛑</b>Stop. You can see it on your {side}.</span>}</div>}
      {mode === 'listen' && <div className="md-row">
        <button className="md-btn" disabled={busy} onClick={() => speakAll(cmds)}>🔊 Hear again</button>
        <button className="md-btn" onClick={() => setShowText(t => !t)}>{showText ? '🙈 Hide words' : '👀 Show words'}</button>
      </div>}
      {(mode === 'tell' || mode === 'deliver' || mode === 'guide') && <div className="md-deck">
        <button className="md-dcard" disabled={busy} onClick={() => (mode === 'guide' ? doCmd('Turn left') : addPlan('Turn left'))}><b>⬅️</b>Turn left</button>
        <button className="md-dcard main" disabled={busy} onClick={() => (mode === 'guide' ? doCmd('Go straight') : addPlan('Go straight 1'))}><b>⬆️</b>Go straight{mode !== 'guide' && <small>tap again: +1 block</small>}</button>
        <button className="md-dcard" disabled={busy} onClick={() => (mode === 'guide' ? doCmd('Turn right') : addPlan('Turn right'))}><b>➡️</b>Turn right</button>
      </div>}
      {(mode === 'tell' || mode === 'deliver') && <div className="md-deck small">
        <button className="md-dcard" disabled={busy} onClick={() => addPlan('see left')}><b>👈</b>You can see it on your left.</button>
        <button className="md-dcard" disabled={busy} onClick={() => addPlan('see right')}><b>👉</b>You can see it on your right.</button>
      </div>}
      {(mode === 'tell' || mode === 'deliver') && <div className="md-row">
        <button className="md-btn" disabled={busy || !plan.length} onClick={() => setPlan(p => p.slice(0, -1))}>↩️ Undo</button>
        <button className="md-btn" disabled={busy || !plan.length} onClick={() => setPlan([])}>🗑️ Clear</button>
        <button className="md-btn go" disabled={busy || !plan.some(x => !x.startsWith('see'))} onClick={runPlan}>▶ Go!</button>
      </div>}
      <p className="md-help">{mode === 'listen' ? 'The monkey walks on the streets. One block = from one crossing to the next. It starts at the bottom, facing up (look at the arrow). Listen, then tap the place.' : mode === 'guide' ? 'One card = one move. “Go straight” walks one block, to the next crossing. “Turn” only changes where the monkey faces. Say each card out loud!' : 'Build the directions with the cards (say each one!), finish with “You can see it on your left / right”, then press ▶ Go. Tap ⬆️ again for more blocks.'} <span lang="ja">{mode === 'listen' ? 'サルは道を歩くよ。1ブロック＝次の交差点まで。下から上向きでスタート。聞いて場所をタップ！' : mode === 'guide' ? 'カード1枚で1歩（1ブロック）。声に出して言おう！' : 'カードで道案内を作って、最後に「左／右に見えます」。▶ Go！'}</span></p>
    </div>
  );
}
