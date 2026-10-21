import { useEffect, useState } from 'react';
export function useRoute(): string[] {
  const [h, setH] = useState(typeof location !== 'undefined' ? location.hash : '');
  useEffect(() => {
    const f = () => setH(location.hash);
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return h.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
}
export const go = (p: string) => { location.hash = '#/' + p; };
