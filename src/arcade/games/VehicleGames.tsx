/* 🧩 Little Explorer World — Toddler Truck Mini-Games (Numbers, Shadow Logic, Patterns, ABC).
   Zero timers, zero frustration, cheerful sounds + American Kokoro voice on every tap. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { say, stopSpeech } from '../lib/speech';
import { requiredAt } from '../lib/arrays';
import { sfx } from '../lib/sfx';
import { VEHICLES, VehicleArt, type VehicleSpec } from './VehicleGarage';
import { playVehicleSfx, playXyloNote } from './vehicleAudio';
import './vehicleworld.css';

export type MiniGameMode = 'count' | 'shadow' | 'pattern' | 'abc';

const MODES: { id: MiniGameMode; label: string; emoji: string }[] = [
  { id: 'count', emoji: '🔢', label: 'Count Trucks' },
  { id: 'shadow', emoji: '🔍', label: 'Shadow Match' },
  { id: 'pattern', emoji: '🚂', label: 'Pattern Train' },
  { id: 'abc', emoji: '🔤', label: 'First Letter' },
];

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

  // Ensure all 3 choices have distinct first letters for ABC mode too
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

  const rawChoices = [target, d1, d2];
  const rot = seed % 3;
  const choices = [
    requiredAt(rawChoices, rot),
    requiredAt(rawChoices, (rot + 1) % 3),
    requiredAt(rawChoices, (rot + 2) % 3),
  ];

  return {
    target,
    partner: d1,
    choices,
    countTarget: (seed % 5) + 1,
  };
}

export function VehicleGames() {
  const [mode, setMode] = useState<MiniGameMode>('count');
  const [seed, setSeed] = useState(1);
  const [stars, setStars] = useState(0);
  const [litTrucks, setLitTrucks] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'win' | 'try'>('idle');
  const [badId, setBadId] = useState<string | null>(null);

  const nextTimer = useRef<number | null>(null);
  const round = pickRound(seed);

  useEffect(() => {
    return () => {
      if (nextTimer.current !== null) window.clearTimeout(nextTimer.current);
      stopSpeech();
    };
  }, []);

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
      celebrate(`${n} ${round.target.name}`, round.target.id);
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
    }
  };

  const firstLetter = round.target.name[0] ?? 'T';

  return (
    <section className="vgm-wrap" aria-label="Truck Learning Games">
      {/* Mode switcher + Star score */}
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
        <div className="vgm-stars" data-testid="vgm-stars" aria-live="polite">
          ⭐ {stars}
        </div>
      </div>

      {/* Main Activity Card */}
      <div className="vgm-board">
        {mode === 'count' && (
          <>
            <div className="vgm-prompt">
              <h2>🔢 Tap &amp; count the {round.target.name}s!</h2>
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
                    <VehicleArt id={round.target.id} acting={status === 'win'} />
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
                  <VehicleArt id={c.id} acting={status === 'win' && c.id === round.target.id} />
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
            <div className="vgm-pattern-row" aria-label="Vehicle pattern sequence">
              <div className="vgm-pat-slot"><VehicleArt id={round.partner.id} /></div>
              <div className="vgm-pat-slot"><VehicleArt id={round.target.id} /></div>
              <div className="vgm-pat-slot"><VehicleArt id={round.partner.id} /></div>
              <div className="vgm-pat-slot is-q">
                {status === 'win' ? <VehicleArt id={round.target.id} acting /> : '?'}
              </div>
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
                  <VehicleArt id={c.id} acting={status === 'win' && c.id === round.target.id} />
                  <b>{c.name}</b>
                </button>
              ))}
            </div>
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
                  <VehicleArt id={c.id} acting={status === 'win' && c.id === round.target.id} />
                  <b>{c.name}</b>
                </button>
              ))}
            </div>
          </>
        )}

        {status !== 'idle' && (
          <div className={`vgm-fb${status === 'win' ? ' is-win' : ''}`} role="status" aria-live="polite">
            {status === 'win' ? `🌟 Awesome! ${round.target.name}!` : '💛 Good try! Tap another one!'}
          </div>
        )}
      </div>
    </section>
  );
}
