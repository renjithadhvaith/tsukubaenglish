import { useEffect, useState } from 'react';
export function useRoute(): string[] {
  const [h, setH] = useState(typeof location !== 'undefined' ? location.hash : '');
  useEffect(() => {
    const f = () => setH(location.hash);
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return parseHash(h);
}
/** "%E3%81%82" → "あ"; a broken "%" stays as typed instead of throwing (audit A6: `#/%` crashed the whole app) */
export function safeDecode(s: string): string { try { return decodeURIComponent(s); } catch { return s; } }
/** "#/g7/u1/quiz" → ['g7', 'u1', 'quiz']; strips hash query params like "?view=projector" */
export function parseHash(h: string): string[] { return (String(h || '').replace(/^#\/?/, '').split('?')[0] || '').split('/').filter(Boolean).map(safeDecode); }
export const go = (p: string) => { location.hash = '#/' + p; };
