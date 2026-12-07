// @ts-nocheck -- test file: reads files from public/
/* 🍔 Clay Kitchen: Order Up!: registered in the Fun Zone, keeps its own music box,
   reads #s= food words from the Hub, has its diner art slot, uses hubSay, and checks trays accurately. */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { FUN_GAMES, FZ_INFO } from '../funzone';
import { OWN_MUSIC } from '../gamemusic';

const DIR = 'public/clayk/';
const html = readFileSync(DIR + 'index.html', 'utf8');

/** Extract and run the pure order-checking functions directly from public/clayk/index.html */
function loadOrderEngine() {
  const mStart = html.indexOf('const FOODS = [');
  const mEnd = html.indexOf('/* ---------- 5 original stop-motion clay customers');
  const slice = html.slice(mStart, mEnd).replace(/const HUB_FOODS = parseHubFoods\(location\.hash\);[\s\S]*?const ACTIVE_MENU = .*?;/, '');
  const fn = new Function(slice + '\nreturn { FOODS, checkTray, parseHubFoods, orderSentence, orderTotal };');
  return fn();
}

describe('Clay Kitchen: Order Up!', () => {
  it('is a Fun Zone game with a teacher card and its own music', () => {
    expect(FUN_GAMES.clayk?.name).toBe('Clay Kitchen: Order Up!');
    expect(FUN_GAMES.clayk?.emoji).toBe('🍔');
    expect(FZ_INFO.clayk).toBeTruthy();
    expect(OWN_MUSIC.has('clayk')).toBe(true);
  });

  it('reads #s=, has its art/diner.webp slot, and uses hubSay', () => {
    expect(html).toMatch(/\[#&\]s=/);
    expect(html).toMatch(/art\/diner\.webp/);
    expect(html).toMatch(/async function hubSay/);
    expect(html).toMatch(/hubSay\(/);
  });

  it('has a valid clayk.tsv voice batch for Colab recording', () => {
    const tsvPath = 'scripts/colab/voice-batches/clayk.tsv';
    expect(existsSync(tsvPath)).toBe(true);
    const lines = readFileSync(tsvPath, 'utf8').trim().split(/\r?\n/);
    expect(lines[0]).toBe('key\tpack\ttext\tspeech');
    expect(lines.length).toBeGreaterThan(50);
    for (const row of lines.slice(1)) {
      const cols = row.split('\t');
      expect(cols.length).toBe(4);
      expect(cols[1]).toBe('clayk');
    }
  });

  it('order checker accepts right trays and rejects wrong counts or extra items', () => {
    const { checkTray, orderTotal, parseHubFoods } = loadOrderEngine();

    // Right single & multi-item trays
    expect(checkTray([{ id: 'hamburger', qty: 1 }], ['hamburger']).ok).toBe(true);
    expect(
      checkTray(
        [{ id: 'hamburger', qty: 1 }, { id: 'orange juice', qty: 2 }],
        ['orange juice', 'hamburger', 'orange juice']
      ).ok
    ).toBe(true);

    // Rejects wrong counts (too few or too many)
    const tooFew = checkTray([{ id: 'orange juice', qty: 2 }], ['orange juice']);
    expect(tooFew.ok).toBe(false);
    expect(tooFew.hint).toMatch(/two orange juices/i);

    const tooMany = checkTray([{ id: 'onigiri', qty: 2 }], ['onigiri', 'onigiri', 'onigiri']);
    expect(tooMany.ok).toBe(false);
    expect(tooMany.hint).toMatch(/too many/i);

    // Rejects missing or unrequested items
    expect(checkTray([{ id: 'ramen', qty: 1 }], []).ok).toBe(false);
    expect(checkTray([{ id: 'ramen', qty: 1 }], ['ramen', 'apple']).ok).toBe(false);

    // Price calculation & Hub #s= food matching
    expect(orderTotal([{ id: 'hamburger', qty: 1 }, { id: 'fries', qty: 1 }])).toBe(500);
    const matched = parseHubFoods('#s=' + encodeURIComponent(JSON.stringify(['hamburger', 'juice', 'onigiri', 'ramen', 'milk', 'apple'])));
    expect(matched.length).toBe(6);
  });
});
