// @vitest-environment jsdom
/* 🕵️ R or O? Sound Detective: equal R and O, pictures shipped, letters picked right, in Song Hub. */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { LINES, PICS, letterOf, lineWords, lineStarts, RoSong } from './rosong';
import { HUB_SONGS } from './songhub';

afterEach(() => cleanup());

describe('R or O? Sound Detective', () => {
  it('gives R and O the same number of sung letter words', () => {
    let r = 0, o = 0;
    LINES.forEach(l => [...l.line.split(' '), ...(l.echo || '').split(' ')].forEach(w => { const x = letterOf(w); if (x === 'R') r++; if (x === 'O') o++; }));
    expect(r).toBeGreaterThan(20);
    expect(Math.abs(r - o)).toBeLessThanOrEqual(3);
  });
  it('knows which letter a word is about', () => {
    expect(['R,', 'arr,', 'Arr!', 'car,', 'star,', 'ARR!', 'アール'].map(letterOf)).toEqual(Array(7).fill('R'));
    expect(['O,', 'oh', 'Oh!', 'snow,', 'go,', 'オー'].map(letterOf)).toEqual(Array(6).fill('O'));
    expect(['or', 'round,', 'listen,', 'Sound'].map(letterOf)).toEqual([null, null, null, null]);
  });
  it('reads word times in order, katakana as romaji, and line starts never go back', () => {
    const W: { w: string; s: number }[] = []; let t = 1;
    LINES.forEach(l => [...l.line.split(' '), ...(l.echo || '').split(' ')].forEach(w => W.push({ w: w.replace('アール', 'aaru').replace('オー', 'oo'), s: (t += .3) })));
    const LW = lineWords(W), ST = lineStarts(LW);
    LW.forEach(l => expect([...l.line, ...l.echo].every(x => x > 0)).toBe(true));
    for (let i = 1; i < ST.length; i++) expect(ST[i]).toBeGreaterThan(ST[i - 1]);
  });
  it('the shipped song.json gives every line and echo word its own sung time', () => {
    const W = JSON.parse(readFileSync('public/rosong/song.json', 'utf8'));
    const LW = lineWords(W), ST = lineStarts(LW);
    LW.forEach((l, i) => expect([...l.line, ...l.echo].filter(x => x < 0).length, LINES[i].line).toBe(0));
    for (let i = 1; i < ST.length; i++) expect(ST[i]).toBeGreaterThan(ST[i - 1]);
    const st: Record<number, number> = {}; W.forEach((w: any) => { st[w.s] = (st[w.s] || 0) + 1; });
    expect(Math.max(...Object.values(st))).toBeLessThan(3); /* no 3 words stacked on one time */
  });
  it('ships the song and every picture', () => {
    expect(existsSync('public/rosong/song.mp3')).toBe(true);
    expect(existsSync('public/rosong/song.json')).toBe(true);
    for (const p of PICS) expect(existsSync(`public/rosong/${p}.webp`), p).toBe(true);
  });
  it('is a Song Hub card and renders with both letters', () => {
    expect(HUB_SONGS.map(s => s.id)).toContain('rosong');
    (globalThis as any).fetch = async () => ({ ok: false, status: 404, headers: { get: () => null } });
    const { getByLabelText, container } = render(<RoSong />);
    expect(getByLabelText('Play')).toBeTruthy();
    expect(container.querySelectorAll('.rs-let').length).toBe(2);
  });
});
