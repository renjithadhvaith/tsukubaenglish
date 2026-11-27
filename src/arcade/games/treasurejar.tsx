/* 💎 Item 10 — WRONG ANSWERS ARE TREASURE
   - Every wrong answer (from Supabase `answers` stats, plus local fallback) drops a gem into the Class Jar.
   - Zero student names or nicknames are ever fetched or shown.
   - Teacher "🎉 Friday Reveal" turns the class's #1 common mistake into a mini Hidden English mystery
     ("Why did 12 of us say 'a apple'?"), with a warm Smart-Mistake explanation and a 3-round Quick Retry Game. */

import React, { useEffect, useMemo, useState } from 'react';
import { requiredAt } from '../lib/arrays';
import { shuffle, store, type Item } from '../lib/core';
import { useLocks } from '../lib/locks';
import { getClient } from '../lib/tracking';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { AutoFitText } from '../lib/autofit';
import { Tsunagi } from '../components/tsunagi';
import { confetti } from '../components/ui';
import { esQuizFor } from '../data/esQuiz';
import { SMART_SLIPS, UNIT_SLIPS, type Slip } from '../data/slips';
import type { GameCtx } from './types';
import './partb.css';

export interface TreasureGem {
  key: string;
  count: number;
  headline: string;       // e.g. "Why did 12 of us say 'a apple'?"
  wrongExample: string;
  rightExample: string;
  smartWhy: string;
  jaWhy: string;
  retryQuestions: Array<{
    prompt: string;
    options: string[];
    answer: string;
  }>;
}

const GEM_COLORS = ['#38BDF8', '#F472B6', '#FACC15', '#34D399', '#A78BFA', '#FB923C'];

function buildMysteryFromWordOrSlip(
  word: string,
  count: number,
  grade: number,
  gid: string,
  uid: string,
  pool: Item[],
): TreasureGem {
  const wLower = word.trim().toLowerCase();
  const uKey = `${gid}/${uid}`;

  // Check if a curated Smart Slip or Unit Slip matches this word or unit
  const slipMatch: Slip | undefined =
    UNIT_SLIPS.find(s => s.u === uKey && s.k === 'fix' && s.e !== undefined && s.a) ||
    SMART_SLIPS.find(
      s =>
        s.k === 'fix' &&
        s.e !== undefined &&
        s.a &&
        (s.t.some(tok => tok.toLowerCase() === wLower) || s.a.toLowerCase() === wLower),
    );

  // Special vowel-sound article mystery ("a apple" / "a orange" / "a umbrella")
  if (/^[aeiou]/i.test(wLower) && !/^u(ni|se)/i.test(wLower) && !word.includes(' ')) {
    const wrongEx = `a ${wLower}`;
    const rightEx = `an ${wLower}`;
    const others = ['apple', 'orange', 'egg', 'umbrella', 'eraser'].filter(x => x !== wLower);
    return {
      key: word,
      count,
      headline: `Why did ${count} of us say “${wrongEx}”?`,
      wrongExample: `I have ${wrongEx}.`,
      rightExample: `I have ${rightEx}.`,
      smartWhy:
        `Your brain followed the basic rule “1 thing = a”! In fast speech, two vowel sounds bumping together (“a + ${wLower}”) is hard for the mouth, so English slides a soft “n” bridge in between: “${rightEx}”!`,
      jaWhy: `「1つ＝a」というルールをしっかり覚えている証拠！母音の音（a, i, u, e, o）の前では、言いやすくするために音の橋「n」が入って「an ${wLower}」になります。`,
      retryQuestions: [
        {
          prompt: `Choose the smooth English sound bridge for “${wLower}”:`,
          options: shuffle([`an ${wLower}`, `a ${wLower}`, `two ${wLower}`, `the a ${wLower}`]),
          answer: `an ${wLower}`,
        },
        {
          prompt: `Try another vowel word! Which one uses “an”?`,
          options: shuffle([`an ${others[0]}`, `a ${others[0]}`, `an dog`, `an book`]),
          answer: `an ${others[0]}`,
        },
        {
          prompt: `Careful! Which one stays “a” (consonant sound)?`,
          options: shuffle(['a banana', 'an banana', 'a apple', 'a orange']),
          answer: 'a banana',
        },
      ],
    };
  }

  if (slipMatch && slipMatch.e !== undefined && slipMatch.a) {
    const eIdx = slipMatch.e;
    const wrongSent = slipMatch.t.join(' ').replace(/\s+([.,?!])/g, '$1');
    const rightSent = slipMatch.t
      .flatMap((t, idx) => (idx === eIdx ? (slipMatch.a === '(remove)' ? [] : [slipMatch.a!]) : [t]))
      .join(' ')
      .replace(/\s+([.,?!])/g, '$1');
    const opts = slipMatch.c && slipMatch.c.length >= 3
      ? shuffle([...slipMatch.c])
      : shuffle([slipMatch.a, slipMatch.t[eIdx]!, 'is']);

    const sibQuiz = esQuizFor(gid, uid).slice(0, 2);
    const retryQuestions: TreasureGem['retryQuestions'] = [
      {
        prompt: slipMatch.t.map((t, i) => (i === eIdx ? '____' : t)).join(' '),
        options: opts,
        answer: slipMatch.a,
      },
      ...sibQuiz.map(sq => ({
        prompt: sq.q,
        options: shuffle([sq.a, ...sq.x.slice(0, 3)]),
        answer: sq.a,
      })),
    ];
    while (retryQuestions.length < 3) {
      retryQuestions.push({
        prompt: `Which sentence is natural English?`,
        options: shuffle([rightSent, wrongSent, 'I is happy today.']),
        answer: rightSent,
      });
    }

    return {
      key: word,
      count,
      headline: `Why did ${count} of us say “${wrongSent}”?`,
      wrongExample: wrongSent,
      rightExample: rightSent,
      smartWhy:
        slipMatch.sm ||
        (slipMatch.x && slipMatch.x[0]) ||
        `Many learners spot the pattern and apply it everywhere! Notice how “${slipMatch.a}” unlocks the natural rhythm here.`,
      jaWhy: slipMatch.ja || '英語のルールを一生けんめい使った「かしこいまちがい」だよ！ここだけ少し形が変わります。',
      retryQuestions: retryQuestions.slice(0, 3),
    };
  }

  // Vocabulary / meaning gem from unit pool
  const item = pool.find(p => p.w.toLowerCase() === wLower) || pool[0] || { w: word, p: '💎', j: '', group: '' };
  const distractors = shuffle(pool.filter(p => p.w.toLowerCase() !== item.w.toLowerCase()))
    .slice(0, 3)
    .map(p => p.w);
  while (distractors.length < 3) {
    distractors.push(['apple', 'station', 'soccer', 'library'][distractors.length]!);
  }
  const jaClue = grade >= 7 ? item.p || item.j : item.j || item.p;

  return {
    key: item.w,
    count,
    headline: `Why did ${count} of us miss “${item.w}”?`,
    wrongExample: `Tricky sound/spelling in “${item.w}”`,
    rightExample: item.w,
    smartWhy: `“${item.w}” has silent letters or unstressed vowels that sound different from katakana! Hearing it at natural speed makes it stick forever.`,
    jaWhy: `カタカナの音と英語のほんとうの音がちがうから、まちがえやすい宝ものワードだよ！`,
    retryQuestions: [
      {
        prompt: jaClue && jaClue !== item.w ? `Which English word matches “${jaClue}”?` : `Spot the treasure word: “${item.w}”`,
        options: shuffle([item.w, ...distractors.slice(0, 3)]),
        answer: item.w,
      },
      {
        prompt: `How many letters start “${item.w}”? Pick the exact spelling:`,
        options: shuffle([
          item.w,
          item.w.length > 3 ? item.w.slice(0, 2) + item.w.slice(3) : item.w + 'e',
          distractors[0]!,
        ]),
        answer: item.w,
      },
      {
        prompt: `Final check! Choose “${item.w}” cleanly:`,
        options: shuffle([item.w, distractors[1]!, distractors[2]!]),
        answer: item.w,
      },
    ],
  };
}

export function TreasureJar({ ctx }: { ctx: GameCtx }) {
  const L = useLocks();
  const uid = useMemo(() => {
    try { return window.location.hash.replace(/^#\/?/, '').split('/')[1] || 'u1'; } catch { return 'u1'; }
  }, []);

  const pool = useMemo(() => (ctx.pool.length ? ctx.pool : ctx.all), [ctx.pool, ctx.all]);
  const [classes, setClasses] = useState<string[]>([]);
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [gems, setGems] = useState<TreasureGem[]>([]);
  const [totalWrongCount, setTotalWrongCount] = useState<number>(12);
  const [fridayOpen, setFridayOpen] = useState(false);
  const [retryActive, setRetryActive] = useState(false);
  const [retryIdx, setRetryIdx] = useState(0);
  const [retryScore, setRetryScore] = useState(0);
  const [goldenClaimed, setGoldenClaimed] = useState(false);

  // Query Supabase wrong answers WITHOUT ever fetching student names/nicknames!
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const counts = new Map<string, number>();
      let foundClasses: string[] = [];

      try {
        const c = await getClient();
        if (c) {
          const [stuRes, ansRes] = await Promise.all([
            c.from('students').select('user_id,class_name').limit(1000), // NEVER select nickname!
            c
              .from('answers')
              .select('user_id,grade,unit,word,correct')
              .eq('correct', false)
              .neq('game', '__diary')
              .eq('grade', ctx.gid)
              .limit(4000),
          ]);

          const classByUser: Record<string, string> = {};
          if (Array.isArray(stuRes.data)) {
            for (const s of stuRes.data) {
              const row = s as { user_id: string; class_name?: string };
              if (row.class_name) classByUser[row.user_id] = row.class_name;
            }
            foundClasses = Array.from(new Set(Object.values(classByUser).filter(Boolean))).sort();
          }

          if (Array.isArray(ansRes.data)) {
            for (const a of ansRes.data) {
              const row = a as { user_id: string; unit: string; word: string };
              if (classFilter !== 'ALL' && classByUser[row.user_id] !== classFilter) continue;
              if (uid !== 'mix' && row.unit !== uid && ansRes.data.length > 15) continue;
              const w = String(row.word || '').trim();
              if (!w) continue;
              counts.set(w, (counts.get(w) || 0) + 1);
            }
          }
        }
      } catch {
        /* offline fallback below */
      }

      // Merge local SRS misses (device-only counts, no names)
      const srs = store.get<Record<string, { b?: number }>>('srs.' + ctx.gid, {});
      for (const [w, rec] of Object.entries(srs)) {
        if (rec && rec.b === 1) counts.set(w, (counts.get(w) || 0) + 2);
      }

      if (!alive) return;
      setClasses(foundClasses);

      if (counts.size > 0) {
        const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
        const tot = sorted.reduce((acc, [, n]) => acc + n, 0);
        setTotalWrongCount(Math.max(tot, 6));
        setGems(
          sorted
            .slice(0, 4)
            .map(([w, n]) => buildMysteryFromWordOrSlip(w, Math.max(2, n), ctx.grade, ctx.gid, uid, pool)),
        );
      } else {
        // Fresh class / offline curated treasure seeds from this unit!
        const vowelItem = pool.find(p => /^[aeiou]/i.test(p.w) && !p.w.includes(' '));
        const seedWord = vowelItem ? vowelItem.w : 'apple';
        const g1 = buildMysteryFromWordOrSlip(seedWord, 12, ctx.grade, ctx.gid, uid, pool);
        const secondWord = pool.find(p => p.w.toLowerCase() !== seedWord.toLowerCase())?.w || 'studies';
        const g2 = buildMysteryFromWordOrSlip(secondWord, 7, ctx.grade, ctx.gid, uid, pool);
        setTotalWrongCount(19);
        setGems([g1, g2]);
      }
    };
    void load();
    return () => { alive = false; };
  }, [ctx.gid, ctx.grade, uid, pool, classFilter]);

  const topGem: TreasureGem = gems[0] || buildMysteryFromWordOrSlip('apple', 12, ctx.grade, ctx.gid, uid, pool);
  const visibleGemDots = Math.min(28, Math.max(6, totalWrongCount));

  const answerRetry = (opt: string) => {
    const rq = requiredAt(topGem.retryQuestions, retryIdx);
    const ok = opt === rq.answer;
    ctx.record(topGem.key, ok);
    if (ok) {
      sfx.good();
      say(rq.answer);
      const nextScore = retryScore + 1;
      setRetryScore(nextScore);
      if (retryIdx + 1 >= topGem.retryQuestions.length) {
        setGoldenClaimed(true);
        setRetryActive(false);
        sfx.win();
        confetti(90);
      } else {
        setRetryIdx(i => i + 1);
      }
    } else {
      // Every wrong answer drops another gem into the jar!
      sfx.coin();
      setTotalWrongCount(n => n + 1);
    }
  };

  return (
    <div className="pb-wrap" data-testid="treasure-jar-game">
      <div className="pb-top">
        <span className="u-pill">💎 Class Treasure Gems: {totalWrongCount}</span>
        <div className="pb-pills">
          {classes.length > 0 && (
            <label className="u-sel">
              Class{' '}
              <select value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                <option value="ALL">All classes</option>
                {classes.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            className="u-btn u-main"
            data-testid="friday-reveal-btn"
            onClick={() => {
              setFridayOpen(true);
              sfx.coin();
            }}
          >
            🎉 {L?.teacher ? 'Teacher Friday Reveal' : 'Open Mystery Gem'}
          </button>
        </div>
      </div>

      <div className="pb-card">
        <div className="tj-layout">
          {/* Animated Glass Gem Jar SVG */}
          <svg viewBox="0 0 200 240" className="tj-jar-svg" role="img" aria-label={`Class jar with ${totalWrongCount} mistake gems`}>
            {/* Jar Lid */}
            <rect x="52" y="14" width="96" height="22" rx="8" fill="#D97706" stroke="#16203F" strokeWidth="4" />
            {/* Glass Body */}
            <path
              d="M46 36 L154 36 Q172 58 172 95 L172 198 Q172 224 144 224 L56 224 Q28 224 28 198 L28 95 Q28 58 46 36 Z"
              fill="rgba(186, 230, 253, 0.28)"
              stroke="#16203F"
              strokeWidth="4.5"
            />
            {/* Gems stacked inside jar */}
            {Array.from({ length: visibleGemDots }, (_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              const gx = 52 + col * 24 + (row % 2) * 5;
              const gy = 204 - row * 22;
              const fill = goldenClaimed ? '#FACC15' : GEM_COLORS[i % GEM_COLORS.length]!;
              return (
                <polygon
                  key={i}
                  points={`${gx},${gy - 9} ${gx + 9},${gy} ${gx},${gy + 9} ${gx - 9},${gy}`}
                  fill={fill}
                  stroke="#16203F"
                  strokeWidth="2"
                />
              );
            })}
            {/* Glass shine */}
            <path d="M44 68 L44 185" stroke="rgba(255,255,255,0.65)" strokeWidth="6" strokeLinecap="round" />
          </svg>

          <div>
            <h2 style={{ marginTop: 0 }}>💎 Wrong Answers Are Treasure!</h2>
            <p style={{ margin: '0.35rem 0' }}>
              Every mistake from class games drops a sparkling gem into our jar — <b>no student names are ever shown!</b>{' '}
              <span lang="ja">まちがえるたびにクラスの宝石がたまるよ（名前は出ません）。</span>
            </p>
            <div className="u-row left" style={{ marginTop: '0.65rem' }}>
              <button
                type="button"
                className="u-btn u-main"
                onClick={() => {
                  setFridayOpen(true);
                  sfx.coin();
                }}
              >
                🔬 Reveal #1 Class Mystery
              </button>
              <button
                type="button"
                className="u-btn"
                onClick={() => {
                  sfx.coin();
                  setTotalWrongCount(c => c + 1);
                }}
              >
                +💎 Drop Practice Gem
              </button>
            </div>
          </div>
        </div>

        {/* Teacher Friday Reveal Panel */}
        {fridayOpen && (
          <div className="tj-mystery-box" data-testid="friday-reveal-panel" style={{ marginTop: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="u-pill">🔬 FRIDAY REVEAL · HIDDEN ENGLISH MINI-MYSTERY</span>
              <span className="u-small">🔒 Anonymous class count only</span>
            </div>

            <h3 style={{ margin: '0.55rem 0 0.3rem', fontSize: 'clamp(1.2rem, 4vw, 1.6rem)' }}>
              {topGem.headline}
            </h3>

            <p style={{ margin: '0.35rem 0' }}>
              <b>🧠 Why our brains thought that:</b> {topGem.smartWhy}
            </p>
            <p lang="ja" className="u-small" style={{ margin: '0.25rem 0 0.6rem' }}>
              {topGem.jaWhy}
            </p>

            <div className="u-row left">
              <span className="u-pill" style={{ background: '#DCFCE7', color: '#14532D' }}>
                ✅ Natural English: “{topGem.rightExample}”
              </span>
              <button type="button" className="u-btn" onClick={() => say(topGem.rightExample)}>
                🔊 Hear It
              </button>
              {!retryActive && !goldenClaimed && (
                <button
                  type="button"
                  className="u-btn u-main"
                  data-testid="treasure-retry-start"
                  onClick={() => {
                    setRetryIdx(0);
                    setRetryScore(0);
                    setRetryActive(true);
                  }}
                >
                  ⚡ Play Quick Retry Game (3 Qs)
                </button>
              )}
            </div>

            {retryActive && (
              <div style={{ marginTop: '0.8rem', paddingTop: '0.75rem', borderTop: '2px dashed var(--u-line)' }}>
                {(() => {
                  const rq = requiredAt(topGem.retryQuestions, retryIdx);
                  return (
                    <>
                      <p style={{ fontWeight: 900, margin: '0 0 0.5rem' }}>
                        ⚡ Quick Retry ({retryIdx + 1} / {topGem.retryQuestions.length}): {rq.prompt}
                      </p>
                      <div className="mk-choices">
                        {rq.options.map((opt, i) => (
                          <button
                            key={`${opt}-${i}`}
                            type="button"
                            className="mk-choice"
                            onClick={() => answerRetry(opt)}
                          >
                            <AutoFitText as="span" text={opt} minPx={12} />
                          </button>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {goldenClaimed && (
              <div className="u-center" style={{ marginTop: '0.75rem' }}>
                <Tsunagi
                  pose="hero"
                  size={86}
                  mood="cheer"
                  bubble="You turned our mistake gem into Pure Gold! Mistakes make us smarter!"
                />
                <div className="u-row" style={{ marginTop: '0.45rem' }}>
                  <button
                    type="button"
                    className="u-btn u-main"
                    onClick={() => ctx.finish(retryScore, topGem.retryQuestions.length, { title: '💎 Treasure Unlocked!' })}
                  >
                    🌟 Claim Class Stars ✓
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
