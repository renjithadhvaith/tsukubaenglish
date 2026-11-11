// @ts-nocheck -- checked in Chromium by the Blunder Radar harness; strict index-signature style skipped like the other game files
/* 📈 Blunder Radar mistake dashboard (Nov 2026, Batch B): what goes wrong most, where, and when — with filters. */
import { useMemo, useState } from 'react';
import { PatternList } from './RadarHonest';
import { LABEL_INFO, patternLines, type Stats } from './coach';
import { CATS, dashboard, applyFilters, filterOptions, type Rec, type Filters } from './radarStats';
import { motifShape } from './dangerMap';
import { ShapesGuide } from './RadarMap';
import { WHY, topShape } from './radarTrain';
import { SHAPES } from './dangerMap';

const FILTERS: { k: keyof Filters; label: string; name: (v: string) => string }[] = [
  { k: 'color', label: 'Color', name: v => (v === 'w' ? '⚪ White' : '⚫ Black') },
  { k: 'opening', label: 'Opening', name: v => v },
  { k: 'tc', label: 'Time control', name: v => v },
  { k: 'result', label: 'Result', name: v => ({ win: '🏆 Win', loss: '😢 Loss', draw: '🤝 Draw' } as any)[v] || v },
  { k: 'cat', label: 'Mistake type', name: v => (CATS[v] ? `${CATS[v].icon} ${CATS[v].en}` : v) },
  { k: 'motif', label: 'Shape (motif)', name: v => motifShape(v) },
  { k: 'phase', label: 'Phase', name: v => v },
];
const SIT: Record<string, string> = { winning: '😀 when winning', balanced: '😐 in balanced positions', losing: '😟 when losing' };

export function RadarDash({ K, store, stats, onBack, onReset, onDrill }: { K: (k: string) => string; store: any; stats: Stats; onBack: () => void; onReset: () => void; onDrill?: (s: any) => void }) {
  const all: Rec[] = useMemo(() => store.get(K('mistakes'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [f, setF] = useState<Filters>({}); const [more, setMore] = useState(false);
  const recs = applyFilters(all, f); const D = dashboard(recs); const nGames = new Set(recs.map(r => r.gid)).size;
  const streak = store.get(K('streak'), { cur: 0, best: 0 });
  const tot = (Object.values(stats.labels) as number[]).reduce((a, b) => a + b, 0) || 1;
  const top = (l: [string, number][], name = (v: string) => v) => (l.length ? `${name(l[0][0])} (${l[0][1]})` : '—');
  const bars = (l: [string, number][], name: (v: string) => string, onPick?: (v: string) => void) => { const mx = l.length ? l[0][1] : 1; return <ul className="rb-bars">{l.slice(0, 8).map(([v, n]) => <li key={v}><button className="rb-barbtn" onClick={onPick ? () => onPick(v) : undefined} disabled={!onPick}><span className="rb-barname">{name(v)}</span><span className="rb-bar"><i style={{ width: Math.max(6, Math.round(100 * n / mx)) + '%' }} /></span><b>{n}</b></button></li>)}</ul>; };
  const active = Object.values(f).some(Boolean);
  return (
    <div className="rb-wrap rb-dash">
      <h3 className="u-center">📈 My mistake dashboard <span lang="ja" className="u-small">ミスの分析</span></h3>
      <p className="u-center u-small">{stats.games} game{stats.games === 1 ? "" : "s"} reviewed · {stats.moves} moves · 🛡️ {stats.saves} radar saves · 🔥 checklist streak {streak.cur} (best {streak.best})</p>
      <div className="rb-sum">{(['blunder', 'mistake', 'inaccuracy', 'good', 'best'] as const).map(l => <div key={l} style={{ borderColor: LABEL_INFO[l].color }}><b>{Math.round(100 * (stats.labels[l] || 0) / tot)}%</b><span>{LABEL_INFO[l].icon} {LABEL_INFO[l].en}</span></div>)}</div>
      {!all.length ? <p className="u-center">Review a game to fill your dashboard. <span lang="ja">ゲームをふりかえるとここに出るよ。</span></p> : <>
        <details className="rb-filters" open={active}>
          <summary>🔎 Filters {active ? `(${Object.values(f).filter(Boolean).length} on)` : ''}</summary>
          <div className="rb-fgrid">{FILTERS.map(F => { const opts = filterOptions(all, F.k as any); return <label key={F.k}>{F.label}<select value={f[F.k] || ''} onChange={e => setF(x => ({ ...x, [F.k]: e.target.value }))}><option value="">All</option>{opts.map(o => <option key={o} value={o}>{F.name(o)}</option>)}</select></label>; })}</div>
          {active && <button className="u-btn" onClick={() => setF({})}>✖ Clear filters</button>}
        </details>
        {D.summary && <p className="rb-coach-sum">🗣️ {D.summary}</p>}
        <p className="u-center u-small">{D.n} mistakes in {nGames} game{nGames === 1 ? '' : 's'}{active ? ' (filtered)' : ''}</p>
        {D.n > 0 && <>
          <div className="rb-tiles">
            <div><span>Most common mistake</span><b>{top(D.cats, v => `${CATS[v].icon} ${CATS[v].en}`)}</b></div>
            <div><span>Most common shape</span><b>{top(D.motifs, motifShape)}</b></div>
            <div><span>Game phase</span><b>{top(D.phases)}</b></div>
            <div><span>Piece most often lost</span><b>{top(D.pieces)}</b></div>
            <div><span>Board area</span><b>{top(D.areas)}</b></div>
            <div><span>Mistakes happen most</span><b>{D.situations.length ? SIT[D.situations[0][0]] : '—'}</b></div>
            <div><span>⏰ In time trouble</span><b>{D.timeTroublePct}%</b></div>
            <div><span>Missed their threat vs. overrated my attack</span><b>{D.missed} : {D.overrated}</b></div>
          </div>
          <h4 className="rb-h">🏷️ Mistake types <span className="u-small">(tap to filter)</span></h4>
          {bars(D.cats, v => `${CATS[v].icon} ${CATS[v].en}`, v => setF(x => ({ ...x, cat: x.cat === v ? '' : v })))}
          {D.motifs.length > 0 && <><h4 className="rb-h">🧩 Shapes you missed</h4>{bars(D.motifs, motifShape, v => setF(x => ({ ...x, motif: x.motif === v ? '' : v })))}</>}
          {D.whys.length > 0 && <><h4 className="rb-h">🧠 Why I miss things</h4>{bars(D.whys, v => (WHY[v] ? `${WHY[v].icon} ${WHY[v].en}` : v))}{WHY[D.whys[0][0]] && <p className="u-small">➡️ {WHY[D.whys[0][0]].fix}</p>}</>}
          {(() => { const sh = topShape(recs); return sh && onDrill ? <div className="u-row"><button className="u-btn u-main" onClick={() => onDrill(sh)}>🧩 Drill my weakest shape: {SHAPES[sh].icon} {SHAPES[sh].name} ▶</button></div> : null; })()}
          <h4 className="rb-h">⏳ Phases and situations</h4>
          {bars([...D.phases, ...D.situations], v => SIT[v] || v)}
          {f.cat && CATS[f.cat] && <p className="rb-habit2">🔁 <b>Habit:</b> {CATS[f.cat].habit}</p>}
          <h4 className="rb-h">🗂️ The mistakes</h4>
          <ul className="rb-mlist">{recs.slice(0, more ? 60 : 8).map(r => <li key={r.id}><b>{r.moveNo}{r.ply % 2 ? '…' : '.'} {r.san}</b> <span className="rb-type">{CATS[r.cat].icon} {CATS[r.cat].en}</span>{r.why && WHY[r.why] ? <span className="rb-type">{WHY[r.why].icon} {WHY[r.why].en}</span> : null} <span className="u-small">{r.opening} · {r.date} · {r.phase}{r.timeTrouble ? ' · ⏰' : ''}</span><br /><span className="u-small">💡 {r.lesson}</span></li>)}</ul>
          {recs.length > 8 && <div className="u-row"><button className="u-btn" onClick={() => setMore(m => !m)}>{more ? '▲ Fewer' : `▼ Show all ${recs.length}`}</button></div>}
        </>}
      </>}
      <PatternList K={K} store={store} />
      <ShapesGuide />
      {patternLines(stats).length > 0 && <details className="rb-filters"><summary>📋 Older pattern list</summary><ul className="rb-facts">{patternLines(stats).map(l => <li key={l.type}><b>{l.text}</b> <span className="u-small">({l.n}×) <span lang="ja">{l.ja}</span></span></li>)}</ul></details>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button>{stats.games > 0 && <button className="u-btn" onClick={() => { if (window.confirm('Delete your Blunder Radar games, dashboard and cards on this device?')) onReset(); }}>🗑️ Reset</button>}</div>
    </div>
  );
}
