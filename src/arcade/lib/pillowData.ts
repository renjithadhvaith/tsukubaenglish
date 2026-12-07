/* 🎬 Data the Hub hands to its Pillowfort games (Dec 2026): Snowball Sentence and Sound Wave Surf play the key sentences of
   the grade (or the one unit) picked in the Fun Zone. The list goes to the game page in the frame's #s=… hash; each game
   keeps its own built-in list when nothing (or too little) arrives. */
import { FUNCTION_WORDS, tokens } from './syllables';

/** sentences that read well in a game: no blanks / name slots, 3–9 words, one sentence, no duplicates */
export function gameSentences(list: string[], max: number, seed = Math.random): string[] {
  const seen = new Set<string>();
  const ok = list
    .map(s => String(s || '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim())
    .filter(s => s && !/_{2,}|\(|\)|\//.test(s) && /^[A-Za-z]/.test(s))
    .filter(s => { const n = s.split(' ').length; return n >= 3 && n <= 9; })
    .filter(s => (s.match(/[.!?](\s|$)/g) || []).length <= 1)
    .filter(s => { const k = s.toLowerCase().replace(/[^a-z ]/g, ''); if (seen.has(k)) return false; seen.add(k); return true; });
  for (let i = ok.length - 1; i > 0; i--) { const j = Math.floor(seed() * (i + 1)); [ok[i], ok[j]] = [ok[j]!, ok[i]!]; }
  return ok.slice(0, max);
}

const bare = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');

/** "I want to go to Kyoto." → ["I", "want", "to go", "to Kyoto."]: little words lean on the next real word; 3–5 chunks */
export function chunkSentence(s: string): string[] {
  const words = s.trim().split(/\s+/);
  let chunks: string[] = [];
  let cur: string[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const fn = FUNCTION_WORDS.has(bare(w));
    const isLast = i === words.length - 1;
    // a chunk ends on a content word, or on a little word when the next one starts a new idea (I | can | …)
    if (isLast || !fn || (cur.length === 1 && /^(i|you|he|she|we|they|it|this|that|i'm|it's)$/.test(bare(w)))) { chunks.push(cur.join(' ')); cur = []; }
  });
  if (cur.length) chunks.push(cur.join(' '));
  while (chunks.length > 5) { // join the two shortest neighbours
    let best = 0;
    for (let i = 1; i < chunks.length - 1; i++) if (chunks[i]!.length + chunks[i + 1]!.length < chunks[best]!.length + chunks[best + 1]!.length) best = i;
    chunks.splice(best, 2, chunks[best] + ' ' + chunks[best + 1]);
  }
  if (chunks.length < 3 && words.length >= 3) chunks = words.length <= 5 ? words.slice() : chunks;
  return chunks.map(c => c.replace(/[.!]$/, ''));
}

/** English stress for Japanese words the dictionary gets wrong (same "dots + CAPITALS" form as Pronunciation Studio fixes) */
export const STRESS_FIXES: Record<string, string> = {
  kyoto: 'ky.O.to', osaka: 'o.SA.ka', tsukuba: 'tsu.KU.ba', ibaraki: 'i.ba.RA.ki', hiroshima: 'hi.ro.SHI.ma', nagoya: 'na.GO.ya',
  okinawa: 'o.ki.NA.wa', hokkaido: 'hok.KAI.do', takoyaki: 'ta.ko.YA.ki', sushi: 'SU.shi', ramen: 'RA.men', anime: 'A.ni.me',
  karate: 'ka.RA.te', karaoke: 'ka.ra.O.ke', origami: 'o.ri.GA.mi', kimono: 'ki.MO.no', tempura: 'tem.PU.ra', sakura: 'sa.KU.ra',
};

/** "I want to go to Kyoto." → "I WANT to GO to ky-O-to." (capitals = stressed syllable, hyphens inside words) */
export function stressMarkup(s: string): string {
  return tokens(s, STRESS_FIXES).map(t => {
    const parts = t.syl?.parts?.length ? t.syl.parts : [t.word];
    const strong = !t.fn && !!t.word;
    if (!strong) return t.pre + t.word + t.post; // little words stay as written (weak)
    const marked = parts.map((p, i) => (parts.length === 1 || i === t.syl!.stress ? p.toUpperCase() : p.toLowerCase()));
    return t.pre + marked.join('-') + t.post;
  }).join(' ').replace(/\s+/g, ' ').trim();
}

export type SnowItem = { chunks: string[]; ja: string };
export type SurfItem = { text: string; stress: string };
export const snowballData = (list: string[]): SnowItem[] => gameSentences(list, 6).map(s => ({ chunks: chunkSentence(s), ja: '' })).filter(x => x.chunks.length >= 2);
export const surfData = (list: string[]): SurfItem[] => gameSentences(list, 8).map(s => ({ text: s, stress: stressMarkup(s) }))
  .filter(x => /[A-Z]{2,}|-[A-Z]/.test(x.stress.replace(/\bI\b/g, '')));
/** the frame's hash: #s=<json> (empty when there is too little to play, so the game keeps its own list) */
export const hashFor = (items: unknown[]): string => (items.length >= 3 ? '#s=' + encodeURIComponent(JSON.stringify(items)) : '');
