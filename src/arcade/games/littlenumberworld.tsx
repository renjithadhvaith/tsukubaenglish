/* 🌱 Little Number World — 3D Counting Adventure
   Two learning experiences in one clay-style 3D world:
   A. Baby Explorer 🐰 (ages 2–3, 1–10, gentle adaptive progression, zero timers/failure)
   B. Grade 3 English Explorer 🎒 ("How many? Let's count and play.", 1–20, classroom TV & pair practice) */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { go } from '../lib/router';
import {
  BABY_ACTIVITIES,
  GRADE3_ACTIVITIES,
  NW_OBJECT_MAP,
  capitalize,
  checkBasketQuantity,
  coachColorFor,
  defaultCategoryForGrade3Unit,
  emptyGrade3Stats,
  formatQuantity,
  generateRound,
  generateFreshRound,
  loadBabyProgress,
  markItemCounted,
  numberToWord,
  pluralName,
  recordBabyOutcome,
  recordGrade3Outcome,
  resetBabyProgress,
  saveBabyProgress,
  toggleBasketItem,
  type BabyActivityId,
  type BabyProgress,
  type Grade3ActivityId,
  type Grade3SessionStats,
  type NwActivityId,
  type NwCategory,
  type NwDifficulty,
  type NwMode,
  type NwRound,
} from './numberWorldEngine';
import {
  nwSpeakFeedback,
  nwSpeakHowMany,
  nwSpeakNumber,
  nwSpeakQuantity,
  nwSpeakSequence,
  nwSpeakTrainComplete,
  nwSpeakTrainStart,
  nwStopAudio,
  nwWarmVoicePack,
  setNwAudioEnabled,
} from './numberWorldAudio';
import { getNwSfxVolume, nwSfx, setNwSfxEnabled, setNwSfxVolume, stopNwSfx } from './numberWorldSfx';
import { NumberWorldScene3D } from './NumberWorldScene3D';
import { NumberTrain3D } from './NumberTrain3D';
import { VehicleGarage } from './VehicleGarage';
import { VehicleGames } from './VehicleGames';
import { VehicleABC } from './VehicleABC';
import { EXPLORER_SPRITES, ExplorerArt } from './explorerSprites';
import { VEHICLE_THUMBS } from './vehicleSprites';
import './littlenumberworld.css';

export interface LittleNumberWorldProps {
  /** Force 2D clay fallback for low-end devices or tests */
  force2D?: boolean;
}

export interface Grade3CountingActivityProps {
  /** Unit arcade GameCtx from GamePage */
  ctx?: GameCtx;
  /** Which Grade 3 activity to launch inside the unit */
  activity: Grade3ActivityId;
  /** Optional unit category override; otherwise inferred from the current Grade 3 unit route */
  defaultCategory?: NwCategory;
  /** Force 2D clay fallback for low-end devices or tests */
  force2D?: boolean;
}

interface NumberWorldCoreProps {
  ctx?: GameCtx | undefined;
  mode: NwMode;
  fixedActivity?: Grade3ActivityId | undefined;
  defaultCategory?: NwCategory | undefined;
  force2D?: boolean | undefined;
}

function inferGrade3UnitId(): string {
  try {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/');
    return parts[0] === 'g3' && parts[1] ? parts[1] : 'u3';
  } catch {
    return 'u3';
  }
}

const FRUIT_DIALOGUE_STEPS = (fruitPlural: string, qtyWord: string) => [
  { speaker: 'A', role: 'Shopkeeper', en: 'Hello!', ja: 'こんにちは！', audio: ['Hello!'] },
  { speaker: 'B', role: 'Customer', en: 'Hello!', ja: 'こんにちは！', audio: ['Hello!'] },
  { speaker: 'A', role: 'Shopkeeper', en: `How many ${fruitPlural}?`, ja: 'いくつにしますか？', audio: ['How many?', fruitPlural] },
  { speaker: 'B', role: 'Customer', en: `${capitalize(qtyWord)} ${fruitPlural}, please!`, ja: `${qtyWord}こ ください！`, audio: [qtyWord, fruitPlural] },
  { speaker: 'A', role: 'Shopkeeper', en: 'Here you are!', ja: 'はい、どうぞ！', audio: ['Here you are!'] },
  { speaker: 'B', role: 'Customer', en: 'Thank you!', ja: 'ありがとう！', audio: ['Thank you!'] },
];

function NumberWorldCore({ ctx, mode, fixedActivity, defaultCategory, force2D = false }: NumberWorldCoreProps) {
  const isBaby = mode === 'baby';
  const resolvedCategory: NwCategory =
    defaultCategory ?? (isBaby ? 'all' : defaultCategoryForGrade3Unit(inferGrade3UnitId()));

  const [activity, setActivity] = useState<NwActivityId>(
    isBaby ? 'count_together' : (fixedActivity ?? 'how_many'),
  );
  // Real browser visits to Baby Explorer land on the visual Activity Hub (never auto-open Truck Garage)
  const [explorerMode, setExplorerMode] = useState<'hub' | 'vehicles' | 'games' | 'abc' | 'numbers'>(
    isBaby && !force2D ? 'hub' : 'numbers',
  );

  // Parent & Teacher Settings
  const [babyProgress, setBabyProgress] = useState<BabyProgress>(() => loadBabyProgress());
  const [babyMax, setBabyMax] = useState<3 | 5 | 10>(() => (isBaby ? loadBabyProgress().suggestedMax : 3));
  const [babyOptions, setBabyOptions] = useState<3 | 5 | 10>(5);
  const [g3Max, setG3Max] = useState<10 | 20>(20);
  const [g3Options, setG3Options] = useState<5 | 10 | 15 | 20>(
    fixedActivity === 'treasure_hunt' || fixedActivity === 'shape_counter' ? 15 : 10,
  );
  const [category, setCategory] = useState<NwCategory>(resolvedCategory);
  const [difficulty, setDifficulty] = useState<NwDifficulty>('gentle');
  const [audioOn, setAudioOn] = useState(true);
  const [sfxVol, setSfxVol] = useState<number>(() => getNwSfxVolume());
  // Baby Explorer defaults to Illustrated Clay (2D sprites + cute characters); Grade 3 uses Three.js 3D unless force2D
  const [use2D, setUse2D] = useState(force2D || isBaby);
  const [classroomDisplay, setClassroomDisplay] = useState(Boolean(ctx?.tv));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [trainVariant, setTrainVariant] = useState<'order' | 'missing' | 'mixed' | 'listen'>('order');

  // Session Stats (Grade 3)
  const [g3Stats, setG3Stats] = useState<Grade3SessionStats>(() => emptyGrade3Stats());

  // Round state
  const [round, setRound] = useState<NwRound | null>(null);
  const [countedNow, setCountedNow] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'gentle' | 'celebrate'; text: string; ja?: string }>({
    kind: 'idle',
    text: '',
  });
  const [revealed, setRevealed] = useState(false);
  const [rolesSwapped, setRolesSwapped] = useState(false);
  const [selectedTrainNum, setSelectedTrainNum] = useState<number | null>(null);
  /* 👆 21 Nov 2026: a child can tap the empty coach first, then its number */
  const [selectedTrainSlot, setSelectedTrainSlot] = useState<number | null>(null);

  /* Every delayed voice line or cheer of this screen goes through later(): all of them are cancelled when the screen
     closes, so none runs on a page that is gone (CI, PR #35: a 180 ms round prompt fired after the test page had been
     torn down and failed the run with "window is not defined"). */
  const timersRef = useRef<Set<number>>(new Set());
  const recentRef = useRef<{ act: string; nums: number[] }>({ act: '', nums: [] });
  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
  }, []);

  const cancelPendingTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    nwStopAudio();
    stopNwSfx();
  }, []);

  // Warm Kokoro voice pack on mount & clean up timers/audio/SFX on unmount
  useEffect(() => {
    nwWarmVoicePack();
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      nwStopAudio();
      stopNwSfx();
    };
  }, []);

  useEffect(() => {
    setNwAudioEnabled(audioOn);
    setNwSfxEnabled(audioOn);
  }, [audioOn]);

  useEffect(() => {
    setNwSfxVolume(sfxVol);
  }, [sfxVol]);

  const speakRoundPrompt = useCallback(
    (r: NwRound) => {
      if (!audioOn) return;
      const slow = r.mode === 'baby';
      if (r.activity === 'baby_train') {
        // Gentle train whistle first, then Kokoro train/coach prompt (NEVER speaks "stars"!)
        nwSfx.trainStart();
        later(() => nwSpeakTrainStart(r.train?.variant ?? 'order', true), 420);
      } else if (r.activity === 'g3_train') {
        nwSfx.trainStart();
        if (r.train?.variant === 'listen' && r.train.listenTarget) {
          later(() => nwSpeakNumber(r.train!.listenTarget!, false), 420);
        } else {
          later(() => nwSpeakTrainStart(r.train?.variant ?? 'order', false), 420);
        }
      } else if (r.activity === 'how_many' || r.activity === 'shape_counter' || r.activity === 'qa_challenge') {
        nwSpeakHowMany(r.activity === 'qa_challenge' && !r.qaWithNoun ? undefined : r.targetKind, slow);
      } else if (r.activity === 'listen_find' || r.activity === 'find_number' || r.activity === 'treasure_hunt') {
        nwSpeakQuantity(r.targetKind, r.targetCount, { slow });
      } else if (r.activity === 'feed_animal') {
        nwSpeakQuantity(r.targetKind, r.targetCount, { slow: true });
      } else if (r.activity === 'fruit_market') {
        nwSpeakFeedback('hello', false);
      } else if (r.activity === 'quantity_match' && r.matchDirection === 'num_to_stars') {
        nwSpeakNumber(r.targetCount, true);
      } else {
        nwSpeakHowMany(r.targetKind, slow);
      }
    },
    [audioOn, later],
  );

  const startNewRound = useCallback(
    (
      nextMode: NwMode,
      nextActivity: NwActivityId,
      overrides?: {
        maxNumber?: number;
        optionCount?: number;
        category?: NwCategory;
        difficulty?: NwDifficulty;
        trainVariant?: 'order' | 'missing' | 'mixed' | 'listen';
      },
    ) => {
      nwStopAudio();
      const maxNumber = overrides?.maxNumber ?? (nextMode === 'baby' ? babyMax : g3Max);
      const optionCount = overrides?.optionCount ?? (nextMode === 'baby' ? babyOptions : g3Options);
      const cat = overrides?.category ?? category;
      const diff = overrides?.difficulty ?? difficulty;
      const tv = overrides?.trainVariant ?? trainVariant;
      /* 🎲 never the same number twice in a row (nor the one before, when there are enough numbers) */
      if (recentRef.current.act !== nextActivity) recentRef.current = { act: nextActivity, nums: [] };
      const next = generateFreshRound({
        mode: nextMode,
        activity: nextActivity,
        maxNumber,
        optionCount,
        category: cat,
        difficulty: diff,
        trainVariant: tv,
      }, recentRef.current.nums);
      recentRef.current.nums = [...recentRef.current.nums, next.targetCount].slice(-3);
      setRound(next);
      setCountedNow(0);
      setFeedback({ kind: 'idle', text: '' });
      setRevealed(false);
      setSelectedTrainNum(null);
      setSelectedTrainSlot(null);
      later(() => speakRoundPrompt(next), 180);
    },
    [babyMax, babyOptions, g3Max, g3Options, category, difficulty, trainVariant, speakRoundPrompt, later],
  );

  // Only start an initial counting round automatically in Grade 3 or force2D mode (never speak over Baby Hub entry!)
  useEffect(() => {
    if (isBaby && !force2D) return;
    startNewRound(mode, activity, {
      maxNumber: isBaby ? babyMax : g3Max,
      optionCount: isBaby ? babyOptions : g3Options,
      category: resolvedCategory,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, fixedActivity, resolvedCategory]);

  const switchActivity = (act: NwActivityId) => {
    setActivity(act);
    startNewRound(mode, act);
  };

  const celebrateWin = (r: NwRound, customMsg?: string) => {
    setRevealed(true);
    setFeedback({
      kind: 'celebrate',
      text: customMsg ?? `${r.answerEn} Well done!`,
      ja: 'よくできました！すごいね！',
    });
    const isTrain = r.activity === 'baby_train' || r.activity === 'g3_train';
    if (isTrain) {
      nwSfx.trainFinish();
      if (audioOn) {
        // Space softly so the gentle bell finishes before Kokoro praise (NEVER speaks "stars"!)
        later(() => nwSpeakTrainComplete(r.train?.length ?? r.targetCount, r.mode === 'baby'), 380);
      }
    } else if (r.activity === 'feed_animal' && r.animal) {
      nwSfx.animalHappy(r.animal);
      if (audioOn) {
        later(() => nwSpeakQuantity(r.targetKind, r.targetCount, { slow: true, praise: true }), 420);
      }
    } else {
      nwSfx.success();
      if (audioOn) {
        later(() => nwSpeakQuantity(r.targetKind, r.targetCount, { slow: r.mode === 'baby', praise: true }), 260);
      }
    }
    if (r.mode === 'baby') {
      setBabyProgress((prev) => {
        const next = recordBabyOutcome(prev, r.activity as BabyActivityId, r.targetCount, true);
        saveBabyProgress(next);
        return next;
      });
    } else {
      setG3Stats((prev) => recordGrade3Outcome(prev, r.activity as Grade3ActivityId, r.targetCount, true));
    }
  };

  const gentleTryAgain = (r: NwRound, customEn?: string, customJa?: string) => {
    setFeedback({
      kind: 'gentle',
      text: customEn ?? "Let's count together!",
      ja: customJa ?? 'いっしょにかぞえてみよう！',
    });
    if (audioOn) {
      nwSpeakFeedback('gentle_try', r.mode === 'baby');
    } else {
      nwSfx.softTap();
    }
    if (r.mode === 'baby') {
      setBabyProgress((prev) => {
        const next = recordBabyOutcome(prev, r.activity as BabyActivityId, r.targetCount, false);
        saveBabyProgress(next);
        return next;
      });
    } else {
      setG3Stats((prev) => recordGrade3Outcome(prev, r.activity as Grade3ActivityId, r.targetCount, false));
    }
  };

  /* ================= Interactive Handlers ================= */

  // Tap object in 3D/2D garden (Count Together, Pop & Count, Treasure Hunt, How Many, Shape Counter)
  const handleSceneItemTap = (itemId: string) => {
    if (!round) return;
    const isPop = round.activity === 'pop_count';

    // In Treasure Hunt or Shape Counter, only count matching target items
    const tapped = round.items.find((i) => i.id === itemId);
    if (!tapped) return;
    if ((round.activity === 'treasure_hunt' || round.activity === 'shape_counter') && !tapped.isTarget) {
      nwSfx.softTap();
      setFeedback({
        kind: 'gentle',
        text: `Look for ${NW_OBJECT_MAP[round.targetKind].plural}!`,
        ja: `${NW_OBJECT_MAP[round.targetKind].ja}をさがそう！`,
      });
      return;
    }

    const res = markItemCounted(round.items, itemId, isPop);
    if (!res.newlyCounted) {
      // Already counted — bounce gently without double-counting!
      nwSfx.softTap();
      return;
    }

    setRound({ ...round, items: res.items });
    setCountedNow(res.countedTotal);
    if (isPop) nwSfx.pop();
    else nwSfx.discover();

    if (audioOn) {
      nwSpeakNumber(res.countedTotal, round.mode === 'baby');
    }

    if (res.isComplete && (round.activity === 'count_together' || round.activity === 'pop_count' || round.activity === 'treasure_hunt')) {
      later(() => {
        celebrateWin({ ...round, items: res.items }, `${formatQuantity(round.targetKind, round.targetCount)}! Well done!`);
      }, 420);
    }
  };

  // Drag/tap item into basket (Feed the Animal & Fruit Market)
  const handleBasketDrop = (itemId: string) => {
    if (!round) return;
    const res = toggleBasketItem(round.items, itemId);
    if (!res.changed) return;
    if (round.activity === 'feed_animal') nwSfx.feedCrunch();
    else nwSfx.discover();
    const nextRound: NwRound = round.market
      ? { ...round, items: res.items, market: { ...round.market, packedCount: res.basketCount } }
      : { ...round, items: res.items };
    setRound(nextRound);
    setCountedNow(res.basketCount);
    if (audioOn && res.basketCount > 0) {
      nwSpeakNumber(res.basketCount, round.mode === 'baby');
    }
  };

  // Check basket in Feed the Animal
  const handleFeedCheck = () => {
    if (!round) return;
    const inBasket = round.items.filter((i) => i.inBasket).length;
    const status = checkBasketQuantity(inBasket, round.targetCount);
    if (status === 'exact') {
      celebrateWin(round, `Yum! ${formatQuantity(round.targetKind, round.targetCount)}! Well done!`);
    } else if (status === 'too_few') {
      gentleTryAgain(round, `We have ${inBasket}. Let's add more and count together!`, `いま ${inBasket}こ だよ。もうすこし入れてかぞえよう！`);
    } else {
      gentleTryAgain(round, `We have ${inBasket}. Let's take some out and count together!`, `いま ${inBasket}こ だよ。すこしへらしていっしょにかぞえよう！`);
    }
  };

  // Pick a group card (Find the Number, Quantity Match, Listen & Find)
  const handleGroupPick = (groupId: string) => {
    if (!round?.groups) return;
    const picked = round.groups.find((g) => g.id === groupId);
    if (!picked) return;
    if (picked.isCorrect) {
      celebrateWin(round);
    } else {
      gentleTryAgain(round, `That group has ${picked.count}. Let's count together!`, `そのグループは ${picked.count}こ だよ。もういちど見てみよう！`);
    }
  };

  // Pick a number button (Quantity Match, How Many?, Missing Number, Shape Counter, Treasure Hunt)
  const handleNumberPick = (n: number) => {
    if (!round) return;
    if (n === round.targetCount) {
      celebrateWin(round);
    } else {
      gentleTryAgain(round, `Let's count together! Try again.`, `いっしょにかぞえてみよう！`);
    }
  };

  // Number Train: place carriage into slot
  const handleTrainSlotClick = (slotIdx: number, directNum?: number) => {
    if (!round?.train) return;
    const numToPlace = directNum ?? selectedTrainNum;
    if (round.train.slots[slotIdx] !== null) return;
    if (numToPlace == null) {
      /* no number chosen yet: this coach waits (it glows) for the number tapped next; tap it again to let go */
      setSelectedTrainSlot((cur) => (cur === slotIdx ? null : slotIdx));
      nwSfx.coachBounce();
      return;
    }
    const expected = round.train.start + slotIdx;

    if (numToPlace === expected) {
      nwSfx.trainChug();
      if (audioOn) later(() => nwSpeakNumber(numToPlace, round.mode === 'baby'), 140);
      const nextSlots = round.train.slots.slice();
      nextSlots[slotIdx] = numToPlace;
      const nextTray = round.train.tray.filter((x) => x !== numToPlace);
      const nextTrain = { ...round.train, slots: nextSlots, tray: nextTray };
      const updated = { ...round, train: nextTrain };
      setRound(updated);
      setSelectedTrainNum(null);
      setSelectedTrainSlot(null);
      if (nextSlots.every((s) => s !== null)) {
        later(
          () => celebrateWin(updated, `Choo-choo! All ${nextTrain.length} coaches are in order! Well done!`),
          360,
        );
      }
    } else {
      setSelectedTrainNum(null); /* the coach stays chosen, so the child just tries another number */
      gentleTryAgain(round, "Let's count the train coaches together!", 'きしゃの しゃりょうを いっしょにかぞえよう！');
    }
  };

  const handleToggleFullScreen = () => {
    try {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void document.documentElement.requestFullscreen();
    } catch {
      /* fullscreen not supported */
    }
  };

  const currentMeta = useMemo(
    () => [...BABY_ACTIVITIES, ...GRADE3_ACTIVITIES].find((a) => a.id === activity),
    [activity],
  );

  const basketCount = round?.items.filter((i) => i.inBasket).length ?? 0;

  return (
    <div
      className={`nw-root ${isBaby ? 'nw-is-baby' : 'nw-is-g3'}${classroomDisplay ? ' nw-classroom' : ''}`}
      data-testid="nw-world"
      data-mode={mode}
    >
      {/* Top Bar — Dedicated Baby Explorer OR Native Grade 3 Unit Activity */}
      <header className="nw-topbar">
        <div className="nw-topbar-left">
          {isBaby && (
            <button
              type="button"
              className="nw-pill-btn"
              data-testid="nw-back-home-btn"
              onClick={() => {
                cancelPendingTimers();
                go('');
              }}
            >
              ← Home
            </button>
          )}
          {isBaby && explorerMode !== 'hub' && (
            <button
              type="button"
              className="nw-pill-btn"
              data-testid="nw-back-hub-btn"
              onClick={() => {
                cancelPendingTimers();
                setExplorerMode('hub');
              }}
            >
              ← Activities
            </button>
          )}
          <span className="nw-world-badge">
            {isBaby
              ? '🚛 Little Explorer World · Trucks, Animals, 1–10 & ABC'
              : `${currentMeta?.emoji ?? '🎒'} ${currentMeta?.title ?? 'Grade 3 Activity'}`}
          </span>
        </div>

        <div className="nw-topbar-right">
          {(!isBaby || explorerMode === 'numbers') && (
            <button
              type="button"
              className="nw-pill-btn nw-audio-btn"
              data-testid="nw-repeat-audio-btn"
              onClick={() => round && speakRoundPrompt(round)}
              aria-label="Repeat spoken question"
            >
              🔊 {isBaby ? 'Listen' : 'Repeat'}
            </button>
          )}
          {!isBaby && (
            <button
              type="button"
              className={`nw-pill-btn${classroomDisplay ? ' is-active' : ''}`}
              data-testid="nw-classroom-toggle"
              onClick={() => setClassroomDisplay((c) => !c)}
            >
              📺 {classroomDisplay ? 'Classroom TV: ON' : 'Classroom TV'}
            </button>
          )}
          {!isBaby && (
            <button type="button" className="nw-pill-btn" onClick={handleToggleFullScreen}>
              ⛶ Full Screen
            </button>
          )}
          <button
            type="button"
            className="nw-pill-btn nw-settings-btn"
            data-testid="nw-open-settings-btn"
            onClick={() => setSettingsOpen(true)}
          >
            ⚙️ {isBaby ? 'Parent' : 'Teacher Settings'}
          </button>
        </div>
      </header>

      {/* Activity Picker Ribbon (shown inside Baby Explorer activities for quick switching) */}
      {isBaby && explorerMode !== 'hub' && (
        <nav className="nw-act-bar" aria-label="Little Explorer Activities">
          <button
            type="button"
            data-testid="nw-act-vehicles"
            className={`nw-act-chip${explorerMode === 'vehicles' ? ' is-active' : ''}`}
            onClick={() => {
              cancelPendingTimers();
              setExplorerMode('vehicles');
            }}
          >
            <span aria-hidden="true">🚛</span>
            <span>Truck Garage</span>
          </button>
          <button
            type="button"
            data-testid="nw-act-games"
            className={`nw-act-chip${explorerMode === 'games' ? ' is-active' : ''}`}
            onClick={() => {
              cancelPendingTimers();
              setExplorerMode('games');
            }}
          >
            <span aria-hidden="true">🧩</span>
            <span>Truck Play</span>
          </button>
          <button
            type="button"
            data-testid="nw-act-abc"
            className={`nw-act-chip${explorerMode === 'abc' ? ' is-active' : ''}`}
            onClick={() => {
              cancelPendingTimers();
              setExplorerMode('abc');
            }}
          >
            <span aria-hidden="true">🔤</span>
            <span>ABC Parade</span>
          </button>
          {BABY_ACTIVITIES.map((a) => (
            <button
              key={a.id}
              type="button"
              data-testid={`nw-act-${a.id}`}
              className={`nw-act-chip${explorerMode === 'numbers' && activity === a.id ? ' is-active' : ''}`}
              onClick={() => {
                setExplorerMode('numbers');
                switchActivity(a.id);
              }}
            >
              <span aria-hidden="true">{a.emoji}</span>
              <span>{a.title}</span>
            </button>
          ))}
        </nav>
      )}

      {/* Illustrated Activity Hub (Baby Explorer landing — tap a card to open!) */}
      {isBaby && explorerMode === 'hub' && (
        <section className="nw-hub" data-testid="nw-explorer-hub" aria-label="Pick an activity">
          <div className="nw-hub-head">
            <h2>Pick a fun game to play!</h2>
            <p lang="ja">あそびを えらぼう！</p>
          </div>
          <div className="nw-hub-grid">
            <button
              type="button"
              className="nw-hub-card nw-hub-emerald"
              data-testid="nw-hub-vehicles"
              onClick={() => {
                cancelPendingTimers();
                setExplorerMode('vehicles');
              }}
            >
              <img src={VEHICLE_THUMBS['dump-truck']} alt="" className="nw-hub-img" width={200} height={150} decoding="async" draggable={false} />
              <strong>Truck Garage</strong>
              <span lang="ja">トラック・ガレージ</span>
            </button>
            <button
              type="button"
              className="nw-hub-card nw-hub-sky"
              data-testid="nw-hub-games"
              onClick={() => {
                cancelPendingTimers();
                setExplorerMode('games');
              }}
            >
              <img src={VEHICLE_THUMBS['monster-truck']} alt="" className="nw-hub-img" width={200} height={150} decoding="async" draggable={false} />
              <strong>Truck Play</strong>
              <span lang="ja">ロジック・ゲーム</span>
            </button>
            <button
              type="button"
              className="nw-hub-card nw-hub-amber"
              data-testid="nw-hub-abc"
              onClick={() => {
                cancelPendingTimers();
                setExplorerMode('abc');
              }}
            >
              <img src={EXPLORER_SPRITES.lion} alt="" className="nw-hub-img" width={240} height={240} decoding="async" draggable={false} />
              <strong>ABC Parade</strong>
              <span lang="ja">ＡＢＣパレード</span>
            </button>
            <button
              type="button"
              className="nw-hub-card nw-hub-rose"
              data-testid="nw-hub-count_together"
              onClick={() => {
                setExplorerMode('numbers');
                switchActivity('count_together');
              }}
            >
              <img src={EXPLORER_SPRITES.strawberry} alt="" className="nw-hub-img" width={240} height={240} decoding="async" draggable={false} />
              <strong>Count Together</strong>
              <span lang="ja">いっしょにかぞえよう</span>
            </button>
            <button
              type="button"
              className="nw-hub-card nw-hub-violet"
              data-testid="nw-hub-feed_animal"
              onClick={() => {
                setExplorerMode('numbers');
                switchActivity('feed_animal');
              }}
            >
              <img src={EXPLORER_SPRITES.elephant} alt="" className="nw-hub-img" width={240} height={240} decoding="async" draggable={false} />
              <strong>Feed the Animal</strong>
              <span lang="ja">どうぶつにごはん</span>
            </button>
            <button
              type="button"
              className="nw-hub-card nw-hub-coral"
              data-testid="nw-hub-find_number"
              onClick={() => {
                setExplorerMode('numbers');
                switchActivity('find_number');
              }}
            >
              <img src={EXPLORER_SPRITES.apple} alt="" className="nw-hub-img" width={240} height={240} decoding="async" draggable={false} />
              <strong>Find the Number</strong>
              <span lang="ja">おなじかずをみつけよう</span>
            </button>
            <button
              type="button"
              className="nw-hub-card nw-hub-sun"
              data-testid="nw-hub-quantity_match"
              onClick={() => {
                setExplorerMode('numbers');
                switchActivity('quantity_match');
              }}
            >
              <img src={EXPLORER_SPRITES.star} alt="" className="nw-hub-img" width={240} height={240} decoding="async" draggable={false} />
              <strong>Number &amp; Stars</strong>
              <span lang="ja">かずとすうじマッチ</span>
            </button>
            <button
              type="button"
              className="nw-hub-card nw-hub-mint"
              data-testid="nw-hub-pop_count"
              onClick={() => {
                setExplorerMode('numbers');
                switchActivity('pop_count');
              }}
            >
              <img src={EXPLORER_SPRITES.balloon} alt="" className="nw-hub-img" width={240} height={240} decoding="async" draggable={false} />
              <strong>Pop &amp; Count</strong>
              <span lang="ja">ふうせんパチン！</span>
            </button>
            <button
              type="button"
              className="nw-hub-card nw-hub-indigo"
              data-testid="nw-hub-baby_train"
              onClick={() => {
                setExplorerMode('numbers');
                switchActivity('baby_train');
              }}
            >
              <img src={VEHICLE_THUMBS['train']} alt="" className="nw-hub-img" width={200} height={150} decoding="async" draggable={false} />
              <strong>Little Number Train</strong>
              <span lang="ja">すうじのきしゃ</span>
            </button>
          </div>
        </section>
      )}

      {/* 🚛 Truck Garage, 🧩 Truck Play & 🔤 ABC Parade (Baby Explorer) */}
      {isBaby && explorerMode === 'vehicles' && <VehicleGarage />}
      {isBaby && explorerMode === 'games' && <VehicleGames />}
      {isBaby && explorerMode === 'abc' && <VehicleABC />}

      {/* Grade 3 Teacher Classroom Controls Strip */}
      {!isBaby && (
        <section className="nw-teacher-bar" data-testid="nw-teacher-controls" aria-label="Teacher Controls">
          <label className="nw-ctrl">
            Range
            <select
              data-testid="nw-g3-range"
              value={g3Max}
              onChange={(e) => {
                const v = Number(e.target.value) as 10 | 20;
                setG3Max(v);
                startNewRound('grade3', activity, { maxNumber: v });
              }}
            >
              <option value={10}>1–10</option>
              <option value={20}>1–20</option>
            </select>
          </label>
          <label className="nw-ctrl">
            Options
            <select
              data-testid="nw-g3-options"
              value={g3Options}
              onChange={(e) => {
                const v = Number(e.target.value) as 5 | 10 | 15 | 20;
                setG3Options(v);
                startNewRound('grade3', activity, { optionCount: v });
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={20}>20</option>
            </select>
          </label>
          <label className="nw-ctrl">
            Objects
            <select
              data-testid="nw-category-select"
              value={category}
              onChange={(e) => {
                const v = e.target.value as NwCategory;
                setCategory(v);
                startNewRound('grade3', activity, { category: v });
              }}
            >
              <option value="all">All Objects</option>
              <option value="fruit">Fruit</option>
              <option value="classroom">Classroom</option>
              <option value="nature">Nature &amp; Toys</option>
              <option value="animals">Animals</option>
              <option value="shapes">Shapes</option>
            </select>
          </label>
          <label className="nw-ctrl">
            Level
            <select
              data-testid="nw-difficulty-select"
              value={difficulty}
              onChange={(e) => {
                const v = e.target.value as NwDifficulty;
                setDifficulty(v);
                startNewRound('grade3', activity, { difficulty: v });
              }}
            >
              <option value="gentle">Gentle</option>
              <option value="standard">Standard</option>
              <option value="challenge">Challenge</option>
            </select>
          </label>
          <button
            type="button"
            className="nw-tbtn"
            data-testid="nw-reveal-btn"
            onClick={() => {
              if (!round) return;
              setRevealed(true);
              setFeedback({ kind: 'celebrate', text: round.answerEn, ja: 'こたえ！' });
              if (audioOn) {
                if (round.activity === 'baby_train' || round.activity === 'g3_train') {
                  nwSpeakTrainComplete(round.train?.length ?? round.targetCount, false);
                } else if (round.activity === 'missing_number') {
                  nwSpeakNumber(round.targetCount, false);
                } else {
                  nwSpeakQuantity(round.targetKind, round.targetCount, { praise: true });
                }
              }
            }}
          >
            👀 Reveal Answer
          </button>
          <button
            type="button"
            className="nw-tbtn nw-tbtn-primary"
            data-testid="nw-new-round-btn"
            onClick={() => startNewRound('grade3', activity)}
          >
            🔄 New Round
          </button>
          <button
            type="button"
            className="nw-tbtn"
            data-testid="nw-reset-btn"
            onClick={() => {
              setG3Stats(emptyGrade3Stats());
              startNewRound('grade3', activity);
            }}
          >
            ↺ Reset
          </button>
          <span className="nw-session-pill" data-testid="nw-g3-session-stats">
            ✓ {g3Stats.correct}/{g3Stats.attempts} · 💬 {g3Stats.qaTurns}
          </span>
        </section>
      )}

      {/* Main Prompt Banner (Counting & Train modes) */}
      {(!isBaby || explorerMode === 'numbers') && round && (
        <section className="nw-prompt-card" data-testid="nw-prompt-card">
          <div className="nw-prompt-text">
            <h2>
              {round.activity === 'find_number' || (round.activity === 'quantity_match' && round.matchDirection === 'num_to_stars') ? (
                <span className="nw-giant-num" data-testid="nw-giant-target-num">
                  {round.targetCount}
                </span>
              ) : null}
              <span>{round.promptEn}</span>
            </h2>
            {!isBaby && <p className="nw-prompt-ja" lang="ja">{round.promptJa}</p>}
          </div>

          <div className="nw-prompt-right">
            {(round.activity === 'count_together' || round.activity === 'pop_count' || round.activity === 'treasure_hunt') && (
              <div className="nw-counter-badge" data-testid="nw-counted-badge">
                <span className="nw-counter-num">{countedNow}</span>
                {!isBaby && <span className="nw-counter-of">/ {round.targetCount}</span>}
              </div>
            )}
            <button
              type="button"
              className="nw-big-next-btn"
              data-testid="nw-next-btn"
              onClick={() => startNewRound(mode, activity)}
            >
              {isBaby ? 'Next ✨' : 'Next Round →'}
            </button>
          </div>
        </section>
      )}

      {/* Celebration / Gentle Encouragement Banner */}
      {(!isBaby || explorerMode === 'numbers') && feedback.kind !== 'idle' && (
        <div
          className={`nw-feedback nw-fb-${feedback.kind}`}
          data-testid="nw-feedback"
          role="status"
          aria-live="polite"
        >
          <span className="nw-fb-icon" aria-hidden="true">
            {feedback.kind === 'celebrate' ? '🌟' : '💛'}
          </span>
          <div>
            <strong>{feedback.text}</strong>
            {feedback.ja && <span className="nw-fb-ja" lang="ja">{feedback.ja}</span>}
          </div>
          {revealed && round && (
            <button
              type="button"
              className="nw-pill-btn"
              onClick={() => {
                if (round.activity === 'baby_train' || round.activity === 'g3_train') {
                  nwSpeakTrainComplete(round.train?.length ?? round.targetCount, isBaby);
                } else {
                  nwSpeakQuantity(round.targetKind, round.targetCount, { slow: isBaby });
                }
              }}
            >
              🔊 {round.activity === 'baby_train' || round.activity === 'g3_train' ? 'Choo-choo!' : round.answerEn}
            </button>
          )}
        </div>
      )}

      {/* ================= STAGE AREA PER ACTIVITY ================= */}
      {(!isBaby || explorerMode === 'numbers') && round && (
        <main className="nw-play-area">
          {/* A. 3D / 2D Interactive Garden Stage */}
          {round.items.length > 0 && (
            <NumberWorldScene3D
              items={round.items}
              animal={round.animal}
              showMarketStall={round.activity === 'fruit_market'}
              celebrating={feedback.kind === 'celebrate'}
              force2D={use2D}
              basketMode={round.activity === 'feed_animal' || round.activity === 'fruit_market'}
              basketCount={basketCount}
              basketTarget={round.targetCount}
              onItemTap={handleSceneItemTap}
              onItemBasketDrop={handleBasketDrop}
              onMascotTap={(animalKind) => {
                nwSfx.animalHappy(animalKind);
                if (audioOn) {
                  later(() => nwSpeakSequence([animalKind], { rate: 0.86 }), 260);
                }
              }}
              classroom={classroomDisplay}
            />
          )}

          {/* B. Feed the Animal Action Button */}
          {round.activity === 'feed_animal' && (
            <div className="nw-action-row">
              <button
                type="button"
                className="nw-primary-big-btn"
                data-testid="nw-feed-check-btn"
                onClick={handleFeedCheck}
              >
                {round.animal === 'rabbit'
                  ? '🐰 Give to Rabbit!'
                  : round.animal === 'lion'
                    ? '🦁 Give to Baby Lion!'
                    : '🐘 Give to Elephant!'}{' '}
                ({basketCount})
              </button>
            </div>
          )}

          {/* C. Group Selection Cards (Find the Number, Quantity Match num->stars, Listen & Find) */}
          {round.groups && (
            <div className="nw-groups-grid" data-testid="nw-groups-grid">
              {round.groups.map((grp) => {
                const def = NW_OBJECT_MAP[grp.kind];
                return (
                  <button
                    key={grp.id}
                    type="button"
                    className="nw-group-card"
                    data-testid={`nw-group-${grp.count}`}
                    data-correct={grp.isCorrect ? 'true' : 'false'}
                    onClick={() => handleGroupPick(grp.id)}
                  >
                    <div className="nw-group-items" aria-hidden="true">
                      {Array.from({ length: grp.count }).map((_, i) => (
                        <span key={i} className="nw-group-emoji">
                          <ExplorerArt kind={grp.kind} fallbackEmoji={def.emoji} className="nw-group-sprite" />
                        </span>
                      ))}
                    </div>
                    <span className="sr-only">
                      {grp.count} {pluralName(grp.kind, grp.count)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* D. Missing Number Sequence */}
          {round.sequence && (
            <div className="nw-seq-row" data-testid="nw-sequence-row">
              {round.sequence.map((val, idx) => (
                <div
                  key={idx}
                  className={`nw-seq-tile${val === null ? ' is-blank' : ''}`}
                  data-testid={val === null ? 'nw-seq-blank' : `nw-seq-${val}`}
                >
                  {val === null ? (revealed ? round.targetCount : '?') : val}
                </div>
              ))}
            </div>
          )}

          {/* E. Number Choice Buttons (Quantity Match, How Many?, Missing Number, Shape Counter, Treasure Hunt) */}
          {round.numberChoices && (
            <div className="nw-num-choices" data-testid="nw-number-choices">
              {round.numberChoices.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`nw-num-btn${revealed && n === round.targetCount ? ' is-answer' : ''}`}
                  data-testid={`nw-choice-${n}`}
                  onClick={() => handleNumberPick(n)}
                >
                  <span className="nw-num-digit">{n}</span>
                  {!isBaby && <span className="nw-num-word">{numberToWord(n)}</span>}
                </button>
              ))}
            </div>
          )}

          {/* F. Little Number Train (3D Clay 1–10 Colourful Coaches) / Grade 3 Number Train 1–20 */}
          {round.train && (
            <div className="nw-train-wrap" data-testid="nw-train-wrap">
              {isBaby ? (
                <div className="nw-train-baby-bar" data-testid="nw-baby-train-controls">
                  <div className="nw-train-range-pills" aria-label="Train coaches">
                    {([3, 5, 10] as const).map((len) => (
                      <button
                        key={len}
                        type="button"
                        data-testid={`nw-baby-train-len-${len}`}
                        className={`nw-pill-btn${round.train!.length === len ? ' is-active' : ''}`}
                        onClick={() => {
                          setBabyMax(len);
                          startNewRound('baby', 'baby_train', { maxNumber: len, trainVariant });
                        }}
                      >
                        🚂 1–{len}
                      </button>
                    ))}
                  </div>
                  <div className="nw-train-range-pills" aria-label="Train play mode">
                    <button
                      type="button"
                      data-testid="nw-baby-train-order-mode"
                      className={`nw-pill-btn${round.train.variant !== 'listen' ? ' is-active' : ''}`}
                      onClick={() => {
                        setTrainVariant('order');
                        startNewRound('baby', 'baby_train', { maxNumber: round.train!.length, trainVariant: 'order' });
                      }}
                    >
                      🧩 Order Coaches
                    </button>
                    <button
                      type="button"
                      data-testid="nw-baby-train-tap-mode"
                      className={`nw-pill-btn${round.train.variant === 'listen' ? ' is-active' : ''}`}
                      onClick={() => {
                        setTrainVariant('listen');
                        startNewRound('baby', 'baby_train', { maxNumber: round.train!.length, trainVariant: 'listen' });
                      }}
                    >
                      🎵 Tap &amp; Count
                    </button>
                  </div>
                </div>
              ) : (
                <div className="nw-train-modes">
                  {(['order', 'missing', 'mixed', 'listen'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`nw-pill-btn${trainVariant === v ? ' is-active' : ''}`}
                      onClick={() => {
                        setTrainVariant(v);
                        startNewRound('grade3', 'g3_train', { trainVariant: v });
                      }}
                    >
                      {v === 'order' ? '🚂 Order' : v === 'missing' ? '❓ Missing' : v === 'mixed' ? '🔀 Mixed' : '👂 Listen'}
                    </button>
                  ))}
                </div>
              )}

              {isBaby ? (
                <NumberTrain3D
                  train={round.train}
                  celebrating={feedback.kind === 'celebrate'}
                  force2D={use2D}
                  onCoachTap={(num) => {
                    nwSfx.coachBounce();
                    if (audioOn) later(() => nwSpeakNumber(num, true), 90);
                  }}
                  onSlotPlace={(idx, directNum) => handleTrainSlotClick(idx, directNum)}
                  selectedSlot={selectedTrainSlot}
                />
              ) : (
                <div className="nw-train-track">
                  <div className="nw-train-engine" aria-hidden="true">🚂</div>
                  {round.train.slots.map((val, idx) => {
                    const expected = round.train!.start + idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`nw-carriage${val === null ? ' is-empty' : ' is-filled'}${val === null && selectedTrainSlot === idx ? ' is-picked' : ''}`}
                        data-testid={`nw-train-slot-${expected}`}
                        onDragOver={(e) => {
                          if (val === null) e.preventDefault();
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const num = Number(e.dataTransfer?.getData('text/plain'));
                          if (Number.isFinite(num)) handleTrainSlotClick(idx, num);
                        }}
                        onClick={() => handleTrainSlotClick(idx)}
                        aria-label={val === null ? `Empty carriage for position ${expected}` : `Carriage ${val}`}
                      >
                        <span>{val === null ? '?' : val}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {round.train.tray.length > 0 && (
                <div className="nw-train-tray" data-testid="nw-train-tray">
                  {round.train.tray.map((num) => {
                    const col = coachColorFor(num);
                    return (
                      <button
                        key={num}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          setSelectedTrainNum(num);
                          e.dataTransfer?.setData('text/plain', String(num));
                        }}
                        className={`nw-tray-piece${selectedTrainNum === num ? ' is-selected' : ''}${isBaby ? ' is-baby-coach' : ''}`}
                        style={
                          isBaby
                            ? {
                                backgroundColor: col.css,
                                borderColor: col.roofCss,
                                color: col.textCss,
                              }
                            : undefined
                        }
                        data-testid={`nw-tray-${num}`}
                        onClick={() => {
                          if (audioOn) nwSpeakNumber(num, isBaby);
                          // 👆 a coach was tapped first: this number goes there
                          if (selectedTrainSlot !== null && round.train!.slots[selectedTrainSlot] === null) {
                            handleTrainSlotClick(selectedTrainSlot, num);
                            return;
                          }
                          setSelectedTrainNum(num);
                          // Also auto-place if tapping the next expected slot in order
                          const firstBlank = round.train!.slots.findIndex((s) => s === null);
                          if (firstBlank >= 0 && round.train!.start + firstBlank === num) {
                            handleTrainSlotClick(firstBlank, num);
                          }
                        }}
                      >
                        <span className="nw-tray-num">{num}</span>
                        {!isBaby && <span className="nw-tray-word">{numberToWord(num)}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* G. Grade 3 Fruit Market Role-Play Dialogue */}
          {round.market && (
            <div className="nw-market-panel" data-testid="nw-fruit-market">
              <div className="nw-market-head">
                <div>
                  <strong>
                    {rolesSwapped
                      ? '🔄 Student B = Shopkeeper · Student A = Customer'
                      : '🏪 Student A = Shopkeeper · Student B = Customer'}
                  </strong>
                  <span className="nw-market-sub">
                    Pack {round.market.quantity} {pluralName(round.market.fruit, round.market.quantity)} into the basket ({basketCount}/{round.market.quantity})
                  </span>
                </div>
                <button
                  type="button"
                  className="nw-pill-btn"
                  data-testid="nw-swap-roles-btn"
                  onClick={() => setRolesSwapped((s) => !s)}
                >
                  🔄 Swap Roles (A ↔ B)
                </button>
              </div>
              <div className="nw-dialogue-list">
                {FRUIT_DIALOGUE_STEPS(
                  pluralName(round.market.fruit, round.market.quantity),
                  numberToWord(round.market.quantity),
                ).map((line, idx) => {
                  const displaySpeaker = rolesSwapped ? (line.speaker === 'A' ? 'B' : 'A') : line.speaker;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`nw-dialogue-line nw-sp-${displaySpeaker.toLowerCase()}`}
                      onClick={() => nwSpeakSequence(line.audio, { rate: 0.94 })}
                    >
                      <span className="nw-sp-badge">
                        {displaySpeaker} ({line.role})
                      </span>
                      <span className="nw-sp-en">{line.en}</span>
                      <span className="nw-sp-ja" lang="ja">{line.ja}</span>
                      <span aria-hidden="true">🔊</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* H. Grade 3 Q&A Challenge Speaking Cards */}
          {round.activity === 'qa_challenge' && (
            <div className="nw-qa-panel" data-testid="nw-qa-panel">
              <div className="nw-qa-card nw-qa-ask">
                <span className="nw-qa-role">{rolesSwapped ? 'Student B asks' : 'Student A asks'}</span>
                <p className="nw-qa-line">{round.promptEn}</p>
                <button
                  type="button"
                  className="nw-pill-btn"
                  onClick={() => nwSpeakHowMany(round.qaWithNoun ? round.targetKind : undefined, false)}
                >
                  🔊 Hear Question
                </button>
              </div>
              <div className="nw-qa-card nw-qa-ans">
                <span className="nw-qa-role">{rolesSwapped ? 'Student A answers' : 'Student B answers'}</span>
                <p className="nw-qa-line" data-testid="nw-qa-answer">
                  {revealed ? round.answerEn : '??? (Tap Reveal Answer!)'}
                </p>
                <div className="nw-qa-btns">
                  <button
                    type="button"
                    className="nw-tbtn nw-tbtn-primary"
                    onClick={() => {
                      setRevealed(true);
                      celebrateWin(round);
                    }}
                  >
                    👀 Reveal &amp; Speak
                  </button>
                  <button type="button" className="nw-pill-btn" onClick={() => setRolesSwapped((s) => !s)}>
                    🔄 Swap Roles
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ================= SEPARATE PARENT / TEACHER SETTINGS MODAL ================= */}
      {settingsOpen && (
        <div
          className="nw-modal-veil"
          data-testid="nw-settings-modal"
          role="dialog"
          aria-modal="true"
          aria-label={isBaby ? 'Parent Settings' : 'Teacher Settings'}
          onClick={() => setSettingsOpen(false)}
        >
          <div className="nw-modal" onClick={(e) => e.stopPropagation()}>
            <div className="nw-modal-head">
              <h3>{isBaby ? '⚙️ Parent Settings (Baby Explorer)' : '⚙️ Teacher Settings (Grade 3)'}</h3>
              <button type="button" className="nw-pill-btn" onClick={() => setSettingsOpen(false)}>
                ✕ Close
              </button>
            </div>

            <div className="nw-modal-body">
              {isBaby ? (
                <>
                  <div className="nw-setting-row">
                    <span>Number Range (Adaptive suggestion: 1–{babyProgress.suggestedMax})</span>
                    <div className="nw-seg">
                      {([3, 5, 10] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={babyMax === n ? 'is-active' : ''}
                          onClick={() => {
                            setBabyMax(n);
                            if (explorerMode === 'numbers') startNewRound('baby', activity, { maxNumber: n });
                          }}
                        >
                          1–{n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="nw-setting-row">
                    <span>Visible Options</span>
                    <div className="nw-seg">
                      {([3, 5, 10] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={babyOptions === n ? 'is-active' : ''}
                          onClick={() => {
                            setBabyOptions(n);
                            if (explorerMode === 'numbers') startNewRound('baby', activity, { optionCount: n });
                          }}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="nw-progress-box">
                    <strong>🌱 Local Progress (No Account Needed)</strong>
                    <p>
                      Numbers practised:{' '}
                      {Object.keys(babyProgress.practised).length > 0
                        ? Object.keys(babyProgress.practised).sort((a, b) => Number(a) - Number(b)).join(', ')
                        : 'None yet'}
                    </p>
                    <p>
                      Gentle practice next:{' '}
                      {babyProgress.needsPractice.length > 0 ? babyProgress.needsPractice.join(', ') : 'Doing great!'}
                    </p>
                    <button
                      type="button"
                      className="nw-pill-btn"
                      data-testid="nw-reset-baby-progress"
                      onClick={() => {
                        const fresh = resetBabyProgress();
                        setBabyProgress(fresh);
                        setBabyMax(3);
                      }}
                    >
                      ↺ Reset Baby Progress
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="nw-setting-row">
                    <span>Grade 3 Number Range</span>
                    <div className="nw-seg">
                      {([10, 20] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={g3Max === n ? 'is-active' : ''}
                          onClick={() => {
                            setG3Max(n);
                            startNewRound('grade3', activity, { maxNumber: n });
                          }}
                        >
                          1–{n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="nw-setting-row">
                    <span>Up to 20 Visible Options</span>
                    <div className="nw-seg">
                      {([5, 10, 15, 20] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={g3Options === n ? 'is-active' : ''}
                          onClick={() => {
                            setG3Options(n);
                            startNewRound('grade3', activity, { optionCount: n });
                          }}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="nw-setting-row">
                <span>Kokoro Voice Audio (af_heart)</span>
                <button
                  type="button"
                  className={`nw-pill-btn${audioOn ? ' is-active' : ''}`}
                  data-testid="nw-audio-toggle"
                  onClick={() => setAudioOn((v) => !v)}
                >
                  {audioOn ? '🔊 Sound ON' : '🔇 Sound OFF'}
                </button>
              </div>

              <div className="nw-setting-row">
                <label htmlFor="nw-sfx-vol">Sound Effects Volume ({Math.round(sfxVol * 100)}%)</label>
                <input
                  id="nw-sfx-vol"
                  data-testid="nw-sfx-volume"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={sfxVol}
                  onChange={(e) => setSfxVol(Number(e.target.value))}
                />
              </div>

              <div className="nw-setting-row">
                <span>Graphics Mode (Low-End Fallback)</span>
                <button
                  type="button"
                  className={`nw-pill-btn${use2D ? ' is-active' : ''}`}
                  data-testid="nw-2d-toggle"
                  onClick={() => setUse2D((v) => !v)}
                >
                  {use2D ? '🎨 2D Clay Mode (Low-End)' : '🌍 3D Clay World (Three.js)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle activity caption for teachers/parents */}
      {currentMeta && !isBaby && (
        <footer className="nw-footer-note">
          {currentMeta.emoji} <b>{currentMeta.title}</b> ({currentMeta.ja}) — {currentMeta.shortDesc}
        </footer>
      )}
    </div>
  );
}

export function LittleNumberWorld({ force2D = false }: LittleNumberWorldProps) {
  return <NumberWorldCore mode="baby" force2D={force2D} />;
}

export function Grade3CountingActivity({
  ctx,
  activity,
  defaultCategory,
  force2D = false,
}: Grade3CountingActivityProps) {
  return (
    <NumberWorldCore
      ctx={ctx}
      mode="grade3"
      fixedActivity={activity}
      defaultCategory={defaultCategory}
      force2D={force2D}
    />
  );
}

export default LittleNumberWorld;
