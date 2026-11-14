// @ts-nocheck
import { describe, it, expect, vi } from 'vitest';
import { mergeSync, fp, unionById } from './radarSync';

describe('🔄 radar sync merge', () => {
  it('first sync on a new phone: the laptop games arrive, nothing on the phone is lost', () => {
    const laptop = { archive: [{ id: 'g1', at: 3 }, { id: 'g2', at: 2 }], mistakes: [{ id: 'm1' }], stats: { games: 2 }, mastery: { s: 'laptop' } };
    const phone = { archive: [{ id: 'p1', at: 4 }], stats: { games: 1 } };
    const M = mergeSync(phone, laptop, null);
    expect(M.data.archive.map(x => x.id)).toEqual(['p1', 'g1', 'g2']);
    expect(M.data.mistakes).toEqual([{ id: 'm1' }]);
    expect(M.data.stats).toEqual({ games: 2 }); /* the richer side (more analysed games) gives the single values */
    expect(M.data.mastery).toEqual({ s: 'laptop' });
    expect(M.parts.find(p => p.key === 'archive').added).toBe(2);
  });
  it('after a sync, only the side that changed a part decides it (an old value never comes back)', () => {
    const base0 = { stats: { games: 2 }, deck: [{ id: 'c1', box: 0 }] };
    const base = Object.fromEntries(Object.entries(base0).map(([k, v]) => [k, fp(v)]));
    /* the laptop moved card c1 up a box; the phone did nothing */
    const cloud = { stats: { games: 2 }, deck: [{ id: 'c1', box: 1 }] };
    const phone = { stats: { games: 2 }, deck: [{ id: 'c1', box: 0 }] };
    expect(mergeSync(phone, cloud, base).data.deck).toEqual([{ id: 'c1', box: 1 }]);
    /* the phone changed stats; the cloud did not → the phone's stats go up */
    const phone2 = { stats: { games: 3 }, deck: [{ id: 'c1', box: 0 }] };
    expect(mergeSync(phone2, { ...base0 }, base).data.stats).toEqual({ games: 3 });
  });
  it('both sides added games → combined, this device wins a tie on the same id', () => {
    const base = { archive: fp([{ id: 'a' }]) };
    const M = mergeSync({ archive: [{ id: 'b', v: 'phone' }, { id: 'a' }] }, { archive: [{ id: 'b', v: 'laptop' }, { id: 'c' }, { id: 'a' }] }, base);
    expect(M.data.archive).toEqual([{ id: 'b', v: 'phone' }, { id: 'a' }, { id: 'c' }]);
  });
  it('an empty cloud never wipes the device, an empty device takes the cloud', () => {
    expect(mergeSync({ games: [{ id: 1 }] }, {}, null).data.games).toEqual([{ id: 1 }]);
    expect(mergeSync({}, { games: [{ id: 1 }] }, null).data.games).toEqual([{ id: 1 }]);
  });
  it('union keeps the cap but never drops this device’s own entries', () => {
    expect(unionById([{ id: 1 }, { id: 2 }], [{ id: 3 }], 'id', 2)).toEqual([{ id: 1 }, { id: 2 }]);
    expect(unionById([{ id: 1 }], [{ id: 2 }, { id: 1 }], 'id', 5)).toEqual([{ id: 1 }, { id: 2 }]);
  });
});

describe('🔄 syncRadar round trip (fake cloud)', () => {
  it('laptop → cloud → phone: the phone ends up with the laptop games, then the cloud has both', async () => {
    let row: any = null;
    vi.doMock('./radarCloud', () => ({
      cloudLoad: async () => ({ ok: true, backup: row, at: '' }),
      cloudSave: async (_pp: string, b: any) => { row = JSON.parse(JSON.stringify(b)); return { ok: true, kb: 1 }; },
    }));
    vi.resetModules();
    const { syncRadar } = await import('./radarSync');
    const mk = () => { const m = new Map(); return { get: (k, d) => (m.has(k) ? JSON.parse(m.get(k)) : d), set: (k, v) => m.set(k, JSON.stringify(v)), del: k => m.delete(k) }; };
    const K = k => 'radar.t.' + k;
    const laptop = mk(), phone = mk();
    laptop.set(K('cloud.pp'), 'my long passphrase'); phone.set(K('cloud.pp'), 'my long passphrase');
    laptop.set(K('archive'), [{ id: 'g1' }, { id: 'g2' }]);
    expect((await syncRadar(laptop, K, 'teacher')).ok).toBe(true);
    phone.set(K('archive'), [{ id: 'p1' }]);
    const r = await syncRadar(phone, K, 'teacher');
    expect(r.ok && r.got).toBe(2);
    expect(phone.get(K('archive'), []).map(x => x.id)).toEqual(['p1', 'g1', 'g2']);
    expect(row.data.archive.map(x => x.id)).toEqual(['p1', 'g1', 'g2']);
    const r2 = await syncRadar(laptop, K, 'teacher');
    expect(r2.ok && r2.got).toBe(1);
    expect(laptop.get(K('archive'), []).length).toBe(3);
    vi.doUnmock('./radarCloud');
  });
});
