// Activities phase 10 (9 Dec 2026): Clay Ocean Chain (G6) + Clay Clock Tower Day (G4)
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ACT_FIT, fitsGrade, recommendActs } from './actfit';
import { GUIDES } from './howto';
import { EXTRA } from './howto-extra';
import { OWN_MUSIC } from './gamemusic';
import { SHAPE_ACTS } from './shapeact';

const pub = (url: string) => resolve(__dirname, '../../../public', url.replace(/^\//, ''));

describe('phase 10: Clay Ocean Chain (G6) + Clay Clock Tower Day (G4)', () => {
  it('both activities are registered with grade fit, guides, notes, OWN_MUSIC, and SHAPE_ACTS', () => {
    expect(fitsGrade('oceanchain', 6)).toBe(true);
    expect(fitsGrade('oceanchain', 7)).toBe(true);
    expect(fitsGrade('oceanchain', 4)).toBe(false);

    expect(fitsGrade('clocktower', 4)).toBe(true);
    expect(fitsGrade('clocktower', 5)).toBe(true);
    expect(fitsGrade('clocktower', 6)).toBe(false);
    expect(fitsGrade('clocktower', 3)).toBe(false);

    for (const id of ['oceanchain', 'clocktower']) {
      expect(ACT_FIT[id], id).toBeTruthy();
      expect(GUIDES[id], id).toBeTruthy();
      expect(EXTRA[id], id).toBeTruthy();
      expect(OWN_MUSIC.has(id), id).toBe(true);
      expect(SHAPE_ACTS[id], id).toBeTruthy();
      for (const n of [1, 2, 3]) {
        expect(existsSync(pub(`/clayart/howto/${id}-${n}.webp`)), `${id}-${n}`).toBe(true);
      }
    }
    expect(recommendActs(6, 'Save the animals. Sea turtles eat jellyfish. We can start from the 4Rs.')).toContain('oceanchain');
    expect(recommendActs(4, "What time is it? It's seven o'clock.")).toContain('clocktower');
  });

  it('every image named in both pages exists on disk', () => {
    const oc = readFileSync(pub('/oceanchain/index.html'), 'utf8');
    const ct = readFileSync(pub('/clocktower/index.html'), 'utf8');

    // Direct art/*.webp references in HTML/JS
    for (const m of oc.matchAll(/art\/([a-z0-9-]+)\.webp/g)) {
      expect(existsSync(pub(`/oceanchain/art/${m[1]}.webp`)), `oceanchain:${m[1]}`).toBe(true);
    }
    for (const m of ct.matchAll(/art\/([a-z0-9-]+)\.webp/g)) {
      expect(existsSync(pub(`/clocktower/art/${m[1]}.webp`)), `clocktower:${m[1]}`).toBe(true);
    }

    // Dynamic Ocean Chain images: 3 worlds, 4 diver poses, 13 creatures x2 poses, bag x2
    for (const w of ['reef', 'open', 'polar']) expect(existsSync(pub(`/oceanchain/art/${w}.webp`)), w).toBe(true);
    for (const p of ['wave', 'point', 'think', 'cheer']) expect(existsSync(pub(`/oceanchain/art/diver-${p}.webp`)), p).toBe(true);
    for (const c of ['plankton', 'krill', 'fish', 'jellyfish', 'crab', 'squid', 'octopus', 'turtle', 'penguin', 'dolphin', 'seal', 'shark', 'orca']) {
      expect(existsSync(pub(`/oceanchain/art/${c}-idle.webp`)), `${c}-idle`).toBe(true);
      expect(existsSync(pub(`/oceanchain/art/${c}-happy.webp`)), `${c}-happy`).toBe(true);
    }
    for (const b of ['bag-idle', 'bag-caught']) expect(existsSync(pub(`/oceanchain/art/${b}.webp`)), b).toBe(true);

    // Dynamic Clock Tower images: 8 scenes, 6 Hana poses, 3 Tokei poses, 3 sky sprites, 8 props
    for (const bg of ['kitchen', 'gate', 'classroom', 'lunch', 'park', 'living', 'bath', 'bedroom']) expect(existsSync(pub(`/clocktower/art/${bg}.webp`)), bg).toBe(true);
    for (const hp of ['wave', 'eat', 'run', 'study', 'yawn', 'sleep']) expect(existsSync(pub(`/clocktower/art/hana-${hp}.webp`)), hp).toBe(true);
    for (const tp of ['sit', 'point', 'happy']) expect(existsSync(pub(`/clocktower/art/tokei-${tp}.webp`)), tp).toBe(true);
    for (const sk of ['sun', 'moon', 'cloud']) expect(existsSync(pub(`/clocktower/art/sky-${sk}.webp`)), sk).toBe(true);
    for (const pr of ['breakfast', 'randoseru', 'pencil', 'lunchtray', 'ball', 'snack', 'duck', 'pillow']) expect(existsSync(pub(`/clocktower/art/prop-${pr}.webp`)), pr).toBe(true);
  });

  it('Ocean Chain fact table is biologically accurate and never accepts carnivores eating plankton or plastic bags', () => {
    const oc = readFileSync(pub('/oceanchain/index.html'), 'utf8');
    const block = oc.match(/const FACTS = \[([\s\S]*?)\];/);
    expect(block).toBeTruthy();
    const pairs = [...block![1]!.matchAll(/\['([a-z]+)',\s*'([a-z]+)'\]/g)].map(m => [m[1]!, m[2]!] as [string, string]);
    expect(pairs.length).toBe(18);

    const ALLOWED = new Set([
      'fish:plankton', 'jellyfish:plankton', 'krill:plankton',
      'turtle:jellyfish', 'turtle:crab',
      'squid:fish', 'octopus:crab',
      'dolphin:fish', 'dolphin:squid',
      'penguin:krill', 'penguin:fish',
      'seal:fish', 'seal:penguin', 'seal:squid',
      'shark:seal', 'shark:squid',
      'orca:seal', 'orca:penguin',
    ]);
    for (const [e, f] of pairs) {
      expect(ALLOWED.has(`${e}:${f}`), `${e} eats ${f}`).toBe(true);
      expect(f).not.toBe('bag');
      expect(e).not.toBe('bag');
    }
    const carnivores = new Set(['shark', 'orca', 'dolphin', 'seal', 'octopus', 'squid', 'turtle', 'penguin']);
    for (const [e, f] of pairs) {
      if (carnivores.has(e)) expect(f, `${e} must not eat plankton`).not.toBe('plankton');
    }
  });

  it('Clock Tower maths: hour hand follows minute hand proportionally and snapping works for oclock and half', () => {
    const ct = readFileSync(pub('/clocktower/index.html'), 'utf8');
    const fnSrc = ct.match(/function clockAngles[\s\S]*?function snapMinutes[\s\S]*?\n\}/);
    expect(fnSrc).toBeTruthy();
    const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
    const { clockAngles, snapMinutes } = new Function('clamp', `${fnSrc![0]}\nreturn { clockAngles, snapMinutes };`)(clamp);

    // At 3:00, minute hand is at -pi/2 (12), hour hand is at 0 (3)
    const a300 = clockAngles(3 * 60);
    expect(a300.minAngle).toBeCloseTo(-Math.PI / 2, 5);
    expect(a300.hourAngle).toBeCloseTo(0, 5);

    // At 3:30, minute hand is at +pi/2 (6), hour hand has moved halfway to 4 (pi/12 = 15 deg past 3)
    const a330 = clockAngles(3 * 60 + 30);
    expect(a330.minAngle).toBeCloseTo(Math.PI / 2, 5);
    expect(a330.hourAngle).toBeCloseTo(Math.PI / 12, 5);

    // Snapping
    expect(snapMinutes(7 * 60 + 22, 'oclock')).toBe(7 * 60);
    expect(snapMinutes(7 * 60 + 40, 'oclock')).toBe(8 * 60);
    expect(snapMinutes(7 * 60 + 22, 'half')).toBe(7 * 60 + 30);
    expect(snapMinutes(7 * 60 + 48, 'mixed')).toBe(8 * 60);
  });

  it('both pages define vPreload, allLines, and missing() test hooks', () => {
    for (const [path, hook] of [['/oceanchain/index.html', 'window.__oc'], ['/clocktower/index.html', 'window.__ct']] as const) {
      const html = readFileSync(pub(path), 'utf8');
      expect(html, path).toContain('async function vPreload');
      expect(html, path).toContain('function allLines()');
      expect(html, path).toContain('async missing()');
      expect(html, path).toContain(hook);
    }
  });

  it('9 Dec fixes: every chain link gets its own row, all four Rs, Hana on the clay stage', () => {
    const oc = readFileSync(pub('/oceanchain/index.html'), 'utf8');
    expect(oc).toContain('const slots = Math.max(cfg.n, ordered.length, 3)'); // one row per link, nothing stacked
    expect(oc).toContain('rDone.length < 4'); // the class taps Refuse, Reduce, Reuse and Recycle
    const ct = readFileSync(pub('/clocktower/index.html'), 'utf8');
    expect(ct).toContain('await spinTo(targetMinutes);'); // Tokei turns the clock, then asks "What time is it?"
    expect(ct).toContain('function showAnswers('); // the class answers with a card, the clock is not reset
    expect(ct).toContain('round "wipe" window'); // Hana reacts in a round window, not inside the photo
    expect(ct).not.toContain("drawSprite(IMG['hana-' + hanaPose], 760, 646 - hj, 370"); // old oversized Hana
  });

  it('9 Dec: grounded characters, matching scenes, and a cute loader on every stand-alone game', () => {
    const cd = readFileSync(pub('/claydiner/index.html'), 'utf8');
    expect(cd).toContain('custFeet()'); // diner customers' feet are under the real screen edge
    const ct = readFileSync(pub('/clocktower/index.html'), 'utf8');
    expect(ct).toMatch(/await spinTo\(targetMinutes\);\s*\/\/[^\n]*\n\s*setBg\(st\.bg\); hanaPose = st\.hana;/); // the place changes with the clock
    expect(ct).toContain("{ id: 'snack',     bg: 'kitchen-snack', hana: 'eat',"); // snack time at home, with the snack set on the table
    expect(ct).toContain("{ id: 'school',    bg: 'house-gate', hana: 'run',"); // 8:00: Hana leaves home through the gate
    expect(ct).toContain("hana: 'bath',"); // bath time: towel on her head, rubber duck
    for (const f of ['kitchen-breakfast', 'kitchen-snack', 'house-gate', 'hana-bath']) expect(existsSync(pub(`/clocktower/art/${f}.webp`)), f).toBe(true);
    expect(existsSync(pub('/shared/cute-loader.js'))).toBe(true);
    for (const id of ['clayk', 'claymuseum', 'fireflies', 'foodstall', 'kakashi', 'moonlight', 'paperboat', 'snowball', 'surf', 'taikotrain', 'txrush', 'ukiyoe', 'windowtown'])
      { const h = readFileSync(pub(`/${id}/index.html`), 'utf8'); expect(h, id).toContain('../shared/cute-loader.js'); expect(h, id).toContain(`data-icon="${id}"`); expect(existsSync(pub(`/shared/icons/${id}.webp`)), id).toBe(true); }
    for (const ic of ['randoseru', 'game', 'mewo', 'dreamfriend', 'escape', 'party', 'monkey', 'blunder', 'theatre', 'cinema', 'world']) expect(existsSync(pub(`/shared/icons/${ic}.webp`)), ic).toBe(true);
  });
  it('9 Dec: Ibaraki Flower Park — every sentence has one marked mistake, three seeds, and the fix among them', () => {
    expect(fitsGrade('flowerpark', 5)).toBe(true); expect(fitsGrade('flowerpark', 9)).toBe(true); expect(fitsGrade('flowerpark', 4)).toBe(false);
    for (const m of [ACT_FIT, GUIDES, EXTRA, SHAPE_ACTS]) expect(m['flowerpark']).toBeTruthy();
    expect(OWN_MUSIC.has('flowerpark')).toBe(true);
    for (const n of [1, 2, 3]) expect(existsSync(pub(`/clayart/howto/flowerpark-${n}.webp`))).toBe(true);
    const fp = readFileSync(pub('/flowerpark/index.html'), 'utf8');
    for (const a of ['nemophila', 'tulip', 'rose', 'plum', 'sunflower', 'kochia', 'dusk', 'bouquet']) expect(existsSync(pub(`/flowerpark/art/${a}.webp`)), a).toBe(true);
    expect(existsSync(pub('/shared/icons/flowerpark.webp'))).toBe(true);
    /* 10 Dec: the bank moved to bank.js, sorted by grade and unit: every NH5–NH3 unit has at least 6 sentences */
    const bank = readFileSync(pub('/flowerpark/bank.js'), 'utf8'); const win: any = {}; new Function('window', bank)(win);
    const B: { u: string; s: string; opts: string[]; h: string; j: string }[] = win.FP_BANK;
    expect(B.length).toBeGreaterThanOrEqual(250);
    const per: Record<string, number> = {};
    for (const it of B) {
      expect((it.s.match(/\{[^}]*\}/g) || []).length, it.s).toBe(1);
      expect(it.opts.length, it.s).toBe(3); expect(new Set(it.opts).size, it.s).toBe(3);
      expect(it.h && it.j, it.s).toBeTruthy();
      expect(['nemophila', 'tulip', 'rose', 'plum', 'sunflower', 'kochia']).toContain(win.FP_GARDEN_OF(it.u));
      per[it.u] = (per[it.u] || 0) + 1;
    }
    for (const u of ['g5u1', 'g5u8', 'g6u1', 'g6u8', 'g7u1', 'g7u10', 'g8u1', 'g8u7', 'g9u1', 'g9u6']) expect(per[u] || 0, u).toBeGreaterThanOrEqual(6);
    const fpAll = fp + bank;
    for (const real of ['I can {} baseball.', 'I can {speaking} English.', 'It is from {myself}.']) expect(fpAll).toContain(real); // from the class reports
    expect(fp).toContain('window.__fp');
  });
  it('10 Dec: Echo Reef uses the clay sea friends; Word Snake visits the real gardens', () => {
    const cl = readFileSync(resolve(__dirname, 'classics.tsx'), 'utf8'); const sn = readFileSync(resolve(__dirname, 'snake.tsx'), 'utf8');
    for (const f of ['turtle', 'crab', 'dolphin', 'octopus']) for (const m of ['idle', 'happy']) { expect(cl).toContain(`id: '${f}'`); expect(existsSync(pub(`/oceanchain/art/${f}-${m}.webp`)), f + m).toBe(true); }
    expect(existsSync(pub('/oceanchain/art/reef.webp'))).toBe(true);
    for (const g of ['nemophila', 'tulip', 'sunflower', 'rose', 'plum', 'kochia']) { expect(sn).toContain(`id: '${g}'`); expect(existsSync(pub(`/flowerpark/art/${g}.webp`)), g).toBe(true); }
  });
});
