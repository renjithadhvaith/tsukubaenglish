// @ts-nocheck -- test file: mocks and index lookups
/* 🏮 Sky Lantern Night: registration, the word list from a unit, the engine starts and stops cleanly, and the teacher panel. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { GAME_META } from '../meta';
import { HELP } from '../help';
import { SENTENCE_GAMES } from '../sentences';
import { OWN_MUSIC } from '../gamemusic';
import { lanternWords, SkyLantern } from './SkyLantern';

let teacher = false;
vi.mock('../../lib/locks', () => ({ useLocks: () => ({ teacher }) }));
vi.mock('../../lib/voicepack', () => ({ sharedAudio: () => null, vpSlicePCM: async () => null }));
const started: { opts: any; set: any; destroy: any }[] = [];
vi.mock('./engine', () => ({ startSky: (_c: HTMLCanvasElement, opts: any) => { const s = { opts, set: vi.fn(), destroy: vi.fn(), wordsMade: () => 0 }; started.push(s); return s; } }));
afterEach(() => { cleanup(); started.length = 0; teacher = false; localStorage.clear(); });
const it8 = (w: string, j = '') => ({ w, p: '', j, group: 'x' });
const ctx = (over = {}) => ({ gid: 'g5', grade: 5, pool: [], all: [], sents: [], choice: 'pic', tv: false, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over }) as any;

describe('registration', () => {
  it('has meta, help, a component, and keeps its own music', () => {
    const m = GAME_META.find(g => g.id === 'lanterns');
    expect(m?.tab).toBe('Sounds'); expect(m?.need([], [], [])).toBeNull();
    expect(HELP.lanterns).toBeTruthy(); expect(SENTENCE_GAMES.lanterns).toBeTruthy(); expect(OWN_MUSIC.has('lanterns')).toBe(true);
  });
});

describe('lanternWords', () => {
  it('keeps single short words, lowercased, once, with the Japanese', () => {
    const r = lanternWords([it8('Cat', 'ねこ'), it8('ice cream'), it8('banana'), it8('cat'), it8("it's"), it8('a'), it8('dog', 'いぬ')]);
    expect(r).toEqual([['cat', 'ねこ'], ['dog', 'いぬ']]);
  });
});

describe('SkyLantern screen', () => {
  it('starts the engine with unit words and stops it on leave', () => {
    const c = ctx({ pool: [it8('cat', 'ねこ'), it8('dog', 'いぬ'), it8('sun', 'たいよう')] });
    const { unmount } = render(<SkyLantern ctx={c} />);
    expect(started).toHaveLength(1);
    expect(started[0].opts.words.map((w: string[]) => w[0])).toEqual(['cat', 'dog', 'sun']);
    started[0].opts.onWord('cat'); expect(c.record).toHaveBeenCalledWith('cat', true);
    unmount(); expect(started[0].destroy).toHaveBeenCalled();
  });
  it('falls back to the starter list with too few short words', () => {
    render(<SkyLantern ctx={ctx({ pool: [it8('baseball')] })} />);
    expect(started[0].opts.words).toBeUndefined();
  });
  it('shows the ⚙️ only to the teacher, and settings reach the engine', () => {
    render(<SkyLantern ctx={ctx()} />);
    expect(screen.queryByTestId('sky-gear')).toBeNull();
    cleanup(); started.length = 0; teacher = true;
    render(<SkyLantern ctx={ctx()} />);
    fireEvent.click(screen.getByTestId('sky-gear'));
    fireEvent.click(screen.getByLabelText(/Free play/));
    const last = started[0].set.mock.calls.at(-1)[0];
    expect(last.free).toBe(true);
    expect(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.includes('sky.settings'))!)!).words).toBe('free');
  });
});

describe('letter sounds', () => {
  it('has a sound file for every letter (c uses /k/)', async () => {
    const fs = await import('node:fs');
    const have = new Set(fs.readdirSync('public/voice/phonics').map((f: string) => f.replace('.mp3', '')));
    expect([...'abdefghijklmnopqrstuvwxyz'].filter(c => !have.has(c))).toEqual([]);
  });
});
