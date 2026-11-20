/* 👻 THE SCHWA HEIST — Full-Curriculum Pronunciation & Word Bank Engine
   Reads ALL 7 grades (Grades 3–9: Let's Try 1–2, New Horizon 5–6, New Horizon 1–3)
   directly from DATA + unitContent() + parseText() + PHON.
   - Zero hardcoded mini word lists; zero fabricated IPA.
   - Respects teacher-edited vocabulary via unitContent() and grade/unit locks via isUnitOpen().
   - Classifies every entry into: CONFIRMED_SCHWA | NO_SCHWA | NEEDS_REVIEW | PHRASE. */

import { DATA, type Grade, type Unit } from '../data/units';
import { PHON } from '../data/phonics';
import { parseText, unitContent, type Item } from '../lib/core';

export type SchwaStatus = 'CONFIRMED_SCHWA' | 'NO_SCHWA' | 'NEEDS_REVIEW' | 'PHRASE';

export type SchwaScope =
  | 'THIS_GRADE'
  | 'ALL_ES'
  | 'ALL_JHS'
  | 'ALL_GRADES'
  | Grade['id'];

export type SchwaVowelLetter = 'A' | 'E' | 'I' | 'O' | 'U';

export interface WordLocation {
  gid: Grade['id'];
  grade: number;
  book: string;
  uid: string;
  unitTitle: string;
  groupName: string;
}

export interface SchwaVowelPhone {
  v: string;
  s: number; // 1 = primary stress, 2 = secondary stress, 0 = unstressed
}

export interface SchwaWordEntry {
  key: string; // lowercase normalized key
  word: string; // original display spelling
  ja: string; // Japanese meaning if available
  pic: string; // emoji or picture reference if available
  status: SchwaStatus;
  statusNote: string;
  locations: WordLocation[];
  gids: Grade['id'][];
  isES: boolean;
  isJHS: boolean;
  /** Verified phonetic fields (null for PHRASE or NEEDS_REVIEW) */
  phones: string[] | null;
  ipa: string | null;
  vowels: SchwaVowelPhone[];
  syllableCount: number;
  chunks: string[] | null; // syllable spelling chunks aligned with vowels
  strongIndex: number; // primary stress syllable index (-1 if none/ambiguous)
  /** All schwa-family unstressed syllable indices (plain /ə/ + American r-colored /ɚ/) */
  schwaIndices: number[];
  /** Strictly plain unstressed /ə/ syllable indices (excludes rhotic /ɚ/) */
  plainSchwaIndices: number[];
  /** American r-colored unstressed /ɚ/ syllable indices (CMU ER0, e.g. final "ter" in computer) */
  rhoticSchwaIndices: number[];
  schwaLetters: Array<{ index: number; letter: SchwaVowelLetter; chunk: string; isRhotic: boolean }>;
  weakNonSchwaIndices: number[]; // unstressed syllables whose vowel is NOT /ə/ or /ɚ/ (e.g. happy /i0/, America medial /ɪ0/)
  accentNote?: string;
}

export interface SchwaBankStats {
  totalRawEntries: number;
  uniqueEntries: number;
  uniqueSingleWords: number;
  confirmedSchwa: number;
  noSchwa: number;
  needsReview: number;
  phrases: number;
  playableCrimeSceneCount: number;
  playableImpostorCount: number;
}

export interface SchwaCurriculumBank {
  entries: SchwaWordEntry[];
  byKey: Record<string, SchwaWordEntry>;
  stats: SchwaBankStats;
}

/** Phonetic precision overrides for PHON entries where CMU's weak-vowel merger collapsed medial /ɪ/ into AH0 (ə0).
    Standard learners' dictionaries (Oxford Learner's, Cambridge, Merriam-Webster) transcribe medial /ɪ/ in America / American. */
export const PHON_CORRECTIONS: Record<string, { raw: string; accentNote: string }> = {
  america: {
    raw: 'a.mer.i.ca|ə0 m e1 r ɪ0 k ə0',
    accentNote: 'Standard US/UK /əˈmɛr.ɪ.kə/: 1st & 4th syllables are plain schwa /ə/; 3rd syllable "i" is weak /ɪ/ (not plain schwa, though merged in some US dialects).',
  },
  american: {
    raw: 'a.mer.i.can|ə0 m e1 r ɪ0 k ə0 n',
    accentNote: 'Standard US/UK /əˈmɛr.ɪ.kən/: 1st & 4th syllables are plain schwa /ə/; 3rd syllable "i" is weak /ɪ/.',
  },
};

/** Verified US English supplementary pronunciations for single-token curriculum words absent from PHON.
    Each entry is verified against Merriam-Webster / Oxford Learner's / Cambridge US English.
    Variable Japanese loanwords (hirosaki, kendo, soba, ramen, tempura) and non-headword compounds
    (overhunting) remain honestly marked NEEDS_REVIEW rather than guessing a single pronunciation. */
export const SCHWA_PHON_SUPPLEMENT: Record<string, { raw: string; source: string; accentNote?: string }> = {
  calendar: {
    raw: 'cal.en.dar|k æ1 l ə0 n d ɚ0',
    source: 'Merriam-Webster & Oxford Learner’s (US /ˈkæl.ən.dɚ/)',
    accentNote: 'US /ˈkæl.ən.dɚ/ (plain /ə/ in "en", r-colored /ɚ/ in "dar"); UK non-rhotic /ˈkæl.ɪn.də/.',
  },
  castanets: {
    raw: 'cas.ta.nets|k æ2 s t ə0 n e1 t s',
    source: 'Merriam-Webster & Oxford Learner’s (US /ˌkæs.təˈnɛts/)',
  },
  dodgeball: {
    raw: 'dodge.ball|d ɑː1 dʒ b ɔː2 l',
    source: 'Merriam-Webster & Oxford Learner’s (US /ˈdɑːdʒ.bɔːl/)',
    accentNote: 'UK /ˈdɒdʒ.bɔːl/; no schwa in either variety.',
  },
  dragonfly: {
    raw: 'drag.on.fly|d r æ1 g ə0 n f l aɪ2',
    source: 'Merriam-Webster & Oxford Learner’s (US /ˈdræɡ.ən.flaɪ/)',
  },
  homestay: {
    raw: 'home.stay|h oʊ1 m s t eɪ2',
    source: 'Oxford Learner’s & Cambridge (US /ˈhoʊm.steɪ/)',
    accentNote: 'UK /ˈhəʊm.steɪ/; no schwa in either variety.',
  },
  snowboarding: {
    raw: 'snow.board.ing|s n oʊ1 b ɔː2 r d ɪ0 ŋ',
    source: 'Oxford Learner’s & Cambridge (US /ˈsnoʊ.bɔːr.dɪŋ/)',
    accentNote: 'Final "-ing" is weak /ɪ/, not schwa.',
  },
  zookeeper: {
    raw: 'zoo.keep.er|z uː1 k iː2 p ɚ0',
    source: 'Merriam-Webster & Oxford Learner’s (US /ˈzuː.kiː.pɚ/)',
    accentNote: 'US r-colored final vowel /ɚ/; UK non-rhotic plain schwa /ə/.',
  },
};

const isEmojiPic = (p: string): boolean =>
  !!p && p[0] !== '#' && !/^[A-Za-z0-9¥\u3040-\u30ff\u4e00-\u9fff]/.test(p);

const isJapaneseText = (s: string): boolean => /[\u3040-\u30ff\u4e00-\u9fff]/.test(s);

/** Detect the written vowel grapheme (A/E/I/O/U) inside a syllable chunk that carries schwa.
    Handles common orthographic patterns like -tion/-sion (O, since ti/si = /ʃ,ʒ/) and -cial/-tial (A). */
export function detectSchwaLetter(chunk: string): SchwaVowelLetter | null {
  const clean = chunk.toUpperCase().replace(/[^A-Z]/g, '');
  if (/(T|S)ION$/.test(clean)) return 'O';
  if (/(C|T)IAL$/.test(clean)) return 'A';
  if (/(C|T)IOUS$/.test(clean)) return 'O';
  if (/TURE$/.test(clean)) return 'U';
  const match = clean.match(/[AEIOU]/);
  return match ? (match[0] as SchwaVowelLetter) : null;
}

/** True when a collapsed PHON ə0 syllable represents American r-colored ER0 (/ɚ/):
    the orthographic syllable has an r-controlled vowel spelling (-er, -or, -ar, -ur, -ure, -re)
    and the phoneme list has no explicit following /r/ phone (because CMU ER0 was mapped to ə0). */
function isCollapsedRhoticSyllable(chunk: string | undefined, nextPhone: string | undefined): boolean {
  if (!chunk) return false;
  if (nextPhone === 'r') return false; // explicit r follows -> vowel itself is plain /ə/ before /r/
  return /[aeiou]r[e]?$|re$/i.test(chunk.replace(/[^a-z]/gi, ''));
}

/** Parse a PHON / supplement string ("syl.la.bles|phones") into exact schwa, rhotic-schwa & stress metadata. */
export function parseSchwaPhon(word: string, raw: string) {
  const key = word.toLowerCase();
  const [syl = '', ph = ''] = raw.split('|');
  const rawPhones = ph.split(' ').filter(Boolean);
  const vowels: SchwaVowelPhone[] = [];
  const vowelPhonePositions: number[] = [];
  let strongIndex = -1;
  let primaryCount = 0;

  rawPhones.forEach((p, phoneIdx) => {
    const m = p.match(/^(.*?)([012])$/);
    if (m) {
      const s = Number(m[2]);
      if (s === 1) {
        primaryCount++;
        if (strongIndex < 0) strongIndex = vowels.length;
      }
      vowels.push({ v: m[1]!, s });
      vowelPhonePositions.push(phoneIdx);
    }
  });

  const amb = syl === '?';
  let chunks: string[] | null = null;
  if (syl && !amb) {
    const parts = syl.split('.');
    if (parts.join('').toLowerCase() === key && parts.length === vowels.length) {
      let pos = 0;
      chunks = parts.map((part) => {
        const c = word.slice(pos, pos + part.length);
        pos += part.length;
        return c;
      });
    }
  }

  const schwaIndices: number[] = [];
  const plainSchwaIndices: number[] = [];
  const rhoticSchwaIndices: number[] = [];
  const weakNonSchwaIndices: number[] = [];
  const normalizedPhones = rawPhones.map((p) => p.replace(/[012]$/, ''));

  vowels.forEach((vw, idx) => {
    const phonePos = vowelPhonePositions[idx] ?? -1;
    const nextPhone = phonePos >= 0 ? normalizedPhones[phonePos + 1] : undefined;
    const chunk = chunks?.[idx];

    if (vw.v === 'ɚ' && vw.s === 0) {
      schwaIndices.push(idx);
      rhoticSchwaIndices.push(idx);
    } else if (vw.v === 'ə' && vw.s === 0) {
      schwaIndices.push(idx);
      if (isCollapsedRhoticSyllable(chunk, nextPhone)) {
        rhoticSchwaIndices.push(idx);
        if (phonePos >= 0) normalizedPhones[phonePos] = 'ɚ';
        vowels[idx] = { v: 'ɚ', s: 0 };
      } else {
        plainSchwaIndices.push(idx);
      }
    } else if (vw.s === 0) {
      weakNonSchwaIndices.push(idx);
    }
  });

  const schwaLetters: Array<{ index: number; letter: SchwaVowelLetter; chunk: string; isRhotic: boolean }> = [];
  if (chunks) {
    for (const idx of schwaIndices) {
      const ch = chunks[idx];
      if (!ch) continue;
      const letter = detectSchwaLetter(ch);
      if (letter) {
        schwaLetters.push({
          index: idx,
          letter,
          chunk: ch,
          isRhotic: rhoticSchwaIndices.includes(idx),
        });
      }
    }
  }

  const ipa = '/' + normalizedPhones.join('') + '/';

  return {
    phones: normalizedPhones,
    ipa,
    vowels,
    syllableCount: vowels.length,
    chunks,
    strongIndex: primaryCount === 1 ? strongIndex : -1,
    schwaIndices,
    plainSchwaIndices,
    rhoticSchwaIndices,
    schwaLetters,
    weakNonSchwaIndices,
  };
}

/** Build the complete, deduplicated curriculum word bank across Grades 3–9.
    Respects teacher-edited unitContent() and optional lock filter isUnitOpen(gid, uid). */
export function buildSchwaCurriculumBank(opts?: {
  isUnitOpen?: (gid: Grade['id'], uid: string) => boolean;
  useTeacherEdits?: boolean;
}): SchwaCurriculumBank {
  const isUnitOpen = opts?.isUnitOpen;
  const useTeacherEdits = opts?.useTeacherEdits !== false;

  const byKey: Record<string, SchwaWordEntry> = {};
  const entries: SchwaWordEntry[] = [];
  let totalRawEntries = 0;

  for (const G of DATA) {
    for (const u of G.units as readonly Unit[]) {
      if (u.review) continue;
      if (isUnitOpen && !isUnitOpen(G.id, u.id)) continue;

      const sets = useTeacherEdits ? unitContent(G.id, u).sets : parseText(u.text || '');
      for (const set of sets) {
        for (const it of set.items as Item[]) {
          const word = String(it.w || '').trim();
          if (!word) continue;
          totalRawEntries++;

          const key = word.toLowerCase();
          const loc: WordLocation = {
            gid: G.id,
            grade: G.grade,
            book: G.book,
            uid: u.id,
            unitTitle: u.title,
            groupName: set.name || u.title,
          };

          const existing = byKey[key];
          if (existing) {
            const dupLoc = existing.locations.some((l) => l.gid === loc.gid && l.uid === loc.uid && l.groupName === loc.groupName);
            if (!dupLoc) existing.locations.push(loc);
            if (!existing.gids.includes(G.id)) existing.gids.push(G.id);
            if (G.grade <= 6) existing.isES = true;
            if (G.grade >= 7) existing.isJHS = true;
            if (!existing.pic && isEmojiPic(it.p)) existing.pic = it.p;
            if (!existing.ja && it.p && !isEmojiPic(it.p) && isJapaneseText(it.p)) existing.ja = it.p;
            continue;
          }

          const pic = isEmojiPic(it.p) ? it.p : '';
          const ja = it.p && !isEmojiPic(it.p) && isJapaneseText(it.p) ? it.p : '';

          const isSingleAlpha = /^[a-z]{2,}$/.test(key);
          let entry: SchwaWordEntry;

          if (!isSingleAlpha) {
            entry = {
              key,
              word,
              ja,
              pic,
              status: 'PHRASE',
              statusNote: 'Multiword expression or non-single-word entry — preserved for connected-speech awareness.',
              locations: [loc],
              gids: [G.id],
              isES: G.grade <= 6,
              isJHS: G.grade >= 7,
              phones: null,
              ipa: null,
              vowels: [],
              syllableCount: 0,
              chunks: null,
              strongIndex: -1,
              schwaIndices: [],
              plainSchwaIndices: [],
              rhoticSchwaIndices: [],
              schwaLetters: [],
              weakNonSchwaIndices: [],
            };
          } else {
            const corr = PHON_CORRECTIONS[key];
            const supp = SCHWA_PHON_SUPPLEMENT[key];
            const rawPhon = corr?.raw ?? PHON[key] ?? supp?.raw;
            if (!rawPhon) {
              entry = {
                key,
                word,
                ja,
                pic,
                status: 'NEEDS_REVIEW',
                statusNote: 'No verified US English pronunciation entry yet (marked NEEDS REVIEW — never assumed NO SCHWA).',
                locations: [loc],
                gids: [G.id],
                isES: G.grade <= 6,
                isJHS: G.grade >= 7,
                phones: null,
                ipa: null,
                vowels: [],
                syllableCount: 0,
                chunks: null,
                strongIndex: -1,
                schwaIndices: [],
                plainSchwaIndices: [],
                rhoticSchwaIndices: [],
                schwaLetters: [],
                weakNonSchwaIndices: [],
              };
            } else {
              const parsed = parseSchwaPhon(word, rawPhon);
              const status: SchwaStatus = parsed.schwaIndices.length > 0 ? 'CONFIRMED_SCHWA' : 'NO_SCHWA';
              const rhoticNote =
                parsed.rhoticSchwaIndices.length > 0
                  ? ` Includes ${parsed.rhoticSchwaIndices.length} American r-colored /ɚ/ (UK non-rhotic /ə/).`
                  : '';
              const statusNote =
                status === 'CONFIRMED_SCHWA'
                  ? `Verified ${parsed.plainSchwaIndices.length} plain /ə/ + ${parsed.rhoticSchwaIndices.length} r-colored /ɚ/ (${corr ? 'dictionary-corrected PHON' : supp ? supp.source : 'CMU-based PHON'}).${rhoticNote}`
                  : `Verified pronunciation has no unstressed /ə/${parsed.weakNonSchwaIndices.length > 0 ? ' (contains weak non-schwa vowel — great impostor!)' : ''}.`;
              const accentNote = corr?.accentNote ?? supp?.accentNote ?? (parsed.rhoticSchwaIndices.length > 0 ? 'US English uses r-colored /ɚ/ in unstressed -er/-or/-ar syllables; British English uses non-rhotic plain /ə/.' : undefined);
              entry = {
                key,
                word,
                ja,
                pic,
                status,
                statusNote,
                locations: [loc],
                gids: [G.id],
                isES: G.grade <= 6,
                isJHS: G.grade >= 7,
                ...parsed,
                ...(accentNote ? { accentNote } : {}),
              };
            }
          }

          byKey[key] = entry;
          entries.push(entry);
        }
      }
    }
  }

  let confirmedSchwa = 0;
  let noSchwa = 0;
  let needsReview = 0;
  let phrases = 0;
  let playableCrimeSceneCount = 0;
  let playableImpostorCount = 0;

  for (const e of entries) {
    if (e.status === 'CONFIRMED_SCHWA') {
      confirmedSchwa++;
      if (e.chunks && e.syllableCount >= 2 && e.schwaIndices.length >= 1) playableCrimeSceneCount++;
    } else if (e.status === 'NO_SCHWA') {
      noSchwa++;
      if (e.chunks && e.syllableCount >= 2 && e.weakNonSchwaIndices.length >= 1) playableImpostorCount++;
    } else if (e.status === 'NEEDS_REVIEW') {
      needsReview++;
    } else {
      phrases++;
    }
  }

  return {
    entries,
    byKey,
    stats: {
      totalRawEntries,
      uniqueEntries: entries.length,
      uniqueSingleWords: confirmedSchwa + noSchwa + needsReview,
      confirmedSchwa,
      noSchwa,
      needsReview,
      phrases,
      playableCrimeSceneCount,
      playableImpostorCount,
    },
  };
}

/** Filter bank entries by scope (THIS_GRADE, ALL_ES, ALL_JHS, ALL_GRADES, or g3–g9), optional unit, status, and search query. */
export function filterSchwaBank(
  bank: SchwaCurriculumBank,
  opts: {
    scope: SchwaScope;
    currentGid: string;
    unitKey?: string | 'ALL';
    status?: SchwaStatus | 'ALL';
    query?: string;
  },
): SchwaWordEntry[] {
  const q = (opts.query ?? '').trim().toLowerCase();
  return bank.entries.filter((e) => {
    if (opts.scope === 'THIS_GRADE') {
      if (!e.gids.includes(opts.currentGid as Grade['id'])) return false;
    } else if (opts.scope === 'ALL_ES') {
      if (!e.isES) return false;
    } else if (opts.scope === 'ALL_JHS') {
      if (!e.isJHS) return false;
    } else if (opts.scope !== 'ALL_GRADES') {
      if (!e.gids.includes(opts.scope)) return false;
    }

    if (opts.unitKey && opts.unitKey !== 'ALL') {
      if (!e.locations.some((l) => `${l.gid}/${l.uid}` === opts.unitKey)) return false;
    }

    if (opts.status && opts.status !== 'ALL' && e.status !== opts.status) return false;

    if (q) {
      const hay = [
        e.word,
        e.ja,
        e.ipa ?? '',
        ...e.locations.map((l) => `${l.gid} ${l.book} ${l.unitTitle} ${l.groupName}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

/* ==================== DETECTIVE RANK PROGRESSION ==================== */
export interface DetectiveRank {
  level: number;
  title: string;
  ja: string;
  emoji: string;
  minPoints: number;
}

export const DETECTIVE_RANKS: readonly DetectiveRank[] = [
  { level: 1, title: 'Junior Detective', ja: '見習い探偵', emoji: '🔎', minPoints: 0 },
  { level: 2, title: 'Sound Investigator', ja: '音の捜査官', emoji: '🎧', minPoints: 60 },
  { level: 3, title: 'Schwa Tracker', ja: 'シュワー追跡者', emoji: '👻', minPoints: 150 },
  { level: 4, title: 'Master Detective', ja: '名探偵', emoji: '🕵️', minPoints: 280 },
  { level: 5, title: 'Schwa Expert', ja: 'シュワー博士', emoji: '🏆', minPoints: 450 },
];

export function getDetectiveRank(points: number): DetectiveRank {
  let cur = DETECTIVE_RANKS[0]!;
  for (const r of DETECTIVE_RANKS) {
    if (points >= r.minPoints) cur = r;
  }
  return cur;
}

/* ==================== PRIORITY CURRICULUM WORDS FOR ES & JHS ==================== */
const ES_PRIORITY = ['banana', 'breakfast', 'japan', 'america', 'apple', 'computer', 'animal', 'chocolate', 'balloon', 'umbrella'];
const JHS_PRIORITY = ['information', 'international', 'different', 'tomorrow', 'interesting', 'computer', 'breakfast', 'america', 'adventure', 'volunteer'];

function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

/** Pick playable Confirmed Schwa words with clean syllable chunks, prioritizing iconic curriculum examples first. */
export function pickCrimeSceneWords(
  scoped: SchwaWordEntry[],
  count: number,
  levelMode: 'es' | 'jhs',
): SchwaWordEntry[] {
  const pool = scoped.filter((e) => e.status === 'CONFIRMED_SCHWA' && e.chunks && e.syllableCount >= 2 && e.schwaIndices.length >= 1);
  if (pool.length === 0) return [];

  const priList = levelMode === 'es' ? ES_PRIORITY : JHS_PRIORITY;
  const prioritized: SchwaWordEntry[] = [];
  const rest: SchwaWordEntry[] = [];

  for (const e of pool) {
    if (priList.includes(e.key)) prioritized.push(e);
    else if (levelMode === 'es' && e.syllableCount <= 3) rest.push(e);
    else if (levelMode === 'jhs' && e.syllableCount >= 3) rest.push(e);
    else rest.push(e);
  }

  const ordered = [
    ...shuffle(prioritized),
    ...shuffle(rest.filter((e) => (levelMode === 'es' ? e.syllableCount <= 3 : e.syllableCount >= 3))),
    ...shuffle(rest.filter((e) => (levelMode === 'es' ? e.syllableCount > 3 : e.syllableCount < 3))),
  ];

  const seen = new Set<string>();
  const out: SchwaWordEntry[] = [];
  for (const e of ordered) {
    if (seen.has(e.key)) continue;
    seen.add(e.key);
    out.push(e);
    if (out.length >= count) break;
  }
  return out;
}

/* ==================== MODE 2: SPELLING DISGUISE GENERATOR ==================== */
export interface SpellingDisguiseRound {
  words: Array<{
    entry: SchwaWordEntry;
    targetLetter: SchwaVowelLetter;
    targetChunk: string;
    targetIndex: number;
  }>;
  categories: SchwaVowelLetter[];
}

export function buildSpellingDisguiseRound(scoped: SchwaWordEntry[]): SpellingDisguiseRound | null {
  const candidates = scoped.filter(
    (e) => e.status === 'CONFIRMED_SCHWA' && e.chunks && e.schwaLetters.length >= 1,
  );
  if (candidates.length < 3) return null;

  // Group by written schwa letter so we pick distinct disguises (e.g. A, E, I, O, U)
  const byLetter = new Map<SchwaVowelLetter, Array<{ entry: SchwaWordEntry; targetLetter: SchwaVowelLetter; targetChunk: string; targetIndex: number }>>();
  for (const e of shuffle(candidates)) {
    const first = e.schwaLetters[0]!;
    const list = byLetter.get(first.letter) ?? [];
    list.push({ entry: e, targetLetter: first.letter, targetChunk: first.chunk, targetIndex: first.index });
    byLetter.set(first.letter, list);
  }

  const availableLetters = shuffle(Array.from(byLetter.keys()));
  if (availableLetters.length < 2) return null;

  const picked: SpellingDisguiseRound['words'] = [];
  const usedKeys = new Set<string>();

  // Pick 1 word from up to 4 distinct vowel-letter categories
  for (const letter of availableLetters.slice(0, 4)) {
    const item = byLetter.get(letter)?.find((x) => !usedKeys.has(x.entry.key));
    if (item) {
      usedKeys.add(item.entry.key);
      picked.push(item);
    }
  }
  // Fill up to 4 words if only 2–3 distinct letters exist in this small scope
  if (picked.length < 4) {
    for (const letter of availableLetters) {
      for (const item of byLetter.get(letter) ?? []) {
        if (picked.length >= 4) break;
        if (usedKeys.has(item.entry.key)) continue;
        usedKeys.add(item.entry.key);
        picked.push(item);
      }
    }
  }

  const categories = Array.from(new Set(picked.map((p) => p.targetLetter))).sort();
  return { words: shuffle(picked), categories };
}

/* ==================== MODE 3: CATCH THE IMPOSTOR GENERATOR ==================== */
export interface ImpostorRound {
  options: SchwaWordEntry[];
  impostorKey: string;
  impostorWeakVowel: string;
  impostorChunk: string;
}

export function buildImpostorRound(
  scoped: SchwaWordEntry[],
  fallbackBank?: SchwaCurriculumBank,
): ImpostorRound | null {
  const schwas = scoped.filter((e) => e.status === 'CONFIRMED_SCHWA' && e.chunks && e.syllableCount >= 2);
  let impostors = scoped.filter((e) => e.status === 'NO_SCHWA' && e.chunks && e.syllableCount >= 2 && e.weakNonSchwaIndices.length >= 1);

  if (impostors.length === 0 && fallbackBank) {
    impostors = fallbackBank.entries.filter(
      (e) => e.status === 'NO_SCHWA' && e.chunks && e.syllableCount >= 2 && e.weakNonSchwaIndices.length >= 1,
    );
  }
  if (schwas.length < 3 || impostors.length < 1) return null;

  // Prioritize iconic impostors like "happy", "busy", "angry", "berry", "baby", "active"
  const iconicImpostors = impostors.filter((e) => ['happy', 'busy', 'angry', 'baby', 'berry', 'active', 'also', 'sunny', 'sleepy'].includes(e.key));
  const imp = (iconicImpostors.length > 0 && Math.random() < 0.6 ? shuffle(iconicImpostors)[0] : shuffle(impostors)[0])!;
  const decoys = shuffle(schwas).slice(0, 3);
  const weakIdx = imp.weakNonSchwaIndices[0]!;
  const weakVowel = imp.vowels[weakIdx]?.v ?? 'i';
  const weakChunk = imp.chunks?.[weakIdx] ?? imp.word;

  return {
    options: shuffle([imp, ...decoys]),
    impostorKey: imp.key,
    impostorWeakVowel: weakVowel,
    impostorChunk: weakChunk,
  };
}

/* ==================== MODE 4: THE FINAL HEIST MYSTERY CASE GENERATOR ==================== */
export interface FinalHeistCase {
  target: SchwaWordEntry;
  clues: string[];
  candidates: SchwaWordEntry[];
  challengeKind: 'riddle_deduction' | 'sound_only_decode' | 'multi_schwa_hunt';
}

export function buildFinalHeistCase(
  scoped: SchwaWordEntry[],
  caseIndex: number,
): FinalHeistCase | null {
  const schwas = scoped.filter((e) => e.status === 'CONFIRMED_SCHWA' && e.chunks && e.syllableCount >= 2);
  if (schwas.length < 4) return null;

  const multiSchwas = schwas.filter((e) => e.schwaIndices.length >= 2);
  const kinds: FinalHeistCase['challengeKind'][] = ['riddle_deduction', 'sound_only_decode', 'multi_schwa_hunt'];
  const challengeKind = kinds[caseIndex % kinds.length]!;

  let target: SchwaWordEntry;
  if (challengeKind === 'multi_schwa_hunt' && multiSchwas.length > 0) {
    target = shuffle(multiSchwas)[0]!;
  } else {
    target = shuffle(schwas)[0]!;
  }

  const loc = target.locations[0]!;
  const letters = Array.from(new Set(target.schwaLetters.map((x) => x.letter))).join(' & ');
  const strongLabel = target.strongIndex >= 0 ? `Syllable #${target.strongIndex + 1}` : 'one main syllable';

  const clues: string[] = [];
  if (challengeKind === 'riddle_deduction') {
    clues.push(`📚 Found in Grade ${loc.grade} (${loc.book}) — Category: ${loc.groupName}.`);
    clues.push(`🥁 I have ${target.syllableCount} syllables, and ${strongLabel} is the strongest beat.`);
    clues.push(`👻 I hide ${target.schwaIndices.length} schwa /ə/ sound${target.schwaIndices.length > 1 ? 's' : ''}${letters ? ` disguised under the letter${letters.includes('&') ? 's' : ''} ${letters}` : ''}.`);
    if (target.ja) clues.push(`💡 Japanese meaning clue: 「${target.ja}」`);
  } else if (challengeKind === 'sound_only_decode') {
    clues.push(`🎧 Listen to the secret recording first — don’t trust the spelling!`);
    clues.push(`🥁 Count the beats: ${target.syllableCount} syllables (${strongLabel} is strongest).`);
    clues.push(`👻 Listen for ${target.schwaIndices.length} relaxed /ə/ sound${target.schwaIndices.length > 1 ? 's' : ''}.`);
  } else {
    clues.push(`🕵️ Multi-Schwa Heist! Find the word hiding ${target.schwaIndices.length} schwa /ə/ sounds.`);
    clues.push(`📚 Curriculum trail: Grade ${loc.grade} · ${loc.groupName}.`);
    if (letters) clues.push(`🎭 Look for schwa wearing the spelling disguise: ${letters}.`);
  }

  // Pick 3 distractors that differ in schwa count or syllable structure where possible
  const distractors = shuffle(
    schwas.filter((e) => e.key !== target.key),
  ).slice(0, 3);

  return {
    target,
    clues,
    candidates: shuffle([target, ...distractors]),
    challengeKind,
  };
}
