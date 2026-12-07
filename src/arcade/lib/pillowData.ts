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

/* 🔧 Sentence Machine Workshop (8 Dec 2026): each machine is one sentence as chunks. Swaps and answers only come from
   REAL sentences of the same list, so every swapped sentence is one the textbook already uses (natural English):
   - a statement's last chunk can be swapped for the last chunk of another sentence that is the same up to it
     ("I went to | the stadium" ↔ "I went to | the park");
   - a question gets an answer from the key-sentence template next to it ("What did you eat?" ↔ "I ate ___.") filled
     with a real sentence of the unit ("I ate fried chicken."); the other real fills are the answer's spare nouns.
   Deterministic, so the voice script (scripts/voice-dec8-games.ts) can list every line the game can say. */
export type SMSwap = { i: number; opts: string[] };
export type SMItem = { chunks: string[]; swap?: SMSwap; answer?: { chunks: string[]; swap?: SMSwap } };
const smNorm = (s: string) => String(s || '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const smOk = (s: string) => { const n = s.split(' ').length; return !!s && !/_{2,}|\(|\)|\//.test(s) && /^[A-Za-z]/.test(s) && n >= 3 && n <= 9 && (s.match(/[.!?](\s|$)/g) || []).length <= 1; };
const smKey = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, '').trim();
const smEnd = (c: string) => c.replace(/[.!]$/, '');
const SM_STOP = new Set(['what', 'where', 'when', 'who', 'which', 'do', 'does', 'did', 'you', 'your', 'i', 'is', 'are', 'am', 'was', 'were', 'the', 'a', 'an', 'to', 'it', 'my', 'me', 's', 'm', 'in', 'on', 'at', 'of', 'for', 'and']);
const SM_PAST: Record<string, string> = { ate: 'eat', went: 'go', saw: 'see', had: 'have', made: 'make', bought: 'buy', got: 'get', took: 'take', wrote: 'write', read: 'read', met: 'meet', sang: 'sing', swam: 'swim', ran: 'run', drank: 'drink', came: 'come', gave: 'give', felt: 'feel', found: 'find', played: 'play', enjoyed: 'enjoy', visited: 'visit', watched: 'watch', stayed: 'stay', liked: 'like', wanted: 'want', studied: 'study', 'it\'s': 'it', "i'm": 'i', "what's": 'what', "where's": 'where' };
const smWords = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).map(w => SM_PAST[w] || w).flatMap(w => w.split("'")).filter(w => w && !SM_STOP.has(w));
const SM_KIND: Record<string, RegExp> = {
  sport: /\b(soccer|baseball|basketball|tennis|volleyball|badminton|swimming|dancing|rugby|judo|kendo|karate|sumo|skiing|skating|softball|dodgeball|table tennis|track and field|golf|running|cycling|surfing|gymnastics|wheelchair)\b/i,
  color: /\b(red|blue|green|yellow|pink|purple|orange|black|white|brown|gray|grey|gold|silver)\b/i,
  colour: /\b(red|blue|green|yellow|pink|purple|orange|black|white|brown|gray|grey|gold|silver)\b/i,
  season: /\b(spring|summer|fall|autumn|winter)\b/i,
  subject: /\b(English|Japanese|math|science|music|P\.?E\.?|art|social studies|home economics|calligraphy|history|moral education)\b/i };
const SM_LEAN = new Set(['to', 'a', 'an', 'the', 'at', 'in', 'on', 'for', 'with', 'my', 'your', 'his', 'her', 'our', 'some']);
/** head words → chunks, tail = one swappable chunk; little words at the end of the head lean on the tail ("to | the park" → "to the park") */
function smSplit(head: string[], tail: string): string[] {
  const h = head.slice(); let t = tail;
  while (h.length > 1 && SM_LEAN.has(h[h.length - 1]!.toLowerCase())) t = h.pop() + ' ' + t;
  const hc = h.length <= 3 ? h : chunkSentence(h.join(' ') + '.').map(smEnd);
  return [...hc, t];
}
export function sentMachineAll(list: string[]): SMItem[] {
  const L = list.map(smNorm).filter(Boolean);
  const concrete: string[] = []; const seen = new Set<string>();
  for (const s of L) if (smOk(s) && !seen.has(smKey(s))) { seen.add(smKey(s)); concrete.push(s); }
  const words = (s: string) => s.replace(/[.!]$/, '').split(' ');
  const statements = concrete.filter(c => !/\?$/.test(c));
  const out: SMItem[] = [];
  for (const s of concrete) {
    const w = words(s); let item: SMItem | null = null;
    if (!/\?$/.test(s)) { // statement: siblings with the same opening (2+ words) and a short different ending
      let best = 0, sibs: string[][] = [];
      for (const o of statements) { if (o === s) continue; const ow = words(o); let k = 0; while (k < w.length && k < ow.length && w[k]!.toLowerCase() === ow[k]!.toLowerCase()) k++;
        if (k >= 2 && w.length - k >= 1 && w.length - k <= 4 && ow.length - k >= 1 && ow.length - k <= 4) { if (k > best) { best = k; sibs = []; } if (k === best) sibs.push(ow); } }
      if (best) {
        const ch = smSplit(w.slice(0, best), w.slice(best).join(' '));
        const lean = ch[ch.length - 1]!.split(' ').length - (w.length - best); // little words moved into the tail
        const opts = sibs.map(ow => ow.slice(best - lean).join(' ')).filter((o, k, a) => o.toLowerCase() !== ch[ch.length - 1]!.toLowerCase() && a.findIndex(x => x.toLowerCase() === o.toLowerCase()) === k).slice(0, 3);
        if (ch.length >= 2 && ch.length <= 6) { item = { chunks: ch }; if (opts.length) item.swap = { i: ch.length - 1, opts }; }
      }
    } else if (!/^(why|how)\b/i.test(s)) { // question: a one-blank template next to it that shares a real word, filled by the unit's real sentences
      const at = L.indexOf(s), qw = smWords(s);
      const near = [L[at - 1], L[at + 1], L[at - 2], L[at + 2]].filter((t): t is string => !!t && /_{2,}/.test(t) && !/\?\s*$/.test(t) && (t.match(/_{2,}/g) || []).length === 1 && smWords(t).some(x => qw.includes(x)));
      for (const t of near) {
        const [pre, post] = t.split(/_{2,}/) as [string, string];
        if (!pre.trim() || !/^\s*[.!]?\s*$/.test(post)) continue; // the blank must be the end of the answer
        const pw = pre.trim().split(' ');
        const fills = statements.map(c => words(c)).filter(cw => cw.length > pw.length && cw.length - pw.length <= 4 && pw.every((x, k) => x.toLowerCase() === cw[k]!.toLowerCase())).map(cw => cw.slice(pw.length).join(' '))
          .filter((f, k, a) => a.findIndex(y => y.toLowerCase() === f.toLowerCase()) === k);
        const cat = Object.keys(SM_KIND).find(k => new RegExp('\\b' + k + '\\b', 'i').test(s)); // "What sport…?" keeps only sports
        if (cat) { const ok = fills.filter(f => SM_KIND[cat]!.test(f)); fills.splice(0, fills.length, ...ok); }
        if (!fills.length) continue;
        const ach = smSplit(pw, fills[0]!), lean = ach[ach.length - 1]!.split(' ').length - fills[0]!.split(' ').length, leanWords = pw.slice(pw.length - lean).join(' ');
        item = { chunks: chunkSentence(s).map(smEnd), answer: { chunks: ach } };
        const opts = fills.slice(1, 4).map(f => (leanWords ? leanWords + ' ' : '') + f);
        if (opts.length) item.answer!.swap = { i: ach.length - 1, opts };
        break;
      }
    }
    if (!item) { const ch = chunkSentence(s).map(smEnd); if (ch.length >= 2 && ch.length <= 6) item = { chunks: ch }; }
    if (item) out.push(item);
  }
  return out;
}
/** the game's list: questions with an answer and sentences with spare parts first, a new mix each game */
export const sentMachineData = (list: string[], max = 6, seed = Math.random): SMItem[] => {
  const all = sentMachineAll(list).map(x => ({ x, r: seed() + (x.answer ? -0.6 : 0) + (x.swap ? -0.3 : 0) }));
  return all.sort((a, b) => a.r - b.r).slice(0, max).map(a => a.x);
};
