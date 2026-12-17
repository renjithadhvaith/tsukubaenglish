/* ✨ Word of the Day as a constellation (Home's 📖 Word of the Day card, 17 Dec 2026).
   <WodStars> sits inside the card button: the card becomes a small night sky, the stars pop in letter by letter
   and lines join them to spell the word, then the picture and the word appear and the constellation stays faint
   behind them. Tapping the card (it also says the word) plays it again. Reduce motion: no show, just a faint still
   constellation. Decorative (aria-hidden): the word is in the card's own text and label. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { constellation } from './starFont';
import './wodsky.css';

const SHOW_MS = 4600;

/** Split a long multi-word phrase into two rows (at the space nearest the middle). */
export function rowsFor(word: string, narrow: boolean): string[] {
  const w = word.trim().replace(/\s+/g, ' ');
  if (!narrow || !w.includes(' ') || w.replace(/[^A-Za-z]/g, '').length < 7) return [w];
  const mid = w.length / 2;
  let best = -1;
  for (let i = 0; i < w.length; i++) if (w[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return [w.slice(0, best), w.slice(best + 1)];
}

const ROW_H = 8.6;

export function ConstellationSvg({ word, rows, letterGap = 0.42 }: { word: string; rows?: string[]; letterGap?: number }) {
  const parts = useMemo(() => (rows && rows.length ? rows : [word]).map(r => constellation(r)), [word, rows]);
  const width = Math.max(...parts.map(c => c.width));
  const height = (parts.length - 1) * ROW_H + 6.3;
  let li0 = 0;
  const placed = parts.map((c, ri) => {
    const dx = (width - c.width) / 2, dy = ri * ROW_H, base = li0;
    li0 += new Set(c.stars.map(s => s.letter)).size;
    return { c, dx, dy, base };
  });
  const letters = Math.max(1, li0);
  const pad = 0.7;
  if (!placed.some(p => p.c.stars.length)) return null;
  const delay = (letter: number) => Math.min(letterGap * letter, 2.6 * (letter / letters));
  return (
    <svg viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`} preserveAspectRatio="xMidYMid meet" className="cl-svg" aria-hidden="true">
      {placed.map(({ c, dx, dy, base }, ri) => (
        <g key={ri} transform={`translate(${dx} ${dy})`}>
          {c.lines.map((l, i) => (
            <line key={'l' + i} className="cl-line" x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} pathLength={1} style={{ animationDelay: `${delay(base + l.letter) + 0.25}s` }} />
          ))}
          {c.stars.map((st, i) => (
            <circle key={'s' + i} className="cl-star" cx={st.x} cy={st.y} r={st.r} style={{ animationDelay: `${delay(base + st.letter)}s, ${(i % 7) * 0.4}s` }} />
          ))}
        </g>
      ))}
    </svg>
  );
}

const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export function WodStars({ word }: { word: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [run, setRun] = useState(0); // bump to replay
  const still = useMemo(reduced, []);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const card = ref.current?.parentElement;
    if (!card) return undefined;
    card.classList.add('has-sky');
    const measure = () => setNarrow(card.clientWidth / Math.max(1, card.clientHeight) < 2.2);
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(card);
    const replay = () => setRun(n => n + 1);
    card.addEventListener('click', replay);
    return () => { ro?.disconnect(); card.removeEventListener('click', replay); card.classList.remove('has-sky'); delete card.dataset['phase']; };
  }, []);

  useEffect(() => {
    const card = ref.current?.parentElement;
    if (!card) return undefined;
    if (still) { card.dataset['phase'] = 'pic'; return undefined; }
    card.dataset['phase'] = 'stars';
    const t = window.setTimeout(() => { card.dataset['phase'] = 'pic'; }, SHOW_MS);
    return () => window.clearTimeout(t);
  }, [run, word, still]);

  return (
    <span ref={ref} className={'ua-wod-sky' + (still ? ' is-still' : '')} aria-hidden="true" data-testid="wod-stars" data-word={word}>
      <span className="ua-wod-cl" key={run + '|' + word}><ConstellationSvg word={word} rows={rowsFor(word, narrow)} /></span>
    </span>
  );
}
