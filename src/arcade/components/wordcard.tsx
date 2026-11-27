/* 🃏 Word chips + the full-size word card (13 Nov 2026).
   The unit page's word list used to be small pills: picture, then the word, wrapped by the browser — a past-tense row
   (ate|eat) came out as "🍽 eat" stacked under the picture with "ate" floating beside it. Now every chip has the same
   shape: a square picture tile on the left, the word in bold, and the picture's own text (base verb, MON, a Japanese
   meaning) as a small second line. A text picture without a drawing shows no empty tile.
   Tapping a chip opens the word as a big flashcard (like the Flashcards game): picture, word, base form, Japanese,
   🔊, ◀ ▶ through the list, 🙈 hide the word for a quick quiz. Keyboard: ← → Space Esc. Swipe on tablets. */
import { useEffect, useRef, useState, type KeyboardEvent as RKE } from 'react';
import type { Item } from '../lib/core';
import { AutoFitText } from '../lib/autofit';
import { say } from '../lib/speech';
import { Pic } from './ui';
import './wordcard.css';

/** what the picture slot holds: an emoji / clay picture, a colour, or text (a base verb, MON, 1st, a Japanese meaning) */
export const picKind = (p: string): 'color' | 'emoji' | 'text' => (!p ? 'text' : p[0] === '#' ? 'color' : /^[A-Za-z0-9¥]/.test(p) || /[぀-ヿ一-龯]/.test(p) ? 'text' : 'emoji');
/** the small second line of a chip: the picture's text when it differs from the word (eat under ate, 北 under north) */
export const subOf = (it: Item) => (picKind(it.p) === 'text' && it.p.trim().toLowerCase() !== it.w.trim().toLowerCase() ? it.p.trim() : '');

export function WordChip({ it, onOpen }: { it: Item; onOpen: () => void }) {
  const k = picKind(it.p); const sub = subOf(it);
  return (
    <button className={'u-pv u-pvc k-' + k} onClick={onOpen} aria-label={`${it.w}${sub ? ' (' + sub + ')' : ''}: open the word card`}>
      <span className="u-pv-tile" aria-hidden="true"><Pic p={it.p} w={it.w} /></span>
      <span className="u-pv-t"><b>{it.w}</b>{sub && <small lang={/[぀-ヿ一-龯]/.test(sub) ? 'ja' : undefined}>{sub}</small>}</span>
    </button>
  );
}

export function WordCardViewer({ items, index, onIndex, onClose }: { items: Item[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const it = items[index]; const box = useRef<HTMLDivElement | null>(null); const back = useRef<Element | null>(null);
  const [hide, setHide] = useState(false); const [dir, setDir] = useState<0 | 1 | -1>(0); const sx = useRef<number | null>(null);
  const n = items.length;
  const go = (d: 1 | -1) => { if (n < 2) return; setDir(d); onIndex((index + d + n) % n); };
  useEffect(() => { back.current = document.activeElement; box.current?.focus(); return () => { (back.current as HTMLElement | null)?.focus?.(); }; }, []);
  useEffect(() => { if (it && !hide) say(it.w); }, [index]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!it) return null;
  const sub = subOf(it); const showJ = !!it.j && it.j.trim() !== it.p.trim(); const form = !!sub && picKind(it.p) === 'text' && /^[A-Za-z]/.test(sub);
  const onKey = (e: RKE) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); } else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === ' ' && (e.target as HTMLElement) === box.current) { e.preventDefault(); if (hide) setHide(false); else say(it.w); }
  };
  return (
    <div className="wc-back" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="wc-dialog" role="dialog" aria-modal="true" aria-label={`Word card: ${it.w}`} tabIndex={-1} ref={box} onKeyDown={onKey}
        onPointerDown={e => { sx.current = e.clientX; }} onPointerUp={e => { if (sx.current !== null && Math.abs(e.clientX - sx.current) > 60) go(e.clientX < sx.current ? 1 : -1); sx.current = null; }}>
        <div className="wc-top"><span className="wc-count">{index + 1} / {n}</span>
          <button className={'wc-tool' + (hide ? ' on' : '')} aria-pressed={hide} onClick={() => setHide(h => !h)} title="Hide the word: guess it from the picture">🙈 <span>{hide ? 'Show word' : 'Hide word'}</span></button>
          <button className="wc-x" onClick={onClose} aria-label="Close">✕</button></div>
        <div key={index} className={'wc-card k-' + picKind(it.p) + (form && !hide ? ' has-form' : '') + (dir > 0 ? ' in-r' : dir < 0 ? ' in-l' : '')}>
          <div className="wc-pic"><Pic p={it.p} w={it.w} /></div>
          {hide ? <button className="wc-guess" onClick={() => setHide(false)}>❓ <span>What is it? Tap to see.</span> <span lang="ja">なにかな？</span></button> : <>
            <AutoFitText as="p" className="wc-word" text={it.w} minPx={15} />
            {form && <p className="wc-form">{sub} → <b>{it.w}</b></p>}
            {showJ && <p className="wc-ja" lang="ja">{it.j}</p>}
          </>}
        </div>
        <div className="wc-nav">
          <button className="wc-arrow" onClick={() => go(-1)} disabled={n < 2} aria-label="Previous word">◀</button>
          <button className="wc-say" onClick={() => say(it.w)} aria-label={`Say ${it.w}`}>🔊</button>
          <button className="wc-arrow" onClick={() => go(1)} disabled={n < 2} aria-label="Next word">▶</button>
        </div>
      </div>
    </div>
  );
}
