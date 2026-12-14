import { requiredAt } from '../lib/arrays';
import React, { useEffect, useRef, useState } from 'react';
import { AutoFitText } from '../lib/autofit';
import { Item } from '../lib/core';
import { sfx } from '../lib/sfx';
import { VocabularyEmoji } from './vocabemoji';
import { isJaPic, isTextPic } from '../lib/textpic';

/** a word's picture; pass the word as `w` so it can show its own clay picture (data/vocabEmoji.ts) */
export function Pic({ p, w, className = '' }: { p: string; w?: string | undefined; className?: string }) {
  if (p[0] === '#') return <span className={'u-swatch ' + className} style={{ background: p }} aria-hidden="true" />;
  const isText = isTextPic(p);
  return <VocabularyEmoji word={w} p={p} className={'u-pic ' + (isText ? 'u-txt ' : '') + (isJaPic(p) ? 'u-ja ' : '') + className} />;
}

export function useKey(handler: (e: KeyboardEvent) => void, deps: any[] = []) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      handler(e);
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export function useAdaptive(start = 4, min = 3, max = 6) {
  const [n, setN] = useState(start);
  const [hint, setHint] = useState(false);
  const run = useRef({ c: 0, w: 0 });
  const update = (ok: boolean) => {
    if (ok) {
      run.current.w = 0; run.current.c++; setHint(false);
      if (run.current.c >= 3) { run.current.c = 0; setN(x => Math.min(max, x + 1)); }
    } else {
      run.current.c = 0; run.current.w++;
      if (run.current.w >= 2) { run.current.w = 0; setN(x => Math.max(min, x - 1)); setHint(true); }
    }
  };
  return { n, hint, update };
}

/** Grid of answer buttons. Keys 1-6 choose. */
export function Options({ items, mode, showWord, onPick, marks, cols }: {
  items: Item[]; mode: 'pic' | 'word'; showWord?: boolean; onPick: (it: Item, i: number) => void;
  marks: Record<number, 'good' | 'bad' | undefined>; cols?: number;
}) {
  useKey(e => { const k = parseInt(e.key, 10); const item = items[k - 1]; if (k >= 1 && item) onPick(item, k - 1); }, [items, onPick]);
  const c = cols || (items.length <= 4 ? 2 : 3);
  return (
    <div className="u-opts" style={{ gridTemplateColumns: `repeat(${c},1fr)` }}>
      {items.map((it, i) => (
        <button key={it.w + i} className={'u-opt ' + (marks[i] || '')} onClick={() => onPick(it, i)} aria-label={mode === 'word' || showWord ? it.w : 'Answer ' + (i + 1)}>
          <span className="u-key" aria-hidden="true">{i + 1}</span>
          {mode === 'word' ? <AutoFitText as="span" className="u-ow" text={it.w} minPx={12} /> : <><Pic p={it.p} w={it.w} />{showWord && <AutoFitText as="span" className="u-os" text={it.w} minPx={11} />}</>}
          {marks[i] === 'good' && <span className="u-mark" aria-hidden="true">✓</span>}
          {marks[i] === 'bad' && <span className="u-mark" aria-hidden="true">✗</span>}
        </button>
      ))}
    </div>
  );
}

export function Progress({ v }: { v: number }) {
  return <div className="u-prog" role="progressbar" aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: Math.min(100, v * 100) + '%' }} /></div>;
}

export function confetti(n = 120) {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'u-confetti';
    c.width = window.innerWidth; c.height = window.innerHeight; document.body.appendChild(c);
    const g = c.getContext('2d'); if (!g) { c.remove(); return; }
    const cols = ['#FFC83D', '#36C27A', '#3FA7FF', '#A58BFF', '#FF5C6C', '#FF9F43'];
    const ps = Array.from({ length: n }, () => ({ x: c.width / 2 + (Math.random() - 0.5) * 200, y: c.height * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, col: requiredAt(cols, Math.floor(Math.random() * cols.length)), a: Math.random() * 6 }));
    let t = 0;
    const step = () => {
      t++; g.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.col; g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6); g.restore(); });
      if (t < 110) requestAnimationFrame(step); else c.remove();
    };
    requestAnimationFrame(step);
  } catch { /* ignore */ }
}

export const TEAM_COLORS = ['#FF5C6C', '#3FA7FF', '#36C27A', '#FFC83D', '#A58BFF', '#FF9F43'];
export const TEAM_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange'];

export function Scoreboard({ scores, turn, onTap }: { scores: number[]; turn?: number; onTap?: (i: number, d: number) => void }) {
  return (
    <div className="u-teams">
      {scores.map((s, i) => (
        <button key={i} className={'u-team' + (turn === i ? ' on' : '')} style={{ ['--tc' as any]: TEAM_COLORS[i] }}
          onClick={() => onTap && onTap(i, 1)} onContextMenu={e => { e.preventDefault(); onTap && onTap(i, -1); }}
          aria-label={TEAM_NAMES[i] + ' team, ' + s + ' points'}>
          {TEAM_NAMES[i]}<b>{s}</b>
        </button>
      ))}
    </div>
  );
}

export function Keypad({ value, onChange, onOk, shake, len = 6, requireComplete = false }: { value: string; onChange: (v: string) => void; onOk: () => void; shake: boolean; len?: number; requireComplete?: boolean }) {
  const complete = value.length === len && /^[0-9]+$/.test(value);
  const submit = () => { if (!requireComplete || complete) onOk(); };
  useKey(e => {
    if (/^[0-9]$/.test(e.key) && value.length < len) onChange(value + e.key);
    else if (e.key === 'Backspace') onChange(value.slice(0, -1));
    else if (e.key === 'Enter') submit();
  }, [value, len, requireComplete]);
  const press = (k: string) => {
    sfx.tick();
    if (k === '⌫') onChange(value.slice(0, -1)); else if (k === 'OK') submit(); else if (value.length < len) onChange(value + k);
  };
  return (
    <div className={'u-keypad' + (shake ? ' u-shake' : '')}>
      <div className="u-dots" aria-label={value.length + ' numbers entered'}>
        {Array.from({ length: Math.max(len, value.length) }, (_, i) => <span key={i} className={i < value.length ? 'on' : ''} />)}
      </div>
      <div className="u-keys">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].map(k => (
          <button key={k} className={'u-k' + (k === 'OK' ? ' ok' : '')} disabled={k === 'OK' && requireComplete && !complete} onClick={() => press(k)} aria-label={k === '⌫' ? 'Delete' : k}>{k}</button>
        ))}
      </div>
    </div>
  );
}

export function Msg({ children }: { children: React.ReactNode }) { return <p className="u-msg">{children}</p>; }
