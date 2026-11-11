// @ts-nocheck -- checked in Chromium by the Blunder Radar harness + radarRoots.test.ts
/* 🩺 🌳 🌌 Blunder Radar 2.0, Batch 3 screens.
   DiagnosisBox : the root cause of one mistake, every clue with its source, and "Yes, that's it / Not this".
   AltUniverse  : two boards side by side — the real game after the mistake, and the game after the best move.
                  Step both together, or explore the alternative yourself (legal moves only; the engine can answer).
   FamilyTree   : mistakes grouped by the chess concept underneath, as a tree you can open.
   RepeatNote   : during the replay, "you have made this mistake before".
   FilterBar    : colour / dates / time control / result. */
import { useEffect, useMemo, useState } from 'react';
import { Board, sqName, type Move } from './chess';
import { analyse } from './engine';
import { RadarBoard } from './RadarBoard';
import { parsePGN } from './pgn';
import { safeSet, buildRecords, recurring, serious, kindOf, KINDS, pgnOf } from './radarMemory';
import { findReflection } from './radarReflect';
import { diagnose, patchRec, confirmRoot, rejectRoot, familyTree, altLines, playLine, myEval, ROOTS, SRC_ICON, CONCEPTS, SPEEDS, type RootId, type Filter } from './radarRoots';

const fmt = (cp: number | null) => (cp === null ? '—' : Math.abs(cp) > 90000 ? (cp > 0 ? 'you mate' : 'you are mated') : (cp > 0 ? '+' : '') + (cp / 100).toFixed(1));
const mvTxt = (r: any) => `${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san}`;

/* ---------------- 🩺 diagnosis ---------------- */
export function DiagnosisBox({ K, store, rec, onChange }: { K: (k: string) => string; store: any; rec: any; onChange?: (r: any) => void }) {
  const [r, setR] = useState(rec); useEffect(() => setR(rec), [rec.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const D = useMemo(() => { const all = store.get(K('mistakes'), []); return diagnose(r, { reflection: findReflection(store, K('mirror'), r.gid), history: all, deck: store.get(K('deck'), []) }); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const [pick, setPick] = useState(false); const [msg, setMsg] = useState('');
  const save = (next: any) => { const list = store.get(K('mistakes'), []); const ok = safeSet(store, K('mistakes'), patchRec(list, next.id, () => next)).ok; setR(next); setMsg(ok ? '✅ Saved. The coach will use this for your next diagnoses.' : '⚠️ Could not save (device storage full).'); if (onChange) onChange(next); };
  return (
    <div className="rt-diag">
      <p className="rt-diag-h">🩺 <b>Root cause</b> <span lang="ja" className="u-small">原因</span></p>
      <p className={D.uncertain ? 'rt-unsure' : 'rt-sure'}>{D.text}</p>
      {D.hyps.slice(0, 3).map(h => (
        <details key={h.id} className="rt-hyp" open={h === D.top && !D.uncertain}>
          <summary><b>{ROOTS[h.id].icon} {ROOTS[h.id].en}</b> <span className={'rt-conf ' + h.conf}>{h.conf}</span>{r.rootYou === h.id ? ' · 🙋 you confirmed' : ''}</summary>
          <p className="u-small">{ROOTS[h.id].what}</p>
          <ul className="rt-ev">{h.for.map((e, i) => <li key={'f' + i}>{SRC_ICON[e.src]} {e.text}</li>)}{h.against.map((e, i) => <li key={'a' + i} className="against">✖ {SRC_ICON[e.src]} {e.text}</li>)}</ul>
          <p className="u-small">👉 {ROOTS[h.id].fix}</p>
          <div className="u-row rt-yn"><button className={'u-btn' + (r.rootYou === h.id ? ' rm-on' : '')} onClick={() => save(confirmRoot(r, h.id))}>✅ Yes, that’s it</button><button className={'u-btn' + ((r.rootNo || []).includes(h.id) ? ' rm-on' : '')} onClick={() => save(rejectRoot(r, h.id))}>✖ Not this</button></div>
        </details>))}
      {!pick ? <button className="rm-link" onClick={() => setPick(true)}>It was something else…</button> :
        <div className="rb-chips">{(Object.keys(ROOTS) as RootId[]).filter(id => id !== 'time' || r.hasClock).map(id => <button key={id} className={'u-btn' + (r.rootYou === id ? ' rm-on' : '')} onClick={() => { save(confirmRoot(r, id)); setPick(false); }}>{ROOTS[id].icon} {ROOTS[id].en}</button>)}</div>}
      <p className="u-small">Sources: ♟️ position · 🪞 your Mirror answers · ⏱️ clock · 📚 your earlier games · 🔁 training · 🙋 you. “High” needs two different sources.</p>
      {msg && <p className="u-small" role="status">{msg}</p>}
    </div>
  );
}

/* ---------------- 🌌 the alternative universe ---------------- */
export function AltUniverse({ fen, played, next = [], best, onClose }: { fen: string; played: string; next?: string[]; best?: string; onClose: () => void }) {
  const me = new Board(fen).turn as 'w' | 'b';
  const [L, setL] = useState<any>(null); const [k, setK] = useState(1);
  useEffect(() => { const t = setTimeout(() => { try { setL(altLines(fen, played, next, best)); } catch { setL({ actual: playLine(fen, [played, ...next], 8), alt: [], evalActual: null, evalAlt: null, note: 'The engine could not build the other line.' }); } }, 40); return () => clearTimeout(t); }, [fen, played]); // eslint-disable-line react-hooks/exhaustive-deps
  /* explore: my own moves from the alternative position */
  const [exp, setExp] = useState<{ fen: string; san: string }[] | null>(null); const [sel, setSel] = useState<number | null>(null); const [auto, setAuto] = useState(true); const [ev, setEv] = useState<number | null>(null); const [busy, setBusy] = useState(false);
  if (!L) return <div className="rb-why" role="dialog" aria-label="Alternative universe"><div className="rb-card u-center"><p role="status">🌌 Building the two universes (legal moves, engine-checked)…</p><button className="u-btn" onClick={onClose}>✖ Close</button></div></div>;
  const max = Math.max(L.actual.length, L.alt.length) - 1; const at = (line: any[]) => line[Math.min(k, line.length - 1)];
  const A = at(L.actual), Bp = L.alt.length ? at(L.alt) : null; const flip = me === 'b';
  const cur = exp ? exp[exp.length - 1] : null; const XB = cur ? new Board(cur.fen) : null;
  const legal: Move[] = XB ? XB.moves() : []; const dots = sel !== null ? legal.filter(m => m.from === sel).map(m => m.to) : [];
  const tap = (s: number) => {
    if (!XB || busy) return;
    if (sel !== null) { const m = legal.filter(x => x.from === sel && x.to === s); if (m.length) { const mv = m.find(x => !x.promo || x.promo.toLowerCase() === 'q') || m[0]; const B2 = new Board(cur!.fen); const san = B2.san(mv); B2.make(mv); const out = [...exp!, { fen: B2.fen(), san }]; setSel(null); setExp(out); setBusy(true);
        setTimeout(() => { let o = out; if (auto && B2.moves().length) { const r = analyse(B2.fen(), { maxDepth: 4, ms: 300 }); if (r.best) { const B3 = new Board(B2.fen()); const s3 = B3.san(r.best); B3.make(r.best); o = [...out, { fen: B3.fen(), san: s3 }]; setExp(o); } } setEv(myEval(o[o.length - 1].fen, me)); setBusy(false); }, 30); return; } }
    const p = XB.b[s]; setSel(p && (p === p.toUpperCase()) === (XB.turn === 'w') ? s : null);
  };
  const sanLine = (line: any[]) => line.slice(1, k + 1).map((x: any) => x.san).join(' ');
  return (
    <div className="rb-why rt-alt" role="dialog" aria-label="Alternative universe">
      <div className="rb-card">
        <h3>🌌 The Alternative Universe <span lang="ja" className="u-small">もう一つの世界</span></h3>
        {!exp && <>
          <div className="rt-two">
            <div><p className="rt-lab bad">A · the game <b>{played}</b></p><RadarBoard board={new Board(A.fen).b} flip={flip} small last={A.mv ? { from: A.mv.from, to: A.mv.to } : null} label="The real game" /><p className="u-small rt-line">{sanLine(L.actual) || '—'}</p></div>
            <div><p className="rt-lab good">B · the best move <b>{L.alt[1] ? L.alt[1].san : '?'}</b></p>{Bp ? <RadarBoard board={new Board(Bp.fen).b} flip={flip} small last={Bp.mv ? { from: Bp.mv.from, to: Bp.mv.to } : null} label="The alternative" /> : <p>—</p>}<p className="u-small rt-line">{sanLine(L.alt) || '—'}</p></div>
          </div>
          <label className="rt-slider">Half-move {k} of {max}<input type="range" min={1} max={Math.max(1, max)} value={k} onChange={e => setK(+e.target.value)} /></label>
          <div className="u-row"><button className="u-btn" aria-label="Back one half-move" onClick={() => setK(x => Math.max(1, x - 1))} disabled={k <= 1}>◀</button><button className="u-btn" aria-label="Forward one half-move" onClick={() => setK(x => Math.min(max, x + 1))} disabled={k >= max}>▶</button></div>
          <p className="rt-evals">After {L.at} half-move{L.at === 1 ? '' : 's'} in both, your view: <b className="c-red">A {fmt(L.evalActual)}</b> · <b className="c-green">B {fmt(L.evalAlt)}</b></p>
          <p className="u-small">{L.note} Line A is the real game; line B is the engine’s choice for both sides, each move checked for legality. The small engine looks 4–5 half-moves ahead.</p>
          {Bp && <div className="u-row"><button className="u-btn u-main" onClick={() => { setExp([{ fen: Bp.fen, san: '' }]); setEv(myEval(Bp.fen, me)); }}>🧭 Explore universe B myself</button></div>}
        </>}
        {exp && XB && <>
          <p className="u-small">Your moves from universe B (half-move {k}). Tap a piece, then a square. {XB.turn === me ? 'Your move.' : 'Their move.'}</p>
          <div className="rt-explore"><RadarBoard board={XB.b} flip={flip} sel={sel} dots={dots} onTap={tap} label="Explore" /></div>
          <p className="rt-line">{exp.slice(1).map(x => x.san).join(' ') || '—'} {busy ? ' · 🤔' : ''}</p>
          <p className="rt-evals">Your view now: <b>{fmt(ev)}</b>{!legal.length ? (XB.inCheck() ? ' · checkmate' : ' · stalemate') : ''}</p>
          <label className="rh-check"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> The engine answers my moves</label>
          <div className="u-row"><button className="u-btn" disabled={exp.length < 2 || busy} onClick={() => { const o = exp.slice(0, auto && exp.length > 2 ? -2 : -1); setExp(o); setEv(myEval(o[o.length - 1].fen, me)); setSel(null); }}>↩ Undo</button><button className="u-btn" onClick={() => { setExp(null); setSel(null); }}>⬅ Back to A | B</button></div>
        </>}
        <div className="u-row"><button className="u-btn" onClick={onClose}>✖ Close</button></div>
      </div>
    </div>
  );
}

/* ---------------- 🔁 during the replay ---------------- */
export function RepeatNote({ K, store, game, ply, rev, you, gid }: { K: (k: string) => string; store: any; game: any; ply: number; rev: any; you: 'w' | 'b'; gid: string }) {
  const R = useMemo(() => {
    if (!rev || !['inaccuracy', 'mistake', 'blunder'].includes(rev.label)) return null;
    try { const rec = buildRecords(game, you, { [ply]: rev }, gid, '', '')[0]; if (!rec || !serious(rec)) return null; const X = recurring(rec, store.get(K('mistakes'), [])); return X.status === 'repeated' || X.status === 'once' ? { X, rec } : null; } catch { return null; }
  }, [ply, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!R) return null; const dates = [...new Set(R.X.prior.map((h: any) => h.gameDate || h.date))].slice(0, 4).join(', ');
  return <div className={'rt-repeat ' + R.X.status} role="note"><b>{R.X.status === 'repeated' ? '🔁 You have made this mistake before' : '👀 Seen once before'}</b><br />{R.X.text} <span className="u-small">({dates})</span><br /><span className="u-small">Rule: {KINDS[kindOf(R.rec)].rule}</span></div>;
}

/* ---------------- 🎛️ filters ---------------- */
export function FilterBar({ f, setF, compact }: { f: Filter; setF: (f: Filter) => void; compact?: boolean }) {
  const on = !!(f.color || f.from || f.to || f.speed || f.result); const [open, setOpen] = useState(!compact || on); // stays open while you change the filters
  return (
    <details className="rb-filters rt-filters" open={open} onToggle={e => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary>🎛️ Filters {on ? '(on)' : ''}</summary>
      <div className="rb-fgrid">
        <label>Colour<select value={f.color || ''} onChange={e => setF({ ...f, color: e.target.value as any })}><option value="">Both</option><option value="w">⚪ White</option><option value="b">⚫ Black</option></select></label>
        <label>Result<select value={f.result || ''} onChange={e => setF({ ...f, result: e.target.value as any })}><option value="">All</option><option value="win">Wins</option><option value="loss">Losses</option><option value="draw">Draws</option></select></label>
        <label>Time control<select value={f.speed || ''} onChange={e => setF({ ...f, speed: e.target.value as any })}><option value="">All</option>{SPEEDS.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
        <label>From<input type="date" value={(f.from || '').replace(/\./g, '-')} onChange={e => setF({ ...f, from: e.target.value })} /></label>
        <label>To<input type="date" value={(f.to || '').replace(/\./g, '-')} onChange={e => setF({ ...f, to: e.target.value })} /></label>
      </div>
      {on && <button className="u-btn" onClick={() => setF({})}>✖ Clear filters</button>}
    </details>
  );
}

/* ---------------- 🌳 the family tree ---------------- */
export function FamilyTree({ K, store, onBack }: { K: (k: string) => string; store: any; onBack: () => void }) {
  const recs = useMemo(() => store.get(K('mistakes'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const archive = useMemo(() => store.get(K('archive'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const T = useMemo(() => familyTree(recs), [recs]); const [open, setOpen] = useState<string | null>(T[0] ? T[0].id : null); const [leaf, setLeaf] = useState<string | null>(null); const [alt, setAlt] = useState<any>(null); const [diag, setDiag] = useState<string | null>(null);
  const openAlt = (r: any) => { const a = archive.find((x: any) => x.id === r.gid); let next: string[] = []; if (a) { const g = parsePGN(pgnOf(a))[0]; if (g) next = g.plies.slice(r.ply + 1, r.ply + 9).map((p: any) => p.san); } else if (r.replySan) next = [r.replySan]; setAlt({ fen: r.fen, played: r.san, next, best: r.bestSan }); };
  return (
    <div className="rb-wrap rt-tree">
      <div className="rb-hero"><h2>🌳 Mistake family tree</h2><p className="rb-sub">Different mistakes, one idea underneath <span lang="ja">ミスの家系図</span></p></div>
      {!T.length && <div className="rb-card"><p>No serious mistakes saved yet. Review or batch-analyse some games first.</p></div>}
      {T.map(n => { const C = CONCEPTS[n.id]; const isOpen = open === n.id; return (
        <div key={n.id} className={'rt-node' + (n.underlying ? ' under' : '')}>
          <button className="rt-root" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : n.id)}><span className="rt-ic">{C.icon}</span><span><b>{C.en}</b> <span lang="ja" className="u-small">{C.ja}</span><br /><span className="u-small">{n.n} mistake{n.n === 1 ? '' : 's'} in {n.games} game{n.games === 1 ? '' : 's'}</span></span>{n.underlying && <span className="rt-flag">underlying weakness</span>}</button>
          {isOpen && <div className="rt-branch">
            <p className={n.underlying ? 'rt-sure' : 'u-small'}>{n.text}</p>
            <p className="rt-principle">💡 <b>The principle:</b> {C.principle}</p>
            <p className="u-small">Why these belong together: {C.why}</p>
            <ul className="rt-subs">{n.subs.map(s => <li key={s.id}><p className="rt-sub"><b>{s.name}</b> <span className="u-small">· {s.n} in {s.games} game{s.games === 1 ? '' : 's'}</span></p>
              <ul className="rt-leaves">{s.leaves.map(l => { const id = n.id + s.id + l.name; return <li key={l.name}><button className="rh-row" aria-expanded={leaf === id} onClick={() => setLeaf(leaf === id ? null : id)}><span>{l.name}</span><span className="u-small">{l.recs.length}× · {l.games} game{l.games === 1 ? '' : 's'}</span></button>
                {leaf === id && <div className="rt-cases">{l.recs.slice(0, 6).map((r: any) => <div key={r.id} className="rt-case"><div className="rh-mini"><RadarBoard board={new Board(r.fen).b} flip={r.color === 'b'} small label={'Before ' + r.san} /></div><div><p className="u-small"><b>{mvTxt(r)}</b> · {r.label} · {r.gameDate || r.date}<br />{r.hev || r.lesson}</p><div className="u-row"><button className="u-btn" onClick={() => openAlt(r)}>🌌 Other universe</button><button className="u-btn" onClick={() => setDiag(diag === r.id ? null : r.id)}>🩺 Cause</button></div>{diag === r.id && <DiagnosisBox K={K} store={store} rec={r} />}</div></div>)}</div>}</li>; })}</ul></li>)}</ul>
          </div>}
        </div>); })}
      <p className="u-small">The groups are fixed chess definitions (a fork and a discovered attack are both “two threats at once”), not guesses from your data. “Underlying weakness” needs 3+ games and 2+ different forms of the same idea.</p>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
      {alt && <AltUniverse {...alt} onClose={() => setAlt(null)} />}
    </div>
  );
}
export { sqName };
