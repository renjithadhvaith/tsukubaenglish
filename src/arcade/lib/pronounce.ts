/* 🗣️ Pronunciation for the natural voice (Kokoro-82M, af_heart) — one place for every rule.
   Three things stay separate:
     1. the VISIBLE text (what the comic / game shows; never changed here),
     2. the SPEECH text (what the voice notebook sends to Kokoro: toSpeech),
     3. the AUDIO, found by vkey(VISIBLE) in public/voice/index.json (so file names and mappings never change).
   Kokoro has no SSML. It does read misaki's inline phoneme markup: [word](/phonemes/) (the notebook already uses it for
   letter names). The phoneme strings below are misaki's American symbols; tune them here after listening in step 6b
   of the notebook (scripts/colab/Learning_Hub_Voices.ipynb).
   Rule: the number of space-separated words never changes (the word highlighting needs one timing per visible word). */
import { vkey } from './voicepack';

/** a stretched consonant, held (Mmm…, Sss…, Lll…, Zzz…) — phonics onsets and the 🔊 Sounds mouth tool */
export const SUSTAINED: Record<string, string> = {
  m: 'mmmm', n: 'nnnn', l: 'llll', s: 'ssss', z: 'zzzz', f: 'ffff', v: 'vvvv', r: 'ɹɹɹɹ',
};
/** single phonics sounds (Cuh… a… tuh… = cat). Vowel letters only count inside a sound sequence. */
export const PHONICS: Record<string, string> = {
  buh: 'bə', cuh: 'kə', kuh: 'kə', guh: 'ɡə', puh: 'pə', tuh: 'tə', juh: 'ʤə', /* no "duh": it is a real word (Duh!) */
  a: 'ˈæ', e: 'ˈɛ', i: 'ˈɪ', o: 'ˈɑ', u: 'ˈʌ',
};
const VOWEL_UNITS = new Set(['a', 'e', 'i', 'o', 'u']);
/** interjections and non-verbal sounds Kokoro would otherwise guess at */
export const INTERJECTIONS: Record<string, string> = {
  hmm: 'hmmm', brrr: 'bɹɹɹ', shhh: 'ʃʃʃʃ',
};
/** laughing (Nov 2026). Kokoro reads "Hahaha" as if it were somebody's name: three flat syllables, no warmth.
    Spelled out in misaki's American phonemes it comes out as a real laugh — stressed on the first syllable, the
    way a merry English laugh falls ("HA-ha-ha"). One repeated syllable per "ha", so Haha!, Hahaha! and Hahahaha!
    all work, and Hehehe! / Heehee! / Hohoho! too. Tune the sound here after listening, never in the dialogue. */
export const LAUGH_SYLLABLES: [string, string][] = [['ha', 'hɑ'], ['hee', 'hi'], ['he', 'hɛ'], ['ho', 'hoʊ']];
function laugh(core: string): string | null {
  const w = core.toLowerCase();
  for (const [syl, ph] of LAUGH_SYLLABLES) {
    if (new RegExp('^(?:' + syl + '){2,}$').test(w)) return 'ˈ' + ph.repeat(w.length / syl.length);
  }
  return null;
}
function interjection(core: string): string | null {
  const w = core.toLowerCase();
  const lol = laugh(core); if (lol) return lol;
  if (/^hm{2,}$/.test(w)) return INTERJECTIONS['hmm'] ?? null;
  if (/^br{2,}$/.test(w)) return INTERJECTIONS['brrr'] ?? null;
  if (/^sh{2,}$/.test(w)) return INTERJECTIONS['shhh'] ?? null;
  return null;
}
/** sound words that are real English words. misaki already reads a known word in CAPITALS as the word, only with extra
    stress, so this is a light touch: an even "Meow!" for new lines and for the tablet voice (some tablets spell capitals).
    It never needs existing audio to be remade (see needsRedo). */
/** words on the games' big buttons, written in capitals in the lines (Tap GO!, Tap STOP!) */
const BUTTON_WORDS = new Set(['GO', 'STOP']);
const SOUND_WORDS = new Set(('meow woof moo oink quack ribbit tweet baa neigh roar buzz hiss purr growl hoot cluck squeak ' +
  'boing splat splash pop bang boom crash ding dong beep honk achoo yum wow yay oops ouch zoom knock tick tock munch crunch ' +
  'ha haha hahaha hahahaha hehehe heehee hohoho hooray whoosh thud bonk zap').split(' '));

/** letter names in misaki's American phonemes (the same table the voice notebook uses for B-R-I-A-N) */
export const LETTER_NAMES: Record<string, string> = {
  A: 'ˈA', B: 'bˈi', C: 'sˈi', D: 'dˈi', E: 'ˈi', F: 'ˈɛf', G: 'ʤˈi', H: 'ˈAʧ', I: 'ˈI', J: 'ʤˈA', K: 'kˈA', L: 'ˈɛl',
  M: 'ˈɛm', N: 'ˈɛn', O: 'ˈO', P: 'pˈi', Q: 'kjˈu', R: 'ˈɑɹ', S: 'ˈɛs', T: 'tˈi', U: 'jˈu', V: 'vˈi', W: 'dˈʌbəljˌu',
  X: 'ˈɛks', Y: 'wˈI', Z: 'zˈi',
};
/** Letters read one by one (Nov 2026): Kokoro read “P.E.” as one word, “pea”. Every letter is said by its name, the
    last one carries the stress (pee-EE, ay-el-TEE), all in ONE word so the highlighting still counts one word.
    v2: the letter names are written with a SPACE between them (“pˌi ˈi”, not “pˌiˈi”). Run together, two letters
    that meet on the same vowel (P+E, J+T+E) melt into one sound, and the voice still said one syllable for P.E.
    The space is only inside the phonemes: misaki keeps it one word, so the word highlighting is unchanged. */
export function lettersSpoken(letters: string, plural = false): string {
  const ls = letters.toUpperCase().replace(/[^A-Z]/g, '').split('');
  return ls.map((c, i) => { const ph = LETTER_NAMES[c] ?? c.toLowerCase(); return i === ls.length - 1 ? ph : ph.replace('ˈ', 'ˌ'); }).join(' ') + (plural ? 'z' : '');
}
/** short words written in capitals that are said letter by letter (PE, ALT, TV …). Only these: USA-style words that
    Kokoro already reads well, and real words in capitals (US, IT, OK), are left alone. ALTs / CDs / TVs work too. */
export const SPELLED = new Set('PE ALT JTE TV PC CD DVD DJ UK NHK JR ES JHS PTA BBQ ID'.split(' '));
/** P.E. · a.m. · U.S.A. — two or more single letters, each with its own full stop */
const DOTTED = /^([^A-Za-z]*)((?:[A-Za-z]\.){2,})([^A-Za-z.]*)$/;

type Tok = { lead: string; core: string; trail: string; ws: string };
const ELLIPSIS = /^(…|\.\.\.)/;
/** split a line into words, keeping the spaces and the punctuation around each word */
function tokens(text: string): Tok[] {
  const out: Tok[] = [];
  const re = /(\S+)(\s*)/g; let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const word = m[1] ?? ''; const ws = m[2] ?? '';
    const p = /^([^A-Za-z]*)([A-Za-z]+(?:['’][A-Za-z]+)?)([^A-Za-z]*)$/.exec(word);
    if (p) out.push({ lead: p[1] ?? '', core: p[2] ?? '', trail: p[3] ?? '', ws });
    else out.push({ lead: word, core: '', trail: '', ws }); /* S-O-P-H-I-A., 3:00, emoji: left exactly as they are */
  }
  return out;
}
const join = (ts: Tok[]) => ts.map(t => t.lead + t.core + t.trail + t.ws).join('').trim();
const mark = (t: Tok, ph: string) => { t.core = '[' + t.core + '](/' + ph + '/)'; };
const sustained = (core: string): string | null => {
  const m = /^([A-Za-z])\1{2,}$/i.exec(core); /* i: "Mmm" (capital first) counts */
  return m && m[1] ? (SUSTAINED[m[1].toLowerCase()] ?? null) : null;
};
const sentenceStart = (ts: Tok[], i: number) => {
  const prev = ts[i - 1];
  return !prev || /[.!?…]["”’)]*$/.test(prev.lead + prev.core + prev.trail);
};

/** rules that are also right for the tablet voice (no markup) */
function plainRules(ts: Tok[]) {
  ts.forEach((t, i) => {
    /* Mt. Tsukuba → Mount Tsukuba (only before a name; "Mt." on its own is left alone) */
    const next = ts[i + 1];
    if (t.core === 'Mt' && t.trail.startsWith('.') && !ELLIPSIS.test(t.trail) && next && /^[A-Z]/.test(next.lead + next.core)) {
      t.core = 'Mount'; t.trail = t.trail.slice(1);
    }
    /* MEOW! → Meow!  (USA, UFO… are not sound words and stay as they are). Tap GO! → Tap go!: Kokoro spelled a
       capital GO as the letters "G. O." (Dec 2026 Whisper check), so button words in capitals are said as words. */
    if (t.core.length >= 2 && t.core === t.core.toUpperCase() && (SOUND_WORDS.has(t.core.toLowerCase()) || BUTTON_WORDS.has(t.core))) {
      const w = t.core.toLowerCase();
      t.core = sentenceStart(ts, i) ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    }
  });
}

/** Words misaki reads the wrong way when a line is ONLY that word (Nov 2026, Renjith's listening check):
    on its own, "live" is read as the adjective (laɪv, "live music"); the unit words mean the verb (住む).
    "read" alone could be the past tense (rɛd); the unit word is the present. Only whole-line words are changed. */
export const WORD_PHONEMES: Record<string, string> = { live: 'lˈɪv', read: 'ɹˈid', orange: 'ˈɔɹɪnʤ' }; /* orange: came out "orante" (Nov 2026) */

/** The text the voice notebook sends to Kokoro for this visible line. */
export function toSpeech(visible: string): string {
  const ts = tokens(String(visible == null ? '' : visible));
  if (ts.length === 1 && ts[0] && ts[0].core && WORD_PHONEMES[ts[0].core.toLowerCase()]) {
    const t = ts[0]; mark(t, WORD_PHONEMES[t.core.toLowerCase()] as string); return join(ts);
  }
  plainRules(ts);
  /* phonics sound sequences: two or more sounds in a row, each followed by … (Cuh… a… tuh…) */
  const unit = (t: Tok) => ELLIPSIS.test(t.trail) && (PHONICS[t.core.toLowerCase()] != null || sustained(t.core) != null);
  for (let i = 0; i < ts.length;) {
    let j = i; while (j < ts.length && unit(ts[j] as Tok)) j++;
    const run = ts.slice(i, j);
    if (run.length >= 2 && run.some(t => !VOWEL_UNITS.has(t.core.toLowerCase()))) {
      run.forEach(t => { const w = t.core.toLowerCase(); const ph = PHONICS[w]; if (ph && VOWEL_UNITS.has(w)) mark(t, ph); });
    }
    i = Math.max(j, i + 1);
  }
  /* P.E. → pee-EE, a.m. → ay-EM, ALT → ay-el-TEE (letter names, one word each) */
  ts.forEach((t, i) => {
    const d = !t.core ? DOTTED.exec(t.lead) : null;
    if (d) {
      /* the full stop of P.E. also ends a sentence when it is the last word, or when a new sentence starts after it
         ("I like P.E. I like science, too.") — keep that ending so the voice pauses */
      const nx = ts[i + 1];
      const last = i === ts.length - 1 || (!!nx && /^[“"‘']?[A-Z]/.test(nx.lead + nx.core));
      t.lead = d[1] ?? ''; t.core = '[' + (d[2] ?? '') + '](/' + lettersSpoken(d[2] ?? '') + '/)';
      t.trail = (d[3] ?? '') + (last && !d[3] ? '.' : '');
      return;
    }
    const m = /^([A-Z]{2,4})(s?)$/.exec(t.core);
    if (m && SPELLED.has(m[1] ?? '')) t.core = '[' + t.core + '](/' + lettersSpoken(m[1] ?? '', !!m[2]) + '/)';
  });
  ts.forEach(t => {
    if (!t.core || t.core.startsWith('[')) return;
    const w = t.core.toLowerCase();
    const ph = (!VOWEL_UNITS.has(w) ? PHONICS[w] : undefined) ?? sustained(t.core) ?? interjection(t.core);
    if (ph) mark(t, ph);
  });
  return join(ts);
}

/** The text for the tablet's own voice (it cannot read Kokoro markup): only the plain rules. */
export function toPlainSpeech(visible: string): string {
  const ts = tokens(String(visible == null ? '' : visible));
  plainRules(ts);
  return join(ts);
}

/** Does a line the pack already has need remaking? Only when Kokoro now reads different sounds (phoneme markup,
    Mt. → Mount). A change of capitals only (MEOW! → Meow!) is not worth it: misaki already reads the word. */
export function needsRedo(visible: string): boolean {
  const t = String(visible == null ? '' : visible).trim();
  return toSpeech(t).toLowerCase() !== t.toLowerCase();
}

const clean = (s: string) => String(s == null ? '' : s).replace(/[\t\r\n]+/g, ' ').replace(/ {2,}/g, ' ').trim();
/** One line for voice-lines.tsv: key ⇥ pack ⇥ visible ⇥ speech. The same 4 columns work as an uploaded file (step 6)
    and pasted into the EXTRA box, so the notebook never has to guess what a column means. */
export function voiceRow(visible: string, pack: string): string {
  const t = clean(visible);
  return [vkey(t), pack, t, toSpeech(t)].join('\t');
}
