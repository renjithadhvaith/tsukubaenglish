/* ✨ Word of the Day as a constellation in the Planet Kizuna sky.
   Every 30 s the stars join up, letter by letter, to spell the gate's current word, hold, then fade.
   It sits in the empty sky between the brand row and the card (measured, so the gate layout never moves),
   is decorative (aria-hidden; the word is already on the card), and is static with reduce motion. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { constellation } from './starFont';

type Box = { top: number; left: number; width: number; height: number };

const MIN_H = 34;

export function WordConstellation({ word, still = false }: { word: string; still?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const c = useMemo(() => constellation(word), [word]);

  useEffect(() => {
    const el = ref.current;
    const root = el?.closest('.wg');
    if (!el || !root) return undefined;
    const measure = () => {
      const brand = root.querySelector('.wg-brand');
      const card = root.querySelector('.wg-card');
      const body = root.querySelector('.wg-body');
      if (!brand || !card || !body) return setBox(null);
      const R = root.getBoundingClientRect();
      const b = brand.getBoundingClientRect();
      const k = card.getBoundingClientRect();
      const side = root.querySelector('.wg-side')?.getBoundingClientRect();
      const B = body.getBoundingClientRect();
      // the side column (Tsunagi) starts lower than the card on wide screens; use whichever is higher
      const below = side && side.top < k.top && side.left < k.right ? side.top : k.top;
      const top = b.bottom - R.top + 16;
      const height = below - R.top - 14 - top;
      if (height < MIN_H || B.width < 120) return setBox(null);
      setBox({ top, left: B.left - R.left, width: B.width, height: Math.min(height, 130) });
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(root);
    window.addEventListener('resize', measure);
    const t = window.setTimeout(measure, 600); // after fonts and the photo frame settle
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      window.clearTimeout(t);
    };
  }, []);

  const pad = 0.6;
  const vb = `${-pad} ${-pad} ${c.width + pad * 2} ${c.height + pad * 2}`;
  const letters = Math.max(1, new Set(c.stars.map(s => s.letter)).size);

  return (
    <div
      ref={ref}
      className={'wg-constel' + (still ? ' is-still' : '')}
      aria-hidden="true"
      data-testid="wg-constel"
      data-word={word}
      style={box ? { top: box.top, left: box.left, width: box.width, height: box.height } : { display: 'none' }}
    >
      {box && c.stars.length > 0 && (
        <svg key={word} viewBox={vb} preserveAspectRatio="xMidYMid meet" className="wg-constel-svg">
          <g className="wg-constel-life">
            {c.lines.map((l, i) => (
              <line
                key={'l' + i}
                className="wg-cl-line"
                x1={l.x1}
                y1={l.y1}
                x2={l.x2}
                y2={l.y2}
                pathLength={1}
                style={{ animationDelay: `${(l.letter / letters) * 2.4 + 0.3}s` }}
              />
            ))}
            {c.stars.map((s, i) => (
              <circle
                key={'s' + i}
                className="wg-cl-star"
                cx={s.x}
                cy={s.y}
                r={s.r}
                style={{ animationDelay: `${(s.letter / letters) * 2.4}s, ${(i % 7) * 0.45}s` }}
              />
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}
