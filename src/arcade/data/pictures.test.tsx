/* 🖼️ Picture modes are strict (Nov 2026): 😀 emoji, ✏️ drawings and 🧊 3D never mix, every picture file exists,
   and the feelings set is one character in each family. */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, render } from '@testing-library/react';
import { pictureCoverage, coverageSummary, resolvePicture, type Shown } from './pictures';
import { FEELINGS, FEELING_DRAWINGS } from './drawings-feelings';
import { VOCAB_ART } from './vocabEmoji';
import { setPicModeValue, getPicMode, onPicMode } from '../lib/picmode';
import { VocabularyEmoji } from '../components/vocabemoji';
import { rescan } from '../games/drawmode';

const PUBLIC = join(process.cwd(), 'public');
const fam = (s: Shown) => (s.k === 'plain' ? 'plain' : s.fam);
const urlsOf = (s: Shown) => (s.k === 'bg' ? s.urls : s.k === 'plain' ? [] : [s.url]);
const rows = pictureCoverage();

describe('one picture family per mode', () => {
  it('covers the whole word list', () => { expect(rows.length).toBeGreaterThan(1500); });
  it('😀 emoji mode shows only the emoji / text', () => { for (const r of rows) expect(r.emoji.k, r.w + ' ' + r.p).toBe('plain'); });
  it('✏️ drawings mode shows only drawings (or the text)', () => {
    for (const r of rows) {
      expect(['plain', 'draw'], `${r.w} ${r.p}`).toContain(fam(r.draw));
      for (const u of urlsOf(r.draw)) expect(u.startsWith('data:image/svg+xml') || /^\/f3d\/[a-z]{2}\.svg$/.test(u), `${r.w}: ${u} is not a drawing or a flat flag`).toBe(true);
    }
  });
  it('🧊 3D mode shows only 3D pictures (or the text): never a hand drawing', () => {
    for (const r of rows) {
      expect(['plain', '3d'], `${r.w} ${r.p}`).toContain(fam(r.d3));
      for (const u of urlsOf(r.d3)) expect(/^\/(f3d|vocab)\//.test(u) || (u.startsWith('data:image/svg+xml') && decodeURIComponent(u).includes('radialGradient')), `${r.w}: ${u.slice(0, 60)}`).toBe(true);
    }
  });
  it('every unit word has its picture in both families (no stand-ins)', () => {
    const s = coverageSummary(rows);
    expect(s.draw.standIns, rows.filter(r => r.draw.k === 'ph').map(r => r.w).join(', ')).toBe(0);
    expect(s.d3.standIns, rows.filter(r => r.d3.k === 'ph').map(r => r.w).join(', ')).toBe(0);
  });
  it('every picture file it points to exists', () => {
    const seen = new Set<string>();
    for (const r of rows) for (const u of [...urlsOf(r.draw), ...urlsOf(r.d3)]) if (u.startsWith('/') && !seen.has(u)) {
      seen.add(u); expect(existsSync(join(PUBLIC, u)), u).toBe(true);
    }
    expect(seen.size).toBeGreaterThan(400);
  });
  it('a missing picture gets its own family’s stand-in, an interface icon keeps its emoji', () => {
    expect(resolvePicture('zzz', '🫨', 'draw').k).toBe('ph');
    expect(resolvePicture(undefined, '🫨', 'draw', { icon: true }).k).toBe('plain');
    const ph3 = resolvePicture('zzz', '🫩', '3d');
    expect(ph3.k === 'ph' && ph3.fam).toBe('3d');
  });
  it('flags: flat in drawings mode, 3D in 3D mode', () => {
    const d = resolvePicture('Italy', '🇮🇹🍕', 'draw'); expect(urlsOf(d)[0]).toBe('/f3d/it.svg');
    expect(urlsOf(d)[1]?.startsWith('data:image/svg+xml')).toBe(true);
    const t = resolvePicture('Italy', '🇮🇹🍕', '3d'); expect(fam(t)).toBe('3d');
  });
});

describe('😊 the feelings set is one character in every family', () => {
  it('has the 14 feelings of Let’s Try 1 Unit 2', () => { expect(FEELINGS.length).toBe(14); });
  const unit2 = rows.filter(r => r.grade === 3 && r.set === 'Feelings');
  it('3D: every feeling is the same clay child (feel-*.svg, fine’s frame and colours)', () => {
    expect(unit2.length).toBe(14);
    const fine = readFileSync(join(PUBLIC, 'vocab/feel-fine.svg'), 'utf8'); const frame = /viewBox="([^"]+)"/.exec(fine)![1];
    for (const r of unit2) {
      expect(r.d3.k, r.w).toBe('clay');
      const url = (r.d3 as { url: string }).url; expect(url, r.w).toMatch(/^\/vocab\/feel-/);
      const svg = readFileSync(join(PUBLIC, url), 'utf8');
      expect(/viewBox="([^"]+)"/.exec(svg)![1], `${r.w}: same frame as fine`).toBe(frame);
      expect(svg, `${r.w}: fine’s green top`).toContain('id="c55C08A"');
      expect(svg, `${r.w}: fine’s skin`).toContain('id="cE8B08A"');
    }
  });
  it('drawings: every feeling is the drawn child (not the old faces and objects)', () => {
    for (const r of unit2) { expect(r.draw.k, r.w).toBe('bg'); expect(urlsOf(r.draw)[0], r.w).toContain(encodeURIComponent('#36C27A')); }
    for (const w of FEELINGS) expect(FEELING_DRAWINGS[w], w).toMatch(/^<svg/);
  });
  it('the old hungry / thirsty files are kept on disk', () => {
    for (const f of ['feel-hungry', 'feel-thirsty']) expect(existsSync(join(PUBLIC, 'vocab', f + '.svg'))).toBe(true);
    expect(VOCAB_ART['hungry']?.file).toBe('feel-hungry-v2');
  });
});

describe('😀 "How was it?" (感想・様子) is the same character too', () => {
  const group = rows.filter(r => r.set === 'How was it?');
  const fine = readFileSync(join(PUBLIC, 'vocab/feel-fine.svg'), 'utf8'); const frame = /viewBox="([^"]+)"/.exec(fine)![1];
  it('3D: every word is the feelings child in fine’s frame', () => {
    expect(group.length).toBeGreaterThanOrEqual(16);
    for (const r of group) {
      expect(r.d3.k, r.w).toBe('clay'); const svg = readFileSync(join(PUBLIC, (r.d3 as { url: string }).url), 'utf8');
      expect(/viewBox="([^"]+)"/.exec(svg)![1], r.w).toBe(frame); expect(svg, r.w).toContain('id="c55C08A"');
    }
  });
  it('drawings: every word is the drawn child', () => {
    for (const r of group) { expect(r.draw.k, r.w).toBe('bg'); expect(urlsOf(r.draw)[0], r.w).toContain(encodeURIComponent('#36C27A')); }
  });
});

describe('🧊 finished 3D batches stay one clay set (no Microsoft 3D mixed in)', () => {
  for (const g of ['Jobs', 'Action words', 'My things', 'Places', 'How was it?', 'Body', 'Fun and play', 'School events', 'School supplies', 'Size and speed', 'Directions', 'Japanese food', 'Personality', 'Stationery', 'Instruments', 'Dessert', 'Greetings', 'Shapes', 'Games', 'Subjects', 'Talk tools', 'People', 'World', 'Saving nature', 'Town', 'School places', 'Sports', 'Events of the year', 'Fruit and vegetables', 'Ingredients', 'Clothes', 'Bugs', 'Landmarks (extra)'])
    it(g, () => {
      const group = rows.filter(r => r.set === g); expect(group.length, g).toBeGreaterThan(3);
      for (const r of group) expect(r.d3.k, `${g}: ${r.w} ${r.p}`).toBe('clay');
    });
  it('Grade 5 Food', () => { for (const r of rows.filter(x => x.set === 'Food' && x.grade === 5)) expect(r.d3.k, r.w).toBe('clay'); });
});

describe('switching the mode updates every picture', () => {
  it('React pictures follow the mode', () => {
    const before = getPicMode(); let calls = 0; const off = onPicMode(() => { calls++; });
    act(() => setPicModeValue('3d'));
    const { container } = render(<VocabularyEmoji word="hungry" p="🍽️" className="u-pic" />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/vocab/feel-hungry-v2.svg');
    act(() => setPicModeValue('draw'));
    let el = container.firstElementChild as HTMLElement;
    expect(container.querySelector('img')).toBeNull(); expect(el.getAttribute('data-w')).toBe('hungry'); expect(el.textContent).toBe('🍽️');
    act(() => setPicModeValue('emoji'));
    el = container.firstElementChild as HTMLElement; expect(el.hasAttribute('data-vocab')).toBe(false); expect(el.textContent).toBe('🍽️');
    expect(calls).toBeGreaterThanOrEqual(3); off();
    act(() => setPicModeValue(before));
  });
  it('the page painter paints the same decision', () => {
    const before = getPicMode();
    const el = document.createElement('span'); el.className = 'u-pic'; el.dataset['w'] = 'happy'; el.textContent = '😊'; document.body.appendChild(el);
    setPicModeValue('draw'); rescan();
    expect(el.classList.contains('ua-drawn')).toBe(true); expect(el.classList.contains('ua-fam-draw')).toBe(true); expect(el.classList.contains('ua-3d')).toBe(false); expect(el.dataset['uaSrc']).toBe('drawing');
    setPicModeValue('3d'); rescan();
    expect(el.classList.contains('ua-3d')).toBe(true); expect(el.style.backgroundImage).toContain('/vocab/feel-happy.svg');
    setPicModeValue('emoji'); rescan();
    expect(el.classList.contains('ua-drawn')).toBe(false); expect(el.style.backgroundImage).toBe('');
    el.remove(); setPicModeValue(before);
  });
});
