// @ts-nocheck -- UI over the ts-nocheck chess modules; checked by theatre.test.tsx and in Chromium
/* 🎭 The lesson player: one compiled lesson, one clock (MotionPlayer), one or two animated boards, Tsunagi, the caption,
   the playback controls and the student's questions.
   - ▶ ⏸ ◀ ▶ ⏮, a scrubber, speed 0.5×–2×, annotations on/off, 🔦 X-ray, 🔊 voice; Space / ← / → on the keyboard;
   - questions stop the clock: choose an answer, tap a square, or play the move on the board (tap the piece, then the
     square). A wrong move is played through the Radar engine to show the reply that refutes it — never a scolding;
     three hints, "Show me", then Continue. Answers are recorded for the Chess Mastery System by the theatre;
   - the end card shows the prediction results and offers Replay, a fresh start and "Have I really learned it?".
   - 🔍 discovery (Game Cinema): while a Guided Discovery is open, the SAME board slot is driven by the discovery's own
     temporary clock (hypothetical moves never touch this lesson's clock, which stays frozen where it was), the side
     panel shows the discovery, and the playback controls are put away. When it closes, the board repaints from the
     lesson clock — the exact actual-game position. A hold on the clock (beat.held) locks Play / Next. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Board, uci, sqName, sqIndex } from '../games/chess';
import { reviewMove, deckMoveOk } from '../games/coach';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { MotionPlayer, type Beat } from './motionEngine';
import { fenAt, playedAt, PHASES, type Compiled, type AskAt, type Reaction, type Phase } from './lessonScript';
const PH: Record<Phase, string> = { discover: '✨ Discover', observe: '👀 Observe', predict: '🤔 Predict', reveal: '🎬 Reveal', understand: '💡 Understand', practise: '🏋️ Practise', verify: '🧪 Verify' };
import { LessonBoard, type Extra } from './ChessLessonBoard';
import { TsunagiPresenter } from './TsunagiPresenter';
import { answerReaction } from './tsunagiReactions';
import { xrayView } from './dangerVision';
import { SPEEDS } from './motionConfig';

export type AskResult = { id: string; kind: string; ok: boolean; firstTry: boolean; tries: number; hints: number; shown: boolean; ms: number; skill?: string; fen: string };
type Props = {
  C: Compiled; title: string; icon?: string; sub?: string; flip?: boolean; boardTitles?: string[]; mode?: 'watch' | 'build';
  speed?: number; autoplay?: boolean; endNote?: string;
  onComplete?: (res: AskResult[]) => void; onProve?: () => void; proveLabel?: string; onExit: () => void; exitLabel?: string; extraEnd?: any;
  /** 🎬 Game Cinema extras (all optional; the theatre's lessons keep the defaults):
      showPhases = the Discover…Verify strip · allowHints = hint button (false: "Replay without hints")
      controlsExtra / footer = extra UI drawn on every beat · boardBadge = a label above a board at time t
      ("actual game" / "hypothetical line") · onPlayer = the lesson clock, for outside navigation (timeline) */
  showPhases?: boolean; allowHints?: boolean; controlsExtra?: (p: MotionPlayer, b: Beat) => any; footer?: (p: MotionPlayer, b: Beat) => any;
  boardBadge?: (board: number, t: number) => any; onPlayer?: (p: MotionPlayer) => void;
  /** drawn in the presenter area under Tsunagi's bubble (the cinema's "Tsunagi has spotted something!" card) */
  sideExtra?: (p: MotionPlayer, b: Beat) => any;
  /** a Guided Discovery takes over board 0 and the side panel (see GuidedDiscoveryMode.tsx) */
  discovery?: DiscoveryTakeover | null;
};
export type DiscoveryTakeover = { player: MotionPlayer; extra: Extra; onTap?: (s: number) => void; side: any; badge?: any; label?: string };

const emph = (text: string, keys?: string[]) => {
  if (!keys || !keys.length) return text;
  const re = new RegExp(`(${keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  return text.split(re).map((part, i) => (keys.includes(part) ? <b key={i} className="lt-key">{part}</b> : part));
};

export function ChessLessonPlayer({ C, title, icon = '🎭', sub, flip = false, boardTitles = [], mode = 'watch', speed = 1, autoplay = true, endNote, onComplete, onProve, proveLabel = '🧪 Have I really learned it?', onExit, exitLabel = '⬅ Lessons', extraEnd, showPhases = true, allowHints = true, controlsExtra, footer, boardBadge, onPlayer, sideExtra, discovery = null }: Props) {
  const player = useMemo(() => new MotionPlayer(C, { speed }), [C]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => player.destroy(), [player]);
  useEffect(() => { if (onPlayer) onPlayer(player); }, [player]); // eslint-disable-line react-hooks/exhaustive-deps
  const [beat, setBeat] = useState<Beat>(() => player.beat());
  useLayoutEffect(() => player.onBeat(setBeat), [player]);
  useEffect(() => { if (autoplay) { const t = setTimeout(() => player.play(), 350); return () => clearTimeout(t); } return undefined; }, [player, autoplay]);
  const [ann, setAnn] = useState(true); const [xray, setXray] = useState(false); const [voice, setVoice] = useState(false);
  const results = useRef<Map<string, AskResult>>(new Map()); const reported = useRef(false); const notes = useRef<Map<string, string>>(new Map());
  const [override, setOverride] = useState<{ r: Reaction; t0: number } | null>(null);
  /* the question being answered */
  const W: AskAt | null = beat.waiting;
  const [q, setQ] = useState<{ id: string; tries: number; hints: number; wrong: string; picked: number[]; sel: number | null; done: '' | 'ok' | 'shown'; note: string; arrows: any[]; t0: number; taps: number[] }>({ id: '', tries: 0, hints: 0, wrong: '', picked: [], sel: null, done: '', note: '', arrows: [], t0: 0, taps: [] });
  useEffect(() => { if (W && q.id !== W.ask.id) { setQ({ id: W.ask.id, tries: 0, hints: 0, wrong: '', picked: [], sel: null, done: '', note: '', arrows: [], t0: Date.now(), taps: [] }); setOverride(null); } }, [W]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!W) setOverride(null); }, [beat.caption]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!W || q.done) return undefined; const t = setTimeout(() => react('think'), 7000); return () => clearTimeout(t); }, [W, q.done, q.tries, q.hints, q.sel]); // eslint-disable-line react-hooks/exhaustive-deps
  /* keep the current step chip visible on narrow screens (scrolls the strip only, never the page) */
  const phaseBar = useRef<HTMLOListElement | null>(null);
  useEffect(() => { const ol = phaseBar.current; const on = ol && ol.querySelector<HTMLElement>('li.on'); if (ol && on) ol.scrollLeft = Math.max(0, on.offsetLeft - ol.clientWidth / 2 + on.clientWidth / 2); }, [beat.phase, beat.ended, W]);
  const caption = beat.caption >= 0 ? C.captions[beat.caption] : null;
  const answered = caption && caption.ask && !W && notes.current.get(caption.ask);
  useEffect(() => { if (voice && caption) say(caption.text); }, [beat.caption, voice]); // eslint-disable-line react-hooks/exhaustive-deps
  /* the end */
  useEffect(() => { if (beat.ended && !reported.current) { reported.current = true; sfx.win(); if (onComplete) onComplete([...results.current.values()]); } }, [beat.ended]); // eslint-disable-line react-hooks/exhaustive-deps

  const react = (r: Reaction) => setOverride({ r, t0: player.t });
  const record = (ok: boolean, shown: boolean) => {
    if (!W) return; const a = W.ask;
    results.current.set(a.id, { id: a.id, kind: a.kind, ok, firstTry: ok && q.tries === 0 && q.hints === 0, tries: q.tries + 1, hints: q.hints, shown, ms: Date.now() - q.t0, skill: a.skill, fen: W.fen });
  };
  const right = (note: string) => { record(true, false); setQ(x => ({ ...x, done: 'ok', note, wrong: '' })); react(answerReaction(true, q.tries === 0 && q.hints === 0)); sfx.good(); };
  /* a wrong answer: say what the student probably thought and why it fails, show the next hint, let them try again.
     The solution is never shown automatically; "Show me" unlocks only after a real try (or all hints). */
  const wrong = (why: string, extra: any = {}) => { const n = W && allowHints ? Math.min(W.ask.hints.length, q.tries + 1) : 0; setQ(x => ({ ...x, tries: x.tries + 1, hints: Math.max(x.hints, n), wrong: why, ...extra })); react('comfort'); sfx.bad(); };
  const showMe = () => {
    if (!W) return; record(false, true); const a = W.ask; let note = '';
    if (a.kind === 'move') { const B = new Board(W.fen); const m = B.moves().find(x => uci(x) === a.sol[0]); note = m ? `The move: ${B.san(m)}.` : ''; setQ(x => ({ ...x, done: 'shown', note, arrows: m ? [{ from: m.from, to: m.to, color: 'green' }] : [], sel: null })); }
    else if (a.kind === 'square') { note = `The answer: ${a.sol.join(', ')}.`; setQ(x => ({ ...x, done: 'shown', note })); }
    else { const c = a.choices.find(x => x.ok); note = c ? `${c.label} — ${c.why}` : ''; setQ(x => ({ ...x, done: 'shown', note })); }
    react('explain');
  };
  const goOn = () => { if (!W) return; notes.current.set(W.ask.id, (q.done === 'ok' ? '✅ ' : '👀 ') + q.note); setQ(x => ({ ...x, id: '' })); player.answer(W.ask.id); };
  const hint = () => { if (!W || q.done) return; const n = Math.min(W.ask.hints.length, q.hints + 1); setQ(x => ({ ...x, hints: n })); react(n >= Math.min(2, W.ask.hints.length) && (W.ask.hintSq || []).length ? 'point' : 'think'); sfx.tick && sfx.tick(); };
  const choose = (i: number) => { if (!W || q.done) return; const c = W.ask.choices[i]; if (c.ok) right(c.why); else wrong(c.why, { picked: [...q.picked, i] }); };
  const tap = (s: number) => {
    if (!W || q.done) return; const a = W.ask;
    if (a.kind === 'square') {
      const want = a.sol.map(sqIndex);
      if (a.all) { const taps = q.taps.includes(s) ? q.taps.filter(x => x !== s) : [...q.taps, s]; setQ(x => ({ ...x, taps })); if (want.every(w => taps.includes(w)) && taps.length === want.length) right(a.ok || 'Yes!'); return; }
      if (want.includes(s)) right(a.ok || `Yes — ${sqName(s)}.`); else wrong(`Not ${sqName(s)}. ${(a.wrong && a.wrong[sqName(s)]) || a.nope || 'Look again at what is attacked.'}`, { taps: [s] });
      return;
    }
    if (a.kind !== 'move') return;
    const B = new Board(W.fen); const legal = B.moves();
    if (q.sel !== null) {
      const m = legal.find(x => x.from === q.sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q'));
      if (m) {
        const u = uci(m); const san = B.san(m);
        if (a.sol.includes(u)) { const main = a.sol[0]; const mm = legal.find(x => uci(x) === main); right(a.ok || (u === main ? `Yes — ${san}!` : `${san} works too! In this lesson we follow ${mm ? B.san(mm) : main}.`)); setQ(x => ({ ...x, sel: null, arrows: [{ from: m.from, to: m.to, color: 'green' }] })); return; }
        if (a.grade === 'engine') { const g = deckMoveOk(W.fen, m); if (g.ok) { right(`${san} is a good move too (Radar engine).`); setQ(x => ({ ...x, sel: null })); return; } }
        const rev = reviewMove(W.fen, m); const arrows = [{ from: m.from, to: m.to, color: 'red' }]; if (rev.reply) arrows.push({ from: rev.reply.from, to: rev.reply.to, color: 'orange', dash: true });
        const fact = rev.reply && (rev.label === 'mistake' || rev.label === 'blunder') ? `After ${san}, the Radar engine’s best reply is ${rev.replySan}.` : '';
        const why = `${(a.wrong && a.wrong[u]) || a.nope || `${san} is not the idea of this position.`}${fact ? ' ' + fact : ''}`;
        wrong(why, { sel: null, arrows }); return;
      }
    }
    setQ(x => ({ ...x, sel: legal.some(m => m.from === s) ? s : null, arrows: x.wrong ? x.arrows : [] }));
  };
  /* the board extras: hints, the answer, the student's selection, X-ray */
  const extraFor = (b: number) => {
    const hi: Record<number, string[]> = {}; let arrows: any[] = []; let ghost: number[] = []; const marks: Record<number, string> = {};
    if (W && W.board === b) {
      const a = W.ask; const showSq = q.hints >= Math.min(2, a.hints.length);
      if (showSq && !q.done) (a.hintSq || []).forEach(s => { hi[sqIndex(s)] = ['blue']; });
      if (a.kind === 'square') { q.taps.forEach(s => { hi[s] = [q.done === 'ok' ? 'green' : a.sol.map(sqIndex).includes(s) ? 'green' : 'red']; }); if (q.done === 'shown') a.sol.forEach(s => { hi[sqIndex(s)] = ['green']; }); }
      arrows = q.arrows.slice();
    }
    if (xray) { const X = xrayView(fenAt(C, b, beat.t)); arrows = arrows.concat(X.arrows); ghost = X.ghost; }
    return { hi, arrows, ghost, marks };
  };
  const dotsFor = (b: number) => { if (!W || W.board !== b || W.ask.kind !== 'move' || q.sel === null || q.done) return []; const B = new Board(W.fen); return B.moves().filter(m => m.from === q.sel).map(m => m.to); };
  /* the scrubber follows the clock without re-rendering */
  const range = useRef<HTMLInputElement | null>(null);
  useLayoutEffect(() => {
    const r = range.current; let dragging = false;
    /* native listeners: the frame painter sets the slider's value 60× a second, which hides user input from React's onChange */
    const onInput = () => { if (!r) return; dragging = true; player.pause(); player.seek(+r.value); };
    const onEnd = () => { dragging = false; if (r) r.value = String(Math.round(player.t)); }; /* a hold or a question may have stopped the clock before the finger */
    if (r) { r.addEventListener('input', onInput); r.addEventListener('change', onEnd); r.addEventListener('pointerup', onEnd); }
    const off = player.onFrame(fr => { if (r && !dragging) r.value = String(Math.round(fr.t)); });
    return () => { off(); if (r) { r.removeEventListener('input', onInput); r.removeEventListener('change', onEnd); r.removeEventListener('pointerup', onEnd); } };
  }, [player, !!discovery]); // eslint-disable-line react-hooks/exhaustive-deps
  const onKey = (e: any) => { if (discovery) return; if (e.target && /input|button|select|textarea/i.test(e.target.tagName) && e.key !== ' ') return; if (e.key === ' ') { e.preventDefault(); if (!W) player.toggle(); } else if (e.key === 'ArrowRight') player.next(); else if (e.key === 'ArrowLeft') player.prev(); };
  const asked = [...results.current.values()]; const ok1 = asked.filter(r => r.firstTry).length;
  const playedNow = playedAt(C, 0, beat.t);
  const two = C.boards > 1;
  return (
    <div className={'lt-wrap' + (two ? ' two' : '') + (discovery ? ' gd-on' : '') + (beat.held ? ' gd-held' : '')} onKeyDown={onKey} tabIndex={-1}>
      <div className="lt-head"><button className="u-btn lt-x" onClick={onExit} aria-label="Back">⬅</button><h3>{icon} {title}</h3>{sub && <span className="u-small">{sub}</span>}<span className="lt-step u-small" aria-live="off">Step {beat.step + (beat.ended ? 0 : 1)}/{beat.steps}</span></div>
      {showPhases && <ol className="lt-phases" aria-label="Lesson steps" ref={phaseBar}>{PHASES.map(p => { const cur = beat.ended ? 'verify' : W ? 'predict' : beat.phase; const i = PHASES.indexOf(p), c = PHASES.indexOf(cur as Phase); return <li key={p} className={p === cur ? 'on' : i < c ? 'done' : ''} aria-current={p === cur ? 'step' : undefined}>{PH[p]}</li>; })}</ol>}
      <div className="lt-stage">
        <div className="lt-boards">
          {Array.from({ length: C.boards }, (_, b) => <div key={b} className="lt-bcol">
            {boardTitles[b] && <p className={'lt-btitle b' + b}>{boardTitles[b]}</p>}
            {discovery && b === 0 ? discovery.badge : boardBadge && boardBadge(b, beat.t)}
            {discovery && b === 0
              ? <LessonBoard player={discovery.player} board={0} flip={flip} annotations onTap={discovery.onTap} sel={null} dots={[]} extra={discovery.extra} label={discovery.label || 'Lesson board'} />
              : <LessonBoard player={player} board={b} flip={flip} annotations={ann} onTap={W && W.board === b && !q.done ? tap : undefined} sel={W && W.board === b ? q.sel : null} dots={dotsFor(b)} extra={extraFor(b)} label={two ? `${boardTitles[b] || 'Board ' + (b + 1)}` : 'Lesson board'} />}
          </div>)}
          {!two && !discovery && playedNow.length > 0 && <p className="lt-moves u-small" aria-label="Moves so far">{playedNow.slice(-8).join(' · ')}</p>}
        </div>
        {discovery ? discovery.side : <aside className="lt-side">
          <div className="lt-presenter">
            <TsunagiPresenter player={player} override={override} size={two ? 96 : 118} />
            <div className="lt-bubble" aria-live="polite">
              {answered ? <p className="lt-cap">{answered}</p> : caption ? <p className="lt-cap">{emph(caption.text, caption.key)}</p> : <p className="lt-cap">▶ Press play to start.</p>}
              {caption && caption.ja && <p className="lt-ja" lang="ja">{caption.ja}</p>}
              <button className="rb-say" onClick={() => caption && say(caption.text)} aria-label="Listen">🔊</button>
            </div>
          </div>
          {sideExtra && sideExtra(player, beat)}
          {W && <div className={'lt-ask ' + (q.done ? 'done ' + q.done : q.wrong ? 'no' : '')} role="group" aria-label="Question">
            <p className="lt-ask-h">{mode === 'build' ? '🧱 Your move' : W.ask.kind === 'choice' ? '🤔 Predict' : W.ask.kind === 'square' ? '👆 Tap a square' : '♟️ Play the move on the board'}</p>
            {W.ask.kind === 'choice' && !q.done && <div className="lt-choices">{W.ask.choices.map((c, i) => <button key={i} className="u-btn" disabled={q.picked.includes(i)} onClick={() => choose(i)}>{c.label}</button>)}</div>}
            {W.ask.kind === 'move' && !q.done && <p className="u-small">{q.sel === null ? 'Tap one of your pieces, then the square it should go to.' : `Selected: ${sqName(q.sel)} — now tap the target square.`}</p>}
            {q.wrong && !q.done && <p className="lt-why no">💭 {q.wrong} <b>Try again.</b></p>}
            {q.hints > 0 && !q.done && <ul className="lt-hints">{W.ask.hints.slice(0, q.hints).map((h, i) => <li key={i}>💡 {h}</li>)}</ul>}
            {q.done && <p className={'lt-why ' + (q.done === 'ok' ? 'ok' : '')}>{q.done === 'ok' ? '✅ ' : '👀 '}{q.note}</p>}
            <div className="u-row">
              {!q.done && allowHints && <button className="u-btn" onClick={hint} disabled={q.hints >= W.ask.hints.length}>💡 Hint {q.hints}/{W.ask.hints.length}</button>}
              {!q.done && <button className="u-btn rb-skip" onClick={showMe} disabled={q.tries === 0 && (!allowHints || q.hints < W.ask.hints.length)} title={q.tries === 0 && (!allowHints || q.hints < W.ask.hints.length) ? 'Have a go first — a wrong try is fine.' : ''}>👀 Show me</button>}
              {q.done && <button className="u-btn u-main lt-go" onClick={goOn} autoFocus>Continue ▶</button>}
            </div>
          </div>}
          <div className="lt-controls" role="toolbar" aria-label="Playback">
            <button className="u-btn" onClick={() => player.restart()} aria-label="Restart" title="Restart">⏮</button>
            <button className="u-btn" onClick={() => player.prev()} aria-label="Previous step" title="Previous step">◀</button>
            <button className="u-btn u-main lt-play" onClick={() => player.toggle()} disabled={!!W || !!beat.held} aria-label={beat.held ? 'Play (locked until the clues are found)' : beat.playing ? 'Pause' : 'Play'}>{beat.held ? '🔒' : beat.playing ? '⏸' : beat.ended ? '🔁' : '▶'}</button>
            <button className="u-btn" onClick={() => player.next()} disabled={!!W || !!beat.held} aria-label="Next step" title="Next step">▶|</button>
            <label className="lt-speed">🐢<select value={beat.speed} onChange={e => player.setSpeed(+e.target.value)} aria-label="Speed">{SPEEDS.map(s => <option key={s} value={s}>{s}×</option>)}</select></label>
          </div>
          {controlsExtra && controlsExtra(player, beat)}
          <input ref={range} className="lt-range" type="range" min={0} max={Math.round(C.dur)} step={10} defaultValue={0} aria-label="Lesson position" />
          <div className="lt-toggles">
            <button className={'rb-tab' + (ann ? ' on' : '')} aria-pressed={ann} onClick={() => setAnn(a => !a)}>🏷️ Annotations</button>
            <button className={'rb-tab' + (xray ? ' on' : '')} aria-pressed={xray} onClick={() => setXray(a => !a)}>🔦 X-ray</button>
            <button className={'rb-tab' + (voice ? ' on' : '')} aria-pressed={voice} onClick={() => setVoice(a => !a)}>🔊 Voice</button>
          </div>
          {xray && <p className="u-small lt-note">🔦 X-ray shows the lines of every rook, bishop and queen, through the first piece in the way. It is a drawing — the rules do not change.</p>}
        </aside>}
      </div>
      {footer && footer(player, beat)}
      {beat.ended && <div className="rb-card lt-end">
        <h3>🏁 {mode === 'build' ? 'Combination built!' : 'Lesson complete'}</h3>
        {asked.length > 0 && <div className="rh-stats hc-stats"><div><b>{ok1}/{asked.length}</b><span>right first time</span></div><div><b>{asked.filter(r => r.ok).length}</b><span>solved</span></div><div><b>{asked.reduce((n, r) => n + r.hints, 0)}</b><span>hints</span></div></div>}
        <p className="u-small">{endNote || 'Watching a lesson is the first step, not mastery. Prove it on NEW positions without hints — that is what counts in 🏆 Chess Mastery.'}</p>
        {extraEnd}
        <div className="u-row">
          {onProve && <button className="u-btn u-main rb-big" onClick={onProve}>{proveLabel}</button>}
          <button className="u-btn" onClick={() => { player.restart(); player.play(); }}>🔁 {mode === 'build' ? 'Replay the whole combination' : 'Replay'}</button>
          <button className="u-btn" onClick={() => { results.current.clear(); reported.current = false; player.restart(true); player.play(); }}>↺ Start again</button>
          <button className="u-btn" onClick={onExit}>{exitLabel}</button>
        </div>
      </div>}
    </div>
  );
}
