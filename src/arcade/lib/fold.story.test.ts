import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/* Dec 16 2026: with "Minimize all" on, "Who is Tsunagi?" opened a story that a CSS rule hid, so the button seemed dead.
   The story is only shown after a tap, so Minimize all must never hide it (the speech bubble may still hide). */
describe('Minimize all keeps "Who is Tsunagi?" working', () => {
  const src = readFileSync(resolve(__dirname, 'fold.tsx'), 'utf8');
  it('never hides .tsu-story', () => {
    const hides = src.split('}').filter(r => /tsu-story/.test(r) && /display\s*:\s*none/.test(r));
    expect(hides).toEqual([]);
  });
  it('still hides the speech bubble when minimized', () => {
    expect(src).toMatch(/\.ua-home-min \.tsu-hello \.tsu-bubble\{ display:none!important; \}/);
  });
});
