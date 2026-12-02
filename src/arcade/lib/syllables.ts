// @ts-nocheck -- checked by syllables.test.ts
/* 🔤 Syllables + stress for ANY sentence the teacher pastes (Pronunciation Studio, Dec 2026).
   Order of trust:  1. the teacher's own fix ("BEAU.ti.ful": dots split, CAPITALS = strong beat)
                    2. data/phonics.ts PHON (CMU Pronouncing Dictionary, US) — also for plays / played / playing / cats
                    3. spelling rules (marked guess: the teacher sees a 🤔 and can fix it in one tap).
   Function words (a, the, to, is…) are kept weak in the sentence rhythm, because English is stress-timed. */
import { PHON } from '../data/phonics';

export type Syl = { parts: string[]; stress: number; n: number; src: 'teacher' | 'dict' | 'rule' };
export type Tok = { pre: string; word: string; post: string; key: string; syl: Syl | null; fn: boolean };

/** grammar words that are normally weak (unstressed) inside a sentence */
export const FUNCTION_WORDS = new Set(('a an the of to in on at for with from by as and but or so if than ' +
  'is am are was were be been being do does did have has had can could will would shall should may might must ' +
  'i you he she it we they me him her us them my your his its our their this that these those there ' +
  "i'm you're he's she's it's we're they're i've you've we've they've i'll you'll we'll i'd you'd " +
  'some any just').split(' '));

const ONE_BEAT_CONTRACTIONS = new Set("i'm you're he's she's it's we're they're that's what's who's there's here's let's i've you've we've they've i'll you'll he'll she'll we'll they'll it'll i'd you'd he'd she'd we'd they'd don't can't won't aren't weren't".split(' '));
const VOW = /[aeiouy]/;
const DIGRAPHS = ['ch', 'sh', 'th', 'ph', 'wh', 'ck', 'ng', 'gh', 'qu'];
const ONSETS = new Set('bl br cl cr dr fl fr gl gr pl pr sc sk sl sm sn sp st sw tr tw wr kn ch sh th ph wh qu str spr scr spl thr shr squ'.split(' '));

function fromPhon(key: string): Syl | null {
  const raw = PHON[key]; if (!raw) return null;
  const [syl, ph] = raw.split('|');
  const marks = ph.split(' ').map(p => /([012])$/.exec(p)?.[1]).filter(Boolean) as string[];
  const n = Math.max(1, marks.length);
  const one = marks.filter(m => m === '1').length === 1 ? marks.indexOf('1') : n === 1 ? 0 : -1;
  let parts: string[] | null = null;
  if (syl && syl !== '?') { const p = syl.split('.'); if (p.join('') === key && p.length === n) parts = p; }
  if (!parts && n === 1) parts = [key];
  if (!parts) parts = forceSplit(key, n);
  return { parts, stress: n === 1 ? 0 : one, n, src: 'dict' };
}

/** count vowel groups with the common silent-e / -le / -ed rules */
export function ruleCount(w: string): number {
  let s = w.toLowerCase().replace(/[^a-z]/g, ''); if (!s) return 0;
  if (s.length <= 3) return 1;
  if (/(?:s|x|z|ch|sh|ce|ge)es$/.test(s)) s = s.slice(0, -2) + 'iz'; // boxes, watches: -es is a beat
  else s = s.replace(/(?:[^laeiouy]es|[^laeiouy]e)$/, m => m.slice(0, 1)); // silent e / es
  s = s.replace(/([^td])ed$/, '$1d');
  s = s.replace(/^y/, '');
  const g = s.match(/[aeiouy]{1,2}/g); let n = g ? g.length : 1;
  if (/[^aeiouy]le$/.test(w)) n += 0; // "ta-ble": the l-e group already counted as e? keep
  if (/(?:ia|io|eo|ua)/.test(s) && !/(?:tion|sion|cious|tious)/.test(s)) n += (s.match(/ia|io|eo|ua/g) || []).length;
  return Math.max(1, n);
}

/** split the letters into n chunks at sensible places (VC.CV, V.CV, keep ch/sh/th and bl/str onsets together) */
export function forceSplit(w: string, n: number): string[] {
  if (n <= 1 || w.length < 2) return [w];
  const L = w.toLowerCase();
  // vowel nuclei: groups of vowel letters (y counts as a vowel after the first letter)
  const isV = (i: number) => VOW.test(L[i]!) && !(L[i] === 'y' && i === 0) && !(L[i] === 'u' && L[i - 1] === 'q');
  const nuclei: [number, number][] = []; let i = 0;
  while (i < L.length) { if (isV(i)) { const s = i; while (i < L.length && isV(i)) i++; nuclei.push([s, i]); } else i++; }
  // silent final e does not make a nucleus
  if (nuclei.length > n && /[^aeiouy]e$/.test(L)) nuclei.pop();
  while (nuclei.length > n) { const a = nuclei[nuclei.length - 2]!, b = nuclei.pop()!; a[1] = b[1]; }
  if (nuclei.length < n) { const out = evenSplit(w, n); return out; }
  const cuts: number[] = [];
  for (let k = 0; k < nuclei.length - 1; k++) {
    const from = nuclei[k]![1], to = nuclei[k + 1]![0]; const cons = L.slice(from, to);
    let cut = from;
    if (cons.length === 1) cut = cons === 'x' ? from + 1 : from; // V.CV (but box.es)
    else if (cons.length >= 2) {
      // keep the longest legal onset for the next syllable, but at least one consonant stays behind when 2+
      cut = to - 1;
      for (let len = Math.min(3, cons.length - 1); len >= 2; len--) { if (ONSETS.has(cons.slice(-len))) { cut = to - len; break; } }
      if (DIGRAPHS.includes(cons.slice(0, 2)) && cons.slice(0, 2) !== 'ng' && cut === from + 1) cut = from + 2;
      if (cons.slice(-2) === 'ck') cut = to - 0 > from + 2 ? to : from + 2; // pick.le, chick.en: ck stays with the first part
      if (/le$/.test(L) && k === nuclei.length - 2 && to === L.length - 1) cut = to - 1; // ta.ble, lit.tle
    }
    cuts.push(cut);
  }
  const out: string[] = []; let s = 0; for (const c of cuts) { out.push(w.slice(s, c)); s = c; } out.push(w.slice(s));
  return out.some(p => !p) ? evenSplit(w, n) : out;
}
function evenSplit(w: string, n: number): string[] { const out: string[] = []; const step = w.length / n; for (let k = 0; k < n; k++) out.push(w.slice(Math.round(k * step), Math.round((k + 1) * step))); return out.filter(Boolean); }

/** base word + ending (plays, played, playing, cats, boxes, studied, running) */
function inflected(key: string): Syl | null {
  const tryBase = (b: string) => (b.length >= 2 ? fromPhon(b) : null);
  const add = (base: Syl, tail: string, newBeat: boolean, baseLen: number): Syl => {
    const parts = base.parts.slice();
    if (newBeat) parts.push(tail);
    else parts[parts.length - 1] = parts[parts.length - 1] + tail;
    // the letters must still spell the word: rebuild from the key
    const joined = parts.join(''); if (joined !== key) { const head = key.slice(0, baseLen); const p2 = base.parts.slice(); const lastFix = head.slice(p2.slice(0, -1).join('').length); p2[p2.length - 1] = lastFix; if (newBeat) p2.push(key.slice(baseLen)); else p2[p2.length - 1] += key.slice(baseLen); return { parts: p2, stress: base.stress, n: p2.length, src: 'dict' }; }
    return { parts, stress: base.stress, n: parts.length, src: 'dict' };
  };
  let m;
  if ((m = /^(.+)ies$/.exec(key))) { const b = tryBase(m[1] + 'y'); if (b) return add(b, 'ies', false, m[1].length + 1); }
  if ((m = /^(.+(?:s|x|z|ch|sh))es$/.exec(key))) { const b = tryBase(m[1]); if (b) return add(b, 'es', true, m[1].length); }
  if ((m = /^(.+(?:ce|ge|se|ze))s$/.exec(key))) { const b = tryBase(m[1]); if (b) { const parts = b.parts.slice(); const last = parts.pop()!; return { parts: [...parts, ...(last.length > 2 ? [last.slice(0, -2), last.slice(-2) + 's'] : [last + 's'])], stress: b.stress, n: b.n + 1, src: 'dict' }; } }
  if ((m = /^(.+[^s'])s$/.exec(key))) { const b = tryBase(m[1]); if (b) return add(b, 's', false, m[1].length); }
  if ((m = /^(.+)'s$/.exec(key))) { const b = tryBase(m[1]); if (b) return add(b, "'s", false, m[1].length); }
  if ((m = /^(.+)ied$/.exec(key))) { const b = tryBase(m[1] + 'y'); if (b) return add(b, 'ied', false, m[1].length + 1); }
  if ((m = /^(.+)ed$/.exec(key))) {
    const stem = m[1]; const bases = [stem, stem + 'e', stem.length > 2 && stem.at(-1) === stem.at(-2) ? stem.slice(0, -1) : ''].filter(Boolean);
    for (const bs of bases) { const b = tryBase(bs); if (b) { const td = /[td]$/.test(bs.replace(/e$/, '')) ; if (td) return { parts: [...b.parts.slice(0, -1), ...splitTail(b.parts.at(-1)!, key, b)], stress: b.stress, n: b.n + 1, src: 'dict' }; return { parts: [...b.parts.slice(0, -1), key.slice(b.parts.slice(0, -1).join('').length)], stress: b.stress, n: b.n, src: 'dict' }; } }
  }
  if ((m = /^(.+)ing$/.exec(key))) {
    const stem = m[1]; const bases = [stem, stem + 'e', stem.length > 2 && stem.at(-1) === stem.at(-2) ? stem.slice(0, -1) : ''].filter(Boolean);
    for (const bs of bases) { const b = tryBase(bs); if (b) { const head = b.parts.slice(0, -1); const done = head.join('').length; const rest = key.slice(done); const dbl = bs !== stem && bs.length < stem.length; const lastLen = dbl ? b.parts.at(-1)!.length : Math.max(1, rest.length - 3); return { parts: [...head, rest.slice(0, lastLen), rest.slice(lastLen)].filter(Boolean), stress: b.stress, n: b.n + 1, src: 'dict' }; } }
  }
  if ((m = /^(.+?)(er|est)$/.exec(key))) { for (const bs of [m[1], m[1] + 'e', m[1].replace(/i$/, 'y'), m[1].at(-1) === m[1].at(-2) ? m[1].slice(0, -1) : '']) { if (!bs) continue; const b = tryBase(bs); if (b) { const head = b.parts.slice(0, -1); const rest = key.slice(head.join('').length); const cut = Math.max(1, rest.length - m[2].length - (m[1].at(-1) === m[1].at(-2) && bs.length < m[1].length ? 1 : 0)); return { parts: [...head, rest.slice(0, cut), rest.slice(cut)].filter(Boolean), stress: b.stress, n: b.n + 1, src: 'dict' }; } } }
  return null;
}
function splitTail(last: string, key: string, b: Syl): string[] { const rest = key.slice(b.parts.slice(0, -1).join('').length); const cut = Math.max(1, rest.length - 2); return [rest.slice(0, cut), rest.slice(cut)]; }

/** parse a teacher fix like "BEAU.ti.ful" or "beau·ti·ful" (no capitals = no strong beat chosen) */
export function parseFix(fix: string, word: string): Syl | null {
  const parts = String(fix || '').trim().split(/[.·\/\-|]+/).filter(Boolean);
  if (!parts.length || parts.join('').toLowerCase() !== word.toLowerCase()) return null;
  let stress = parts.findIndex(p => p.length > 0 && p === p.toUpperCase() && /[A-Z]/.test(p) && parts.length > 1);
  if (parts.length === 1) stress = 0;
  let k = 0; const real = parts.map(p => { const s = word.slice(k, k + p.length); k += p.length; return s; });
  return { parts: real, stress, n: parts.length, src: 'teacher' };
}
export function fixString(s: Syl): string { return s.parts.map((p, i) => (i === s.stress && s.n > 1 ? p.toUpperCase() : p.toLowerCase())).join('.'); }

/** syllables of one word (keeps the word's own capitals) */
export function syllables(word: string, fixes: Record<string, string> = {}): Syl | null {
  const w = String(word || ''); const key = w.toLowerCase().replace(/[’‘]/g, "'");
  if (!/[a-z]/.test(key)) return null;
  const own = fixes[key] ? parseFix(fixes[key], w) : null; if (own) return own;
  let s: Syl | null = null;
  if (key.includes('-')) {
    const bits = w.split('-').map(b => syllables(b, fixes)); if (bits.every(Boolean)) {
      const parts: string[] = []; let stress = -1; bits.forEach((b, i) => { if (stress < 0 && b!.stress >= 0 && i === 0) stress = parts.length + b!.stress; b!.parts.forEach((p, j) => parts.push(j === b!.parts.length - 1 && i < bits.length - 1 ? p + '-' : p)); });
      return { parts, stress: stress < 0 ? 0 : stress, n: parts.length, src: bits.some(b => b!.src === 'rule') ? 'rule' : 'dict' };
    }
  }
  if (ONE_BEAT_CONTRACTIONS.has(key)) s = { parts: [key], stress: 0, n: 1, src: 'dict' };
  else if (/n't$/.test(key)) { const base = key.slice(0, -3); const b = fromPhon(base); const n = (b ? b.n : ruleCount(base)) + 1; s = { parts: n === 2 ? [key.slice(0, base.length), key.slice(base.length)] : forceSplit(key, n), stress: 0, n, src: b ? 'dict' : 'rule' }; }
  else s = fromPhon(key) || inflected(key);
  if (!s) { const n = ruleCount(key); s = { parts: forceSplit(key, n), stress: n === 1 ? 0 : guessStress(key, n), n, src: 'rule' }; }
  // put the original capitals back
  let k = 0; const parts = s.parts.map(p => { const out = w.slice(k, k + p.length); k += p.length; return out; });
  return { ...s, parts };
}
/** stress guess for words not in the dictionary: endings first, else nouns/adjectives at the front */
function guessStress(w: string, n: number): number {
  if (/(?:tion|sion|cian|ic|ical|ity|ify|ial|ious|eous|ian)s?$/.test(w)) return Math.max(0, n - 2);
  if (/(?:eer|ee|ese|ique|oon|oo)s?$/.test(w)) return n - 1;
  if (/^(?:be|re|de|ex|un|in|a)[a-z]{3,}$/.test(w) && n === 2) return 1;
  return 0;
}

/** split a pasted text into sentences (one per line, or by . ! ?) */
export function splitSentences(text: string): string[] {
  return String(text || '').replace(/\r/g, '').split(/\n+/).flatMap(l => l.match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) || []).map(s => s.trim()).filter(s => /[A-Za-z]/.test(s)).slice(0, 12);
}
/** words of a sentence with their punctuation kept for display */
export function tokens(sentence: string, fixes: Record<string, string> = {}): Tok[] {
  return String(sentence || '').split(/\s+/).filter(Boolean).map(t => {
    const m = /^([^A-Za-z0-9]*)([A-Za-z0-9][A-Za-z0-9'’\-]*[A-Za-z0-9]|[A-Za-z0-9])?(.*)$/.exec(t) || [t, t, '', ''];
    const word = (m[2] || '').replace(/’/g, "'"); const key = word.toLowerCase();
    return { pre: m[1] || '', word, post: m[3] || '', key, syl: /[a-z]/i.test(word) && !/\d/.test(word) ? syllables(word, fixes) : null, fn: FUNCTION_WORDS.has(key) };
  });
}

/* ---------- 👻 katakana traps ---------- */
/** common katakana loanwords: show what Japanese ears expect next to the English word */
export const KATAKANA: Record<string, string> = {
  desk: 'デスク', milk: 'ミルク', test: 'テスト', bed: 'ベッド', dog: 'ドッグ', cup: 'カップ', bag: 'バッグ', bus: 'バス', game: 'ゲーム',
  europe: 'ヨーロッパ', country: 'カントリー', apple: 'アップル', golf: 'ゴルフ', club: 'クラブ', cake: 'ケーキ', sport: 'スポーツ', sports: 'スポーツ',
  school: 'スクール', street: 'ストリート', drink: 'ドリンク', glass: 'グラス', friend: 'フレンド', bread: 'ブレッド', spring: 'スプリング',
  christmas: 'クリスマス', present: 'プレゼント', basketball: 'バスケットボール', baseball: 'ベースボール', soccer: 'サッカー', tennis: 'テニス',
  park: 'パーク', pink: 'ピンク', black: 'ブラック', green: 'グリーン', orange: 'オレンジ', pencil: 'ペンシル', notebook: 'ノートブック',
  computer: 'コンピューター', camera: 'カメラ', piano: 'ピアノ', guitar: 'ギター', music: 'ミュージック', hamburger: 'ハンバーガー',
  chocolate: 'チョコレート', coffee: 'コーヒー', energy: 'エネルギー', virus: 'ウイルス', theme: 'テーマ', allergy: 'アレルギー', label: 'ラベル',
  vitamin: 'ビタミン', banana: 'バナナ', tomato: 'トマト', potato: 'ポテト', hotel: 'ホテル', bike: 'バイク', video: 'ビデオ', idea: 'アイデア',
  festival: 'フェスティバル', event: 'イベント', team: 'チーム', speech: 'スピーチ', stand: 'スタンド', sandwich: 'サンドイッチ', juice: 'ジュース',
  shop: 'ショップ', ship: 'シップ', sea: 'シー', seat: 'シート', city: 'シティ', service: 'サービス', smart: 'スマート', start: 'スタート',
  stop: 'ストップ', just: 'ジャスト', next: 'ネクスト', best: 'ベスト', first: 'ファースト', last: 'ラスト', fast: 'ファスト', world: 'ワールド',
  help: 'ヘルプ', image: 'イメージ', animal: 'アニマル', hospital: 'ホスピタル', library: 'ライブラリー', restaurant: 'レストラン', station: 'ステーション',
};
/** Japanese beats (mora) in a katakana word: small ャュョァィゥェォ join the one before; ー ッ ン each count */
export function moraCount(k: string): number { return Array.from(String(k || '')).filter(c => !'ャュョァィゥェォャ'.includes(c)).length; }
/** true when Japanese ears are likely to add a vowel: a consonant at the end, or two consonants together */
export function ghostRisk(word: string): boolean { const w = word.toLowerCase(); return /[bcdfgjkpqstvxz]$/.test(w.replace(/e$/, '')) || /[bcdfgkpstv][lr]|s[ptkmnlw]|[ptk]s$|ld$|nd$|nt$|st$|sk$|lk$/.test(w); }
