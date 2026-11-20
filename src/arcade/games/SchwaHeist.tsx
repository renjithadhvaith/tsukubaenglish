/* 👻 THE SCHWA HEIST — Full-Curriculum Detective Pronunciation Adventure
   Upgrades the existing `ghost` game (preserving route ID, locks, stars & integrations).
   - Accesses ALL 7 grades (Grades 3–9) via buildSchwaCurriculumBank() respecting teacher edits & locks
   - Four integrated modes: Sound Crime Scene, Spelling Disguise, Catch the Impostor, Final Heist
     plus Full Searchable Curriculum Word Library (all 1,601 unique / 2,823 raw entries)
   - Accurate cross-grade analytics attribution (never misattributes another grade's word to ctx.gid)
   - Reuses existing say(), sfx, VocabularyEmoji, store, useLocks(), and Learning Hub visual language */

import React, { useEffect, useMemo, useState } from 'react';
import type { GameCtx } from './types';
import { DATA, type Grade } from '../data/units';
import { lockIdFor, store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { isDemo } from '../lib/demo';
import { srsRecord } from '../lib/rewards';
import { logAnswer } from '../lib/tracking';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { VocabularyEmoji } from '../components/vocabemoji';
import {
  buildFinalHeistCase,
  buildImpostorRound,
  buildSchwaCurriculumBank,
  buildSpellingDisguiseRound,
  filterSchwaBank,
  getDetectiveRank,
  pickCrimeSceneWords,
  type FinalHeistCase,
  type ImpostorRound,
  type SchwaScope,
  type SchwaStatus,
  type SchwaVowelLetter,
  type SchwaWordEntry,
  type SpellingDisguiseRound,
} from './schwaBank';
import './schwaHeist.css';

export type HeistMode = 'crime' | 'disguise' | 'impostor' | 'heist' | 'library';

interface HeistProfile {
  points: number;
  wordsSolved: number;
  impostorsCaught: number;
  lettersFound: SchwaVowelLetter[];
}

const DEFAULT_PROFILE: HeistProfile = {
  points: 0,
  wordsSolved: 0,
  impostorsCaught: 0,
  lettersFound: [],
};

const STATUS_META: Record<SchwaStatus, { label: string; cls: string }> = {
  CONFIRMED_SCHWA: { label: 'Confirmed Schwa /ə/', cls: 'is-schwa' },
  NO_SCHWA: { label: 'No Schwa', cls: 'is-noschwa' },
  NEEDS_REVIEW: { label: 'Needs Review', cls: 'is-review' },
  PHRASE: { label: 'Phrase', cls: 'is-phrase' },
};

/** Original small SVG Schwa Ghost character with /ə/ on its body */
function SchwaGhostArt({ size = 56, floating = true }: { size?: number; floating?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`sh-ghost-svg${floating ? ' is-float' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="shGhostGrad" cx="38%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#dbeafe" />
          <stop offset="100%" stopColor="#93c5fd" />
        </radialGradient>
      </defs>
      <path
        d="M16 42 C16 20 26 10 40 10 C54 10 64 20 64 42 L64 66 Q58 60 52 66 Q46 72 40 66 Q34 60 28 66 Q22 72 16 66 Z"
        fill="url(#shGhostGrad)"
        stroke="#60a5fa"
        strokeWidth="2.5"
      />
      <circle cx="31" cy="31" r="4" fill="#1e293b" />
      <circle cx="49" cy="31" r="4" fill="#1e293b" />
      <circle cx="32.5" cy="29.5" r="1.4" fill="#ffffff" />
      <circle cx="50.5" cy="29.5" r="1.4" fill="#ffffff" />
      <ellipse cx="40" cy="40" rx="4.5" ry="3" fill="#93c5fd" opacity="0.55" />
      <text x="40" y="57" textAnchor="middle" fontSize="18" fontWeight="900" fill="#4f46e5">
        ə
      </text>
    </svg>
  );
}

/** Detective Tsunagi guide badge reusing Learning Hub mascot identity */
function DetectiveTsunagi({ line, ja }: { line: string; ja?: string }) {
  return (
    <div className="sh-detective-bar">
      <div className="sh-tsunagi-badge" aria-hidden="true">
        <span className="sh-tsunagi-hat">🕵️</span>
        <span className="sh-tsunagi-face">🦊</span>
      </div>
      <div className="sh-detective-speech">
        <span className="sh-detective-name">Detective Tsunagi</span>
        <p>{line}</p>
        {ja && (
          <p className="sh-ja-hint" lang="ja">
            {ja}
          </p>
        )}
      </div>
    </div>
  );
}

/** Reusable source provenance badge showing Grade, Textbook, Unit & Category */
function SourceTag({ entry }: { entry: SchwaWordEntry }) {
  const loc = entry.locations[0];
  if (!loc) return null;
  return (
    <div className="sh-source-tag" data-testid="sh-source-tag">
      <span>
        Grade {loc.grade} · {loc.book}
      </span>
      <span>·</span>
      <span>
        {loc.unitTitle} ({loc.groupName})
      </span>
      {entry.locations.length > 1 && (
        <span className="sh-also-tag">+{entry.locations.length - 1} more unit(s)</span>
      )}
    </div>
  );
}

export function SchwaHeist({ ctx }: { ctx: GameCtx }) {
  const L = useLocks();

  // Opening scene (auto-skippable for quick classroom TV play)
  const [introDone, setIntroDone] = useState(false);

  // Core settings & curriculum controls
  const [scope, setScope] = useState<SchwaScope>('THIS_GRADE');
  const [levelMode, setLevelMode] = useState<'es' | 'jhs'>(ctx.grade >= 7 ? 'jhs' : 'es');
  const [mode, setMode] = useState<HeistMode>('crime');
  const [roundsTotal, setRoundsTotal] = useState<number>(6);
  const [showJaHints, setShowJaHints] = useState<boolean>(ctx.grade <= 6);
  const [showSecretChart, setShowSecretChart] = useState<boolean>(false);

  // Detective profile persisted locally (separate from grade-specific SRS)
  const [profile, setProfile] = useState<HeistProfile>(() =>
    store.get<HeistProfile>('schwa.heist.profile', DEFAULT_PROFILE),
  );

  // Build full curriculum bank respecting teacher edits & locks (keyed on stable signature)
  const lockSig = L.teacher ? 'T' : JSON.stringify(L.rows ?? []);
  const bank = useMemo(
    () =>
      buildSchwaCurriculumBank({
        useTeacherEdits: true,
        isUnitOpen: (gid, uid) => L.teacher || L.isOpen(lockIdFor(gid, uid)),
      }),
    [lockSig], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const scopedEntries = useMemo(
    () => filterSchwaBank(bank, { scope, currentGid: ctx.gid }),
    [bank, scope, ctx.gid],
  );

  // Session summary tracking
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionAttempts, setSessionAttempts] = useState(0);
  const [wordsInvestigated, setWordsInvestigated] = useState<string[]>([]);
  const [discoveredLetters, setDiscoveredLetters] = useState<SchwaVowelLetter[]>([]);
  const [exploredGrades, setExploredGrades] = useState<number[]>([]);
  const [strongCorrect, setStrongCorrect] = useState(0);
  const [strongTotal, setStrongTotal] = useState(0);
  const [caseComplete, setCaseComplete] = useState(false);

  // Mode 1: Sound Crime Scene state
  const crimeDeck = useMemo(
    () => pickCrimeSceneWords(scopedEntries, roundsTotal, levelMode),
    [scopedEntries, roundsTotal, levelMode],
  );
  const [crimeIdx, setCrimeIdx] = useState(0);
  const [spellingRevealed, setSpellingRevealed] = useState(false);
  const [pickedSylCount, setPickedSylCount] = useState<number | null>(null);
  const [pickedStrong, setPickedStrong] = useState<number | null>(null);
  const [selectedSchwas, setSelectedSchwas] = useState<number[]>([]);
  const [crimeAttempts, setCrimeAttempts] = useState(0);
  const [crimeResult, setCrimeResult] = useState<null | 'correct' | 'try_again' | 'revealed'>(null);

  // Mode 2: Spelling Disguise state
  const [disguiseRound, setDisguiseRound] = useState<SpellingDisguiseRound | null>(null);
  const [disguisePlaced, setDisguisePlaced] = useState<Record<string, SchwaVowelLetter>>({});
  const [activeDragKey, setActiveDragKey] = useState<string | null>(null);
  const [disguiseChecked, setDisguiseChecked] = useState(false);

  // Mode 3: Catch the Impostor state
  const [impostorRound, setImpostorRound] = useState<ImpostorRound | null>(null);
  const [impostorPick, setImpostorPick] = useState<string | null>(null);

  // Mode 4: Final Heist state
  const [heistIdx, setHeistIdx] = useState(0);
  const [heistCase, setHeistCase] = useState<FinalHeistCase | null>(null);
  const [cluesShown, setCluesShown] = useState(2);
  const [heistPick, setHeistPick] = useState<string | null>(null);

  // Mode 5: Word Library state
  const [libQuery, setLibQuery] = useState('');
  const [libStatus, setLibStatus] = useState<SchwaStatus | 'ALL'>('ALL');
  const [libUnit, setLibUnit] = useState<string>('ALL');
  const [libInspectKey, setLibInspectKey] = useState<string | null>(null);

  const curCrime = crimeDeck[crimeIdx];

  // Reset mode rounds cleanly when scope or mode changes
  useEffect(() => {
    setCrimeIdx(0);
    setSpellingRevealed(false);
    setPickedSylCount(null);
    setPickedStrong(null);
    setSelectedSchwas([]);
    setCrimeAttempts(0);
    setCrimeResult(null);
    setDisguiseRound(buildSpellingDisguiseRound(scopedEntries));
    setDisguisePlaced({});
    setActiveDragKey(null);
    setDisguiseChecked(false);
    setImpostorRound(buildImpostorRound(scopedEntries, bank));
    setImpostorPick(null);
    setHeistIdx(0);
    setHeistCase(buildFinalHeistCase(scopedEntries, 0));
    setCluesShown(2);
    setHeistPick(null);
    setCaseComplete(false);
  }, [scope, levelMode, roundsTotal, scopedEntries, bank]);

  // Auto-play audio in Sound Crime Scene when a new word appears (listen before you see!)
  useEffect(() => {
    if (!introDone || mode !== 'crime' || !curCrime || caseComplete) return undefined;
    const t = window.setTimeout(() => say(curCrime.word, 0.88), 260);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [introDone, mode, curCrime, caseComplete]);

  /** Grade-accurate analytics attribution (Part 8):
      Never attribute a word from another grade to ctx.gid! */
  const recordWordOutcome = (entry: SchwaWordEntry, ok: boolean, bonusPts = 0) => {
    setSessionAttempts((a) => a + 1);
    if (ok) setSessionScore((s) => s + 1);
    setWordsInvestigated((prev) => (prev.includes(entry.key) ? prev : [...prev, entry.key]));

    const loc = entry.locations.find((l) => l.gid === ctx.gid) ?? entry.locations[0];
    if (loc) {
      setExploredGrades((prev) => (prev.includes(loc.grade) ? prev : [...prev, loc.grade]));
    }
    if (entry.schwaLetters.length > 0) {
      const letters = entry.schwaLetters.map((x) => x.letter);
      setDiscoveredLetters((prev) => Array.from(new Set([...prev, ...letters])));
    }

    if (!isDemo()) {
      if (entry.gids.includes(ctx.gid as Grade['id'])) {
        ctx.record(entry.word, ok);
      } else if (loc) {
        // Record under the word's ACTUAL source grade & unit — never ctx.gid!
        srsRecord(loc.gid, entry.word, ok);
        logAnswer(entry.word, ok, { grade: loc.gid, unit: loc.uid, game: 'ghost' });
      }

      const gained = ok ? 15 + bonusPts : 3;
      setProfile((prev) => {
        const next: HeistProfile = {
          points: prev.points + gained,
          wordsSolved: prev.wordsSolved + (ok ? 1 : 0),
          impostorsCaught: prev.impostorsCaught + (ok && mode === 'impostor' ? 1 : 0),
          lettersFound: Array.from(
            new Set([...prev.lettersFound, ...entry.schwaLetters.map((x) => x.letter)]),
          ),
        };
        store.set('schwa.heist.profile', next);
        return next;
      });
    }
  };

  /* ---------- MODE 1 HANDLERS ---------- */
  const toggleSchwaBlock = (idx: number) => {
    if (crimeResult === 'correct' || crimeResult === 'revealed') return;
    setSelectedSchwas((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
    setCrimeResult(null);
  };

  const checkCrimeScene = () => {
    if (!curCrime) return;
    setCrimeAttempts((n) => n + 1);
    const target = curCrime.schwaIndices;
    // Strict multi-schwa check: must find ALL schwas, never accept 1 of 2!
    const ok =
      selectedSchwas.length === target.length && target.every((idx) => selectedSchwas.includes(idx));

    if (pickedStrong !== null && curCrime.strongIndex >= 0) {
      setStrongTotal((n) => n + 1);
      if (pickedStrong === curCrime.strongIndex) setStrongCorrect((n) => n + 1);
    }

    if (ok) {
      sfx.good();
      setCrimeResult('correct');
      setSpellingRevealed(true);
      recordWordOutcome(curCrime, crimeAttempts === 0, target.length > 1 ? 10 : 0);
    } else {
      sfx.bad();
      setCrimeResult('try_again');
      say(curCrime.word, 0.72);
    }
  };

  const revealCrimeAnswer = () => {
    if (!curCrime) return;
    setSpellingRevealed(true);
    setSelectedSchwas(curCrime.schwaIndices);
    setCrimeResult('revealed');
    recordWordOutcome(curCrime, false);
  };

  const nextCrimeWord = () => {
    if (crimeIdx + 1 >= crimeDeck.length) {
      setCaseComplete(true);
      return;
    }
    setCrimeIdx((i) => i + 1);
    setSpellingRevealed(false);
    setPickedSylCount(null);
    setPickedStrong(null);
    setSelectedSchwas([]);
    setCrimeAttempts(0);
    setCrimeResult(null);
  };

  /* ---------- MODE 2 HANDLERS ---------- */
  const assignDisguise = (wordKey: string, letter: SchwaVowelLetter) => {
    if (disguiseChecked) return;
    setDisguisePlaced((prev) => ({ ...prev, [wordKey]: letter }));
    setActiveDragKey(null);
  };

  const checkDisguiseRound = () => {
    if (!disguiseRound) return;
    setDisguiseChecked(true);
    let allOk = true;
    for (const item of disguiseRound.words) {
      const ok = disguisePlaced[item.entry.key] === item.targetLetter;
      if (!ok) allOk = false;
      recordWordOutcome(item.entry, ok, 5);
    }
    if (allOk) sfx.good();
    else sfx.bad();
  };

  const nextDisguiseRound = () => {
    setDisguiseRound(buildSpellingDisguiseRound(scopedEntries));
    setDisguisePlaced({});
    setActiveDragKey(null);
    setDisguiseChecked(false);
  };

  /* ---------- MODE 3 HANDLERS ---------- */
  const handleImpostorPick = (entry: SchwaWordEntry) => {
    if (!impostorRound || impostorPick) return;
    setImpostorPick(entry.key);
    const ok = entry.key === impostorRound.impostorKey;
    if (ok) sfx.good();
    else sfx.bad();
    recordWordOutcome(entry, ok, 10);
  };

  const nextImpostorRound = () => {
    setImpostorRound(buildImpostorRound(scopedEntries, bank));
    setImpostorPick(null);
  };

  /* ---------- MODE 4 HANDLERS ---------- */
  const handleHeistPick = (entry: SchwaWordEntry) => {
    if (!heistCase || heistPick) return;
    setHeistPick(entry.key);
    const ok = entry.key === heistCase.target.key;
    if (ok) sfx.good();
    else sfx.bad();
    recordWordOutcome(heistCase.target, ok, cluesShown <= 2 ? 15 : 5);
  };

  const nextHeistCase = () => {
    const nxt = heistIdx + 1;
    setHeistIdx(nxt);
    setHeistCase(buildFinalHeistCase(scopedEntries, nxt));
    setCluesShown(2);
    setHeistPick(null);
  };

  /* ---------- LIBRARY FILTERING ---------- */
  const libraryEntries = useMemo(
    () =>
      filterSchwaBank(bank, {
        scope,
        currentGid: ctx.gid,
        unitKey: libUnit,
        status: libStatus,
        query: libQuery,
      }),
    [bank, scope, ctx.gid, libUnit, libStatus, libQuery],
  );

  const unitOptionsForScope = useMemo(() => {
    const seen = new Map<string, string>();
    for (const e of scopedEntries) {
      for (const l of e.locations) {
        const k = `${l.gid}/${l.uid}`;
        if (!seen.has(k)) seen.set(k, `G${l.grade} · ${l.unitTitle}`);
      }
    }
    return Array.from(seen.entries());
  }, [scopedEntries]);

  const rank = getDetectiveRank(profile.points);

  /* =====================================================================
     OPENING SCENE — THE VOWEL LABORATORY
     ===================================================================== */
  if (!introDone) {
    return (
      <section className="sh-root sh-intro" data-testid="sh-intro">
        <div className="sh-lab-lights" aria-hidden="true" />
        <div className="sh-eyebrow">👻 THE SCHWA HEIST · SOUND DETECTIVE LAB</div>
        <h2 className="sh-hero-title">The vowels are hiding. Can you catch the sound?</h2>

        <div className="sh-vowel-lineup" aria-label="Five vowels A E I O U and the Schwa Ghost">
          {(['A', 'E', 'I', 'O', 'U'] as const).map((v) => (
            <div key={v} className="sh-vowel-tile">
              <span>{v}</span>
            </div>
          ))}
          <div className="sh-ghost-appear">
            <SchwaGhostArt size={74} />
            <span className="sh-ghost-tag">/ə/</span>
          </div>
        </div>

        <DetectiveTsunagi
          line="Something strange is happening in English! Vowels are disguising their sounds. Some have become very quiet and relaxed in unstressed syllables. Can you find them?"
          ja="英語の母音たちがこっそり変装しているよ！「シュワー /ə/」は、強く読まない音節に現れる、力を抜いた短い母音の音です。"
        />

        <div className="sh-secret-formula" data-testid="sh-secret-formula">
          <div className="sh-formula-row">
            <span className="sh-f-chip">A + E + I + O + U</span>
            <span aria-hidden="true">→</span>
            <span className="sh-f-chip">Different written letters</span>
            <span aria-hidden="true">→</span>
            <span className="sh-f-chip is-glow">One relaxed sound: /ə/</span>
          </div>
          <p className="sh-formula-note">
            The letters don’t vanish from spelling — their <b>sounds</b> relax when a syllable isn’t stressed!
          </p>
        </div>

        <div className="sh-intro-actions">
          <button
            type="button"
            className="sh-btn sh-btn-primary sh-btn-lg"
            data-testid="sh-start-mission"
            onClick={() => {
              sfx.coin();
              setIntroDone(true);
            }}
          >
            🪪 Claim Detective Badge &amp; Start Mission →
          </button>
          <span className="sh-rank-pill">
            {rank.emoji} {rank.title} · {bank.stats.confirmedSchwa} Confirmed Schwa Words Ready
          </span>
        </div>
      </section>
    );
  }

  /* =====================================================================
     END-OF-CASE DETECTIVE REPORT
     ===================================================================== */
  if (caseComplete) {
    const acc = sessionAttempts > 0 ? Math.round((sessionScore / sessionAttempts) * 100) : 0;
    return (
      <section className="sh-root sh-report" data-testid="sh-report">
        <div className="sh-report-head">
          <SchwaGhostArt size={68} />
          <div>
            <div className="sh-eyebrow">🏆 CASE FILE CLOSED</div>
            <h2>Great Detective Work, {rank.title}!</h2>
          </div>
        </div>

        <div className="sh-report-grid">
          <div className="sh-stat-box">
            <span>Score</span>
            <strong>
              {sessionScore} / {Math.max(1, sessionAttempts)}
            </strong>
          </div>
          <div className="sh-stat-box">
            <span>Accuracy</span>
            <strong>{acc}%</strong>
          </div>
          <div className="sh-stat-box">
            <span>Words Investigated</span>
            <strong>{wordsInvestigated.length}</strong>
          </div>
          <div className="sh-stat-box">
            <span>Detective Rank</span>
            <strong>
              {rank.emoji} {rank.title}
            </strong>
          </div>
        </div>

        <div className="sh-report-details">
          <p>
            <b>Schwa spelling disguises discovered:</b>{' '}
            {discoveredLetters.length > 0 ? discoveredLetters.sort().join(', ') : 'Keep hunting!'}
          </p>
          {strongTotal > 0 && (
            <p>
              <b>Strong-syllable accuracy:</b> {strongCorrect} / {strongTotal}
            </p>
          )}
          <p>
            <b>Grades explored:</b>{' '}
            {exploredGrades.length > 0
              ? exploredGrades
                  .sort((a, b) => a - b)
                  .map((g) => `Grade ${g}`)
                  .join(', ')
              : `Grade ${ctx.grade}`}
          </p>
        </div>

        <div className="sh-btn-row">
          <button
            type="button"
            className="sh-btn sh-btn-primary"
            onClick={() => ctx.finish(sessionScore, Math.max(1, sessionAttempts), { title: 'The Schwa Heist' })}
          >
            ⭐ Save Stars &amp; Finish
          </button>
          <button
            type="button"
            className="sh-btn"
            onClick={() => {
              setCaseComplete(false);
              setCrimeIdx(0);
              setSpellingRevealed(false);
              setSelectedSchwas([]);
              setCrimeResult(null);
            }}
          >
            🔁 Investigate Another Case
          </button>
        </div>
      </section>
    );
  }

  /* =====================================================================
     MAIN SCHWA HEIST DETECTIVE HUB
     ===================================================================== */
  return (
    <section className={`sh-root${ctx.tv ? ' is-tv' : ''}`} data-testid="sh-root" data-level={levelMode}>
      {/* Top Detective HUD & Curriculum Scope Selector */}
      <header className="sh-hud">
        <div className="sh-hud-top">
          <div className="sh-brand">
            <SchwaGhostArt size={42} floating={false} />
            <div>
              <h2 className="sh-title">THE SCHWA HEIST</h2>
              <span className="sh-sub">
                {rank.emoji} {rank.title} ({profile.points} pts) · {scopedEntries.length} curriculum entries in scope
              </span>
            </div>
          </div>

          <div className="sh-hud-toggles">
            <button
              type="button"
              className={`sh-chip${levelMode === 'es' ? ' is-on' : ''}`}
              data-testid="sh-level-es"
              onClick={() => setLevelMode('es')}
            >
              🌱 ES (G3–6)
            </button>
            <button
              type="button"
              className={`sh-chip${levelMode === 'jhs' ? ' is-on' : ''}`}
              data-testid="sh-level-jhs"
              onClick={() => setLevelMode('jhs')}
            >
              🎓 JHS (G7–9)
            </button>
            <button
              type="button"
              className={`sh-chip${showJaHints ? ' is-on' : ''}`}
              onClick={() => setShowJaHints((v) => !v)}
            >
              🇯🇵 JP Hints
            </button>
            <button
              type="button"
              className={`sh-chip${showSecretChart ? ' is-on' : ''}`}
              onClick={() => setShowSecretChart((v) => !v)}
            >
              💡 /ə/ Guide
            </button>
          </div>
        </div>

        {/* Curriculum Scope Selector */}
        <div className="sh-scope-bar" data-testid="sh-scope-bar">
          {(
            [
              ['THIS_GRADE', `This Grade (G${ctx.grade})`],
              ['ALL_ES', 'All ES (G3–6)'],
              ['ALL_JHS', 'All JHS (G7–9)'],
              ['ALL_GRADES', 'All Grades (G3–9)'],
            ] as Array<[SchwaScope, string]>
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              data-testid={`sh-scope-${val}`}
              className={`sh-scope-btn${scope === val ? ' is-active' : ''}`}
              onClick={() => {
                setScope(val);
                setLibUnit('ALL');
              }}
            >
              {label}
            </button>
          ))}
          <select
            aria-label="Select individual grade"
            data-testid="sh-grade-select"
            className="sh-select"
            value={/^g\d$/.test(scope) ? scope : ''}
            onChange={(e) => {
              if (e.target.value) {
                setScope(e.target.value as Grade['id']);
                setLibUnit('ALL');
              }
            }}
          >
            <option value="">Individual Grade…</option>
            {DATA.map((g) => (
              <option key={g.id} value={g.id}>
                Grade {g.grade} ({g.book})
              </option>
            ))}
          </select>
          <select
            aria-label="Number of rounds"
            className="sh-select"
            value={roundsTotal}
            onChange={(e) => setRoundsTotal(Number(e.target.value))}
          >
            <option value={5}>5 Cases</option>
            <option value={6}>6 Cases</option>
            <option value={8}>8 Cases</option>
            <option value={12}>12 Cases</option>
          </select>
        </div>

        {/* 4 Original Game Modes + Full Word Library */}
        <nav className="sh-mode-tabs" aria-label="Schwa Heist Modes">
          {(
            [
              ['crime', '🔍 1. Sound Crime Scene'],
              ['disguise', '🕵️ 2. Spelling Disguise'],
              ['impostor', '🎭 3. Catch the Impostor'],
              ['heist', '🏆 4. The Final Heist'],
              ['library', `📚 Word Library (${bank.stats.uniqueEntries})`],
            ] as Array<[HeistMode, string]>
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              data-testid={`sh-mode-${m}`}
              className={`sh-mode-tab${mode === m ? ' is-active' : ''}`}
              onClick={() => setMode(m)}
            >
              {label}
            </button>
          ))}
        </nav>

        {showSecretChart && (
          <div className="sh-secret-formula is-compact">
            <div className="sh-formula-row">
              <span className="sh-f-chip">A + E + I + O + U</span>
              <span>→</span>
              <span className="sh-f-chip is-glow">One relaxed unstressed sound: /ə/</span>
            </div>
            <p className="sh-ja-hint" lang="ja">
              シュワー /ə/ は、強く読まない音節に現れる、力を抜いた短い母音の音です。（弱い音節がすべてシュワーとは限りません！）
            </p>
          </div>
        )}
      </header>

      {/* =====================================================================
          MODE 1: THE SOUND CRIME SCENE (LISTEN BEFORE YOU SEE!)
         ===================================================================== */}
      {mode === 'crime' && (
        <div className="sh-stage" data-testid="sh-view-crime">
          {!curCrime ? (
            <p className="sh-empty">
              No confirmed schwa words available in this locked/filtered scope. Try selecting <b>All ES</b>, <b>All JHS</b>, or <b>All Grades</b> above!
            </p>
          ) : (
            <>
              <div className="sh-round-bar">
                <span>
                  Case <b>{crimeIdx + 1}</b> / {crimeDeck.length}
                </span>
                <SourceTag entry={curCrime} />
                <span>⭐ {sessionScore}</span>
              </div>

              <div className="sh-crime-card">
                {/* Picture first — spelling hidden until student listens/reveals! */}
                <div className="sh-crime-visual">
                  {curCrime.pic ? (
                    <VocabularyEmoji word={curCrime.word} p={curCrime.pic} className="sh-big-pic" />
                  ) : (
                    <span className="sh-big-icon" aria-hidden="true">
                      🎧
                    </span>
                  )}
                  <div className="sh-audio-controls">
                    <button
                      type="button"
                      className="sh-btn sh-btn-primary"
                      data-testid="sh-play-natural"
                      onClick={() => say(curCrime.word, 0.88)}
                    >
                      🔊 Listen (Natural)
                    </button>
                    <button
                      type="button"
                      className="sh-btn"
                      data-testid="sh-play-slow"
                      onClick={() => say(curCrime.word, 0.62)}
                    >
                      🐢 Slow
                    </button>
                    {!spellingRevealed && (
                      <button
                        type="button"
                        className="sh-btn"
                        data-testid="sh-reveal-spelling"
                        onClick={() => setSpellingRevealed(true)}
                      >
                        👁️ Show Spelling Blocks
                      </button>
                    )}
                  </div>
                  {showJaHints && curCrime.ja && (
                    <span className="sh-ja-pill" lang="ja">
                      {curCrime.ja}
                    </span>
                  )}
                </div>

                {/* Listen-first quick prediction before spelling is revealed */}
                {!spellingRevealed ? (
                  <div className="sh-predict-box" data-testid="sh-predict-box">
                    <p className="sh-prompt">
                      🎧 <b>Listen before you see!</b> How many syllables (beats) do you hear?
                    </p>
                    <div className="sh-predict-row">
                      {[2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={`sh-num-btn${pickedSylCount === n ? ' is-picked' : ''}`}
                          onClick={() => {
                            setPickedSylCount(n);
                            setSpellingRevealed(true);
                          }}
                        >
                          {n === 5 ? '5+' : n} beats
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="sh-blocks-area" data-testid="sh-blocks-area">
                    <p className="sh-prompt">
                      👻 Tap <b>ALL</b> syllable block{curCrime.schwaIndices.length > 1 ? 's' : ''} hiding the relaxed schwa <b>/ə/</b> sound!
                      {curCrime.schwaIndices.length > 1 && (
                        <span className="sh-multi-hint"> (Hint: more than one schwa is hiding!)</span>
                      )}
                    </p>
                    {levelMode === 'jhs' && curCrime.ipa && (
                      <div className="sh-ipa-pill">IPA: {curCrime.ipa}</div>
                    )}

                    <div className="sh-syl-row">
                      {(curCrime.chunks ?? []).map((chunk, idx) => {
                        const isSelected = selectedSchwas.includes(idx);
                        const isSchwa = curCrime.schwaIndices.includes(idx);
                        const isStrong = idx === curCrime.strongIndex;
                        const done = crimeResult === 'correct' || crimeResult === 'revealed';
                        let cls = 'sh-syl-block';
                        if (done) {
                          if (isSchwa) cls += ' is-schwa-hit';
                          else if (isStrong) cls += ' is-strong';
                        } else if (isSelected) {
                          cls += ' is-selected';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            className={cls}
                            data-testid={`sh-syl-${idx}`}
                            aria-pressed={isSelected}
                            onClick={() => toggleSchwaBlock(idx)}
                          >
                            <span className="sh-syl-num">{idx + 1}</span>
                            <span className="sh-syl-text">{chunk}</span>
                            {isStrong && (done || levelMode === 'es') && (
                              <span className="sh-strong-badge">⚡ STRONG</span>
                            )}
                            {(isSelected || (done && isSchwa)) && (
                              <span className="sh-ghost-mark" aria-hidden="true">
                                👻 /ə/
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Optional strong-syllable detector for JHS */}
                    {levelMode === 'jhs' && crimeResult !== 'correct' && crimeResult !== 'revealed' && (
                      <div className="sh-strong-pick">
                        <span>Optional: Which syllable is STRONGEST?</span>
                        {(curCrime.chunks ?? []).map((c, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`sh-chip${pickedStrong === idx ? ' is-on' : ''}`}
                            onClick={() => setPickedStrong(idx)}
                          >
                            #{idx + 1} ({c})
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="sh-btn-row">
                      {crimeResult !== 'correct' && crimeResult !== 'revealed' ? (
                        <>
                          <button
                            type="button"
                            className="sh-btn sh-btn-primary"
                            data-testid="sh-check-crime"
                            disabled={selectedSchwas.length === 0}
                            onClick={checkCrimeScene}
                          >
                            🔎 Check Suspects
                          </button>
                          {crimeAttempts >= 1 && (
                            <button
                              type="button"
                              className="sh-btn"
                              data-testid="sh-reveal-crime"
                              onClick={revealCrimeAnswer}
                            >
                              💡 Reveal Answer
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          className="sh-btn sh-btn-primary"
                          data-testid="sh-next-crime"
                          onClick={nextCrimeWord}
                        >
                          {crimeIdx + 1 >= crimeDeck.length ? '🏆 See Case Report →' : 'Next Case →'}
                        </button>
                      )}
                    </div>

                    {crimeResult === 'try_again' && (
                      <div className="sh-feedback is-warn" data-testid="sh-crime-feedback" role="status">
                        🔎 Not quite yet!{' '}
                        {selectedSchwas.length < curCrime.schwaIndices.length
                          ? `There ${curCrime.schwaIndices.length - selectedSchwas.length === 1 ? 'is another hidden schwa' : 'are more hidden schwas'} — listen closely!`
                          : 'One of your taps is not a schwa /ə/. Listen for the shortest, most relaxed syllable!'}
                      </div>
                    )}

                    {(crimeResult === 'correct' || crimeResult === 'revealed') && (
                      <div className="sh-feedback is-ok" data-testid="sh-crime-feedback" role="status">
                        <strong>
                          {crimeResult === 'correct' ? '✨ Case Solved! ' : '💡 Mystery Revealed: '}
                        </strong>
                        <b>{curCrime.word.toUpperCase()}</b> hides{' '}
                        <b>
                          {curCrime.schwaIndices.length} schwa /ə/ sound
                          {curCrime.schwaIndices.length > 1 ? 's' : ''}
                        </b>{' '}
                        ({curCrime.schwaLetters
                          .map((x) => `"${x.chunk}" → letter ${x.letter} (${x.isRhotic ? 'US r-colored /ɚ/' : 'plain /ə/'})`)
                          .join(', ')}).
                        {curCrime.accentNote && <div className="sh-accent-note">🌍 {curCrime.accentNote}</div>}
                        {showJaHints && (
                          <div className="sh-ja-hint" lang="ja">
                            強く読まない音節の母音がリラックスして /ə/ になっています！
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 2: THE SPELLING DISGUISE (ONE SOUND, DIFFERENT LETTERS!)
         ===================================================================== */}
      {mode === 'disguise' && (
        <div className="sh-stage" data-testid="sh-view-disguise">
          {!disguiseRound ? (
            <p className="sh-empty">
              Select a wider curriculum scope (such as <b>All ES</b> or <b>All Grades</b>) to unlock Spelling Disguise!
            </p>
          ) : (
            <>
              <DetectiveTsunagi
                line="One sound (/ə/), different letter disguises! Drag a word (or tap a word, then tap its vowel letter) into the letter wearing the schwa disguise."
                ja="同じ /ə/ の音なのに、つづりの母音（A, E, I, O, U）がちがうよ！どの文字に変装しているかな？"
              />

              <div className="sh-disguise-words">
                {disguiseRound.words.map((item) => {
                  const placed = disguisePlaced[item.entry.key];
                  const isCorrect = disguiseChecked && placed === item.targetLetter;
                  const isWrong = disguiseChecked && placed !== item.targetLetter;
                  return (
                    <div
                      key={item.entry.key}
                      draggable={!disguiseChecked}
                      onDragStart={() => setActiveDragKey(item.entry.key)}
                      className={`sh-disguise-card${activeDragKey === item.entry.key ? ' is-selected' : ''}${isCorrect ? ' is-ok' : ''}${isWrong ? ' is-bad' : ''}`}
                      onClick={() => !disguiseChecked && setActiveDragKey(item.entry.key)}
                    >
                      <div className="sh-disguise-top">
                        <strong>{item.entry.word}</strong>
                        <button
                          type="button"
                          className="sh-mini-say"
                          onClick={(e) => {
                            e.stopPropagation();
                            say(item.entry.word, 0.85);
                          }}
                          aria-label={`Listen to ${item.entry.word}`}
                        >
                          🔊
                        </button>
                      </div>
                      <span className="sh-disguise-chunk">
                        🔍 Target syllable: <b>{item.targetChunk}</b>
                      </span>
                      {placed && <span className="sh-placed-pill">Disguised as: {placed}</span>}
                      {disguiseChecked && (
                        <span className="sh-lens-reveal">
                          🔎 Answer: <b>{item.targetLetter}</b> in “{item.targetChunk}” → /ə/
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="sh-disguise-buckets">
                {disguiseRound.categories.map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    className="sh-bucket"
                    data-testid={`sh-bucket-${letter}`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => activeDragKey && assignDisguise(activeDragKey, letter)}
                    onClick={() => activeDragKey && assignDisguise(activeDragKey, letter)}
                  >
                    <span className="sh-bucket-letter">{letter}</span>
                    <span className="sh-bucket-label">Schwa disguised as {letter}</span>
                  </button>
                ))}
              </div>

              <div className="sh-btn-row">
                {!disguiseChecked ? (
                  <button
                    type="button"
                    className="sh-btn sh-btn-primary"
                    data-testid="sh-check-disguise"
                    disabled={Object.keys(disguisePlaced).length < disguiseRound.words.length}
                    onClick={checkDisguiseRound}
                  >
                    🔍 Inspect Disguises
                  </button>
                ) : (
                  <button
                    type="button"
                    className="sh-btn sh-btn-primary"
                    onClick={nextDisguiseRound}
                  >
                    Next Disguise Case →
                  </button>
                )}
              </div>

              {disguiseChecked && (
                <div className="sh-feedback is-ok" role="status">
                  ✨ <b>Aha! Different letters can wear the exact same /ə/ sound disguise!</b>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 3: CATCH THE IMPOSTOR (NOT EVERY WEAK VOWEL IS SCHWA!)
         ===================================================================== */}
      {mode === 'impostor' && (
        <div className="sh-stage" data-testid="sh-view-impostor">
          {!impostorRound ? (
            <p className="sh-empty">
              Select <b>All ES</b>, <b>All JHS</b>, or <b>All Grades</b> to play Catch the Impostor!
            </p>
          ) : (
            <>
              <DetectiveTsunagi
                line="Careful, Detective! Three of these words hide a real schwa /ə/. ONE word has a weak vowel that is NOT a schwa (an impostor!). Catch the impostor!"
                ja="気をつけて！4つのうち3つは本物のシュワー /ə/。1つだけ「弱いけれどシュワーではない母音（ニセモノ）」が混ざっているよ！"
              />

              <div className="sh-impostor-grid">
                {impostorRound.options.map((entry) => {
                  const isImp = entry.key === impostorRound.impostorKey;
                  const picked = impostorPick === entry.key;
                  let cls = 'sh-impostor-card';
                  if (impostorPick) {
                    if (isImp) cls += ' is-impostor-hit';
                    else if (picked) cls += ' is-bad';
                  }
                  return (
                    <div key={entry.key} className={cls}>
                      <div className="sh-imp-top">
                        {entry.pic && <VocabularyEmoji word={entry.word} p={entry.pic} className="sh-med-pic" />}
                        <strong>{entry.word}</strong>
                        <button
                          type="button"
                          className="sh-mini-say"
                          onClick={() => say(entry.word, 0.82)}
                          aria-label={`Listen to ${entry.word}`}
                        >
                          🔊
                        </button>
                      </div>
                      <div className="sh-imp-syls">
                        {(entry.chunks ?? [entry.word]).join(' · ')}
                      </div>
                      {levelMode === 'jhs' && entry.ipa && <div className="sh-ipa-mini">{entry.ipa}</div>}
                      <button
                        type="button"
                        className="sh-btn"
                        data-testid={`sh-imp-pick-${entry.key}`}
                        disabled={!!impostorPick}
                        onClick={() => handleImpostorPick(entry)}
                      >
                        🎭 Catch Impostor
                      </button>
                    </div>
                  );
                })}
              </div>

              {impostorPick && (
                <div
                  className={`sh-feedback ${impostorPick === impostorRound.impostorKey ? 'is-ok' : 'is-warn'}`}
                  data-testid="sh-impostor-feedback"
                  role="status"
                >
                  {impostorPick === impostorRound.impostorKey ? (
                    <>
                      <strong>✨ Good detective work!</strong> “<b>{impostorRound.impostorKey.toUpperCase()}</b>” is the impostor — its weak syllable “{impostorRound.impostorChunk}” uses <b>/{impostorRound.impostorWeakVowel}/</b>, NOT schwa /ə/!
                    </>
                  ) : (
                    <>
                      🔎 That word really DOES have a schwa /ə/! The impostor was <b>{impostorRound.impostorKey.toUpperCase()}</b> (“{impostorRound.impostorChunk}” is weak <b>/{impostorRound.impostorWeakVowel}/</b>, not /ə/).
                    </>
                  )}
                  <div style={{ marginTop: '0.6rem' }}>
                    <button type="button" className="sh-btn sh-btn-primary" onClick={nextImpostorRound}>
                      Next Impostor Lineup →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 4: THE FINAL HEIST (LATERAL-THINKING MYSTERY CASES)
         ===================================================================== */}
      {mode === 'heist' && (
        <div className="sh-stage" data-testid="sh-view-heist">
          {!heistCase ? (
            <p className="sh-empty">Select a broader grade scope to unlock Final Heist mystery cases!</p>
          ) : (
            <>
              <div className="sh-round-bar">
                <span>
                  Final Heist Case <b>#{heistIdx + 1}</b>
                </span>
                <button
                  type="button"
                  className="sh-btn sh-btn-primary"
                  onClick={() => say(heistCase.target.word, 0.85)}
                >
                  🔊 Play Secret Audio Clue
                </button>
              </div>

              <div className="sh-clue-board">
                <h3>🕵️ Detective Clues</h3>
                <ul>
                  {heistCase.clues.slice(0, cluesShown).map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
                {cluesShown < heistCase.clues.length && !heistPick && (
                  <button
                    type="button"
                    className="sh-btn"
                    onClick={() => setCluesShown((n) => n + 1)}
                  >
                    💡 Reveal Next Clue ({cluesShown}/{heistCase.clues.length})
                  </button>
                )}
              </div>

              <div className="sh-heist-options">
                {heistCase.candidates.map((cand) => {
                  const isTarget = cand.key === heistCase.target.key;
                  const picked = heistPick === cand.key;
                  let cls = 'sh-heist-opt';
                  if (heistPick) {
                    if (isTarget) cls += ' is-ok';
                    else if (picked) cls += ' is-bad';
                  }
                  return (
                    <button
                      key={cand.key}
                      type="button"
                      className={cls}
                      data-testid={`sh-heist-opt-${cand.key}`}
                      disabled={!!heistPick}
                      onClick={() => handleHeistPick(cand)}
                    >
                      {cand.pic && <VocabularyEmoji word={cand.word} p={cand.pic} className="sh-med-pic" />}
                      <span>{cand.word}</span>
                    </button>
                  );
                })}
              </div>

              {heistPick && (
                <div
                  className={`sh-feedback ${heistPick === heistCase.target.key ? 'is-ok' : 'is-warn'}`}
                  data-testid="sh-heist-feedback"
                  role="status"
                >
                  <strong>
                    {heistPick === heistCase.target.key ? '🏆 Mystery Cracked! ' : '🔎 Close! '}
                  </strong>
                  The answer is <b>{heistCase.target.word.toUpperCase()}</b> (
                  {(heistCase.target.chunks ?? []).join(' · ')}, {heistCase.target.ipa}) —{' '}
                  {heistCase.target.schwaIndices.length} schwa /ə/ sound
                  {heistCase.target.schwaIndices.length > 1 ? 's' : ''}!
                  <div style={{ marginTop: '0.6rem' }}>
                    <button type="button" className="sh-btn sh-btn-primary" onClick={nextHeistCase}>
                      Next Mystery Case →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 5: SEARCHABLE FULL-CURRICULUM WORD LIBRARY
         ===================================================================== */}
      {mode === 'library' && (
        <div className="sh-stage" data-testid="sh-view-library">
          <div className="sh-lib-stats">
            <span>
              <b>{bank.stats.totalRawEntries}</b> Total Entries
            </span>
            <span>
              <b>{bank.stats.uniqueEntries}</b> Unique
            </span>
            <span className="is-schwa">
              <b>{bank.stats.confirmedSchwa}</b> Confirmed Schwa
            </span>
            <span className="is-noschwa">
              <b>{bank.stats.noSchwa}</b> No Schwa
            </span>
            <span className="is-review">
              <b>{bank.stats.needsReview}</b> Needs Review
            </span>
            <span className="is-phrase">
              <b>{bank.stats.phrases}</b> Phrases
            </span>
          </div>

          <div className="sh-lib-filters">
            <input
              type="search"
              className="sh-input"
              data-testid="sh-lib-search"
              placeholder="Search any curriculum word (e.g. breakfast, banana, happy, calendar)…"
              value={libQuery}
              onChange={(e) => setLibQuery(e.target.value)}
            />
            <select
              aria-label="Filter by classification status"
              data-testid="sh-lib-status"
              className="sh-select"
              value={libStatus}
              onChange={(e) => setLibStatus(e.target.value as SchwaStatus | 'ALL')}
            >
              <option value="ALL">All Classifications</option>
              <option value="CONFIRMED_SCHWA">Confirmed Schwa /ə/</option>
              <option value="NO_SCHWA">No Schwa</option>
              <option value="NEEDS_REVIEW">Needs Review</option>
              <option value="PHRASE">Phrases</option>
            </select>
            <select
              aria-label="Filter by unit"
              className="sh-select"
              value={libUnit}
              onChange={(e) => setLibUnit(e.target.value)}
            >
              <option value="ALL">All Units in Scope</option>
              {unitOptionsForScope.map(([uk, label]) => (
                <option key={uk} value={uk}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <p className="sh-lib-count" data-testid="sh-lib-count">
            Showing <b>{Math.min(libraryEntries.length, 60)}</b> of <b>{libraryEntries.length}</b> matching entries
            {libraryEntries.length > 60 ? ' (type to narrow search)' : ''}
          </p>

          <div className="sh-lib-grid">
            {libraryEntries.slice(0, 60).map((e) => {
              const sm = STATUS_META[e.status];
              const open = libInspectKey === e.key;
              return (
                <div
                  key={e.key}
                  className={`sh-lib-card${open ? ' is-open' : ''}`}
                  data-testid={`sh-lib-item-${e.key}`}
                >
                  <div className="sh-lib-top">
                    <button
                      type="button"
                      className="sh-lib-title-btn"
                      onClick={() => {
                        setLibInspectKey(open ? null : e.key);
                        say(e.word, 0.86);
                      }}
                    >
                      {e.pic && <span aria-hidden="true">{e.pic} </span>}
                      <strong>{e.word}</strong>
                      {e.ja && (
                        <span className="sh-ja-inline" lang="ja">
                          {' '}
                          ({e.ja})
                        </span>
                      )}
                    </button>
                    <span className={`sh-status-pill ${sm.cls}`}>{sm.label}</span>
                  </div>
                  <div className="sh-lib-meta">
                    {e.chunks && <span>{(e.chunks ?? []).join(' · ')}</span>}
                    {e.ipa && <code>{e.ipa}</code>}
                    <span>{e.gids.map((g) => g.toUpperCase()).join(', ')}</span>
                  </div>
                  {open && (
                    <div className="sh-lib-detail">
                      <p>{e.statusNote}</p>
                      {e.accentNote && <p>🌍 {e.accentNote}</p>}
                      <p className="sh-lib-locs">
                        <b>Appears in:</b>{' '}
                        {e.locations.map((l) => `G${l.grade} ${l.unitTitle} (${l.groupName})`).join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export default SchwaHeist;
