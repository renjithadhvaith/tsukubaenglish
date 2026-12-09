import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { VOCAB_ART, VOCAB_BASE, vocabArtFor, vocabKey } from './vocabEmoji';
import { DATA } from './units';
import { VocabularyEmoji } from '../components/vocabemoji';
import { Pic, Options } from '../components/ui';
import { parseText } from '../lib/core';

const PUBLIC = join(process.cwd(), 'public');
const bare = (s: string) => s.replace(/[︎️]/g, '');
/** every word|picture row in the unit lists */
const unitRows: [string, string][] = DATA.flatMap(g => g.units.flatMap(u => u.text.split('\n')
  .filter(l => l && !l.startsWith('#')).map(l => { const [w = '', p = ''] = l.split('|'); return [w, p] as [string, string]; })));

describe('Tsukuba Vocabulary Emoji Collection registry', () => {
  it('has a picture file for every word', () => {
    for (const [key, a] of Object.entries(VOCAB_ART)) {
      const ext = a.ext || 'svg';
      const file = join(PUBLIC, VOCAB_BASE, a.file + '.' + ext);
      expect(existsSync(file), `${key} → ${file}`).toBe(true);
      if (ext === 'webp') {
        const buf = readFileSync(file);
        expect(buf.subarray(0, 4).toString('ascii'), key).toBe('RIFF');
        expect(buf.subarray(8, 12).toString('ascii'), key).toBe('WEBP');
        expect(buf.length, `${key}: webp must be under 40 KB`).toBeLessThan(40 * 1024);
        continue;
      }
      const svg = readFileSync(file, 'utf8');
      expect(svg.startsWith('<svg'), key).toBe(true);
      // a square frame, fitted to the drawing by scripts/vocab-art.py (it only trims empty margin)
      const vb = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg);
      expect(vb, key).not.toBeNull();
      const [x, y, w, h] = vb!.slice(1).map(Number) as [number, number, number, number];
      expect(w, `${key}: frame must be square`).toBe(h);
      expect(w, key).toBeGreaterThanOrEqual(90); expect(w, key).toBeLessThanOrEqual(160);
      expect(Number.isFinite(x) && Number.isFinite(y), key).toBe(true); // may reach past the 160 box: only transparent space
      expect(svg, key).toContain('width="160" height="160"');
      expect(svg, key).not.toMatch(/<rect[^>]*width="160"[^>]*height="160"/); // transparent: no full background
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      expect(doc.getElementsByTagName('parsererror').length, `${key}: ${a.file}.svg is not valid SVG`).toBe(0);
    }
  }, 15_000);

  it('uses stable, normalised keys and unique files', () => {
    const files = new Set<string>();
    for (const [key, a] of Object.entries(VOCAB_ART)) {
      expect(vocabKey(key)).toBe(key);
      expect(a.file).toMatch(/^(job|act|feel|obj|idea|adj|talk|pos|body|place|play|school|eco|people|sport|event|food|wear|bug|world)-[a-z0-9-]+$/);
      expect(files.has(a.file), a.file).toBe(false); files.add(a.file);
      expect(a.emoji.length + (a.ja || []).length, `${key} replaces nothing`).toBeGreaterThan(0);
    }
  });

  it('only lists real unit words, with the emoji they show today', () => {
    for (const [key, a] of Object.entries(VOCAB_ART)) {
      const rows = unitRows.filter(([w]) => vocabKey(w) === key);
      expect(rows.length, `${key} is not in data/units.ts`).toBeGreaterThan(0);
      const shown = new Set(rows.map(([, p]) => bare(p)));
      if (a.emoji.length) expect(shown.has(bare(a.emoji[0]!)), `${key}: ${a.emoji[0]} is not its units.ts picture`).toBe(true);
    }
  });

  it('lists only JHS meanings that the word really has in units.ts', () => {
    for (const [key, a] of Object.entries(VOCAB_ART)) for (const j of a.ja || []) {
      const ok = unitRows.some(([w, p]) => vocabKey(w) === key && p.trim() === j);
      expect(ok, `${key}: “${j}” is not a units.ts meaning`).toBe(true);
    }
  });

  it('replaces only the word’s own emoji (teacher pictures, text and colours stay)', () => {
    expect(vocabArtFor('baker', '🥐')?.src).toBe('/vocab/job-baker.svg');
    expect(vocabArtFor('Baker', '🥐')?.key).toBe('baker');
    expect(vocabArtFor('Flight  attendant', '🛫')?.key).toBe('flight attendant');
    expect(vocabArtFor('practice', '🏋️')).not.toBeNull();
    expect(vocabArtFor('practice', '🏋')).not.toBeNull(); // with or without FE0F
    expect(vocabArtFor('baker', '🍞')).toBeNull(); // a teacher's own picture
    expect(vocabArtFor('practice', '（ …を）練習する')?.text).toBe(true); // a listed JHS meaning: picture above the text
    expect(vocabArtFor('make', '作る、得る')?.text).toBe(true);
    expect(vocabArtFor('make', 'する、行う')).toBeNull(); // a meaning the picture does not fit
    expect(vocabArtFor('baker', '🥐')?.text).toBe(false);
    expect(vocabArtFor('You’re welcome.', '🤗')?.key).toBe("you're welcome"); // talk tools: curly quote and full stop
    expect(vocabArtFor('Me, too.', '🙌')?.key).toBe('me, too');
    expect(vocabArtFor('kind', '種類')).toBeNull(); // kind (a type of): not the umbrella picture
    expect(vocabArtFor('bored', '退屈した')?.text).toBe(true); // JHS-only word
    expect(vocabArtFor('go', '🚶')?.key).toBe('go'); // Directions row
    expect(vocabArtFor('goodbye', '🚶')?.key).toBe('goodbye'); // same emoji, its own word, its own picture
    expect(vocabArtFor('cook', '🥐')).toBeNull(); // another word
    expect(vocabArtFor(undefined, '🥐')).toBeNull(); // no word given: unchanged
    expect(vocabArtFor('baker', '')).toBeNull();
  });
});

describe('meaning-specific pictures (one spelling, several meanings)', () => {
  /* Every units.ts row of these words, and whether it gets the clay picture. If this fails, a picture has spread
     to a meaning it does not show (or lost one it does): check the word's emoji / ja lists in vocabEmoji.ts. */
  const EXPECT: Record<string, [string, boolean][]> = {
    cook: [['🍳', true], ['👨‍🍳', true]],
    on: [['🔝', true], ['先へ、前へ', false], ['（動作を）続けて', false]],
    turn: [['🔄', true], ['順番、番', false], ['（…に）なる、変わる', false]],
    look: [['👁️', true], ['見る、目を向ける', true], ['…（のよう）に見える', false]],
    old: [['🏚️', true], ['…歳の', false]],
    kind: [['🤗', true], ['親切な、やさしい', true], ['種類', false]],
    make: [['🔨', true], ['作る、得る', true], ['する、行う', false], ['（人・もの）を…の状態にする', false]],
  };
  for (const [word, cases] of Object.entries(EXPECT)) it(`${word}: only the right rows change`, () => {
    const rows = unitRows.filter(([w]) => vocabKey(w) === word);
    const pics = new Set(rows.map(([, p]) => bare(p)));
    for (const [pic, clay] of cases) {
      expect(pics.has(bare(pic)), `${word}|${pic} is no longer in units.ts`).toBe(true);
      expect(!!vocabArtFor(word, pic), `${word}|${pic}`).toBe(clay);
    }
    for (const [, p] of rows) expect(cases.some(([pic]) => bare(pic) === bare(p)), `${word}|${p} is a new row: add it to EXPECT`).toBe(true);
  });
  it('the job "cook" 👨‍🍳 has its own picture (Batch 8), not the action picture', () => {
    expect(vocabArtFor('cook', '👨‍🍳')?.src).toBe('/vocab/job-cook.svg');
    expect(vocabArtFor('cook', '🍳')?.src).toBe('/vocab/act-cook.svg');
  });
});

describe('VocabularyEmoji', () => {
  it('shows the clay picture and keeps the emoji as hidden text', () => {
    const { container } = render(<VocabularyEmoji word="hungry" p="🍽️" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.getAttribute('data-vocab')).toBe('hungry');
    expect(el.className).toContain('u-pic');
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/vocab/feel-hungry-v2.svg');
    expect(el.textContent).toBe('🍽️');
  });

  it('falls back to exactly the old emoji when a word has no picture', () => {
    const { container } = render(<VocabularyEmoji word="apple" p="🍎" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.outerHTML).toBe('<span class="u-pic" data-w="apple" aria-hidden="true">🍎</span>');
  });

  it('puts the picture above a JHS meaning and keeps the text visible', () => {
    const { container } = render(<VocabularyEmoji word="nervous" p="緊張して" className="u-pic u-txt" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toBe('u-pic u-txt ua-vocab-txt');
    expect(el.textContent).toBe('緊張して');
    expect(el.style.getPropertyValue('--ua-vocab-img')).toContain('/vocab/feel-nervous-v2.svg');
  });

  it('keeps the caller’s inline style and tag', () => {
    const { container } = render(<VocabularyEmoji word="vet" p="🐾" className="la-fl" style={{ left: '10%' }} />);
    expect((container.firstElementChild as HTMLElement).style.left).toBe('10%');
    const plain = render(<VocabularyEmoji word="apple" p="🍎" className="" as="i" />).container.firstElementChild as HTMLElement;
    expect(plain.tagName).toBe('I'); expect(plain.hasAttribute('class')).toBe(false);
  });

  it('is what the shared <Pic> uses when it knows the word', () => {
    const withWord = render(<Pic p="🥐" w="baker" />).container.firstElementChild as HTMLElement;
    expect(withWord.getAttribute('data-vocab')).toBe('baker');
    const noWord = render(<Pic p="🥐" />).container.firstElementChild as HTMLElement;
    expect(noWord.hasAttribute('data-vocab')).toBe(false);
    expect(noWord.textContent).toBe('🥐');
    const colour = render(<Pic p="#E5383B" w="red" />).container.firstElementChild as HTMLElement;
    expect(colour.className).toContain('u-swatch');
  });
});

describe('end to end: real unit words through a real game component', () => {
  /* The unit text is parsed by the app's own parser (lib/core.ts) and shown by the answer-choice grid that the
     classic games use. Clay words get their picture (the job cook|👨‍🍳 and doctor too, Batch 8); words without art keep the emoji. */
  const items = DATA.flatMap(g => g.units.flatMap(u => parseText(u.text).flatMap(s => s.items)));
  const find = (w: string, p: string) => {
    const it = items.find(x => x.w === w && bare(x.p) === bare(p));
    expect(it, `${w}|${p} not found in units.ts`).toBeTruthy();
    return it!;
  };
  it('shows clay only where the registry says so', () => {
    const pick = [find('baker', '🥐'), find('cook', '👨‍🍳'), find('cook', '🍳'), find('doctor', '👨‍⚕️'), find('in', '📥'), find('head', '👤')];
    const { container } = render(<Options items={pick} mode="pic" onPick={() => {}} marks={{}} />);
    const keys = Array.from(container.querySelectorAll('.u-opt')).map(b => b.querySelector('[data-vocab]')?.getAttribute('data-vocab') || '');
    expect(keys).toEqual(['baker', 'cook', 'cook', 'doctor', 'in', 'head']);
    const chef = container.querySelectorAll('.u-opt')[1]!;
    expect(chef.textContent).toContain('👨‍🍳'); // the emoji stays in the DOM as hidden text
    expect(chef.querySelector('img')?.getAttribute('src')).toBe('/vocab/job-cook.svg');
  });
  it('every registered word is shown with its clay picture by the real parser + component', () => {
    for (const [key, a] of Object.entries(VOCAB_ART)) {
      const it = items.find(x => vocabKey(x.w) === key && a.emoji.some(e => bare(e) === bare(x.p))) || items.find(x => vocabKey(x.w) === key && (a.ja || []).includes(x.p.trim()));
      expect(it, `${key}: no unit row shows its picture`).toBeTruthy();
      const { container } = render(<Pic p={it!.p} w={it!.w} />);
      expect(container.querySelector('[data-vocab]')?.getAttribute('data-vocab'), key).toBe(key);
    }
  });
});
