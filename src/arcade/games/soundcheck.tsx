// @ts-nocheck -- checked by soundcheck.test.tsx
/* 🩺 Sound Check (Dec 2026, inspired by unspool.net's placement check): 2 minutes, 12 quick listening items
   (2 per sound pair, a different voice each time). Shows which pairs are hard for this student or this class,
   saves the result on this device for the grade, and 🎭 Oops! Theater then starts with the weak pairs. */
import { useEffect, useMemo, useState } from 'react';
import type { GameCtx } from './types';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { SETS, speakVaried, englishVoices } from './oopstheater';
import { HelpMeButton } from '../components/HelpMe';
import './soundcheck.css';

export type CheckResult = { at: number; by: Record<string, [number, number]> };
export const checkKey = (gid: string) => 'soundcheck.' + gid;
export const weakSets = (r: CheckResult | null, cut = .75) => (r ? Object.entries(r.by).filter(([, [ok, n]]) => n && ok / n < cut).map(([k]) => k) : []);
function shuffle<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
export function checkItems() {
  return shuffle(SETS.flatMap(s => { const ps = [...shuffle(s.pairs), ...shuffle(s.pairs)].slice(0, 2); const w0 = Math.random() < .5 ? 'a' : 'b';
    return ps.map((p, k) => ({ set: s, p, which: k && ps[0] === p ? (w0 === 'a' ? 'b' : 'a') : k ? (Math.random() < .5 ? 'a' : 'b') : w0 })); }));
}
const hintFor = (setId: string, w: string) => ({ ssh: /^sh/.test(w) ? 'sh' : 's', lr: /l/.test(w) ? 'l' : 'r', th: 'th', vb: 'v', fh: 'f', y: 'stress' }[setId]);

export function SoundCheck({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => checkItems(), []);
  const [stage, setStage] = useState<'intro' | 'go' | 'done'>('intro');
  const [i, setI] = useState(0); const [ans, setAns] = useState<(boolean | null)[]>([]); const [voice, setVoice] = useState(-1);
  const prev: CheckResult | null = store.get(checkKey(ctx.gid), null);
  const it = items[i];
  useEffect(() => { englishVoices(); }, []);
  useEffect(() => { if (stage === 'go' && it) { const vs = englishVoices(); const v = vs.length ? Math.floor(Math.random() * (vs.length + 1)) - 1 : -1; setVoice(v); const t = setTimeout(() => speakVaried(it.p[it.which].line, v), 450); return () => clearTimeout(t); } return undefined; }, [stage, i]); // eslint-disable-line
  const pick = (c: 'a' | 'b') => {
    const ok = c === it.which; ok ? sfx.tick() : sfx.tick(); // same sound either way: it's a check, not a game
    ctx.record(it.p[it.which].w, ok); const a = [...ans, ok]; setAns(a);
    if (i + 1 >= items.length) {
      const by: Record<string, [number, number]> = {}; items.forEach((x, k) => { const b = by[x.set.id] || [0, 0]; by[x.set.id] = [b[0] + (a[k] ? 1 : 0), b[1] + 1]; });
      store.set(checkKey(ctx.gid), { at: Date.now(), by }); setStage('done');
    } else setI(i + 1);
  };
  if (stage === 'intro') return (
    <div className="sc-wrap"><div className="sc-card">
      <h2 className="sc-h">🩺 Sound Check <small>2 minutes · 12 questions</small></h2>
      <p>Listen to each line and tap the word you heard. There are no points, just honest ears! The check finds the sound pairs to practise first. <span lang="ja">聞こえた単語をタップ。点数はなし！苦手な音を見つけるチェックです。</span></p>
      {prev && <p className="sc-prev">Last check: {new Date(prev.at).toLocaleDateString('ja-JP')} · practise first: <b>{weakSets(prev).map(id => SETS.find(s => s.id === id)?.name).join(', ') || '🎉 nothing!'}</b></p>}
      <button className="sc-go" onClick={() => setStage('go')}>▶ Start</button>
    </div></div>
  );
  if (stage === 'done') {
    const r: CheckResult = store.get(checkKey(ctx.gid), { at: 0, by: {} }); const weak = weakSets(r);
    return (
      <div className="sc-wrap"><div className="sc-card">
        <h2 className="sc-h">🩺 Your sound map</h2>
        <div className="sc-bars">{SETS.map(s => { const [ok, n] = r.by[s.id] || [0, 0]; const pct = n ? Math.round(100 * ok / n) : 0; return (
          <div key={s.id} className={'sc-bar' + (weak.includes(s.id) ? ' weak' : '')}><span className="sc-name">{s.name} <small lang="ja">{s.ja}</small></span><span className="sc-track"><i style={{ width: pct + '%' }} /></span><b>{ok}/{n}</b>{weak.includes(s.id) && <HelpMeButton word={s.pairs[0].b.w} hint={hintFor(s.id, s.pairs[0].b.w)} label="🆘" />}</div>); })}</div>
        <p>{weak.length ? <>🎯 Practise first: <b>{weak.map(id => SETS.find(s => s.id === id)?.name).join(', ')}</b>. 🎭 Oops! Theater will start with these.</> : '🎉 Great ears! All pairs look strong.'}</p>
        <div className="sc-row"><button className="sc-btn" onClick={() => { try { location.hash = location.hash.replace(/\/soundcheck.*$/, '/oops'); } catch { /* ignore */ } }}>🎭 Practise in Oops! Theater</button>
          <button className="sc-go" onClick={() => ctx.finish(ans.filter(Boolean).length, items.length, { title: 'Sound Check' })}>Finish ➜</button></div>
      </div></div>
    );
  }
  return (
    <div className="sc-wrap"><div className="sc-card sc-center">
      <div className="sc-prog"><i style={{ width: (100 * i / items.length) + '%' }} /></div>
      <p className="sc-small">{i + 1} / {items.length} · {it.set.name}</p>
      <button className="sc-play" onClick={() => speakVaried(it.p[it.which].line, voice)}>🔊 Listen again</button>
      <div className="sc-choices">{(['a', 'b'] as const).map(c => <button key={c} className="sc-choice" onClick={() => pick(c)}><span>{it.p[c].scene[it.p[c].scene.length > 1 ? 1 : 0].split(' ')[0]}</span><b>{it.p[c].w}</b></button>)}</div>
    </div></div>
  );
}
export const SOUND_CHECK_GAMES = { soundcheck: SoundCheck };
