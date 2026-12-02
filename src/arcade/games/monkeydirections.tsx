// @ts-nocheck -- checked by monkeydirections.test.tsx; skip strict type rules like the other game files
/* 🧭 Monkey Directions — video-game makeover (Dec 2026). Same lesson, same 4 words (Go straight / Turn left /
   Turn right / Stop), now in a living little town:
   - the town builds itself (buildings drop in), trees sway, clouds drift, cars drive on the ring road
   - the monkey walks block by block (step bounce), a direction ring on the ground turns with it, it bonks walls
     (spinning stars), and the place it reaches celebrates; the camera zooms in a little on arrival
   - the route draws itself as a glowing dotted line; the direction being said lights up in the card strip
   - coins, "+100" pops and a 🔥 combo for answers in a row
   Modes: 👂 Listen & find · 🧭 Guide (zookeeper jeep chases) · 🗣️ Tell the way · 📦 Delivery (beat the clock, earn tips)
   No new libraries: CSS + SVG + the app's own confetti and sounds. Every spoken line finishes before the next step. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pic, confetti } from '../components/ui';
import { say, speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './monkeydirections.css';

export const MN = 5;
const FACE = ['u', 'r', 'd', 'l'];
const FV = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] };
const ANG = { u: 0, r: 90, d: 180, l: 270 };
const DEF_PLACES = [{ w: 'post office', p: '🏤' }, { w: 'bank', p: '🏦' }, { w: 'park', p: '🌳' }, { w: 'station', p: '🚉' }, { w: 'bakery', p: '🥖' }, { w: 'school', p: '🏫' }, { w: 'hospital', p: '🏥' }, { w: 'shrine', p: '⛩️' }, { w: 'library', p: '📚' }, { w: 'supermarket', p: '🛒' }];
const PLACE_RE = /^(park|station|post office|supermarket|convenience store|bank|gym|pool|swimming pool|shrine|temple|flower shop|bakery|restaurant|fire station|police box|police station|hospital|school|library|museum|zoo|aquarium|castle|hotel|department store|bookstore|book store|stadium|amusement park|city hall|bus stop|hamburger shop|cafe|café|fish shop|shoe shop|toy shop|clothes shop|drugstore|playground|garden|river|bridge|beach|mountain|farm|gas station|theater|movie theater|tower)$/i;
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five'];
const HOUSES = ['🏠', '🏡', '🏢', '🏘️', '🌳', '🏬'];
const PARCELS = [{ e: '🍞', w: 'some bread' }, { e: '💐', w: 'some flowers' }, { e: '📦', w: 'a box' }, { e: '✉️', w: 'a letter' }, { e: '🍙', w: 'a rice ball' }, { e: '🎁', w: 'a present' }];
const ROUNDS = 5;

const rnd = (n: number) => Math.floor(Math.random() * n);
function shuffle<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const key = (x: number, y: number) => x + ',' + y;
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
/** speak a line and resolve when it has finished (or after a safety timeout) */
export const sayDone = (t: string, max = 5000) => new Promise<void>(res => { let d = false; const f = () => { if (!d) { d = true; res(); } }; try { speakLine(t, undefined, { onEnd: f }); } catch { f(); } setTimeout(f, max); });
export function bfs(walls: Set<string>, from: number[], to: number[]) {
  const q = [from]; const prev = new Map<string, any>([[key(from[0], from[1]), null]]);
  while (q.length) { const [x, y] = q.shift()!; if (x === to[0] && y === to[1]) break;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const nx = x + dx, ny = y + dy, k = key(nx, ny); if (nx < 0 || ny < 0 || nx >= MN || ny >= MN || walls.has(k) || prev.has(k)) continue; prev.set(k, [x, y]); q.push([nx, ny]); } }
  if (!prev.has(key(to[0], to[1]))) return null; const path: number[][] = []; let c: any = to; while (c) { path.unshift(c); c = prev.get(key(c[0], c[1])); } return path;
}
export function makeMap(places: any[]) {
  for (let tries = 0; tries < 300; tries++) {
    const start = [2, 4]; const gate = [rnd(MN), 0];
    const walls = new Set<string>(); const nW = 5 + rnd(3);
    while (walls.size < nW) { const x = rnd(MN), y = rnd(MN); if ((x === start[0] && y === start[1]) || (x === gate[0] && y === gate[1])) continue; walls.add(key(x, y)); }
    if (!bfs(walls, start, gate)) continue;
    const free: number[][] = []; for (let y = 0; y < MN; y++) for (let x = 0; x < MN; x++) { const k = key(x, y); if (!walls.has(k) && !(x === start[0] && y === start[1]) && !(x === gate[0] && y === gate[1]) && bfs(walls, start, [x, y])) free.push([x, y]); }
    if (free.length < 4) continue;
    const spots = shuffle(free).slice(0, Math.min(4, places.length)).map((c, i) => ({ x: c[0], y: c[1], ...places[i] }));
    const deco: Record<string, string> = {}; walls.forEach(k => { deco[k] = HOUSES[rnd(HOUSES.length)]; });
    return { start, gate, walls, spots, deco };
  }
  return null;
}
/** path → commands, starting facing up */
export function toCommands(path: number[][]) {
  let f = 'u'; const cmds: string[] = [];
  for (let i = 1; i < path.length; i++) {
    const dx = path[i][0] - path[i - 1][0], dy = path[i][1] - path[i - 1][1];
    const nd = Object.keys(FV).find(k => FV[k][0] === dx && FV[k][1] === dy)!;
    const turn = (FACE.indexOf(nd) - FACE.indexOf(f) + 4) % 4;
    if (turn === 1) cmds.push('Turn right'); else if (turn === 3) cmds.push('Turn left'); else if (turn === 2) cmds.push('Turn right', 'Turn right');
    f = nd; const last = cmds[cmds.length - 1];
    if (last && last.startsWith('Go straight')) cmds[cmds.length - 1] = 'Go straight ' + (+last.split(' ')[2] + 1); else cmds.push('Go straight 1');
  }
  return cmds;
}
export const sayCmd = (c: string) => (c.startsWith('Go straight') ? 'Go straight for ' + NUMW[+c.split(' ')[2]] + (c.endsWith(' 1') ? ' block.' : ' blocks.') : c + '.');
const cmdIcon = (c: string) => (c.startsWith('Go') ? '⬆️' : c === 'Turn left' ? '⬅️' : c === 'Turn right' ? '➡️' : '🛑');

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
  const [mon, setMon] = useState({ x: 2, y: 4, f: 'u' }); const [walking, setWalking] = useState(false); const [bonk, setBonk] = useState(false); const [happy, setHappy] = useState(false);
  const [trail, setTrail] = useState<number[][]>([]); const [keeper, setKeeper] = useState<any>(null);
  const [cmds, setCmds] = useState<string[]>([]); const [target, setTarget] = useState<any>(null); const [plan, setPlan] = useState<string[]>([]); const [log, setLog] = useState<string[]>([]);
  const [playing, setPlaying] = useState(-1); const [busy, setBusy] = useState(false); const [answered, setAnswered] = useState(false); const [showText, setShowText] = useState(false);
  const [msg, setMsg] = useState(''); const [pops, setPops] = useState<any[]>([]); const [party, setParty] = useState(''); const [zoom, setZoom] = useState<any>(null);
  const [parcel, setParcel] = useState<any>(null); const [clock, setClock] = useState(0);
  const alive = useRef(true); useEffect(() => () => { alive.current = false; }, []);

  const pop = (text: string, x: number, y: number, cls = '') => { const id = Math.random(); setPops(p => [...p, { id, text, x, y, cls }]); setTimeout(() => alive.current && setPops(p => p.filter(q => q.id !== id)), 1300); };
  const reward = (pts: number, x: number, y: number) => { setScore(s => s + pts); pop('+' + pts, x, y); sfx.coin(); };

  const newRound = (m = mode) => {
    const mp = makeMap(places); setMap(mp); setBuild(b => b + 1); setMon({ x: mp.start[0], y: mp.start[1], f: 'u' }); setTrail([[mp.start[0], mp.start[1]]]);
    setLog([]); setPlan([]); setBusy(true); setShowText(false); setAnswered(false); setPlaying(-1); setParty(''); setZoom(null); setHappy(false); setKeeper(null); setParcel(null); setClock(0);
    sfx.whoosh ? sfx.whoosh() : null;
    const t = mp.spots[rnd(mp.spots.length)];
    const go = async () => {
      await wait(900); if (!alive.current) return; // the town builds itself first
      if (m === 'listen') {
        const c = toCommands(bfs(mp.walls, mp.start, [t.x, t.y])); setTarget(t); setCmds(c);
        setMsg('👂 Listen to the directions. Where does the monkey go?'); await speakAll(c);
      } else if (m === 'tell' || m === 'deliver') {
        setTarget(t); setCmds(toCommands(bfs(mp.walls, mp.start, [t.x, t.y])));
        if (m === 'deliver') { const pc = PARCELS[rnd(PARCELS.length)]; setParcel(pc); setClock(45); setMsg(`📦 Delivery! Take ${pc.e} ${pc.w} to the ${t.w}. Give the directions before the clock runs out!`); await sayDone(`Please take ${pc.w} to the ${t.w}.`); }
        else { setMsg('🗣️ Tell the monkey the way to the ' + t.w + '! Say each card out loud, then ▶ Go.'); await sayDone('Tell me the way to the ' + t.w + '.'); }
        setBusy(false);
      } else {
        setTarget(null); setCmds([]);
        const c = [[0, MN - 1], [MN - 1, MN - 1], [0, MN - 2], [MN - 1, MN - 2]].find(([x, y]) => !mp.walls.has(key(x, y)) && bfs(mp.walls, [x, y], mp.start)) || [0, MN - 1];
        setKeeper({ x: c[0], y: c[1], wait: 3 }); setMsg('🧭 Lead the monkey to the 🌴 jungle gate! The zookeeper jeep starts after 3 moves.'); setBusy(false);
      }
    };
    void go();
  };
  useEffect(() => { newRound('listen'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* ⏱️ delivery clock */
  useEffect(() => { if (mode !== 'deliver' || !clock || busy) return undefined; const t = setTimeout(() => { if (!alive.current) return; if (clock <= 1) { setClock(0); sfx.bad(); setMsg('⏰ Time is up! One good way: ' + cmds.map(sayCmd).join(' ')); setCombo(0); setStats(s => ({ ...s, a: s.a + 1 })); setBusy(true); setTimeout(() => alive.current && next(), 3200); } else { if (clock <= 6) sfx.tick(); setClock(clock - 1); } }, 1000); return () => clearTimeout(t); }, [clock, busy, mode]); // eslint-disable-line

  const speakAll = async (c: string[]) => {
    setBusy(true);
    for (let i = 0; i < c.length; i++) { if (!alive.current) return; setPlaying(i); await sayDone(sayCmd(c[i])); await wait(350); }
    if (!alive.current) return; setPlaying(c.length); await sayDone('Stop. Where are you?'); if (alive.current) { setPlaying(-1); setBusy(false); }
  };
  /** walk the commands; returns where it stopped and whether it bumped */
  const walk = async (c: string[], showSay = false) => {
    let m = { x: map.start[0], y: map.start[1], f: 'u' }; const tr = [[m.x, m.y]]; setMon(m); setTrail(tr.slice()); let bump = false;
    for (let i = 0; i < c.length; i++) { const x = c[i]; if (!alive.current) return { m, bump };
      setPlaying(i); if (showSay) await sayDone(sayCmd(x)); else await wait(250);
      if (x === 'Turn right') { m = { ...m, f: FACE[(FACE.indexOf(m.f) + 1) % 4] }; sfx.tick(); }
      else if (x === 'Turn left') { m = { ...m, f: FACE[(FACE.indexOf(m.f) + 3) % 4] }; sfx.tick(); }
      else { const n = +x.split(' ')[2]; setWalking(true);
        for (let s = 0; s < n; s++) { const nx = m.x + FV[m.f][0], ny = m.y + FV[m.f][1];
          if (nx < 0 || ny < 0 || nx >= MN || ny >= MN || map.walls.has(key(nx, ny))) { bump = true; break; }
          m = { ...m, x: nx, y: ny }; tr.push([nx, ny]); setMon(m); setTrail(tr.slice()); await wait(380); }
        setWalking(false); }
      setMon(m);
      if (bump) { setBonk(true); sfx.boing ? sfx.boing() : sfx.bad(); await wait(900); setBonk(false); break; }
      await wait(200);
    }
    setPlaying(-1); return { m, bump };
  };
  const celebrate = async (spot: any) => { setParty(key(spot.x, spot.y)); setHappy(true); setZoom({ x: spot.x, y: spot.y }); confetti(70); sfx.win(); await wait(1200); setZoom(null); };
  const next = () => { const r = round + 1; if (r >= ROUNDS) { ctx.finish(stats.c, Math.max(1, stats.a), { title: '🧭 Monkey Directions: ' + score + ' points' }); return; } setRound(r); newRound(mode); };
  const switchMode = (m: any) => { if (busy) return; setMode(m); setRound(0); setCombo(0); newRound(m); };

  /* 👂 listen: tap the place */
  const pickPlace = async (s: any) => {
    if (mode !== 'listen' || busy || !target || answered) return; setBusy(true); setAnswered(true); const ok = s.w === target.w;
    ctx.record(target.w, ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 }));
    if (ok) { const cb = combo + 1; setCombo(cb); reward(100 + (cb > 1 ? 20 * (cb - 1) : 0), s.x, s.y); setMsg('✅ Yes! The ' + target.w + '. Watch the monkey…'); } else { setCombo(0); sfx.bad(); setMsg('❌ Not the ' + s.w + '. It was the ' + target.w + '. Watch…'); }
    await walk(cmds); if (!alive.current) return;
    if (ok) await celebrate(target); await sayDone('It’s the ' + target.w + '.'); await wait(500); if (alive.current) next();
  };
  /* 🗣️ tell / 📦 deliver: build the plan */
  const addPlan = (c: string) => { if (busy) return; sfx.tick(); say(c.startsWith('Go') ? 'Go straight.' : c + '.'); setPlan(pl => { const last = pl[pl.length - 1]; if (c === 'Go straight 1' && last && last.startsWith('Go straight')) return [...pl.slice(0, -1), 'Go straight ' + Math.min(4, +last.split(' ')[2] + 1)]; return [...pl, c]; }); };
  const runPlan = async () => {
    if (busy || !plan.length || !target) return; setBusy(true); const left = clock;
    const { m, bump } = await walk(plan, true); if (!alive.current) return;
    const ok = !bump && m.x === target.x && m.y === target.y; ctx.record('directions', ok); setStats(st => ({ c: st.c + (ok ? 1 : 0), a: st.a + 1 })); setAnswered(true);
    if (ok) { const cb = combo + 1; setCombo(cb); const pts = Math.max(50, 150 - Math.max(0, plan.length - cmds.length) * 20) + (mode === 'deliver' ? left * 5 : 0); reward(pts, target.x, target.y); await celebrate(target);
      setMsg(mode === 'deliver' ? `🎉 Delivered! +${pts} (tip: ${left * 5})` : '🎉 You told the way! +' + pts); await sayDone(mode === 'deliver' ? 'Here you are. Thank you!' : 'Stop. Here is the ' + target.w + '. Thank you!'); }
    else { setCombo(0); sfx.bad(); setMsg((bump ? '💥 Bonk! A building was in the way.' : '🤔 Not the ' + target.w + '.') + ' One good way: ' + cmds.map(sayCmd).join(' ')); await sayDone('Oops! Not here.'); await wait(2600); }
    if (alive.current) next();
  };
  /* 🧭 guide: one card = one move, the jeep chases */
  const doCmd = async (c: string) => {
    if (mode !== 'guide' || busy) return; setLog(l => [...l, c === 'Go straight' ? 'Go straight 1' : c]); say(c + '.');
    let m = { ...mon };
    if (c === 'Turn right') m.f = FACE[(FACE.indexOf(m.f) + 1) % 4]; else if (c === 'Turn left') m.f = FACE[(FACE.indexOf(m.f) + 3) % 4];
    else { const nx = m.x + FV[m.f][0], ny = m.y + FV[m.f][1];
      if (nx < 0 || ny < 0 || nx >= MN || ny >= MN || map.walls.has(key(nx, ny))) { setBonk(true); sfx.boing ? sfx.boing() : sfx.bad(); setTimeout(() => alive.current && setBonk(false), 800); setMsg('💥 Bonk! You can’t go straight here. Turn left or right.'); ctx.record('Go straight', false); setStats(st => ({ ...st, a: st.a + 1 })); }
      else { m.x = nx; m.y = ny; setWalking(true); setTimeout(() => alive.current && setWalking(false), 380); setTrail(t => [...t, [nx, ny]]); sfx.tick(); } }
    setMon(m);
    if (m.x === map.gate[0] && m.y === map.gate[1]) { setBusy(true); const pts = Math.max(30, 200 - log.length * 10); setCombo(cb => cb + 1); reward(pts, m.x, m.y); ctx.record('Go straight', true); setStats(st => ({ c: st.c + 1, a: st.a + 1 })); await celebrate({ x: m.x, y: m.y }); setMsg('🌴 Escaped! +' + pts + ' (' + (log.length + 1) + ' moves)'); await sayDone('Stop! You escaped!'); await wait(400); if (alive.current) next(); return; }
    setKeeper(k => {
      if (!k) return k; if (k.wait > 0) return { ...k, wait: k.wait - 1 };
      const pth = bfs(map.walls, [k.x, k.y], [m.x, m.y]); const nk = pth && pth.length > 1 ? { x: pth[1][0], y: pth[1][1], wait: 1 } : k;
      if (nk.x === m.x && nk.y === m.y) { setBusy(true); setCombo(0); sfx.bad(); setMsg('🚙 Caught by the zookeeper! Try a shorter way.'); setStats(st => ({ ...st, a: st.a + 1 })); setTimeout(() => alive.current && next(), 2000); }
      return nk;
    });
  };

  if (!map) return <p className="u-msg">Could not make a map. Try again.</p>;
  const spotAt = (x: number, y: number) => map.spots.find((s: any) => s.x === x && s.y === y);
  const pct = (v: number) => (v * 100) / MN + '%';
  const strip = mode === 'listen' ? cmds : mode === 'guide' ? log : plan;
  const showStrip = mode === 'listen' ? showText || answered : true;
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
        <div className="md-board" style={zoom ? { transform: 'scale(1.12)', transformOrigin: `${(zoom.x + .5) * 20}% ${(zoom.y + .5) * 20}%` } : undefined}>
          {/* 🛣️ the street network: every open square joins its open neighbours with real road and lane lines */}
          <svg className="md-roads" viewBox="0 0 100 100" aria-hidden="true" key={'r' + build}>
            {(() => { const segs: any[] = []; for (let y = 0; y < MN; y++) for (let x = 0; x < MN; x++) { if (map.walls.has(key(x, y))) continue; const cx = (x + .5) * 20, cy = (y + .5) * 20;
              segs.push(<circle key={'c' + x + y} cx={cx} cy={cy} r="5.75" className="md-asph" />);
              if (x + 1 < MN && !map.walls.has(key(x + 1, y))) segs.push(<line key={'h' + x + y} x1={cx} y1={cy} x2={cx + 20} y2={cy} className="md-asph" />);
              if (y + 1 < MN && !map.walls.has(key(x, y + 1))) segs.push(<line key={'v' + x + y} x1={cx} y1={cy} x2={cx} y2={cy + 20} className="md-asph" />); }
              const lanes: any[] = []; for (let y = 0; y < MN; y++) for (let x = 0; x < MN; x++) { if (map.walls.has(key(x, y))) continue; const cx = (x + .5) * 20, cy = (y + .5) * 20;
              if (x + 1 < MN && !map.walls.has(key(x + 1, y))) lanes.push(<line key={'lh' + x + y} x1={cx + 3} y1={cy} x2={cx + 17} y2={cy} className="md-lane" />);
              if (y + 1 < MN && !map.walls.has(key(x, y + 1))) lanes.push(<line key={'lv' + x + y} x1={cx} y1={cy + 3} x2={cx} y2={cy + 17} className="md-lane" />); }
              return <><g className="md-curb">{segs.map(e => ({ ...e, key: 'k' + e.key }))}</g><g>{segs}</g><g>{lanes}</g></>; })()}
          </svg>
          <div className="md-grid" key={build}>
            {Array.from({ length: MN * MN }, (_, i) => { const x = i % MN, y = Math.floor(i / MN); const k = key(x, y); const s = spotAt(x, y); const wall = map.walls.has(k); const gate = mode === 'guide' && map.gate[0] === x && map.gate[1] === y;
              const isTarget = target && s && s.w === target.w && (answered || mode === 'tell' || mode === 'deliver');
              return (
                <button key={k} className={'md-tile' + (wall ? ' bld' : s ? ' place' : gate ? ' gate' : ' road') + (isTarget ? ' target' : '') + (party === k ? ' party' : '')}
                  style={{ animationDelay: (x + y) * 45 + 'ms' }} disabled={!s || mode !== 'listen' || busy || !target || answered} onClick={() => s && pickPlace(s)} aria-label={s ? s.w : wall ? 'building' : gate ? 'jungle gate' : 'road'}>
                  {wall ? <span className={'md-house' + (map.deco[k] === '🌳' ? ' sway' : '')}><Pic p={map.deco[k]} w="" /></span>
                    : gate ? <span className="md-gate"><span className="sway">🌴</span><span className="sway d2">🌴</span></span>
                    : s ? <span className="md-shop"><Pic p={s.p} w={s.w} /><small className="md-sign">{s.w}</small></span> : null}
                </button>
              ); })}
          </div>
          <svg className="md-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={trail.map(([x, y]) => `${(x + .5) * 20},${(y + .5) * 20}`).join(' ')} />
          </svg>
          <div className="md-clouds" aria-hidden="true"><i /><i /></div>
          {keeper && <div className="md-actor md-jeep" style={{ left: pct(keeper.x), top: pct(keeper.y) }} aria-label="zookeeper"><span>🚙</span><i className="md-siren" /></div>}
          <div className="md-actor" style={{ left: pct(mon.x), top: pct(mon.y) }}><MonkeySprite f={mon.f} walking={walking} bonk={bonk} happy={happy} /></div>
          {pops.map(p => <div key={p.id} className={'md-pop ' + p.cls} style={{ left: pct(p.x), top: pct(p.y) }}>{p.text}</div>)}
        </div>
        <div className="md-ringroad bottom" aria-hidden="true"><span className="md-car c4">🚕</span><span className="md-car c5">🛵</span></div>
      </div>
      <p className="md-msg" aria-live="polite">{msg}</p>
      {showStrip && strip.length > 0 && <div className="md-strip">{strip.map((c, i) => <span key={i + c} className={'md-card' + (playing === i ? ' now' : '')}><b>{cmdIcon(c)}</b>{sayCmd(c)}</span>)}{(mode === 'listen' || plan.length > 0) && <span className={'md-card stop' + (playing === strip.length ? ' now' : '')}><b>🛑</b>Stop.</span>}</div>}
      {mode === 'listen' && <div className="md-row">
        <button className="md-btn" disabled={busy} onClick={() => speakAll(cmds)}>🔊 Hear again</button>
        <button className="md-btn" onClick={() => setShowText(t => !t)}>{showText ? '🙈 Hide words' : '👀 Show words'}</button>
      </div>}
      {(mode === 'tell' || mode === 'deliver' || mode === 'guide') && <div className="md-deck">
        <button className="md-dcard" disabled={busy} onClick={() => (mode === 'guide' ? doCmd('Turn left') : addPlan('Turn left'))}><b>⬅️</b>Turn left</button>
        <button className="md-dcard main" disabled={busy} onClick={() => (mode === 'guide' ? doCmd('Go straight') : addPlan('Go straight 1'))}><b>⬆️</b>Go straight{mode !== 'guide' && <small>tap again: +1 block</small>}</button>
        <button className="md-dcard" disabled={busy} onClick={() => (mode === 'guide' ? doCmd('Turn right') : addPlan('Turn right'))}><b>➡️</b>Turn right</button>
      </div>}
      {(mode === 'tell' || mode === 'deliver') && <div className="md-row">
        <button className="md-btn" disabled={busy || !plan.length} onClick={() => setPlan(p => p.slice(0, -1))}>↩️ Undo</button>
        <button className="md-btn" disabled={busy || !plan.length} onClick={() => setPlan([])}>🗑️ Clear</button>
        <button className="md-btn go" disabled={busy || !plan.length} onClick={runPlan}>▶ Go!</button>
      </div>}
      <p className="md-help">{mode === 'listen' ? 'The monkey starts at the bottom, facing up (look at the arrow ring). Listen, follow the way in your head, then tap the place.' : mode === 'guide' ? 'One card = one move. “Turn” only changes where the monkey faces. Say each card out loud!' : 'Build the directions with the cards (say each one!), then press ▶ Go. Tap ⬆️ again for more blocks.'} <span lang="ja">{mode === 'listen' ? 'サルは下から上向き（矢印の輪）でスタート。道案内を聞いて場所をタップ！' : mode === 'guide' ? 'カード1枚で1歩。声に出して言おう！' : 'カードで道案内を作って ▶ Go！ 声に出してね。'}</span></p>
    </div>
  );
}
