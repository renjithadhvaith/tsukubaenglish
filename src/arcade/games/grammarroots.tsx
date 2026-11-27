// @ts-nocheck -- checked by grammarroots.test.tsx; skip strict type rules like the other game files
/* 🌳 Grammar Roots (26 Nov 2026), from the GRAMMAR WEB of Renjith's resources sheet.
   Every pattern from Grade 3 to JHS 3 is a leaf on one tree. Its branches are the 59 "breaks down to" links, and the
   five Grade 3 patterns (I am Ken. · I like cats. · Do you like cats? · What do you like? · The cat is cute.) are the
   roots underground. Tap any leaf: the sentence shrinks, word by word, step by step down the branches, with the reason
   for each step (STEPS TO FOUNDATION), until it reaches its Grade 3 root. Big idea for students: all grammar grows from
   the same few roots.
   Modes: 🌳 Explore the tree · 🔍 Root Detective (which root does this grow from?) · 🌱 Grow It (what grows from here?). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { ROOT_NODES, ROOT_EDGES, ROOT_WHY } from '../data/grammarRoots';
import { ROOT_IDEA, ROOT_DEEP } from '../data/grammarRootsWhy';
import './grammarroots.css';
import { BuildTree } from './buildtree';

/* ---------------- the tree ---------------- */
export const NODE = new Map(ROOT_NODES.map(n => [n.id, n]));
export const DOWN: Record<number, number[]> = {};
export const UP: Record<number, number[]> = {};
for (const [c, p] of ROOT_EDGES) { (DOWN[c] ||= []).push(p); (UP[p] ||= []).push(c); }
export const isRoot = (id: number) => !(DOWN[id] && DOWN[id].length);
/** every way down from a pattern to a Grade 3 root (each route starts at id and ends at a root) */
export function routesFrom(id: number): number[][] {
  if (isRoot(id)) return [[id]];
  const out: number[][] = [];
  for (const p of DOWN[id]) for (const r of routesFrom(p)) out.push([id, ...r]);
  return out.sort((a, b) => b.length - a.length);
}
export const rootsOf = (id: number) => [...new Set(routesFrom(id).map(r => r[r.length - 1]))];
export const whyOf = (a: number, b: number) => ROOT_WHY[a + '>' + b] || '';
/** the linguist's note for a branch: why the simpler pattern must come first */
export const deepOf = (a: number, b: number) => ROOT_DEEP[a + '>' + b] || '';
export const ideaOf = (id: number) => ROOT_IDEA[String(id)];

const GRADES = [9, 8, 7, 6, 5, 4, 3];
const GRADE_LABEL: Record<number, [string, string]> = {
  9: ['JHS 3', '中3'], 8: ['JHS 2', '中2'], 7: ['JHS 1', '中1'], 6: ['Grade 6', '小6'], 5: ['Grade 5', '小5'], 4: ['Grade 4', '小4'], 3: ['Grade 3 · the roots', '小3・根っこ'],
};
export const STRAND: Record<string, { c: string; e: string }> = {
  'Verbs & Tenses': { c: '#4f9d4a', e: '⏳' },
  'Questions': { c: '#3a86c8', e: '❓' },
  'Modals': { c: '#8a5cc2', e: '🗝️' },
  'Infinitive / Gerund': { c: '#e07b39', e: '➡️' },
  'Adjectives / Adverbs / Voice': { c: '#d9a520', e: '🎨' },
  'Sentence Patterns': { c: '#c2457a', e: '🧩' },
  'Clauses & Conditionals': { c: '#2a9d8f', e: '🔗' },
};
const W = 1200, RH = 150, TOP = 70, H = TOP + RH * 7 + 40;
const rowY = (g: number) => TOP + (9 - g) * RH;

/** x positions: each row is ordered so branches cross as little as possible (pulled toward the patterns they grow from) */
export const LAYOUT: Record<number, { x: number; y: number }> = (() => {
  const rows: Record<number, number[]> = {};
  for (const n of ROOT_NODES) (rows[n.grade] ||= []).push(n.id);
  const x: Record<number, number> = {};
  const place = (g: number) => { const r = rows[g] || []; r.forEach((id, i) => { x[id] = ((i + 0.5) / r.length) * (W - 160) + 130; }); };
  for (let g = 3; g <= 9; g++) place(g);
  const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  for (let pass = 0; pass < 4; pass++) {
    for (let g = 4; g <= 9; g++) { (rows[g] || []).sort((a, b) => mean((DOWN[a] || [a]).map(i => x[i])) - mean((DOWN[b] || [b]).map(i => x[i]))); place(g); }
    for (let g = 8; g >= 3; g--) { (rows[g] || []).sort((a, b) => mean((UP[a] || [a]).map(i => x[i])) - mean((UP[b] || [b]).map(i => x[i]))); place(g); }
  }
  const out: Record<number, { x: number; y: number }> = {};
  for (const n of ROOT_NODES) out[n.id] = { x: x[n.id], y: rowY(n.grade) };
  return out;
})();
const branchPath = (c: number, p: number) => {
  const a = LAYOUT[c], b = LAYOUT[p];
  const y1 = a.y + 22, y2 = b.y - 22, my = (y1 + y2) / 2;
  return `M${a.x},${y1} C${a.x},${my} ${b.x},${my} ${b.x},${y2}`;
};

/* ---------------- word-by-word morph (what stays, what goes, what grows) ---------------- */
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9'’]/g, '');
export function wordDiff(from: string, to: string): { w: string; k: 'keep' | 'gone' | 'new' }[] {
  const a = from.split(/\s+/).filter(Boolean), b = to.split(/\s+/).filter(Boolean);
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = norm(a[i]) === norm(b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: { w: string; k: 'keep' | 'gone' | 'new' }[] = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && norm(a[i]) === norm(b[j])) { out.push({ w: b[j], k: 'keep' }); i++; j++; }
    else if (j < b.length && (i >= a.length || L[i][j + 1] >= L[i + 1][j])) { out.push({ w: b[j], k: 'new' }); j++; }
    else { out.push({ w: a[i], k: 'gone' }); i++; }
  }
  return out;
}
function Morph({ from, to }: { from: string | null; to: string }) {
  if (!from) return <p className="gr-sent">{to.split(/\s+/).map((w, i) => <span key={i} className="gr-w is-new" style={{ animationDelay: i * 0.05 + 's' }}>{w}</span>)}</p>;
  let n = 0;
  return <p className="gr-sent">{wordDiff(from, to).map((t, i) => <span key={i} className={'gr-w is-' + t.k} style={t.k === 'new' ? { animationDelay: 0.35 + (n++) * 0.08 + 's' } : undefined}>{t.w}</span>)}</p>;
}
const gradeOfHash = () => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } };
function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

/* ---------------- the tree picture ---------------- */
function Tree({ sel, route, step, here, onPick }: { sel: number | null; route: number[]; step: number; here: number; onPick: (id: number) => void }) {
  const onRoute = new Set(route.slice(0, step + 1));
  const litEdges = new Set(route.slice(0, step).map((c, k) => c + '>' + route[k + 1]));
  const near = sel ? new Set([...(DOWN[sel] || []), ...(UP[sel] || [])]) : new Set();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  /* keep the moving word in view on small screens */
  useEffect(() => {
    const id = route[step]; const el = wrapRef.current?.querySelector(`[data-node="${id}"]`) as HTMLElement | null;
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch { /* ignore */ } }
  }, [route, step]);
  const cur = route[step], prev = step > 0 ? route[step - 1] : null;
  return (
    <div className="gr-treewrap" ref={wrapRef}>
      <div className="gr-tree" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg className="gr-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <radialGradient id="gr-leafy" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#9fd98a" stopOpacity=".75" /><stop offset="100%" stopColor="#9fd98a" stopOpacity="0" /></radialGradient>
            <linearGradient id="gr-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a5774c" /><stop offset="100%" stopColor="#6b4529" /></linearGradient>
            <linearGradient id="gr-trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#7a5232" /><stop offset="50%" stopColor="#9a6a42" /><stop offset="100%" stopColor="#6e4a2c" /></linearGradient>
            <filter id="gr-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          {/* canopy, trunk and soil */}
          {[[260, 120, 300], [600, 80, 360], [940, 120, 300], [420, 300, 280], [800, 300, 280], [600, 420, 260]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="url(#gr-leafy)" />)}
          <path d={`M${W / 2 - 70},${H - 150} C${W / 2 - 40},${H * 0.55} ${W / 2 - 30},${H * 0.4} ${W / 2 - 18},${TOP + RH * 2.2} L${W / 2 + 18},${TOP + RH * 2.2} C${W / 2 + 30},${H * 0.4} ${W / 2 + 40},${H * 0.55} ${W / 2 + 70},${H - 150} Z`} fill="url(#gr-trunk)" opacity=".35" />
          <rect x="0" y={rowY(3) - 60} width={W} height={H - rowY(3) + 60} fill="url(#gr-soil)" opacity=".9" />
          <path d={`M0,${rowY(3) - 60} Q${W / 4},${rowY(3) - 78} ${W / 2},${rowY(3) - 60} T${W},${rowY(3) - 60}`} fill="none" stroke="#5c8f3a" strokeWidth="10" strokeLinecap="round" />
          {[180, 420, 700, 980].map((rx, i) => <path key={i} d={`M${rx},${rowY(3) - 40} q-30,40 -10,90 q20,40 -20,70`} fill="none" stroke="#4e3220" strokeWidth="4" opacity=".35" strokeLinecap="round" />)}
          {/* grade bands */}
          {GRADES.map(g => <rect key={g} x="0" y={rowY(g) - RH / 2} width={W} height={RH} fill={g === here ? 'rgba(255,230,120,.22)' : 'transparent'} />)}
          {/* branches */}
          {ROOT_EDGES.map(([c, p]) => {
            const k = c + '>' + p, lit = litEdges.has(k), hot = prev === c && cur === p;
            const nearby = sel && !route.length ? (c === sel || p === sel) : false;
            return <path key={k} d={branchPath(c, p)} className={'gr-branch' + (lit ? ' is-lit' : '') + (hot ? ' is-hot' : '') + (nearby ? ' is-near' : '')} filter={lit ? 'url(#gr-glow)' : undefined} />;
          })}
          {/* the drop of sap that runs down the branch on each step */}
          {prev != null && <circle key={'sap' + step + '-' + route.join('.')} r="9" className="gr-sap"><animateMotion dur="0.9s" fill="freeze" path={branchPath(prev, cur)} /></circle>}
        </svg>
        {/* grade labels */}
        {GRADES.map(g => (
          <div key={g} className={'gr-glabel' + (g === here ? ' is-here' : '')} style={{ top: (rowY(g) / H) * 100 + '%' }}>
            <b>{GRADE_LABEL[g][0]}</b><span lang="ja">{GRADE_LABEL[g][1]}</span>{g === here && <i>📍 you</i>}
          </div>
        ))}
        {/* leaves (and root nodules for Grade 3) */}
        {ROOT_NODES.map(n => {
          const p = LAYOUT[n.id], s = STRAND[n.strand] || { c: '#888', e: '•' };
          const cls = 'gr-node' + (n.grade === 3 ? ' is-root' : '') + (n.id === cur && route.length ? ' is-cur' : '') + (onRoute.has(n.id) && route.length ? ' is-on' : '') + (n.id === sel ? ' is-sel' : '') + (near.has(n.id) && !route.length ? ' is-near' : '');
          return (
            <button key={n.id} type="button" data-node={n.id} className={cls} style={{ left: (p.x / W) * 100 + '%', top: (p.y / H) * 100 + '%', ['--c' as any]: s.c }}
              onClick={() => onPick(n.id)} aria-label={`${n.name}: ${n.ex}`} title={n.ex}>
              <span className="gr-ne" aria-hidden="true">{n.grade === 3 ? '🌱' : s.e}</span>
              <span className="gr-nn">{n.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- the route ladder: every step with its reason ---------------- */
function Ladder({ route, step, onJump }: { route: number[]; step: number; onJump: (k: number) => void }) {
  return (
    <ol className="gr-ladder">
      {route.map((id, k) => {
        const n = NODE.get(id)!; const nxt = route[k + 1];
        return (
          <li key={id + '-' + k} className={(k < step ? 'is-done' : k === step ? 'is-cur' : 'is-todo') + (k === route.length - 1 ? ' is-root' : '')}>
            <button type="button" onClick={() => onJump(k)}>
              <span className="gr-lg">{GRADE_LABEL[n.grade][0].replace(' · the roots', '')}</span>
              <b>{n.ex}</b>
              <small>{n.name} · <span lang="ja">{n.ja}</span></small>
            </button>
            {nxt != null && <div className="gr-why"><p>⬇ {whyOf(id, nxt)}</p>{deepOf(id, nxt) && <p className="gr-deep">🔬 {deepOf(id, nxt)}</p>}</div>}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- 🌳 Explore ---------------- */
function Explore({ ctx, onDone }: { ctx: GameCtx; onDone: (n: number) => void }) {
  const here = (ctx.grade || gradeOfHash());
  const start = useMemo(() => { const g = Math.min(9, Math.max(4, here || 9)); const c = ROOT_NODES.filter(n => n.grade === g); return c.length ? c[c.length - 1].id : 36; }, [here]);
  const [sel, setSel] = useState<number>(start);
  const routes = useMemo(() => routesFrom(sel), [sel]);
  const [ri, setRi] = useState(0);
  const route = routes[ri] || [sel];
  const [step, setStep] = useState(0); const [play, setPlay] = useState(false); const [reached, setReached] = useState(0);
  const timer = useRef<any>(null);
  const stop = () => { clearTimeout(timer.current); setPlay(false); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const goStep = (k: number) => {
    setStep(k); const n = NODE.get(route[k]); if (n) say(n.ex.replace(/→/g, ','));
    if (k > 0) sfx.pop();
    if (k === route.length - 1 && route.length > 1) { sfx.win(); setReached(r => r + 1); }
  };
  useEffect(() => {
    if (!play) return undefined;
    if (step >= route.length - 1) { setPlay(false); return undefined; }
    timer.current = setTimeout(() => goStep(step + 1), step === 0 ? 900 : 2600);
    return () => clearTimeout(timer.current);
  }, [play, step, route]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (id: number) => { stop(); setSel(id); setRi(0); setStep(0); const n = NODE.get(id); if (n) say(n.ex.replace(/→/g, ',')); sfx.good(); };
  const n = NODE.get(route[step])!; const prev = step > 0 ? NODE.get(route[step - 1])!.ex : null;
  const atRoot = step === route.length - 1;
  return (
    <div className="gr-explore">
      <div className="gr-stage">
        <div className="gr-stagehead">
          <span className="gr-chip" style={{ ['--c' as any]: (STRAND[n.strand] || {}).c }}>{(STRAND[n.strand] || {}).e} {n.name} <span lang="ja">· {n.ja}</span></span>
          <span className="gr-chip is-grade">{GRADE_LABEL[n.grade][0]}</span>
          <code className="gr-formula">{n.formula}</code>
        </div>
        <Morph key={route.join('.') + '@' + step} from={prev} to={n.ex} />
        {step > 0 && <p className="gr-stepwhy" key={'w' + step}>🌿 {whyOf(route[step - 1], route[step])}</p>}
        {step > 0 && deepOf(route[step - 1], route[step]) && <p className="gr-deep" key={'d' + step}>🔬 <b>Why this root comes first:</b> {deepOf(route[step - 1], route[step])}</p>}
        {ideaOf(n.id) && <details className="gr-idea" key={'i' + n.id}><summary>🧠 The big idea of <b>{n.name}</b></summary><p>{ideaOf(n.id).idea}</p><p className="gr-pic">🖼️ {ideaOf(n.id).pic}</p></details>}
        {atRoot && route.length > 1 && <p className="gr-rooted" key={'r' + route.join('.')}>🌱 Root reached! <b>{NODE.get(route[0])!.ex}</b> grows from <b>{n.ex}</b> <span lang="ja">（小3の英語が根っこ！）</span></p>}
        {route.length === 1 && <p className="gr-stepwhy">🌱 This is a root: Grade 3 English. Tap a higher leaf to see what grows from it! <span lang="ja">上の葉っぱをタップ！</span></p>}
        <div className="gr-controls">
          {route.length > 1 && (play
            ? <button type="button" className="gr-btn" onClick={stop}>⏸ Pause</button>
            : <button type="button" className="gr-btn is-main" onClick={() => { if (atRoot) setStep(0); setPlay(true); }}>{atRoot ? '🔁 Again' : step === 0 ? '▶ Shrink to the root' : '▶ Keep going'}</button>)}
          {route.length > 1 && !atRoot && <button type="button" className="gr-btn" onClick={() => { stop(); goStep(step + 1); }}>⏭ One step</button>}
          {routes.length > 1 && <button type="button" className="gr-btn" onClick={() => { stop(); setRi((ri + 1) % routes.length); setStep(0); }}>🔀 Other route ({ri + 1}/{routes.length})</button>}
          <button type="button" className="gr-btn" onClick={() => say(n.ex.replace(/→/g, ','))}>🔊</button>
          <button type="button" className="gr-btn is-quiet" onClick={() => onDone(reached)}>Finish 🏁</button>
        </div>
      </div>
      <Tree sel={sel} route={route} step={step} here={here} onPick={pick} />
      <details className="gr-ladderbox" open>
        <summary>🪜 All the steps <span lang="ja">ステップ一覧</span> · {route.map(id => id).join(' → ')}</summary>
        <Ladder route={route} step={step} onJump={k => { stop(); goStep(k); }} />
      </details>
      <div className="gr-legend">{Object.entries(STRAND).map(([k, v]) => <span key={k} style={{ ['--c' as any]: v.c }}>{v.e} {k}</span>)}</div>
    </div>
  );
}

/* ---------------- 🔍 Root Detective & 🌱 Grow It ---------------- */
export function detectiveRounds(n = 6, minGrade = 6) {
  return shuffle(ROOT_NODES.filter(x => x.grade >= minGrade && x.id !== 22)).slice(0, n).map(x => ({ id: x.id, roots: rootsOf(x.id) }));
}
export function growRounds(n = 6) {
  const edges = shuffle(ROOT_EDGES.filter(([c]) => c !== 22));
  const used = new Set<string>(); const out: { parent: number; child: number; opts: number[] }[] = [];
  for (const [c, p] of edges) {
    if (out.length >= n || used.has(String(p))) continue; used.add(String(p));
    const ups = new Set(UP[p] || []);
    const pool = shuffle(ROOT_NODES.filter(x => x.id !== p && x.id !== c && !ups.has(x.id) && x.id !== 22 && Math.abs(x.grade - NODE.get(c)!.grade) <= 2 && !(DOWN[p] || []).includes(x.id)));
    if (pool.length < 2) continue;
    out.push({ parent: p, child: c, opts: shuffle([c, pool[0].id, pool[1].id]) });
  }
  return out;
}
function Quiz({ kind, ctx, onDone }: { kind: 'detective' | 'grow'; ctx: GameCtx; onDone: (s: number, t: number) => void }) {
  const here = ctx.grade || gradeOfHash();
  const rounds = useMemo(() => (kind === 'detective' ? detectiveRounds(6, here >= 7 ? 7 : 5) : growRounds(6)), [kind]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0); const [ans, setAns] = useState<number | null>(null); const [score, setScore] = useState(0);
  const r: any = rounds[i];
  if (!r) return null;
  const correct = kind === 'detective' ? (id: number) => r.roots.includes(id) : (id: number) => id === r.child;
  const opts = kind === 'detective' ? [1, 2, 3, 4, 5] : r.opts;
  const pick = (id: number) => {
    if (ans != null) return; setAns(id); const ok = correct(id);
    ctx.record(kind === 'detective' ? NODE.get(r.id)!.ex : NODE.get(r.child)!.ex, ok);
    if (ok) { sfx.good(); setScore(s => s + 1); } else sfx.bad();
  };
  const route = kind === 'detective' ? (routesFrom(r.id).find(x => x[x.length - 1] === ans && correct(ans)) || routesFrom(r.id)[0]) : [r.child, r.parent];
  return (
    <div className="gr-quiz">
      <div className="gr-bar"><span>{kind === 'detective' ? '🔍 Root Detective' : '🌱 Grow It'}</span><span>{i + 1} / {rounds.length}</span><span>⭐ {score}</span></div>
      <div className="gr-card">
        {kind === 'detective' ? (<>
          <p className="gr-q">Which Grade 3 root does this sentence grow from? <span lang="ja">この文の根っこはどれ？</span></p>
          <p className="gr-big">{NODE.get(r.id)!.ex}</p>
          <p className="gr-small">{NODE.get(r.id)!.name} · {GRADE_LABEL[NODE.get(r.id)!.grade][0]}</p>
        </>) : (<>
          <p className="gr-q">🌱 What can grow from this sentence in ONE step? <span lang="ja">この文から1ステップで育つ文は？</span></p>
          <p className="gr-big">{NODE.get(r.parent)!.ex}</p>
          <p className="gr-small">{NODE.get(r.parent)!.name}</p>
        </>)}
        <div className="gr-opts">
          {opts.map((id: number) => { const x = NODE.get(id)!; return (
            <button key={id} type="button" className={'gr-opt' + (ans == null ? '' : correct(id) ? ' is-ok' : ans === id ? ' is-no' : ' is-dim')} onClick={() => pick(id)}>
              <span className="gr-ne">{x.grade === 3 ? '🌱' : (STRAND[x.strand] || {}).e}</span><b>{x.ex}</b><small>{x.name}</small>
            </button>); })}
        </div>
        {ans != null && <>
          {kind === 'grow' && deepOf(r.child, r.parent) && <p className="gr-deep">🔬 {deepOf(r.child, r.parent)}</p>}
          <p className="gr-msg">{correct(ans) ? '✅ Yes!' : '🤔 Not quite.'} {kind === 'grow' ? whyOf(r.child, r.parent) : `It grows from ${r.roots.map((x: number) => '“' + NODE.get(x)!.ex + '”').join(' and ')}`}</p>
          <Ladder route={route} step={route.length - 1} onJump={() => {}} />
          <div className="gr-center"><button type="button" className="gr-btn is-main" onClick={() => { setAns(null); if (i + 1 < rounds.length) setI(i + 1); else onDone(score, rounds.length); }}>{i + 1 < rounds.length ? 'Next ➜' : 'Finish 🏁'}</button></div>
        </>}
      </div>
    </div>
  );
}

/* ---------------- the game ---------------- */
export function GrammarRoots({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'intro' | 'explore' | 'detective' | 'grow' | 'build' | 'end'>('intro');
  const [res, setRes] = useState<[number, number]>([0, 0]);
  if (mode === 'intro') return (
    <div className="gr-wrap"><div className="gr-intro">
      <div className="gr-hero" aria-hidden="true"><span className="gr-h1">🌳</span><span className="gr-h2">🌱</span><span className="gr-h3">🍃</span><span className="gr-h4">🍃</span></div>
      <h2>Grammar Roots</h2>
      <p className="gr-lead">Every English sentence you learn grows from a few tiny Grade 3 roots. <b>“I have been watching the cat for an hour.”</b> → … → <b>“I like cats.”</b> Watch big sentences shrink back to their roots!</p>
      <p className="gr-lead" lang="ja">中学の英語も、小3の英語から育っている！むずかしい文が根っこまで小さくなるのを見てみよう。</p>
      <div className="gr-modes">
        <button type="button" onClick={() => { sfx.good(); setMode('explore'); }}><span>🌳</span><b>Explore the tree</b><small>Tap any leaf and shrink it to its root. Great on the TV.</small></button>
        <button type="button" onClick={() => { sfx.good(); setMode('detective'); }}><span>🔍</span><b>Root Detective</b><small>Which Grade 3 root does it grow from? 6 questions.</small></button>
        <button type="button" onClick={() => { sfx.good(); setMode('grow'); }}><span>🌱</span><b>Grow It</b><small>What can grow from this sentence? 6 questions.</small></button>
        <button type="button" onClick={() => { sfx.good(); setMode('build'); }}><span>🌸</span><b>Build-a-Tree</b><small>Plant “I like cats.” and grow your own branch up to a JHS 3 sentence.</small></button>
      </div>
      <p className="gr-small">44 patterns · 59 branches · from Renjith’s Grammar Web</p>
    </div></div>
  );
  if (mode === 'end') return (
    <div className="gr-wrap"><div className="gr-intro">
      <div className="gr-hero" aria-hidden="true"><span className="gr-h1">🌳</span></div>
      <h2>{res[1] ? `${res[0]} / ${res[1]}` : 'Great exploring!'}</h2>
      <p className="gr-lead">All grammar grows from the same roots: <b>I am Ken. · I like cats. · Do you like cats? · What do you like? · The cat is cute.</b></p>
      <button type="button" className="gr-btn is-main" onClick={() => ctx.finish(res[0], Math.max(1, res[1]), { title: 'Grammar Roots' })}>See my score ➜</button>
    </div></div>
  );
  if (mode === 'build') return (
    <div className="gr-wrap"><button type="button" className="gr-btn" onClick={() => setMode('intro')}>⬅ Grammar Roots</button><BuildTree ctx={ctx} /></div>
  );
  return (
    <div className="gr-wrap">
      {mode === 'explore'
        ? <Explore ctx={ctx} onDone={n => { setRes([Math.max(1, n), Math.max(1, n)]); setMode('end'); }} />
        : <Quiz kind={mode} ctx={ctx} onDone={(s, t) => { setRes([s, t]); setMode('end'); }} />}
    </div>
  );
}
export const GRAMMAR_ROOTS_GAMES = { roots: GrammarRoots };
