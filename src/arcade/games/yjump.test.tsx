// @vitest-environment jsdom
/* 🦘 Y Jump Party!: lyric lines in time order, every picture shipped, Y words found, and it sits in Song Hub next to Y Groove. */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { LINES, PICS, isY, lineAt, lineWords, YJump } from './yjump';
import { HUB_SONGS } from './songhub';

afterEach(() => cleanup());

describe('Y Jump Party!', () => {
  it('has 24 lines in time order, inside the 100 s song', () => {
    expect(LINES).toHaveLength(24);
    LINES.forEach((l, i) => { if (i) expect(l.t).toBeGreaterThan(LINES[i - 1].t); expect(l.t).toBeLessThan(100.4); });
    expect(lineAt(0)).toBe(-1);
    expect(lineAt(LINES[18].t + .1)).toBe(18);
    expect(LINES[18].act).toBe('freeze');
  });
  it('every sung word and echo has its own time from song.json, in order', () => {
    const W = JSON.parse(readFileSync('public/yjump/song.json', 'utf8'));
    const LW = lineWords(W), all: number[] = [];
    LW.forEach((l, i) => { const ts = [...l.line, ...l.echo]; expect(ts.every(x => x >= 0), LINES[i].line).toBe(true); all.push(...ts); expect(LINES[i].t).toBeCloseTo(l.line[0] - .1, 1); });
    for (let i = 1; i < all.length; i++) expect(all[i]).toBeGreaterThanOrEqual(all[i - 1]);
  });
  it('ships every picture and the song', () => {
    for (const p of PICS) expect(existsSync(`public/yjump/${p}.webp`), p).toBe(true);
    expect(existsSync('public/yjump/song.mp3')).toBe(true);
    expect(existsSync('public/yjump/song.json')).toBe(true);
    expect(existsSync('public/yjump/video.mp4')).toBe(true);
  });
  it('lights up the /j/ Y words', () => {
    expect(['Yellow', 'yo-yo,', 'yuh,', 'Yes!', 'Y,', "you're"].every(isY)).toBe(true);
    expect(['say?', 'hooray!', 'kitty,'].some(isY)).toBe(false);
  });
  it('is a new Song Hub card and Y Groove is still there', () => {
    const ids = HUB_SONGS.map(s => s.id);
    expect(ids).toContain('yjump'); expect(ids).toContain('ygroove');
  });
  it('renders the stage with the play button', () => {
    (globalThis as any).fetch = async () => ({ ok: false, status: 404, headers: { get: () => null } });
    const { getByLabelText, getByText, container } = render(<YJump />);
    expect(getByLabelText('Play')).toBeTruthy();
    expect(container.querySelectorAll('.yj-pic img').length).toBe(PICS.length);
    fireEvent.click(getByText('📺 Video'));
    expect(container.querySelector('.yj-film video')?.getAttribute('src')).toBe('/yjump/video.mp4');
  });
});
