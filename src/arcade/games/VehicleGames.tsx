/* 🧩 Little Explorer World — 8 Toddler Vehicle Logic, Counting & Alphabet Games + 3-Track Music Jukebox.
   Zero timers, zero frustration, cheerful sounds + American Kokoro voice on every tap. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { say, stopSpeech } from '../lib/speech';
import { requiredAt } from '../lib/arrays';
import { sfx } from '../lib/sfx';
import { VEHICLES, VehicleArt, type VehicleSpec } from './VehicleGarage';
import { useVehicleArtMode } from './vehicleSprites';
import {
  MUSIC_TRACKS,
  playVehicleSfx,
  playXyloNote,
  startExplorerMusic,
  stopExplorerMusic,
  type VehicleId,
} from './vehicleAudio';
import './vehicleworld.css';
import { CarTrackTrail } from './CarTrackTrail';
import { CarWash, CatchTheTruck, StopAndGo, TunnelGuess } from './MovingTruckGames';

export type MiniGameMode =
  | 'catch'
  | 'stopgo'
  | 'tunnel'
  | 'wash'
  | 'count'
  | 'shadow'
  | 'pattern'
  | 'abc'
  | 'size'
  | 'job'
  | 'color'
  | 'odd';

const MODES: { id: MiniGameMode; label: string; emoji: string }[] = [
  { id: 'catch', emoji: '🛣️', label: 'Catch the Truck' },
  { id: 'stopgo', emoji: '🚦', label: 'Stop & Go' },
  { id: 'tunnel', emoji: '🕳️', label: 'Tunnel Guess' },
  { id: 'wash', emoji: '🫧', label: 'Car Wash' },
  { id: 'count', emoji: '🔢', label: 'Count Trucks' },
  { id: 'shadow', emoji: '🔍', label: 'Shadow Match' },
  { id: 'pattern', emoji: '🚂', label: 'Pattern Train' },
  { id: 'abc', emoji: '🔤', label: 'First Letter' },
  { id: 'size', emoji: '🐘', label: 'Big or Small' },
  { id: 'job', emoji: '🛠️', label: 'Right Truck!' },
  { id: 'color', emoji: '🎨', label: 'Color Garage' },
  { id: 'odd', emoji: '🧐', label: 'Odd One Out' },
];

type JobRound = {
  id: string;
  sceneEmoji: string;
  en: string;
  ja: string;
  answer: VehicleId;
  distractors: [VehicleId, VehicleId];
};

const JOB_ROUNDS: JobRound[] = [
  { id: 'fire', sceneEmoji: '🔥', en: 'Oh no, a fire! Who sprays water?', ja: 'たいへん！火事だ！水をかけるのはだれ？', answer: 'fire-truck', distractors: ['school-bus', 'dump-truck'] },
  { id: 'hurt', sceneEmoji: '🩹', en: 'Someone is hurt! Who helps fast?', ja: 'けがをした人がいるよ！はやく助けるのは？', answer: 'ambulance', distractors: ['garbage-truck', 'bulldozer'] },
  { id: 'dig', sceneEmoji: '🕳️', en: 'We need a big hole! Who digs dirt?', ja: '大きなあなをほるよ！土をほるのはだれ？', answer: 'excavator', distractors: ['police-car', 'rocket'] },
  { id: 'moon', sceneEmoji: '🌙', en: 'Let’s fly to the moon! Who goes to space?', ja: '月まで飛ぼう！宇宙へ行くのはだれ？', answer: 'rocket', distractors: ['train', 'tow-truck'] },
  { id: 'school', sceneEmoji: '🎒', en: 'Time for school! Who picks up kids?', ja: '学校へ行く時間だよ！みんなをのせるのは？', answer: 'school-bus', distractors: ['crane', 'excavator'] },
  { id: 'stuck', sceneEmoji: '🚗', en: 'A car is stuck! Who pulls it home?', ja: '車が動かないよ！引っぱって助けるのは？', answer: 'tow-truck', distractors: ['helicopter', 'ambulance'] },
  { id: 'rocks', sceneEmoji: '🪨', en: 'Carry heavy rocks! Who dumps them out?', ja: '重い石をはこぼう！ざーっとおろすのは？', answer: 'dump-truck', distractors: ['police-car', 'school-bus'] },
  { id: 'push', sceneEmoji: '🧱', en: 'Push the big dirt pile! Who has a scoop blade?', ja: '土の山をおそう！大きなブレードがあるのは？', answer: 'bulldozer', distractors: ['rocket', 'train'] },
  { id: 'lift', sceneEmoji: '⭐', en: 'Lift the heavy star high up! Who has a tall arm?', ja: '重い星を高く持ち上げよう！長いアームは？', answer: 'crane', distractors: ['garbage-truck', 'police-car'] },
  { id: 'trash', sceneEmoji: '♻️', en: 'Keep the town clean! Who collects trash?', ja: 'まちをきれいにしよう！ゴミを集めるのは？', answer: 'garbage-truck', distractors: ['fire-truck', 'helicopter'] },
  { id: 'sky', sceneEmoji: '⛰️', en: 'Rescue over the mountain! Who flies with rotors?', ja: '山のうえから助けるよ！空を飛ぶのは？', answer: 'helicopter', distractors: ['dump-truck', 'bulldozer'] },
  { id: 'track', sceneEmoji: '🛤️', en: 'Choo-choo on the rails! Who rides the track?', ja: 'せんろの上を走るよ！でんしゃはどれ？', answer: 'train', distractors: ['monster-truck', 'tow-truck'] },
];

type ColorRound = {
  colorName: string;
  ja: string;
  hex: string;
  bg: string;
  match: VehicleId;
  others: [VehicleId, VehicleId];
};

export const COLOR_ROUNDS: ColorRound[] = [
  { colorName: 'Red', ja: 'あか', hex: '#DC2626', bg: '#FEE2E2', match: 'fire-truck', others: ['school-bus', 'garbage-truck'] },
  { colorName: 'Yellow', ja: 'きいろ', hex: '#EAB308', bg: '#FEF9C3', match: 'school-bus', others: ['police-car', 'fire-truck'] },
  { colorName: 'Blue', ja: 'あお', hex: '#0284C7', bg: '#E0F2FE', match: 'police-car', others: ['dump-truck', 'fire-truck'] },
  { colorName: 'Green', ja: 'みどり', hex: '#16A34A', bg: '#DCFCE7', match: 'garbage-truck', others: ['ambulance', 'bulldozer'] },
  /* Dec 2026: the Monster Truck picture is orange now (it used to be purple), and no vehicle is purple any more */
  { colorName: 'Orange', ja: 'オレンジ', hex: '#EA580C', bg: '#FFEDD5', match: 'monster-truck', others: ['police-car', 'garbage-truck'] },
  { colorName: 'White', ja: 'しろ', hex: '#94A3B8', bg: '#F8FAFC', match: 'ambulance', others: ['fire-truck', 'garbage-truck'] },
];

type OddRound = {
  en: string;
  ja: string;
  answer: VehicleId;
  others: [VehicleId, VehicleId];
};

const ODD_ROUNDS: OddRound[] = [
  { en: 'Which one can FLY in the sky?', ja: '空を 飛べるのは どれ？', answer: 'helicopter', others: ['dump-truck', 'school-bus'] },
  { en: 'Which one flies to SPACE?', ja: '宇宙へ 行くのは どれ？', answer: 'rocket', others: ['bulldozer', 'tow-truck'] },
  { en: 'Which one rides on TRAIN TRACKS?', ja: 'せんろを 走るのは どれ？', answer: 'train', others: ['police-car', 'ambulance'] },
  { en: 'Which one has a flashing SIREN?', ja: 'サイレンが 光るのは どれ？', answer: 'fire-truck', others: ['garbage-truck', 'crane'] },
  { en: 'Which one DIGS in the dirt?', ja: '土を ほるのは どれ？', answer: 'excavator', others: ['school-bus', 'ambulance'] },
  { en: 'Which one has GIANT monster wheels?', ja: 'すごく 大きな タイヤは どれ？', answer: 'monster-truck', others: ['police-car', 'school-bus'] },
];

/** 🎲 Dec 5 2026: how many trucks to count, shuffled (it used to go 1, 2, 3, 4, 5 in order); never the same twice in a row */
const COUNT_ORDER = [3, 1, 4, 2, 5, 1, 3, 5, 2, 4, 1, 5, 3, 2, 4, 5, 1, 4, 3, 2];

/** "1 Dump Truck", "3 Dump Trucks", "2 School Buses" (the voice line and the clip key) */
export function pluralName(name: string): string {
  return /(s|sh|ch|x)$/i.test(name) ? name + 'es' : name + 's';
}
export function countPhrase(n: number, name: string): string {
  return n === 1 ? `1 ${name}` : `${n} ${pluralName(name)}`;
}

function byId(id: VehicleId): VehicleSpec {
  return VEHICLES.find((v) => v.id === id) ?? requiredAt(VEHICLES, 0);
}

function rotate3<T>(items: [T, T, T], seed: number): T[] {
  const rot = seed % 3;
  return [
    requiredAt(items, rot),
    requiredAt(items, (rot + 1) % 3),
    requiredAt(items, (rot + 2) % 3),
  ];
}

type RoundState = {
  target: VehicleSpec;
  partner: VehicleSpec;
  choices: VehicleSpec[];
  countTarget: number;
};

function pickRound(seed: number): RoundState {
  const target = requiredAt(VEHICLES, seed % VEHICLES.length);
  const partner = requiredAt(VEHICLES, (seed + 3) % VEHICLES.length);
  const third = requiredAt(VEHICLES, (seed + 7) % VEHICLES.length);

  const usedLetters = new Set([target.name[0]]);
  const pickDistinct = (startOffset: number): VehicleSpec => {
    for (let k = 0; k < VEHICLES.length; k++) {
      const cand = requiredAt(VEHICLES, (seed + startOffset + k) % VEHICLES.length);
      if (!usedLetters.has(cand.name[0])) {
        usedLetters.add(cand.name[0]);
        return cand;
      }
    }
    return partner;
  };

  const d1 = usedLetters.has(partner.name[0]) ? pickDistinct(4) : (usedLetters.add(partner.name[0]), partner);
  const d2 = usedLetters.has(third.name[0]) ? pickDistinct(8) : (usedLetters.add(third.name[0]), third);

  return {
    target,
    partner: d1,
    choices: rotate3([target, d1, d2], seed),
    countTarget: requiredAt(COUNT_ORDER, seed % COUNT_ORDER.length),
  };
}

/* 🚂 Dec 6 2026 (classroom feedback: "with just three pictures he could not see the logic"): before the puzzle the
   parade rolls in with each vehicle THREE times (A B A B A B), one car at a time, every name spoken, each A-B pair
   framed as one train carriage so the repeating part is easy to see. Then "What comes next?" and the short puzzle
   (A B A ?) as before. It plays for the first two Pattern Train rounds of a visit, after a wrong answer
   ("Let's watch again!"), and whenever the 👀 Watch button is tapped. */
const PARADE_STEP_MS = 950;
const PARADE_LEAD_MS = 1100;
export const PARADE_TOTAL_MS = PARADE_LEAD_MS + 6 * PARADE_STEP_MS + 1500;

function PatternParade({ a, b, again, onDone }: { a: VehicleSpec; b: VehicleSpec; again: boolean; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    setShown(0);
    const ts: number[] = [];
    const at = (ms: number, f: () => void) => { ts.push(window.setTimeout(f, ms)); };
    const talk = (t: string) => { try { say(t); } catch { /* ignore */ } };
    at(0, () => talk(again ? "Let's watch again!" : 'Watch the parade!'));
    for (let i = 0; i < 6; i++) {
      const v = i % 2 === 0 ? a : b;
      at(PARADE_LEAD_MS + i * PARADE_STEP_MS, () => { setShown(i + 1); playXyloNote(i % 2 === 0 ? 0 : 4); talk(v.name); });
    }
    at(PARADE_LEAD_MS + 6 * PARADE_STEP_MS + 150, () => talk('What comes next?'));
    at(PARADE_TOTAL_MS, () => doneRef.current());
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, [a, b, again]);
  return (
    <div className="vgm-parade" data-testid="vgm-parade" aria-label={`${a.name}, ${b.name}, ${a.name}, ${b.name}, ${a.name}, ${b.name}`}>
      <span className="vgm-parade-engine" aria-hidden="true">🚂</span>
      {[0, 1, 2].map((p) => (
        <div key={p} className={`vgm-pair${shown > p * 2 ? ' is-in' : ''}`}>
          {[a, b].map((v, k) => {
            const i = p * 2 + k;
            return (
              <div key={k} className={`vgm-pat-slot${i < shown ? ' is-shown' : ''}${i === shown - 1 ? ' is-now' : ''}`}>
                {i < shown && <VehicleArt id={v.id} size="thumb" acting={i === shown - 1} />}
              </div>
            );
          })}
        </div>
      ))}
      <button type="button" className="vgm-parade-skip" data-testid="vgm-parade-skip" onClick={() => doneRef.current()}>
        ▶ Play <small lang="ja">あそぶ</small>
      </button>
    </div>
  );
}

export function VehicleGames() {
  const [mode, setMode] = useState<MiniGameMode>('count');
  const [seed, setSeed] = useState(1);
  const [stars, setStars] = useState(0);
  const [litTrucks, setLitTrucks] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'win' | 'try'>('idle');
  const [badId, setBadId] = useState<string | null>(null);
  const [musicIdx, setMusicIdx] = useState<number>(-1); // -1 = off, 0..2 = MUSIC_TRACKS
  const [artMode, toggleArtMode] = useVehicleArtMode();

  const nextTimer = useRef<number | null>(null);
  const round = pickRound(seed);
  /* Pattern Train's parade intro: 0 = off, otherwise a play counter (a new number replays it) */
  const [parade, setParade] = useState<{ n: number; again: boolean }>({ n: 0, again: false });
  const paradeAuto = useRef(0);
  const paradeTimer = useRef<number | null>(null);
  useEffect(() => {
    if (mode !== 'pattern') { setParade({ n: 0, again: false }); return; }
    if (paradeAuto.current < 2) {
      paradeAuto.current += 1;
      setParade((p) => ({ n: p.n + 1, again: false }));
    } else setParade((p) => ({ ...p, n: 0 }));
  }, [mode, seed]);
  useEffect(() => () => { if (paradeTimer.current !== null) window.clearTimeout(paradeTimer.current); }, []);
  const watchParade = (again: boolean) => setParade((p) => ({ n: Math.abs(p.n) + 1, again }));

  useEffect(() => {
    return () => {
      if (nextTimer.current !== null) window.clearTimeout(nextTimer.current);
      stopExplorerMusic();
      stopSpeech();
    };
  }, []);

  const cycleMusic = () => {
    const nextIdx = musicIdx + 1 >= MUSIC_TRACKS.length ? -1 : musicIdx + 1;
    setMusicIdx(nextIdx);
    if (nextIdx < 0) {
      stopExplorerMusic();
    } else {
      const tr = requiredAt(MUSIC_TRACKS, nextIdx);
      startExplorerMusic(tr.id);
    }
  };

  const advance = useCallback((nextSeed?: number) => {
    if (nextTimer.current !== null) window.clearTimeout(nextTimer.current);
    setSeed((s) => nextSeed ?? s + 1);
    setLitTrucks([]);
    setStatus('idle');
    setBadId(null);
  }, []);

  const switchMode = (m: MiniGameMode) => {
    setMode(m);
    advance(seed + 1);
  };

  const celebrate = (spoken: string, truckId: VehicleSpec['id']) => {
    playVehicleSfx(truckId);
    sfx.win();
    setStatus('win');
    setStars((st) => st + 1);
    try {
      say(spoken);
    } catch { /* ignore */ }
    if (nextTimer.current !== null) window.clearTimeout(nextTimer.current);
    nextTimer.current = window.setTimeout(() => advance(), 1250);
  };

  const tapCountTruck = (idx: number) => {
    const nextNum = litTrucks.includes(idx) ? litTrucks.length : litTrucks.length + 1;
    if (!litTrucks.includes(idx)) {
      setLitTrucks((prev) => [...prev, idx]);
    }
    playXyloNote(nextNum - 1);
    try {
      say(String(nextNum));
    } catch { /* ignore */ }
  };

  const pickNumber = (n: number) => {
    if (status === 'win') return;
    if (n === round.countTarget) {
      celebrate(countPhrase(n, round.target.name), round.target.id);
    } else {
      sfx.bad();
      setStatus('try');
      setBadId(String(n));
    }
  };

  const pickVehicleChoice = (v: VehicleSpec, expectedId: VehicleSpec['id']) => {
    if (status === 'win') return;
    if (v.id === expectedId) {
      celebrate(v.name, v.id);
    } else {
      sfx.bad();
      setStatus('try');
      setBadId(v.id);
      if (mode === 'pattern') {
        if (paradeTimer.current !== null) window.clearTimeout(paradeTimer.current);
        paradeTimer.current = window.setTimeout(() => { setBadId(null); setStatus('idle'); watchParade(true); }, 900);
      }
    }
  };

  const firstLetter = round.target.name[0] ?? 'T';
  const curTrack = musicIdx >= 0 ? requiredAt(MUSIC_TRACKS, musicIdx) : null;

  // Derived rounds for Size, Job, Color, Odd modes
  const askBig = seed % 2 === 0;
  const sizeOptions = rotate3(
    [
      { id: 'small', label: 'Small', scale: 0.56 },
      { id: 'medium', label: 'Medium', scale: 0.84 },
      { id: 'big', label: 'Big', scale: 1.18 },
    ],
    seed,
  );
  const sizeAnswerId = askBig ? 'big' : 'small';

  const jobRound = requiredAt(JOB_ROUNDS, seed % JOB_ROUNDS.length);
  const jobChoices = rotate3(
    [byId(jobRound.answer), byId(jobRound.distractors[0]), byId(jobRound.distractors[1])],
    seed,
  );

  const colorRound = requiredAt(COLOR_ROUNDS, seed % COLOR_ROUNDS.length);
  const colorChoices = rotate3(
    [byId(colorRound.match), byId(colorRound.others[0]), byId(colorRound.others[1])],
    seed,
  );

  const oddRound = requiredAt(ODD_ROUNDS, seed % ODD_ROUNDS.length);
  const oddChoices = rotate3(
    [byId(oddRound.answer), byId(oddRound.others[0]), byId(oddRound.others[1])],
    seed,
  );

  const activeAnswerName =
    mode === 'job'
      ? byId(jobRound.answer).name
      : mode === 'color'
        ? byId(colorRound.match).name
        : mode === 'odd'
          ? byId(oddRound.answer).name
          : round.target.name;

  return (
    <section className="vgm-wrap" aria-label="Truck Learning Games">
      <CarTrackTrail />
      {/* Mode switcher + Music Jukebox + Star score */}
      <div className="vgm-bar">
        <div className="vgm-modes" role="tablist" aria-label="Choose learning game">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              data-testid={`vgm-mode-${m.id}`}
              className={`vgm-mode${mode === m.id ? ' is-on' : ''}`}
              onClick={() => switchMode(m.id)}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>
        <div className="vgm-hud">
          <button
            type="button"
            data-testid="vgm-style-btn"
            className={`vgm-music-btn${artMode === 'studio' ? ' is-on' : ''}`}
            onClick={toggleArtMode}
            aria-pressed={artMode === 'studio'}
          >
            {artMode === 'studio' ? '✨ 3D' : '🎨 Cartoon'}
          </button>
          <button
            type="button"
            data-testid="vgm-music-btn"
            className={`vgm-music-btn${curTrack ? ' is-on' : ''}`}
            onClick={cycleMusic}
            aria-pressed={Boolean(curTrack)}
          >
            {curTrack ? `${curTrack.emoji} ${curTrack.label}` : '🎵 Music'}
          </button>
          <div className="vgm-stars" data-testid="vgm-stars" aria-live="polite">
            ⭐ {stars}
          </div>
        </div>
      </div>

      {/* Main Activity Card */}
      <div className="vgm-board">
        {/* 🛣️ Moving-truck games (Dec 5 2026) */}
        {mode === 'catch' && <CatchTheTruck seed={seed} onWin={(t, id) => celebrate(t, id)} />}
        {mode === 'stopgo' && <StopAndGo seed={seed} onWin={(t, id) => celebrate(t, id)} />}
        {mode === 'tunnel' && <TunnelGuess seed={seed} onWin={(t, id) => celebrate(t, id)} />}
        {mode === 'wash' && <CarWash seed={seed} onWin={(t, id) => celebrate(t, id)} />}

        {mode === 'count' && (
          <>
            <div className="vgm-prompt">
              <h2>🔢 Tap &amp; count the {pluralName(round.target.name)}!</h2>
              <p lang="ja">{round.target.ja} をタップしてかぞえよう！</p>
            </div>
            <div className="vgm-count-row">
              {Array.from({ length: round.countTarget }, (_, idx) => {
                const litPos = litTrucks.indexOf(idx);
                const isLit = litPos >= 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`vgm-count-truck${isLit ? ' is-lit' : ''}`}
                    onClick={() => tapCountTruck(idx)}
                    aria-label={`${round.target.name} ${idx + 1}`}
                  >
                    <VehicleArt id={round.target.id} size="thumb" acting={status === 'win'} />
                    {isLit && <span className="vgm-count-badge">{litPos + 1}</span>}
                  </button>
                );
              })}
            </div>
            <div className="vgm-num-row" role="group" aria-label="Pick the total number">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  data-testid={`vgm-num-${n}`}
                  className={`vgm-num-btn${badId === String(n) ? ' is-bad' : ''}${status === 'win' && n === round.countTarget ? ' is-win' : ''}`}
                  onClick={() => pickNumber(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        )}

        {mode === 'shadow' && (
          <>
            <div className="vgm-prompt">
              <h2>🔍 Which vehicle matches this shadow?</h2>
              <p lang="ja">このかげは どの のりものかな？</p>
            </div>
            <div className="vgm-shadow-bay">
              <VehicleArt
                id={round.target.id}
                acting={status === 'win'}
                className={status === 'win' ? '' : 'vgm-silhouette'}
              />
            </div>
            <div className="vgm-choices">
              {round.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`vgm-choice-${c.id}`}
                  className={`vgm-choice${badId === c.id ? ' is-bad' : ''}${status === 'win' && c.id === round.target.id ? ' is-win' : ''}`}
                  onClick={() => pickVehicleChoice(c, round.target.id)}
                >
                  <VehicleArt id={c.id} size="thumb" acting={status === 'win' && c.id === round.target.id} />
                  <b>{c.name}</b>
                </button>
              ))}
            </div>
          </>
        )}

        {mode === 'pattern' && (
          <>
            <div className="vgm-prompt">
              <h2>🚂 What comes next in the parade?</h2>
              <p lang="ja">つぎに くる のりものは どれかな？</p>
            </div>
            {parade.n > 0 ? (
              <PatternParade
                key={parade.n}
                a={round.partner}
                b={round.target}
                again={parade.again}
                onDone={() => setParade((p) => ({ ...p, n: 0 }))}
              />
            ) : (
            <>
            <div className="vgm-pattern-row" aria-label="Vehicle pattern sequence" data-testid="vgm-pattern-row">
              <div className="vgm-pair is-in">
                <div className="vgm-pat-slot" data-v={round.partner.id}><VehicleArt id={round.partner.id} size="thumb" /></div>
                <div className="vgm-pat-slot" data-v={round.target.id}><VehicleArt id={round.target.id} size="thumb" /></div>
              </div>
              <div className="vgm-pair is-in">
                <div className="vgm-pat-slot"><VehicleArt id={round.partner.id} size="thumb" /></div>
                <div className="vgm-pat-slot is-q">
                  {status === 'win' ? <VehicleArt id={round.target.id} size="thumb" acting /> : '?'}
                </div>
              </div>
            </div>
            <button type="button" className="vgm-music-btn vgm-watch" data-testid="vgm-watch" onClick={() => watchParade(false)}>
              👀 Watch the parade <small lang="ja">もういちど みる</small>
            </button>
            <div className="vgm-choices">
              {round.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`vgm-choice-${c.id}`}
                  className={`vgm-choice${badId === c.id ? ' is-bad' : ''}${status === 'win' && c.id === round.target.id ? ' is-win' : ''}`}
                  onClick={() => pickVehicleChoice(c, round.target.id)}
                >
                  <VehicleArt id={c.id} size="thumb" acting={status === 'win' && c.id === round.target.id} />
                  <b>{c.name}</b>
                </button>
              ))}
            </div>
            </>
            )}
          </>
        )}

        {mode === 'abc' && (
          <>
            <div className="vgm-prompt">
              <h2>🔤 Which vehicle starts with “{firstLetter}”?</h2>
              <p lang="ja">「{firstLetter}」から はじまる のりものは どれかな？</p>
            </div>
            <button
              type="button"
              className="vgm-letter-card"
              onClick={() => {
                playXyloNote(firstLetter.charCodeAt(0) - 65);
                try { say(firstLetter); } catch { /* ignore */ }
              }}
              aria-label={`Letter ${firstLetter}`}
            >
              {firstLetter}
            </button>
            <div className="vgm-choices">
              {round.choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`vgm-choice-${c.id}`}
                  className={`vgm-choice${badId === c.id ? ' is-bad' : ''}${status === 'win' && c.id === round.target.id ? ' is-win' : ''}`}
                  onClick={() => pickVehicleChoice(c, round.target.id)}
                >
                  <VehicleArt id={c.id} size="thumb" acting={status === 'win' && c.id === round.target.id} />
                  <b>{c.name}</b>
                </button>
              ))}
            </div>
          </>
        )}

        {mode === 'size' && (
          <>
            <div className="vgm-prompt">
              <h2>{askBig ? `🐘 Tap the BIGGEST ${round.target.name}!` : `🐭 Tap the SMALLEST ${round.target.name}!`}</h2>
              <p lang="ja">{askBig ? 'いちばん おおきい のりものは どれ？' : 'いちばん ちいさい のりものは どれ？'}</p>
            </div>
            <div className="vgm-choices">
              {sizeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`vgm-size-${opt.id}`}
                  className={`vgm-choice vgm-size-card${badId === opt.id ? ' is-bad' : ''}${status === 'win' && opt.id === sizeAnswerId ? ' is-win' : ''}`}
                  onClick={() => {
                    if (status === 'win') return;
                    if (opt.id === sizeAnswerId) {
                      celebrate(`${opt.label} ${round.target.name}`, round.target.id);
                    } else {
                      sfx.bad();
                      setStatus('try');
                      setBadId(opt.id);
                    }
                  }}
                >
                  <div className="vgm-size-box" style={{ transform: `scale(${opt.scale})` }}>
                    <VehicleArt id={round.target.id} size="thumb" acting={status === 'win' && opt.id === sizeAnswerId} />
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {mode === 'job' && (
          <>
            <div className="vgm-job-card">
              <span className="vgm-job-emo" aria-hidden="true">{jobRound.sceneEmoji}</span>
              <div className="vgm-prompt">
                <h2>{jobRound.en}</h2>
                <p lang="ja">{jobRound.ja}</p>
              </div>
            </div>
            <div className="vgm-choices">
              {jobChoices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`vgm-choice-${c.id}`}
                  className={`vgm-choice${badId === c.id ? ' is-bad' : ''}${status === 'win' && c.id === jobRound.answer ? ' is-win' : ''}`}
                  onClick={() => pickVehicleChoice(c, jobRound.answer)}
                >
                  <VehicleArt id={c.id} size="thumb" acting={status === 'win' && c.id === jobRound.answer} />
                  <b>{c.name}</b>
                </button>
              ))}
            </div>
          </>
        )}

        {mode === 'color' && (
          <>
            <div
              className="vgm-garage-arch"
              style={{ '--gc': colorRound.hex, '--gbg': colorRound.bg } as React.CSSProperties}
            >
              <span className="vgm-garage-dot" />
              <div className="vgm-prompt">
                <h2>🎨 Drive the {colorRound.colorName} vehicle into the Garage!</h2>
                <p lang="ja">{colorRound.ja} いろ の のりものは どれかな？</p>
              </div>
            </div>
            <div className="vgm-choices">
              {colorChoices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`vgm-choice-${c.id}`}
                  className={`vgm-choice${badId === c.id ? ' is-bad' : ''}${status === 'win' && c.id === colorRound.match ? ' is-win' : ''}`}
                  onClick={() => pickVehicleChoice(c, colorRound.match)}
                >
                  <VehicleArt id={c.id} size="thumb" acting={status === 'win' && c.id === colorRound.match} />
                  <b>{c.name}</b>
                </button>
              ))}
            </div>
          </>
        )}

        {mode === 'odd' && (
          <>
            <div className="vgm-odd-banner">
              <div className="vgm-prompt">
                <h2>🧐 {oddRound.en}</h2>
                <p lang="ja">{oddRound.ja}</p>
              </div>
            </div>
            <div className="vgm-choices">
              {oddChoices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`vgm-choice-${c.id}`}
                  className={`vgm-choice${badId === c.id ? ' is-bad' : ''}${status === 'win' && c.id === oddRound.answer ? ' is-win' : ''}`}
                  onClick={() => pickVehicleChoice(c, oddRound.answer)}
                >
                  <VehicleArt id={c.id} size="thumb" acting={status === 'win' && c.id === oddRound.answer} />
                  <b>{c.name}</b>
                </button>
              ))}
            </div>
          </>
        )}

        {status !== 'idle' && (
          <div className={`vgm-fb${status === 'win' ? ' is-win' : ''}`} role="status" aria-live="polite">
            {status === 'win' ? (mode === 'catch' || mode === 'stopgo' || mode === 'tunnel' || mode === 'wash' ? '🌟 Awesome! ⭐ +1' : `🌟 Awesome! ${activeAnswerName}!`) : '💛 Good try! Tap another one!'}
          </div>
        )}
      </div>
    </section>
  );
}
