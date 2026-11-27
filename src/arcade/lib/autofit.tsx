import React, { useLayoutEffect, useRef } from 'react';

/** Longest whitespace-delimited token length (ignores mid-word breaks so words never split). */
export function longestWordLength(text: string): number {
  const tokens = String(text || '').trim().split(/\s+/).filter(Boolean);
  let max = 0;
  for (const t of tokens) {
    if (t.length > max) max = t.length;
  }
  return max;
}

/** Deterministic scale ceiling for long tokens before DOM layout measurement runs. */
export function fitScaleFor(text: string, threshold = 8): number {
  const longest = longestWordLength(text);
  if (longest <= threshold) return 1;
  return Math.max(0.38, Number(((threshold + 0.4) / longest).toFixed(3)));
}

export interface AutoFitTextProps {
  text: string;
  as?: 'div' | 'p' | 'span' | 'b' | 'h2' | 'h3';
  className?: string;
  minPx?: number;
  lang?: string;
}

/**
 * Auto-fits flashcard / option / card text to its container width:
 * - Single words stay on one line (`nowrap`) and shrink smoothly to fit.
 * - Multi-word strings wrap only at spaces (`word-break: normal; overflow-wrap: normal`),
 *   and still shrink if the longest word exceeds container width.
 * - Never clips letters and never breaks mid-word.
 */
export function AutoFitText({
  text,
  as = 'div',
  className = '',
  minPx = 12,
  lang,
}: AutoFitTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const singleWord = !/\s/.test(String(text || '').trim());
  const scale = fitScaleFor(text);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return undefined;

    const fit = () => {
      const node = ref.current;
      if (!node) return;
      node.style.fontSize = '';
      const cw = node.clientWidth || node.parentElement?.clientWidth || 0;
      if (cw <= 0) return;
      const sw = node.scrollWidth;
      if (sw <= cw) return;
      const basePx = parseFloat(window.getComputedStyle(node).fontSize) || 28;
      let nextPx = Math.max(minPx, Math.floor((basePx * (cw - 4)) / sw * 10) / 10);
      node.style.fontSize = `${nextPx}px`;
      /* One refinement pass for font kerning / glyph overhang */
      if (node.scrollWidth > cw && nextPx > minPx) {
        nextPx = Math.max(minPx, Math.floor((nextPx * (cw - 4)) / node.scrollWidth * 10) / 10);
        node.style.fontSize = `${nextPx}px`;
      }
    };

    fit();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(fit);
      ro.observe(el);
      if (el.parentElement) ro.observe(el.parentElement);
    }
    const fonts = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts;
    if (fonts?.ready) {
      void fonts.ready.then(fit).catch(() => { /* ignore */ });
    }
    return () => {
      ro?.disconnect();
    };
  }, [text, singleWord, minPx]);

  const Tag = as as React.ElementType;
  return (
    <Tag
      ref={ref}
      lang={lang}
      data-autofit={scale < 1 ? 'scaled' : 'full'}
      data-single-word={singleWord ? '1' : '0'}
      className={('ua-autofit ' + className).trim()}
      style={{
        ['--ua-fit-scale' as string]: String(scale),
        maxWidth: '100%',
        width: '100%',
        minWidth: 0,
        whiteSpace: singleWord ? 'nowrap' : 'normal',
        wordBreak: 'normal',
        overflowWrap: 'normal',
        hyphens: 'none',
        overflow: 'visible',
      }}
    >
      {text}
    </Tag>
  );
}
