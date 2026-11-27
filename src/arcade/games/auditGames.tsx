import React, { useEffect, useMemo, useRef, useState } from 'react';
import { requiredAt } from '../lib/arrays';
import type { Item } from '../lib/core';
import { shuffle } from '../lib/core';
import { go } from '../lib/router';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { sharedAudio } from '../lib/voicepack';
import { AutoFitText } from '../lib/autofit';
import { Pic, Progress, confetti } from '../components/ui';
import { Tsunagi } from '../components/tsunagi';
import { GM_CLIPS } from '../data/grammarMagic';
import { KEY_SENTENCES } from '../data/keySentences';
import { PHON } from '../data/phonics';
import type { GameCtx } from './types';
import './auditGames.css';

function unitUidFromHash(): string {
  try {
    return window.location.hash.replace(/^#\/?/, '').split('/')[1] || 'u1';
  } catch {
    return 'u1';
  }
}

function cleanSentences(ctx: GameCtx): string[] {
  const uid = unitUidFromHash();
  const ks = KEY_SENTENCES[`${ctx.gid}/${uid}`] || [];
  const merged = [...ctx.sents, ...ks]
    .map(s => s.replace(/___\([^)]*\)/g, '').replace(/___+/g, '').replace(/\s{2,}/g, ' ').trim())
    .filter(s => s.split(/\s+/).length >= 3 && /[A-Za-z]/.test(s) && !s.startsWith('('));
  const uniq = Array.from(new Set(merged));
  if (uniq.length >= 4) return uniq;
  return [
    ...uniq,
    'I like apples very much.',
    'Let’s go to the park together.',
    'Can you play soccer after school?',
    'We enjoyed our trip to Tokyo.',
  ];
}

/* =====================================================================
   1. 🌱 GRAMMAR ROOTS (Grades 3–9 Sentence Root → Trunk → Branch + Curriculum Tree)
   ===================================================================== */
interface RootRound {
  sentence: string;
  parts: [string, string, string]; // [Root (Who/Start), Trunk (Core Verb/Pattern), Branch (Rest)]
  labels: [string, string, string];
  note: string;
}

const AUX_RE = /^(do|does|did|can|will|is|am|are|was|were|have|has|let's|what|where|when|who|why|how)\b/i;
const VERB_SET = new Set([
  'am', 'is', 'are', 'was', 'were', 'like', 'likes', 'liked', 'want', 'wants', 'wanted',
  'play', 'plays', 'played', 'go', 'goes', 'went', 'eat', 'eats', 'ate', 'see', 'saw',
  'have', 'has', 'had', 'can', 'will', 'study', 'studies', 'studied', 'live', 'lives',
  'enjoy', 'enjoyed', 'visit', 'visited', 'watch', 'watched', 'make', 'made', 'know', 'think',
]);

function splitIntoGrammarRoots(sent: string): RootRound {
  const words = sent.trim().split(/\s+/);
  if (words.length === 3) {
    return {
      sentence: sent,
      parts: [words[0]!, words[1]!, words[2]!],
      labels: ['🌱 Root (Who)', '🪵 Trunk (Action)', '🍃 Branch (Detail)'],
      note: 'English sentences grow from Who → Action → Detail!',
    };
  }
  const isQ = sent.trim().endsWith('?') || AUX_RE.test(words[0] || '');
  if (isQ && words.length >= 4) {
    const p1 = words.slice(0, 2).join(' ');
    const midEnd = Math.min(words.length - 1, 3);
    const p2 = words.slice(2, midEnd).join(' ');
    const p3 = words.slice(midEnd).join(' ');
    return {
      sentence: sent,
      parts: [p1, p2, p3],
      labels: ['🌱 Question Root', '🪵 Core Verb', '🍃 Detail Branch'],
      note: 'In English questions, the helper jumps to the Root in front!',
    };
  }
  let vIdx = words.findIndex((w, idx) => idx > 0 && VERB_SET.has(w.toLowerCase().replace(/[^a-z']/g, '')));
  if (vIdx < 1 || vIdx >= words.length - 1) vIdx = 1;
  let trunkEnd = vIdx + 1;
  if (trunkEnd < words.length - 1 && /^(to|not|don't|doesn't|didn't|can't)$/i.test(words[trunkEnd] || '')) {
    trunkEnd++;
  }
  if (trunkEnd >= words.length) trunkEnd = words.length - 1;
  return {
    sentence: sent,
    parts: [
      words.slice(0, vIdx).join(' '),
      words.slice(vIdx, trunkEnd).join(' '),
      words.slice(trunkEnd).join(' '),
    ],
    labels: ['🌱 Root (Subject)', '🪵 Trunk (Verb)', '🍃 Branch (What / Where)'],
    note: 'Notice how English puts the Verb Trunk right after the Subject Root!',
  };
}

export function GrammarRoots({ ctx }: { ctx: GameCtx }) {
  const uid = unitUidFromHash();
  const [mode, setMode] = useState<'grow' | 'tree'>('grow');
  const rounds = useMemo(() => shuffle(cleanSentences(ctx)).slice(0, 6).map(splitIntoGrammarRoots), [ctx]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [doneRound, setDoneRound] = useState(false);

  const cur = requiredAt(rounds, idx);
  const bank = useMemo(() => shuffle([...cur.parts]), [cur]);

  const unitClips = useMemo(() => {
    const exact = GM_CLIPS.filter(c => c.unit === `${ctx.gid}/${uid}`);
    if (exact.length) return exact;
    const byGrade = GM_CLIPS.filter(c => c.unit.startsWith(`${ctx.gid}/`));
    return byGrade.length ? byGrade : GM_CLIPS.slice(0, 8);
  }, [ctx.gid, uid]);

  const chooseChunk = (chunk: string) => {
    if (doneRound) return;
    const want = cur.parts[picked.length];
    if (chunk === want) {
      const next = [...picked, chunk];
      setPicked(next);
      sfx.pop();
      if (next.length === 3) {
        setDoneRound(true);
        setScore(s => s + 1);
        setStreak(st => st + 1);
        sfx.good();
        confetti(40);
        ctx.record(cur.parts[1], true);
        say(cur.sentence);
      }
    } else {
      setStreak(0);
      sfx.bad();
      ctx.record(cur.parts[1], false);
    }
  };

  const nextRound = () => {
    if (idx + 1 >= rounds.length) {
      ctx.finish(score, rounds.length, { title: 'Grammar Roots Grown!' });
      return;
    }
    setIdx(i => i + 1);
    setPicked([]);
    setDoneRound(false);
  };

  return (
    <div className="ag-wrap" data-testid="grammar-roots-game">
      <div className="ag-top">
        <div className="ag-tabs" role="tablist" aria-label="Grammar Roots Mode">
          <button type="button" className={'ag-pill' + (mode === 'grow' ? ' is-on' : '')} onClick={() => setMode('grow')}>
            🌱 Grow Sentences ({idx + 1}/{rounds.length})
          </button>
          <button type="button" className={'ag-pill' + (mode === 'tree' ? ' is-on' : '')} onClick={() => setMode('tree')}>
            🌳 Curriculum Roots ({GM_CLIPS.length})
          </button>
        </div>
        <span className="u-pill">⭐ {score}</span>
      </div>

      {mode === 'grow' ? (
        <div className="ag-card">
          <Progress v={idx / rounds.length} />
          <p className="u-q u-center">
            Grow the sentence from <b>🌱 Root → 🪵 Trunk → 🍃 Branch</b>!{' '}
            <span lang="ja" className="u-small">主語（根っこ）→ 動詞（幹）→ くわしい言葉（枝）の順につなごう</span>
          </p>

          <div className="gr-slots" aria-live="polite">
            {[0, 1, 2].map(slotIdx => {
              const roleCls = slotIdx === 0 ? 'r-root' : slotIdx === 1 ? 'r-trunk' : 'r-branch';
              const val = picked[slotIdx];
              return (
                <div key={slotIdx} className={`gr-slot ${roleCls}`}>
                  <small>{cur.labels[slotIdx]}</small>
                  <b>{val || '…'}</b>
                </div>
              );
            })}
          </div>

          <div className="gr-bank" style={{ marginTop: '0.8rem' }}>
            {bank.map((chunk, i) => {
              const usedCount = picked.filter(p => p === chunk).length;
              const totalCount = bank.filter(b => b === chunk).length;
              const used = usedCount >= totalCount;
              return (
                <button
                  key={`${chunk}-${i}`}
                  type="button"
                  className="gr-chip"
                  disabled={used || doneRound}
                  onClick={() => chooseChunk(chunk)}
                >
                  {chunk}
                </button>
              );
            })}
          </div>

          <div className="u-row" style={{ marginTop: '0.85rem' }}>
            <button type="button" className="u-btn" onClick={() => say(cur.sentence)}>🔊 Hear sentence</button>
            {doneRound && (
              <button type="button" className="u-btn u-main" onClick={nextRound}>
                {idx + 1 >= rounds.length ? 'Finish ✓' : 'Next Root ➜'}
              </button>
            )}
          </div>

          {doneRound && (
            <div style={{ marginTop: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Tsunagi pose={streak >= 3 ? 'hero' : 'chalk'} size={84} mood="cheer" bubble={streak >= 3 ? `${streak} in a row! Amazing roots!` : cur.note} />
            </div>
          )}
        </div>
      ) : (
        <div className="ag-card">
          <h3 style={{ marginTop: 0 }}>🌳 Grammar Roots &amp; Magic Across Units</h3>
          <p className="u-small">
            Every complex pattern grows from simple roots. Tap any pattern to hear its example or jump into 🧮 Grammar Magic!
          </p>
          <div className="gr-map-grid">
            {(unitClips.length ? unitClips : GM_CLIPS).map(clip => (
              <div key={clip.id} className="gr-map-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', alignItems: 'baseline' }}>
                  <b>{clip.title}</b>
                  <span className="u-small">{clip.book}</span>
                </div>
                <div className="gr-rule">{clip.rule}</div>
                <small lang="ja" style={{ opacity: 0.85 }}>{clip.ja}</small>
                <div className="u-row left" style={{ marginTop: '0.25rem' }}>
                  {clip.cues[0] && (
                    <button type="button" className="u-btn" onClick={() => say(clip.cues[0]![1])}>
                      🔊 Example
                    </button>
                  )}
                  <button type="button" className="u-btn u-main" onClick={() => go(`${clip.unit}/grammarmagic`)}>
                    🧮 Open Magic
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   2. 🧻 TISSUE FLUTTER OLYMPICS (Aspirated /p, t, k/ vs Non-Puff Words)
   ===================================================================== */
const PUFF_FIRST = new Set(['p', 't', 'k']);
const FALLBACK_PUFF: Array<{ it: Item; puff: boolean }> = [
  { it: { w: 'pen', p: '🖊️', j: 'ペン', group: 'Puff' }, puff: true },
  { it: { w: 'ten', p: '🔟', j: '10', group: 'Puff' }, puff: true },
  { it: { w: 'cat', p: '🐱', j: 'ねこ', group: 'Puff' }, puff: true },
  { it: { w: 'bag', p: '👜', j: 'かばん', group: 'Calm' }, puff: false },
  { it: { w: 'dog', p: '🐶', j: 'いぬ', group: 'Calm' }, puff: false },
  { it: { w: 'milk', p: '🥛', j: '牛乳', group: 'Calm' }, puff: false },
];

function isPuffWord(word: string): boolean | null {
  const clean = word.trim().toLowerCase();
  if (!/^[a-z]{2,}$/.test(clean)) return null;
  const raw = PHON[clean];
  if (raw) {
    const firstPhone = (raw.split('|')[1]?.split(' ')[0] || '').replace(/[012]$/, '');
    return PUFF_FIRST.has(firstPhone);
  }
  if (/^(p(?!h)|t(?!h)|k|c(?=[aou]))/.test(clean)) return true;
  if (/^[bdgmnlrvz]/.test(clean)) return false;
  return null;
}

export function TissueFlutterOlympics({ ctx }: { ctx: GameCtx }) {
  const deck = useMemo(() => {
    const out: Array<{ it: Item; puff: boolean }> = [];
    const seen = new Set<string>();
    for (const it of [...ctx.pool, ...ctx.all]) {
      const k = it.w.trim().toLowerCase();
      if (seen.has(k)) continue;
      const pf = isPuffWord(it.w);
      if (pf === null) continue;
      seen.add(k);
      out.push({ it, puff: pf });
    }
    const puffs = out.filter(x => x.puff);
    const calms = out.filter(x => !x.puff);
    if (puffs.length >= 2 && calms.length >= 2) {
      return shuffle([...shuffle(puffs).slice(0, 3), ...shuffle(calms).slice(0, 3)]);
    }
    return shuffle([...out, ...FALLBACK_PUFF]).slice(0, 6);
  }, [ctx.pool, ctx.all]);

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [angle, setAngle] = useState(0);
  const [power, setPower] = useState(0);
  const [micState, setMicState] = useState<'idle' | 'listening' | 'denied'>('idle');
  const [verdict, setVerdict] = useState<'none' | 'gold'>('none');
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const cur = requiredAt(deck, idx);

  const stopMic = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  };

  useEffect(() => () => stopMic(), []);

  const judgeChoice = (saidPuff: boolean) => {
    stopMic();
    setMicState('idle');
    const ok = saidPuff === cur.puff;
    setAngle(saidPuff ? 58 : 6);
    setPower(saidPuff ? 92 : 14);
    ctx.record(cur.it.w, ok);
    if (ok) {
      setScore(s => s + 1);
      setVerdict('gold');
      sfx.good();
      say(cur.it.w);
    } else {
      sfx.bad();
      say(cur.it.w);
    }
  };

  const startMicTrial = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicState('denied');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ac = sharedAudio();
      if (!ac) {
        stopMic();
        setMicState('denied');
        return;
      }
      if (ac.state !== 'running') await ac.resume().catch(() => {});
      const srcNode = ac.createMediaStreamSource(stream);
      const analyser = ac.createAnalyser();
      analyser.fftSize = 1024;
      srcNode.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      setMicState('listening');
      let peak = 0;
      const t0 = performance.now();
      const loop = (now: number) => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += (buf[i] ?? 0) * (buf[i] ?? 0);
        const rms = Math.min(1, Math.sqrt(sum / buf.length) * 6.5);
        if (rms > peak) peak = rms;
        setPower(Math.round(rms * 100));
        setAngle(Math.round(rms * 68));
        if (now - t0 < 1700) {
          rafRef.current = requestAnimationFrame(loop);
        } else {
          srcNode.disconnect();
          judgeChoice(peak >= 0.36);
        }
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch {
      setMicState('denied');
    }
  };

  const next = () => {
    if (idx + 1 >= deck.length) {
      ctx.finish(score, deck.length, { title: 'Tissue Flutter Medalist!' });
      return;
    }
    setIdx(i => i + 1);
    setVerdict('none');
    setAngle(0);
    setPower(0);
  };

  return (
    <div className="ag-wrap" data-testid="tissue-flutter-game">
      <div className="ag-top">
        <span className="u-pill">🧻 Round {idx + 1} / {deck.length}</span>
        <span className="u-pill">🥇 {score}</span>
      </div>
      <div className="ag-card tf-stage">
        <p className="u-q u-center">
          Does <b>“{cur.it.w}”</b> make the tissue flutter with a <b>big puff (/p, t, k/)</b> or stay <b>calm</b>?{' '}
          <span lang="ja" className="u-small">ティッシュが大きくゆれる音（p, t, k）かな？</span>
        </p>

        <div style={{ fontSize: '3.8rem', lineHeight: 1 }}>
          <Pic p={cur.it.p} w={cur.it.w} />
        </div>
        <AutoFitText as="h2" text={cur.it.w} minPx={18} />

        <svg viewBox="0 0 260 150" className="tf-svg" role="img" aria-label="Olympic tissue flutter bar">
          <rect x="30" y="18" width="200" height="10" rx="5" fill="#F59E0B" stroke="#16203F" strokeWidth="3" />
          <g transform={`translate(130, 26) rotate(${-angle})`} style={{ transition: 'transform 160ms ease-out' }}>
            <path d="M-24 0 L24 0 L28 96 Q0 106 -28 96 Z" fill="#FFFFFF" stroke="#16203F" strokeWidth="3" />
            <line x1="-12" y1="22" x2="12" y2="22" stroke="#CBD5E1" strokeWidth="2" />
            <line x1="-14" y1="48" x2="14" y2="48" stroke="#CBD5E1" strokeWidth="2" />
          </g>
          <text x="210" y="52" fontSize="13" fontWeight="800" fill="currentColor">🥇 Flutter!</text>
          <text x="210" y="118" fontSize="13" fontWeight="800" fill="currentColor">🧘 Calm</text>
        </svg>

        <div className="tf-meter" aria-label="Air puff meter">
          <div className="tf-meter-fill" style={{ width: `${power}%` }} />
        </div>

        <div className="u-row">
          <button type="button" className="u-btn" onClick={() => say(cur.it.w)}>🔊 Listen</button>
          {micState !== 'denied' && verdict === 'none' && (
            <button type="button" className="u-btn u-main" disabled={micState === 'listening'} onClick={() => void startMicTrial()}>
              {micState === 'listening' ? '🎙️ Say it now! (1.7s)…' : '🎙️ Puff Test (Mic)'}
            </button>
          )}
        </div>

        {verdict === 'none' ? (
          <div className="sa-choices" style={{ width: '100%', maxWidth: '460px', marginTop: '0.35rem' }}>
            <button type="button" className="sa-btn" onClick={() => judgeChoice(true)}>
              <span>💨 Big Flutter!</span>
              <small>/p/, /t/, /k/ puff</small>
            </button>
            <button type="button" className="sa-btn" onClick={() => judgeChoice(false)}>
              <span>🧘 Steady Tissue</span>
              <small>Smooth / voiced start</small>
            </button>
          </div>
        ) : (
          <div className="u-center" style={{ marginTop: '0.5rem' }}>
            <Tsunagi pose="hero" size={82} mood="cheer" bubble={cur.puff ? `Yes! "${cur.it.w}" bursts with a puff of air!` : `Spot on! "${cur.it.w}" keeps the tissue calm!`} />
            <div className="u-row" style={{ marginTop: '0.5rem' }}>
              <button type="button" className="u-btn u-main" onClick={next}>
                {idx + 1 >= deck.length ? 'See Medal ➜' : 'Next Event ➜'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =====================================================================
   3. 🗿 STATUE VS ACTOR (Stative State Verbs vs Dynamic Action Verbs)
   ===================================================================== */
interface SaItem {
  verb: string;
  pic: string;
  kind: 'statue' | 'actor';
  goodSent: string;
  why: string;
}

const STATUE_BANK: SaItem[] = [
  { verb: 'like', pic: '❤️', kind: 'statue', goodSent: 'I like sushi.', why: 'Feelings and likes are steady states (Statues) — say "I like", not "I am liking"!' },
  { verb: 'know', pic: '💡', kind: 'statue', goodSent: 'I know the answer.', why: 'Knowing sits steady in your mind like a Statue — never "I am knowing"!' },
  { verb: 'want', pic: '🌟', kind: 'statue', goodSent: 'I want a new bag.', why: '"Want" is a heart state (Statue) — say "I want", not "I am wanting"!' },
  { verb: 'need', pic: '🎒', kind: 'statue', goodSent: 'We need three pens.', why: '"Need" describes a state, so it stays simple!' },
  { verb: 'run', pic: '🏃', kind: 'actor', goodSent: 'She is running fast!', why: 'You can act out "run" with your body — Actors love -ing!' },
  { verb: 'eat', pic: '🍎', kind: 'actor', goodSent: 'He is eating lunch.', why: 'Eating is an active movement — an Actor verb!' },
  { verb: 'play', pic: '⚽', kind: 'actor', goodSent: 'They are playing soccer.', why: 'Playing starts, moves, and stops — an Actor verb!' },
  { verb: 'swim', pic: '🏊', kind: 'actor', goodSent: 'Look! The frog is swimming.', why: 'Swimming is full of motion — an Actor verb!' },
  { verb: 'study', pic: '📖', kind: 'actor', goodSent: 'I am studying English now.', why: 'Studying is an active action you do right now!' },
];

const STATIVE_SET = new Set(['like', 'love', 'know', 'want', 'need', 'believe', 'understand', 'remember']);
const DYNAMIC_SET = new Set(['run', 'eat', 'play', 'swim', 'cook', 'study', 'jump', 'dance', 'walk', 'sing', 'write', 'read', 'ride', 'wash']);

export function StatueVsActor({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => {
    const unitHits: SaItem[] = [];
    for (const it of [...ctx.pool, ...ctx.all]) {
      const v = it.w.trim().toLowerCase();
      if (STATIVE_SET.has(v)) {
        unitHits.push({
          verb: it.w,
          pic: it.p || '🗿',
          kind: 'statue',
          goodSent: `I ${v} this very much.`,
          why: `"${it.w}" is a steady feeling/mind state (🗿 Statue) — keep it simple without -ing!`,
        });
      } else if (DYNAMIC_SET.has(v)) {
        const ing = /e$/.test(v) && v !== 'see' ? v.slice(0, -1) + 'ing' : /^(run|swim)$/.test(v) ? v + v.slice(-1) + 'ing' : v + 'ing';
        unitHits.push({
          verb: it.w,
          pic: it.p || '🎬',
          kind: 'actor',
          goodSent: `Look! Tsunagi is ${ing}!`,
          why: `"${it.w}" is a physical action (🎬 Actor) — you can act it out and use -ing!`,
        });
      }
    }
    const combined = [...unitHits, ...STATUE_BANK];
    const seen = new Set<string>();
    return shuffle(combined.filter(x => {
      const k = x.verb.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })).slice(0, 6);
  }, [ctx.pool, ctx.all]);

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<'statue' | 'actor' | null>(null);
  const cur = requiredAt(rounds, idx);

  const choose = (k: 'statue' | 'actor') => {
    if (picked) return;
    setPicked(k);
    const ok = k === cur.kind;
    ctx.record(cur.verb, ok);
    if (ok) {
      setScore(s => s + 1);
      sfx.good();
    } else {
      sfx.bad();
    }
    say(cur.goodSent);
  };

  const next = () => {
    if (idx + 1 >= rounds.length) {
      ctx.finish(score, rounds.length, { title: 'Statue vs Actor Master!' });
      return;
    }
    setIdx(i => i + 1);
    setPicked(null);
  };

  return (
    <div className="ag-wrap" data-testid="statue-vs-actor-game">
      <div className="ag-top">
        <span className="u-pill">🗿 Round {idx + 1} / {rounds.length}</span>
        <span className="u-pill">⭐ {score}</span>
      </div>
      <div className="ag-card u-center">
        <Progress v={idx / rounds.length} />
        <p className="u-q">
          Is <b>“{cur.verb}”</b> a <b>🗿 Statue</b> (steady state) or an <b>🎬 Actor</b> (moving action)?
          <br />
          <span lang="ja" className="u-small">テレビの前では「🗿ストップ」か「🎬ジェスチャー」で答えよう！</span>
        </p>

        <div style={{ fontSize: '4rem', margin: '0.4rem 0' }}>
          <Pic p={cur.pic} w={cur.verb} />
        </div>
        <AutoFitText as="h2" text={cur.verb} minPx={18} />

        <div className="sa-choices" style={{ marginTop: '0.8rem' }}>
          <button
            type="button"
            className={'sa-btn' + (picked ? (cur.kind === 'statue' ? ' is-good' : picked === 'statue' ? ' is-bad' : '') : '')}
            onClick={() => choose('statue')}
          >
            <span style={{ fontSize: '2rem' }}>🗿</span>
            <span>Statue (State)</span>
            <small>Mind / Heart · No -ing</small>
          </button>
          <button
            type="button"
            className={'sa-btn' + (picked ? (cur.kind === 'actor' ? ' is-good' : picked === 'actor' ? ' is-bad' : '') : '')}
            onClick={() => choose('actor')}
          >
            <span style={{ fontSize: '2rem' }}>🎬</span>
            <span>Actor (Action)</span>
            <small>Body moves · Can use -ing!</small>
          </button>
        </div>

        {picked && (
          <div style={{ marginTop: '0.85rem' }}>
            <p><b>✅ {cur.goodSent}</b> — {cur.why}</p>
            {picked === cur.kind && <Tsunagi pose="chalk" size={80} mood="cheer" bubble="Great grammar instinct!" />}
            <div className="u-row" style={{ marginTop: '0.5rem' }}>
              <button type="button" className="u-btn" onClick={() => say(cur.goodSent)}>🔊 Hear example</button>
              <button type="button" className="u-btn u-main" onClick={next}>
                {idx + 1 >= rounds.length ? 'Finish ✓' : 'Next Verb ➜'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =====================================================================
   4. 🁢 CHUNK DOMINOES (Snap Natural Phrase Chunks End-to-End)
   ===================================================================== */
function chunkifySentence(sent: string): string[] {
  const ws = sent.trim().split(/\s+/);
  if (ws.length <= 4) {
    const mid = Math.ceil(ws.length / 2);
    return [ws.slice(0, mid).join(' '), ws.slice(mid).join(' ')].filter(Boolean);
  }
  const c1 = Math.max(2, Math.floor(ws.length / 3));
  const c2 = Math.max(c1 + 1, Math.floor((ws.length * 2) / 3));
  return [
    ws.slice(0, c1).join(' '),
    ws.slice(c1, c2).join(' '),
    ws.slice(c2).join(' '),
  ].filter(Boolean);
}

export function ChunkDominoes({ ctx }: { ctx: GameCtx }) {
  const sents = useMemo(() => shuffle(cleanSentences(ctx)).slice(0, 6), [ctx]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chain, setChain] = useState<string[]>([]);

  const curSent = requiredAt(sents, idx);
  const targetChunks = useMemo(() => chunkifySentence(curSent), [curSent]);
  const poolTiles = useMemo(() => shuffle(targetChunks.map((t, i) => ({ id: i, text: t }))), [targetChunks]);

  useEffect(() => {
    setChain([targetChunks[0]!]);
  }, [targetChunks]);

  const done = chain.length === targetChunks.length;

  const snapTile = (text: string) => {
    if (done) return;
    const expected = targetChunks[chain.length];
    if (text === expected) {
      const next = [...chain, text];
      setChain(next);
      sfx.pop();
      if (next.length === targetChunks.length) {
        setScore(s => s + 1);
        sfx.good();
        confetti(35);
        ctx.record(expected, true);
        say(curSent);
      }
    } else {
      sfx.bad();
      ctx.record(expected || curSent, false);
    }
  };

  const next = () => {
    if (idx + 1 >= sents.length) {
      ctx.finish(score, sents.length, { title: 'Chunk Dominoes Champion!' });
      return;
    }
    setIdx(i => i + 1);
  };

  return (
    <div className="ag-wrap" data-testid="chunk-dominoes-game">
      <div className="ag-top">
        <span className="u-pill">🁢 Domino {idx + 1} / {sents.length}</span>
        <span className="u-pill">⭐ {score}</span>
      </div>
      <div className="ag-card">
        <Progress v={idx / sents.length} />
        <p className="u-q u-center">
          Snap the next <b>meaning chunk</b> onto the domino train!{' '}
          <span lang="ja" className="u-small">英語のかたまり（チャンク）をドミノのようにつなごう</span>
        </p>

        <div className="cd-chain" aria-live="polite">
          {chain.map((chunk, i) => (
            <div key={i} className="cd-tile">
              <span className="cd-dot">● {i + 1}</span>
              <span className="cd-txt">{chunk}</span>
            </div>
          ))}
          {!done && <span className="u-small" style={{ fontWeight: 800 }}> ➜ [ ? ]</span>}
        </div>

        {!done && (
          <div className="gr-bank" style={{ marginTop: '0.85rem' }}>
            {poolTiles.map(tile => {
              if (tile.id === 0) return null;
              const alreadyPlaced = tile.id < chain.length;
              return (
                <button
                  key={tile.id}
                  type="button"
                  className="cd-tile"
                  disabled={alreadyPlaced}
                  style={{ opacity: alreadyPlaced ? 0.35 : 1 }}
                  onClick={() => snapTile(tile.text)}
                >
                  <span className="cd-dot">🁢</span>
                  <span className="cd-txt">{tile.text}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="u-row" style={{ marginTop: '0.85rem' }}>
          <button type="button" className="u-btn" onClick={() => say(curSent)}>🔊 Hear full sentence</button>
          {done && (
            <button type="button" className="u-btn u-main" onClick={next}>
              {idx + 1 >= sents.length ? 'Finish ✓' : 'Next Domino ➜'}
            </button>
          )}
        </div>

        {done && (
          <div className="u-center" style={{ marginTop: '0.6rem' }}>
            <Tsunagi pose="hero" size={80} mood="cheer" bubble="Smooth English chunks!" />
          </div>
        )}
      </div>
    </div>
  );
}
