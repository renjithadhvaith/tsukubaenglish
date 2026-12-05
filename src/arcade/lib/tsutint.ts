/* 🎨 Tsunagi's colour for the 🌓 town skin (moved here from components/tsunagi.tsx, 21 Nov 2026).
   Small on purpose: Tsunagi's house, his planet, the album comics and the cards use it too, so every Tsunagi
   (Home, island, house, planet) has the same colour. Only her strong cobalt body pixels change; eyes, cheeks and badge never do. */
import { useEffect, useState } from 'react';
import { store } from './core';
import { picReady, isPicReady } from './picready';

/** body colour for each 🌓 skin; '' = her own cobalt (the original picture) */
export const TSU_SKIN: Record<string, string> = {
  plain: '', sunny: '#FF9A1F', night: '#5B5BFF', snow: '#3FA7F2', sakura: '#F06FA6', beach: '#14B8A6',
  neon: '#B44DFF', deep: '#6D5BFF', alien: '#2FC864', starry: '#2F6BFF', desert: '#E0703A',
};
export function tsuColor(): string {
  if (typeof window === 'undefined') return '';
  if (store.get<boolean>('tsu.fixed', false)) return '';
  return TSU_SKIN[store.get<string>('townSkin', 'plain')] ?? '';
}
const tintCache = new Map<string, Promise<string>>();
function hex(c: string): [number, number, number] { const n = parseInt(c.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
/** a recoloured copy of a picture: only strong cobalt pixels change, keeping their light and shade */
export function tintedSrc(src: string, color: string): Promise<string> {
  const key = src + '|' + color;
  const got = tintCache.get(key); if (got) return got;
  const p = new Promise<string>(resolve => {
    try {
      const img = new Image(); img.decoding = 'async';
      img.onload = () => {
        try {
          const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
          const g = cv.getContext('2d', { willReadFrequently: true }); if (!g) { resolve(src); return; }
          g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, cv.width, cv.height); const a = d.data; const [tr, tg, tb] = hex(color);
          const REF = 205; /* typical blue level of her body */
          for (let i = 0; i < a.length; i += 4) {
            if ((a[i + 3] ?? 0) < 8) continue;
            const r = a[i] ?? 0, gg = a[i + 1] ?? 0, b = a[i + 2] ?? 0;
            const t = Math.max(0, Math.min(1, (b - Math.max(r, gg) - 45) / 70)); /* how cobalt this pixel is */
            if (t <= 0) continue;
            const sh = Math.min(1.35, b / REF);
            a[i] = r + (Math.min(255, tr * sh) - r) * t; a[i + 1] = gg + (Math.min(255, tg * sh) - gg) * t; a[i + 2] = b + (Math.min(255, tb * sh) - b) * t;
          }
          g.putImageData(d, 0, 0);
          /* 🔍 Dec 5 2026: kept lossless (PNG) — the old WebP 0.9 copy added grain to her felt and badge */
          if (typeof cv.toBlob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            cv.toBlob(b => { try { resolve(b ? URL.createObjectURL(b) : cv.toDataURL('image/png')); } catch { resolve(src); } }, 'image/png');
          } else resolve(cv.toDataURL('image/png'));
        } catch { resolve(src); }
      };
      img.onerror = () => resolve(src);
      img.src = src;
    } catch { resolve(src); }
  });
  tintCache.set(key, p); return p;
}
/** re-renders when the 🌓 skin changes (the skin code changes classes/styles on <html>) */
export function useTsuColor(): string {
  const [c, setC] = useState(() => { try { return tsuColor(); } catch { return ''; } }); /* the right colour from the first frame */
  useEffect(() => {
    setC(tsuColor());
    const mo = new MutationObserver(() => setC(tsuColor()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    const f = () => setC(tsuColor()); window.addEventListener('ua-tsu', f);
    return () => { mo.disconnect(); window.removeEventListener('ua-tsu', f); };
  }, []);
  return c;
}

/* finished recolourings, so a picture already made is shown at once (no blank frame) */
const tintDone = new Map<string, string>();
/** the picture in the skin's colour, ready to draw (downloads + recolours it); the original when there is no skin colour */
export function tsuReady(src: string, color: string = tsuColor(), max = 6000): Promise<string> {
  if (!color) return picReady(src, max).then(() => src);
  const k = src + '|' + color; const got = tintDone.get(k); if (got) return Promise.resolve(got);
  return tintedSrc(src, color).then(u => { tintDone.set(k, u); return u; });
}
/** is the picture ready in the skin's colour right now? */
export function tsuIsReady(src: string, color: string = tsuColor()): boolean {
  return color ? tintDone.has(src + '|' + color) : isPicReady(src);
}
/** a Tsunagi picture in the 🌓 skin's colour; '' while the coloured copy is being made (the blue one never flashes first) */
export function useTsuSrc(src: string): string {
  const color = useTsuColor();
  const now = () => (!color ? src : tintDone.get(src + '|' + color) || '');
  const [s, setS] = useState(now);
  useEffect(() => {
    let on = true; const n = now(); setS(n);
    if (!n) void tsuReady(src, color).then(u => { if (on) setS(u); });
    return () => { on = false; };
  }, [src, color]); // eslint-disable-line react-hooks/exhaustive-deps
  return s;
}
