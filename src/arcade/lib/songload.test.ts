import { describe, it, expect, vi } from 'vitest';
import { loadSong } from './songload';

describe('loadSong', () => {
  it('downloads the whole song with progress, then reuses it', async () => {
    const chunks = [new Uint8Array(30), new Uint8Array(70)];
    const body = { getReader: () => { let i = 0; return { read: async () => i < chunks.length ? { done: false, value: chunks[i++] } : { done: true, value: undefined } }; } };
    const fetchMock = vi.fn(async () => ({ ok: true, status: 200, body, headers: { get: (k: string) => (k === 'content-length' ? '100' : 'audio/mpeg') } }));
    vi.stubGlobal('fetch', fetchMock);
    (URL as any).createObjectURL = () => 'blob:song';
    const seen: number[] = [];
    const job = loadSong('/test/song.mp3'); job.subs.add(() => seen.push(job.pct));
    expect(await job.done).toBe('blob:song');
    expect(seen).toContain(0.3); expect(job.pct).toBe(1); expect(job.url).toBe('blob:song');
    expect(loadSong('/test/song.mp3')).toBe(job);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('marks a failed download so it can be retried', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404, headers: { get: () => null } })));
    const job = loadSong('/test/missing.mp3');
    await expect(job.done).rejects.toThrow();
    expect(job.failed).toBe(true);
    expect(loadSong('/test/missing.mp3')).not.toBe(job);
  });
});
