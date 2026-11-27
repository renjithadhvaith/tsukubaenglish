/* 🌟 Part B Classroom Activities — Items 9, 11, 12 & 13
   9.  🧑‍🏫 Students Teach Tsunagi (deliberate unit mistake -> class shouts fix -> Tsunagi learns & thanks them)
   11. 🤫 Silent English (zero audio & zero text prompt: pictures + gestures + Tsunagi pose -> teacher reveals card + voice)
   12. 🤥 Lie Detector (picture scene + 3 Tsunagi sentences, 1 lie -> say truth + Voice Mirror check + Level 2 Lie Writer)
   13. 👻 The Invisible Student: Tomo (TV empty desk -> room-calibrated chorus reading makes Tomo appear & reply + tap fallback) */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { requiredAt } from '../lib/arrays';
import { shuffle, type Item } from '../lib/core';
import { say, speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { sharedAudio } from '../lib/voicepack';
import { AutoFitText } from '../lib/autofit';
import { Pic, Progress, confetti } from '../components/ui';
import { Tsunagi, tintedSrc, useTsuColor } from '../components/tsunagi';
import { KEY_SENTENCES } from '../data/keySentences';
import { SMART_SLIPS, UNIT_SLIPS } from '../data/slips';
import { poseSrc } from '../data/tsunagiPoses';
import { VoiceMirrorMini } from './voicemirror';
import type { GameCtx } from './types';
import './partb.css';

function currentUid(): string {
  try {
    return window.location.hash.replace(/^#\/?/, '').split('/')[1] || 'u1';
  } catch {
    return 'u1';
  }
}

function unitSentencePool(ctx: GameCtx, uid: string): string[] {
  const ks = KEY_SENTENCES[`${ctx.gid}/${uid}`] || [];
  const list = [...ctx.sents, ...ks]
    .map(s => s.replace(/___\([^)]*\)/g, '').replace(/___+/g, '').replace(/\s{2,}/g, ' ').trim())
    .filter(s => s.split(/\s+/).length >= 3 && /[A-Za-z]/.test(s) && !s.startsWith('('));
  const uniq = Array.from(new Set(list));
  return uniq.length ? uniq : ['I like apples.', 'Let’s go to the park.', 'Can you play soccer?', 'This is my bag.'];
}

/* =====================================================================
   ITEM 9 — 🧑‍🏫 STUDENTS TEACH TSUNAGI
   ===================================================================== */
interface TsunagiMistakeRound {
  kind: 'grammar' | 'picture' | 'word';
  wrongSentence: string;
  rightSentence: string;
  pic?: { p: string; w: string };
  clue: string;
  ja: string;
}

function buildTeachTsunagiDeck(ctx: GameCtx, uid: string): TsunagiMistakeRound[] {
  const uKey = `${ctx.gid}/${uid}`;
  const out: TsunagiMistakeRound[] = [];
  const words = (ctx.pool.length >= 3 ? ctx.pool : ctx.all).filter(i => i.w.trim().length > 0);
  const sents = unitSentencePool(ctx, uid);

  // 1. Per-unit curated slips from UNIT_SLIPS & grade-matched SMART_SLIPS
  const curated = [
    ...UNIT_SLIPS.filter(s => s.u === uKey && s.k === 'fix' && s.e !== undefined && s.a),
    ...SMART_SLIPS.filter(s => s.g === ctx.grade && s.k === 'fix' && s.e !== undefined && s.a).slice(0, 4),
  ];
  for (const sl of curated) {
    const errIdx = sl.e!;
    const wrongSentence = sl.t.join(' ').replace(/\s+([.,?!])/g, '$1');
    const fixedToks = sl.t.flatMap((tok, idx) =>
      idx === errIdx ? (sl.a === '(remove)' ? [] : [sl.a!]) : [tok],
    );
    const rightSentence = fixedToks.join(' ').replace(/\s+([.,?!])/g, '$1');
    out.push({
      kind: 'grammar',
      wrongSentence,
      rightSentence,
      clue: `Check “${sl.t[errIdx]}” (${sl.tp})!`,
      ja: sl.ja || '文法のまちがいを直してツナギに教えよう！',
    });
  }

  // 2. Auto-generated picture swaps from unit words
  const picWords = words.filter(w => w.p && !/^[A-Za-z0-9#]/.test(w.p) && !w.w.includes(' '));
  if (picWords.length >= 2) {
    const shuffledPics = shuffle(picWords);
    for (let i = 0; i + 1 < Math.min(6, shuffledPics.length); i += 2) {
      const shown = shuffledPics[i]!;
      const saidWrong = shuffledPics[i + 1]!;
      const artRight = /^[aeiou]/i.test(shown.w) ? 'an' : 'a';
      const artWrong = /^[aeiou]/i.test(saidWrong.w) ? 'an' : 'a';
      out.push({
        kind: 'picture',
        wrongSentence: `Look! It is ${artWrong} ${saidWrong.w}!`,
        rightSentence: `Look! It is ${artRight} ${shown.w}!`,
        pic: { p: shown.p, w: shown.w },
        clue: `Look at the picture — is that really “${saidWrong.w}”?`,
        ja: '絵をよく見て！ツナギが言いまちがえているよ！',
      });
    }
  }

  // 3. Auto-generated grammar / word swaps on unit sentences
  for (const s of sents.slice(0, 5)) {
    if (/\bI (like|want|play|have|go)\b/.test(s)) {
      const wrong = s.replace(/\bI (like|want|play|have|go)\b/, (_m, v: string) => `I ${v === 'have' ? 'has' : v === 'go' ? 'goes' : v + 's'}`);
      out.push({
        kind: 'grammar',
        wrongSentence: wrong,
        rightSentence: s,
        clue: 'With “I”, does the verb need -s?',
        ja: '「I」のあとの動詞に気をつけて！',
      });
    } else if (/\bLet['’]s ([a-z]+)\b/i.test(s)) {
      const wrong = s.replace(/\bLet(['’])s ([a-z]+)\b/i, (_m, ap: string, v: string) => `Let${ap}s ${v}ing`);
      out.push({
        kind: 'grammar',
        wrongSentence: wrong,
        rightSentence: s,
        clue: 'After “Let’s”, use the simple base verb!',
        ja: 'Let’s のあとはそのままの形だよ！',
      });
    } else if (/\bCan you ([a-z]+)\b/i.test(s)) {
      const wrong = s.replace(/\bCan you ([a-z]+)\b/i, (_m, v: string) => `Can you ${v}s`);
      out.push({
        kind: 'grammar',
        wrongSentence: wrong,
        rightSentence: s,
        clue: 'After “Can you…”, drop the -s!',
        ja: 'Can you のあとの動詞を直そう！',
      });
    }
  }

  if (!out.length) {
    out.push({
      kind: 'grammar',
      wrongSentence: 'I likes English very much!',
      rightSentence: 'I like English very much!',
      clue: 'Check “likes” after “I”!',
      ja: 'I のあとの likes を直して教えよう！',
    });
  }
  return shuffle(out).slice(0, 6);
}

export function StudentsTeachTsunagi({ ctx }: { ctx: GameCtx }) {
  const uid = useMemo(currentUid, []);
  const deck = useMemo(() => buildTeachTsunagiDeck(ctx, uid), [ctx, uid]);
  const [idx, setIdx] = useState(0);
  const [taught, setTaught] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [taughtCount, setTaughtCount] = useState(0);

  const cur = requiredAt(deck, idx);

  useEffect(() => {
    setTaught(false);
    setShowClue(false);
    say(cur.wrongSentence);
  }, [idx, cur]);

  const teachHer = () => {
    if (taught) return;
    setTaught(true);
    setTaughtCount(c => c + 1);
    sfx.good();
    confetti(55);
    ctx.record(cur.rightSentence.slice(0, 50), true);
    // Speak corrected sentence at locked 1.0 rate, then thank the class cleanly after onEnd!
    speakLine(cur.rightSentence, 1.0, {
      onEnd: () => {
        say('Oh! Thank you, everyone!');
      },
    });
  };

  const next = () => {
    if (idx + 1 >= deck.length) {
      ctx.finish(taughtCount, deck.length, { title: '🧑‍🏫 Great Teachers! Tsunagi Learned Everything!' });
      return;
    }
    setIdx(i => i + 1);
  };

  return (
    <div className="pb-wrap" data-testid="teach-tsunagi-game">
      <div className="pb-top">
        <span className="u-pill">
          🧑‍🏫 Lesson {idx + 1} / {deck.length} ·{' '}
          {cur.kind === 'picture' ? '🖼️ Picture Slip' : cur.kind === 'word' ? '🔤 Word Slip' : '🧩 Grammar Slip'}
        </span>
        <span className="u-pill">🌟 Taught: {taughtCount}</span>
      </div>

      <div className="pb-card tt-stage">
        <Progress v={idx / deck.length} />
        <p className="u-q" style={{ margin: 0 }}>
          {taught
            ? '🎉 Tsunagi got it! Listen to her say it right!'
            : '👂 Listen to Tsunagi! Find her 1 mistake and shout the right English together!'}
          <br />
          <span lang="ja" className="u-small">{cur.ja}</span>
        </p>

        {cur.pic && (
          <div className="se-pic-card">
            <Pic p={cur.pic.p} w={cur.pic.w} />
          </div>
        )}

        <Tsunagi
          pose={taught ? 'hero' : 'chalk'}
          size={128}
          mood={taught ? 'cheer' : 'think'}
          bubble={taught ? 'Oh! Thank you, teachers! I learned it!' : 'Hmm… did I say this right?'}
        />

        <div className={'tt-bubble' + (taught ? ' is-fixed' : '')}>
          {taught ? `✅ “${cur.rightSentence}”` : `❓ “${cur.wrongSentence}”`}
        </div>

        {showClue && !taught && (
          <p className="u-small" style={{ margin: 0, fontWeight: 800 }}>💡 Hint: {cur.clue}</p>
        )}

        <div className="u-row">
          <button
            type="button"
            className="u-btn"
            onClick={() => say(taught ? cur.rightSentence : cur.wrongSentence)}
          >
            🔊 Hear Again
          </button>
          {!taught ? (
            <>
              <button type="button" className="u-btn" onClick={() => setShowClue(s => !s)}>
                💡 Hint
              </button>
              <button
                type="button"
                className="u-btn u-main tt-teach-btn"
                data-testid="teach-tsunagi-confirm"
                onClick={teachHer}
              >
                ✓ Teach Tsunagi!
              </button>
            </>
          ) : (
            <button type="button" className="u-btn u-main tt-teach-btn" onClick={next}>
              {idx + 1 >= deck.length ? 'Finish Lesson ✓' : 'Next Mistake ➜'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   ITEM 11 — 🤫 SILENT ENGLISH (Pictures + Gestures + Tsunagi Pose Only!)
   ===================================================================== */
interface SilentPrompt {
  answer: string;
  pics: Array<{ p: string; w: string }>;
  gesture: string;
  poseId: string;
}

function buildSilentDeck(ctx: GameCtx, uid: string): SilentPrompt[] {
  const words = (ctx.pool.length ? ctx.pool : ctx.all).filter(i => i.w.trim().length > 0);
  const sents = unitSentencePool(ctx, uid);
  const out: SilentPrompt[] = [];

  for (const s of sents) {
    const matchedPics = words.filter(w =>
      !w.w.includes(' ') && new RegExp(`\\b${w.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`, 'i').test(s),
    );
    const isNeg = /\b(don't|doesn't|can't|not|never)\b/i.test(s);
    const isQ = s.trim().endsWith('?');
    const isCan = /\bcan\b/i.test(s);
    const isLike = /\b(like|love|enjoy)\b/i.test(s);
    const isGo = /\b(go|went|let's)\b/i.test(s);

    const gesture = isQ
      ? '🤔 ❓'
      : isNeg
        ? '🙅 🚫'
        : isLike
          ? '😊 ❤️ 👍'
          : isCan
            ? '💪 ✨'
            : isGo
              ? '👟 ➡️'
              : '💬 👇';
    const poseId = isQ
      ? '012-magnifying-glass'
      : isLike
        ? '098-heart-hug'
        : isCan
          ? '017-thumbs-up'
          : '034-pom-poms';

    if (matchedPics.length > 0) {
      out.push({
        answer: s,
        pics: matchedPics.slice(0, 2).map(m => ({ p: m.p || '⭐', w: m.w })),
        gesture,
        poseId,
      });
    }
  }

  for (const w of shuffle(words).slice(0, 6)) {
    out.push({
      answer: w.w,
      pics: [{ p: w.p || '🌟', w: w.w }],
      gesture: '🤫 💬',
      poseId: '017-thumbs-up',
    });
  }

  return shuffle(out).slice(0, 7);
}

export function SilentEnglish({ ctx }: { ctx: GameCtx }) {
  const uid = useMemo(currentUid, []);
  const deck = useMemo(() => buildSilentDeck(ctx, uid), [ctx, uid]);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [poseUrl, setPoseUrl] = useState('');
  const tsuColor = useTsuColor();

  const cur = requiredAt(deck, idx);

  useEffect(() => {
    setRevealed(false);
    const raw = poseSrc(cur.poseId);
    void tintedSrc(raw, tsuColor).then(u => setPoseUrl(u || raw));
  }, [idx, cur.poseId, tsuColor]);

  const revealCard = () => {
    setRevealed(true);
    say(cur.answer); // Speaks at locked 1.0 rate ONLY when teacher reveals!
  };

  const markSpoken = (ok: boolean) => {
    ctx.record(cur.answer.slice(0, 50), ok);
    if (ok) {
      setScore(s => s + 1);
      sfx.good();
      confetti(35);
    }
    if (idx + 1 >= deck.length) {
      ctx.finish(score + (ok ? 1 : 0), deck.length, { title: '🤫 Silent English Complete!' });
      return;
    }
    setIdx(i => i + 1);
  };

  return (
    <div className="pb-wrap" data-testid="silent-english-game">
      <div className="pb-top">
        <span className="u-pill">🤫 {idx + 1} / {deck.length}</span>
        <span className="u-pill">⭐ {score}</span>
      </div>

      <div className="pb-card se-stage">
        <Progress v={idx / deck.length} />

        {/* Silent Stage: NO prompt text and NO audio until revealed! */}
        <div className="se-visual-row" data-testid="silent-visual-clues">
          <span className="se-gesture" aria-label="Gesture clue">{cur.gesture}</span>
          {cur.pics.map((item, i) => (
            <div key={i} className="se-pic-card">
              <Pic p={item.p} w={item.w} />
            </div>
          ))}
          {poseUrl && <img src={poseUrl} alt="" className="se-tsu-pose" />}
        </div>

        {!revealed ? (
          <div className="u-row" style={{ marginTop: '0.5rem' }}>
            <button
              type="button"
              className="u-btn u-main tt-teach-btn"
              data-testid="silent-reveal-btn"
              onClick={revealCard}
            >
              ✨ Reveal Answer &amp; Voice
            </button>
          </div>
        ) : (
          <>
            <div className="se-answer-card" data-testid="silent-answer-card">
              <AutoFitText as="h2" text={cur.answer} minPx={18} />
            </div>
            <div className="u-row">
              <button type="button" className="u-btn" onClick={() => say(cur.answer)}>🔊 Play Voice</button>
              <button type="button" className="u-btn u-main" onClick={() => markSpoken(true)}>✓ Class Said It!</button>
              <button type="button" className="u-btn" onClick={() => markSpoken(false)}>↻ Next Card</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* =====================================================================
   ITEM 12 — 🤥 LIE DETECTOR (Scene + 3 Tsunagi Sentences + Voice Mirror + Level 2 Lie Writer)
   ===================================================================== */
interface LieRound {
  scene: Item[];
  statements: Array<{ text: string; isLie: boolean; fixTruth?: string }>;
}

function makeLieRounds(ctx: GameCtx): LieRound[] {
  const pool = (ctx.pool.length >= 4 ? ctx.pool : ctx.all).filter(i => i.w.trim().length > 0 && !i.w.includes('('));
  if (pool.length < 4) {
    const fb: Item[] = [
      { w: 'apple', p: '🍎', j: 'りんご', group: 'Food' },
      { w: 'dog', p: '🐶', j: 'いぬ', group: 'Animals' },
      { w: 'park', p: '🌳', j: '公園', group: 'Places' },
      { w: 'soccer', p: '⚽', j: 'サッカー', group: 'Sports' },
    ];
    return [
      {
        scene: fb.slice(0, 3),
        statements: shuffle([
          { text: 'I can see an apple.', isLie: false },
          { text: 'There is a dog in the picture.', isLie: false },
          { text: 'There is a banana in the picture.', isLie: true, fixTruth: 'There is an apple in the picture.' },
        ]),
      },
    ];
  }

  const rounds: LieRound[] = [];
  for (let r = 0; r < 5; r++) {
    const picks = shuffle(pool);
    const scene = picks.slice(0, 3);
    const outsider = picks[3]!;
    const s0 = scene[0]!;
    const s1 = scene[1]!;
    const s2 = scene[2]!;
    const stmts = shuffle([
      { text: `We have “${s0.w}” in this scene.`, isLie: false },
      { text: `Look! “${s1.w}” is here too.`, isLie: false },
      {
        text: `Look! “${outsider.w}” is in this picture!`,
        isLie: true,
        fixTruth: `Look! “${s2.w}” is in this picture!`,
      },
    ]);
    rounds.push({ scene, statements: stmts });
  }
  return rounds;
}

export function LieDetector({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => makeLieRounds(ctx), [ctx]);
  const [level, setLevel] = useState<1 | 2>(1);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [foundLie, setFoundLie] = useState(false);
  const [nudge, setNudge] = useState('');
  const [showMirror, setShowMirror] = useState(false);

  // Level 2 — Student Lie Creator state
  const [customTruth1, setCustomTruth1] = useState('');
  const [customTruth2, setCustomTruth2] = useState('');
  const [customLie, setCustomLie] = useState('');
  const [customActive, setCustomActive] = useState<Array<{ text: string; isLie: boolean }> | null>(null);
  const [customSolved, setCustomSolved] = useState(false);

  const cur = requiredAt(rounds, idx);
  const lieStmt = cur.statements.find(s => s.isLie) || cur.statements[0]!;
  const truthToSay = lieStmt.fixTruth || cur.statements.find(s => !s.isLie)?.text || '';

  const pickStatement = (st: { text: string; isLie: boolean }) => {
    if (foundLie) return;
    if (st.isLie) {
      setFoundLie(true);
      setNudge('');
      setScore(s => s + 1);
      sfx.good();
      confetti(45);
      ctx.record(st.text.slice(0, 45), true);
      say(truthToSay);
    } else {
      // Neutral nudge — Tsunagi NEVER reacts to wrong answers!
      sfx.bad();
      setNudge('That one is TRUE! Look closely at the scene to catch the 1 LIE!');
      ctx.record(st.text.slice(0, 45), false);
    }
  };

  const next = () => {
    setFoundLie(false);
    setShowMirror(false);
    setNudge('');
    if (idx + 1 >= rounds.length) {
      ctx.finish(score, rounds.length, { title: '🤥 Lie Detector Ace!' });
      return;
    }
    setIdx(i => i + 1);
  };

  const launchCustomChallenge = () => {
    const t1 = customTruth1.trim();
    const t2 = customTruth2.trim();
    const l1 = customLie.trim();
    if (!t1 || !t2 || !l1) return;
    setCustomSolved(false);
    setCustomActive(
      shuffle([
        { text: t1, isLie: false },
        { text: t2, isLie: false },
        { text: l1, isLie: true },
      ]),
    );
  };

  const wordChips = useMemo(() => (ctx.pool.length ? ctx.pool : ctx.all).slice(0, 10), [ctx.pool, ctx.all]);

  return (
    <div className="pb-wrap" data-testid="lie-detector-game">
      <div className="pb-top">
        <div className="pb-pills" role="tablist">
          <button type="button" className={'pb-pill' + (level === 1 ? ' is-on' : '')} onClick={() => setLevel(1)}>
            🤥 Level 1: Catch Tsunagi’s Lie
          </button>
          <button
            type="button"
            className={'pb-pill' + (level === 2 ? ' is-on' : '')}
            data-testid="ld-level2-btn"
            onClick={() => setLevel(2)}
          >
            ✍️ Level 2: Write a Lie for Classmates
          </button>
        </div>
        <span className="u-pill">⭐ {score}</span>
      </div>

      {level === 1 ? (
        <div className="pb-card">
          <Progress v={idx / rounds.length} />
          <p className="u-q u-center">
            Look at the picture! Tsunagi says <b>3 sentences</b> — <b>1 is a LIE</b>. Tap the lie!{' '}
            <span lang="ja" className="u-small">絵とちがう「うその文」を1つ見つけよう！</span>
          </p>

          <div className="ld-scene">
            {cur.scene.map((it, i) => (
              <div key={i} className="ld-scene-item">
                <div style={{ fontSize: '2.8rem', lineHeight: 1 }}>
                  <Pic p={it.p} w={it.w} />
                </div>
                {foundLie && <small style={{ fontWeight: 800 }}>{it.w}</small>}
              </div>
            ))}
          </div>

          <div className="ld-list">
            {cur.statements.map((st, i) => (
              <div key={i} className={'ld-stmt' + (foundLie && st.isLie ? ' is-lie-found' : '')}>
                <span style={{ fontWeight: 800, fontSize: '1.08rem' }}>
                  {i + 1}. “{st.text}”
                </span>
                <div className="u-row" style={{ margin: 0 }}>
                  <button type="button" className="u-btn" onClick={() => say(st.text)}>🔊 Hear</button>
                  {!foundLie && (
                    <button
                      type="button"
                      className="u-btn u-main"
                      onClick={() => pickStatement(st)}
                    >
                      🤥 Pick Lie
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {nudge && <p className="u-center u-small" style={{ marginTop: '0.5rem', fontWeight: 800 }}>🔎 {nudge}</p>}

          {foundLie && (
            <div style={{ marginTop: '0.85rem' }}>
              <div className="u-center">
                <Tsunagi pose="hero" size={82} mood="cheer" bubble="Haha, you caught my lie! Now say the TRUE sentence!" />
                <p style={{ fontWeight: 900, fontSize: '1.2rem', margin: '0.35rem 0' }}>
                  ✅ True sentence: “{truthToSay}”
                </p>
              </div>
              <div className="u-row">
                <button type="button" className="u-btn" onClick={() => say(truthToSay)}>🔊 Hear Truth</button>
                <button type="button" className="u-btn" onClick={() => setShowMirror(m => !m)}>
                  🎙️ {showMirror ? 'Hide Voice Mirror' : 'Voice Mirror Check'}
                </button>
                <button type="button" className="u-btn u-main" onClick={next}>
                  {idx + 1 >= rounds.length ? 'Finish ✓' : 'Next Case ➜'}
                </button>
              </div>
              {showMirror && (
                <div style={{ marginTop: '0.65rem' }}>
                  <VoiceMirrorMini targetText={truthToSay} />
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="pb-card">
          <h3 style={{ marginTop: 0 }}>✍️ Write 2 Truths &amp; 1 Lie for Your Classmates!</h3>
          <p className="u-small">
            Tap unit words below for ideas, write 2 true sentences and 1 sneaky lie, then hand the screen to a classmate!{' '}
            <span lang="ja">ほんとの文2つと、うその文1つを作って友だちに出題しよう！</span>
          </p>

          <div className="pb-pills" style={{ marginBottom: '0.65rem' }}>
            {wordChips.map((w, i) => (
              <button
                key={i}
                type="button"
                className="pb-pill"
                onClick={() => setCustomLie(prev => (prev ? `${prev} ${w.w}` : `I like ${w.w}.`))}
              >
                + {w.w}
              </button>
            ))}
          </div>

          {!customActive ? (
            <div style={{ display: 'grid', gap: '0.55rem' }}>
              <label className="u-sel" style={{ width: '100%' }}>
                ✅ Truth 1:{' '}
                <input
                  style={{ width: '100%' }}
                  value={customTruth1}
                  onChange={e => setCustomTruth1(e.target.value)}
                  placeholder="e.g. I play soccer on Sunday."
                />
              </label>
              <label className="u-sel" style={{ width: '100%' }}>
                ✅ Truth 2:{' '}
                <input
                  style={{ width: '100%' }}
                  value={customTruth2}
                  onChange={e => setCustomTruth2(e.target.value)}
                  placeholder="e.g. I like curry and rice."
                />
              </label>
              <label className="u-sel" style={{ width: '100%' }}>
                🤥 Secret Lie:{' '}
                <input
                  style={{ width: '100%' }}
                  value={customLie}
                  onChange={e => setCustomLie(e.target.value)}
                  placeholder="e.g. I have ten elephants in my bag!"
                />
              </label>
              <div className="u-row">
                <button
                  type="button"
                  className="u-btn u-main"
                  disabled={!customTruth1.trim() || !customTruth2.trim() || !customLie.trim()}
                  onClick={launchCustomChallenge}
                >
                  🚀 Hide &amp; Challenge Classmates!
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="u-q u-center">🕵️ Classmates: Which sentence is the LIE?</p>
              <div className="ld-list">
                {customActive.map((st, i) => (
                  <div key={i} className={'ld-stmt' + (customSolved && st.isLie ? ' is-lie-found' : '')}>
                    <b>{i + 1}. “{st.text}”</b>
                    <div className="u-row" style={{ margin: 0 }}>
                      <button type="button" className="u-btn" onClick={() => say(st.text)}>🔊 Hear</button>
                      {!customSolved && (
                        <button
                          type="button"
                          className="u-btn u-main"
                          onClick={() => {
                            if (st.isLie) {
                              setCustomSolved(true);
                              setScore(s => s + 1);
                              sfx.good();
                              confetti(50);
                            } else {
                              sfx.bad();
                            }
                          }}
                        >
                          🤥 That’s the Lie!
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {customSolved && (
                <div className="u-center" style={{ marginTop: '0.65rem' }}>
                  <Tsunagi pose="hero" size={80} mood="cheer" bubble="Mystery solved! Awesome teamwork!" />
                </div>
              )}
              <div className="u-row" style={{ marginTop: '0.65rem' }}>
                <button type="button" className="u-btn" onClick={() => setCustomActive(null)}>
                  ✍️ Write Another Lie
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   ITEM 13 — 👻 THE INVISIBLE STUDENT (TOMO)
   ===================================================================== */
function tomoReplyFor(sentence: string): string {
  const s = sentence.toLowerCase();
  if (s.includes('?')) {
    if (/^do you\b/.test(s)) return 'Yes, I do! Thank you for calling me into class!';
    if (/^can you\b/.test(s)) return 'Yes, I can! Watch me do it from my desk!';
    if (/^where\b/.test(s)) return 'Look right here at my desk! You found me!';
    if (/^what\b/.test(s)) return 'English with this class is my favorite!';
    return 'Great question! Your voices brought me all the way here!';
  }
  if (/let's|let’s/.test(s)) return 'Sounds awesome! Count me in too!';
  if (/like|love/.test(s)) return 'Me too! Your chorus sounded super clear!';
  return 'Whoa, I am 100% visible now! Great reading, everyone!';
}

export function InvisibleStudentTomo({ ctx }: { ctx: GameCtx }) {
  const uid = useMemo(currentUid, []);
  const sents = useMemo(() => shuffle(unitSentencePool(ctx, uid)).slice(0, 6), [ctx, uid]);
  const [idx, setIdx] = useState(0);
  const [visibility, setVisibility] = useState(0); // 0..100
  const [noiseFloor, setNoiseFloor] = useState(0.025);
  const [calibrating, setCalibrating] = useState(false);
  const [listening, setListening] = useState(false);
  const [tapMode, setTapMode] = useState(false);
  const [score, setScore] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const curSent = requiredAt(sents, idx);
  const wordCount = Math.max(2, curSent.trim().split(/\s+/).length);
  const appeared = visibility >= 100;
  const reply = useMemo(() => tomoReplyFor(curSent), [curSent]);

  const stopMic = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setListening(false);
  };

  useEffect(() => () => stopMic(), []);

  const triggerFullAppear = () => {
    stopMic();
    setVisibility(100);
    setScore(s => s + 1);
    sfx.win();
    confetti(60);
    ctx.record(curSent.slice(0, 50), true);
    say(reply); // Tomo answers back at locked 1.0x rate!
  };

  const calibrateRoomNoise = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setTapMode(true);
      return;
    }
    try {
      setCalibrating(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ac = sharedAudio();
      if (!ac) {
        stopMic();
        setCalibrating(false);
        setTapMode(true);
        return;
      }
      if (ac.state !== 'running') await ac.resume().catch(() => {});
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const buf = new Float32Array(an.fftSize);
      let acc = 0;
      let samples = 0;
      const t0 = performance.now();
      const measure = (now: number) => {
        an.getFloatTimeDomainData(buf);
        let sq = 0;
        for (let i = 0; i < buf.length; i++) sq += (buf[i] ?? 0) * (buf[i] ?? 0);
        acc += Math.sqrt(sq / buf.length);
        samples++;
        if (now - t0 < 900) {
          rafRef.current = requestAnimationFrame(measure);
        } else {
          src.disconnect();
          stopMic();
          setCalibrating(false);
          const avg = samples ? acc / samples : 0.02;
          setNoiseFloor(Math.min(0.18, Math.max(0.01, avg * 1.35)));
          sfx.pop();
        }
      };
      rafRef.current = requestAnimationFrame(measure);
    } catch {
      setCalibrating(false);
      setTapMode(true); // Automatic fallback if mic denied!
    }
  };

  const startChorusListen = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setTapMode(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ac = sharedAudio();
      if (!ac) {
        stopMic();
        setTapMode(true);
        return;
      }
      if (ac.state !== 'running') await ac.resume().catch(() => {});
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const buf = new Float32Array(an.fftSize);
      setListening(true);

      const neededSeconds = Math.max(1.4, wordCount * 0.34);
      let curVis = visibility;
      let last = performance.now();

      const loop = (now: number) => {
        const dt = Math.min(0.06, (now - last) / 1000);
        last = now;
        an.getFloatTimeDomainData(buf);
        let sq = 0;
        for (let i = 0; i < buf.length; i++) sq += (buf[i] ?? 0) * (buf[i] ?? 0);
        const rms = Math.sqrt(sq / buf.length);
        const above = Math.max(0, rms - noiseFloor);
        if (above > 0.008) {
          const boost = Math.min(2.2, 0.75 + above * 14);
          curVis = Math.min(100, curVis + (100 / neededSeconds) * dt * boost);
          setVisibility(Math.round(curVis));
        }
        if (curVis >= 100) {
          src.disconnect();
          triggerFullAppear();
          return;
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch {
      stopMic();
      setTapMode(true); // Mic denied -> instant teacher-tap fallback!
    }
  };

  const teacherBeatTap = () => {
    if (appeared) return;
    sfx.pop();
    const step = Math.ceil(100 / Math.max(3, wordCount));
    const nextV = Math.min(100, visibility + step);
    setVisibility(nextV);
    if (nextV >= 100) triggerFullAppear();
  };

  const nextDesk = () => {
    stopMic();
    if (idx + 1 >= sents.length) {
      ctx.finish(score, sents.length, { title: '👻 Tomo Joined Every Lesson!' });
      return;
    }
    setIdx(i => i + 1);
    setVisibility(0);
  };

  const tomoOpacity = Math.max(0.08, visibility / 100);

  return (
    <div className="pb-wrap" data-testid="tomo-game">
      <div className="pb-top">
        <span className="u-pill">👻 Desk {idx + 1} / {sents.length}</span>
        <div className="pb-pills">
          <button
            type="button"
            className={'pb-pill' + (!tapMode ? ' is-on' : '')}
            onClick={() => setTapMode(false)}
          >
            🎙️ Class Mic Mode
          </button>
          <button
            type="button"
            className={'pb-pill' + (tapMode ? ' is-on' : '')}
            data-testid="tomo-tap-mode-btn"
            onClick={() => { stopMic(); setTapMode(true); }}
          >
            👆 Teacher Tap Mode
          </button>
        </div>
      </div>

      <div className="pb-card u-center">
        <Progress v={idx / sents.length} />
        <p className="u-q" style={{ marginBottom: '0.3rem' }}>
          Read this sentence together so <b>Tomo</b> appears at his desk!{' '}
          <span lang="ja" className="u-small">みんなで声に出して読むと、空席にトモが現れるよ！</span>
        </p>

        <div className="tt-bubble" style={{ margin: '0.4rem auto' }}>
          <AutoFitText as="span" text={curSent} minPx={16} />
        </div>

        {/* Classroom Desk + Invisible Student Tomo SVG */}
        <div className="tm-desk-stage">
          <svg viewBox="0 0 360 220" className="tm-svg" role="img" aria-label={`Tomo visibility ${visibility}%`}>
            {/* Chair back */}
            <rect x="128" y="88" width="104" height="58" rx="12" fill="#94A3B8" stroke="#16203F" strokeWidth="3.5" />
            {/* Tomo (fades & sparkles into view with opacity + gentle lift) */}
            <g
              style={{
                opacity: tomoOpacity,
                transform: `translate3d(0, ${(1 - visibility / 100) * 8}px, 0)`,
                transition: 'opacity 120ms linear, transform 160ms ease-out',
              }}
            >
              {/* Torso uniform */}
              <path d="M128 152 Q180 108 232 152 Z" fill="#3B82F6" stroke="#16203F" strokeWidth="3.5" />
              <polygon points="168,125 192,125 180,145" fill="#FACC15" />
              {/* Head */}
              <circle cx="180" cy="84" r="34" fill="#FDE68A" stroke="#16203F" strokeWidth="3.5" />
              {/* Friendly spiky hair */}
              <path d="M146 78 Q154 42 182 46 Q210 42 214 78 Q196 62 180 66 Q162 62 146 78 Z" fill="#1E293B" />
              {/* Eyes & big smile */}
              <circle cx="168" cy="84" r="4" fill="#16203F" />
              <circle cx="192" cy="84" r="4" fill="#16203F" />
              <path d="M169 96 Q180 106 191 96" fill="none" stroke="#16203F" strokeWidth="3" strokeLinecap="round" />
              {/* Waving hand when 100% visible */}
              {appeared && (
                <g transform="translate(232, 92)">
                  <circle cx="0" cy="0" r="11" fill="#FDE68A" stroke="#16203F" strokeWidth="3" />
                  <text x="16" y="-8" fontSize="18">✨</text>
                </g>
              )}
            </g>
            {/* Shimmering dotted outline when still invisible */}
            {!appeared && (
              <circle
                cx="180"
                cy="84"
                r="38"
                fill="none"
                stroke="#A78BFA"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />
            )}
            {/* Wooden Classroom Desk in front */}
            <rect x="64" y="146" width="232" height="20" rx="6" fill="#D97706" stroke="#16203F" strokeWidth="3.5" />
            <rect x="82" y="166" width="14" height="46" fill="#78350F" stroke="#16203F" strokeWidth="3" />
            <rect x="264" y="166" width="14" height="46" fill="#78350F" stroke="#16203F" strokeWidth="3" />
            {/* Notebook & pencil on desk */}
            <rect x="148" y="136" width="64" height="10" rx="3" fill="#FFFFFF" stroke="#16203F" strokeWidth="2.5" />
          </svg>

          <div className="tm-meter" aria-label="Tomo visibility meter">
            <div className="tm-meter-fill" style={{ width: `${visibility}%` }} />
          </div>
          <small style={{ marginTop: '0.25rem', fontWeight: 800 }}>
            👻 Visibility: {visibility}%
          </small>
        </div>

        {appeared ? (
          <div style={{ marginTop: '0.7rem' }}>
            <div className="tt-bubble is-fixed" data-testid="tomo-reply-bubble">
              👦 <b>Tomo:</b> “{reply}”
            </div>
            <Tsunagi pose="hero" size={78} mood="cheer" bubble="Welcome to class, Tomo!" />
            <div className="u-row" style={{ marginTop: '0.55rem' }}>
              <button type="button" className="u-btn" onClick={() => say(reply)}>🔊 Hear Tomo</button>
              <button type="button" className="u-btn u-main" onClick={nextDesk}>
                {idx + 1 >= sents.length ? 'Finish ✓' : 'Next Sentence ➜'}
              </button>
            </div>
          </div>
        ) : (
          <div className="u-row" style={{ marginTop: '0.75rem' }}>
            <button type="button" className="u-btn" onClick={() => say(curSent)}>🔊 Model Voice</button>
            {!tapMode ? (
              <>
                <button
                  type="button"
                  className="u-btn"
                  disabled={calibrating || listening}
                  onClick={() => void calibrateRoomNoise()}
                >
                  {calibrating ? '🤫 Measuring room…' : '🤫 Calibrate Room Noise'}
                </button>
                {!listening ? (
                  <button
                    type="button"
                    className="u-btn u-main tt-teach-btn"
                    onClick={() => void startChorusListen()}
                  >
                    🎙️ Read Together!
                  </button>
                ) : (
                  <button type="button" className="u-btn" onClick={stopMic}>
                    ⏸️ Pause Mic
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="u-btn u-main tt-teach-btn"
                data-testid="tomo-tap-beat-btn"
                onClick={teacherBeatTap}
              >
                👏 Tap on Each Word Beat! ({visibility}%)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
