// @ts-nocheck -- UI over the ts-nocheck chess modules; checked by discovery.test.tsx and in Chromium
/* 🔍 GuidedDiscoveryMode — the interaction (My Game Cinema, Nov 2026).
   useGuidedDiscovery(gd) turns a verified GuidedDiscovery (guidedDiscovery.ts) into a takeover of the cinema board:
     1. DEMO   — Tsunagi shows the idea on the board: the key piece glows, the candidate move (or the opponent's reply)
                 is animated, the targets light up, the analysis line plays, then the board returns to the actual game.
                 Every hypothetical move is labelled "WHAT COULD HAVE HAPPENED"; the real moves "ACTUAL GAME".
     2. TAP    — the student taps every glowing clue, stage by stage (key piece → targets → landing square …). Only the
                 defined clues count; a wrong tap gets a soft grey answer and never counts. Found clues stay green.
     3. CHECK  — one short optional question built from the verified facts (answer or skip).
     4. DONE   — "Excellent! You discovered all the clues!" → ▶ Continue the game.
   The demo runs on its OWN MotionPlayer (a temporary clock): the replay's clock and the PGN are never touched.
   Progress is saved after every clue (onSave) so exiting and coming back restores exactly what is still to find. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { sqName } from '../games/chess';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { MotionPlayer, type Beat } from './motionEngine';
import { compile, type Reaction } from './lessonScript';
import { TsunagiPresenter } from './TsunagiPresenter';
import { tagAt } from './cinemaStory';
import { compileDemo, requiredTargets, stageIndex, allFound, tapTarget, GD_HEX, GD_MEANING, type GuidedDiscovery, type GdColor } from './guidedDiscovery';
import type { DiscoveryTakeover } from './ChessLessonPlayer';

export type DiscProgress = { found: string[]; done: boolean; q: '' | 'ok' | 'try' | 'skip' };
type Phase = 'demo' | 'tap' | 'check' | 'done';
type Opts = { gd: GuidedDiscovery | null; saved?: DiscProgress | null; onSave: (p: DiscProgress) => void; onExit: () => void; onContinue: () => void };

const titleOf = (gd: GuidedDiscovery) => (gd.mode === 'threat' ? 'Discover what went wrong' : gd.eventType === 'missed' ? 'Discover the missed opportunity' : 'Discover the stronger move');
const badge = (tag: 'g' | 'h', text?: string) => <p className={'gc-badge gd-badge ' + tag} aria-live="off">{tag === 'h' ? '💭 WHAT COULD HAVE HAPPENED — not played in the game' : text || '🎬 ACTUAL GAME'}</p>;
const stagePlayer = (fen: string) => new MotionPlayer(compile('gd-stage', [{ t: 'scene', fen, ms: 0 } as any]));

export function useGuidedDiscovery({ gd, saved = null, onSave, onExit, onContinue }: Opts): DiscoveryTakeover | null {
  /* the temporary clocks: the demonstration, one still board per stage position, the finale (the candidate move once more) */
  const demo = useMemo(() => (gd ? compileDemo(gd) : null), [gd]);
  const demoP = useMemo(() => (demo && demo.C ? new MotionPlayer(demo.C) : null), [demo]);
  const stageP = useMemo(() => { const m = new Map<string, MotionPlayer>(); (gd ? gd.stages : []).forEach(st => { if (!m.has(st.fen)) { try { m.set(st.fen, stagePlayer(st.fen)); } catch { /* validated before */ } } }); return m; }, [gd]);
  const fin = useMemo(() => { if (!gd || !gd.candidateMove) return null; const ev: any[] = [{ t: 'scene', fen: gd.positionFen, tag: 'g', ms: 0 }, { t: 'wait', ms: 350 }, { t: 'move', m: gd.candidateMove, key: true, tag: 'h', tsu: 'celebrate' }]; try { return { C: compile('gd-fin-' + gd.eventId, ev), tags: [['g', 'h']] }; } catch { return null; } }, [gd]);
  const finP = useMemo(() => (fin ? new MotionPlayer(fin.C) : null), [fin]);
  useEffect(() => () => { demoP && demoP.destroy(); }, [demoP]);
  useEffect(() => () => { stageP.forEach(p => p.destroy()); }, [stageP]);
  useEffect(() => () => { finP && finP.destroy(); }, [finP]);

  const [phase, setPhase] = useState<Phase>('demo'); const [found, setFound] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'no' | 'info'; text: string } | null>(null); const [miss, setMiss] = useState<number | null>(null);
  const [ov, setOv] = useState<{ r: Reaction; t0: number } | null>(null); const [qa, setQa] = useState<{ picked: number[]; done: DiscProgress['q']; why: string }>({ picked: [], done: '', why: '' });
  const [dBeat, setDBeat] = useState<Beat | null>(null); const [fBeat, setFBeat] = useState<Beat | null>(null);
  const qaRef = useRef(qa); qaRef.current = qa;
  /* a new discovery (or the same one again): restore what was already found */
  useEffect(() => {
    if (!gd) return;
    const ids = new Set(requiredTargets(gd).map(t => t.id)); const f = ((saved && saved.found) || []).filter(x => ids.has(x)); const q = (saved && saved.q) || '';
    setFound(f); setMsg(null); setMiss(null); setOv(null); setQa({ picked: [], done: q, why: '' });
    setPhase(allFound(gd, f) ? (gd.question && !q ? 'check' : 'done') : f.length || !demoP ? 'tap' : 'demo');
  }, [gd]); // eslint-disable-line react-hooks/exhaustive-deps
  /* DEMO: play the demonstration once on its own clock, then hand the board to the student */
  useEffect(() => {
    if (!gd || phase !== 'demo' || !demoP) return undefined;
    demoP.restart(true); const off = demoP.onBeat(b => { setDBeat(b); if (b.ended) setPhase('tap'); });
    const t = setTimeout(() => demoP.play(), 450);
    return () => { clearTimeout(t); off(); demoP.pause(); };
  }, [gd, phase, demoP]);
  /* FINALE: the candidate move once more, after the last clue */
  useEffect(() => {
    if (!finP || (phase !== 'check' && phase !== 'done')) return undefined;
    finP.restart(true); const off = finP.onBeat(setFBeat); const t = setTimeout(() => finP.play(), 300);
    return () => { clearTimeout(t); off(); finP.pause(); };
  }, [finP, phase]);
  useEffect(() => { if (miss === null) return undefined; const t = setTimeout(() => setMiss(null), 650); return () => clearTimeout(t); }, [miss]);

  if (!gd) return null;
  const req = requiredTargets(gd); const n = req.filter(t => found.includes(t.id)).length; const N = req.length;
  const k = stageIndex(gd, found); const st = gd.stages[k < 0 ? gd.stages.length - 1 : k];
  const cur: MotionPlayer = phase === 'demo' && demoP ? demoP : (phase === 'check' || phase === 'done') && finP ? finP : stageP.get(st.fen) || [...stageP.values()][0];
  const react = (r: Reaction) => setOv({ r, t0: cur ? cur.t : 0 });
  const save = (f: string[], q: DiscProgress['q'] = qaRef.current.done) => onSave({ found: f, done: allFound(gd, f), q });
  const wonder = gd.mode === 'threat' ? 'Wonderful! You found every clue. Now you can see why this move was dangerous.' : 'Wonderful! You found every clue. Now you can see why this opportunity mattered.';

  const tap = (s: number) => {
    if (phase !== 'tap') return;
    const r = tapTarget(gd, found, sqName(s));
    if (r === 'again') { setMsg({ kind: 'info', text: 'You already found this one — look for the other glowing clues.' }); return; }
    if (!r) { setMiss(s); setMsg({ kind: 'no', text: 'Not quite. Look at the glowing pieces again.' }); react('think'); if (sfx.tick) sfx.tick(); return; }
    const f = [...found, r.id]; const all = allFound(gd, f); const k2 = stageIndex(gd, f);
    setFound(f); save(f); sfx.good();
    if (all) { setMsg({ kind: 'ok', text: `${r.explanation} ${wonder}` }); react('trophy'); sfx.win(); setPhase(gd.question && !qaRef.current.done ? 'check' : 'done'); return; }
    setMsg({ kind: 'ok', text: k2 !== k ? `${r.explanation} ${gd.stages[k2].narration}` : `${r.explanation} Good observation — now find the other glowing clue.` });
    react(found.length === 0 ? 'celebrate' : 'encourage');
  };
  const choose = (i: number) => {
    const c = gd.question.choices[i]; if (!c || qa.done) return;
    if (c.ok) { const d = qa.picked.length ? 'try' : 'ok'; setQa({ picked: qa.picked, done: d, why: c.why }); save(found, d); react('celebrate'); sfx.good(); setPhase('done'); }
    else { setQa({ ...qa, picked: [...qa.picked, i], why: c.why }); react('think'); }
  };
  const skipQ = () => { setQa({ ...qa, done: 'skip' }); save(found, 'skip'); setPhase('done'); };
  const replayIdea = () => { if (demoP) { setMsg(null); setPhase('demo'); } };

  /* the board: glows for this stage (and the clues already found on the same position), attack lines, a soft miss */
  const glow: any[] = []; const arrows: any[] = [];
  if (phase === 'tap') {
    gd.stages.forEach((s, i) => { if (i > (k < 0 ? gd.stages.length - 1 : k) || s.fen !== st.fen) return;
      s.targets.forEach(t => { if (t.type === 'line' || !t.square) return; const done = found.includes(t.id); if (!done && i !== k) return; glow.push({ sq: sqIndexOf(t.square), kind: t.type === 'piece' ? 'piece' : 'square', c: done ? 'green' : t.color, state: done ? 'found' : 'on' }); });
      s.lines.forEach(l => arrows.push({ from: sqIndexOf(l.from), to: sqIndexOf(l.to), color: l.color, dash: l.dash, anim: true })); });
    if (miss !== null && !glow.some(g => g.sq === miss)) glow.push({ sq: miss, kind: 'square', c: '#94a3b8', state: 'miss' });
  } else if (phase === 'check' || phase === 'done') {
    const last = gd.stages[gd.stages.length - 1]; last.targets.forEach(t => { if (t.type === 'square' && t.square) glow.push({ sq: sqIndexOf(t.square), kind: 'square', c: 'green', state: 'found' }); });
  }
  const badgeEl = phase === 'demo' && demo && demo.C && dBeat ? badge(tagAt(demo.C, demo.tags, 0, dBeat.t)) : (phase === 'check' || phase === 'done') && fin && fBeat ? badge(tagAt(fin.C, fin.tags, 0, fBeat.t)) : badge('g', st.viewLabel);

  const caption = phase === 'demo' && demo && demo.C && dBeat && dBeat.caption >= 0 ? demo.C.captions[dBeat.caption].text : '';
  const bubble = phase === 'demo' ? caption || 'Wait! There was something important in this position.' : phase === 'tap' ? (msg ? msg.text : st.narration) : phase === 'check' ? `${wonder} One quick question before we continue.` : qa.why && qa.done !== 'skip' ? `✅ ${qa.why}` : wonder;
  const side = (
    <aside className="lt-side gd-side" aria-label="Guided discovery">
      <div className="lt-presenter">
        {cur && <TsunagiPresenter player={cur} override={ov} size={118} />}
        <div className={'lt-bubble' + (msg && phase === 'tap' ? ' gd-msg-' + msg.kind : '')} aria-live="polite"><p className="lt-cap">{bubble}</p><button className="rb-say" onClick={() => say(bubble)} aria-label="Listen">🔊</button></div>
      </div>
      <div className={'gd-panel gd-' + phase} role="group" aria-label={titleOf(gd)}>
        <p className="gd-h"><b>🔍 {titleOf(gd)}</b> <span className="gd-pat">{gd.patternName}</span></p>
        <div className="gd-prog" role="progressbar" aria-label="Clues discovered" aria-valuemin={0} aria-valuemax={N} aria-valuenow={n}><span className="gd-bar"><i style={{ width: `${Math.round(100 * n / Math.max(1, N))}%` }} /></span><b className="gd-count">{n} / {N}</b></div>
        <ul className="gd-chips" aria-label="Clues">{req.map(t => <li key={t.id} className={found.includes(t.id) ? 'on' : ''} style={{ ['--gc' as any]: GD_HEX[t.color as GdColor] || t.color }}>{found.includes(t.id) ? `✓ ${t.label}` : '?'}</li>)}</ul>
        {phase === 'demo' && <p className="u-small">👀 Watch the idea first. The board shows what could have happened — then it returns to the actual game.</p>}
        {phase === 'tap' && <>{n === 0 && <p className="gd-your u-small"><b>Your turn!</b> Tap every glowing clue on the board to understand this {gd.mode === 'threat' ? 'mistake' : 'opportunity'}.</p>}<p className="gd-instr">👆 {st.instruction}</p><p className="u-small gd-lock">🔒 The game continues when every clue is found.</p></>}
        {phase === 'check' && gd.question && <div className="gd-q"><p className="gd-done-h">🎉 Excellent! You discovered all the clues!</p><p><b>🤔 {gd.question.q}</b></p>
          <div className="lt-choices">{gd.question.choices.map((c, i) => <button key={i} className="u-btn" disabled={qa.picked.includes(i)} onClick={() => choose(i)}>{c.label}</button>)}</div>
          {qa.why && <p className="lt-why no">💭 {qa.why}</p>}
          <p className="u-small">This question is optional: it checks understanding. It is not a Chess Mastery test.</p></div>}
        {phase === 'done' && <div className="gd-done"><p className="gd-done-h">🎉 Excellent! You discovered all the clues!</p><p className="u-small">{gd.summary}</p><p className="u-small">Source: {gd.source}. Exploring clues is not mastery — solving NEW positions on your own is.</p></div>}
        <div className="u-row gd-btns">
          {phase === 'demo' && <button className="u-btn" onClick={() => { if (demoP) demoP.pause(); setPhase('tap'); }}>⏭ Skip to the clues</button>}
          {(phase === 'tap' || phase === 'done') && demoP && <button className="u-btn" onClick={replayIdea}>▶ Show the idea again</button>}
          {phase === 'check' && <button className="u-btn" onClick={skipQ}>Skip this question</button>}
          {phase === 'done' && <button className="u-btn u-main gd-continue" onClick={onContinue} autoFocus>▶ Continue the game</button>}
          <button className="u-btn gd-exit" onClick={onExit} title={phase === 'done' ? '' : 'Your clues are saved. The replay stays locked here until you find them all.'}>✕ {phase === 'done' ? 'Close' : 'Exit discovery'}</button>
        </div>
        <details className="gd-legend u-small"><summary>What do the colours mean?</summary><ul>{(Object.keys(GD_HEX) as GdColor[]).map(c => <li key={c}><i style={{ background: GD_HEX[c] }} /> {c}: {GD_MEANING[c]}</li>)}</ul></details>
      </div>
    </aside>
  );
  return { player: cur, extra: { glow, arrows }, onTap: phase === 'tap' ? tap : undefined, side, badge: badgeEl, label: 'Discovery board' };
}
const sqIndexOf = (s: string) => (s.charCodeAt(1) - 49) * 8 + (s.charCodeAt(0) - 97);

/** "Tsunagi has spotted something!" — the card in the presenter area when the replay stops at a learning event */
export function DiscoveryGateCard({ gd, icon, en, color, no, san, n, N, done, onExplore, onReplay }: { gd: GuidedDiscovery; icon: string; en: string; color: string; no: string; san: string; n: number; N: number; done: boolean; onExplore: () => void; onReplay?: () => void }) {
  return <div className="rb-card gd-gate" role="region" aria-label="Learning event" style={{ ['--c' as any]: color }} onClick={onExplore}>
    <p className="gd-gate-h">✨ Tsunagi has spotted something!</p>
    <p className="gd-gate-ev"><b>{icon} “{no} {san} — {en}”</b></p>
    <p className="u-small">{gd.patternName} · {n > 0 ? `${n}/${N} clues found` : `${N} clues to find`}</p>
    <div className="u-row"><button className="u-btn u-main gd-explore" onClick={e => { e.stopPropagation(); onExplore(); }}>🔍 {n > 0 ? 'Keep exploring' : 'Explore this position'}</button>
      {onReplay && <button className="u-btn" onClick={e => { e.stopPropagation(); onReplay(); }}>▶ Replay this section</button>}</div>
    {!done && <p className="u-small gd-lock">🔒 The replay continues after you find every clue.</p>}
  </div>;
}
