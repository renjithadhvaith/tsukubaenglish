// @ts-nocheck -- tiny on purpose: it shows while the app loads
/* 🎞️ Opening screen (Dec 2026): the Word of the Day as a match cut. Museum objects from thousands of years flash by
   in the same spot (cat, cat, cat…), with the word big underneath and "Loading… 読み込み中". Pictures come from
   Wikimedia Commons (public domain); until a picture has loaded it is skipped, and with no pictures (offline, blocked)
   only the word shows. Respects "reduce motion" (one still picture). */
import { useEffect, useMemo, useState } from 'react';
import { wordOfTheDay, mcUrl, frameStyle } from '../data/matchcut';

export function MatchSplash({ label = 'Loading… 読み込み中' }: { label?: string }) {
  const set = useMemo(() => wordOfTheDay(), []);
  const [ready, setReady] = useState<number[]>([]); const [i, setI] = useState(0);
  const still = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
  useEffect(() => { set.items.forEach((it, k) => { const im = new Image(); im.onload = () => setReady(r => (r.includes(k) ? r : [...r, k].sort((a, b) => a - b))); im.src = mcUrl(it.f, 330); }); }, [set]);
  useEffect(() => { if (still || ready.length < 2) return undefined; const t = setInterval(() => setI(x => x + 1), 1000); return () => clearInterval(t); }, [ready.length, still]);
  const k = ready.length ? ready[i % ready.length] : -1; const it = k >= 0 ? set.items[k] : null;
  return (
    <div role="status" aria-live="polite" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '2.2rem 1rem', minHeight: 260 }}>
      <style>{`@keyframes msp-cut{from{transform:scale(1.12);filter:brightness(1.25)}to{transform:none;filter:none}}@keyframes msp-dot{50%{opacity:.25}}`}</style>
      <div aria-hidden="true" style={{ position: 'relative', width: 'min(46vw, 210px)', aspectRatio: '1', borderRadius: '50%', overflow: 'hidden', background: 'radial-gradient(circle, #f1f3f5, #ced4da)', boxShadow: '0 10px 30px #0002, inset 0 0 0 6px #fff' }}>
        {it ? <img key={k + '-' + i} src={mcUrl(it.f, 330)} alt="" style={{ position: 'absolute', objectFit: 'fill', ...frameStyle(it, .74), animation: still ? 'none' : 'msp-cut .22s ease-out', WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 52%, transparent 74%)', maskImage: 'radial-gradient(circle at 50% 50%, #000 52%, transparent 74%)' }} />
          : <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '4rem' }}>{set.e}</span>}
      </div>
      <div style={{ fontWeight: 900, fontSize: 'clamp(2rem, 7vw, 3rem)', lineHeight: 1, letterSpacing: '.02em' }}>{set.w}</div>
      <div style={{ fontSize: '.9rem', opacity: .7, fontWeight: 700 }}><span lang="ja">{set.ja}</span>{it ? ' · ' + it.d : ''}</div>
      <p style={{ opacity: .6, fontWeight: 700, margin: '6px 0 0' }}>{label}<span style={{ animation: 'msp-dot 1s infinite' }}> ●</span></p>
    </div>
  );
}
export default MatchSplash;
