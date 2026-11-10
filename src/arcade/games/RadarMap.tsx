// @ts-nocheck -- checked in Chromium by the Blunder Radar harness; strict index-signature style skipped like the other game files
/* 🗺️ Danger Map UI (Nov 2026, v7): the one question, the layer bar (🔴 🟠 🟡 🟢 + 👓 X-ray), the item list and the shapes guide. */
import { useState } from 'react';
import { SHAPES, LAYERS, RATING, xrayLines, mapMarks, type DangerMap, type Item, type Layer, type Shape } from './dangerMap';

/** ❓ the single most important question before moving */
export function CoachQ({ D, focus, onFocus }: { D: DangerMap; focus: boolean; onFocus: () => void }) {
  const R = RATING[D.rating]; const S = D.shape ? SHAPES[D.shape] : null;
  return (
    <div className={'rb-coachq ' + D.rating} role="note">
      <p className="rb-coachq-h"><span className={'rb-rate ' + D.rating}>{R.icon} {R.en} <span lang="ja">{R.ja}</span></span>{S && <span className="rb-shape">{S.icon} {S.name}</span>}</p>
      <p className="rb-coachq-q">❓ {D.question}</p>
      {D.top && <button className={'u-btn rb-showme' + (focus ? ' on' : '')} onClick={onFocus}>{focus ? '🙈 Hide' : '🗺️ Show me on the board'}</button>}
    </div>
  );
}

/** the layer chips + x-ray glasses (each chip toggles; counts tell where to look) */
export function MapBar({ D, on, setOn, xray, setXray }: { D: DangerMap; on: Layer[]; setOn: (l: Layer[]) => void; xray: boolean; setXray: (v: boolean) => void }) {
  const count = (l: Layer) => D.items.filter(i => i.layer === l).length;
  const flip = (l: Layer) => setOn(on.includes(l) ? on.filter(x => x !== l) : [...on, l]);
  const all = on.length === 4;
  return (
    <div className="rb-mapbar" role="group" aria-label="Danger Map">
      <span className="rb-mapbar-h">🗺️ Danger Map</span>
      {(Object.keys(LAYERS) as Layer[]).map(l => <button key={l} className={'rb-layer ' + l + (on.includes(l) ? ' on' : '')} aria-pressed={on.includes(l)} onClick={() => flip(l)}>{LAYERS[l].icon} {LAYERS[l].en} <b>{count(l)}</b></button>)}
      <button className={'rb-layer xray' + (xray ? ' on' : '')} aria-pressed={xray} onClick={() => setXray(!xray)}>👓 X-ray</button>
      <button className="rb-layer all" onClick={() => setOn(all ? [] : ['red', 'orange', 'yellow', 'green'])}>{all ? '✖ Clear' : '👁️ All'}</button>
    </div>
  );
}

/** what the open layers mean, in words (max 3 per layer) */
export function MapList({ D, on, xray, fen }: { D: DangerMap; on: Layer[]; xray: boolean; fen: string }) {
  const X = xray ? xrayLines(fen) : null;
  if (!on.length && !X) return null;
  return (
    <div className="rb-maplist" aria-live="polite">
      {on.map(l => { const list = D.items.filter(i => i.layer === l).slice(0, 3);
        return <div key={l} className={'rb-mapgrp ' + l}><p><b>{LAYERS[l].icon} {LAYERS[l].en}</b> <span lang="ja" className="u-small">{LAYERS[l].ja}</span></p>
          {list.length ? <ul>{list.map((i, k) => <li key={k}><span className="rb-shape">{SHAPES[i.shape].icon} {SHAPES[i.shape].name}</span> {i.text}</li>)}</ul> : <p className="u-small">Nothing here 🙂</p>}</div>; })}
      {X && <div className="rb-mapgrp xray"><p><b>👓 X-ray lines</b> <span className="u-small">enemy lines that run through pieces to something valuable</span></p>{X.text.length ? <ul>{X.text.slice(0, 4).map((t, k) => <li key={k}>{t}</li>)}</ul> : <p className="u-small">No enemy line points at your king, queen, rook or a loose piece.</p>}</div>}
    </div>
  );
}

/** board marks for the open layers, the focused item and the x-ray */
export function overlay(D: DangerMap, on: Layer[], xray: boolean, focus: Item | null, fen: string) {
  const items = D.items.filter(i => on.includes(i.layer)); if (focus && !items.includes(focus)) items.push(focus);
  const M = mapMarks(items);
  if (xray) { const X = xrayLines(fen); M.arrows.push(...X.arrows); X.through.forEach(s => { (M.hi[s] = M.hi[s] || []).includes('xray') || M.hi[s].push('xray'); }); }
  return M;
}

/** 🧩 the shapes, name-free first (the real name is small) */
export function ShapesGuide({ only }: { only?: Shape[] }) {
  const [open, setOpen] = useState(false);
  const list = (only || ['double', 'stuck', 'lined', 'hidden', 'backdoor', 'hole', 'loose', 'overload']) as Shape[];
  return (
    <details className="rb-shapes" open={open} onToggle={(e: any) => setOpen(e.currentTarget.open)}>
      <summary>🧩 The shapes to look for <span lang="ja" className="u-small">さがす形</span></summary>
      <ul>{list.map(s => <li key={s}><b>{SHAPES[s].icon} {SHAPES[s].name}</b> <span className="u-small">({SHAPES[s].real} · <span lang="ja">{SHAPES[s].ja}</span>)</span><br />{SHAPES[s].look}</li>)}</ul>
      <p className="u-small">⚡ Fast scan: <b>King · Lines · Loose</b> → then “After my move, what is their best check, capture or threat?”</p>
    </details>
  );
}
