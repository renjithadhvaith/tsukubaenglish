// @ts-nocheck -- checked by buildtree.test.tsx; skip strict type rules like the other game files
/* 🌱 Build-a-Tree (26 Nov 2026): Grammar Roots in reverse.
   Students plant a Grade 3 seed ("I like cats.") and grow their own branch, one piece at a time (+ will, + -ing,
   + have + seen, + if…), up through the grades until it flowers into a JHS 3 sentence. Every step shows what changed
   (green = new words, red = words that leave) and WHY the bigger pattern grows from the smaller one (the same notes as
   Grammar Roots). Two ways to play:
     🌱 Free grow: choose any piece; every JHS 3 flower you reach is added to your forest (kept on this device).
     🎯 Grow to target: a JHS 3 sentence is the goal; choose only the pieces that lead there.
   The "past participle" pattern (see – saw – seen) is a form, not a sentence, so its branches are offered directly
   from the past tense ("+ have + seen", "+ is … by", "+ -ing after the noun"). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { NODE, UP, STRAND, whyOf, wordDiff } from './grammarroots';
import './buildtree.css';

/* ---------------- the growing graph ---------------- */
const FORM_ONLY = 22; /* see – saw – seen: a form, not a sentence */
export const SEEDS = [2, 1, 3, 4, 5];
/** the sentence each pattern shows while growing (node 1 has two example sentences; the cat thread uses the second) */
export const sentOf = (id: number) => (id === 1 ? 'It is a cat.' : NODE.get(id).ex);
/** what you can add next: the patterns that grow from this one (skipping the form-only step) */
export function nextOf(id: number): number[] {
  const out: number[] = [];
  for (const c of UP[id] || []) {
    if (c === FORM_ONLY) { for (const cc of UP[FORM_ONLY] || []) if (!out.includes(cc)) out.push(cc); }
    else if (!out.includes(c)) out.push(c);
  }
  return out.sort((a, b) => NODE.get(a).grade - NODE.get(b).grade || a - b);
}
/** why the new pattern grows from the old one (two notes when it passes through see – saw – seen) */
export function stepWhy(from: number, to: number): string {
  const direct = whyOf(to, from);
  if (direct) return direct;
  const viaA = whyOf(FORM_ONLY, from), viaB = whyOf(to, FORM_ONLY);
  return [viaA, viaB].filter(Boolean).join(' ');
}
const memo: Record<number, Set<number>> = {};
/** every pattern you can still grow into from here */
export function reach(id: number): Set<number> {
  if (memo[id]) return memo[id];
  const s = new Set<number>();
  for (const c of nextOf(id)) { s.add(c); for (const d of reach(c)) s.add(d); }
  return (memo[id] = s);
}
/** the JHS 3 flowers that can grow from a seed */
export const flowersOf = (seed: number) => [...reach(seed)].filter(id => NODE.get(id).grade === 9).sort((a, b) => a - b);
export const canGrowTo = (from: number, target: number) => from === target || reach(from).has(target);

/* ---------------- the pieces ---------------- */
/** the piece you add for each pattern, like a building block: [English, 日本語] */
export const PIECE: Record<number, [string, string]> = {
  6: ['+ have', 'have をつかう'], 7: ['− “I” → a command!', '命令文にする'], 8: ['+ want', 'want をつかう'], 9: ['+ can', 'can をつける'],
  10: ['+ would like', 'would like にする'], 11: ['+ -ing (as a noun)', '-ing で名詞に'], 12: ['+ to … (why?)', '目的の to'], 13: ['+ to + verb', 'to + 動詞'],
  14: ['+ how? (fast)', 'ようすの言葉'], 15: ['+ will', 'will をつける'], 16: ['+ past (saw)', '過去形にする'], 17: ['+ should', 'should をつける'],
  18: ['+ always', 'always をつける'], 19: ['+ am … -ing', '進行形にする'], 20: ['+ was', 'was にする'], 21: ['+ was … -ing', '過去進行形'],
  23: ['+ he / she … -s', '三単現の s'], 24: ['+ There is', 'There is'], 25: ['+ have to', 'have to'], 26: ['+ It is … to', 'It is … to'],
  27: ['+ how to', 'how to'], 28: ['+ if …, will', 'if + will'], 29: ['+ because', 'because'], 30: ['+ I think that', 'I think that'],
  31: ['+ makes me …', 'make + 人 + 気持ち'], 32: ['+ give someone', 'give + 人 + 物'], 33: ['+ -er than', '比べる'], 34: ['+ is … by', '受け身'],
  35: ['+ have + seen', '現在完了'], 36: ['+ have been … -ing', '現在完了進行形'], 37: ['+ Do you know where', '間接疑問'], 38: ['+ for me to', 'for 人 to'],
  39: ['+ if I had …, would', '仮定法'], 40: ['+ -ing after the noun', '名詞のあとの -ing'], 41: ['+ that …', '関係代名詞'], 42: ['+ I wish', 'I wish'],
  43: ['+ let me', 'let + 人 + 動詞'], 44: ['+ want you to', 'want + 人 + to'],
};
const GRADE_NAME: Record<number, [string, string]> = { 3: ['Grade 3', '小3'], 4: ['Grade 4', '小4'], 5: ['Grade 5', '小5'], 6: ['Grade 6', '小6'], 7: ['JHS 1', '中1'], 8: ['JHS 2', '中2'], 9: ['JHS 3', '中3'] };
const FOREST = 'buildtree.flowers';
export const loadForest = (): number[] => { try { const v = store.get<number[]>(FOREST, []); return Array.isArray(v) ? v : []; } catch { return []; } };
const saveForest = (v: number[]) => { try { store.set(FOREST, v); } catch { /* ignore */ } };
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

function Sentence({ from, to }: { from: string | null; to: string }) {
  if (!from) return <p className="bt-sent">{to.split(/\s+/).map((w, i) => <span key={i} className="bt-w is-new" style={{ animationDelay: i * 0.05 + 's' }}>{w}</span>)}</p>;
  let n = 0;
  return <p className="bt-sent" aria-label={to}>{wordDiff(from, to).map((t, i) => <span key={i} aria-hidden="true" className={'bt-w is-' + t.k} style={t.k === 'new' ? { animationDelay: 0.3 + (n++) * 0.08 + 's' } : undefined}>{t.w}</span>)}</p>;
}

/* one leaf on the branch picture */
function Leaf({ id, k, top, flower }: { id: number; k: number; top: boolean; flower: boolean }) {
  const n = NODE.get(id), st = STRAND[n.strand] || { c: '#4f9d4a', e: '🌿' };
  return (
    <li className={'bt-leaf' + (top ? ' is-top' : '') + (flower ? ' is-flower' : '') + (k % 2 ? ' is-r' : ' is-l')} style={{ '--c': st.c }}>
      <span className="bt-twig" aria-hidden="true" />
      <span className="bt-bud" aria-hidden="true">{flower ? '🌸' : k === 0 ? '🌱' : '🍃'}</span>
      <span className="bt-card"><small>{GRADE_NAME[n.grade][0]} · {n.name}</small><b>{sentOf(id)}</b></span>
    </li>
  );
}

export function BuildTree({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'free' | 'target'>('free');
  const [seed, setSeed] = useState(2);
  const [path, setPath] = useState<number[]>([2]);
  const [forest, setForest] = useState<number[]>(loadForest);
  const [target, setTarget] = useState<number | null>(null);
  const [miss, setMiss] = useState<number | null>(null);
  const [hint, setHint] = useState('');
  const [score, setScore] = useState(0); const [steps, setSteps] = useState(0); const [stepMiss, setStepMiss] = useState(false);
  const [won, setWon] = useState(0);
  const timer = useRef<any>(null); useEffect(() => () => clearTimeout(timer.current), []);
  const cur = path[path.length - 1], prev = path.length > 1 ? path[path.length - 2] : null;
  const node = NODE.get(cur);
  const choices = nextOf(cur);
  const done = choices.length === 0 || (mode === 'target' && cur === target);
  const flower = node.grade === 9;
  const flowers = useMemo(() => flowersOf(seed), [seed]);
  const allFlowers = useMemo(() => [...new Set(SEEDS.flatMap(flowersOf))], []);
  const why = prev != null ? stepWhy(prev, cur) : '';
  const branchRef = useRef<HTMLOListElement | null>(null);

  useEffect(() => { say(sentOf(cur)); }, [cur]);
  /* the newest leaf is at the top of the branch box: keep the box scrolled to it (never scroll the page) */
  useEffect(() => { const el = branchRef.current; if (el) el.scrollTop = 0; }, [path.length]);
  /* any JHS 3 sentence you reach is a flower for your forest, even if the branch can still grow */
  useEffect(() => {
    if (path.length < 2 || NODE.get(cur).grade !== 9) return;
    sfx.win();
    if (!forest.includes(cur)) { const f = [...forest, cur]; setForest(f); saveForest(f); }
  }, [cur, path.length]); // eslint-disable-line react-hooks/exhaustive-deps
  /* reaching the top of a branch */
  useEffect(() => {
    if (!done || path.length < 2) return;
    if (!flower) sfx.good();
    if (mode === 'target' && cur === target) setWon(w => w + 1);
  }, [done, cur]); // eslint-disable-line react-hooks/exhaustive-deps

  const newTarget = (s = seed) => { const f = flowersOf(s); setTarget(f.length ? pick(f) : null); };
  const restart = (s = seed, m = mode) => {
    setSeed(s); setPath([s]); setMiss(null); setHint(''); setStepMiss(false);
    if (m === 'target') newTarget(s); else setTarget(null);
  };
  const grow = (c: number) => {
    if (mode === 'target' && target != null && !canGrowTo(c, target)) {
      sfx.bad(); setMiss(c); setStepMiss(true);
      setHint(`“${PIECE[c][0].replace(/^\+ /, '')}” grows a different branch. Which piece can still reach the 🎯 sentence?`);
      clearTimeout(timer.current); timer.current = setTimeout(() => setMiss(null), 700);
      return;
    }
    sfx.good(); setMiss(null); setHint('');
    setSteps(s => s + 1); if (!stepMiss) setScore(s => s + 1); setStepMiss(false);
    ctx.record(sentOf(c), true);
    setPath(p => [...p, c]);
  };
  const undo = () => { if (path.length > 1) { setPath(p => p.slice(0, -1)); setHint(''); setMiss(null); } };

  return (
    <div className="bt-wrap">
      <div className="bt-head">
        <div>
          <h2>🌱 Build-a-Tree</h2>
          <p>Plant a Grade 3 sentence and grow it, one piece at a time, up to a JHS 3 sentence! <span lang="ja">小3の文から、パーツを足して中3の文まで育てよう！</span></p>
        </div>
        <div className="bt-count" title="JHS 3 flowers in your forest"><b>{forest.length}</b> / {allFlowers.length}<small>🌸 JHS 3 flowers</small></div>
      </div>

      <div className="bt-bar">
        <button type="button" className={'bt-tab' + (mode === 'free' ? ' is-on' : '')} onClick={() => { setMode('free'); restart(seed, 'free'); }}>🌱 Free grow</button>
        <button type="button" className={'bt-tab' + (mode === 'target' ? ' is-on' : '')} onClick={() => { setMode('target'); restart(seed, 'target'); }}>🎯 Grow to target</button>
        <span className="bt-seedlbl">Seed <span lang="ja">たね</span>:</span>
        {SEEDS.map(s => <button key={s} type="button" className={'bt-seed' + (seed === s ? ' is-on' : '')} onClick={() => restart(s)} aria-pressed={seed === s}>{sentOf(s)}</button>)}
      </div>

      {mode === 'target' && target != null && (
        <div className={'bt-target' + (cur === target ? ' is-hit' : '')}>
          <span>🎯 Grow to <span lang="ja">めざす文</span>:</span> <b>{sentOf(target)}</b> <small>{GRADE_NAME[9][0]} · {NODE.get(target).name}</small>
          <button type="button" className="bt-mini" onClick={() => say(sentOf(target))} aria-label="Listen to the target sentence">🔊</button>
        </div>
      )}

      <div className="bt-stage">
        {/* the branch: seed in the soil, each new piece a leaf higher up */}
        <div className="bt-plant" aria-label="your branch">
          <ol className="bt-branch" ref={branchRef}>
            {path.map((id, k) => ({ id, k })).reverse().map(({ id, k }) => <Leaf key={k + '-' + id} id={id} k={k} top={k === path.length - 1} flower={k > 0 && NODE.get(id).grade === 9} />)}
          </ol>
          <div className="bt-soil" aria-hidden="true"><span>🪱</span></div>
        </div>

        <div className="bt-main">
          <div className={'bt-now' + (done && flower ? ' is-flower' : '')}>
            <div className="bt-grade"><b>{GRADE_NAME[node.grade][0]}</b><span lang="ja">{GRADE_NAME[node.grade][1]}</span> · {node.name} <span lang="ja">{node.ja}</span></div>
            <Sentence key={path.length} from={prev != null ? sentOf(prev) : null} to={sentOf(cur)} />
            <div className="bt-formula">🧩 {node.formula} <button type="button" className="bt-mini" onClick={() => say(sentOf(cur))} aria-label="Listen again">🔊</button></div>
            {why && <p className="bt-why">💡 <b>Why it can grow:</b> {why}</p>}
          </div>

          {!done && flower && path.length > 1 && <p className="bt-bloom">🌸 You reached JHS 3! It joined your forest. It can still grow: try one more piece! <span lang="ja">中3に到達！まだ育てられるよ</span></p>}
          {!done && <>
            <p className="bt-q">{path.length === 1 ? '🌱 Choose a piece to add!' : '🌿 What grows next?'} <span lang="ja">{path.length === 1 ? '足すパーツをえらぼう！' : '次はなにを足す？'}</span></p>
            <div className="bt-pieces">
              {choices.map(c => {
                const n = NODE.get(c), st = STRAND[n.strand] || { c: '#4f9d4a', e: '🌿' };
                const end = nextOf(c).length === 0, toJhs3 = n.grade === 9 || [...reach(c)].some(x => NODE.get(x).grade === 9);
                return (
                  <button key={c} type="button" className={'bt-piece' + (miss === c ? ' is-no' : '')} style={{ '--c': st.c }} onClick={() => grow(c)}>
                    <span className="bt-pe">{st.e}</span>
                    <b>{PIECE[c] ? PIECE[c][0] : '+ ' + n.name}</b>
                    <span lang="ja">{PIECE[c] ? PIECE[c][1] : n.ja}</span>
                    <small>{GRADE_NAME[n.grade][0]}{end ? (n.grade === 9 ? ' · 🌸 flower' : ' · 🍃 last leaf') : toJhs3 && mode === 'free' ? ' · ⬆ grows to JHS 3' : ''}</small>
                  </button>
                );
              })}
            </div>
          </>}
          {hint && <p className="bt-hint">💭 {hint}</p>}

          {done && path.length > 1 && (
            <div className={'bt-done' + (flower ? ' is-flower' : '')}>
              {flower
                ? <><p className="bt-big">🌸 A JHS 3 sentence! <span lang="ja">中3の文が咲いた！</span></p>
                    <p>You grew <b>{path.length - 1}</b> piece{path.length > 2 ? 's' : ''} from “{sentOf(path[0])}”. All grammar grows from the same few roots!</p></>
                : <><p className="bt-big">🍃 This branch is fully grown at {GRADE_NAME[node.grade][0]}. <span lang="ja">この枝はここまで！</span></p>
                    <p>Go back a step (↩) and try a different piece to reach JHS 3.</p></>}
              {mode === 'target' && cur === target && <p>🎯 Target reached{won > 0 ? ` · ${won} so far` : ''}!</p>}
            </div>
          )}

          <div className="bt-tools">
            <button type="button" className="bt-go is-quiet" onClick={undo} disabled={path.length < 2}>↩ Back a step</button>
            <button type="button" className="bt-go" onClick={() => restart()}>{mode === 'target' ? '🎯 New target' : '🌱 New branch'}</button>
            {steps > 0 && <button type="button" className="bt-go is-quiet" onClick={() => ctx.finish(score, steps, { title: 'Build-a-Tree' })}>Finish 🏁</button>}
          </div>

          <details className="bt-forest">
            <summary>🌳 My forest: {flowers.filter(f => forest.includes(f)).length} / {flowers.length} JHS 3 flowers from “{sentOf(seed)}” <span lang="ja">わたしの森</span></summary>
            <ul>{flowers.map(f => <li key={f} className={forest.includes(f) ? 'is-got' : ''}>{forest.includes(f) ? '🌸' : '🌰'} {forest.includes(f) ? sentOf(f) : NODE.get(f).name}</li>)}</ul>
          </details>
        </div>
      </div>
    </div>
  );
}
export const BUILD_TREE_GAMES = { buildtree: BuildTree };
