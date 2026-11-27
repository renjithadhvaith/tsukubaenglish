/* 🐽 Bug Hunt sniffer (26 Nov 2026): gentle pattern checks for the 20 Bug Zoo bugs (MIS-01 to MIS-20) in a student's
   own sentence. Each rule is deliberately careful: it only "smells" the common, clear shape of the bug, so a correct
   sentence is (almost) never flagged. A sniff is a "maybe — check this part", never a grade.
   sniff(text) → one hit per bug found: { id, sent, at: [start, end] (inside sent), tip? }. */

export type Sniff = { id: string; sent: string; at: [number, number]; tip?: string | undefined };

const COUNTRIES = 'Japan|America|the USA|USA|the US|Canada|China|Korea|India|Australia|England|the UK|France|Germany|Italy|Spain|Brazil|Mexico|Vietnam|the Philippines|Philippines|Thailand|Nepal|Indonesia|Kenya|Egypt|Russia|Peru|Singapore|New Zealand|Ireland|Scotland';
/* singular nouns students count often (the plural is the noun + s, or listed in PLURAL) */
const NOUNS = 'cat|dog|bird|fish|rabbit|hamster|horse|pig|cow|book|pen|pencil|eraser|ruler|notebook|bag|apple|banana|orange|egg|cake|cookie|ball|bike|car|bus|friend|brother|sister|cousin|student|teacher|child|baby|boy|girl|man|woman|person|flower|tree|day|week|month|hour|minute|time|song|game|movie|picture|photo|class|room|house|cup|glass|box|watch|hat|shoe|sock|T-shirt|shirt|key|ticket|country|city|place|thing|idea|story|letter|word|question|lesson|subject|club|team|player|member|potato|tomato|sandwich|chair|desk|window|door';
const PLURAL: Record<string, string> = { child: 'children', man: 'men', woman: 'women', person: 'people', fish: 'fish', baby: 'babies', country: 'countries', city: 'cities', story: 'stories', class: 'classes', bus: 'buses', glass: 'glasses', box: 'boxes', watch: 'watches', sandwich: 'sandwiches', potato: 'potatoes', tomato: 'tomatoes' };
const plural = (n: string) => PLURAL[n.toLowerCase()] || n + 's';
const NUM = 'two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|many|a lot of|lots of|some|these|those|several|both|[2-9]|[1-9][0-9]+';
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
const DAYS = 'Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday';
/* action verbs (base form) that need -s with he / she / it */
const VERBS = 'like|love|play|go|have|eat|drink|live|study|watch|want|enjoy|read|swim|run|walk|cook|listen|speak|practice|practise|clean|make|use|visit|help|work|know|need|get|come|teach|write|sing|dance|draw|take|ride|wash|do|see|think|say|buy|look|feel|talk|sleep|open|close|start|finish|try';
const S_FORM: Record<string, string> = { have: 'has', go: 'goes', do: 'does', watch: 'watches', wash: 'washes', study: 'studies', try: 'tries', teach: 'teaches', finish: 'finishes' };
const sForm = (v: string) => S_FORM[v.toLowerCase()] || v + 's';
/* past forms that must not follow did */
const PAST: Record<string, string> = { went: 'go', saw: 'see', ate: 'eat', had: 'have', came: 'come', made: 'make', got: 'get', bought: 'buy', took: 'take', gave: 'give', wrote: 'write', read: 'read', swam: 'swim', ran: 'run', sang: 'sing', drank: 'drink', met: 'meet', left: 'leave', found: 'find', knew: 'know', thought: 'think', said: 'say', told: 'tell', felt: 'feel', slept: 'sleep', taught: 'teach', drew: 'draw', rode: 'ride', flew: 'fly', became: 'become', began: 'begin', forgot: 'forget', lost: 'lose', won: 'win', did: 'do', was: 'be', were: 'be' };
const NOT_ED = new Set(['need', 'feed', 'speed', 'bleed', 'seed', 'red', 'bed', 'shed', 'wed', 'bread', 'head', 'read', 'spread', 'proceed', 'succeed', 'exceed', 'weed', 'breed', 'embed', 'shred', 'sled']);
const unEd = (w: string) => { const v = w.toLowerCase(); if (/ied$/.test(v)) return v.slice(0, -3) + 'y'; if (/([bcdfgklmnprstvz])\1ed$/.test(v)) return v.slice(0, -3); if (/(ate|ave|ike|ove|ise|ize|use|ure|ore|ance|ice)d$/.test(v)) return v.slice(0, -1); return v.slice(0, -2); };
/* past participles (V3) for the "have + V3 + yesterday" bug */
const V3 = 'been|seen|done|gone|eaten|visited|played|watched|finished|met|made|had|bought|read|written|taken|given|known|lived|studied|cleaned|lost|found|heard|left|come|become|got|gotten|forgotten|won|broken|sent|told|said|swum|run|sung|drunk|flown|ridden|tried|started|climbed|cooked|called|arrived|stayed|traveled|travelled';
/* base verbs that should be -ed after is/was … by */
const PASSIVE_BASE = 'climb|make|write|love|use|build|speak|eat|visit|paint|take|sing|play|know|see|open|close|clean|break|find|invent|watch|like|cook|teach|draw|give|send|tell|catch|grow|sell|buy|call';
const V3_OF: Record<string, string> = { make: 'made', write: 'written', build: 'built', speak: 'spoken', eat: 'eaten', take: 'taken', sing: 'sung', know: 'known', see: 'seen', break: 'broken', find: 'found', teach: 'taught', draw: 'drawn', give: 'given', send: 'sent', tell: 'told', catch: 'caught', grow: 'grown', sell: 'sold', buy: 'bought', read: 'read' };
const v3 = (v: string) => V3_OF[v.toLowerCase()] || (/e$/.test(v) ? v + 'd' : v + 'ed');
const FEEL = 'exciting|boring|interesting|surprising|tiring|amazing|confusing|disappointing|relaxing|shocking|frightening|embarrassing|satisfying';
const LONG_ADJ = 'popular|beautiful|interesting|difficult|important|expensive|famous|exciting|delicious|useful|careful|wonderful|dangerous|colorful|colourful|convenient|comfortable|traditional|friendly|boring|cheerful|helpful|powerful';
const FAMILY = 'mother|father|mom|dad|mum|brother|sister|friend|teacher|grandmother|grandfather|grandma|grandpa|uncle|aunt|cousin|dog|cat|son|daughter|baby|husband|wife';

type Rule = { id: string; re: RegExp; ok?: (m: RegExpExecArray, s: string, all: string) => boolean; at?: (m: RegExpExecArray) => [number, number]; tip?: (m: RegExpExecArray) => string };
const g = (m: RegExpExecArray, k: number) => m[k] || '';
/** the span of group k inside the sentence */
const spanOf = (m: RegExpExecArray, k: number): [number, number] => { const t = g(m, k); const i = m.index + m[0].indexOf(t); return [i, i + t.length]; };
const cap = (s: string, like: string) => (/^[A-Z]/.test(like) ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const before = (s: string, i: number) => (s.slice(0, i).match(/([A-Za-z']+)\W*$/) || [])[1]?.toLowerCase() || '';

export const RULES: Rule[] = [
  { id: 'MIS-01', re: new RegExp(`\\b(I am|I'm|Im)\\s+(${COUNTRIES})\\b`, 'i'), tip: m => `${g(m, 1)} from ${g(m, 2)}` },
  { id: 'MIS-02', re: new RegExp(`\\b(${NUM})\\s+((?:[a-z]+\\s+)?)(${NOUNS})\\b(?!['-])`, 'i'),
    ok: (m, s) => { const n = g(m, 3).toLowerCase(); if (n === 'fish') return false;
      if (/^(grade|class|room|no|number|page|chapter|unit|lesson|year|age|level|part|step|team|bus|platform|gate|seat|floor)$/.test(before(s, m.index))) return false;
      if (/^(some|a lot of|lots of)$/i.test(g(m, 1)) && /^(time|room|cake|fish|chicken|bread|glass|potato|tomato|apple)$/i.test(n)) return false; return !/^(year|old)$/i.test(n) && !/^\s*(old|ago)\b/i.test(s.slice(m.index + m[0].length)); },
    at: m => spanOf(m, 3), tip: m => `${g(m, 1)} ${g(m, 2)}${plural(g(m, 3))}` },
  { id: 'MIS-03', re: /\b(my|your|his|her|our|their|the|these|those)\s+([a-z]+s)\s+(is|was)\b/i,
    ok: m => { const n = g(m, 2).toLowerCase(); return !/(ss|us|is|ics)$/.test(n) && !['news', 'series', 'species', 'christmas', 'yes'].includes(n); },
    at: m => spanOf(m, 3), tip: m => `${g(m, 1)} ${g(m, 2)} ${g(m, 3).toLowerCase() === 'was' ? 'were' : 'are'}` },
  { id: 'MIS-04', re: /\b(let'?s)\s+(to\s+\w+|\w{3,}ing)\b/i,
    ok: m => !/^(sing|bring|swing|ring|sting|string|cling|fling|wring|sling)$/i.test(g(m, 2)),
    at: m => spanOf(m, 2), tip: m => `${g(m, 1)} ${g(m, 2).replace(/^to\s+/i, '').replace(/ing$/i, '').replace(/(.)\1$/, '$1')}` },
  { id: 'MIS-05', re: new RegExp(`\\b(in|at)\\s+((?:${DAYS})s?|(?:${MONTHS})\\s+\\d{1,2}(?:st|nd|rd|th)?)\\b|\\b(on)\\s+(${MONTHS})\\b(?!\\s+(?:the\\s+)?\\d)`, 'i'),
    at: m => (g(m, 1) ? spanOf(m, 1) : spanOf(m, 3)), tip: m => (g(m, 1) ? `on ${g(m, 2)}` : `in ${g(m, 4)}`) },
  { id: 'MIS-05', re: /\b(in)\s+((?:my|his|her|your|our)\s+birthday)\b(?!\s+(?:party|present|cake|card|song))/i, at: m => spanOf(m, 1), tip: m => `on ${g(m, 2)}` },
  { id: 'MIS-06', re: new RegExp(`\\b(I am|I'm|you are|you're|we are|we're|they are|they're|he is|he's|she is|she's)\\s+(${VERBS})(s|es)?\\b(?!\\s+(?:of|to|time|area|room|ground|house|book|club|team|out|here|there)\\b)`, 'i'),
    ok: (m, s) => !(/^(like|love)$/i.test(g(m, 2)) && /^\s+(a|an|the|my|your|his|her|our|their|this|that|him|them|me|us|it|[A-Z])\b/.test(s.slice(m.index + m[0].length))),
    at: m => spanOf(m, 1), tip: m => `${g(m, 1).replace(/\s*(am|are|is)$|'(m|re|s)$/i, '')} ${g(m, 2)}${/^(he|she|it)/i.test(g(m, 1)) ? '…s' : ''}` },
  { id: 'MIS-07', re: new RegExp(`\\b(he|she|it|(?:my|his|her|your|our) (?:${FAMILY}))\\s+(don't|dont|do not|(?:${VERBS}))\\b(?!-)`, 'i'),
    ok: (m, s) => !/^(does|doesn't|did|didn't|can|can't|could|will|won't|would|should|must|may|might|to|let|make|makes|made|help|helps|saw|see|sees|heard|hear|watch|watched|had|have|has|why|not|i|we|you|they|is|was|does|let's|lets|me|and|or)$/.test(before(s, m.index)),
    at: m => spanOf(m, 2), tip: m => `${g(m, 1)} ${/^do/i.test(g(m, 2)) ? 'doesn’t' : sForm(g(m, 2))}` },
  { id: 'MIS-08', re: new RegExp(`\\b(did|didn't|did not)\\s+((?:[a-z]+\\s+){0,2}?)(${Object.keys(PAST).filter(w => !/^(read|did|was|were)$/.test(w)).join('|')}|[a-z]{3,}ed)\\b`, 'i'),
    ok: m => { const w = g(m, 3).toLowerCase(); return !NOT_ED.has(w) && !/\b(what|how)\s*$/i.test(g(m, 2)); },
    at: m => spanOf(m, 3), tip: m => { const w = g(m, 3).toLowerCase(); return `${g(m, 1)} ${g(m, 2)}${PAST[w] || unEd(w)}`; } },
  { id: 'MIS-09', re: /^\s*(there (?:is|are|was|were))\s+(my|your|his|her|our|their)\b/i, at: m => spanOf(m, 1), tip: m => `${cap(g(m, 2), 'M')} … ${/are|were/i.test(g(m, 1)) ? 'are' : 'is'} …` },
  { id: 'MIS-10', re: /\b(give|gave|gives|show|showed|shows|tell|told|tells|teach|taught|buy|bought)\s+(me|you|him|her|us|them)\s+(to)\s+(a|an|the|my|your|some|this|that)\b/i,
    at: m => spanOf(m, 3), tip: m => `${g(m, 1)} ${g(m, 2)} ${g(m, 4)} …` },
  { id: 'MIS-11', re: /\b(when|if|after|before|until|as soon as)\s+((?:my|the|your|his|her)\s+\w+|i|you|he|she|it|we|they|\w+)\s+(will|'ll|won't)\b|\b(when|if|after|before)\s+(i'll|you'll|he'll|she'll|we'll|they'll|it'll)\b/i,
    ok: (m, s) => !/^(know|wonder|ask|asked|sure|see|tell|decide|check|knows|remember|me|him|her|us|them)$/.test(before(s, m.index)) && !/\?\s*$/.test(s.slice(m.index)) || /,/.test(s.slice(m.index)),
    at: m => (g(m, 3) ? spanOf(m, 3) : spanOf(m, 5)), tip: m => (g(m, 3) ? `${g(m, 1)} ${g(m, 2)} + present (no will)` : `${g(m, 4)} ${g(m, 5).replace(/'ll$/i, '')} + present`) },
  { id: 'MIS-12', re: /\b(don't|do not|doesn't|does not)\s+have\s+to\b/i, ok: (_m, s, all) => /\b(not allowed|forbidden|dangerous|against the rules?|no\s+\w+ing|it'?s a rule|never)\b/i.test(all),
    at: m => [m.index, m.index + m[0].length], tip: () => 'must not … (not allowed)' },
  { id: 'MIS-13', re: new RegExp(`\\b(is|are|was|were|be|been)\\s+(${PASSIVE_BASE})\\s+(by|in|at)\\b`, 'i'), ok: m => /by/i.test(g(m, 3)) || /^(climb|use|love|visit|speak|invent|build|make|sell|grow)$/i.test(g(m, 2)),
    at: m => spanOf(m, 2), tip: m => `${g(m, 1)} ${v3(g(m, 2))} ${g(m, 3)}` },
  { id: 'MIS-14', re: new RegExp(`\\b(have|has|'ve)\\s+(?:never\\s+|ever\\s+|already\\s+|just\\s+)?(${V3}|saw|went|ate|did|came)\\b([^.?!]*?)\\b(yesterday|last (?:week|month|year|night|summer|winter|spring|fall|weekend|${DAYS})|\\w+ (?:days|weeks|years|months|hours) ago|ago|in (?:19|20)\\d\\d|when I was)\\b`, 'i'),
    at: m => { const k = m[0].indexOf(g(m, 2), g(m, 1).length); return [m.index, m.index + k + g(m, 2).length]; }, tip: m => `past tense (… ${g(m, 4)})` },
  { id: 'MIS-15', re: /\b(know|tell me|wonder|understand|remember|ask|asked|knows|guess|sure)\s+(where|what|when|why|how|who|which|how many|how much|what time)\s+(do|does|did|is|are|was|were|can|will|has|have)\s+(he|she|it|they|you|i|we|the|my|your|his|her|this|that|tom|ken)\b/i,
    at: m => spanOf(m, 3), tip: m => `${g(m, 2)} ${g(m, 4)} …` },
  { id: 'MIS-16', re: /\b(the|a|that) (boy|girl|man|woman|cat|dog|people|student|students|teacher|children|child|bird|baby)\s+(run|play|sing|swim|stand|sit|dance|read|eat|talk|sleep|walk|write|wear|drink|cook|study)\s+(in|on|at|over|under|with|there|by|near)\b[^.?!]*?\b(is|are|was|were)\b/i,
    at: m => spanOf(m, 3), tip: m => `the ${g(m, 2)} ${g(m, 3).replace(/([^aeiou])([aeiou])([bdgmnpt])$/i, '$1$2$3$3').replace(/e$/, '')}ing …` },
  { id: 'MIS-17', re: /\b(which|that|who|whom)\s+(i|you|he|she|we|they|my \w+|tom|ken)\s+([a-z]+)\s+(it|them|him|her)\b(?!\s+(?:to|a|the|for)\b)/i,
    ok: (m, s) => { const f = /\b(the|a|an)\s+(?:\w+\s+)?(\w+)\s+$/i.exec(s.slice(0, m.index)); return !!f && !/^(reason|fact|idea|news|way|time|day|moment|place|year|thing)$/i.test(f[2] || ''); },
    at: m => spanOf(m, 4), tip: m => `${g(m, 1)} ${g(m, 2)} ${g(m, 3)} (no “${g(m, 4)}”)` },
  { id: 'MIS-18', re: /\b(wish|wishes)\s+(i|you|he|she|we|they|it|my \w+)\s+(have|has|am|is|are|can|will|don't|do|live|like|know|go|speak|play|want)\b/i,
    ok: (m, s) => !/^(you|him|her)$/i.test(g(m, 2)) || !/\b(a|an)\s+(nice|good|happy|great|merry|wonderful)\b/i.test(s),
    at: m => spanOf(m, 3), tip: m => { const p: Record<string, string> = { have: 'had', has: 'had', am: 'were', is: 'were', are: 'were', can: 'could', will: 'would', "don't": "didn't", do: 'did', live: 'lived', like: 'liked', know: 'knew', go: 'went', speak: 'spoke', play: 'played', want: 'wanted' }; return `${g(m, 1)} ${g(m, 2)} ${p[g(m, 3).toLowerCase()] || g(m, 3)}`; } },
  { id: 'MIS-19', re: new RegExp(`\\b(I am|I'm|I was|we are|we're|we were|I feel|I felt|I got|we felt|I get|I became)\\s+((?:very|so|really|too|a little|a bit|kind of)\\s+)?(${FEEL})\\b(?!\\s+(?:person|guy|people)\\b)`, 'i'),
    at: m => spanOf(m, 3), tip: m => { const b = g(m, 3).replace(/ing$/i, ''); return `${g(m, 1)} ${g(m, 2)}${/y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ed'}`; } },
  { id: 'MIS-20', re: new RegExp(`\\b((?:${LONG_ADJ})er|funner|gooder|badder)\\b|\\b(more\\s+)?(\\w+er|${LONG_ADJ})\\s+than\\b`, 'i'),
    ok: (m, s) => { if (g(m, 1)) return true; const a = g(m, 3).toLowerCase(), more = !!g(m, 2);
      if (new RegExp(`^(${LONG_ADJ})$`, 'i').test(a)) return !more && !/^(less|as|so|too|the|most|much)$/.test(before(s, m.index));
      return more && /er$/.test(a) && !/^(other|rather|never|either|neither|later|ever|over|under|after)$/.test(a); },
    at: m => (g(m, 1) ? spanOf(m, 1) : [m.index, m.index + (g(m, 2) + g(m, 3)).length]),
    tip: m => (g(m, 1) ? (/funner/i.test(g(m, 1)) ? 'more fun' : /gooder/i.test(g(m, 1)) ? 'better' : /badder/i.test(g(m, 1)) ? 'worse' : `more ${g(m, 1).replace(/er$/i, '')}`) : g(m, 2) ? g(m, 3) + ' than' : `more ${g(m, 3)} than`) },
];

/** split writing into sentences (keeps the end mark) */
export function sentences(text: string): string[] {
  return (text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) || []).map(s => s.trim()).filter(s => /[a-z]/i.test(s));
}
/** sniff one sentence or a whole paragraph: at most one hit per bug per sentence */
export function sniff(text: string): Sniff[] {
  const out: Sniff[] = [];
  for (const sent of sentences(text)) {
    const seen = new Set<string>();
    for (const r of RULES) {
      if (seen.has(r.id)) continue;
      const re = new RegExp(r.re.source, r.re.flags.includes('g') ? r.re.flags : r.re.flags + 'g');
      let m: RegExpExecArray | null;
      while ((m = re.exec(sent))) {
        if (!r.ok || r.ok(m, sent, text)) {
          const at = r.at ? r.at(m) : ([m.index, m.index + m[0].length] as [number, number]);
          seen.add(r.id); out.push({ id: r.id, sent, at, tip: r.tip ? r.tip(m).replace(/\s+/g, ' ').trim() : undefined });
          break;
        }
        if (m[0].length === 0) re.lastIndex++;
      }
    }
  }
  return out;
}
