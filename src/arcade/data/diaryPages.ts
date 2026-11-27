/* 📔 Item 14 — TSUNAGI'S DIARY DATA GENERATOR (1 Diary Page per Unit Across Grades 3–9)
   Each page is written in that unit's own words and target grammar, with 2–3 tappable hidden mistakes
   for students/classes to spot and fix together. */

import { DATA, unitContent } from '../lib/core';
import type { Grade, Unit } from './units';
import { KEY_SENTENCES } from './keySentences';
import { UNIT_SLIPS } from './slips';

export interface DiaryToken {
  text: string;
  /** Present only on the 2–3 hidden mistake tokens on the page */
  mistakeIndex?: number;
}

export interface DiaryMistake {
  index: number;
  wrong: string;
  right: string;
  choices: [string, string, string];
  why: string;
  ja: string;
}

export interface DiaryPageData {
  unitKey: string;       // e.g. "g5/u5"
  gid: string;
  uid: string;
  gradeNum: number;
  book: string;
  unitTitle: string;
  emoji: string;
  dateLabel: string;
  stickers: Array<{ p: string; w: string }>;
  tokens: DiaryToken[];
  mistakes: DiaryMistake[];
  cleanParagraph: string;
}

const MONTHS = ['April', 'May', 'June', 'July', 'September', 'October', 'November', 'December', 'January', 'February', 'March'];

interface SwappedSentence {
  tokens: Array<{ text: string; wrong?: string; right?: string; choices?: [string, string, string]; why?: string; ja?: string }>;
  hasMistake: boolean;
}

function injectGrammarMistake(sent: string, fallbackWord: string): SwappedSentence {
  const words = sent.trim().split(/\s+/).filter(Boolean);

  // Rule 1: Let's <verb> -> Let's <verb>s
  for (let i = 0; i < words.length - 1; i++) {
    if (/^let['’]s$/i.test(words[i]!)) {
      const raw = words[i + 1]!;
      const bare = raw.replace(/[.,?!]/g, '');
      const punc = raw.slice(bare.length);
      if (/^[a-z]{2,}$/i.test(bare)) {
        const wrong = bare + 's' + punc;
        return {
          hasMistake: true,
          tokens: words.map((w, idx) =>
            idx === i + 1
              ? {
                  text: wrong,
                  wrong,
                  right: raw,
                  choices: [raw, wrong, bare + 'ing' + punc],
                  why: 'After “Let’s”, always use the base verb without -s!',
                  ja: 'Let’s のあとはそのままの形（原形）を使おう！',
                }
              : { text: w },
          ),
        };
      }
    }
  }

  // Rule 2: Can you / Do you / Did you / Will you + <verb> -> + <verb>s / past
  for (let i = 0; i < words.length - 2; i++) {
    if (/^(can|do|did|will)$/i.test(words[i]!) && /^(you|we|they|i|he|she)$/i.test(words[i + 1]!)) {
      const raw = words[i + 2]!;
      const bare = raw.replace(/[.,?!]/g, '');
      const punc = raw.slice(bare.length);
      if (/^[a-z]{2,}$/i.test(bare) && !/^(be|not)$/i.test(bare)) {
        const wrong = bare + 's' + punc;
        return {
          hasMistake: true,
          tokens: words.map((w, idx) =>
            idx === i + 2
              ? {
                  text: wrong,
                  wrong,
                  right: raw,
                  choices: [raw, wrong, bare + 'ed' + punc],
                  why: `After “${words[i]} ${words[i + 1]}…”, keep the verb in its base form!`,
                  ja: `${words[i]} の文では動詞に s をつけないよ！`,
                }
              : { text: w },
          ),
        };
      }
    }
  }

  // Rule 3: I am / You are / He is / She is / This is / It is
  for (let i = 0; i < words.length - 1; i++) {
    const wLow = words[i]!.toLowerCase();
    const nxt = words[i + 1]!;
    if (wLow === 'i' && /^(like|want|have|play|go|live|study|enjoy)$/i.test(nxt)) {
      const wrong = nxt.toLowerCase() === 'have' ? 'has' : nxt.toLowerCase() === 'go' ? 'goes' : nxt + 's';
      return {
        hasMistake: true,
        tokens: words.map((w, idx) =>
          idx === i + 1
            ? {
                text: wrong,
                wrong,
                right: nxt,
                choices: [nxt, wrong, nxt + 'ing'],
                why: 'With “I”, use the base verb without -s!',
                ja: '「I」のあとの動詞には s をつけないよ！',
              }
            : { text: w },
        ),
      };
    }
    if ((wLow === 'this' || wLow === 'it' || wLow === 'he' || wLow === 'she') && nxt === 'is') {
      return {
        hasMistake: true,
        tokens: words.map((w, idx) =>
          idx === i + 1
            ? {
                text: 'are',
                wrong: 'are',
                right: 'is',
                choices: ['is', 'are', 'am'],
                why: `Use “is” with singular “${words[i]}”!`,
                ja: `${words[i]} のあとは are ではなく is だよ！`,
              }
            : { text: w },
        ),
      };
    }
    if ((wLow === 'we' || wLow === 'they' || wLow === 'you') && nxt === 'are') {
      return {
        hasMistake: true,
        tokens: words.map((w, idx) =>
          idx === i + 1
            ? {
                text: 'is',
                wrong: 'is',
                right: 'are',
                choices: ['are', 'is', 'am'],
                why: `Use “are” with “${words[i]}”!`,
                ja: `${words[i]} のあとは is ではなく are だよ！`,
              }
            : { text: w },
        ),
      };
    }
  }

  // Fallback swap on last content word (plural/article/spelling slip)
  const lastIdx = words.length - 1;
  const rawLast = words[lastIdx] || fallbackWord;
  const bareLast = rawLast.replace(/[.,?!]/g, '');
  const punc = rawLast.slice(bareLast.length) || '.';
  const wrongWord = bareLast.length >= 4 ? bareLast + 'z' + punc : 'is' + punc;
  return {
    hasMistake: true,
    tokens: words.map((w, idx) =>
      idx === lastIdx
        ? {
            text: wrongWord,
            wrong: wrongWord,
            right: bareLast + punc,
            choices: [bareLast + punc, wrongWord, fallbackWord + punc],
            why: `Check the spelling of “${bareLast}”!`,
            ja: `「${bareLast}」のつづりを直そう！`,
          }
        : { text: w },
    ),
  };
}

function buildDiaryPageForUnit(G: Grade, u: Unit, uIdx: number): DiaryPageData {
  const unitKey = `${G.id}/${u.id}`;
  const content = unitContent(G.id, u);
  const allItems = content.sets.flatMap(s => s.items);
  const stickers = allItems.slice(0, 3).map(it => ({ p: it.p || u.emoji || '⭐', w: it.w }));
  if (!stickers.length) stickers.push({ p: u.emoji || '📔', w: u.title });

  const ks = KEY_SENTENCES[unitKey] || [];
  const rawSents = [...content.sents, ...ks]
    .map(s => s.replace(/___\([^)]*\)/g, '').replace(/___+/g, '').replace(/\s{2,}/g, ' ').trim())
    .filter(s => s.split(/\s+/).length >= 3 && /[A-Za-z]/.test(s) && !s.startsWith('('));
  const uniqSents = Array.from(new Set(rawSents));

  const w1 = allItems[0]?.w || 'English';
  const w2 = allItems[1]?.w || 'friends';
  const s1 = uniqSents[0] || `Today we practiced ${w1} in class.`;
  const s2 = uniqSents[1] || `I like ${w2} very much.`;

  // Check if UNIT_SLIPS has a curated grammar mistake for this exact unit!
  const unitSlip = UNIT_SLIPS.find(sl => sl.u === unitKey && sl.k === 'fix' && sl.e !== undefined && sl.a && sl.a !== '(remove)');

  const tokens: DiaryToken[] = [{ text: 'Dear' }, { text: 'Diary,' }];
  const mistakes: DiaryMistake[] = [];

  // Sentence 1 (with Mistake #0)
  const m1 = injectGrammarMistake(s1, w1);
  for (const tk of m1.tokens) {
    if (tk.wrong && tk.right && tk.choices && mistakes.length < 3) {
      const mi = mistakes.length;
      mistakes.push({
        index: mi,
        wrong: tk.wrong,
        right: tk.right,
        choices: tk.choices,
        why: tk.why || 'Fix Tsunagi’s grammar slip!',
        ja: tk.ja || 'ツナギのまちがいを直そう！',
      });
      tokens.push({ text: tk.wrong, mistakeIndex: mi });
    } else {
      tokens.push({ text: tk.text });
    }
  }

  // Sentence 2 (from UNIT_SLIPS if available, else Mistake #1)
  if (unitSlip && unitSlip.e !== undefined && unitSlip.a) {
    const eIdx = unitSlip.e;
    const mi = mistakes.length;
    const wrongTok = unitSlip.t[eIdx]!;
    const rightTok = unitSlip.a;
    const cList = unitSlip.c && unitSlip.c.length >= 3
      ? ([unitSlip.c[0]!, unitSlip.c[1]!, unitSlip.c[2]!] as [string, string, string])
      : ([rightTok, wrongTok, 'are'] as [string, string, string]);
    mistakes.push({
      index: mi,
      wrong: wrongTok,
      right: rightTok,
      choices: cList,
      why: (unitSlip.x && unitSlip.x[0]) || `Check ${unitSlip.tp}!`,
      ja: unitSlip.ja || 'ユニットの文法ポイントを確認しよう！',
    });
    unitSlip.t.forEach((t, idx) => {
      if (idx === eIdx) tokens.push({ text: wrongTok, mistakeIndex: mi });
      else tokens.push({ text: t });
    });
  } else {
    const m2 = injectGrammarMistake(s2, w2);
    for (const tk of m2.tokens) {
      if (tk.wrong && tk.right && tk.choices && mistakes.length < 3) {
        const mi = mistakes.length;
        mistakes.push({
          index: mi,
          wrong: tk.wrong,
          right: tk.right,
          choices: tk.choices,
          why: tk.why || 'Fix Tsunagi’s word!',
          ja: tk.ja || '正しい形を選ぼう！',
        });
        tokens.push({ text: tk.wrong, mistakeIndex: mi });
      } else {
        tokens.push({ text: tk.text });
      }
    }
  }

  // Closing diary reflection (with Mistake #2 so every page has 2–3 mistakes!)
  const closingIdx = mistakes.length;
  mistakes.push({
    index: closingIdx,
    wrong: 'was',
    right: 'am',
    choices: ['am', 'was', 'are'],
    why: 'With “right now”, say “I am so happy right now!”',
    ja: '「今（right now）」のことだから I am にしよう！',
  });
  tokens.push(
    { text: 'I' },
    { text: 'was', mistakeIndex: closingIdx },
    { text: 'so' },
    { text: 'happy' },
    { text: 'learning' },
    { text: `“${w1}”` },
    { text: 'right' },
    { text: 'now!' },
    { text: '—' },
    { text: 'Tsunagi' },
  );

  const cleanParagraph = tokens
    .map(tk => (tk.mistakeIndex !== undefined ? mistakes[tk.mistakeIndex]!.right : tk.text))
    .join(' ')
    .replace(/\s+([.,?!])/g, '$1');

  const month = MONTHS[uIdx % MONTHS.length]!;
  return {
    unitKey,
    gid: G.id,
    uid: u.id,
    gradeNum: G.grade,
    book: G.book,
    unitTitle: u.title,
    emoji: u.emoji || '📔',
    dateLabel: `${month} · ${G.book} ${typeof u.n === 'number' ? 'Unit ' + u.n : u.n}`,
    stickers,
    tokens,
    mistakes,
    cleanParagraph,
  };
}

let cachedPages: DiaryPageData[] | null = null;

/** All generated unit diary pages across Grades 3–9. */
export function allDiaryPages(): DiaryPageData[] {
  if (cachedPages) return cachedPages;
  const out: DiaryPageData[] = [];
  for (const G of DATA) {
    G.units.forEach((u, idx) => {
      if (u.review || u.id === 'mix') return;
      out.push(buildDiaryPageForUnit(G, u, idx));
    });
  }
  cachedPages = out;
  return out;
}

export function diaryPageFor(gid: string, uid: string): DiaryPageData {
  const all = allDiaryPages();
  return all.find(p => p.gid === gid && p.uid === uid) || all.find(p => p.gid === gid) || all[0]!;
}
