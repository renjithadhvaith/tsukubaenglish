/* 🗣️ Short-word fix list (Nov 2026).
   Kokoro reads a line of only one to three words badly: with so little text it adds a sound in front
   ("green" → "a green", "you" → "uo", "H" → "lee") or bends the word ("peach" → "pe-a-ch"). The voice notebook now
   says such a line inside a short carrier sentence and keeps only the word (scripts/colab, SHORT_LINE_FIX).
   The clips already on the site were made the old way, so they must be made again. This builds that list:
   every word of every unit (ES and JHS), every letter, and every other short line the voice list already has.
   Rows are  key ⇥ pack ⇥ visible ⇥ speech  (voiceRow), for notebook step 6 with REDO_UPLOADED ticked. */
import { DATA } from '../data/units';
import { parseText } from './core';
import { voiceRow } from './pronounce';
import { vkey } from './voicepack';

export const SHORT_WORDS = 3; /* lines with this many words or fewer get the carrier sentence (same number in the notebook) */
export const SHORT_PACK = 'shortfix';
const nWords = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
const speakable = (t: string) => /[A-Za-z]/.test(t) && !/[#|\t]/.test(t) && t.length <= 60;

/** visible text for a key that only exists in the voice list (its exact text is not in the unit data) */
export function textForKey(k: string): string {
  if (/^letter:[A-Z]$/.test(k)) return k.slice(7);
  const t = k.trim();
  if (t === 'i') return 'I';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** every short line to (re)make: [key, visible] in a stable order (unit words first, grade by grade) */
export function shortLines(packKeys: string[] = []): [string, string][] {
  const out = new Map<string, string>();
  const add = (t: string) => {
    const s = String(t || '').trim();
    if (!s || !speakable(s) || nWords(s) > SHORT_WORDS) return;
    const k = vkey(s); if (k && !out.has(k)) out.set(k, s);
  };
  for (const g of DATA) for (const u of g.units) {
    try { parseText(u.text).forEach(set => set.items.forEach(it => add(it.w))); } catch { /* a unit with odd text */ }
  }
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(add);
  for (const k of packKeys) {
    if (out.has(k)) continue;
    const t = textForKey(k);
    if (nWords(k.replace(/^letter:/, '')) <= SHORT_WORDS && speakable(t)) out.set(k, t);
  }
  return Array.from(out.entries());
}

/** the TSV file (with its header line) for the voice notebook */
export function shortFixTsv(packKeys: string[] = []): { tsv: string; count: number } {
  const rows = shortLines(packKeys).map(([, t]) => voiceRow(t, SHORT_PACK));
  return { tsv: ['key\tpack\ttext\tspeech', ...rows].join('\n') + '\n', count: rows.length };
}
